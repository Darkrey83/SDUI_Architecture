#import "MLWKWebView.h"

#import "WeakScriptMessageDelegate.h"

#import <UIKit/UIKit.h>

#import <React/RCTAutoInsetsProtocol.h>
#import <React/RCTConvert.h>
#import <React/RCTEventDispatcher.h>
#import <React/RCTLog.h>
#import <React/RCTUtils.h>
#import <React/RCTView.h>
#import <React/UIView+React.h>
#import "AFNetworking.h"
#import <objc/runtime.h>
#import <CommonCrypto/CommonDigest.h>
#import "MLHeadRequester.h"
#import "SharedUtils.h"
#import "PDFDataSource.h"
#import <QuickLook/QuickLook.h>
#import "PreviewItem.h"
#import <WebKit/WKWebsiteDataStore.h>

typedef void(^CompletionHandler)(BOOL shouldAllow, NSString *strURL);
@interface _SwizzleHelperWK : NSObject @end
@implementation _SwizzleHelperWK
-(id)inputAccessoryView
{
  return nil;
}
@end

@interface MLWKWebView () <WKNavigationDelegate, RCTAutoInsetsProtocol, WKScriptMessageHandler, WKUIDelegate, UIScrollViewDelegate,QLPreviewControllerDelegate>{
  AFURLSessionManager *manager;
  NSURLSession *session;
  NSString *previousTitle;
  NSMutableArray *headRequestList;
  
  //TODO: ProQuest Journal's and Ebook Library Chapter Download Hard Fixes (HARDFIX)
  NSURL *urlToFakeLocalFileLoad; // urlToFakeLocalFileLoad is for holding URL to be overriden instead of Local when PDF is saved
  NSURL *previousPQURL; //previousPQURL is for holding a Media URL for Proquest Journals
  NSString *alreadyLoaded;
}
@property (assign) BOOL sendCookies;
@property (nonatomic, assign) BOOL shouldStartProxy;
@property (nonatomic, copy)   NSArray *whiteListedDomains;
@property (nonatomic, copy)   NSString *instituteHostName;
@property (nonatomic, strong) WKUserScript *atStartScript;
@property (nonatomic, strong) WKUserScript *atEndScript;
@property (strong, nonatomic) PDFDataSource *pdfDatasource;


@end

@implementation MLWKWebView
{
  BOOL _injectJavaScriptForMainFrameOnly;
  BOOL _injectedJavaScriptForMainFrameOnly;
  NSString *_injectJavaScript;
  NSString *_injectedJavaScript;
}

- (instancetype)initWithFrame:(CGRect)frame
{
  return self = [super initWithFrame:frame];
}

RCT_NOT_IMPLEMENTED(- (instancetype)initWithCoder:(NSCoder *)aDecoder)

- (instancetype)initWithProcessPool:(WKProcessPool *)processPool
{
  if(self = [self initWithFrame:CGRectZero])
  {
    super.backgroundColor = [UIColor clearColor];
    _automaticallyAdjustContentInsets = YES;
    _contentInset = UIEdgeInsetsZero;
//    _allowedFileSave = [NSMutableArray arrayWithObjects:@"application/pdf",@"application/x-pdf",@"application/vnd.adobe.adept+xml",nil];
    
    WKWebViewConfiguration* config = [[WKWebViewConfiguration alloc] init];
    config.processPool = processPool;
    
    [config.preferences setValue:@"TRUE" forKey:@"allowFileAccessFromFileURLs"];
    [config.preferences setValue:@"TRUE" forKey:@"javaScriptCanOpenWindowsAutomatically"]; // to enable statista pptx new window open js popup bug-625
    [config setValue:@"TRUE" forKey:@"allowUniversalAccessFromFileURLs"];
    
    WKUserContentController* userController = [[WKUserContentController alloc]init];
    [userController addScriptMessageHandler:[[WeakScriptMessageDelegate alloc] initWithDelegate:self] name:@"reactNative"];
    config.userContentController = userController;
    
    _webView = [[WKWebView alloc] initWithFrame:self.bounds configuration:config];
    _webView.allowsBackForwardNavigationGestures = true;
    _webView.allowsLinkPreview = true;
    _webView.UIDelegate = self;
    _webView.navigationDelegate = self;
    _webView.scrollView.delegate = self;
    
#if defined(__IPHONE_OS_VERSION_MAX_ALLOWED) && __IPHONE_OS_VERSION_MAX_ALLOWED >= 110000 /* __IPHONE_11_0 */
    if ([_webView.scrollView respondsToSelector:@selector(setContentInsetAdjustmentBehavior:)]) {
      _webView.scrollView.contentInsetAdjustmentBehavior = UIScrollViewContentInsetAdjustmentNever;
    }
#endif
    [self setupPostMessageScript];
    [_webView addObserver:self forKeyPath:@"estimatedProgress" options:NSKeyValueObservingOptionNew context:nil];
    [_webView addObserver:self forKeyPath:@"loading" options:NSKeyValueObservingOptionNew context:nil];
    [_webView addObserver:self forKeyPath:@"URL" options:NSKeyValueObservingOptionNew context:nil];
    [self addSubview:_webView];
    _webViewInjectionHandler = [[MLJSInjectionHandler alloc]initWithWKWebView:self.webView delegate:self];
    
    
    //Add Pull To Refresh if required
    if(_allowsPullToRefresh){
      _pullToRefresh = [[UIRefreshControl alloc]init];
      [_pullToRefresh addTarget:self action:@selector(reload) forControlEvents:UIControlEventValueChanged];
      [_webView.scrollView addSubview:_pullToRefresh];
    }
    
  }
  headRequestList = [NSMutableArray array];
  
  [[NSNotificationCenter defaultCenter] addObserver:self
                                           selector:@selector(videoExitFullScreen:)
                                               name:@"UIWindowDidBecomeHiddenNotification" object:nil];
  [[NSNotificationCenter defaultCenter] addObserver:self
                                           selector:@selector(videoMaximizedFullScreen:)
                                               name:@"UIWindowDidBecomeVisibleNotification" object:nil];
  
  
  NSString *appGroupIdentifier = [[NSBundle mainBundle] objectForInfoDictionaryKey:@"APP_GROUP_SHARE"];
  NSUserDefaults *aUserDefaults= [[NSUserDefaults alloc]initWithSuiteName:appGroupIdentifier];
  
  
  if([aUserDefaults boolForKey:@"shouldAutoClearCache"]){
    [[SharedUtils shared] clearCache];
    [aUserDefaults setBool:false forKey:@"shouldAutoClearCache"];
    [aUserDefaults synchronize];
  }

  return self;
}

- (UIViewController *) firstAvailableUIViewController {
  // convenience function for casting and to "mask" the recursive function
  return (UIViewController *)[self traverseResponderChainForUIViewController:self];
}

- (id)traverseResponderChainForUIViewController:(id)view {
  id nextResponder = [view nextResponder];
  if ([nextResponder isKindOfClass:[UIViewController class]]) {
    return nextResponder;
  } else if ([nextResponder isKindOfClass:[UIView class]]) {
    return [self traverseResponderChainForUIViewController:nextResponder];
  } else {
    return nil;
  }
}

-(void)videoExitFullScreen:(NSNotification*)notif{
  if(_onVideoPlayerModeChange && _webView){
    NSMutableDictionary *event = [self baseEvent];
    event[@"fullScreenMode"] = @(0);
    _onVideoPlayerModeChange(event);
  }
}
-(void)videoMaximizedFullScreen:(NSNotification*)notif{
  if(_onVideoPlayerModeChange && _webView){
    NSMutableDictionary *event = [self baseEvent];
    event[@"fullScreenMode"] = @(1);
    _onVideoPlayerModeChange(event);
  }
}
- (void)setInjectJavaScript:(NSString *)injectJavaScript {
  _injectJavaScript = injectJavaScript;
  self.atStartScript = [[WKUserScript alloc] initWithSource:injectJavaScript
                                              injectionTime:WKUserScriptInjectionTimeAtDocumentStart
                                           forMainFrameOnly:_injectJavaScriptForMainFrameOnly];
  [self resetupScripts];
}

- (void)setInjectedJavaScript:(NSString *)script {
  _injectedJavaScript = script;
  self.atEndScript = [[WKUserScript alloc] initWithSource:script
                                            injectionTime:WKUserScriptInjectionTimeAtDocumentEnd
                                         forMainFrameOnly:_injectedJavaScriptForMainFrameOnly];
  [self resetupScripts];
}

- (void)setInjectedJavaScriptForMainFrameOnly:(BOOL)injectedJavaScriptForMainFrameOnly {
  _injectedJavaScriptForMainFrameOnly = injectedJavaScriptForMainFrameOnly;
  if (_injectedJavaScript != nil) {
    [self setInjectedJavaScript:_injectedJavaScript];
  }
}

- (void)setInjectJavaScriptForMainFrameOnly:(BOOL)injectJavaScriptForMainFrameOnly {
  _injectJavaScriptForMainFrameOnly = injectJavaScriptForMainFrameOnly;
  if (_injectJavaScript != nil) {
    [self setInjectJavaScript:_injectJavaScript];
  }
}

- (void)setMessagingEnabled:(BOOL)messagingEnabled {
//  _messagingEnabled = messagingEnabled;
//  [self setupPostMessageScript];
}

- (void)resetupScripts {
//  [_webView.configuration.userContentController removeAllUserScripts];
  [self setupPostMessageScript];
  if (self.atStartScript) {
    [_webView.configuration.userContentController addUserScript:self.atStartScript];
  }
  if (self.atEndScript) {
    [_webView.configuration.userContentController addUserScript:self.atEndScript];
  }
}

- (void)setupPostMessageScript {
  if (_messagingEnabled) {
    NSString *source = @"window.originalPostMessage = window.postMessage;"
    "window.postMessage = function(message, targetOrigin, transfer) {"
      "window.webkit.messageHandlers.reactNative.postMessage(message);"
      "if (typeof targetOrigin !== 'undefined') {"
        "window.originalPostMessage(message, targetOrigin, transfer);"
      "}"
    "};";
    WKUserScript *script = [[WKUserScript alloc] initWithSource:source
                                                  injectionTime:WKUserScriptInjectionTimeAtDocumentStart
                                               forMainFrameOnly:_injectedJavaScriptForMainFrameOnly];
    [_webView.configuration.userContentController addUserScript:script];
  }
}

- (void)loadRequest:(NSURLRequest *)request
{
  if (request.URL && _sendCookies) {
    NSDictionary *cookies = [NSHTTPCookie requestHeaderFieldsWithCookies:[[NSHTTPCookieStorage sharedHTTPCookieStorage] cookiesForURL:request.URL]];
    if ([cookies objectForKey:@"Cookie"]) {
      NSMutableURLRequest *mutableRequest = request.mutableCopy;
      [mutableRequest addValue:cookies[@"Cookie"] forHTTPHeaderField:@"Cookie"];
      request = mutableRequest;
    }
  }
  [_webView loadRequest:request];
}

-(void)setAllowsLinkPreview:(BOOL)allowsLinkPreview
{
  if ([_webView respondsToSelector:@selector(allowsLinkPreview)]) {
    _webView.allowsLinkPreview = allowsLinkPreview;
  }
}

-(void)setHideKeyboardAccessoryView:(BOOL)hideKeyboardAccessoryView
{
  if (!hideKeyboardAccessoryView) {
    return;
  }
  
  UIView* subview;
  for (UIView* view in _webView.scrollView.subviews) {
    if([[view.class description] hasPrefix:@"WKContent"])
      subview = view;
  }
  
  if(subview == nil) return;
  
  NSString* name = [NSString stringWithFormat:@"%@_SwizzleHelperWK", subview.class.superclass];
  Class newClass = NSClassFromString(name);
  
  if(newClass == nil)
  {
    newClass = objc_allocateClassPair(subview.class, [name cStringUsingEncoding:NSASCIIStringEncoding], 0);
    if(!newClass) return;
    
    Method method = class_getInstanceMethod([_SwizzleHelperWK class], @selector(inputAccessoryView));
    class_addMethod(newClass, @selector(inputAccessoryView), method_getImplementation(method), method_getTypeEncoding(method));
    
    objc_registerClassPair(newClass);
  }
  
  object_setClass(subview, newClass);
}

// https://github.com/Telerik-Verified-Plugins/WKWebView/commit/04e8296adeb61f289f9c698045c19b62d080c7e3
// https://stackoverflow.com/a/48623286/3297914
-(void)setKeyboardDisplayRequiresUserAction:(BOOL)keyboardDisplayRequiresUserAction
{
  if (!keyboardDisplayRequiresUserAction) {
    Class class = NSClassFromString(@"WKContentView");
    NSOperatingSystemVersion iOS_11_3_0 = (NSOperatingSystemVersion){11, 3, 0};
    
    if ([[NSProcessInfo processInfo] isOperatingSystemAtLeastVersion: iOS_11_3_0]) {
      SEL selector = sel_getUid("_startAssistingNode:userIsInteracting:blurPreviousNode:changingActivityState:userObject:");
      Method method = class_getInstanceMethod(class, selector);
      IMP original = method_getImplementation(method);
      IMP override = imp_implementationWithBlock(^void(id me, void* arg0, BOOL arg1, BOOL arg2, BOOL arg3, id arg4) {
        ((void (*)(id, SEL, void*, BOOL, BOOL, BOOL, id))original)(me, selector, arg0, TRUE, arg2, arg3, arg4);
      });
      method_setImplementation(method, override);
    } else {
      SEL selector = sel_getUid("_startAssistingNode:userIsInteracting:blurPreviousNode:userObject:");
      Method method = class_getInstanceMethod(class, selector);
      IMP original = method_getImplementation(method);
      IMP override = imp_implementationWithBlock(^void(id me, void* arg0, BOOL arg1, BOOL arg2, id arg3) {
        ((void (*)(id, SEL, void*, BOOL, BOOL, id))original)(me, selector, arg0, TRUE, arg2, arg3);
      });
      method_setImplementation(method, override);
    }
  }
}

#if defined(__IPHONE_OS_VERSION_MAX_ALLOWED) && __IPHONE_OS_VERSION_MAX_ALLOWED >= 110000 /* __IPHONE_11_0 */
- (void)setContentInsetAdjustmentBehavior:(UIScrollViewContentInsetAdjustmentBehavior)behavior
{
  // `contentInsetAdjustmentBehavior` is available since iOS 11.
  if ([_webView.scrollView respondsToSelector:@selector(setContentInsetAdjustmentBehavior:)]) {
    CGPoint contentOffset = _webView.scrollView.contentOffset;
    _webView.scrollView.contentInsetAdjustmentBehavior = behavior;
    _webView.scrollView.contentOffset = contentOffset;
  }
}
#endif

- (void)userContentController:(WKUserContentController *)userContentController didReceiveScriptMessage:(WKScriptMessage *)message
{
//  if (_onMessage && message.body && message.name) {
//    NSMutableDictionary<NSString *, id> *event = [self baseEvent];
//    [event addEntriesFromDictionary: @{
//                                       @"data": message.body,
//                                       @"name": message.name
//                                       }];
//    _onMessage(event);
//  }
}

- (void)goForward
{
  [_webView goForward];
}

- (void)evaluateJavaScript:(NSString *)javaScriptString
         completionHandler:(void (^)(id, NSError *error))completionHandler
{
  [_webView evaluateJavaScript:javaScriptString completionHandler:completionHandler];
}

- (void)postMessage:(NSString *)message
{
  NSDictionary *eventInitDict = @{
                                  @"data": message,
                                  };
  NSString *source = [NSString
                      stringWithFormat:@"document.dispatchEvent(new MessageEvent('message', %@));",
                      RCTJSONStringify(eventInitDict, NULL)
                      ];
  [_webView evaluateJavaScript:source completionHandler:nil];
}


- (void)goBack
{
  // Bug Handling -  https://eclat.atlassian.net/browse/MYL-1319
  self.currentMIMEType  = nil;
  self.currentUrl = nil;
  ///
  [_webView goBack];
}

- (BOOL)canGoBack
{
  return [_webView canGoBack];
}

- (BOOL)canGoForward
{
  return [_webView canGoForward];
}

- (void)reload
{
  [_webView reload];
  
}

- (void)stopLoading
{
  [_webView stopLoading];
}


-(void)setWhiteListedDomains:(NSArray *)whiteListedDomains{
  _whiteListedDomains = whiteListedDomains.copy;
  [[SharedUtils shared]setGblWhitelistedDomains:_whiteListedDomains];
}
-(void)setInstituteHostName:(NSString *)instituteHostName{
  _instituteHostName = instituteHostName;
  [[SharedUtils shared]setInstituteHostName:_instituteHostName];
}

-(void)setShouldStartProxy:(BOOL)shouldStartProxy{
  _shouldStartProxy = shouldStartProxy;
  NSLog(@"PROXY STATE CHANGED....");
}

- (void)setSource:(NSDictionary *)source
{
  if (![_source isEqualToDictionary:source]) {
    _source = [source copy];
    _sendCookies = [source[@"sendCookies"] boolValue];
    NSString *newUserAgent = [[SharedUtils shared] userAgentToInject];
    if (![newUserAgent containsString:@"Safari"] && source[@"customUserAgent"] != nil) {
         // Manually add the Safari version
         NSString *safariVersion = @"Safari/604.1";  // You can adjust the version based on iOS/WebKit updates.
         NSString *customUserAgent = [NSString stringWithFormat:@"%@ %@", newUserAgent, safariVersion];
         // Set the custom user agent with Safari version
      _webView.customUserAgent = customUserAgent;
    } else {
      _webView.customUserAgent = newUserAgent;
    }

//    [_webView evaluateJavaScript:@"navigator.userAgent" completionHandler:^(id __nullable userAgent, NSError * __nullable error) {
//        NSLog(@"%@", userAgent);
//    }];
  
    NSString *file = [RCTConvert NSString:source[@"file"]];
    
    NSString *allowingReadAccessToURL = [RCTConvert NSString:source[@"allowingReadAccessToURL"]];
    
    if (file && [_webView respondsToSelector:@selector(loadFileURL:allowingReadAccessToURL:)]) {
      NSURL *fileURL = [RCTConvert NSURL:file];
      NSURL *baseURL = [RCTConvert NSURL:allowingReadAccessToURL];
      [_webView loadFileURL:fileURL allowingReadAccessToURL:baseURL];
      return;
    }
    
    // Check for a static html source first
    NSString *html = [RCTConvert NSString:source[@"html"]];
    
    if (html){
      NSURL *baseURL;
      if([source[@"setBundleAsBase"] boolValue]){
        NSString *aRangyPath = [[NSBundle mainBundle] pathForResource:@"rangy-core" ofType:@"js"];
        aRangyPath = [aRangyPath stringByReplacingOccurrencesOfString:@"rangy-core.js" withString:@""];
        baseURL = [RCTConvert NSURL:aRangyPath];
      }else{
        baseURL = [RCTConvert NSURL:source[@"baseUrl"]];
        if (!baseURL) {
          baseURL = [NSURL URLWithString:@"about:blank"];
        }
      }
      [_webView loadHTMLString:html baseURL:baseURL];
      return;
    }
    
    NSMutableURLRequest *request = [RCTConvert NSURLRequest:source].mutableCopy;
    //TODO: "#" handling for Summons URL Encode Issue (HARDFIX)
    if([request.URL.host containsString:@"serialssolutions.com"]){
      NSString *aNewURL = [request.URL.absoluteString stringByReplacingOccurrencesOfString:@"%23" withString:@"#"];
      request.URL = [NSURL URLWithString:aNewURL];
    }
    if ([request.URL isEqual:_webView.URL]) {
      return;
    }
    if (!request.URL) {
      // Clear the webview
      [_webView loadHTMLString:@"" baseURL:nil];
      return;
    }
    [self loadRequest:request];
  }
}

- (void)layoutSubviews
{
  [super layoutSubviews];
  _webView.frame = self.bounds;
}

- (void)setContentInset:(UIEdgeInsets)contentInset
{
  _contentInset = contentInset;
  [RCTView autoAdjustInsetsForView:self
                    withScrollView:_webView.scrollView
                      updateOffset:NO];
}

- (void)setBackgroundColor:(UIColor *)backgroundColor
{
  CGFloat alpha = CGColorGetAlpha(backgroundColor.CGColor);
  self.opaque = _webView.opaque = _webView.scrollView.opaque = (alpha == 1.0);
  _webView.backgroundColor = _webView.scrollView.backgroundColor = backgroundColor;
}

- (UIColor *)backgroundColor
{
  return _webView.backgroundColor;
}

- (NSMutableDictionary<NSString *, id> *)baseEvent
{
  if(_webView){
    NSMutableDictionary<NSString *, id> *event = [[NSMutableDictionary alloc] initWithDictionary:@{
                                                                                                   @"url": _webView.URL.absoluteString ?: @"",
                                                                                                   @"loading" : @(_webView.loading),
                                                                                                   @"title": _webView.title,
                                                                                                   @"canGoBack": @(_webView.canGoBack),
                                                                                                   @"canGoForward" : @(_webView.canGoForward),
                                                                                                   }];
    
    return event;
  }else{
    NSMutableDictionary<NSString *, id> *event = [[NSMutableDictionary alloc] initWithDictionary:@{
                                                                                                   @"url": @"",
                                                                                                   @"loading" : @(FALSE),
                                                                                                   @"title": @"",
                                                                                                   @"canGoBack": @(FALSE),
                                                                                                   @"canGoForward" : @(FALSE),
                                                                                                   }];
    
    return event;
  }
  
}

- (void)refreshContentInset
{
  [RCTView autoAdjustInsetsForView:self
                    withScrollView:_webView.scrollView
                      updateOffset:YES];
}

-(void)handleObserverChange:(NSString *)keyPath
                   ofObject:(id)object
                     change:(NSDictionary *)change
                    context:(void *)context{
  if ([keyPath isEqualToString:@"loading"]) {
    if([change[@"new"] boolValue]){
        if (_onLoadingStart) {
        // We have this check to filter out iframe requests and whatnot
        NSMutableDictionary<NSString *, id> *event = [self baseEvent];
        [event addEntriesFromDictionary: @{
                                           @"url": [NSString stringWithFormat:@"%@",_webView.URL.absoluteURL],
                                           @"navigationType": @(WKNavigationTypeReload)
                                           }];
        _onLoadingStart(event);
      }
    }else{
      
      if (_onLoadingFinish) {
        _onLoadingFinish([self baseEvent]);
      }
    }
  }
  if ([keyPath isEqualToString:@"estimatedProgress"]) {
    if (!_onProgress) {
      return;
    }
    _onProgress(@{@"progress": [change objectForKey:NSKeyValueChangeNewKey]});
  }
  if([keyPath isEqualToString:@"URL"]){
    if (_onURLUpdate) {
      NSMutableDictionary *aEvent = [self baseEvent];
      _onURLUpdate(aEvent);
    }
  }
}
- (void)observeValueForKeyPath:(NSString *)keyPath
                      ofObject:(id)object
                        change:(NSDictionary *)change
                       context:(void *)context
{
  if([NSThread isMainThread]){
    [self handleObserverChange:keyPath ofObject:object change:change context:context];
  }else{
    dispatch_sync(dispatch_get_main_queue(), ^{
      [self handleObserverChange:keyPath ofObject:object change:change context:context];
    });
  }
}

- (void)dealloc
{
  if(_webView){
    [_webView removeObserver:self forKeyPath:@"estimatedProgress"];
    [_webView removeObserver:self forKeyPath:@"loading"];
    [_webView removeObserver:self forKeyPath:@"URL"];
    _webView.navigationDelegate = nil;
    _webView.UIDelegate = nil;
    _webView.scrollView.delegate = nil;
  }
  [[NSNotificationCenter defaultCenter]removeObserver:self];
}
-(void)clearKVO{
  if(_webView){
    [_webView removeObserver:self forKeyPath:@"estimatedProgress"];
    [_webView removeObserver:self forKeyPath:@"loading"];
    [_webView removeObserver:self forKeyPath:@"URL"];
    [[NSNotificationCenter defaultCenter]removeObserver:self name:@"UIWindowDidBecomeHiddenNotification" object:nil];
    [[NSNotificationCenter defaultCenter]removeObserver:self name:@"UIWindowDidBecomeVisibleNotification" object:nil];
    _webView.navigationDelegate = nil;
    _webView.navigationDelegate = nil;
    _webView.UIDelegate = nil;
    _webView.scrollView.delegate = nil;
    [_webView removeFromSuperview];
    _webView = nil;
  }
}

- (void)scrollViewDidScroll:(UIScrollView *)scrollView
{
  if (!scrollView.scrollEnabled) {
    scrollView.bounds = _webView.bounds;
    return;
  }
  NSDictionary *event = @{
                          @"contentOffset": @{
                              @"x": @(scrollView.contentOffset.x),
                              @"y": @(scrollView.contentOffset.y)
                              },
                          @"contentInset": @{
                              @"top": @(scrollView.contentInset.top),
                              @"left": @(scrollView.contentInset.left),
                              @"bottom": @(scrollView.contentInset.bottom),
                              @"right": @(scrollView.contentInset.right)
                              },
                          @"contentSize": @{
                              @"width": @(scrollView.contentSize.width),
                              @"height": @(scrollView.contentSize.height)
                              },
                          @"layoutMeasurement": @{
                              @"width": @(scrollView.frame.size.width),
                              @"height": @(scrollView.frame.size.height)
                              },
                          @"zoomScale": @(scrollView.zoomScale ?: 1),
                          };
  if(_onScroll)
    _onScroll(event);
}

#pragma mark - WKNavigationDelegate methods

#if DEBUG
- (void)webView:(WKWebView *)webView didReceiveAuthenticationChallenge:(NSURLAuthenticationChallenge *)challenge completionHandler:(void (^)(NSURLSessionAuthChallengeDisposition, NSURLCredential * _Nullable))completionHandler {
  if ([[[challenge protectionSpace]authenticationMethod] isEqualToString: @"NSURLAuthenticationMethodServerTrust"]) {
    NSURLCredential *newCredential = [[NSURLCredential alloc] initWithTrust:[challenge protectionSpace].serverTrust];
    completionHandler(NSURLSessionAuthChallengeUseCredential, newCredential);
  }else{
      completionHandler(NSURLSessionAuthChallengePerformDefaultHandling, nil);
  }
}
#endif

-(void) saveCurrentPage{
  NSDictionary *aInfo = [[SharedUtils shared] getInfoForMimeType:self.currentMIMEType];
  if(aInfo){
    NSMutableDictionary *aMutDict = [NSMutableDictionary dictionaryWithDictionary:aInfo];
    
    //TODO: ProQuest Journal's and Ebook Library Chapter Download Hard Fixes (HARDFIX)
    if(self.webView.URL.isFileURL && urlToFakeLocalFileLoad){
      aMutDict[@"fakeUrlOveride"] = urlToFakeLocalFileLoad.absoluteString;
    }

    if(self.currentUrl){
      [self downloadFileUsingRequest:self.currentUrl detectedMymeInfo:aMutDict];
    }
    else{
      [self downloadFileUsingRequest:self.webView.URL detectedMymeInfo:aMutDict];
    }
  }else{
    NSLog(@"Non-Supported file format");
  }
}

-(BOOL) downloadFromMIMEType: (WKNavigationResponse *)navigationResponse originalMIMETypeFromResponse:(NSString *)originalMIMETypeFromResponse{
  
  // ODM patch for changing mimetype
  if([navigationResponse.response.suggestedFilename.pathExtension isEqualToString:@"odm"]){
    self.currentMIMEType = @"application/x-od-media";
  }
  
  //TODO: Bloomsbury Applied Visual Arts pdf download fix
  if([navigationResponse.response.URL.host containsString:@"bloomsburyappliedvisualarts.com"] && [navigationResponse.response.URL.absoluteString containsString:@"app/downloadpdf"]){
    self.currentMIMEType = @"application/pdf";
  }
  
  //If PDF File detected.. Send an Event to RN
  NSDictionary *aInfo = [[SharedUtils shared] getInfoForMimeType:self.currentMIMEType];
  if(aInfo){
    [aInfo setValue:self.currentMIMEType forKey:@"originalMimeType"];
    [aInfo setValue:originalMIMETypeFromResponse forKey:@"originalMIMETypeFromResponse"];
    self.currentMIMEType = aInfo[@"mimeType"];
    previousTitle = navigationResponse.response.suggestedFilename;
    [self sendPDFDetectedNotification:_webView.URL.absoluteString detectedMimeType:aInfo];
    if(![aInfo[@"inCollection"] boolValue]){
      return true;
    }
    return false;
  }
  return false;
}

-(void)webView:(WKWebView *)webView decidePolicyForNavigationResponse:(WKNavigationResponse *)navigationResponse decisionHandler:(void (^)(WKNavigationResponsePolicy))decisionHandler{
  NSHTTPURLResponse *response = (NSHTTPURLResponse *)navigationResponse.response;
  self.currentMIMEType = navigationResponse.response.MIMEType;
  NSString *originalMIMEType = self.currentMIMEType;
  NSString *originalMIMETypeFromResponse = [response.allHeaderFields[@"Content-Type"] componentsSeparatedByString:@";"].firstObject;
  if(response.statusCode >= 500 && navigationResponse.isForMainFrame){
    NSMutableDictionary<NSString *, id> *eventObj = [self baseEvent];
    [eventObj addEntriesFromDictionary:@{
                                      @"domain": @"",
                                      @"code": @(response.statusCode),
                                      @"description": @"httpError",
                                      }];
    dispatch_after(dispatch_time(DISPATCH_TIME_NOW, (int64_t)(0.5 * NSEC_PER_SEC)), dispatch_get_main_queue(), ^{
      _onHttpError(eventObj);
    });
    decisionHandler(WKNavigationResponsePolicyAllow);
    return;
  }
  
  //TODO: JSTOR Fix (HARDFIX)
  /* Patch for JSTOR PDF download. If the Error occurs when status code is 403,
   in that case append foo=bar just to rebuild the request with parameter */
  if([navigationResponse.response.URL.host containsString:@"jstor.org"] && [(NSHTTPURLResponse*)navigationResponse.response statusCode] == 403 && ![navigationResponse.response.URL.absoluteString containsString:@"&foo=bar"]){
    __block NSURLRequest *aReBuiltURL = [NSURLRequest requestWithURL:[NSURL URLWithString:[NSString stringWithFormat:@"%@%@",webView.URL.absoluteString,@"&foo=bar"]]];
    decisionHandler(WKNavigationResponsePolicyCancel);
    dispatch_after(dispatch_time(DISPATCH_TIME_NOW, (int64_t)(0.5 * NSEC_PER_SEC)), dispatch_get_main_queue(), ^{
      [self loadRequest:aReBuiltURL];
    });
    return;
  }
  
  if(response.allHeaderFields[@"Content-Disposition"] && navigationResponse.response.suggestedFilename && ![navigationResponse.response.suggestedFilename.pathExtension isEqual:@""]){
    NSString *pathExtension = navigationResponse.response.suggestedFilename.pathExtension;
    if(!([pathExtension isEqualToString:@"html"] || [pathExtension isEqualToString:@"htm"])){
      
      //TODO: Cancelling OCDF File loading (HARDFIX)
      //OCDF file cancelling
      //http://api.rbdigitalglobal.com/v1/media-manager/ocdf?titleName=Harry_Potter_and_the_Philosopher_s_Stone&isbn=9781781102367
      if([self.currentMIMEType isEqualToString:@"application/txt"] && ([navigationResponse.response.suggestedFilename.pathExtension containsString:@"ocdf"] || [navigationResponse.response.URL.absoluteString containsString:@"media-manager/ocdf"])){
          decisionHandler(WKNavigationResponsePolicyCancel);
          return;
      }
      
      NSMutableDictionary *aInfo = [[SharedUtils shared] getInfoForFileExtension:pathExtension];
      if(aInfo){
        [aInfo setValue:self.currentMIMEType forKey:@"originalMimeType"];
        [aInfo setValue:originalMIMETypeFromResponse forKey:@"originalMIMETypeFromResponse"];
        self.currentMIMEType = aInfo[@"mimeType"];
        previousTitle = navigationResponse.response.suggestedFilename;
        
        //TODO: Dustri verlag pdf post download (HARDFIX)
        if([navigationResponse.response.URL.absoluteString containsString:@"dustri.com"] && [navigationResponse.response.URL.absoluteString containsString:@"index.php"] && previousTitle ){
          NSString *js = [NSString stringWithFormat:@"document.querySelector(\"input[value*='%@']\").value",previousTitle];
          [_webView evaluateJavaScript:js completionHandler:^(id _Nullable data, NSError * _Nullable error) {
            if(data && [data isKindOfClass:[NSString class]]){
              NSString *pdfURL = [NSString stringWithFormat:@"https://www.dustri.com/%@",data];
              NSURL *url = [NSURL URLWithString:pdfURL];
              [self loadRequest:[NSURLRequest requestWithURL:url]];
            }else{
            }
          }];
          decisionHandler(WKNavigationResponsePolicyCancel);
          return;
        }
        
        //TODO: IndiaStatAgri and indiastat other file post download (HARDFIX)
        if(([navigationResponse.response.URL.absoluteString containsString:@"indiastatagri.com"] || [navigationResponse.response.URL.absoluteString containsString:@"indiastat.com"]) && [navigationResponse.response.URL.absoluteString containsString:@"SubSection/DownloadTable"]){
          [_webView evaluateJavaScript:@"(function() { var inputs = document.querySelectorAll(\".download_text form input[name='__RequestVerificationToken']\")[0]; let arr = []; arr.push({ name: inputs.name,value: inputs.value}); return JSON.stringify(arr); })();" completionHandler:^(id _Nullable data, NSError * _Nullable error) {
            if(data && [data isKindOfClass:[NSString class]]){
              // NSLog(@"%@",data);
              NSArray *arr = [NSJSONSerialization JSONObjectWithData:[data dataUsingEncoding:NSUTF8StringEncoding] options:NSJSONReadingMutableContainers error:nil];
              NSMutableDictionary *mutDictFormData = [NSMutableDictionary dictionary];
                  for (NSDictionary *aTempDict in arr) {
                    [mutDictFormData setObject:aTempDict[@"value"] forKey:aTempDict[@"name"]];
                  }
              NSString *aCalledTo = navigationResponse.response.URL.absoluteString;
              if(self.onPDFDetected){
                NSMutableDictionary<NSString *, id> *event = [self baseEvent];
                event[@"url"] = navigationResponse.response.URL;
                event[@"mimeType"] = aInfo[@"mimeType"];
                event[@"pdfFound"] = @true;
                event[@"mimeInfo"] = aInfo;
                self.onPDFDetected(event);
              }
              urlToFakeLocalFileLoad = navigationResponse.response.URL;
              [self downloadFileInLocalAndLoadFileUsingRequest:[NSURL URLWithString:aCalledTo] detectedMymeInfo:aInfo formData:mutDictFormData formDataReq:false];
            }else{
              // NSLog(@"%@",error);
            }
          }];
          decisionHandler(WKNavigationResponsePolicyCancel);
          return;
        }
        
        //TODO: concrete POST download pdf Patch (HARDFIX)
        if([navigationResponse.response.URL.absoluteString containsString:@"concrete.org"] && [navigationResponse.response.URL.absoluteString containsString:@"EXCEL"]){
          [_webView evaluateJavaScript:@"(function() { var inputs = document.querySelectorAll('form#Form input'); let arr = []; for(let i = 0; i < inputs.length; i++){ if(inputs[i].type == 'hidden' || inputs[i].type == 'submit') { arr.push({ name: inputs[i].name, value: inputs[i].value });}} return JSON.stringify(arr); })();" completionHandler:^(id _Nullable data, NSError * _Nullable error) {
            if(data && [data isKindOfClass:[NSString class]]){
              // NSLog(@"%@",data);
              NSArray *arr = [NSJSONSerialization JSONObjectWithData:[data dataUsingEncoding:NSUTF8StringEncoding] options:NSJSONReadingMutableContainers error:nil];
              NSMutableDictionary *mutDictFormData = [NSMutableDictionary dictionary];
                  for (NSDictionary *aTempDict in arr) {
                    [mutDictFormData setObject:aTempDict[@"value"] forKey:aTempDict[@"name"]];
                  }
              NSString *aCalledTo = navigationResponse.response.URL.absoluteString;
              if(self.onPDFDetected){
                NSMutableDictionary<NSString *, id> *event = [self baseEvent];
                event[@"url"] = navigationResponse.response.URL;
                event[@"mimeType"] = aInfo[@"mimeType"];
                event[@"pdfFound"] = @true;
                event[@"mimeInfo"] = aInfo;
                self.onPDFDetected(event);
              }
              urlToFakeLocalFileLoad = navigationResponse.response.URL;
              [self downloadFileInLocalAndLoadFileUsingRequest:[NSURL URLWithString:aCalledTo] detectedMymeInfo:aInfo formData:mutDictFormData formDataReq:false];
            }else{
              // NSLog(@"%@",error);
            }
          }];
          decisionHandler(WKNavigationResponsePolicyCancel);
          return;
        }
        
        [self sendPDFDetectedNotification:_webView.URL.absoluteString detectedMimeType:aInfo];
        if(![aInfo[@"inCollection"] boolValue]){
          decisionHandler(WKNavigationResponsePolicyCancel);
          return;
        }
      } else if([self downloadFromMIMEType: navigationResponse originalMIMETypeFromResponse:originalMIMETypeFromResponse]){
          decisionHandler(WKNavigationResponsePolicyCancel);
          return;
      }
    } else if([self downloadFromMIMEType: navigationResponse originalMIMETypeFromResponse:originalMIMETypeFromResponse]){
        decisionHandler(WKNavigationResponsePolicyCancel);
        return;
    }
  }  else if([self downloadFromMIMEType: navigationResponse originalMIMETypeFromResponse:originalMIMETypeFromResponse]){
      decisionHandler(WKNavigationResponsePolicyCancel);
      return;
  }
   if(_onLoadingError && ([originalMIMEType isEqualToString:@"application/octet-stream"] || [originalMIMEType isEqualToString:@"application/force-download"] || [originalMIMETypeFromResponse isEqualToString:@"application/octet-stream"] || [originalMIMETypeFromResponse isEqualToString:@"application/force-download" ] || [originalMIMETypeFromResponse isEqualToString:@"('application/pdf', none)"] || [originalMIMETypeFromResponse isEqualToString:@"application/x-download"])){
     NSMutableDictionary<NSString *, id> *eventObj = [self baseEvent];
     if([navigationResponse.response.suggestedFilename.pathExtension containsString:@"pdf"] || navigationResponse.response.suggestedFilename.pathExtension == nil ){
       [eventObj addEntriesFromDictionary:@{
                                         @"domain": @"",
                                         @"code": @460,
                                         @"description": @"previewError",
                                         }];
       self.currentUrl = navigationResponse.response.URL;
       decisionHandler(WKNavigationResponsePolicyCancel);
       dispatch_after(dispatch_time(DISPATCH_TIME_NOW, (int64_t)(0.5 * NSEC_PER_SEC)), dispatch_get_main_queue(), ^{
       _onLoadingError(eventObj);
       });
       return;
     }
   }
     decisionHandler(WKNavigationResponsePolicyAllow);
 }

-(void)downloadFileUsingRequest:(NSURL*)aURL detectedMymeInfo:(NSDictionary*)mimeInfo{
  
  if([aURL.scheme isEqualToString:@"blob"]){
    NSString *aStringURL = [aURL.absoluteString stringByReplacingOccurrencesOfString:@"blob:" withString:@""];
    NSURL *aURL2 = [NSURL URLWithString:aStringURL];
    if(aURL2 && aURL2.host){
      aURL = aURL2;
    }else{
      //TODO: Handle the Blob Object Data differently
    }
  }
  
  WKWebsiteDataStore *aStore = [WKWebsiteDataStore  defaultDataStore];
  NSMutableArray *aCookies = [NSMutableArray array];
  
  [aStore.httpCookieStore getAllCookies:^(NSArray<NSHTTPCookie *> * _Nonnull cookies) {
    NSMutableURLRequest *aMutReq = [NSMutableURLRequest requestWithURL:aURL];
    if(aURL.host){
      for (NSHTTPCookie * _Nonnull obj in cookies) {
        if ([aURL.host isEqual:obj.domain] ||
            [aURL.host hasSuffix: [@"." stringByAppendingString:obj.domain]] ||
            ([obj.domain hasPrefix:@"."] && ([[@"." stringByAppendingString:aURL.host] isEqualToString:obj.domain] || [aURL.host hasSuffix:obj.domain]))
        )
        {
          [aCookies addObject:obj];

        }else{

        }
      }
      [aMutReq setAllHTTPHeaderFields:[NSHTTPCookie requestHeaderFieldsWithCookies:aCookies]];
    }
    //TODO:shodhganga pdf download (PATCH)
    if([aURL.absoluteString containsString:@"shodhganga.inflibnet.ac.in"]){
      [aMutReq setValue:@"https://shodhganga.inflibnet.ac.in" forHTTPHeaderField: @"Referer"];
    }
     //TODO:sciencedirect pdf download (PATCH)
     if([aURL.absoluteString containsString:@"sciencedirectassets.com"]){
      [aMutReq setValue:@"https://www.sciencedirect.com" forHTTPHeaderField: @"Referer"];
    }

    MLHeadRequester *aHeadRequester = [MLHeadRequester downloadWithRequest:aMutReq mimeType:mimeInfo downloadCompletion:^(NSString * _Nullable mimeType, NSURLRequest * _Nonnull req, MLHeadRequester *requester, NSURLResponse * _Nonnull res, NSError * _Nullable err, NSString * _Nullable savedAt, NSDictionary * _Nullable mimeInfo) {
      [self handleFileDownloadResponse:mimeType req:req requester:requester res:res err:err savedAt:savedAt mimeInfo:mimeInfo];
    }];
    aHeadRequester.title = _webView.title;
    [headRequestList addObject:aHeadRequester];
  }];
}

//TODO: A Special Function for Downloading the File and saving in local to Render in Webview later (HARDFIX)
-(void)downloadFileInLocalAndLoadFileUsingRequest:(NSURL*)aURL detectedMymeInfo:(NSDictionary*)mimeInfo formData:(NSDictionary*)formDataInfo formDataReq:(BOOL*)formDataReq{
  
  WKWebsiteDataStore *aStore = [WKWebsiteDataStore  defaultDataStore];
  NSMutableArray *aCookies = [NSMutableArray array];
  
  [aStore.httpCookieStore getAllCookies:^(NSArray<NSHTTPCookie *> * _Nonnull cookies) {
    for (NSHTTPCookie * _Nonnull obj in cookies) {
      if([aURL.host containsString:obj.domain]){
        [aCookies addObject:obj];
      }
    }
    
    NSMutableURLRequest *aMutReq = [NSMutableURLRequest requestWithURL:aURL];
    [aMutReq setAllHTTPHeaderFields:[NSHTTPCookie requestHeaderFieldsWithCookies:aCookies]];
    NSMutableDictionary *aMutInfo = mimeInfo.mutableCopy;
    if(mimeInfo && [mimeInfo[@"inCollection"] boolValue]){
      aMutInfo[@"forcedGrab"] = @(true);
    }
    
    
    if(_onLoadingStart){
      NSMutableDictionary<NSString *, id> *event = [self baseEvent];
      [event addEntriesFromDictionary: @{
                                         @"url": [NSString stringWithFormat:@"%@",aMutReq.URL.absoluteURL],
                                         @"navigationType": @(WKNavigationTypeReload)
                                         }];
      _onLoadingStart(event);
    }
    
    
    if(formDataInfo){
      //TODO: HardFix for ProQuest Journals where POST FormData required to get PDF content (HARDFIX)
      NSMutableURLRequest *aMutReq = [NSMutableURLRequest requestWithURL:aURL
                                                             cachePolicy:NSURLRequestUseProtocolCachePolicy
                                                         timeoutInterval:60.0];
      [aMutReq setHTTPMethod:@"POST"];
      [aMutReq setAllHTTPHeaderFields:[NSHTTPCookie requestHeaderFieldsWithCookies:cookies]];
      
      MLHeadRequester *aHeadRequester = [MLHeadRequester downloadWithRequest:aMutReq
                                  mimeType:aMutInfo
                        downloadCompletion:^(NSString * _Nullable mimeType, NSURLRequest * _Nonnull req, id  _Nonnull requester, NSURLResponse * _Nullable res, NSError * _Nullable err, NSString * _Nullable savedAt, NSDictionary * _Nullable mimeInfo) {
        if(mimeInfo && [mimeInfo[@"inCollection"] boolValue]){
          [self handlePDFDownloadResponse:mimeType req:req requester:requester res:res err:err savedAt:savedAt mimeInfo:mimeInfo];
        }
        else{
          [self handleFileDownloadResponse:mimeType req:req requester:requester res:res err:err savedAt:savedAt mimeInfo:mimeInfo];
        }
      } formDataReq:formDataReq formData:formDataInfo];
      aHeadRequester.title = _webView.title;
    }
    else{
        MLHeadRequester *aHeadRequester = [MLHeadRequester downloadWithRequest:aMutReq mimeType:aMutInfo downloadCompletion:^(NSString * _Nullable mimeType, NSURLRequest * _Nonnull req, MLHeadRequester *requester, NSURLResponse * _Nonnull res, NSError * _Nullable err, NSString * _Nullable savedAt, NSDictionary * _Nullable mimeInfo) {
          [self handlePDFDownloadResponse:mimeType req:req requester:requester res:res err:err savedAt:savedAt mimeInfo:mimeInfo];
        }];
      aHeadRequester.title = _webView.title;
    }
    
//    [headRequestList addObject:aHeadRequester];
  }];
}
-(void)handlePDFDownloadResponse:(NSString * _Nullable)mimeType
                             req:(NSURLRequest * _Nonnull) req
                       requester:(MLHeadRequester *)requester
                             res:(NSURLResponse * _Nonnull) res
                             err:(NSError * _Nullable) err
                         savedAt:(NSString * _Nullable) savedAt
                        mimeInfo:(NSDictionary * _Nullable) mimeInfo{
  if([NSThread isMainThread]){
    if(_onLoadingFinish){
      NSMutableDictionary<NSString *, id> *event = [self baseEvent];
      [event addEntriesFromDictionary: @{
                                         @"url": [NSString stringWithFormat:@"%@",req.URL.absoluteURL],
                                         @"navigationType": @(WKNavigationTypeReload)
                                         }];
      _onLoadingFinish(event);
    }
    if(savedAt){
//      urlToFakeLocalFileLoad = res.URL;
      previousTitle = requester.title ? requester.title : res.URL.lastPathComponent;
      [self.webView loadFileURL:[NSURL fileURLWithPath:savedAt]
      allowingReadAccessToURL:[NSURL fileURLWithPath:savedAt]];
    }else{
      //Something went wrong..
      NSLog(@"%@",err);
      NSMutableDictionary<NSString *, id> *event = [self baseEvent];
      event[@"isFailed"] = @(true);
      NSString *aErrInfoString;
      if([NSJSONSerialization isValidJSONObject:err.userInfo]){
        NSError *aparseErr;
        NSData *errData = [NSJSONSerialization dataWithJSONObject:err.userInfo options:NSJSONWritingSortedKeys error:&aparseErr];
        if(!aparseErr)
          aErrInfoString = [[NSString alloc]initWithData:errData encoding:NSUTF8StringEncoding];
        else
          aErrInfoString = err.description;
        
      }else{
        aErrInfoString = err.description;
      }
      event[@"errorParam"] = @{
                               @"url":req.URL.absoluteString ? req.URL.absoluteString : @"URL_NOT_FOUND",
                               @"error":err.domain ? err.domain :@"ERR_NO_DOMAIN",
                               @"info":aErrInfoString ? aErrInfoString: @"ERROR_NO_DESC"
                               };
      if(mimeInfo){
        [event setObject:mimeInfo forKey:@"mimeInfo"];
      }
      self.onPDFDetected(event);
    }
  }else{
    dispatch_sync(dispatch_get_main_queue(), ^{
      [self handlePDFDownloadResponse:mimeType
                                  req:req requester:requester res:res err:err savedAt:savedAt mimeInfo:mimeInfo];
    });
  }
}

-(void)handleFileDownloadResponse:(NSString * _Nullable)mimeType
                             req:(NSURLRequest * _Nonnull) req
                       requester:(MLHeadRequester *)requester
                             res:(NSURLResponse * _Nonnull) res
                             err:(NSError * _Nullable) err
                         savedAt:(NSString * _Nullable) savedAt
                        mimeInfo:(NSDictionary * _Nullable) mimeInfo{
  
  if(self.onPDFDetected){
    NSMutableDictionary<NSString *, id> *event = [self baseEvent];
    if(!res && err){
      //Something went wrong
      event[@"isFailed"] = @(true);
      NSString *aErrInfoString;
      if([NSJSONSerialization isValidJSONObject:err.userInfo]){
        NSError *aparseErr;
        NSData *errData = [NSJSONSerialization dataWithJSONObject:err.userInfo options:NSJSONWritingSortedKeys error:&aparseErr];
        
        if(!aparseErr)
          aErrInfoString = [[NSString alloc]initWithData:errData encoding:NSUTF8StringEncoding];
        else
          aErrInfoString = err.description;
        
      }else{
        aErrInfoString = err.description;
      }
      
      event[@"errorParam"] = @{
                               @"url":req.URL.absoluteString ? req.URL.absoluteString : @"URL_NOT_FOUND",
                               @"error":err.domain ? err.domain :@"ERR_NO_DOMAIN",
                               @"info":aErrInfoString
                               };
      if(mimeInfo){
        [event setObject:mimeInfo forKey:@"mimeInfo"];
      }
      self.onPDFDetected(event);
    }else{
      
      //TODO: The URL set in Var for ProQuest Journals eBook Central. (HARDFIX)
      BOOL shouldFakeURL = (req.URL.isFileURL && urlToFakeLocalFileLoad);
      NSString *aStrURL = shouldFakeURL ? urlToFakeLocalFileLoad.absoluteString: req.URL.absoluteString;
      
      event[@"url"] = aStrURL;
      event[@"title"] = requester.title ? requester.title : (previousTitle ? previousTitle : _webView.title) ;
      
      if(_doiData[@"title"] && [_doiData[@"title"] length]>0){
        event[@"title"] = _doiData[@"title"];
      }
      
      if(savedAt){
        [event setObject:savedAt forKey:@"savedAt"];
      }
      if(mimeInfo){
        [event setObject:mimeInfo forKey:@"mimeInfo"];
      }
      
      self.onPDFDetected(event);
      if(_doiData && self.onDOIDetection){
        NSMutableDictionary<NSString *, id> *event = [self baseEvent];
        [event setObject:_doiData[@"doi"] forKey:@"doi"];
        [event setObject:_doiData[@"title"] forKey:@"title"];
        [event setObject:shouldFakeURL ? aStrURL : self.webView.URL.absoluteString forKey:@"url"];
        [event setObject:@"PDF" forKey:@"type"];
        self.onDOIDetection(event);
      }
    }
  }
}

-(void)webView:(WKWebView *)webView decidePolicyForNavigationAction:(WKNavigationAction *)navigationAction decisionHandler:(void (^)(WKNavigationActionPolicy))decisionHandler{
  
  //TODO: ProQuest eBook Patch (HARDFIX)
  if([navigationAction.request.URL.host isEqualToString:@"ebookcentral.proquest.com"] && [navigationAction.request.URL.absoluteString containsString:@"printPage-b.action?"] && [navigationAction.request.URL.absoluteString containsString:@"downloadToken"]){
      NSDictionary *aInfo = [[SharedUtils shared]getInfoForMimeType:@"application/pdf"];
      urlToFakeLocalFileLoad = navigationAction.request.URL;
    [self downloadFileInLocalAndLoadFileUsingRequest:navigationAction.request.URL detectedMymeInfo:aInfo formData:nil formDataReq:false];
      decisionHandler(WKNavigationActionPolicyCancel);
      return;
  }
  //TODO: ProQuest Journals Patch (HARDFIX)
  if([navigationAction.request.URL.absoluteString containsString:@"proquest.com/saveasdownloadprogress.getfileform"]){
      [_webView evaluateJavaScript:@"document.querySelector(\"#getFileForm input\").getAttribute(\"value\")" completionHandler:^(id _Nullable data, NSError * _Nullable error) {
        if(data && [data isKindOfClass:[NSString class]]){
            NSLog(@"%@",data);
          NSString *aCalledTo = @"https://www.proquest.com/saveasdownloadprogress.getfileform";
          NSDictionary *aInfo = [[SharedUtils shared]getInfoForMimeType:@"application/pdf"];
          urlToFakeLocalFileLoad = [NSURL URLWithString:[NSString stringWithFormat:@"%@?%@&%f",_webView.URL.absoluteString,data,[[NSDate date] timeIntervalSince1970]]];
          [self downloadFileInLocalAndLoadFileUsingRequest:[NSURL URLWithString:aCalledTo] detectedMymeInfo:aInfo formData:@{@"t:formdata":data} formDataReq:false];
        }else{
          NSLog(@"%@",error);
        }
      }];
      
      decisionHandler(WKNavigationActionPolicyCancel);
      return;
  }
  
  //TODO: igi-global POST download pdf Patch (HARDFIX)
  if([navigationAction.request.URL.absoluteString containsString:@"igi-global.com"] && ([navigationAction.request.URL.absoluteString containsString:@"gateway/article"] || [navigationAction.request.URL.absoluteString containsString:@"gateway/issue"]) && [navigationAction.request.HTTPMethod isEqualToString:@"POST"]){
      [_webView evaluateJavaScript:@"(function() { var inputs = document.querySelectorAll(\"form input[type='hidden']\"); let arr = []; for(let i = 0; i < inputs.length; i++){ arr.push({ name: inputs[i].name,value: inputs[i].value });} return JSON.stringify(arr); })();" completionHandler:^(id _Nullable data, NSError * _Nullable error) {
        if(data && [data isKindOfClass:[NSString class]]){
//          NSLog(@"%@",data);
          NSArray *arr = [NSJSONSerialization JSONObjectWithData:[data dataUsingEncoding:NSUTF8StringEncoding] options:NSJSONReadingMutableContainers error:nil];
          NSMutableDictionary *mutDictFormData = [NSMutableDictionary dictionary];
              for (NSDictionary *aTempDict in arr) {
                [mutDictFormData setObject:aTempDict[@"value"] forKey:aTempDict[@"name"]];
              }
          NSString *aCalledTo = navigationAction.request.URL.absoluteString;
          NSDictionary *aInfo = [[SharedUtils shared]getInfoForMimeType:@"application/pdf"];
          urlToFakeLocalFileLoad = navigationAction.request.URL;
          [self downloadFileInLocalAndLoadFileUsingRequest:[NSURL URLWithString:aCalledTo] detectedMymeInfo:aInfo formData:mutDictFormData formDataReq:false];
        }else{
//          NSLog(@"%@",error);
        }
      }];
      decisionHandler(WKNavigationActionPolicyCancel);
      return;
  }
  
  //TODO: Corporate law advisor POST download pdf Patch (HARDFIX)
  if([navigationAction.request.URL.absoluteString containsString:@"claonline.in"] && ([navigationAction.request.URL.absoluteString containsString:@"UserAdmin/DisplayArticle"] || [navigationAction.request.URL.absoluteString containsString:@"UserAdmin/DisplayCaseLaws"] || [navigationAction.request.URL.absoluteString containsString:@"UserAdmin/DisplayNotify"] || [navigationAction.request.URL.absoluteString containsString:@"UserAdmin/DisplayQuery"]) && [navigationAction.request.HTTPMethod isEqualToString:@"POST"]){
      [_webView evaluateJavaScript:@"(function() { let inputButton = document.querySelector(\"form input[name='btnPrintTop']\"); var tempDoc; if(inputButton) { tempDoc = document; } else { tempDoc = document.querySelector(\"iframe#fancybox-frame\").contentDocument; } var inputs = tempDoc.querySelectorAll(\"form input[type='hidden']\"); let arr = []; for(let i = 0; i < inputs.length; i++){ arr.push({ name: inputs[i].name, value: inputs[i].value }); } let inputBtn = tempDoc.querySelector(\"form input[name='btnPrintTop']\"); arr.push({ name: inputBtn.name, value: inputBtn.value }); return JSON.stringify(arr); })();" completionHandler:^(id _Nullable data, NSError * _Nullable error) {
        if(data && [data isKindOfClass:[NSString class]]){
//          NSLog(@"%@",data);
          NSArray *arr = [NSJSONSerialization JSONObjectWithData:[data dataUsingEncoding:NSUTF8StringEncoding] options:NSJSONReadingMutableContainers error:nil];
          NSMutableDictionary *mutDictFormData = [NSMutableDictionary dictionary];
              for (NSDictionary *aTempDict in arr) {
                [mutDictFormData setObject:aTempDict[@"value"] forKey:aTempDict[@"name"]];
              }
          NSString *aCalledTo = navigationAction.request.URL.absoluteString;
          NSDictionary *aInfo = [[SharedUtils shared]getInfoForMimeType:@"application/pdf"];
          urlToFakeLocalFileLoad = navigationAction.request.URL;
          [self downloadFileInLocalAndLoadFileUsingRequest:[NSURL URLWithString:aCalledTo] detectedMymeInfo:aInfo formData:mutDictFormData formDataReq:false];
        }else{
//          NSLog(@"%@",error);
        }
      }];
      decisionHandler(WKNavigationActionPolicyCancel);
      return;
  }
  
  //TODO: concrete POST download pdf Patch (HARDFIX)
  if([navigationAction.request.URL.absoluteString containsString:@"concrete.org"] && [navigationAction.request.URL.absoluteString containsString:@"DOWNLOAD"] && [navigationAction.request.HTTPMethod isEqualToString:@"POST"]){
      [_webView evaluateJavaScript:@"(function() { var inputs = document.querySelectorAll('form#Form input'); let arr = []; for(let i = 0; i < inputs.length; i++){ if(inputs[i].type == 'hidden' || inputs[i].type == 'submit') { arr.push({ name: inputs[i].name, value: inputs[i].value });}} return JSON.stringify(arr); })();" completionHandler:^(id _Nullable data, NSError * _Nullable error) {
        if(data && [data isKindOfClass:[NSString class]]){
//        NSLog(@"%@",data);
          NSArray *arr = [NSJSONSerialization JSONObjectWithData:[data dataUsingEncoding:NSUTF8StringEncoding] options:NSJSONReadingMutableContainers error:nil];
          NSMutableDictionary *mutDictFormData = [NSMutableDictionary dictionary];
              for (NSDictionary *aTempDict in arr) {
                [mutDictFormData setObject:aTempDict[@"value"] forKey:aTempDict[@"name"]];
              }
          NSString *aCalledTo = navigationAction.request.URL.absoluteString;
          NSDictionary *aInfo = [[SharedUtils shared]getInfoForMimeType:@"application/pdf"];
          urlToFakeLocalFileLoad = navigationAction.request.URL;
          [self downloadFileInLocalAndLoadFileUsingRequest:[NSURL URLWithString:aCalledTo] detectedMymeInfo:aInfo formData:mutDictFormData formDataReq:false];
        }else{
//        NSLog(@"%@",error);
        }
      }];
      decisionHandler(WKNavigationActionPolicyCancel);
      return;
  }

  //TODO: engineering village POST download pdf Patch (HARDFIX)
  if([navigationAction.request.URL.absoluteString containsString:@"engineeringvillage.com"] && [navigationAction.request.URL.absoluteString containsString:@"delivery/download/submit"]){
      [_webView evaluateJavaScript:@"(function() { var inputs = document.querySelectorAll('form#download input'); let arr = []; for(let i = 0; i < inputs.length; i++){ if(inputs[i].type == 'hidden') { arr.push({ name: inputs[i].name, value: inputs[i].value });} else if((inputs[i].type == 'radio' || inputs[i].type == 'checkbox') && inputs[i].checked){ arr.push({ name: inputs[i].name, value: inputs[i].value });} } return JSON.stringify(arr); })();" completionHandler:^(id _Nullable data, NSError * _Nullable error) {
        if(data && [data isKindOfClass:[NSString class]]){
//          NSLog(@"%@",data);
          NSArray *arr = [NSJSONSerialization JSONObjectWithData:[data dataUsingEncoding:NSUTF8StringEncoding] options:NSJSONReadingMutableContainers error:nil];
          NSMutableDictionary *mutDictFormData = [NSMutableDictionary dictionary];
              for (NSDictionary *aTempDict in arr) {
                [mutDictFormData setObject:aTempDict[@"value"] forKey:aTempDict[@"name"]];
              }
          NSString *aCalledTo = navigationAction.request.URL.absoluteString;
          NSDictionary *aInfo;
          if([[mutDictFormData objectForKey:@"downloadformat"] containsString:@"csv"]){
            aInfo= [[SharedUtils shared]getInfoForMimeType:@"application/csv"];
          } else if([[mutDictFormData objectForKey:@"downloadformat"] containsString:@"excel"]){
            aInfo= [[SharedUtils shared]getInfoForMimeType:@"application/ms-excel"];
          } else if([[mutDictFormData objectForKey:@"downloadformat"] containsString:@"rtf"]){
            aInfo= [[SharedUtils shared]getInfoForMimeType:@"application/rtf"];
          } else if([[mutDictFormData objectForKey:@"downloadformat"] containsString:@"pdf"]){
            aInfo = [[SharedUtils shared]getInfoForMimeType:@"application/pdf"];
          } else{
            
          }
          if(self.onPDFDetected && ([[mutDictFormData objectForKey:@"downloadformat"] containsString:@"csv"] || [[mutDictFormData objectForKey:@"downloadformat"] containsString:@"excel"] || [[mutDictFormData objectForKey:@"downloadformat"] containsString:@"rtf"])){
            NSMutableDictionary<NSString *, id> *event = [self baseEvent];
            event[@"url"] = navigationAction.request.URL;
            event[@"mimeType"] = aInfo[@"mimeType"];
            event[@"pdfFound"] = @true;
            event[@"mimeInfo"] = aInfo;
            self.onPDFDetected(event);
          }
          if(aInfo){
          urlToFakeLocalFileLoad = [NSURL URLWithString:[NSString stringWithFormat:@"%@?&%f",_webView.URL.absoluteString,[[NSDate date] timeIntervalSince1970]]];
          [self downloadFileInLocalAndLoadFileUsingRequest:[NSURL URLWithString:aCalledTo] detectedMymeInfo:aInfo formData:mutDictFormData formDataReq:false];
          }
        }else{
//          NSLog(@"%@",error);
        }
      }];
      decisionHandler(WKNavigationActionPolicyCancel);
      return;
  }

  //TODO: eBook Academic Collection - Worldwide (EBSCOhost) POST download pdf Patch (HARDFIX)
  if([navigationAction.request.URL.absoluteString containsString:@"ebscohost.com"] && [navigationAction.request.URL.absoluteString containsString:@"ebookdelivery/DeliverPdfPage"]){
    [_webView evaluateJavaScript:@"(function() { var tempDoc = document.querySelector('iframe#printFrame').contentDocument; var inputs = tempDoc.querySelectorAll('form#printForm input'); let arr = []; for(let i = 0; i < inputs.length; i++){ arr.push({ name: inputs[i].name,value: inputs[i].value });} let textareaElem = tempDoc.querySelector('form#printForm textarea'); arr.push({ name: textareaElem.name, value: textareaElem.value }); return JSON.stringify(arr); })();" completionHandler:^(id _Nullable data, NSError * _Nullable error) {
      if(data && [data isKindOfClass:[NSString class]]){
        // NSLog(@"%@",data);
        NSArray *arr = [NSJSONSerialization JSONObjectWithData:[data dataUsingEncoding:NSUTF8StringEncoding] options:NSJSONReadingMutableContainers error:nil];
        NSMutableDictionary *mutDictFormData = [NSMutableDictionary dictionary];
            for (NSDictionary *aTempDict in arr) {
              [mutDictFormData setObject:aTempDict[@"value"] forKey:aTempDict[@"name"]];
            }
        NSString *aCalledTo = navigationAction.request.URL.absoluteString;
        NSDictionary *aInfo = [[SharedUtils shared]getInfoForMimeType:@"application/pdf"];
        urlToFakeLocalFileLoad = [NSURL URLWithString:[NSString stringWithFormat:@"%@?&%f",_webView.URL.absoluteString,[[NSDate date] timeIntervalSince1970]]];
        [self downloadFileInLocalAndLoadFileUsingRequest:[NSURL URLWithString:aCalledTo] detectedMymeInfo:aInfo formData:mutDictFormData formDataReq:false];
      }else{
//          NSLog(@"%@",error);
      }
    }];
    decisionHandler(WKNavigationActionPolicyCancel);
    return;
  }
    
  //TODO: mhMedical post download pdf Patch (HARDFIX)
  if([navigationAction.request.URL.absoluteString containsString:@"mhmedical.com"] && [navigationAction.request.URL.absoluteString containsString:@"MGHCustom/DownloadPdf"] ){
      [_webView evaluateJavaScript:@"(function() { var inputs = document.querySelectorAll(\"form[action='/MGHCustom/DownloadPdf/'] input\"); let arr = []; for(let i = 0; i < inputs.length; i++){ arr.push({ name: inputs[i].name,value: inputs[i].value});} return JSON.stringify(arr); })();" completionHandler:^(id _Nullable data, NSError * _Nullable error) {
        if(data && [data isKindOfClass:[NSString class]]){
//        NSLog(@"%@",data);
          NSArray *arr = [NSJSONSerialization JSONObjectWithData:[data dataUsingEncoding:NSUTF8StringEncoding] options:NSJSONReadingMutableContainers error:nil];
          NSMutableDictionary *mutDictFormData = [NSMutableDictionary dictionary];
              for (NSDictionary *aTempDict in arr) {
                [mutDictFormData setObject:aTempDict[@"value"] forKey:aTempDict[@"name"]];
              }
          NSString *aCalledTo = navigationAction.request.URL.absoluteString;
          NSDictionary *aInfo = [[SharedUtils shared]getInfoForMimeType:@"application/pdf"];
          urlToFakeLocalFileLoad = [NSURL URLWithString:[NSString stringWithFormat:@"%@?&%f",_webView.URL.absoluteString,[[NSDate date] timeIntervalSince1970]]];
          [self downloadFileInLocalAndLoadFileUsingRequest:[NSURL URLWithString:aCalledTo] detectedMymeInfo:aInfo formData:mutDictFormData formDataReq:true];
        }else{
          NSLog(@"%@",error);
        }
      }];

      decisionHandler(WKNavigationActionPolicyCancel);
      return;
  }
  
  //TODO: ccerdata file download Patch (HARDFIX)
  if([navigationAction.request.URL.absoluteString containsString:@"new.ccerdata.cn/Account/DownloadFile?"] && !navigationAction.targetFrame.isMainFrame){
      decisionHandler(WKNavigationActionPolicyCancel);
      [self loadRequest:[NSURLRequest requestWithURL:navigationAction.request.URL]];
      return;
  };

  //TODO: OCDF for RBDigital AudioBooks
  if([navigationAction.request.URL.absoluteString containsString:@"api.rbdigitalglobal.com/v1/media-manager/ocdf"]){
    decisionHandler(WKNavigationActionPolicyCancel);
    return;
  }

  // due to iframe pdf is not detected properly and which is why it was not showing in the preview as well
  if(([navigationAction.request.URL.absoluteString containsString:@"nipaers.com"] && [navigationAction.request.URL.absoluteString containsString:@"readfilev2"]) && !(navigationAction.targetFrame.isMainFrame)){
      decisionHandler(WKNavigationActionPolicyCancel);
      [self loadRequest:[NSURLRequest requestWithURL:navigationAction.request.URL]];
      return;
  }
  
  // due to iframe pdf is not detected properly and which is why it was not showing in the preview as well
  if(([navigationAction.request.URL.absoluteString containsString:@"actahort.org"] && [navigationAction.request.URL.absoluteString containsString:@"members/showpdf"]) && !(navigationAction.targetFrame.isMainFrame)){
      decisionHandler(WKNavigationActionPolicyCancel);
      [self loadRequest:[NSURLRequest requestWithURL:navigationAction.request.URL]];
      return;
  }
  
  //TODO: pdf download fail for World Technologies
  if([navigationAction.request.URL.absoluteString containsString:@"ebooks.wtbooks.org"] && [navigationAction.request.URL.absoluteString containsString:@"pdfjs.action=download"]){
      decisionHandler(WKNavigationActionPolicyCancel);
      NSURL *url = [NSURL URLWithString:[navigationAction.request.URL.absoluteString componentsSeparatedByString:@"#"].firstObject];
      [self loadRequest:[NSURLRequest requestWithURL:url]];
      return;
  }
  
  // due to iframe pdf is not detected properly and which is why it was not showing in the preview as well
  if([navigationAction.request.URL.absoluteString containsString:@"ebscohost.com/ContentServe"] && !(navigationAction.targetFrame.isMainFrame)){
      decisionHandler(WKNavigationActionPolicyCancel);
      [self loadRequest:[NSURLRequest requestWithURL:navigationAction.request.URL]];
      return;
  }
  
  // due to iframe pdf is not detected properly and which is why it was not showing in the preview as well
  if([navigationAction.request.URL.absoluteString containsString:@"cochranelibrary.com"] && [navigationAction.request.URL.absoluteString containsString:@".pdf"] && !(navigationAction.targetFrame.isMainFrame)){
      decisionHandler(WKNavigationActionPolicyCancel);
      [self loadRequest:[NSURLRequest requestWithURL:navigationAction.request.URL]];
      return;
  }

  // due to iframe pdf is not detected properly and which is why it was not showing in the preview as well
  if(([navigationAction.request.URL.absoluteString containsString:@"hathitrust.org"] && [navigationAction.request.URL.absoluteString containsString:@"imgsrv/download/pdf"]) && !(navigationAction.targetFrame.isMainFrame)){
      decisionHandler(WKNavigationActionPolicyCancel);
      [self loadRequest:[NSURLRequest requestWithURL:navigationAction.request.URL]];
      return;
  }
  
  if(!([navigationAction.request.URL.scheme isEqualToString:@"http"] || [navigationAction.request.URL.scheme isEqualToString:@"https"] || [navigationAction.request.URL.scheme isEqualToString:@"about"])){
    
    if([navigationAction.request.URL.scheme isEqualToString:@"file"] || [navigationAction.request.URL.scheme isEqualToString:@"blob"]){
      // We have this check to filter out iframe requests and whatnot
      
      //TODO: Handle PDF from ProQuest Journals (Non-FormData) since its been served as Blob in iOS 13+ (HARDFIX)
      if([navigationAction.request.URL.absoluteString containsString:@"proquest.com"] && previousPQURL){
        decisionHandler(WKNavigationActionPolicyCancel);
        [self loadRequest:[NSURLRequest requestWithURL:previousPQURL]];
      }else if(_onShouldStartLoadWithRequest){
        NSMutableDictionary<NSString *, id> *event = [self baseEvent];
        [event addEntriesFromDictionary: @{
                                           @"url": [NSString stringWithFormat:@"%@",_webView.URL.absoluteURL],
                                           @"navigationType": @(navigationAction.navigationType)
                                           }];
        _onShouldStartLoadWithRequest(event);
        decisionHandler(WKNavigationActionPolicyAllow);
      }else{
          decisionHandler(WKNavigationActionPolicyAllow);
      }
      
    }else if ([[UIApplication sharedApplication] canOpenURL:navigationAction.request.URL]) {
      [[UIApplication sharedApplication] openURL:navigationAction.request.URL options:@{} completionHandler:^(BOOL success) {
        NSLog(@"");
      }];
      decisionHandler(WKNavigationActionPolicyCancel);
    } else {
      NSLog(@"Sorry, you haven't install the %@", navigationAction.request.URL.scheme);
      decisionHandler(WKNavigationActionPolicyCancel);
    }
  }else{
    if([navigationAction.request.URL.absoluteString containsString:@"https://libbyapp.com/interview/authenticate/card?"] && ![alreadyLoaded isEqual:@"true"]){
        decisionHandler(WKNavigationActionPolicyCancel);
        alreadyLoaded = @"true";
        [self loadRequest:[NSURLRequest requestWithURL:navigationAction.request.URL]];
        return;
    } else {
      alreadyLoaded = @"false";
    }
    // We have this check to filter out iframe requests and whatnot
    if(_onShouldStartLoadWithRequest){
      NSMutableDictionary<NSString *, id> *event = [self baseEvent];
      [event addEntriesFromDictionary: @{
                                         @"url": [NSString stringWithFormat:@"%@",_webView.URL.absoluteURL],
                                         @"navigationType": @(navigationAction.navigationType)
                                         }];
      _onShouldStartLoadWithRequest(event);
    }
    decisionHandler(WKNavigationActionPolicyAllow);
  }
}


-(void)sendPDFDetectedNotification:(NSString*)aStrURL detectedMimeType:(NSDictionary*)infoMime{
  if(self.onPDFDetected){
    NSMutableDictionary<NSString *, id> *event = [self baseEvent];
    event[@"url"] = aStrURL;
    event[@"mimeType"] = infoMime[@"mimeType"];
    event[@"pdfFound"] = @true;
    event[@"mimeInfo"] = infoMime;
    self.onPDFDetected(event);
  }
  
  if(infoMime && ![infoMime[@"inCollection"] boolValue]){
    [self saveCurrentPage];
  }
}

-(void)webView:(WKWebView *)webView didFinishNavigation:(WKNavigation *)navigation{
  [_pullToRefresh endRefreshing];
  
  //Added below handling in response to BUG# eclat.atlassian.net/browse/MYL-1319
  if(!self.currentMIMEType){
    [self loadMimeTypeFromJS];
  }

  //TODO: Handle PDF from ProQuest Journals (Non-FormData) since its been served as Blob in iOS 13+ (HARDFIX)
  //* Patch for ProQuest Journals, */
  if([_webView.URL.host containsString:@"proquest.com"]){
    [_webView evaluateJavaScript:@"document.querySelector(\"#downloadPDFLink\").getAttribute(\"href\");" completionHandler:^(id _Nullable data, NSError * _Nullable error) {
      if(data && [data isKindOfClass:[NSString class]]){
          NSLog(@"%@",data);
        previousPQURL = [NSURL URLWithString:data];
      }else{
        NSLog(@"%@",error);
      }
    }];
  }
}
-(void)loadMimeTypeFromJS{
  [self.webView evaluateJavaScript:@"document.contentType" completionHandler:^(id _Nullable data, NSError * _Nullable error) {
    NSLog(@"%@",data);
    if(data && !error){
      self.currentMIMEType = data;
    }
  }];
}

-(void)requestDOI{
  [self.webView evaluateJavaScript:@"getDOIFromURL()" completionHandler:^(id _Nullable data, NSError * _Nullable error) {
    if(!error){
      if(_doiData && self.onDOIDetection){
        NSMutableDictionary<NSString *, id> *event = [self baseEvent];
        [event setObject:_doiData[@"doi"] forKey:@"doi"];
        [event setObject:_doiData[@"title"] forKey:@"title"];
        [event setObject:_doiData[@"biblioData"] forKey:@"biblioData"];
        [event setObject:self.webView.URL.absoluteString forKey:@"url"];
        [event setObject:@"HTML" forKey:@"type"];
        self.onDOIDetection(event);
      }
    }
  }];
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
-(void)checkHeadForRequest:(NSURLRequest*)req completion:(CompletionHandler)completion{
  NSMutableURLRequest *aURL  = req.mutableCopy;
  NSString *aStrURL = aURL.URL.absoluteString;
  aURL.URL = [NSURL URLWithString:aStrURL];
  NSMutableURLRequest *request = aURL;
  request.HTTPMethod = @"HEAD";
  if(!manager){
    NSURLSessionConfiguration *configuration = [NSURLSessionConfiguration defaultSessionConfiguration];
    session = [NSURLSession sessionWithConfiguration:configuration delegate:nil delegateQueue:nil];
  }
  NSURLSessionDataTask *postDataTask = [session dataTaskWithRequest:request completionHandler:^(NSData *data, NSURLResponse *response, NSError *error) {
    NSString *aMimeType = response.MIMEType;
    NSLog(@"HEAD - %@",aMimeType);
    if([aMimeType isEqualToString:@"application/pdf"]){
      completion(false,response.URL.absoluteString);
    }else{
      completion(true,response.URL.absoluteString);
    }
  }];
  [postDataTask resume];
}

-(void)webView:(WKWebView *)webView didStartProvisionalNavigation:(WKNavigation *)navigation{
  
}
-(void)webView:(WKWebView *)webView didFailNavigation:(WKNavigation *)navigation withError:(NSError *)error{
  
}
- (void)webView:(__unused WKWebView *)webView didFailProvisionalNavigation:(__unused WKNavigation *)navigation withError:(NSError *)error
{

  if (_onLoadingError && error.code!= 102 && ![error.domain isEqualToString:@"WebKitBlobResource"]) {
    if ([error.domain isEqualToString:NSURLErrorDomain] && error.code == NSURLErrorCancelled) {
      // NSURLErrorCancelled is reported when a page has a redirect OR if you load
      // a new URL in the WebView before the previous one came back. We can just
      // ignore these since they aren't real errors.
      // http://stackoverflow.com/questions/1024748/how-do-i-fix-nsurlerrordomain-error-999-in-iphone-3-0-os
      NSMutableDictionary<NSString *, id> *eventObj = [self baseEvent];
      [eventObj addEntriesFromDictionary:@{
                                           @"domain": error.domain,
                                           @"code": @(error.code),
                                           @"description": @"We do not have support of the file at this moment. Open the file",
                                           }];
      if(error.userInfo[@"NSErrorFailingURLKey"]){
        eventObj[@"url"] = [(NSURL*)error.userInfo[@"NSErrorFailingURLKey"] absoluteString];
      }
      _onLoadingError(eventObj);
      return;
    }

    NSMutableDictionary<NSString *, id> *eventObj = [self baseEvent];
    [eventObj addEntriesFromDictionary:@{
                                      @"domain": error.domain,
                                      @"code": @(error.code),
                                      @"description": error.localizedDescription,
                                      }];
    if(error.userInfo[@"NSErrorFailingURLKey"]){
      eventObj[@"url"] = [(NSURL*)error.userInfo[@"NSErrorFailingURLKey"] absoluteString];
    }
    _onLoadingError(eventObj);
  }
}



#pragma mark - WKUIDelegate

-(void) webViewDidClose:(WKWebView *)webView
{
  UIView *superView = webView.superview;
  [webView removeFromSuperview];
  [webView removeObserver:self forKeyPath:@"estimatedProgress"];
  [webView removeObserver:self forKeyPath:@"loading"];
  [webView removeObserver:self forKeyPath:@"URL"];
  webView.navigationDelegate = nil;
  webView.UIDelegate = nil;
  webView.scrollView.delegate = nil;
  if([superView.subviews.firstObject isKindOfClass:[WKWebView class]]){
    _webView = [superView.subviews firstObject];
    if (_onURLUpdate) {
      NSMutableDictionary *aEvent = [self baseEvent];
      _onURLUpdate(aEvent);
    }
    webView = nil;
  }
}

- (void)webView:(WKWebView *)webView runJavaScriptAlertPanelWithMessage:(NSString *)message initiatedByFrame:(WKFrameInfo *)frame completionHandler:(void (^)(void))completionHandler {
  UIAlertController *alertController = [UIAlertController alertControllerWithTitle:message message:nil preferredStyle:UIAlertControllerStyleAlert];
  
  [alertController addAction:[UIAlertAction actionWithTitle:NSLocalizedString(@"Close", nil) style:UIAlertActionStyleCancel handler:^(UIAlertAction *action) {
    completionHandler();
  }]];
  UIViewController *presentingController = RCTPresentedViewController();
  [presentingController presentViewController:alertController animated:YES completion:nil];
}

- (void)webView:(WKWebView *)webView runJavaScriptConfirmPanelWithMessage:(NSString *)message initiatedByFrame:(WKFrameInfo *)frame completionHandler:(void (^)(BOOL))completionHandler {
  
  // TODO We have to think message to confirm "YES"
  UIAlertController *alertController = [UIAlertController alertControllerWithTitle:message message:nil preferredStyle:UIAlertControllerStyleAlert];
  [alertController addAction:[UIAlertAction actionWithTitle:NSLocalizedString(@"OK", nil) style:UIAlertActionStyleDefault handler:^(UIAlertAction *action) {
    completionHandler(YES);
  }]];
  [alertController addAction:[UIAlertAction actionWithTitle:NSLocalizedString(@"Cancel", nil) style:UIAlertActionStyleCancel handler:^(UIAlertAction *action) {
    completionHandler(NO);
  }]];
  UIViewController *presentingController = RCTPresentedViewController();
  [presentingController presentViewController:alertController animated:YES completion:nil];
}

- (void)webView:(WKWebView *)webView runJavaScriptTextInputPanelWithPrompt:(NSString *)prompt defaultText:(NSString *)defaultText initiatedByFrame:(WKFrameInfo *)frame completionHandler:(void (^)(NSString *))completionHandler {
  
  UIAlertController *alertController = [UIAlertController alertControllerWithTitle:prompt message:nil preferredStyle:UIAlertControllerStyleAlert];
  [alertController addTextFieldWithConfigurationHandler:^(UITextField *textField) {
    textField.text = defaultText;
  }];
  
  [alertController addAction:[UIAlertAction actionWithTitle:NSLocalizedString(@"OK", nil) style:UIAlertActionStyleDefault handler:^(UIAlertAction *action) {
    NSString *input = ((UITextField *)alertController.textFields.firstObject).text;
    completionHandler(input);
  }]];
  
  [alertController addAction:[UIAlertAction actionWithTitle:NSLocalizedString(@"Cancel", nil) style:UIAlertActionStyleCancel handler:^(UIAlertAction *action) {
    completionHandler(nil);
  }]];
  UIViewController *presentingController = RCTPresentedViewController();
  [presentingController presentViewController:alertController animated:YES completion:nil];
}

- (WKWebView *)webView:(WKWebView *)webView createWebViewWithConfiguration:(WKWebViewConfiguration *)configuration forNavigationAction:(WKNavigationAction *)navigationAction windowFeatures:(WKWindowFeatures *)windowFeatures
{
  NSString *scheme = navigationAction.request.URL.scheme;
  if ((navigationAction.targetFrame.isMainFrame || _openNewWindowInWebView) && ([scheme isEqualToString:@"http"] || [scheme isEqualToString:@"https"])) {
    if([navigationAction.request.URL.absoluteString containsString:@"pressreader.com"] || [navigationAction.request.URL.absoluteString containsString:@"sfx12.usaco.co.jp"]){
      WKWebView *newWebview = [[WKWebView alloc]initWithFrame:webView.frame configuration:configuration];
      [webView.superview addSubview:newWebview];
      [newWebview setUIDelegate:self];
      [newWebview setNavigationDelegate:self];
      _webView = newWebview;
      [self setupPostMessageScript];
      [_webView addObserver:self forKeyPath:@"estimatedProgress" options:NSKeyValueObservingOptionNew context:nil];
      [_webView addObserver:self forKeyPath:@"loading" options:NSKeyValueObservingOptionNew context:nil];
      [_webView addObserver:self forKeyPath:@"URL" options:NSKeyValueObservingOptionNew context:nil];
      [webView.superview addSubview:_webView];
      //    _webViewInjectionHandler = [[MLJSInjectionHandler alloc]initWithWKWebView:self.webView delegate:self];
      return newWebview;
    }
    else{
      [webView stopLoading];
      [webView loadRequest:navigationAction.request];
    }
  } else {
    UIApplication *app = [UIApplication sharedApplication];
    NSURL *url = navigationAction.request.URL;
    if ([app canOpenURL:url]) {
      [app openURL:url options:@{} completionHandler:nil];
    }else{
      WKWebView *newWebview = [[WKWebView alloc]initWithFrame:webView.frame configuration:configuration];
      [webView.superview addSubview:newWebview];
//      dispatch_after(dispatch_time(DISPATCH_TIME_NOW, (int64_t)(4.0 * NSEC_PER_SEC)), dispatch_get_main_queue(), ^{
//        [_webView loadRequest:[NSURLRequest requestWithURL:aWebView.URL]];
//        [newWebview removeFromSuperview];
//      });
      return newWebview;
    }
//    return [[WKWebView alloc]init];
  }
  return nil;
}

- (void)webViewWebContentProcessDidTerminate:(WKWebView *)webView
{
  RCTLogWarn(@"Webview Process Terminated");
}

#pragma mark - Customized PArt
-(void)setEnableHighlightMenu:(BOOL)enableHighlightMenu{
  _enableHighlightMenu = enableHighlightMenu;
  if(enableHighlightMenu){
//    UIMenuItem *menuCopyItem = [[UIMenuItem alloc] initWithTitle:@"Copy"
//                                                          action:@selector(customCopy:)];
    
    UIMenuItem *menuDefineItem = [[UIMenuItem alloc] initWithTitle:@"Define"
                                                            action:@selector(defineTheTerm:)];
    
    NSMutableArray *aMenus = @[].mutableCopy;
    UIMenuItem *menuItem = [[UIMenuItem alloc] initWithTitle:@"Highlight"
                                                        action:@selector(highlightMe)];
      [aMenus insertObject:menuItem atIndex:0];
    [aMenus insertObject:menuDefineItem atIndex:1];
    
    [[UIMenuController sharedMenuController] setMenuItems: aMenus];
    [[UIMenuController sharedMenuController] update];
  }else{
    [UIMenuController sharedMenuController].menuItems = nil;
    [[UIMenuController sharedMenuController] update];
  }
}
-(void)highlightMe{
  if(_onMyLOFTMessage){
    NSMutableDictionary *event = [self baseEvent];
    event[@"contextMenu"] = @"HIGHLIGHT";
    _onMyLOFTMessage(event);
  }
}
-(void)customCopy:(id)sender{
//  [_pdfView copy:sender];
}
- (NSArray<NSString *> *)supportedEvents
{
  return @[@"Highlight"];
}

- (BOOL)canPerformAction:(SEL)action withSender:(id)sender
{
  BOOL can = [super canPerformAction:action withSender:sender];
  //    if (can){
  //        return can;
  //    }
  
  if (action == @selector(defineTheTerm:) || action == @selector(highlightMe) )
  {
    can = YES;
  }else{
    can = NO;
  }
  
  return can;
}


-(void)defineTheTerm:(NSString*)sender{
  
  [_webView evaluateJavaScript:@"window.getSelection().toString()"
                                    completionHandler:^(id _Nullable obj, NSError * _Nullable error) {
        if([obj isKindOfClass:[NSString class]]){
              NSString *aSelectedText = obj;
              if ([UIReferenceLibraryViewController dictionaryHasDefinitionForTerm:aSelectedText]) {
                  UIReferenceLibraryViewController* ref = [[UIReferenceLibraryViewController alloc] initWithTerm:aSelectedText];
                  UIViewController *aNvController = [self firstAvailableUIViewController];
                  [aNvController presentViewController:ref animated:YES completion:nil];
              }
        }
  }];
}



#pragma mark - Injection Handler Methods
-(void)injection:(MLJSInjectionHandler*)injectionHandler DidReceiveScraperData:(NSDictionary*)info{
  if(self.scrapCallback){
    self.scrapCallback(@[info]);
  }
  self.scrapCallback = nil;
}
-(void)injection:(MLJSInjectionHandler*)injectionHandler didReceiveDOI:(NSDictionary*)aData{
  NSLog(@"DOI Detection : %@",aData);
  NSString *aStrDOI = [aData[@"doi"] isKindOfClass:[NSNull class]] ?      nil : aData[@"doi"];
  if(aStrDOI){
    NSString *aStrTitle = [aData[@"title"] isKindOfClass:[NSNull class]] ?  @"" : aData[@"title"];
    NSString *aStrType = [aData[@"type"] isKindOfClass:[NSNull class]] ?    @"" : aData[@"type"];
    NSDictionary *aBiblioData = aData[@"biblioData"] ? aData[@"biblioData"] : @{};
    _doiData = @{@"doi":aStrDOI,@"title":aStrTitle,@"type":aStrType,@"biblioData":aBiblioData};
  }else{
    _doiData = @{@"doi":@"",@"title":@"",@"type":@"",@"biblioData":@{}};
  }
//  if(self.onDOIDetection){
//    NSMutableDictionary<NSString *, id> *event = [self baseEvent];
//
//    [event setObject:aStrDOI forKey:@"doi"];
//    [event setObject:aStrTitle forKey:@"title"];
//    [event setObject:self.webView.URL.absoluteString forKey:@"url"];
//    [event setObject:aStrType forKey:@"type"];
//    self.onDOIDetection(event);
//  }

  //  if([aData[@"type"] isEqualToString:@"PDF"] && self.onPDFDetected && eventTemp){
//    if(![aData[@"title"] isKindOfClass:[NSNull class]]){
//      eventTemp[@"title"] = aData[@"title"];
//    }
//    self.onPDFDetected(eventTemp.copy);
//    eventTemp = nil;
//  }
}
-(void)injection:(MLJSInjectionHandler*)injectionHandler didReceiveOnMessageEvent:(id)data{
  if(data){
    NSLog(@"On-MyLoft Message...");
    NSMutableDictionary *event = [self baseEvent];
    event[@"data"] = data;
    if(self.onMyLOFTMessage){
      self.onMyLOFTMessage(event);
    }
  }
}

#pragma mark - Quick View Delegate QLPreviewControllerDelegate
-(void)openPreview:(NSURL*)aURL{
  /*
   *  create the Quicklook controller.
   */
  
  QLPreviewController *qlController = [[QLPreviewController alloc] init];
  
  PreviewItem *item = [[PreviewItem alloc] initPreviewURL:aURL WithTitle:@"Article"];
  self.pdfDatasource = [[PDFDataSource alloc] initWithPreviewItem:item];
  qlController.dataSource = self.pdfDatasource;
  qlController.delegate = self;
  
  /*
   *  present the document.
   */
  UIViewController *aRoot = [[[UIApplication sharedApplication] delegate] window].rootViewController;
  [aRoot presentViewController:qlController
                      animated:YES completion:nil];
}

-(void)previewControllerDidDismiss:(QLPreviewController *)controller{
  self.pdfDatasource = nil;
}

@end
