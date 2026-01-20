#import <WebKit/WebKit.h>
#import <React/RCTView.h>
#import <React/RCTBridgeModule.h>
#import "MLJSInjectionHandler.h"

@class MLWKWebView;

/**
 * Special scheme used to pass messages to the injectedJavaScript
 * code without triggering a page load. Usage:
 *
 *   window.location.href = RCTJSNavigationScheme + '://hello'
 */
extern NSString *const RCTJSNavigationScheme;

@protocol MLWKWebViewDelegate <NSObject>

- (BOOL)webView:(MLWKWebView *)webView
shouldStartLoadForRequest:(NSMutableDictionary<NSString *, id> *)request
   withCallback:(RCTDirectEventBlock)callback;

@end

@interface MLWKWebView : RCTView <MLJSInjectionDelegate>

- (instancetype)initWithProcessPool:(WKProcessPool *)processPool;

@property (nonatomic, weak) id<MLWKWebViewDelegate> delegate;

@property (nonatomic, copy) NSDictionary *source;
@property (nonatomic, strong) NSDictionary *doiData;
@property (nonatomic, assign) UIEdgeInsets contentInset;
@property (nonatomic, assign) BOOL automaticallyAdjustContentInsets;
@property (nonatomic, assign) BOOL messagingEnabled;
@property (nonatomic, assign) BOOL allowsLinkPreview;
@property (nonatomic, assign) BOOL openNewWindowInWebView;
@property (nonatomic, assign) BOOL injectJavaScriptForMainFrameOnly;
@property (nonatomic, assign) BOOL injectedJavaScriptForMainFrameOnly;
@property (nonatomic, copy) NSString *injectJavaScript;
@property (nonatomic, copy) NSString *injectedJavaScript;
@property (nonatomic, assign) BOOL hideKeyboardAccessoryView;
@property (nonatomic, assign) BOOL keyboardDisplayRequiresUserAction;
@property (nonatomic, assign) BOOL enableHighlightMenu;
@property (nonatomic, assign) BOOL allowsPullToRefresh;
@property (nonatomic, strong) WKWebView *webView;
@property (nonatomic,strong) UIRefreshControl *pullToRefresh;
@property (nonatomic, strong) NSString *currentMIMEType;
@property (nonatomic, strong) NSString *currentUrl;
@property (strong, nonatomic) NSMutableArray *allowedFileSaveDep;
@property (nonatomic, strong) MLJSInjectionHandler *webViewInjectionHandler;
@property (nonatomic, copy) RCTDirectEventBlock onLoadingStart;
@property (nonatomic, copy) RCTDirectEventBlock onLoadingFinish;
@property (nonatomic, copy) RCTDirectEventBlock onURLUpdate;
@property (nonatomic, copy) RCTDirectEventBlock onVideoPlayerModeChange;
@property (nonatomic, copy) RCTDirectEventBlock onLoadingError;
@property (nonatomic, copy) RCTDirectEventBlock onHttpError;
@property (nonatomic, copy) RCTDirectEventBlock onShouldStartLoadWithRequest;
@property (nonatomic, copy) RCTDirectEventBlock onProgress;
@property (nonatomic, copy) RCTDirectEventBlock onMessage;
@property (nonatomic, copy) RCTDirectEventBlock onMyLOFTMessage;
@property (nonatomic, copy) RCTDirectEventBlock onScroll;
@property (nonatomic, copy) RCTDirectEventBlock onDOIDetection;
@property (nonatomic, copy) RCTDirectEventBlock onNavigationResponse;
@property (nonatomic, copy) RCTDirectEventBlock onPDFDetected;
@property (nonatomic, copy) RCTResponseSenderBlock scrapCallback;

- (NSMutableDictionary<NSString *, id> *)baseEvent;
- (void)goForward;
- (void)goBack;
- (BOOL)canGoBack;
- (BOOL)canGoForward;
- (void)reload;
- (void)stopLoading;
- (void)postMessage:(NSString *)message;
- (void)clearKVO;
- (void)evaluateJavaScript:(NSString *)javaScriptString completionHandler:(void (^)(id, NSError *error))completionHandler;
-(void)requestDOI;
-(void)saveCurrentPage;

@end
