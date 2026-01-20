////  Created by react-native-create-bridge
//
//#import "FreshChatCustomModule.h"
//#import <FreshchatSDK/FreshchatSDK.h>
//#import "AppDelegate.h"
//// import RCTBridge
//#if __has_include(<React/RCTBridge.h>)
//#import <React/RCTBridge.h>
//#elif __has_include(“RCTBridge.h”)
//#import “RCTBridge.h”
//#else
//#import “React/RCTBridge.h” // Required when used as a Pod in a Swift project
//#endif
//
//// import RCTEventDispatcher
//#if __has_include(<React/RCTEventDispatcher.h>)
//#import <React/RCTEventDispatcher.h>
//#elif __has_include(“RCTEventDispatcher.h”)
//#import “RCTEventDispatcher.h”
//#else
//#import “React/RCTEventDispatcher.h” // Required when used as a Pod in a Swift project
//#endif
//
//@implementation FreshChatCustomModule
//@synthesize bridge = _bridge;
//
//// Export a native module
//// https://facebook.github.io/react-native/docs/native-modules-ios.html
//RCT_EXPORT_MODULE();
//
//// Export constants
//// https://facebook.github.io/react-native/releases/next/docs/native-modules-ios.html#exporting-constants
//- (NSDictionary *)constantsToExport
//{
//  return @{
//           @"EXAMPLE": @"example"
//         };
//}
//// Export methods to a native module
//// https://facebook.github.io/react-native/docs/native-modules-ios.html
//RCT_EXPORT_METHOD(exampleMethod)
//{
//  [self emitMessageToRN:@"EXAMPLE_EVENT" :nil];
//}
//
//
//RCT_EXPORT_METHOD(initFreshchatObject
//                  :(NSString*)appID
//                  :(NSString*)appKey
//                  :(NSString*)hostURL
//                  :(NSString*)token)
//{
//  FreshchatConfig *aConfig = [[FreshchatConfig alloc]initWithAppID:appID andAppKey:appKey];
//  aConfig.useWebWidget    = YES;
//  aConfig.webWidgetHost   = hostURL;
//  aConfig.webWidgetToken  = token;
//  aConfig.cameraCaptureEnabled = YES;
//  aConfig.gallerySelectionEnabled = YES;
//  [[Freshchat sharedInstance] initWithConfig:aConfig];
//  
//  [[NSNotificationCenter defaultCenter] addObserver:self
//                                           selector:@selector(userRestoreIdReceived:)
//                                               name:FRESHCHAT_USER_RESTORE_ID_GENERATED
//                                            object :nil];
//}
//
//- (void) userRestoreIdReceived:(NSNotification *) notification{
//  if(![FreshchatUser sharedInstance].restoreID){
//    NSLog(@"Restore ID not found");
//  }else{
//    [self sendEventWithName:@"restore-id-received" body:@{
//                                                          @"restoreID":[FreshchatUser sharedInstance].restoreID,
//                                                          @"externalID":[FreshchatUser sharedInstance].externalID
//                                                          }];
//  }
//}
//
//RCT_EXPORT_METHOD(resetUser){
//  [[Freshchat sharedInstance]resetUserWithCompletion:^{
//    NSLog(@"User Reset from freshchat");
//  }];
//}
//RCT_EXPORT_METHOD(setUser
//                  :(NSString*)email
//                  :(NSString*)fullName
//                  :(NSString*)userId
//                  :(NSString*)instituteName
//                  :(NSString*)instituteId
//                  :(NSString*)restoreID)
//
//{
//  if(![NSThread isMainThread]){
//    dispatch_sync(dispatch_get_main_queue(), ^{
//      [self setUserInFreshchat:email :fullName :userId :instituteName :instituteId :restoreID];
//    });
//  }else{
//    [self setUserInFreshchat:email :fullName :userId :instituteName :instituteId :restoreID];
//  }
//  
//}
//-(void)setUserInFreshchat:(NSString*)email
//                         :(NSString*)fullName
//                         :(NSString*)userId
//                         :(NSString*)instituteName
//                         :(NSString*)instituteId
//                         :(NSString*)restoreID{
//  // Create a user object
//  FreshchatUser *user = [FreshchatUser sharedInstance];
//  user.firstName = fullName;
//  user.email = email;
//  [[Freshchat sharedInstance] setUser:user];
//  [[Freshchat sharedInstance] identifyUserWithExternalID:userId restoreID:restoreID];
//  [[Freshchat sharedInstance]setUserPropertyforKey:instituteId withValue:@"instituteId"];
//  [[Freshchat sharedInstance]setUserPropertyforKey:instituteName withValue:@"instituteName"];
//}
//RCT_EXPORT_METHOD(showConversations)
//{
//  if([NSThread isMainThread]){
//    UIViewController *viewController = [(AppDelegate*)[[UIApplication sharedApplication] delegate] window].rootViewController;
//    [[Freshchat sharedInstance]showConversations:viewController];
//  }else{
//    dispatch_sync(dispatch_get_main_queue(), ^{
//      UIViewController *viewController = [(AppDelegate*)[[UIApplication sharedApplication] delegate] window].rootViewController;
//      [[Freshchat sharedInstance]showConversations:viewController];
//    });
//  }
//}
//
//RCT_EXPORT_METHOD(showFAQs)
//{
//  if([NSThread isMainThread]){
//    UIViewController *viewController = [(AppDelegate*)[[UIApplication sharedApplication] delegate] window].rootViewController;
//    [[Freshchat sharedInstance]showFAQs:viewController];
//  }else{
//    dispatch_sync(dispatch_get_main_queue(), ^{
//      UIViewController *viewController = [(AppDelegate*)[[UIApplication sharedApplication] delegate] window].rootViewController;
//      [[Freshchat sharedInstance]showFAQs:viewController];
//    });
//  }
//  
//}
//
//
//// List all your events here
//// https://facebook.github.io/react-native/releases/next/docs/native-modules-ios.html#sending-events-to-javascript
//- (NSArray<NSString *> *)supportedEvents
//{
//  return @[@"restore-id-received"];
//}
//
//#pragma mark - Private methods
//
//// Implement methods that you want to export to the native module
//- (void) emitMessageToRN: (NSString *)eventName :(NSDictionary *)params {
//  // The bridge eventDispatcher is used to send events from native to JS env
//  // No documentation yet on DeviceEventEmitter: https://github.com/facebook/react-native/issues/2819
//  [self sendEventWithName: eventName body: params];
//}
//
//@end
