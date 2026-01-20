//
//  MVVPNManager.m
//  MyLOFT
//
//  Created by Mrugrajsinh Vansadia on 10/12/18.
//  Copyright © 2018 Facebook. All rights reserved.

#import "MVVPNManager.h"
#import "PSWebSocketServer.h"
#import <UIKit/UIKit.h>

#define tunnelBundleId @"com.eclat.ios.InstituteProxyDemo"
#define pingPongCheckDurationBuffer 10
@class MVVPNManagerAppHelper;
static MVVPNManager *sharedManager = nil;

@interface MVVPNManager()<PSWebSocketServerDelegate,PSWebSocketDelegate>
@property (nonatomic, strong) PSWebSocketServer *ppServer;
@property (nonatomic, strong) PSWebSocket *ppSocket;
@end

@implementation MVVPNManager

#pragma mark - Singleton Instance method
+(instancetype)sharedManager{
  if(!sharedManager){
    sharedManager = [[MVVPNManager alloc]init];
    sharedManager.vpnManager = [[NETunnelProviderManager alloc]init];
    [sharedManager initializeConfig];
    [sharedManager loadVPNManagerIfNeededOnInstantiation];
  }
  return sharedManager;
}

-(void)startTimer{
  if(self.gblTimer){
    [self.gblTimer invalidate];
  }
  self.gblTimer = [NSTimer timerWithTimeInterval:5 target:self selector:@selector(resetTimerAndTakeAction) userInfo:nil repeats:YES];
  [[NSRunLoop currentRunLoop] addTimer:self.gblTimer forMode:NSDefaultRunLoopMode];
  [self.gblTimer fire];
}

-(void)loadVPNManagerIfNeededOnInstantiation{
      [self loadAndCreatePrividerManager:NO completionHandler:^(NETunnelProviderManager *aManager) {
        if(aManager){
          self.vpnManager = aManager;
          //      [self resetTimerAndTakeAction];
          [self startTimer];
          [self connect];
        }
      }];
}

#pragma mark -
-(void)appDidEnterBackground:(NSNotification*)aNotification{
    [self.gblTimer invalidate];
    self.gblTimer = nil;
//    [self disconnect];
  [self.vpnManager.connection stopVPNTunnel];
}
-(void)appWillTerminate:(NSNotification*)aNotification{
    [self.vpnManager.connection stopVPNTunnel];
  
//  [self stopPingPongServer];
}
-(void)appWillEnterForeground:(NSNotification*)aNotification{
  if(isConnectionMadeOnce && self.vpnManager && self.vpnManager.connection.status != NEVPNStatusInvalid){
    [self startTimer];
    [self connect];
  }
  
  [self startPingPongServer];
}

#pragma mark - Init Method
-(void)dealloc{
  [[NSNotificationCenter defaultCenter]removeObserver:self];
}

-(void)initializeConfig{
    observerAdded = false;
    self.vpnStatus = MLVPNStatusOFF;
    [self loadProviderManager:^(NETunnelProviderManager *aManager) {
        if(aManager){
            [self updateVPNStatus:aManager];
        }
    }];
    [self addVPNStatusObserver];
  
    [[NSNotificationCenter defaultCenter] removeObserver:self];
    [[NSNotificationCenter defaultCenter] addObserver:self selector:@selector(updateVPNStatus:) name:NEVPNStatusDidChangeNotification object:nil];
}

-(void)setProxyConfig:(MVProxyConfigModel *)proxyConfig{
  _proxyConfig = proxyConfig;

  
  if(!self.wormhole){
      NSString *appGroupIdentifier = [[NSBundle mainBundle] objectForInfoDictionaryKey:@"APP_GROUP_MYLOFT"];
      self.wormhole = [[MMWormhole alloc] initWithApplicationGroupIdentifier:appGroupIdentifier
                                                           optionalDirectory:nil];
      //This ping will comes after every 3.5 Sec
      [self.wormhole listenForMessageWithIdentifier:@"ping" listener:^(id  _Nullable messageObject) {
        [self updatePong:false];
      }];
  }
  
  if(_proxyConfig){
      NSString *aMessage = [proxyConfig toJSON:NSUTF8StringEncoding error:nil];
      [self.wormhole passMessageObject:aMessage identifier:@"proxyConfig"];
  }

  if(self.vpnManager.connection.status != NEVPNStatusConnected){
    [self connect];
  }else if(self.vpnManager.connection.status == NEVPNStatusConnected && ![self shouldStartVPN]){
    [self disconnect];
  }
}
-(BOOL)shouldStartVPN{
  if(_proxyConfig.whiteListDomains.count == 0 || _proxyConfig.isOnCampus){
    return NO;
  }
  return YES;
}
-(void)setOnCampusFlag:(BOOL)isOnCampus{
  
}
-(void)setProxyConfigWithLoad{
  
  if(!self.wormhole){
    self.wormhole = [[MMWormhole alloc] initWithApplicationGroupIdentifier:@"APP_GROUP_MYLOFT"
                                                         optionalDirectory:nil];
    //This ping will comes after every 3.5 Sec
    [self.wormhole listenForMessageWithIdentifier:@"ping" listener:^(id  _Nullable messageObject) {
      [self updatePong:false];
    }];
  }
  NSString *aStrProxyConfig = [self.wormhole messageWithIdentifier:@"proxyConfig"];
  NSData *aData = [aStrProxyConfig dataUsingEncoding:NSUTF8StringEncoding];
  NSError *aErr;
  id json = [NSJSONSerialization JSONObjectWithData:aData options:NSJSONReadingAllowFragments error:&aErr];
  _proxyConfig = [MVProxyConfigModel fromJSONDictionary:json];
}

//Just to Mock appState Method of Helper Object
-(UIApplicationState)appState{
  return UIApplicationStateActive;
}

-(void)updatePong:(BOOL)forced{
  BOOL isActive = NO;
  if(_helperObject && [_helperObject respondsToSelector:@selector(appState)]){
    isActive = [_helperObject appState] == UIApplicationStateActive;
  }else{
    isActive = YES;
  }
  
  if([NSThread isMainThread]){
    if(forced || isActive){
      
      self->lastPingInterval = [[NSDate date] timeIntervalSince1970];
      NSLog(@"EXTENSION IS ACTIVE %lf",self->lastPingInterval);
      NSNumber *aNum = @(self->lastPingInterval);
      NSString *aStrMessage = aNum.stringValue;
      [self.wormhole passMessageObject:aStrMessage identifier:@"pong"];
    }
  }else{
    dispatch_sync(dispatch_get_main_queue(), ^{
      if(forced || isActive){
        
        self->lastPingInterval = [[NSDate date] timeIntervalSince1970];
        NSLog(@"EXTENSION IS ACTIVE %lf",self->lastPingInterval);
        NSNumber *aNum = @(self->lastPingInterval);
        NSString *aStrMessage = aNum.stringValue;
        [self.wormhole passMessageObject:aStrMessage identifier:@"pong"];
      }
    });
  }
}

-(void)resetTimerAndTakeAction{
    if(lastPingInterval + pingPongCheckDurationBuffer < [[NSDate date] timeIntervalSince1970]){
      //This means that Network Extension is OFF.
      
      lastPingInterval = [[NSDate date] timeIntervalSince1970];
      
      /*
        This means VPN Manager is not initiated yet so
        let first Create if needed and load VPN Manager
      */
      if(!self.vpnManager || self.vpnManager.connection.status == NEVPNStatusInvalid){
        return;
      }
      
      /*
       Since execution came to this point, we need to reload the VPN so
       Connect VPN if disconnected or Re-connect if Connected.
       */
      if(self.vpnManager.connection.status == NEVPNStatusDisconnected || self.vpnManager.connection.status == NEVPNStatusDisconnecting){
        [self connect];
      }
    }
}

#pragma mark - Co-Methods
-(NETunnelProviderManager*)createProviderManager{
  NETunnelProviderManager *aManager = [[NETunnelProviderManager alloc]init];
  NETunnelProviderProtocol *aConf = [[NETunnelProviderProtocol alloc]init];
    
  aConf.serverAddress = @"MyLOFT";
  aManager.protocolConfiguration = aConf;
  NSString *appName = [[NSBundle mainBundle] objectForInfoDictionaryKey:@"CFBundleDisplayName"];
  if (!appName) {
      appName = @"MyLOFT"; // Fallback
  }
  aManager.localizedDescription = [NSString stringWithFormat:@"%@ Institute Proxy", appName];
    return aManager;
  }

-(void)loadAndCreatePrividerManager:(BOOL)shouldCreate completionHandler:(void(^)(NETunnelProviderManager* aManager))completionHandler{
  if(isCreatingVPNManager){
    return;
  }
  isCreatingVPNManager = YES;
  
  [NETunnelProviderManager loadAllFromPreferencesWithCompletionHandler:^(NSArray<NETunnelProviderManager *> * _Nullable managers, NSError * _Nullable error) {
    NETunnelProviderManager *aManager;
    if (managers.count > 0) {
        aManager = managers[0];
        [self delDupConfig:managers];
    }else{
      if(!shouldCreate){
        isCreatingVPNManager = NO;
        return;
      }else
        aManager = [self createProviderManager];
    }
    [aManager setEnabled:YES];
    [self setRulerConfig:aManager];
    [aManager saveToPreferencesWithCompletionHandler:^(NSError * _Nullable error) {
        if(error){
          completionHandler(nil);
          isCreatingVPNManager = NO;
          return;
        }
        [aManager loadFromPreferencesWithCompletionHandler:^(NSError * _Nullable error) {
          [self addVPNStatusObserver];
          isCreatingVPNManager = NO;
          completionHandler(aManager);
        }];
    }];
  }];
}

-(void)addVPNConfiguration:(BooleanHandler)handler{
  [self loadAndCreatePrividerManager:YES completionHandler:^(NETunnelProviderManager *aManager) {
    if(aManager){
      handler(YES);
    }else{
      handler(NO);
    }
  }];
}

-(void)delDupConfig:(NSArray*)arrays{
    if(arrays.count > 1){
        for (NETunnelProviderManager *aManager in arrays) {
            [aManager removeFromPreferencesWithCompletionHandler:nil];
        }
    }
}

-(void)addVPNStatusObserver{
  if(observerAdded){
    return;
  }
  [self loadProviderManager:^(NETunnelProviderManager *aManager) {
    if(aManager){
        
        self->observerAdded = true;
      [[NSNotificationCenter defaultCenter] addObserver:self selector:@selector(updateVPNStatus:) name:NEVPNStatusDidChangeNotification object:aManager];
    }
  }];
}

-(void)loadProviderManager:(void(^)(NETunnelProviderManager* aManager))completionHandler{
  [NETunnelProviderManager loadAllFromPreferencesWithCompletionHandler:^(NSArray<NETunnelProviderManager *> * _Nullable managers, NSError * _Nullable error) {
    if(managers && managers.count>0){
      completionHandler([managers firstObject]);
      return;
    }
    completionHandler(nil);
  }];
}

-(void)updateVPNStatus:(id)manager{
    NEVPNStatus aSession;
    
    if([manager isKindOfClass:[NSNotification class]]){
        aSession = [(NETunnelProviderSession*)[(NSNotification*)manager object] status];
    }else{
        aSession = [(NETunnelProviderManager*)manager connection].status;
    }
  
  switch (aSession) {
      case NEVPNStatusConnected:
        self.vpnStatus = MLVPNStatusON;
      if(self.vpnStatusResolverBlock){
        self.vpnStatusResolverBlock(true);
      }
      break;
      
      case NEVPNStatusConnecting:
      case NEVPNStatusReasserting:
        self.vpnStatus = MLVPNStatusConnecting;
      break;
    
      case NEVPNStatusDisconnecting:
        self.vpnStatus = MLVPNStatusDisconnecting;
      break;
      
      case NEVPNStatusDisconnected:
      case NEVPNStatusInvalid:
        self.vpnStatus = MLVPNStatusOFF;
      break;
    default:
      break;
  }
  
}

-(void)connect{
    if(![self shouldStartVPN]){
      [self disconnect];
      return;
    }
    [self updatePong:false];
    
    if(self.isExtension){
      [self loadProviderManager:^(NETunnelProviderManager *aManager) {
        if(aManager && !observerAdded){
          self->observerAdded = true;
          [[NSNotificationCenter defaultCenter] addObserver:self selector:@selector(updateVPNStatus:) name:NEVPNStatusDidChangeNotification object:aManager];
        }
        if(aManager)
        {
          self.vpnManager = aManager;
          NSString *aJson = [self.proxyConfig toJSON:NSUTF8StringEncoding error:nil];
          [aManager.connection startVPNTunnelWithOptions:@{@"config":aJson} andReturnError:nil];
          isConnectionMadeOnce = YES;
        }
      }];
    }else{
      [self loadAndCreatePrividerManager:NO completionHandler:^(NETunnelProviderManager *aManager) {
        if(aManager){
          NSError *aErr;
          self.vpnManager = aManager;
          [aManager.connection startVPNTunnelWithOptions:@{} andReturnError:&aErr];
          isConnectionMadeOnce = YES;
        }
      }];
    }
//  }];
}

-(void)connectFromExtensionOLD:(NSString*)aToken{
  if(![self shouldStartVPN]){
    return;
  }
  
  [self loadProviderManager:^(NETunnelProviderManager *aManager) {
    if(aManager && !observerAdded){
      self->observerAdded = true;
      [[NSNotificationCenter defaultCenter] addObserver:self selector:@selector(updateVPNStatus:) name:NEVPNStatusDidChangeNotification object:aManager];
    }
    if(aManager)
    {
     self.vpnManager = aManager;
      NSString *aJson = [self.proxyConfig toJSON:NSUTF8StringEncoding error:nil];
      [aManager.connection startVPNTunnelWithOptions:@{} andReturnError:nil];
    }
  }];
}

-(void)disconnect{
  [self loadProviderManager:^(NETunnelProviderManager *aManager) {
    [aManager.connection stopVPNTunnel];
  }];
}

-(void)setRulerConfig:(NETunnelProviderManager*)manager{
    NSMutableDictionary *aMutDict = [NSMutableDictionary dictionary];
    aMutDict[@"ymal_conf"] = [self getRuleConf];
    
    if(self.proxyConfig){
        aMutDict[@"proxyConfig"] = [self.proxyConfig toJSON:NSUTF8StringEncoding error:nil];
    }
    
    NETunnelProviderProtocol *aProtocol = (NETunnelProviderProtocol*)manager.protocolConfiguration;
    aProtocol.providerConfiguration = aMutDict;
    manager.protocolConfiguration = aProtocol;
}

-(NSString*)getRuleConf{
  NSString *aStrPath = [[NSBundle mainBundle] pathForResource:@"NEKitRule" ofType:@"conf"];
  NSData *aData = [[NSData alloc]initWithContentsOfURL:[NSURL fileURLWithPath:aStrPath]];
  NSString *aStr = [[NSString alloc]initWithData:aData encoding:NSUTF8StringEncoding];
  return aStr;
}

-(void)checkForPermission{
  if(!self.vpnManager || self.vpnManager.connection.status == NEVPNStatusInvalid){
    [self checkVPNStatusAndConnect];
  }
}

-(void)checkIfVPNConfigAdded:(BooleanHandler)handler{
  [NETunnelProviderManager loadAllFromPreferencesWithCompletionHandler:^(NSArray<NETunnelProviderManager *> * _Nullable managers, NSError * _Nullable error) {
    if (managers.count == 0) {
      handler(false);
    }else{
      handler(true);
    }
  }];
}
//-(void)delDupConfig:(NSArray*)configs{
//  for (NETunnelProviderManager *aManager in configs) {
//    [aManager removeFromPreferencesWithCompletionHandler:nil];
//  }
//}

#pragma mark - Ping Pong Handling

-(void)startPingPongServer{
  if(!self.ppServer){
    self.ppServer = [PSWebSocketServer serverWithHost:@"127.0.0.1" port:7856];
    self.ppServer.delegate = self;
  }
  if(!self.ppServer.isRunning){
    [self.ppServer start];
  }
}

-(void)stopPingPongServer{
  [self.ppServer stop];
}


-(void)checkVPNStatusAndConnect{
  // Start VPN if not Running
  if(!(self.vpnManager && (self.vpnManager.connection.status == NEVPNStatusConnected || self.vpnManager.connection.status == NEVPNStatusConnecting))){
    [self connect];
  }
//
//  self.ppSocket = [PSWebSocket clientSocketWithRequest:[NSURLRequest requestWithURL:[NSURL URLWithString:@"ws://localhost:7856/"]]];
//  self.ppSocket.delegate = self;
//  [self.ppSocket open];
}

//-(void)webSocketDidOpen:(PSWebSocket *)webSocket{
//  NSLog(@"is Connected.");
//}



/*
     Socket Server Handling
*/
- (void)serverDidStart:(PSWebSocketServer *)server {
  NSLog(@"SERVER: Started server...");
  self.ppServer.isRunning = YES;
  [self checkVPNStatusAndConnect];
}
- (void)server:(PSWebSocketServer *)server didFailWithError:(NSError *)error {
  NSLog(@"Failed to start server: %@",error);
  self.ppServer.isRunning = NO;
}
- (void)serverDidStop:(PSWebSocketServer *)server {
  NSLog(@"SERVER: Server Stopped");
  self.ppServer.isRunning = NO;
}


/*
    Web Socket Message and handling
*/
- (void)server:(PSWebSocketServer *)server webSocketDidOpen:(PSWebSocket *)webSocket {
  NSLog(@"SERVER: Extension connected");
}
- (void)server:(PSWebSocketServer *)server webSocket:(PSWebSocket *)webSocket didReceiveMessage:(id)message {
  
}
- (void)server:(PSWebSocketServer *)server webSocket:(PSWebSocket *)webSocket didFailWithError:(NSError *)error {
  
}
- (void)server:(PSWebSocketServer *)server webSocket:(PSWebSocket *)webSocket didCloseWithCode:(NSInteger)code reason:(NSString *)reason wasClean:(BOOL)wasClean {
  
}
@end

