//
//  ShareVC.m
//  MyApp
//
//  Created by Mrugrajsinh Vansadia on 08/06/17.


#import "ShareVC.h"
#import "TagsVC.h"
#import <MobileCoreServices/MobileCoreServices.h>
#import "ExtToast+UIView.h"
#import "NSString+URLExtractor.h"
#import "Reachability.h"
#import "MLButton.h"
#import "CapsuleButton.h"
#import "NetworkHandler.h"
#import "NSArray+HOF.h"
#import "WebviewVC.h"
#import "AFNetworking.h"
#import "MLJSInjectionHandler.h"
#import "SharedUtils.h"
#import "WebviewVC.h"
#import <SafariServices/SafariServices.h>
#import "SharedUtils.h"
#import "MVVPNManager.h"
#import "SharedFileHandler.h"

@interface ShareVC ()<ShareCallbackDelegate,ScraperWebViewDelegate>{
  NSString *urlDetected;
  NSInteger urlCounter,attachmentIterations;
  BOOL isURLInProcess;
  BOOL shouldAlowToAutoDismiss;
    BOOL shouldLaunchApp;
  Reachability *rechability;
  NSTimer *timerToClose;
  NSMutableArray<MLTagModel*> *selectedTags;
  NSDictionary *articleData;
  WebviewVC *webViewVC;
  NSString *sourceAppId;
  NSMutableArray *detectedURLs;
}
@property (strong, nonatomic) IBOutlet UIView *viewLaunchAppNotice;
@property (weak, nonatomic) IBOutlet UIImageView *imgMyloftWord;
@property (weak, nonatomic) IBOutlet NSLayoutConstraint *btnWidth;
@property (weak, nonatomic) IBOutlet CapsuleButton *shareBtnControl;
@property (weak, nonatomic) IBOutlet UIView *bgView;

@end

@implementation ShareVC

-(void)willMoveToParentViewController:(UIViewController *)parent{
  NSLog(@"Extension opened from: %@",[parent valueForKey:(@"_hostBundleID")]);
  sourceAppId = [parent valueForKey:(@"_hostBundleID")];
}
- (void)viewDidLoad {
    [super viewDidLoad];
  
  detectedURLs = [NSMutableArray array];
    NSLog(@"%@",self.presentingViewController);
  
  NSString *appGroupIdentifier = [[NSBundle mainBundle] objectForInfoDictionaryKey:@"APP_GROUP_SHARE"];
  NSUserDefaults *aUserDefaults= [[NSUserDefaults alloc]initWithSuiteName:appGroupIdentifier];
  
    [[SharedUtils shared] setGblWhitelistedDomains:[[aUserDefaults objectForKey:@"whitelistedDomain"] componentsSeparatedByString:@","]];
  
    rechability = [Reachability reachabilityForInternetConnection];
    
    _shareBtnControl.alpha =  0.0;
    _shareBtnControl.transform = CGAffineTransformMakeTranslation(0, 100);
    
    UITapGestureRecognizer *aTapGesture = [[UITapGestureRecognizer alloc]initWithTarget:self
                                                                                 action:@selector(tagToDismiss)];
  
    _bgView.userInteractionEnabled = YES;
    [_bgView addGestureRecognizer:aTapGesture];
  
  [[SharedFileHandler shared] openFileHanlderWithURL:[NSURL fileURLWithPath:[[[SharedUtils shared] groupDocumentPath] stringByAppendingPathComponent:@"logs.log"]] createIfNeeded:YES];
  
  [[SharedFileHandler shared] writeJSONObjectToFile:@{@"event_name":@"ScreenView",@"event_ts":@([[SharedUtils shared] getJSTimeStamp]),@"params":@{@"previous":@"",@"name":@"ShareExtension"}}];
  
  if(![[NetworkHandler sharedInstance] loginToken]){
    [self.view makeToast:@"You are currently not logged in, please login to MyLOFT and try to save again" presentingView:self.view];
    self.view.userInteractionEnabled =  NO;
    dispatch_after(dispatch_time(DISPATCH_TIME_NOW, (int64_t)(3 * NSEC_PER_SEC)), dispatch_get_main_queue(), ^{
      [self dismissMe];
    });
  }else{
    [[NetworkHandler sharedInstance] refreshToken:^(NSDictionary *data, NSError *err) {
      NSLog(@"%@",data);
      if(err){
        [self dismissMe];
        return;
      }
      
      NSString *aStrToken = [[data objectForKey:@"refreshToken"] objectForKey:@"token"];
      
      NSString *appGroupIdentifier = [[NSBundle mainBundle] objectForInfoDictionaryKey:@"APP_GROUP_SHARE"];
      NSUserDefaults *aUserDefaults= [[NSUserDefaults alloc]initWithSuiteName:appGroupIdentifier];
      [aUserDefaults setObject:aStrToken forKey:@"token"];
      [aUserDefaults synchronize];
      [self startVPN:aStrToken];
      dispatch_after(dispatch_time(DISPATCH_TIME_NOW, (int64_t)(3 * NSEC_PER_SEC)), dispatch_get_main_queue(), ^{
        [self parseSharedItem];
      });
    }];
  }
}

-(void)startVPN:(NSString*)strToken{
  [[MVVPNManager sharedManager] setIsExtension:YES];
  [[MVVPNManager sharedManager] setProxyConfigWithLoad];
  [[MVVPNManager sharedManager] proxyConfig].proxyPass = strToken;
  
  if(!([[MVVPNManager sharedManager] vpnManager] && [[MVVPNManager sharedManager] vpnManager].connection.status == NEVPNStatusConnected)){
    [[MVVPNManager sharedManager] performSelectorOnMainThread:@selector(connect)
                                                   withObject:nil
                                                waitUntilDone:YES];
  }
}

-(void)expandButton{
  [self.view setNeedsUpdateConstraints];
  [UIView animateWithDuration:0.4 delay:0.0 usingSpringWithDamping:0.5 initialSpringVelocity:1.0 options:1 animations:^{
    _btnWidth.constant = 130;
    [self.view layoutIfNeeded];
  } completion:nil];
  [_shareBtnControl stopHovering];
  
  dispatch_after(dispatch_time(DISPATCH_TIME_NOW, (int64_t)(0.2 * NSEC_PER_SEC)), dispatch_get_main_queue(), ^{
      if(shouldLaunchApp){
        [_containerView insertSubview:_viewLaunchAppNotice belowSubview:_shareBtnControl];
          _viewLaunchAppNotice.frame = CGRectMake(20.0, _shareBtnControl.frame.origin.y-60.0, self.view.frame.size.width - 40.0, 90.0);
          _viewLaunchAppNotice.layer.cornerRadius = 8.0;
          _viewLaunchAppNotice.layer.masksToBounds = YES;
          [_shareBtnControl showWordMark];
      }else{
          [_shareBtnControl showTagButton];
      }
  });
}

-(void)showNotice{
  
  UIBezierPath *aToCircularMask = [UIBezierPath bezierPathWithOvalInRect:_viewLaunchAppNotice.frame];
  CGFloat x = _viewLaunchAppNotice.frame.origin.x + (_viewLaunchAppNotice.frame.size.width/2.0 - 10.0);
  CGFloat y = _viewLaunchAppNotice.frame.origin.y + (_viewLaunchAppNotice.frame.size.height - 20.0);
  UIBezierPath *aFromCircularMask = [UIBezierPath bezierPathWithOvalInRect:CGRectMake(x, y, 20, 20)];
  
  CAShapeLayer *aMaskLayer = [CAShapeLayer layer];
  aMaskLayer.path = aFromCircularMask.CGPath;
  
  CABasicAnimation *aAnim = [CABasicAnimation animationWithKeyPath:@"path"];
  aAnim.fromValue = aFromCircularMask;
  aAnim.toValue = aToCircularMask;
  aAnim.duration = 0.6;
  
  _viewLaunchAppNotice.layer.mask = aMaskLayer;
  [aMaskLayer addAnimation:aAnim forKey:@"path"];
  
}

-(void)parseSharedItem{
    urlCounter = 0;
    attachmentIterations = self.extensionContext.inputItems.count;
  
    for (NSExtensionItem *item in self.extensionContext.inputItems) {
        NSString *URLinPlainText = [self validateSharedText:[item.attributedContentText string]];
        if (URLinPlainText && URLinPlainText.length > 0)  {
            urlCounter += 1;
            [self shareURL:URLinPlainText]; //....................Share URL
//          [detectedURLs addObject:URLinPlainText];
        }
        if(item.attachments.count > 0){
            urlCounter += item.attachments.count;
            BOOL isValidURL = false;
            for (NSItemProvider *itemProvider in item.attachments) {
                if ([itemProvider hasItemConformingToTypeIdentifier:(NSString *)kUTTypeURL]) {
                    NSLog(@"URL ::::: ------------ %@",itemProvider);
                    
                    isValidURL = YES;
                    [itemProvider loadItemForTypeIdentifier:(NSString *)kUTTypeURL options:nil completionHandler:^(NSURL *url, NSError *error) {
                      
                        if(url.isFileURL){
                            dispatch_sync(dispatch_get_main_queue(), ^{
                                urlCounter--;
                                [self checkCounterAndDismiss];
                            });
                        }else{
                            NSString *urlString = url.absoluteString;
                            NSString *Extracted = [self validateSharedText:urlString];
                            dispatch_sync(dispatch_get_main_queue(), ^{
                                if(Extracted){
                                  [self shareURL:Extracted]; //....................Share URL
//                                  [detectedURLs addObject:URLinPlainText];
                                }else{
                                    urlCounter--;
                                    [self checkCounterAndDismiss];
                                }
                                
                            });
                        }
                        
                    }];
                }else{
                    urlCounter--;
                    [self checkCounterAndDismiss];
                }
            }
        }
        attachmentIterations--;
        [self checkCounterAndDismiss];
    }
  
//  NSLog(@"%@",detectedURLs);
//  [detectedURLs enumerateObjectsUsingBlock:^(NSString *obj, NSUInteger idx, BOOL * _Nonnull stop) {
//
//  }];
//  [self dismissMe];
}

- (void)didReceiveMemoryWarning {
  [super didReceiveMemoryWarning];
  // Dispose of any resources that can be recreated.
}


#pragma mark - Share Process Methods

//Step - 1
-(void)shareURL:(NSString*)strURL{
    if(isURLInProcess){
        return;
    }
    isURLInProcess = YES;
    urlDetected = strURL;
    if([NSThread isMainThread]){
        [self getTokenAndPostArticle:strURL];
    }else{
        dispatch_sync(dispatch_get_main_queue(), ^{
            [self getTokenAndPostArticle:strURL];
        });
    }
}
// Step - 2
-(void)getTokenAndPostArticle:(NSString*)strURL{
  [self showButtons];
  [self loadCotentOfURL];
}


// Step - 3
-(void)loadCotentOfURL{
//  if([self shouldLoadInWebview:urlDetected]){
    //If the domains are Open content, than load in WKWebview
    //Because WKWebview works good,but it can't work under proxy.
//  self.containerView.hidden = YES;
    webViewVC = [self.storyboard instantiateViewControllerWithIdentifier:@"WebviewVC"];
    webViewVC.whitelistDomains = [[SharedUtils shared] gblWhitelistedDomains];
    webViewVC.scraperDelegate = self;
    [self addChildViewController:webViewVC];
    [self.view insertSubview:webViewVC.view atIndex:0];
    webViewVC.view.userInteractionEnabled = NO;
    webViewVC.view.alpha = 0.0;
    [webViewVC.scraperWebView loadRequest:[NSURLRequest requestWithURL:[NSURL URLWithString:urlDetected]]];
  
//  }else{
//    NSDictionary *aVar = @{
//                           @"html": @"",
//                           @"image":@"",
//                           @"title": urlDetected,
//                           @"url": urlDetected,
//                           @"imageURL": @"",
//                           @"type": @"HTML",
//                           @"isReadable": @(false),
//                           @"pdf":@false
//                           };
//      shouldLaunchApp = YES;
//    [self expandButton];
//    [self postArticleData:aVar];
//    self.view.userInteractionEnabled =  YES;
//  }
}

#pragma mark - Share Delegate
-(void)scraperWebviewDidFinishedProcessWithData:(MLMLScrapedInfo*)aInfo{
  //DOI Reporting
  NSString *strDOI = aInfo.doi;
  NSDictionary *biblioData = aInfo.biblioData;
  if(strDOI && [strDOI isKindOfClass:[NSString class]]){
    [self postReportingData:webViewVC.scraperWebView.URL.absoluteString doi:strDOI bibData:biblioData];
  }else if(aInfo.isSubscribedContent){
    [self postReportingData:webViewVC.scraperWebView.URL.absoluteString doi:@"" bibData:@{}];
  }
  
  NSString *isReadabilityContent = aInfo.isReadabilityContent ? @"true":@"false";
  
  //Article Saving
  NSDictionary *aVar = @{
                         @"html": aInfo.html ? aInfo.html: @"",
                         @"image":aInfo.image ? aInfo.image : @"",
                         @"title": aInfo.title ? aInfo.title: @"",
                         @"url": aInfo.url ? aInfo.url : @"",
                         @"imageURL": aInfo.image ?aInfo.image : @"",
                         @"type": @"HTML",
                         @"isReadable": @(aInfo.readable),
                         @"pdf":aInfo.pdf,
                         @"viaTemplate":[NSNumber numberWithBool:!aInfo.isReadabilityContent]
                         };
  [self expandButton];
  NSLog(@"API CALL Started........");
  [self postArticleData:aVar];
  
  //Analytics Logging
  NSString *hasTemplate = aInfo.hasTemplate ? @"true":@"false";
  NSString *hasFullTextAccess = aInfo.hasFullTextAccess ? @"true":@"false";
  NSString *readable = aInfo.readable ? @"true":@"false";
  
  NSString *doi = aInfo.doi?aInfo.doi:@"";
  [[SharedFileHandler shared] writeJSONObjectToFile:@{@"event_name":@"ArticleSave",@"event_ts":@([[SharedUtils shared] getJSTimeStamp]),
                                                      @"params":@{
                                                          @"name":aVar[@"title"],
                                                          @"url":aVar[@"url"],
                                                          @"type":@"HTML",
                                                          @"source":@"Extension",
                                                          @"viaReadability":isReadabilityContent,
                                                          @"isReadable":readable,
                                                          @"hasTemplate":hasTemplate,
                                                          @"doi":doi,
                                                          @"hasFullTextAccess":hasFullTextAccess,
                                                          @"pdf":aInfo.pdf
                                                          }}];
  
  self.view.userInteractionEnabled =  YES;
  [webViewVC.view removeFromSuperview];
  [webViewVC removeFromParentViewController];
  webViewVC.scraperDelegate = nil;
  webViewVC.view  = nil;
  webViewVC = nil;

  [[[MVVPNManager sharedManager] gblTimer] invalidate];
  [[MVVPNManager sharedManager] disconnect];
}
-(void)scraperWebviewDidFailed:(NSError *)error{
  [[[MVVPNManager sharedManager] gblTimer] invalidate];
  [[MVVPNManager sharedManager] disconnect];
  self.view.userInteractionEnabled =  YES;
  [webViewVC.view removeFromSuperview];
  [webViewVC removeFromParentViewController];
  webViewVC.scraperDelegate = nil;
  webViewVC.view  = nil;
  webViewVC = nil;
  
  isURLInProcess = NO;
  shouldAlowToAutoDismiss = YES;
  timerToClose = [NSTimer scheduledTimerWithTimeInterval:3
                                                  target:self
                                                selector:@selector(timerAction:)
                                                userInfo:nil
                                                 repeats:NO];
  NSInteger errorCode = error.code;
  if([[self networkErrorCodes] containsObject:@(errorCode)]){
    [self.view makeToast:@"Slow or no Internet connection. Please check your internet settings" presentingView:self.view];
  }else if([[self URLErrorCodes] containsObject:@(errorCode)]){
    [self.view makeToast:@"Slow or no Internet connection. Please check your internet settings" presentingView:self.view];
  }else{
      [self.view makeToast:@"Something went wrong, please try later" presentingView:self.view];
  }
}

-(NSArray*)URLErrorCodes
{
  static NSArray *codesArray;
  if (![codesArray count]){
    @synchronized(self){
      const int codes[] = {
        //        kCFURLErrorUnknown,     //-998
        //        kCFURLErrorCancelled,   //-999
        kCFURLErrorBadURL,      //-1000
//        kCFURLErrorTimedOut,    //-1001
//        kCFURLErrorCannotConnectToHost,     //-1004
//        kCFURLErrorNetworkConnectionLost,   //-1005
        kCFURLErrorUnsupportedURL, //-1002
//        kCFURLErrorCannotFindHost, //-1003
//        kCFURLErrorNotConnectedToInternet,  //-1009
//        kCFURLErrorDNSLookupFailed,         //-1006
//        kCFURLErrorHTTPTooManyRedirects,    //-1007
//        kCFURLErrorResourceUnavailable,     //-1008
//        kCFURLErrorRedirectToNonExistentLocation,   //-1010
        //        kCFURLErrorBadServerResponse,               //-1011
        //        kCFURLErrorUserCancelledAuthentication,     //-1012
        //        kCFURLErrorUserAuthenticationRequired,      //-1013
        //        kCFURLErrorZeroByteResource,        //-1014
        //        kCFURLErrorCannotDecodeRawData,     //-1015
        //        kCFURLErrorCannotDecodeContentData, //-1016
        //        kCFURLErrorCannotParseResponse,     //-1017
        //        kCFURLErrorInternationalRoamingOff, //-1018
        //        kCFURLErrorCallIsActive,                //-1019
//        kCFURLErrorDataNotAllowed,              //-1020
        //        kCFURLErrorRequestBodyStreamExhausted,  //-1021
        //        kCFURLErrorFileDoesNotExist,            //-1100
        //        kCFURLErrorFileIsDirectory,             //-1101
        //        kCFURLErrorNoPermissionsToReadFile,     //-1102
        //        kCFURLErrorDataLengthExceedsMaximum,     //-1103
      };
      int size = sizeof(codes)/sizeof(int);
      NSMutableArray *array = [[NSMutableArray alloc] init];
      for (int i=0;i<size;++i){
        [array addObject:[NSNumber numberWithInt:codes[i]]];
      }
      codesArray = [array copy];
    }
  }
  return codesArray;
}


-(NSArray*)networkErrorCodes
{
  static NSArray *codesArray;
  if (![codesArray count]){
    @synchronized(self){
      const int codes[] = {
//        kCFURLErrorUnknown,     //-998
//        kCFURLErrorCancelled,   //-999
//        kCFURLErrorBadURL,      //-1000
//        kCFURLErrorUnsupportedURL, //-1002
        kCFURLErrorTimedOut,                //-1001
        kCFURLErrorCannotConnectToHost,     //-1004
        kCFURLErrorNetworkConnectionLost,   //-1005
        kCFURLErrorCannotFindHost,          //-1003
        kCFURLErrorNotConnectedToInternet,  //-1009
        kCFURLErrorDNSLookupFailed,         //-1006
        kCFURLErrorHTTPTooManyRedirects,    //-1007
        kCFURLErrorResourceUnavailable,     //-1008
        kCFURLErrorRedirectToNonExistentLocation, //-1010
        kCFURLErrorDataNotAllowed,          //-1020
//        kCFURLErrorBadServerResponse,               //-1011
//        kCFURLErrorUserCancelledAuthentication,     //-1012
//        kCFURLErrorUserAuthenticationRequired,      //-1013
//        kCFURLErrorZeroByteResource,        //-1014
//        kCFURLErrorCannotDecodeRawData,     //-1015
//        kCFURLErrorCannotDecodeContentData, //-1016
//        kCFURLErrorCannotParseResponse,     //-1017
//        kCFURLErrorInternationalRoamingOff, //-1018
//        kCFURLErrorCallIsActive,                //-1019
        
//        kCFURLErrorRequestBodyStreamExhausted,  //-1021
//        kCFURLErrorFileDoesNotExist,            //-1100
//        kCFURLErrorFileIsDirectory,             //-1101
//        kCFURLErrorNoPermissionsToReadFile,     //-1102
//        kCFURLErrorDataLengthExceedsMaximum,     //-1103
      };
      int size = sizeof(codes)/sizeof(int);
      NSMutableArray *array = [[NSMutableArray alloc] init];
      for (int i=0;i<size;++i){
        [array addObject:[NSNumber numberWithInt:codes[i]]];
      }
      codesArray = [array copy];
    }
  }
  return codesArray;
}

-(void)scraperWebviewDidReceivedDOIWithData:(NSDictionary *)aData{
  //Call Reporting API to log DOI info
  NSLog(@"DOI Detected : %@",aData);
  NSString *strDOI = aData[@"doi"];
  NSDictionary *biblioData = aData[@"biblioData"];
  if(strDOI && [strDOI isKindOfClass:[NSString class]]){
    [self postReportingData:webViewVC.scraperWebView.URL.absoluteString doi:strDOI bibData:biblioData];
  }else{
    [self postReportingData:webViewVC.scraperWebView.URL.absoluteString doi:@"" bibData:@{}];
  }
}

-(void)shareDidCancelled{
    shouldAlowToAutoDismiss = YES;
    timerToClose = [NSTimer scheduledTimerWithTimeInterval:2 target:self selector:@selector(timerAction:) userInfo:nil repeats:NO];
}

-(void)shareDidCompletedSuccessfullyWithTags:(NSArray<MLTagModel *> *)aSelectedTags deletedIds:(NSArray *)arrDeleted{
  selectedTags = aSelectedTags.mutableCopy;
  aSelectedTags = nil;
  [self postTagsData];
}

-(void)shareFetchTags:(TagsCompletion)completion{
  // No need to handle. Its handled on App side
}


#pragma mark - Post API
-(void)postReportingData:(NSString*)strURL doi:(NSString*)strDoi bibData:(NSDictionary*)info{
  NSTimeZone* timeZone = [NSTimeZone localTimeZone];
  
  NSString *UUID = [[NSUUID UUID] UUIDString];
  NSString *sessionID = [NSString stringWithFormat:@"%@_SESS_%@",@"IOS",UUID];
  
  NSString *deviceModel = [[UIDevice currentDevice] model];
  NSMutableDictionary *aReportingdata = [NSMutableDictionary dictionary];
  aReportingdata[@"timezone"] = timeZone.name;
  aReportingdata[@"sessionID"] = sessionID;
  aReportingdata[@"domain"] = [[SharedUtils shared] getDomainFromURL:[NSURL URLWithString:strURL]];
  aReportingdata[@"articleURL"] = strURL;
  aReportingdata[@"device"] = [NSString stringWithFormat:@"Apple %@",deviceModel];
  aReportingdata[@"platform"] = @"IOS";
  aReportingdata[@"doi"] = strDoi ? strDoi : @"";
  aReportingdata[@"articleReportType"] = @"article_saved";
  aReportingdata[@"type"] = @"HTML";
  aReportingdata[@"ts"] = @([[NSDate date] timeIntervalSince1970] * 1000);
  NSDate *aToday = [NSDate date];
  
  NSDateComponents *aTodayDateComponent = [[NSCalendar currentCalendar] components:NSCalendarUnitDay|NSCalendarUnitMonth|NSCalendarUnitYear|NSCalendarUnitHour|NSCalendarUnitMinute|NSCalendarUnitSecond fromDate:aToday];
  [aTodayDateComponent setCalendar:[NSCalendar currentCalendar]];
  [aTodayDateComponent setHour:0];
  [aTodayDateComponent setMinute:0];
  [aTodayDateComponent setSecond:0];
  
  aReportingdata[@"date"] = @([[aTodayDateComponent date] timeIntervalSince1970]*1000);
  if(info){
    aReportingdata[@"biblioData"] = info;
  }
  
  
  NSString *bundlePath = [[NSBundle mainBundle] pathForResource:@"Info" ofType:@"plist"];
  NSMutableDictionary *infoDict = [NSMutableDictionary dictionaryWithContentsOfFile:bundlePath];
  NSString *aURLstring = [NSString stringWithFormat: @"%@%s", [infoDict objectForKey:@"REPORT_URL"] , "/api/report/add"];
  NSError *aError;
  NSMutableURLRequest *request = [[AFJSONRequestSerializer serializer]requestWithMethod:@"POST"
                                                                              URLString:aURLstring
                                                                             parameters:aReportingdata
                                                                                  error:&aError];
  [request setValue:@"application/json" forHTTPHeaderField:@"Content-Type"];
  [request setValue:[[NetworkHandler sharedInstance] loginToken] forHTTPHeaderField:@"X-Authorization"];
  [request setValue:@"IOS" forHTTPHeaderField:@"X-Device"];
  [request setValue:[[UIDevice currentDevice]identifierForVendor].UUIDString forHTTPHeaderField:@"X-DeviceID"];
  [request setValue:[[NSBundle mainBundle] objectForInfoDictionaryKey: @"CFBundleShortVersionString"] forHTTPHeaderField:@"X-App-Version"];

  [[NetworkHandler sharedInstance] postRequest:request withData:aReportingdata :^(NSDictionary *data, NSError *err) {
    NSLog(@"Reporting API Done : %@",data);
  }];
}

// Step - 4
-(void)postArticleData:(NSDictionary*)variables{
  NSMutableDictionary *parameters = [NSMutableDictionary dictionary];
  parameters[@"query"] = @"mutation($html:String!,$title:String!,$url:String!,$type:ArticleType!,$isReadable:Boolean!,$imageURL:String!,$viaTemplate:Boolean,$pdf:String){  addArticle( title:$title, url:$url, html:$html, contentURL:$url, type:$type, isReadable:$isReadable, imageURL:$imageURL,viaTemplate:$viaTemplate,pdfURL:$pdf) { success msgId msg data{id} }}";
  
  parameters[@"variables"] = variables;
  [[NetworkHandler sharedInstance] postData:parameters :^(NSDictionary *data, NSError *err) {
    NSLog(@"API Finished........");
    isURLInProcess = NO;
    shouldAlowToAutoDismiss = YES;
    timerToClose = [NSTimer scheduledTimerWithTimeInterval:5
                                                    target:self
                                                  selector:@selector(timerAction:)
                                                  userInfo:nil
                                                   repeats:NO];
    if(data){
      articleData = data[@"data"];
      [self postTagsData];
      
    }else{
      NSLog(@"Something went wrong...");
      [self.view makeToast:@"Something went wrong" presentingView:self.view];
    }
  } apiName:@"addArticle"];
}

-(void)postTagsData{
  if(isURLInProcess || !articleData || !selectedTags || selectedTags.count==0){
    return;
  }
  
  isURLInProcess = YES;
  
  NSArray *aExistingTagModels = [selectedTags filter:^BOOL(MLTagModel *obj) {
    if(obj.internalBaseClassIdentifier){
      return YES;
    }
    return NO;
  }];
  
  NSArray *aNewTagModels = [selectedTags filter:^BOOL(MLTagModel *obj) {
    if(obj.internalBaseClassIdentifier){
      return NO;
    }
    return YES;
  }];
  
  NSArray *aTagIds = [aExistingTagModels map:^id(MLTagModel *obj) {
    return obj.internalBaseClassIdentifier;
  }];
  NSArray *aNewTagNames = [aNewTagModels map:^id(MLTagModel *obj) {
    return obj.name;
  }];
  
  NSArray *allTagNames = [selectedTags map:^id(MLTagModel *obj) {
    return obj.name;
  }];
  
  NSString *aQuery = @"mutation($articleId:String!,$tags:[ID!],$tagNames:[String!]){addArticleTags(articleID:$articleId,tagIDs:$tags,tagNames:$tagNames){msgId success data{id} }}";
  NSDictionary *aInfo = @{
                            @"articleId": [articleData objectForKey:@"id"],
                            @"tags": aTagIds,
                            @"tagNames": aNewTagNames
                            };
  
  NSDictionary *aParams = @{@"query":aQuery,@"variables":aInfo};
  
  [[NetworkHandler sharedInstance] postData:aParams :^(NSDictionary *data, NSError *err) {
    NSLog(@"%@",data);
    isURLInProcess = NO;
    [self dismissMe];
  } apiName:@"addArticleTags"];
  
  [[SharedFileHandler shared] writeJSONObjectToFile:@{@"event_name":@"TagSave",@"event_ts":@([[SharedUtils shared] getJSTimeStamp]),
                                                      @"params":@{
                                                          @"name":[allTagNames componentsJoinedByString:@","],
                                                          @"source":@"Extension"
                                                          }}];
  
}

#pragma mark - MISC/Supporting Methods
-(void)dismissMe{
  [timerToClose  invalidate];
  timerToClose = nil;
  [self dismissButtons:^{
    [[SharedFileHandler shared] close];
    [self.extensionContext cancelRequestWithError:[NSError errorWithDomain:@"Something went wrong." code:200 userInfo:nil]];
  }];
}

-(void)showButtons{
  [UIView animateWithDuration:0.5 delay:0.2 usingSpringWithDamping:0.5 initialSpringVelocity:0.8 options:1 animations:^{
    _shareBtnControl.transform = CGAffineTransformIdentity;
  } completion:nil];
  [UIView animateWithDuration:0.4 animations:^{
    _shareBtnControl.alpha = 1.0;
    _bgView.alpha = 1.0;
  }];
}
-(void)timerAction:(NSTimer*)timer{
  if(self.presentedViewController){
    return;
  }
  if(shouldAlowToAutoDismiss && !isURLInProcess){
    [self dismissMe];
  }
  [timerToClose invalidate];
  timerToClose = nil;
  
  
}
-(void)tagToDismiss{
  if(!isURLInProcess){
    [self dismissMe];
  }else{
    [self.view makeToast:@"Please wait..We are saving your article in MyLOFT" presentingView:self.view];
  }
  
}
-(void)dismissButtons:(void (^ __nullable)(void))completion{
  [UIView animateWithDuration:0.4 delay:0.2 usingSpringWithDamping:0.8 initialSpringVelocity:1 options:1 animations:^{
    _shareBtnControl.transform = CGAffineTransformMakeTranslation(0, 100);
  } completion:^(BOOL finished) {
    if(completion){
      completion();
    }
  }];
  [UIView animateWithDuration:0.2 delay:0.2 options:1 animations:^{
    _shareBtnControl.alpha = 0.0;
    _bgView.alpha = 0.0;
    
  } completion:nil];
}
-(void)checkCounterAndDismiss{
  
  if(urlCounter <= 0 && attachmentIterations <= 0){
    [self.view makeToast:@"No URL found" presentingView:self.view];
    self.view.userInteractionEnabled =  NO;
    dispatch_after(dispatch_time(DISPATCH_TIME_NOW, (int64_t)(3 * NSEC_PER_SEC)), dispatch_get_main_queue(), ^{
      [self dismissMe];
    });
  }
}
-(NSString*)validateSharedText:(NSString*)strText
{
  NSArray *aTemp = [strText extractUrls];
  if(aTemp.count > 0){
    NSURL *aValidURL = [NSURL URLWithString:[aTemp firstObject][@"strLink"]];
    if(aValidURL.host){
      //    [self shareURL:[[aTemp firstObject] objectForKey:@"strLink"]];
      return [[aTemp firstObject] objectForKey:@"strLink"];
    }else{
        return nil;
    }
  }
  return nil;
  
}

- (IBAction)btnTagAction:(id)sender {
  NSLog(@"TAG ACTION");
  if(shouldLaunchApp){
    NSURL *aLaunchApp = [NSURL URLWithString:[NSString stringWithFormat:@"myloftapp://share?share=%@,src=%@",urlDetected,sourceAppId]];
    UIResponder *aResponder = self;
    while (aResponder != nil) {
      if([aResponder isKindOfClass:[UIApplication class]]){
        if([aResponder respondsToSelector:@selector(openURL:)]){
          [aResponder performSelector:@selector(openURL:) withObject:aLaunchApp];
        }
        [self.extensionContext completeRequestReturningItems:@[] completionHandler:nil];
      }
      aResponder = aResponder.nextResponder;
    }
  }else{
    shouldAlowToAutoDismiss = NO;
    if(_shareBtnControl.btnLogo.isHovering){
      return;
    }
    
    [timerToClose invalidate];
    timerToClose = nil;
    TagsVC *aTags = [self.storyboard instantiateViewControllerWithIdentifier:@"TagsVC"];
    aTags.shareDCallbackDelegate = self;
    UINavigationController *aNavController = [[UINavigationController alloc]initWithRootViewController:aTags];
    [self presentViewController:aNavController animated:YES completion:nil];
  }
}

-(BOOL)shouldLoadInWebview:(NSString*)urlHost{
  NSString *domain = [[SharedUtils shared] getDomainFromURL:[NSURL URLWithString:urlHost]];
  NSMutableArray *aGbl = [[SharedUtils shared] gblWhitelistedDomains].mutableCopy;
  return ![aGbl containsObject:domain];
}
@end
