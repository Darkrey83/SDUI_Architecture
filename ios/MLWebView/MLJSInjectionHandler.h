//
//  MLJSInjectionHandler.h
//  MyLOFT
//
//  Created by Mrugrajsinh Vansadia on 19/07/18.
//  Copyright © 2018 Eclat Engineering. All rights reserved.
//

#import <Foundation/Foundation.h>
#import <UIKit/UIKit.h>
#import <JavaScriptCore/JavaScriptCore.h>
#import <WebKit/WebKit.h>

typedef enum : NSUInteger {
  kArticleTypePDF,
  kArticleTypeHTML
} ArticleType;
@protocol MLJSInjectionDelegate;
@interface MLJSInjectionHandler : NSObject<WKScriptMessageHandler>{
  JSContext *context;
  BOOL isWebKit;
}

@property(nonatomic,weak)WKWebView *wkWebView;
@property(nonatomic,assign)ArticleType articleType;
@property(nonatomic,weak)id <MLJSInjectionDelegate> delegate;

-(instancetype)initWithWKWebView:(WKWebView*)webView delegate:(id<MLJSInjectionDelegate>)delegate;

// COMMENTED:4/6/2019
//-(void)injectScripts;
//-(void)injectDOIJS;
//-(void)injectDOIJSForced;
-(void)injectScraperJS;
-(void)updateWebkitConfiguration;
-(void)updateWebKitConfigForInvisibleWV;
//-(void)scrapFromHTMLString:(NSString*)strDOM url:(NSString*)strURL;
@end

@protocol MLJSInjectionDelegate
-(void)injection:(MLJSInjectionHandler*)injectionHandler DidReceiveScraperData:(NSDictionary*)info;
-(void)injection:(MLJSInjectionHandler*)injectionHandler didReceiveDOI:(NSDictionary*)aData;
-(void)injection:(MLJSInjectionHandler*)injectionHandler didReceiveOnMessageEvent:(id)aData;

@end
