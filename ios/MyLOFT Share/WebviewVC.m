//
//  WebviewVC.m
//  MyLOFT Share
//
//  Created by Mrugrajsinh Vansadia on 14/08/18.
//  Copyright © 2018 Eclat Engineering. All rights reserved.
//

#import "WebviewVC.h"
#import "ShareVC.h"
#import "MLMLScrapedInfo.h"
#import "SharedUtils.h"
@interface WebviewVC ()<WKNavigationDelegate,WKScriptMessageHandler>
{
  WKWebViewConfiguration *config;
}
@end

@implementation WebviewVC

- (void)viewDidLoad {
    [super viewDidLoad];
  _scraperWebView.navigationDelegate = self;
  WKUserContentController *userController =[[WKUserContentController alloc]init];
  config = [[WKWebViewConfiguration alloc]init];
  config.userContentController = userController;
  self.scraperWebView = [[WKWebView alloc]initWithFrame:self.parentViewController.view.bounds configuration:config];
  self.scraperWebView.navigationDelegate = self;
  [self injection];
  [self.view addSubview:self.scraperWebView];
  
    // Do any additional setup after loading the view.
}

-(void)injection{
  
  NSString *onMessageSource = @""
  "var myloftMessage = function(data) {"
  "window.webkit.messageHandlers.myloftMessage.postMessage(data);"
  "};";
  WKUserScript *onMessageSourceScript = [[WKUserScript alloc] initWithSource:onMessageSource injectionTime:WKUserScriptInjectionTimeAtDocumentEnd forMainFrameOnly:YES];
  [_scraperWebView.configuration.userContentController addUserScript:onMessageSourceScript];
  [_scraperWebView.configuration.userContentController addScriptMessageHandler:self name:@"myloftMessage"];
  
  //Bundle JS
//  NSString *jsPath = [[NSBundle mainBundle] pathForResource:@"scraperJS" ofType:@"js"];
  NSString *jsPath = [[SharedUtils shared] getJSPath:@"scraperJS-2.js"];
  NSString *js = [NSString stringWithContentsOfFile:jsPath encoding:NSUTF8StringEncoding error:NULL];

  WKUserScript *aScript = [[WKUserScript alloc]initWithSource:js injectionTime:WKUserScriptInjectionTimeAtDocumentEnd forMainFrameOnly:YES];
  [_scraperWebView.configuration.userContentController addUserScript:aScript];
  
//  NSString *aMessageHandler = @"EntryPoint.myloftScrapArticleFromDOM({'url': window.location.href, 'dom': window.document.documentElement.outerHTML, 'platform': 'ios', 'deviceType': 'mobile', 'type': 'scrapeArticle'})";
//  WKUserScript *aMessageHandlingScript = [[WKUserScript alloc]initWithSource:aMessageHandler injectionTime:WKUserScriptInjectionTimeAtDocumentEnd forMainFrameOnly:YES];
//  [_scraperWebView.configuration.userContentController addUserScript:aMessageHandlingScript];
  
  
// COMMENTED:4/6/2019
//DOI detection Script Handler
//  NSString *jsDOIPath = [[NSBundle mainBundle] pathForResource:@"doiJS" ofType:@"js"];
//  NSString *jsDOIPath = [[SharedUtils shared] getJSPath:@"doiJS.js"];
//  NSString *doiInjectionSource = [NSString stringWithContentsOfFile:jsDOIPath encoding:NSUTF8StringEncoding error:NULL];
//  WKUserScript *doiInjectionSourceScript = [[WKUserScript alloc] initWithSource:doiInjectionSource injectionTime:WKUserScriptInjectionTimeAtDocumentEnd forMainFrameOnly:YES];
//  [_scraperWebView.configuration.userContentController addUserScript:doiInjectionSourceScript];
//
//
//  [_scraperWebView.configuration.userContentController addScriptMessageHandler:self name:@"myloftArticleDataScrapped"];
//  [_scraperWebView.configuration.userContentController addScriptMessageHandler:self name:@"iosDOI"];
  
}

- (void)didReceiveMemoryWarning {
  [super didReceiveMemoryWarning];
  // Dispose of any resources that can be recreated.
}

#pragma mark - WebView Delegate
-(void)webView:(WKWebView *)webView decidePolicyForNavigationAction:(WKNavigationAction *)navigationAction decisionHandler:(void (^)(WKNavigationActionPolicy))decisionHandler{
  NSLog(@"Page Loading STARTED............%@",navigationAction.request.URL.absoluteString);
  decisionHandler(WKNavigationActionPolicyAllow);
}
-(void)webView:(WKWebView *)webView didFailProvisionalNavigation:(WKNavigation *)navigation withError:(NSError *)error{
  NSLog(@"Page Loading Provisional FAILED............%@",error);
  //apnews.com error handling
  if(error.userInfo[@"NSErrorFailingURLStringKey"] && [error.userInfo[@"NSErrorFailingURLStringKey"] isEqualToString:webView.URL.absoluteString]){
    [self.scraperDelegate scraperWebviewDidFailed:error];
  }else{
    [self injectOnFinishCall];
  }
}
-(void)webView:(WKWebView *)webView didFailNavigation:(WKNavigation *)navigation withError:(NSError *)error{
  NSLog(@"Page Loading FAILED............%@",error);
  [self.scraperDelegate scraperWebviewDidFailed:error];
}
-(void)webView:(WKWebView *)webView didFinishNavigation:(WKNavigation *)navigation{
  NSLog(@"Page Loading Finished........");
  [self injectOnFinishCall];
}
-(void)injectOnFinishCall{
  [_scraperWebView evaluateJavaScript:@"EntryPoint.myloftScrapArticleFromDOM({'url': window.location.href, 'dom': window.document, 'platform': 'ios', 'deviceType': 'mobile', 'type': 'scrapeArticle'})"
                    completionHandler:^(id _Nullable data, NSError * _Nullable error) {
            NSLog(@"%@",error);
            if(error){
                NSLog(@"Failed to inject Scraping JS");
                [self.scraperDelegate scraperWebviewDidFailed:error];
            }
  }];
}
- (void)userContentController:(WKUserContentController *)userContentController didReceiveScriptMessage:(WKScriptMessage *)message{
  if([message.name isEqualToString:@"myloftMessage"]){
    NSString *aStr = message.body;
    NSLog(@"Scraping Finished........");
    NSDictionary *aInfo = [NSJSONSerialization JSONObjectWithData:[aStr dataUsingEncoding:NSUTF8StringEncoding] options:NSJSONReadingMutableContainers error:nil];
    scrapedInfo = [[MLMLScrapedInfo alloc]initWithDictionary:aInfo];
    
    NSString *aStrDomain = [[SharedUtils shared] getDomainFromURL:_scraperWebView.URL];
    if([_whitelistDomains containsObject:aStrDomain]){
      scrapedInfo.isSubscribedContent = YES;
    }
    [self sendCallbacks];
  }
// COMMENTED:4/6/2019
//  else if([message.name isEqualToString:@"iosDOI"]){
//    NSDictionary *data = message.body;
//    if(data){
//      if(self.scraperDelegate){
//        NSMutableDictionary *aMutInfo = [NSMutableDictionary dictionaryWithDictionary:data];
//        aMutInfo[@"type"] = @"HTML";
//        doiInfo = aMutInfo;
//        NSString *aStrDomain = [[SharedUtils shared] getDomainFromURL:_scraperWebView.URL];
//        if(doiInfo && [_whitelistDomains containsObject:aStrDomain]){
//          [self.scraperDelegate scraperWebviewDidReceivedDOIWithData:doiInfo];
//        }
//        [self sendCallbacks];
//      }
//    }
//  }
}

-(void)sendCallbacks{
  if(scrapedInfo)// && (doiInfo || !_whitelistDomains)
    [self.scraperDelegate scraperWebviewDidFinishedProcessWithData:scrapedInfo];
}

// COMMENTED:4/6/2019
//- (void)scrapFromInvisibleWV{
//  if(!webViewInjectionHandler){
//    webViewInjectionHandler = [[MLJSInjectionHandler alloc]initWithWebView:_scraperWebView delegate:self.scraperDelegate];
//  }
//  webViewInjectionHandler.articleType = kArticleTypeHTML;
//  [webViewInjectionHandler injectScraperJS];
//  [webViewInjectionHandler injectDOIJS];
//}

//-(void)injectScraperJS{
//  NSString *jsPath = [[NSBundle mainBundle] pathForResource:@"scraperJS" ofType:@"js"];
//  NSString *js = [NSString stringWithContentsOfFile:jsPath encoding:NSUTF8StringEncoding error:NULL];
//  [_scraperWebView stringByEvaluatingJavaScriptFromString:js];
//
//  JSContext *context =  [_scraperWebView valueForKeyPath:@"documentView.webView.mainFrame.javaScriptContext"];
//  [context evaluateScript:js];
//  context[@"myloftArticleDataScrapped"] = ^(NSString *data) {
//    NSData *aData = [data dataUsingEncoding:NSUTF8StringEncoding];
//    NSDictionary *aDict = [NSJSONSerialization JSONObjectWithData:aData
//                                                          options:NSJSONReadingMutableLeaves error:nil];
//    [_scraperDelegate scraperWebviewDidFinishedProcessWithData:aDict];
//  };
//  [context evaluateScript:[NSString stringWithFormat:@"EntryPoint.myloftScrapArticleFromDOM('%@',document.documentElement.outerHTML)",_scraperWebView.request.URL.absoluteString]];
//}
@end
