//
//  MLJSInjectionHandler.m
//  MyLOFT
//
//  Created by Mrugrajsinh Vansadia on 19/07/18.
//  Copyright © 2018 Eclat Engineering. All rights reserved.
//

#import "MLJSInjectionHandler.h"
#import "SharedUtils.h"

@implementation MLJSInjectionHandler

-(instancetype)initWithWKWebView:(WKWebView*)webView delegate:(id<MLJSInjectionDelegate>)delegate{
  if(!self){
    self = [super init];
  }
  isWebKit = YES;
  self.delegate = delegate;
  self.wkWebView = webView;
  if(webView){
      [self updateWebkitConfiguration];
  }
  return self;
}


-(void)injectScripts{
// COMMENTED:4/6/2019
//  [self injectDOIJS];
  [self injectScraperJS];
}

-(void)updateWebKitConfigForInvisibleWV{
  NSString *onMessageSource = @""
  "var myloftMessage = function(data) {"
  "window.webkit.messageHandlers.myloftMessage.postMessage(data);"
  "};";
  WKUserScript *onMessageSourceScript = [[WKUserScript alloc] initWithSource:onMessageSource injectionTime:WKUserScriptInjectionTimeAtDocumentEnd forMainFrameOnly:YES];
  [_wkWebView.configuration.userContentController addUserScript:onMessageSourceScript];
  
  //Pre-Inject ScraperJS Bundle
  NSString *jsPath = [[SharedUtils shared] getJSPath:@"scraperJS-2.js"];
  NSString *js = [NSString stringWithContentsOfFile:jsPath encoding:NSUTF8StringEncoding error:NULL];
  WKUserScript *scraperJS = [[WKUserScript alloc] initWithSource:js injectionTime:WKUserScriptInjectionTimeAtDocumentEnd forMainFrameOnly:YES];
  [_wkWebView.configuration.userContentController addUserScript:scraperJS];
}

-(void)updateWebkitConfiguration{
  // COMMENTED:4/6/2019
  //ArticleScraperData Script Handler
//  NSString *source = @""
//  "var myloftArticleDataScrapped = function(data) {"
//  "window.webkit.messageHandlers.myloftArticleDataScrapped.postMessage(data);"
//  "};";
//  WKUserScript *s = [[WKUserScript alloc] initWithSource:source injectionTime:WKUserScriptInjectionTimeAtDocumentEnd forMainFrameOnly:YES];
//  [_wkWebView.configuration.userContentController addUserScript:s];
  

  //OnMyLOFTMessage Script Handler
  NSString *onMessageSource = @""
  "var myloftMessage = function(data) {"
  "window.webkit.messageHandlers.myloftMessage.postMessage(data);"
  "};";
  WKUserScript *onMessageSourceScript = [[WKUserScript alloc] initWithSource:onMessageSource injectionTime:WKUserScriptInjectionTimeAtDocumentEnd forMainFrameOnly:YES];
  [_wkWebView.configuration.userContentController addUserScript:onMessageSourceScript];
  [_wkWebView.configuration.userContentController addScriptMessageHandler:self name:@"myloftMessage"];
  
  //Pre-Inject ScraperJS Bundle
  NSString *jsPath = [[SharedUtils shared] getJSPath:@"scraperJS-2.js"];
  NSString *js = [NSString stringWithContentsOfFile:jsPath encoding:NSUTF8StringEncoding error:NULL];
  WKUserScript *scraperJS = [[WKUserScript alloc] initWithSource:js injectionTime:WKUserScriptInjectionTimeAtDocumentEnd forMainFrameOnly:YES];
  [_wkWebView.configuration.userContentController addUserScript:scraperJS];
}

-(void)injectScraperJS{
  NSString *jsPath = [[SharedUtils shared] getJSPath:@"scraperJS-2.js"];
  NSString *js = [NSString stringWithContentsOfFile:jsPath encoding:NSUTF8StringEncoding error:NULL];
  
    if(_wkWebView){
        //TODO: WebKit implementation
        [_wkWebView evaluateJavaScript:js completionHandler:^(id _Nullable data, NSError * _Nullable error) {
          NSLog(@"%@",data);
        }];
        [_wkWebView evaluateJavaScript:@"EntryPoint.myloftScrapArticleFromDOM({'url': window.location.href, 'dom': window.document, 'platform': 'ios', 'deviceType': 'mobile', 'type': 'scrapeArticle'})" completionHandler:^(id _Nullable data, NSError * _Nullable error) {
          NSLog(@"%@",data);
        }];
        
    }

}

//#pragma mark - DOI
// COMMENTED:4/6/2019
//-(void)injectDOIJS{
//
//    //TODO: Webkit Implementation
//  if(isWebKit){
//    NSString *aDomain = [[SharedUtils shared] getDomainFromURL:_wkWebView.URL];
//    if(![[[SharedUtils shared] gblWhitelistedDomains] containsObject:aDomain]){
//      NSLog(@"No need of DOI Fetch, as URL is not in whitelist domains");
//      return;
//    }
////    NSString *jsPath = [[NSBundle mainBundle] pathForResource:@"doiJS" ofType:@"js"];
//    NSString *jsPath = [[SharedUtils shared] getJSPath:@"doiJS.js"];
//    NSString *js = [NSString stringWithContentsOfFile:jsPath encoding:NSUTF8StringEncoding error:NULL];
//    [_wkWebView evaluateJavaScript:js completionHandler:^(id _Nullable data, NSError * _Nullable error) {
//      NSLog(@"%@",data);
//    }];
//    NSString *doisource = @""
//    "var iosDOI = function(data) {"
//    "window.webkit.messageHandlers.iosDOI.postMessage(data);"
//    "};";
//    [_wkWebView evaluateJavaScript:doisource completionHandler:^(id _Nullable data, NSError * _Nullable error) {
//
//    }];
//    [_wkWebView evaluateJavaScript:[NSString stringWithFormat:@"getDOIFromURL()"] completionHandler:^(id _Nullable data, NSError * _Nullable error) {
//      NSLog(@"%@",data);
//    }];
//  }else{
//    NSString *aDomain = [[SharedUtils shared] getDomainFromURL:webView.request.URL];
//    if(![[[SharedUtils shared] gblWhitelistedDomains] containsObject:aDomain]){
//      NSLog(@"No need of DOI Fetch, as URL is not in whitelist domains");
//      return;
//    }
////    NSString *jsPath = [[NSBundle mainBundle] pathForResource:@"doiJS" ofType:@"js"];
//    NSString *jsPath = [[SharedUtils shared] getJSPath:@"doiJS.js"];
//    NSString *js = [NSString stringWithContentsOfFile:jsPath encoding:NSUTF8StringEncoding error:NULL];
//    [webView stringByEvaluatingJavaScriptFromString:js];
//    JSContext *context =  [webView valueForKeyPath:@"documentView.webView.mainFrame.javaScriptContext"];
//    context[@"iosDOI"] = ^(NSDictionary *data) {
//      if(data){
//        if(self.delegate){
//          NSMutableDictionary *aMutInfo = [NSMutableDictionary dictionaryWithDictionary:data];
//          aMutInfo[@"type"] = _articleType == kArticleTypeHTML ? @"HTML":@"PDF";
//          [self.delegate injection:self didReceiveDOI:aMutInfo];
//        }
//      }
//    };
//    [webView stringByEvaluatingJavaScriptFromString:[NSString stringWithFormat:@"getDOIFromURL()"]];
//  }
//}
//-(void)injectDOIJSForced{
//  if(isWebKit){
//    //TODO: Webkit Implementation
//  }else{
////    NSString *jsPath = [[NSBundle mainBundle] pathForResource:@"doiJS" ofType:@"js"];
//    NSString *jsPath = [[SharedUtils shared] getJSPath:@"doiJS.js"];
//    NSString *js = [NSString stringWithContentsOfFile:jsPath encoding:NSUTF8StringEncoding error:NULL];
//    [webView stringByEvaluatingJavaScriptFromString:js];
//    JSContext *context =  [webView valueForKeyPath:@"documentView.webView.mainFrame.javaScriptContext"];
//    context[@"iosDOI"] = ^(NSDictionary *data) {
//      if(data){
//        if(self.delegate){
//          NSMutableDictionary *aMutInfo = [NSMutableDictionary dictionaryWithDictionary:data];
//          aMutInfo[@"type"] = _articleType == kArticleTypeHTML ? @"HTML":@"PDF";
//          [self.delegate injection:self didReceiveDOI:aMutInfo];
//        }
//      }
//    };
//    [webView stringByEvaluatingJavaScriptFromString:[NSString stringWithFormat:@"getDOIFromURL()"]];
//  }
//}

#pragma mark - WKScriptMessageHandler Methods
- (void)userContentController:(WKUserContentController *)userContentController didReceiveScriptMessage:(WKScriptMessage *)message{
  NSLog(@"Message: %@",message);
// COMMENTED:4/6/2019
//  if([message.name isEqualToString:@"myloftArticleDataScrapped"]){
//    NSData *aData = [(NSString*)message.body dataUsingEncoding:NSUTF8StringEncoding];
//    NSDictionary *aDict = [NSJSONSerialization JSONObjectWithData:aData
//                                                          options:NSJSONReadingMutableLeaves error:nil];
//    if(self.delegate){
//      [self.delegate injection:self DidReceiveScraperData:aDict];
//    }
//  }else if([message.name isEqualToString:@"iosDOI"]){
//    NSDictionary *data = message.body;
//    if(data){
//      NSString *aStrDomain = [[SharedUtils shared] getDomainFromURL:_wkWebView.URL];
//      if(self.delegate && [[SharedUtils shared].gblWhitelistedDomains containsObject:aStrDomain]){
//        NSMutableDictionary *aMutInfo = [NSMutableDictionary dictionaryWithDictionary:data];
//        aMutInfo[@"type"] = _articleType == kArticleTypeHTML ? @"HTML":@"PDF";
//        [self.delegate injection:self didReceiveDOI:aMutInfo];
//      }
//    }
//  }else
  if([message.name isEqualToString:@"myloftMessage"]){
    NSDictionary *data = message.body;
    if(data){
      if(self.delegate){
        [self.delegate injection:self didReceiveOnMessageEvent:data];
      }
    }
  }
}
@end
