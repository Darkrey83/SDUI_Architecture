#import "MLWKWebViewManager.h"
#import "AppDelegate.h"
#import "MLWKWebView.h"
#import "MLJSInjectionHandler.h"
#import "WKProcessPool+SharedProcessPool.h"
#import <React/RCTBridge.h>
#import <React/RCTUtils.h>
#import <React/RCTUIManager.h>
#import <React/UIView+React.h>
#import <React/RCTBridgeModule.h>
#import "SharedUtils.h"
#import <WebKit/WebKit.h>

@implementation RCTConvert (UIScrollView)

#if defined(__IPHONE_OS_VERSION_MAX_ALLOWED) && __IPHONE_OS_VERSION_MAX_ALLOWED >= 110000 /* __IPHONE_11_0 */
RCT_ENUM_CONVERTER(UIScrollViewContentInsetAdjustmentBehavior, (@{
                                                                  @"automatic": @(UIScrollViewContentInsetAdjustmentAutomatic),
                                                                  @"scrollableAxes": @(UIScrollViewContentInsetAdjustmentScrollableAxes),
                                                                  @"never": @(UIScrollViewContentInsetAdjustmentNever),
                                                                  @"always": @(UIScrollViewContentInsetAdjustmentAlways),
                                                                  }), UIScrollViewContentInsetAdjustmentNever, integerValue)
#endif

@end

@interface MLWKWebViewManager () <MLWKWebViewDelegate,MLJSInjectionDelegate,WKNavigationDelegate>
{
  RCTResponseSenderBlock scrapCallback;
  WKWebView *inviWebView;
  MLJSInjectionHandler *rnWebViewInjectionHandler;
  MLJSInjectionHandler *invisibleWebViewInjectionHandler;
  MLWKWebView *webView;
  NSMutableDictionary *eventTemp;
}
@end

@implementation MLWKWebViewManager
{
  NSConditionLock *_shouldStartLoadLock;
  BOOL _shouldStartLoad;
}

RCT_EXPORT_MODULE()

- (UIView *)view
{
  if(webView){
    //Need to clear previous WebView
    NSLog(@"Already have a WebView");
  }
  webView = [[MLWKWebView alloc] initWithProcessPool:[WKProcessPool sharedProcessPool]];
  webView.delegate = self;
  return webView;
}


RCT_EXPORT_VIEW_PROPERTY(source, NSDictionary)
RCT_REMAP_VIEW_PROPERTY(bounces, _webView.scrollView.bounces, BOOL)
RCT_REMAP_VIEW_PROPERTY(pagingEnabled, _webView.scrollView.pagingEnabled, BOOL)
RCT_REMAP_VIEW_PROPERTY(scrollEnabled, _webView.scrollView.scrollEnabled, BOOL)
RCT_REMAP_VIEW_PROPERTY(directionalLockEnabled, _webView.scrollView.directionalLockEnabled, BOOL)
RCT_REMAP_VIEW_PROPERTY(allowsBackForwardNavigationGestures, _webView.allowsBackForwardNavigationGestures, BOOL)
RCT_EXPORT_VIEW_PROPERTY(injectJavaScriptForMainFrameOnly, BOOL)
RCT_EXPORT_VIEW_PROPERTY(injectedJavaScriptForMainFrameOnly, BOOL)
RCT_EXPORT_VIEW_PROPERTY(injectJavaScript, NSString)
RCT_EXPORT_VIEW_PROPERTY(injectedJavaScript, NSString)
RCT_EXPORT_VIEW_PROPERTY(openNewWindowInWebView, BOOL)
RCT_EXPORT_VIEW_PROPERTY(contentInset, UIEdgeInsets)
RCT_EXPORT_VIEW_PROPERTY(automaticallyAdjustContentInsets, BOOL)
RCT_EXPORT_VIEW_PROPERTY(onLoadingStart, RCTDirectEventBlock)
RCT_EXPORT_VIEW_PROPERTY(onLoadingFinish, RCTDirectEventBlock)
RCT_EXPORT_VIEW_PROPERTY(onURLUpdate, RCTDirectEventBlock)
RCT_EXPORT_VIEW_PROPERTY(onVideoPlayerModeChange, RCTDirectEventBlock)
RCT_EXPORT_VIEW_PROPERTY(onLoadingError, RCTDirectEventBlock)
RCT_EXPORT_VIEW_PROPERTY(onHttpError, RCTDirectEventBlock)
RCT_EXPORT_VIEW_PROPERTY(onShouldStartLoadWithRequest, RCTDirectEventBlock)
RCT_EXPORT_VIEW_PROPERTY(onProgress, RCTDirectEventBlock)
RCT_EXPORT_VIEW_PROPERTY(onMessage, RCTDirectEventBlock)
RCT_EXPORT_VIEW_PROPERTY(enableHighlightMenu,BOOL)
RCT_EXPORT_VIEW_PROPERTY(whiteListedDomains,NSArray)
RCT_EXPORT_VIEW_PROPERTY(onMyLOFTMessage, RCTDirectEventBlock)
RCT_EXPORT_VIEW_PROPERTY(onScroll, RCTDirectEventBlock)
RCT_EXPORT_VIEW_PROPERTY(onPDFDetected, RCTDirectEventBlock)
RCT_EXPORT_VIEW_PROPERTY(onDOIDetection, RCTDirectEventBlock)
RCT_EXPORT_VIEW_PROPERTY(hideKeyboardAccessoryView, BOOL)
RCT_EXPORT_VIEW_PROPERTY(keyboardDisplayRequiresUserAction, BOOL)
RCT_EXPORT_VIEW_PROPERTY(messagingEnabled, BOOL)
RCT_EXPORT_VIEW_PROPERTY(allowsLinkPreview, BOOL)
RCT_EXPORT_VIEW_PROPERTY(allowsPullToRefresh, BOOL)
#if defined(__IPHONE_OS_VERSION_MAX_ALLOWED) && __IPHONE_OS_VERSION_MAX_ALLOWED >= 110000 /* __IPHONE_11_0 */
RCT_EXPORT_VIEW_PROPERTY(contentInsetAdjustmentBehavior, UIScrollViewContentInsetAdjustmentBehavior)
#endif
RCT_EXPORT_VIEW_PROPERTY(onNavigationResponse, RCTDirectEventBlock)


RCT_EXPORT_METHOD(setEnableHighlight:(BOOL)shouldEnable :(nonnull NSNumber *)webViewHandle){
  [self.bridge.uiManager addUIBlock:^(__unused RCTUIManager *uiManager, NSDictionary<NSNumber *, MLWKWebView *> *viewRegistry) {
    MLWKWebView *view = viewRegistry[webViewHandle];
    if (![view isKindOfClass:[MLWKWebView class]]) {
      RCTLogError(@"Invalid view returned from registry, expecting MLWKWebView, got: %@", view);
    } else {
      [view setEnableHighlightMenu:shouldEnable];
    }
  }];
}		

RCT_EXPORT_METHOD(getCurrentMimeTypeFromWebView:(nonnull NSNumber *)reactTag :(RCTResponseSenderBlock)resolve)
{
  [self.bridge.uiManager addUIBlock:^(__unused RCTUIManager *uiManager, NSDictionary<NSNumber *, MLWKWebView *> *viewRegistry) {
    MLWKWebView *view = viewRegistry[reactTag];
    if(view.currentMIMEType){
        resolve(@[view.currentMIMEType]);
    }else{
      resolve(@[]);
    }
  }];
  
}

RCT_EXPORT_METHOD(saveTheFileFromWebview:(nonnull NSNumber *)reactTag :(RCTResponseSenderBlock)resolve)
{
  [self.bridge.uiManager addUIBlock:^(__unused RCTUIManager *uiManager, NSDictionary<NSNumber *, MLWKWebView *> *viewRegistry) {
    MLWKWebView *view = viewRegistry[reactTag];
    if (![view isKindOfClass:[MLWKWebView class]]) {
      RCTLogError(@"Invalid view returned from registry, expecting MLWKWebView, got: %@", view);
    } else {
      NSDictionary *aInfo = [[SharedUtils shared] getInfoForMimeType:view.currentMIMEType];
      if(aInfo){
        [view saveCurrentPage];
      }
      resolve(@[]);
    }
  }];
}

RCT_EXPORT_METHOD(scrapBGDOMForURL:(NSString*)url :(BOOL)inBackground :(nonnull NSNumber *)reactTag :(RCTResponseSenderBlock)resolve)
{
  
  if(inBackground){
    dispatch_sync(dispatch_get_main_queue(), ^{
      AppDelegate *appDel = (AppDelegate*)[[UIApplication sharedApplication]delegate];
      scrapCallback = resolve;
      if(!inviWebView){
        inviWebView = [[WKWebView alloc]initWithFrame:appDel.window.bounds];
//        [appDel.window addSubview:inviWebView];
        [self scrapFromInvisibleWV];
        
        WKUserScript *scraperJS = [[WKUserScript alloc] initWithSource:@"EntryPoint.myloftScrapArticleFromDOM({'url': window.location.href, 'dom': window.document, 'platform': 'ios', 'deviceType': 'mobile', 'type': 'scrapeArticle'})" injectionTime:WKUserScriptInjectionTimeAtDocumentEnd forMainFrameOnly:YES];
        [inviWebView.configuration.userContentController addUserScript:scraperJS];
      }
      inviWebView.navigationDelegate = self;
//      [inviWebView addObserver:self forKeyPath:@"loading" options:NSKeyValueObservingOptionNew context:nil];
      [inviWebView loadRequest:[NSURLRequest  requestWithURL:[NSURL URLWithString:url]]];
      
    });
    return;
  }
  
  [self.bridge.uiManager addUIBlock:^(__unused RCTUIManager *uiManager, NSDictionary<NSNumber *, MLWKWebView *> *viewRegistry) {
    MLWKWebView *view = viewRegistry[reactTag];
    if (![view isKindOfClass:[MLWKWebView class]] && !inBackground) {
      RCTLogError(@"Invalid view returned from registry, expecting MLWKWebView, got: %@", view);
    }
  }];
}

RCT_EXPORT_METHOD(requestDOI:(nonnull NSNumber *)reactTag)
{
  
  [self.bridge.uiManager addUIBlock:^(__unused RCTUIManager *uiManager, NSDictionary<NSNumber *, MLWKWebView *> *viewRegistry) {
    MLWKWebView *view = viewRegistry[reactTag];
    if (![view isKindOfClass:[MLWKWebView class]]) {
      RCTLogError(@"Invalid view returned from registry, expecting MLWKWebView, got: %@", view);
    } else {
      [view requestDOI];
    }
  }];
}

RCT_EXPORT_METHOD(exit:(nonnull NSNumber *)reactTag)
{
  //No need of this, because its taken care by component itself
  rnWebViewInjectionHandler.wkWebView = nil;
  rnWebViewInjectionHandler.delegate = nil;
  rnWebViewInjectionHandler = nil;
  
  [self.bridge.uiManager addUIBlock:^(__unused RCTUIManager *uiManager, NSDictionary<NSNumber *, MLWKWebView *> *viewRegistry) {
    MLWKWebView *view = viewRegistry[reactTag];
    if (![view isKindOfClass:[MLWKWebView class]]) {
      RCTLogError(@"Invalid view returned from registry, expecting MLWKWebView, got: %@", view);
    } else {
      if(view.webView){
        [view clearKVO];
        view.onLoadingStart = nil;
        view.onLoadingFinish = nil;
        view.onLoadingError = nil;
        view.onHttpError = nil;
        view.onShouldStartLoadWithRequest = nil;
        view.onProgress= nil;
        view.onMessage= nil;
        view.onMyLOFTMessage= nil;
        view.onScroll= nil;
        view.onDOIDetection= nil;
        view.onNavigationResponse= nil;
        view.onPDFDetected= nil;
        [view.webView removeFromSuperview];
        view.webView = nil;
      }
//      view = nil;
    }
  }];
}

RCT_EXPORT_METHOD(goBack:(nonnull NSNumber *)reactTag)
{
  [self.bridge.uiManager addUIBlock:^(__unused RCTUIManager *uiManager, NSDictionary<NSNumber *, MLWKWebView *> *viewRegistry) {
    MLWKWebView *view = viewRegistry[reactTag];
    if (![view isKindOfClass:[MLWKWebView class]]) {
      RCTLogError(@"Invalid view returned from registry, expecting MLWKWebView, got: %@", view);
    } else {
      [view goBack];
    }
  }];
}

RCT_EXPORT_METHOD(goForward:(nonnull NSNumber *)reactTag)
{
  [self.bridge.uiManager addUIBlock:^(__unused RCTUIManager *uiManager, NSDictionary<NSNumber *, MLWKWebView *> *viewRegistry) {
    MLWKWebView *view = viewRegistry[reactTag];
    if (![view isKindOfClass:[MLWKWebView class]]) {
      RCTLogError(@"Invalid view returned from registry, expecting MLWKWebView, got: %@", view);
    } else {
      [view goForward];
    }
  }];
}

RCT_EXPORT_METHOD(canGoBack:(nonnull NSNumber *)reactTag
                  resolver:(RCTPromiseResolveBlock)resolve
                  rejecter:(RCTPromiseRejectBlock)reject)
{
  [self.bridge.uiManager addUIBlock:^(__unused RCTUIManager *uiManager, NSDictionary<NSNumber *, MLWKWebView *> *viewRegistry) {
    MLWKWebView *view = viewRegistry[reactTag];

    resolve([NSNumber numberWithBool:[view canGoBack]]);
  }];
}

RCT_EXPORT_METHOD(canGoForward:(nonnull NSNumber *)reactTag
                  resolver:(RCTPromiseResolveBlock)resolve
                  rejecter:(RCTPromiseRejectBlock)reject)
{
  [self.bridge.uiManager addUIBlock:^(__unused RCTUIManager *uiManager, NSDictionary<NSNumber *, MLWKWebView *> *viewRegistry) {
    MLWKWebView *view = viewRegistry[reactTag];

    resolve([NSNumber numberWithBool:[view canGoForward]]);
  }];
}

RCT_EXPORT_METHOD(reload:(nonnull NSNumber *)reactTag)
{
  [self.bridge.uiManager addUIBlock:^(__unused RCTUIManager *uiManager, NSDictionary<NSNumber *, MLWKWebView *> *viewRegistry) {
    MLWKWebView *view = viewRegistry[reactTag];
    if (![view isKindOfClass:[MLWKWebView class]]) {
      RCTLogError(@"Invalid view returned from registry, expecting MLWKWebView, got: %@", view);
    } else {
      [view reload];
    }
  }];
}

RCT_EXPORT_METHOD(stopLoading:(nonnull NSNumber *)reactTag)
{
  [self.bridge.uiManager addUIBlock:^(__unused RCTUIManager *uiManager, NSDictionary<NSNumber *, MLWKWebView *> *viewRegistry) {
    MLWKWebView *view = viewRegistry[reactTag];
    if (![view isKindOfClass:[MLWKWebView class]]) {
      RCTLogError(@"Invalid view returned from registry, expecting MLWKWebView, got: %@", view);
    } else {
      [view stopLoading];
    }
  }];
}

RCT_EXPORT_METHOD(postMessage:(nonnull NSNumber *)reactTag message:(NSString *)message)
{
    [self.bridge.uiManager addUIBlock:^(__unused RCTUIManager *uiManager, NSDictionary<NSNumber *, MLWKWebView *> *viewRegistry) {
        MLWKWebView *view = viewRegistry[reactTag];
        if (![view isKindOfClass:[MLWKWebView class]]) {
            RCTLogError(@"Invalid view returned from registry, expecting RCTWebView, got: %@", view);
        } else {
            [view postMessage:message];
        }
    }];
}

RCT_EXPORT_METHOD(evaluateJavaScript:(nonnull NSNumber *)reactTag
                  js:(NSString *)js
                  resolver:(RCTPromiseResolveBlock)resolve
                  rejecter:(RCTPromiseRejectBlock)reject)
{
  [self.bridge.uiManager addUIBlock:^(__unused RCTUIManager *uiManager, NSDictionary<NSNumber *, MLWKWebView *> *viewRegistry) {
    MLWKWebView *view = viewRegistry[reactTag];
    if (![view isKindOfClass:[MLWKWebView class]]) {
      RCTLogError(@"Invalid view returned from registry, expecting MLWKWebView, got: %@", view);
    } else {
      [view evaluateJavaScript:js completionHandler:^(id result, NSError *error) {
        if (error) {
          reject(@"js_error", @"Error occurred while evaluating Javascript", error);
        } else {
          resolve(result);
        }
      }];
    }
  }];
}

// COMMENTED:4/6/2019
//#pragma mark - Invisible Scraping
//
- (void)scrapFromInvisibleWV{
  if(!invisibleWebViewInjectionHandler){
    invisibleWebViewInjectionHandler = [[MLJSInjectionHandler alloc]initWithWKWebView:inviWebView delegate:self];
  }
  [invisibleWebViewInjectionHandler updateWebKitConfigForInvisibleWV];
}

-(void)webView:(WKWebView *)webView didFinishNavigation:(WKNavigation *)navigation{
  
}
-(void)webView:(WKWebView *)webView didFailNavigation:(WKNavigation *)navigation withError:(NSError *)error{
  invisibleWebViewInjectionHandler.wkWebView = nil;
  invisibleWebViewInjectionHandler.delegate = nil;
  invisibleWebViewInjectionHandler = nil;
  [inviWebView removeFromSuperview];
  inviWebView.navigationDelegate = nil;
  inviWebView = nil;
}
//-(void)handleObserverChange:(NSString *)keyPath
//                   ofObject:(id)object
//                     change:(NSDictionary *)change
//                    context:(void *)context{
//  if ([keyPath isEqualToString:@"loading"]) {
//    if([change[@"new"] boolValue]){
//      //Start
//      NSLog(@"Loading Start..");
//    }else{
//      //Finish
//      NSLog(@"Loading Finish.");
//      [inviWebView removeObserver:self forKeyPath:@"loading"];
//    }
//  }
//}
//
//- (void)observeValueForKeyPath:(NSString *)keyPath
//                      ofObject:(id)object
//                        change:(NSDictionary *)change
//                       context:(void *)context
//{
//  if([NSThread isMainThread]){
//    [self handleObserverChange:keyPath ofObject:object change:change context:context];
//  }else{
//    dispatch_sync(dispatch_get_main_queue(), ^{
//      [self handleObserverChange:keyPath ofObject:object change:change context:context];
//    });
//  }
//}


-(void)injection:(MLJSInjectionHandler*)injectionHandler DidReceiveScraperData:(NSDictionary*)info{

}

-(void)injection:(MLJSInjectionHandler*)injectionHandler didReceiveDOI:(NSDictionary*)aData{

}

-(void)injection:(MLJSInjectionHandler *)injectionHandler didReceiveOnMessageEvent:(id)data{
  if(data){
    NSLog(@"On-MyLoft Message...");
    NSMutableDictionary *event = [webView baseEvent];
    event[@"data"] = data;
    if(webView.onMyLOFTMessage){
      webView.onMyLOFTMessage(event);
    }
    if(scrapCallback){
      scrapCallback(@[data]);
    }
    scrapCallback = nil;
  }
}

//-(void)pdfInterceptedWithInfo:(NSNotification*)notif{
//  NSLog(@"%@",notif.object);
//
//  __block NSMutableDictionary<NSString *, id> *event = [webView baseEvent];
//  [event addEntriesFromDictionary: notif.object];
//  eventTemp = event;
//  //  [self renamePDFWithURL:event[@"url"] existingName:notif.object[@"path"]];
//  dispatch_after(dispatch_time(DISPATCH_TIME_NOW, (int64_t)(0.5 * NSEC_PER_SEC)), dispatch_get_main_queue(), ^{
//    NSLog(@"Need to Auto Back");
//    //    [self performSelectorOnMainThread:@selector(goBackAndTriggerPDFEvent) withObject:nil waitUntilDone:YES];
//  });
//}

#pragma mark - Exported synchronous methods

- (BOOL)webView:(__unused MLWKWebView *)webView
shouldStartLoadForRequest:(NSMutableDictionary<NSString *, id> *)request
   withCallback:(RCTDirectEventBlock)callback
{
  _shouldStartLoadLock = [[NSConditionLock alloc] initWithCondition:arc4random()];
  _shouldStartLoad = YES;
  request[@"lockIdentifier"] = @(_shouldStartLoadLock.condition);
  callback(request);

  // Block the main thread for a maximum of 250ms until the JS thread returns
  if ([_shouldStartLoadLock lockWhenCondition:0 beforeDate:[NSDate dateWithTimeIntervalSinceNow:.25]]) {
    BOOL returnValue = _shouldStartLoad;
    [_shouldStartLoadLock unlock];
    _shouldStartLoadLock = nil;
    return returnValue;
  } else {
    RCTLogWarn(@"Did not receive response to shouldStartLoad in time, defaulting to YES");
    return YES;
  }
}

RCT_EXPORT_METHOD(startLoadWithResult:(BOOL)result lockIdentifier:(NSInteger)lockIdentifier)
{
  if ([_shouldStartLoadLock tryLockWhenCondition:lockIdentifier]) {
    _shouldStartLoad = result;
    [_shouldStartLoadLock unlockWithCondition:0];
  } else {
    RCTLogWarn(@"startLoadWithResult invoked with invalid lockIdentifier: "
               "got %zd, expected %zd", lockIdentifier, _shouldStartLoadLock.condition);
  }
}

@end
