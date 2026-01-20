//  Created by react-native-create-bridge

#import "MVMyloftPDFViewer.h"
#import "PDFDocViewerVC.h"
#import <CommonCrypto/CommonDigest.h>
#import "ThemeManager.h"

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

@implementation MVMyloftPDFViewer
@synthesize bridge = _bridge;

// Export a native module
// https://facebook.github.io/react-native/docs/native-modules-ios.html
RCT_EXPORT_MODULE();

+ (BOOL)requiresMainQueueSetup
{
  return YES;
}


// Export constants
// https://facebook.github.io/react-native/releases/next/docs/native-modules-ios.html#exporting-constants
- (NSDictionary *)constantsToExport
{
  return @{
           @"EXAMPLE": @"example"
         };
}

// Export methods to a native module
// https://facebook.github.io/react-native/docs/native-modules-ios.html

RCT_EXPORT_METHOD(openViewer:(NSString *)pdfPath articleId:(NSString*)articleId title:(NSString *)title shouldHideOptions:(BOOL)hideOptions){
  if(!pdfPath){
    return;
  }else{
    if(!hideOptions){
      NSString *aMD5 = [self MD5String:pdfPath];
      NSString *aFileName = [NSString stringWithFormat:@"%@.pdf",aMD5];
      pdfPath = [NSSearchPathForDirectoriesInDomains(NSDocumentDirectory, NSUserDomainMask, YES).lastObject stringByAppendingPathComponent:aFileName];
    }
  }
  
  NSURL *aURL = [NSURL fileURLWithPath:pdfPath];
  if(!aURL || ![[NSFileManager defaultManager] fileExistsAtPath:pdfPath]){
    [self sendEventWithName:@"ViewerWillDismiss" body:@{@"ViewerWillDismiss":@true}];
    return;
  }
  if([NSThread isMainThread]){
    [self loadPDFFfromURL:aURL articleId:articleId hideOptions:hideOptions title: title];
  }else{
    dispatch_sync(dispatch_get_main_queue(), ^{
      [self loadPDFFfromURL:aURL articleId:articleId hideOptions:hideOptions title: title];
    });
  }
}


- (NSString *)MD5String:(NSString*)str {
  const char * pointer = str.UTF8String;
  unsigned char md5Buffer[CC_MD5_DIGEST_LENGTH];
  
  CC_MD5(pointer, (CC_LONG)strlen(pointer), md5Buffer);
  
  NSMutableString * string = [NSMutableString stringWithCapacity:CC_MD5_DIGEST_LENGTH * 2];
  for (int i = 0; i < CC_MD5_DIGEST_LENGTH; i++) {
    [string appendFormat:@"%02x", md5Buffer[i]];
  }
  
  return string;
}



RCT_EXPORT_METHOD(refreshTagList:(NSArray*)arrTags)
{
  if(viewer){
    [viewer setExistingTags:arrTags];
  }
}

RCT_EXPORT_METHOD(closeViewer)
{
  if(viewer){
    if([NSThread isMainThread]){
        [viewer dismissViewControllerAnimated:YES completion:nil];
    }else{
      dispatch_sync(dispatch_get_main_queue(), ^{
        [viewer dismissViewControllerAnimated:YES completion:nil];
      });
    }
    
  }
}


RCT_EXPORT_METHOD(refreshAllTagList:(NSArray*)arrTags)
{
  [[NSNotificationCenter defaultCenter] postNotificationName:@"REFRESH_ALL_TAGS" object:arrTags];
}

RCT_EXPORT_METHOD(refreshHighlights:(NSArray*)arrHighlights)
{
  if(viewer){
    [viewer reloadWithHighlights:arrHighlights];
  }
}

RCT_EXPORT_METHOD(exampleMethod)
{
  [self emitMessageToRN:@"EXAMPLE_EVENT" :nil];
}


RCT_EXPORT_METHOD(populateThemeData:(NSDictionary *)theamColor){
  if(theamColor){
    ThemeManager *themeManager = [ThemeManager sharedManager];
    [themeManager applyTheme:theamColor];
  }
}



// List all your events here
// https://facebook.github.io/react-native/releases/next/docs/native-modules-ios.html#sending-events-to-javascript
- (NSArray<NSString *> *)supportedEvents
{
  return @[@"HighlightAdded",@"HighlightDeleted",@"ViewerWillDismiss",@"TTSAction",@"DeletePDFArticle",@"AddTags",@"GetTags",@"GetHighlights",@"GetAllTags"];
}

#pragma mark - Private methods
// Implement methods that you want to export to the native module
- (void) emitMessageToRN: (NSString *)eventName :(NSDictionary *)params {
  // The bridge eventDispatcher is used to send events from native to JS env
  // No documentation yet on DeviceEventEmitter: https://github.com/facebook/react-native/issues/2819
//  [self sendEventWithName: eventName body: params];
}

-(void)loadPDFFfromURL:(NSURL*)url articleId:(NSString*)articleId hideOptions:(BOOL)hideOptions title:(NSString*)aFileName {
  UIViewController *aRoot = [[[UIApplication sharedApplication] delegate] window].rootViewController;
  UINavigationController *aNav = [PDFDocViewerVC pdfDocViewerWithPDFURL:url delegate:self];
  viewer = [aNav.viewControllers firstObject];
  [viewer setArticleId:articleId];
  viewer.hideOptions = hideOptions;
  viewer.title = aFileName;
  aNav.modalPresentationStyle = UIModalPresentationFullScreen;
  [aRoot presentViewController:aNav animated:true completion:nil];
}

-(void)pdfDocViwer:(PDFDocViewerVC*)viewer didAddedHighlight:(MLArticleHighlight *)highlight{
  [self sendEventWithName:@"HighlightAdded" body:@{@"HighlightAdded": highlight.dictionaryRepresentation}];
}
-(void)pdfDocViwer:(PDFDocViewerVC*)viewer  didDeletedHighlight:(MLArticleHighlight *)highlight{
  [self sendEventWithName:@"HighlightDeleted" body:@{@"HighlightDeleted": highlight.dictionaryRepresentation}];
}
-(void)pdfDocViwerWillDismissed:(PDFDocViewerVC*)viewer {
  [self sendEventWithName:@"ViewerWillDismiss" body:@{@"ViewerWillDismiss":@true}];
}
-(void)pdfDocViwerTappedForDelete:(PDFDocViewerVC*)viewer {
  [self sendEventWithName:@"DeletePDFArticle" body:@{@"DeletePDFArticle":viewer.articleId}];
}
-(void)pdfDocViwerTappedForTTS:(PDFDocViewerVC*)viewer {
  [self sendEventWithName:@"TTSAction" body:@{@"TTSAction":viewer.articleId}];
}
-(void)pdfDocViewer:(PDFDocViewerVC*)viewer didAddedTags:(NSDictionary*)aInfo{
  [self sendEventWithName:@"AddTags" body:@{@"AddTags":aInfo}];
}
-(void)pdfDocViewerNeedsTags:(PDFDocViewerVC*)viewer{
  [self sendEventWithName:@"GetTags" body:@{@"GetTags":viewer.articleId}];
}
-(void)pdfDocViewerNeedsHighlights:(PDFDocViewerVC*)viewer{
  [self sendEventWithName:@"GetHighlights" body:@{@"GetHighlights":viewer.articleId}];
}
-(void)pdfDocViewerNeedsAllTags:(PDFDocViewerVC *)viewer{
  [self sendEventWithName:@"GetAllTags" body:@{@"GetAllTags":@(YES)}];
}
@end
