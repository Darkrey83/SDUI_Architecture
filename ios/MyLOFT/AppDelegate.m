/**
 * Copyright (c) 2015-present, Facebook, Inc.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

#import "AppDelegate.h"
#import "SharedFileHandler.h"
#import <React/RCTBundleURLProvider.h>
#import "RNNotifications.h"
#import <React/RCTLinkingManager.h>
#import "SearchIndexManager.h"
#import "NativeReachability.h"
#import <GoogleSignIn/GoogleSignIn.h>
#import <CommonCrypto/CommonCrypto.h>
#import "SharedUtils.h"
#import <AVFoundation/AVFoundation.h>
#import "Orientation.h"

@implementation AppDelegate

- (BOOL)application:(UIApplication *)application didFinishLaunchingWithOptions:(NSDictionary *)launchOptions
{
 
  [RNNotifications startMonitorNotifications];
  NSString *bundleId =  [[NSBundle mainBundle] objectForInfoDictionaryKey:@"CFBundleIdentifier"];
  NSString *appVersion = [[NSBundle mainBundle] objectForInfoDictionaryKey:@"CFBundleShortVersionString"];
//  NF62JKSX2FMWTRGTY6RT
  NSString *appGroupIdentifier = [[NSBundle mainBundle] objectForInfoDictionaryKey:@"APP_GROUP_SHARE"];
  NSUserDefaults *aUserDefaults= [[NSUserDefaults alloc]initWithSuiteName:appGroupIdentifier];
  #ifdef DEBUG
    [aUserDefaults setObject:@TRUE forKey:@"isDebug"];
  #else
    [aUserDefaults setObject:@FALSE forKey:@"isDebug"];
  #endif
  [aUserDefaults synchronize];
  
  [self loadFilesInDocumentDir:@[@"rangy-core.js",@"rangy-classapplier.js",@"rangy-highlighter.js",@"rangy-serializer.js",@"rangy-textrange.js"]];
  
  
  if (launchOptions) {
    //launchOptions is not nil
    NSDictionary *userInfo = [launchOptions valueForKey:UIApplicationLaunchOptionsRemoteNotificationKey];
    NSDictionary *apsInfo = [userInfo objectForKey:@"aps"];
    
    if (apsInfo) {
      //apsInfo is not nil
      NSLog(@"Notification Found on Launch........................... %@",userInfo);
    }
  }
  
  //  This is Just to allow App to play Audio as Playback : #Bug-99
  NSError *error;
  AVAudioSession *session = [AVAudioSession sharedInstance];
  [session setCategory:AVAudioSessionCategoryPlayAndRecord withOptions:AVAudioSessionCategoryOptionDefaultToSpeaker error:&error];
  [[UIApplication sharedApplication] beginReceivingRemoteControlEvents];
  [SharedUtils shared];
  self.moduleName = @"MyLOFT";
  // You can add your custom initial props in the dictionary below.
  // They will be passed down to the ViewController used by React Native.
  self.initialProps = @{};
  return [super application:application didFinishLaunchingWithOptions:launchOptions];
}

-(NSURL*)sourceURLForBridge:(RCTBridge *)bridge
{
  return [self bundleURL];
}
 
- (NSURL *)bundleURL

{
  #ifdef DEBUG
    return [[RCTBundleURLProvider sharedSettings] jsBundleURLForBundleRoot:@"index"];
  #else
    return [[NSBundle mainBundle] URLForResource: @"main" withExtension: @"jsbundle"];
  #endif
}


-(void)loadFilesInDocumentDir:(NSArray*)files{
  NSString *aBasePath = NSSearchPathForDirectoriesInDomains(NSDocumentDirectory, NSUserDomainMask, YES).lastObject;
  for (NSString *aFile in files) {
    NSString *targetPath = [aBasePath stringByAppendingPathComponent:aFile];
    NSString *sourcePath = [[NSBundle mainBundle] pathForResource:[[aFile componentsSeparatedByString:@"."] firstObject] ofType:[[aFile componentsSeparatedByString:@"."] lastObject]];
    if(![[NSFileManager defaultManager] fileExistsAtPath:targetPath]){
      [[NSFileManager defaultManager] copyItemAtPath:sourcePath toPath:targetPath error:nil];
    }
  }
}

// Required for the register event.
- (void)application:(UIApplication *)application didRegisterForRemoteNotificationsWithDeviceToken:(NSData *)deviceToken {
  [RNNotifications didRegisterForRemoteNotificationsWithDeviceToken:deviceToken];
}
- (void)application:(UIApplication *)application didFailToRegisterForRemoteNotificationsWithError:(NSError *)error {
  [RNNotifications didFailToRegisterForRemoteNotificationsWithError:error];
}
- (void)application:(UIApplication *)application didReceiveRemoteNotification:(NSDictionary *)userInfo fetchCompletionHandler:(void (^)(UIBackgroundFetchResult result))completionHandler {
  [RNNotifications didReceiveBackgroundNotification:userInfo withCompletionHandler:completionHandler];
}
- (void)userNotificationCenter:(UNUserNotificationCenter *)center didReceiveNotificationResponse:(UNNotificationResponse *)response withCompletionHandler:(void(^)(void))completionHandler {
  
  completionHandler(); // <--------- ADD THIS
}

- (BOOL)application:(UIApplication *)application
            openURL:(NSURL *)url
            options:(NSDictionary<UIApplicationOpenURLOptionsKey,id> *)options
{
  
  return [RCTLinkingManager application:application openURL:url options:options] || [GIDSignIn.sharedInstance handleURL:url];
}

- (BOOL)application:(UIApplication *)application continueUserActivity:(NSUserActivity *)userActivity
 restorationHandler:(void (^)(NSArray * _Nullable))restorationHandler
{
  if ([userActivity.activityType isEqualToString:@"com.apple.corespotlightitem"]) {
    NSDictionary *payload = @{@"articleId": userActivity.userInfo[@"kCSSearchableItemActivityIdentifier"]};
    if(_searchManager){
        [_searchManager emitMessageToRN:@"SpotlightActivity" :payload];
    }else{
      dispatch_after(dispatch_time(DISPATCH_TIME_NOW, (int64_t)(2.0 * NSEC_PER_SEC)), dispatch_get_main_queue(), ^{
        if(_searchManager){
          [_searchManager emitMessageToRN:@"SpotlightActivity" :payload];
        }
      });
    }
    return YES;
  }else{
    return [RCTLinkingManager application:application
                     continueUserActivity:userActivity
                       restorationHandler:restorationHandler];
  }
}


-(void)applicationDidBecomeActive:(UIApplication *)application{
  NSString *appGroupIdentifier = [[NSBundle mainBundle] objectForInfoDictionaryKey:@"APP_GROUP_SHARE"];
  NSUserDefaults *aUserDefaults= [[NSUserDefaults alloc]initWithSuiteName:appGroupIdentifier];
  [aUserDefaults setBool:true forKey:@"isAppActive"];
  [aUserDefaults synchronize];
}
-(void)applicationWillEnterForeground:(UIApplication *)application{
  NSString *appGroupIdentifier = [[NSBundle mainBundle] objectForInfoDictionaryKey:@"APP_GROUP_SHARE"];
  NSUserDefaults *aUserDefaults= [[NSUserDefaults alloc]initWithSuiteName:appGroupIdentifier];
  [aUserDefaults setBool:true forKey:@"isAppActive"];
  [aUserDefaults synchronize];
}

- (void)applicationDidEnterBackground:(UIApplication *)application{
  NSString *appGroupIdentifier = [[NSBundle mainBundle] objectForInfoDictionaryKey:@"APP_GROUP_SHARE"];
  NSUserDefaults *aUserDefaults= [[NSUserDefaults alloc]initWithSuiteName:appGroupIdentifier];
  [aUserDefaults setBool:false forKey:@"isAppActive"];
  [aUserDefaults synchronize];
}
-(void)applicationWillTerminate:(UIApplication *)application{
  NSString *appGroupIdentifier = [[NSBundle mainBundle] objectForInfoDictionaryKey:@"APP_GROUP_SHARE"];
  NSUserDefaults *aUserDefaults= [[NSUserDefaults alloc]initWithSuiteName:appGroupIdentifier];
  [aUserDefaults setBool:false forKey:@"isAppActive"];
  [aUserDefaults synchronize];
}

#pragma mark - To Manage Orientation
- (UIInterfaceOrientationMask)application:(UIApplication *)application supportedInterfaceOrientationsForWindow:(UIWindow *)window {
    return [Orientation getOrientation];
}

@end
