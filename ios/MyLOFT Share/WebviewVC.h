//
//  WebviewVC.h
//  MyLOFT Share
//
//  Created by Mrugrajsinh Vansadia on 14/08/18.
//  Copyright © 2018 Eclat Engineering. All rights reserved.
//

#import <UIKit/UIKit.h>
#import <WebKit/WebKit.h>
#import "MLMLScrapedInfo.h"
@protocol ScraperWebViewDelegate
-(void)scraperWebviewDidFinishedProcessWithData:(MLMLScrapedInfo*)aInfo;
-(void)scraperWebviewDidFailed:(NSError*)error;
-(void)scraperWebviewDidReceivedDOIWithData:(NSDictionary*)aData;
@end

@interface WebviewVC : UIViewController{
  MLMLScrapedInfo *scrapedInfo;
  NSDictionary *doiInfo;
}
@property (strong, nonatomic) WKWebView *scraperWebView;
@property (strong, nonatomic) NSArray *whitelistDomains;
@property (strong, nonatomic)id<ScraperWebViewDelegate>scraperDelegate;
@end
