//  Created by react-native-create-bridge

#import "SearchIndexManager.h"
#import <CoreSpotlight/CoreSpotlight.h>
#import <MobileCoreServices/MobileCoreServices.h>
#import "AppDelegate.h"
#import "SharedUtils.h"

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

@implementation SearchIndexManager
@synthesize bridge = _bridge;

// Export a native module
// https://facebook.github.io/react-native/docs/native-modules-ios.html
RCT_EXPORT_MODULE();


// Export constants
// https://facebook.github.io/react-native/releases/next/docs/native-modules-ios.html#exporting-constants
- (NSDictionary *)constantsToExport
{
  return @{
           @"EXAMPLE": @"example"
         };
}

RCT_EXPORT_METHOD(indexArticles:(NSArray *)articles){
  
  NSMutableArray *aMutArr = [NSMutableArray array];
  [articles enumerateObjectsUsingBlock:^(NSDictionary *obj, NSUInteger idx, BOOL * _Nonnull stop) {
    CSSearchableItemAttributeSet *aSet = [[CSSearchableItemAttributeSet alloc]initWithItemContentType:(NSString*) kUTTypeText];
    aSet.title = obj[@"title"];
//    aSet.title = obj[@"title"];
    CSSearchableItem *aItem = [[CSSearchableItem alloc] initWithUniqueIdentifier:obj[@"id"] domainIdentifier:obj[@"id"] attributeSet:aSet];
    [aMutArr addObject:aItem];
  }];
  
  [[CSSearchableIndex defaultSearchableIndex] indexSearchableItems:aMutArr completionHandler:^(NSError * _Nullable error) {
    if(!error){
      NSLog(@"Indexing finished");
    }
  }];
}


RCT_EXPORT_METHOD(removeIndices:(NSArray*) articleIds){
  [[CSSearchableIndex defaultSearchableIndex] deleteSearchableItemsWithDomainIdentifiers:articleIds completionHandler:^(NSError * _Nullable error) {
    if(!error){
      NSLog(@"Indexing finished");
    }
  }];
}

RCT_EXPORT_METHOD(removeAllIndices){
  [[CSSearchableIndex defaultSearchableIndex] deleteAllSearchableItemsWithCompletionHandler:^(NSError * _Nullable error) {
    if(!error){
      NSLog(@"Indexing finished");
    }
  }];
}

RCT_EXPORT_METHOD(initialize){
  [self initials];
}

RCT_EXPORT_METHOD(getDocumentPath:(RCTPromiseResolveBlock)resolve
                  rejecter:(RCTPromiseRejectBlock)reject){
  NSString *aStrDocPath = [[SharedUtils shared] groupDocumentPath];
  resolve(aStrDocPath);
}
// List all your events here
// https://facebook.github.io/react-native/releases/next/docs/native-modules-ios.html#sending-events-to-javascript
- (NSArray<NSString *> *)supportedEvents
{
  return @[@"SpotlightActivity"];
}


#pragma mark - Private methods
- (void)initials{
  if([NSThread isMainThread]){
    [(AppDelegate*)[[UIApplication sharedApplication] delegate] setSearchManager:self];
  }else{
    dispatch_async(dispatch_get_main_queue(), ^{
      [(AppDelegate*)[[UIApplication sharedApplication] delegate] setSearchManager:self];
    });
  }
}
// Implement methods that you want to export to the native module
- (void) emitMessageToRN: (NSString *)eventName :(NSDictionary *)params {
  // The bridge eventDispatcher is used to send events from native to JS env
  // No documentation yet on DeviceEventEmitter: https://github.com/facebook/react-native/issues/2819
  [self sendEventWithName: eventName body: params];
}

@end
