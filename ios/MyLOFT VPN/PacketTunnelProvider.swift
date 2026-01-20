//
//  PacketTunnelProvider.swift
//  PacketTunnelSW
//
//  Created by Mrugrajsinh Vansadia on 11/12/18.
//  Copyright © 2018 Eclat Engineering. All rights reserved.
//


import NetworkExtension
import NEKit
import CocoaLumberjack
import Yaml
import MMWormhole

//import SwiftyBeaver //TEMP
//let log = SwiftyBeaver.self

let pingPongActionDuration = 3.5    // Ping Timer Duration
let pingPongExitOffset = 5.0        // This is Max allowed duration of Main App Inactivtiy
let pongCheckDelay = 1.0            // This is the duration which act as delay between PING and PONG_CHECK

class PacketTunnelProvider: NEPacketTunnelProvider {
  var userDefaultSuite: String?
  var interface: TUNInterface!
  var enablePacketProcessing = false
  var proxyPort: Int!
  var proxyServer: ProxyServer!
  var lastPath:NWPath?
  var started:Bool = false
  var isOnCampus:Bool = false
  var wormhole:MMWormhole?
  var proxyConfig:MVProxyConfigModel?
  var pingPongTimer:Timer?
  
  //PingPong Socket Props
  var ppSocket:PSWebSocket?
  
  
//  let console = ConsoleDestination()  // log to Xcode Console
//  let file = FileDestination()  // log to default swiftybeaver.log file
//  let cloud = SBPlatformDestination(appID: "wg7W7q", appSecret: "SvgwpvfQ1h5quzaWxqhqr00OejoaFppe", encryptionKey: "xx7wxu2jjwzvdmjgylqrbz5rssrwcvjp") // to cloud
  
  // MARK:-

  override init() {
      
      // Fetch the APP_GROUP_SHARE value from Info.plist
      if let appGroup = Bundle.main.infoDictionary?["APP_GROUP_SHARE"] as? String {
          userDefaultSuite = appGroup
      } else {
          // Fallback if not found
          userDefaultSuite = "group.com.eclat.ios.myloft.share"
      }
      
      print("Using App Group: \(userDefaultSuite!)")
  }

  //mark: Methods
  func loadProxyConfig() -> Void {
    
    self.wormhole = MMWormhole(applicationGroupIdentifier: userDefaultSuite, optionalDirectory: nil)
    
    self.wormhole?.listenForMessage(withIdentifier: "proxyConfig", listener: {(messageObject) -> Void in
      do {
        
        let aMessage = messageObject as? String
        if aMessage != nil{
          
          let aProxyConfigInfo = try? MVProxyConfigModel.init(aMessage!);
          self.proxyConfig = aProxyConfigInfo;
          var aConf = (self.protocolConfiguration as! NETunnelProviderProtocol).providerConfiguration;
          if aConf != nil {
            aConf!["proxyConfig"] = aMessage!
            (self.protocolConfiguration as! NETunnelProviderProtocol).providerConfiguration = aConf;
            self.updateProxyServer(conf: aConf!, completionHandler: { (aErr) in
            })
          }
        }
      } catch {
        print(error.localizedDescription)
      }
    });
  }
  
  @objc func pingPongAction() -> Void {
    self.wormhole?.passMessageObject("UpdatePing" as NSCoding, identifier: "ping");
    self.perform(#selector(pingPongCheck), with: nil, afterDelay: pongCheckDelay);
  }
  
  @objc func pingPongCheck() -> Void {
    
    let aPongValue = self.wormhole?.message(withIdentifier: "pong") as? String;
    if aPongValue != nil{
      let aDateCurrent = Date()
      let aTimeInterval = aDateCurrent.timeIntervalSince1970;
      let aPongDouble = Double(aPongValue!);
      
      if (aPongDouble! + pingPongExitOffset < aTimeInterval){
//        exit(EXIT_SUCCESS)
      }
    }
  }
  
  override func startTunnel(options: [String : NSObject]?, completionHandler: @escaping (Error?) -> Void) {
//    log.addDestination(console)
//    log.addDestination(file)
//    log.addDestination(cloud)
//    log.info("1 - StartingTunnel()");
    
    
    
    
    
    guard let conf = (protocolConfiguration as! NETunnelProviderProtocol).providerConfiguration else{
      NSLog("[ERROR] No ProtocolConfiguration Found")
    
      exit(EXIT_FAILURE)
    }
    
    
    
    if(self.wormhole == nil){
      self.loadProxyConfig();
    }
    
    if options != nil{
      if let aStrConfigFromExtension = options!["config"] as? String{
        self.wormhole?.passMessageObject(aStrConfigFromExtension as NSCoding, identifier: "proxyConfig");
        self.proxyConfig = try? MVProxyConfigModel.init(aStrConfigFromExtension);
      }
    }
    
    
    if(self.proxyConfig == nil){
      if let aConfigJSON = conf["proxyConfig"] as? String{
        self.proxyConfig = try? MVProxyConfigModel.init(aConfigJSON);
      }
    }
//    
//    if(proxyConfig?.isOnCampus == true){
//      exit(EXIT_FAILURE)
//    }
    self.pingPongCheck()
    self.startTimerActions();
    
    Timer.scheduledTimer(withTimeInterval: pingPongActionDuration, repeats: true) { (aTimer) in
      self.pingPongAction();
    }
    
    //Try to Connect to Ping-Pong Server
//    self.connectPingPongServer()
    
    updateProxyServer(conf: conf,completionHandler: completionHandler)
  }
  
  func startTimerActions() {
    if self.pingPongTimer != nil{
      self.pingPongTimer?.invalidate();
    }
    self.pingPongTimer = Timer.init(timeInterval: pingPongActionDuration, target: self, selector: #selector(self.pingPongAction), userInfo: nil, repeats: true);
    RunLoop.current.add(self.pingPongTimer!, forMode: .default);
    self.pingPongTimer?.fire();
    
  }
  
  func updateProxyServer(conf:[String : Any], completionHandler: @escaping (Error?) -> Void){

    let httpAdapter = HTTPAdapterFactory(serverHost: proxyConfig?.proxyHost ?? "",
                                         serverPort: proxyConfig?.proxyPort ?? 3134,
                                         auth: HTTPAuthentication(username: proxyConfig?.proxyUser ?? "", password: proxyConfig?.proxyPass ?? ""))

    
    let directAdapterFactory = DirectAdapterFactory()
    
    //Get lists from conf
    let yaml_str = conf["ymal_conf"] as!String
    let value = try! Yaml.load(yaml_str)
    
    var UserRules:[NEKit.Rule] = []
    
    for each in (value["rule"].array! ){
      let adapter:NEKit.AdapterFactory
      if each["adapter"].string! == "direct"{
        adapter = directAdapterFactory
      }else{
        adapter = httpAdapter
      }
      
      let ruleType = each["type"].string!
      switch ruleType {
      case "domainlist":
        var rule_array : [NEKit.DomainListRule.MatchCriterion] = []
        for dom in each["criteria"].array!{
          let raw_dom = dom.string!
          let index = raw_dom.index(raw_dom.startIndex, offsetBy: 1)
          let index2 = raw_dom.index(raw_dom.startIndex, offsetBy: 2)
          let typeStr = raw_dom.substring(to: index)
          let url = raw_dom.substring(from: index2)
          
          if typeStr == "s"{
            rule_array.append(DomainListRule.MatchCriterion.suffix(url))
          }else if typeStr == "k"{
            rule_array.append(DomainListRule.MatchCriterion.keyword(url))
          }else if typeStr == "p"{
            rule_array.append(DomainListRule.MatchCriterion.prefix(url))
          }else if typeStr == "r"{
            // ToDo:
            // shoud be complete
          }
        }
        UserRules.append(DomainListRule(adapterFactory: adapter, criteria: rule_array))
        
        
      case "iplist":
        let ipArray = each["criteria"].array!.map{$0.string!}
        UserRules.append(try! IPRangeListRule(adapterFactory: adapter, ranges: ipArray))
      default:
        break
      }
    }
    
    
    // Rules
//    let chinaRule = CountryRule(countryCode: "CN", match: true, adapterFactory: directAdapterFactory)
    let unKnowLoc = CountryRule(countryCode: "--", match: true, adapterFactory: directAdapterFactory)
    let dnsFailRule = DNSFailRule(adapterFactory: httpAdapter)
    
    let allRule = AllRule(adapterFactory: httpAdapter)
    UserRules.append(contentsOf: [unKnowLoc,dnsFailRule,allRule])
    
    let manager = RuleManager(fromRules: UserRules, appendDirect: true)
    
    RuleManager.currentManager = manager
    proxyPort =  9090
    
    //        RawSocketFactory.TunnelProvider = self
    // the `tunnelRemoteAddress` is meaningless because we are not creating a tunnel.
    
    let networkSettings = NEPacketTunnelNetworkSettings(tunnelRemoteAddress: "8.8.8.8")
    networkSettings.mtu = 1500
    
    let ipv4Settings = NEIPv4Settings(addresses: ["192.169.89.1"], subnetMasks: ["255.255.255.0"])
    networkSettings.ipv4Settings = ipv4Settings
    
    let proxySettings = NEProxySettings()
    proxySettings.httpEnabled = true
    proxySettings.httpServer = NEProxyServer(address: "127.0.0.1", port: proxyPort)
    proxySettings.httpsEnabled = true
    proxySettings.httpsServer = NEProxyServer(address: "127.0.0.1", port: proxyPort)
  //        proxySettings.excludeSimpleHostnames = true
    
    proxySettings.matchDomains =  proxyConfig?.whiteListDomains //proxyConfig?.isOnCampus ?? false ? ["dummy.com"] : proxyConfig?.whiteListDomains
  
    proxySettings.exceptionList = ["api.smoot.apple.com",
                                   "configuration.apple.com",
                                   "xp.apple.com",
                                   "smp-device-content.apple.com",
                                   "guzzoni.apple.com",
                                   "captive.apple.com",
                                   "*.ess.apple.com",
                                   "*.push.apple.com",
                                   "*.push-apple.com.akadns.net"]
    networkSettings.proxySettings = proxySettings
    
    setTunnelNetworkSettings(networkSettings) {
      error in
      guard error == nil else {
        DDLogError("Encountered an error setting up the network: \(error.debugDescription)")
        completionHandler(error)
        return
      }
      
      if !self.started{
        self.proxyServer = GCDHTTPProxyServer(address: IPAddress(fromString: "127.0.0.1"), port: NEKit.Port(port: UInt16(self.proxyPort)))
        
        try! self.proxyServer.start()
        self.addObserver(self, forKeyPath: "defaultPath", options: .initial, context: nil)
      }else{
        self.proxyServer.stop()
        try! self.proxyServer.start()
      }
      
      completionHandler(nil)
      self.started = true
    }
  }
  
  
  override func stopTunnel(with reason: NEProviderStopReason, completionHandler: @escaping () -> Void) {
    //        if enablePacketProcessing {
    //            interface.stop()
    //            interface = nil
    //            DNSServer.currentServer = nil
    //        }
    
    if(proxyServer != nil){
      proxyServer.stop()
      proxyServer = nil
      RawSocketFactory.TunnelProvider = nil
    }
    completionHandler()
    exit(EXIT_SUCCESS)
  }
  
  
  override func observeValue(forKeyPath keyPath: String?, of object: Any?, change: [NSKeyValueChangeKey : Any]?, context: UnsafeMutableRawPointer?) {
    if keyPath == "defaultPath" {
      if self.defaultPath?.status == .satisfied && self.defaultPath != lastPath{
        if(lastPath == nil){
          lastPath = self.defaultPath
        }else{
          NSLog("received network change notifcation")
          let delayTime = DispatchTime.now() + Double(Int64(1 * Double(NSEC_PER_SEC))) / Double(NSEC_PER_SEC)
          DispatchQueue.main.asyncAfter(deadline: delayTime) {
            self.startTunnel(options: nil){_ in}
          }
        }
      }else{
        lastPath = defaultPath
      }
    }
    
  }
  
  
 
  
}


extension PacketTunnelProvider:PSWebSocketDelegate{
  
  // MARK:- PingPong Hanlding
  func connectPingPongServer(){
    if self.ppSocket != nil{
      self.ppSocket = PSWebSocket.clientSocket(with: URLRequest.init(url: URL.init(string: "ws://localhost:7856/")!));
      self.ppSocket?.delegate = self;
    }
    
    if(self.ppSocket?.readyState != .open){
      self.ppSocket?.open();
//      log.info("ConnectingToPingPongServer..");
//      log.info(self.ppSocket!.readyState);
    }
  }
  
  func disconnectPingPongServer(){
    if self.ppSocket != nil{
      self.ppSocket?.close();
    }
  }
  
  // MARK:- Delegate Methods
  func webSocketDidOpen(_ webSocket: PSWebSocket!) {
    // Connected with Ping Pong Server, so start Proxing
//    log.info("webSocketDidOpen..");
    self.ppSocket?.send("REQUEST_PROXY_CONFIG");
  }
  
  func webSocket(_ webSocket: PSWebSocket!, didFailWithError error: Error!) {
    // This means the PingPong server on Main App is not running,
    // i.e. Main App is not live so need to Turn off VPN.
//    log.error(error);
    exit(EXIT_FAILURE);
  }
  
  func webSocket(_ webSocket: PSWebSocket!, didReceiveMessage message: Any!) {
    // PingPong Server has sent ProxyConfig to use.
  }
  
  func webSocket(_ webSocket: PSWebSocket!, didCloseWithCode code: Int, reason: String!, wasClean: Bool) {
    // This means the PingPong server has asked to turn off the VPN
//    log.error("didCloseConnection");
    exit(EXIT_FAILURE);
  }
  


}
