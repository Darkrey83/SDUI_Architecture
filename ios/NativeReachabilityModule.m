//  Created by react-native-create-bridge

#import "NativeReachabilityModule.h"
#import "NativeReachability.h"
#import "MVVPNManager.h"
#import "MVVPNManagerAppHelper.h"
#import "MVProxyConfigModel.h"
#import <AVFoundation/AVFoundation.h>
#import "SharedUtils.h"
#import <React/RCTBridgeModule.h>

// import RCTBridge
#if __has_include(<React/RCTBridge.h>)
#import <React/RCTBridge.h>
#elif __has_include(“RCTBridge.h”)
#import “RCTBridge.h”
#else
#import “React/RCTBridge.h” // Required when used as a Pod in a Swift project
#endif

// import RCTEventDispatcher
#if __has_include(<React/RCTEventDispatcher.h>)
#import <React/RCTEventDispatcher.h>
#elif __has_include(“RCTEventDispatcher.h”)
#import “RCTEventDispatcher.h”
#else
#import “React/RCTEventDispatcher.h” // Required when used as a Pod in a Swift project
#endif

static NativeReachability* reach = nil;
@implementation NativeReachabilityModule
@synthesize bridge = _bridge;

RCT_EXPORT_MODULE();

- (NSDictionary *)constantsToExport
{
  return @{
           @"EXAMPLE": @"example"
         };
}


// check file is exist and save to files feature for pdf saving internally in device
RCT_EXPORT_METHOD(checkFile
                  :(NSString *)filePath
                  fileName:(NSString *)fileName
                  resolver: (RCTPromiseResolveBlock)resolve
                       rejecter:(RCTPromiseRejectBlock)reject) {
      NSString *aStrTarget = [NSTemporaryDirectory() stringByAppendingPathComponent:fileName];
                   NSURL *aURLTarget = [NSURL fileURLWithPath:aStrTarget];
         NSURL *source = [NSURL fileURLWithPath:filePath];
                   NSError *err;
                   [[NSFileManager defaultManager] copyItemAtURL:source toURL:aURLTarget error:&err];
  resolve(@[aStrTarget]);
        return;
}

RCT_EXPORT_METHOD(clearWebCache){
  dispatch_sync(dispatch_get_main_queue(), ^{
      [[SharedUtils shared]clearCache];
  });
}

RCT_EXPORT_METHOD(updateCampusStatus:(BOOL)isOnCampus){
  MVProxyConfigModel *aModel = [MVVPNManager sharedManager].proxyConfig;
  aModel.isOnCampus = isOnCampus;
  if(self.isOnCampus != isOnCampus){
      self.isOnCampus = isOnCampus;
      // Retrieve the app group identifier from Info.plist
      NSString *appGroupIdentifier = [[NSBundle mainBundle] objectForInfoDictionaryKey:@"APP_GROUP_SHARE"];
      NSUserDefaults *aUserDefaults = [[NSUserDefaults alloc] initWithSuiteName:appGroupIdentifier];
      [aUserDefaults setBool:true forKey:@"shouldAutoClearCache"];
      [aUserDefaults synchronize];
  }
  
  [[MVVPNManager sharedManager] performSelectorOnMainThread:@selector(setProxyConfig:) withObject:aModel waitUntilDone:YES];
}

RCT_EXPORT_METHOD(updateProxyDetailAndToken:(NSString*)refreshToken
                  :(NSArray*)whitelistDomains
                  :(NSDictionary*)proxyDetail
                  :(BOOL)isLoggedOut
                  :(BOOL)shouldCreateIfNeeded
                  resolver:(RCTPromiseResolveBlock)resolve
                  rejecter:(RCTPromiseRejectBlock)reject)
{
  vpnAddResolveBlock = resolve;
  [[MVVPNManager sharedManager] checkIfVPNConfigAdded:^(BOOL isAdded) {
    NSArray *arr = whitelistDomains;
      if(!isAdded){
        if(shouldCreateIfNeeded){
          [[MVVPNManager sharedManager] addVPNConfiguration:^(BOOL done) {
            //whitelistDomains
            if(!done && vpnAddResolveBlock){
              vpnAddResolveBlock(@(NO));
            }
              [self initiateVPNWithConfig:refreshToken :arr :proxyDetail];
            
          }];
          return;
        }else{
          return;
        }
      }
    if(isLoggedOut){
      [[MVVPNManager sharedManager] disconnect];
      [MVVPNManager sharedManager].proxyConfig.whiteListDomains = @[];
    }else{
      [self initiateVPNWithConfig:refreshToken :arr :proxyDetail];
    }
  }];
}

-(void)initiateVPNWithConfig:(NSString*)refreshToken
                            :(NSArray*)whitelistDomains
                            :(NSDictionary*)proxyDetail {
  if(!refreshToken){
    return;
  }
  MVProxyConfigModel *aModel = [[MVProxyConfigModel alloc] init];
  aModel.instituteID = @"";
  aModel.proxyUser = proxyDetail[@"proxyUser"];//@"android_test";
  if(proxyDetail[@"proxyServer"] && ![proxyDetail[@"proxyServer"] isKindOfClass:[NSNull class]]){
    aModel.proxyHost = proxyDetail[@"proxyServer"];
  }
  if(proxyDetail[@"proxyPort"] && ![proxyDetail[@"proxyPort"] isKindOfClass:[NSNull class]]){
    aModel.proxyPort = [proxyDetail[@"proxyPort"] integerValue];
  }
  
  if(refreshToken){
    aModel.proxyPass = refreshToken;
  }
  
  if(whitelistDomains){
    NSPredicate *aCustomPredicate = [NSPredicate predicateWithBlock:^BOOL(id  _Nullable evaluatedObject, NSDictionary<NSString *,id> * _Nullable bindings) {
      if([evaluatedObject isKindOfClass:[NSString class]]){
        NSString *aNewString = [(NSString*)evaluatedObject stringByTrimmingCharactersInSet:[NSCharacterSet whitespaceAndNewlineCharacterSet]];
        return aNewString.length > 0;
      }else{
        return NO;
      }
    }];
    NSArray *aFilteredArr = [whitelistDomains filteredArrayUsingPredicate:aCustomPredicate];
    aModel.whiteListDomains = aFilteredArr;
  }
  aModel.isOnCampus = self.isOnCampus;
  
  
  
  [MVVPNManagerAppHelper sharedAppHelper];
  [[MVVPNManager sharedManager] performSelectorOnMainThread:@selector(setProxyConfig:) withObject:aModel waitUntilDone:YES];
  
  if(!([[MVVPNManager sharedManager] vpnManager] && [[MVVPNManager sharedManager] vpnManager].connection.status == NEVPNStatusConnected)){
    [[MVVPNManager sharedManager] performSelectorOnMainThread:@selector(connect) withObject:nil waitUntilDone:YES];
  }
}

RCT_EXPORT_METHOD(checkVPNAvailability){
  dispatch_sync(dispatch_get_main_queue(), ^{
      [[MVVPNManager sharedManager] checkForPermission];
  });
}

RCT_EXPORT_METHOD(checkIfVPNCreated:(RCTPromiseResolveBlock)resolve
                  rejecter:(RCTPromiseRejectBlock)reject){
  dispatch_sync(dispatch_get_main_queue(), ^{
    [[MVVPNManager sharedManager] checkIfVPNConfigAdded:^(BOOL isCreated) {
      if(isCreated){
        resolve(@(YES));
      }else{
        resolve(@(NO));
      }
    }];
  });
}

RCT_EXPORT_METHOD(checkIfVPNConnected){
  dispatch_sync(dispatch_get_main_queue(), ^{
    if([MVVPNManager sharedManager].vpnStatusResolverBlock){
      [MVVPNManager sharedManager].vpnStatusResolverBlock = nil;
    }
    [[MVVPNManager sharedManager] setVpnStatusResolverBlock:^(BOOL isConnected) {
          if(isConnected){
            NSDictionary *aResult = @{
                                      @"isVPNConnected":@(true)
                                      };
            [self emitMessageToRN:@"VPNConnectionEvent" :aResult];
          }
    }];
  });
}

RCT_EXPORT_METHOD(checkIfJailBroken:(RCTPromiseResolveBlock)resolve
                  rejecter:(RCTPromiseRejectBlock)reject){
  dispatch_sync(dispatch_get_main_queue(), ^{
    if([self isJailBreaked]){
      resolve(@(YES));
    }else{
      resolve(@(NO));
    }
  });
}



RCT_EXPORT_METHOD(isDebugMode:(RCTPromiseResolveBlock)resolve
                  rejecter:(RCTPromiseRejectBlock)reject){
  #ifdef DEBUG
    resolve(@(YES));
  #else
    resolve(@(NO));
  #endif
}



RCT_EXPORT_METHOD(initReachabilityWithHost:(NSString*)strHost){
  if(reach){
    [reach stopNotifier];
    [reach setReachableBlock:nil];
    [reach setUnreachableBlock:nil];
    reach = nil;
  }
  // Allocate a reachability object
  reach = [NativeReachability reachabilityWithHostname:strHost];
  // Set the blocks
  [reach setReachableBlock:^(NativeReachability *reachability) {
    NSDictionary *aResult = @{
                              @"isReachable":@(true),
                              @"isReachableViaWifi":@(reachability.isReachableViaWiFi)
                              };
    [self emitMessageToRN:@"ReachabilityEvent" :aResult];
  }];
  
  [reach setUnreachableBlock:^(NativeReachability *reachability) {
    NSDictionary *aResult = @{
                              @"isReachable":@(false),
                              @"isReachableViaWifi":@(false)
                              };
    [self emitMessageToRN:@"ReachabilityEvent" :aResult];
  }];
  // Start the notifier, which will cause the reachability object to retain itself!
  [reach startNotifier];
}

// List all your events here
// https://facebook.github.io/react-native/releases/next/docs/native-modules-ios.html#sending-events-to-javascript
- (NSArray<NSString *> *)supportedEvents
{
  return @[@"ReachabilityEvent",@"VPNConnectionEvent"];
}

RCT_EXPORT_METHOD(setAudioSessionCategoryIsRecordMode:(BOOL)isRecordMode){
  NSError *error;
  AVAudioSession *audioSession = [AVAudioSession sharedInstance];
  if(isRecordMode){
      [audioSession setCategory:AVAudioSessionCategoryRecord error:&error];
  }else{
      [audioSession setCategory:AVAudioSessionCategoryPlayback error:&error];
  }
}


#pragma mark - Private methods
// Implement methods that you want to export to the native module
- (void) emitMessageToRN: (NSString *)eventName :(NSDictionary *)params {
  // The bridge eventDispatcher is used to send events from native to JS env
  // No documentation yet on DeviceEventEmitter: https://github.com/facebook/react-native/issues/2819
  [self sendEventWithName: eventName body: params];
}

#pragma mark - JailBreak check
-(BOOL)isJailBreaked{
  #if !(TARGET_IPHONE_SIMULATOR)
  // Check 1 : existence of files that are common for jailbroken devices
  if ([[NSFileManager defaultManager] fileExistsAtPath:@"/Applications/Cydia.app"] ||
  [[NSFileManager defaultManager] fileExistsAtPath:@"/Library/MobileSubstrate/MobileSubstrate.dylib"] ||
  [[NSFileManager defaultManager] fileExistsAtPath:@"/bin/bash"] ||
  [[NSFileManager defaultManager] fileExistsAtPath:@"/usr/sbin/sshd"] ||
  [[NSFileManager defaultManager] fileExistsAtPath:@"/etc/apt"] ||
  [[NSFileManager defaultManager] fileExistsAtPath:@"/private/var/lib/apt/"]) {
    return YES;
  }
  FILE *f = NULL ;
  if ((f = fopen("/bin/bash", "r")) ||
    (f = fopen("/Applications/Cydia.app", "r")) ||
    (f = fopen("/Library/MobileSubstrate/MobileSubstrate.dylib", "r")) ||
    (f = fopen("/usr/sbin/sshd", "r")) ||
    (f = fopen("/etc/apt", "r"))) {
    fclose(f);
    return YES;
  }
  fclose(f);
  // Check 2 : Reading and writing in system directories (sandbox violation)
  NSError *error;
  NSString *stringToBeWritten = @"Jailbreak Test.";
  [stringToBeWritten writeToFile:@"/private/jailbreak.txt" atomically:YES
  encoding:NSUTF8StringEncoding error:&error];
  if(error==nil){
    //Device is jailbroken
    return YES;
  } else {
    [[NSFileManager defaultManager] removeItemAtPath:@"/private/jailbreak.txt" error:nil];
  }
  #endif
  return NO;
}

@end
