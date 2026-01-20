//
//  ActionViewController.m
//  MyLOFT Action
//
//  Created by Mrugrajsinh Vansadia on 31/08/18.
//  Copyright © 2018 Eclat Engineering. All rights reserved.
//

#import "ActionViewController.h"
#import <MobileCoreServices/MobileCoreServices.h>
#import "NSString+URLExtractor.h"
#import "NetworkHandler.h"
#import "ExtToast+UIView.h"
#import "SharedUtils.h"
#import "CapsuleButton.h"
#import "SharedFileHandler.h"

@interface ActionViewController (){
  NSString *urlDetected;
  NSInteger urlCounter,attachmentIterations;
  BOOL isAPIInProgress;
}

@property (weak, nonatomic) IBOutlet CapsuleButton *hoveringButton;
@property (weak, nonatomic) IBOutlet NSLayoutConstraint *btnWidth;

@end

@implementation ActionViewController

- (void)viewDidLoad {
    [super viewDidLoad];
  
  _hoveringButton.alpha =  0.0;
  _hoveringButton.transform = CGAffineTransformMakeTranslation(0, 100);
  
  if(![[NetworkHandler sharedInstance] loginToken]){
    [self.view makeToast:@"You are currently not logged in, please login to save" presentingView:self.view];
    self.view.userInteractionEnabled =  NO;
    dispatch_after(dispatch_time(DISPATCH_TIME_NOW, (int64_t)(3 * NSEC_PER_SEC)), dispatch_get_main_queue(), ^{
      [self dismissMe];
    });
  }else{
    [self showButtons];
    [self parseSharedItem];
  }
  
  [[SharedFileHandler shared] openFileHanlderWithURL:[NSURL fileURLWithPath:[[[SharedUtils shared] groupDocumentPath] stringByAppendingPathComponent:@"logs.log"]] createIfNeeded:YES];
  
}

- (void)didReceiveMemoryWarning {
    [super didReceiveMemoryWarning];
    // Dispose of any resources that can be recreated.
}

- (IBAction)done {
    [self.extensionContext completeRequestReturningItems:self.extensionContext.inputItems completionHandler:nil];
}

-(void)dismissMe{
  [self dismissButtons:^{
      [self.extensionContext completeRequestReturningItems:self.extensionContext.inputItems completionHandler:nil];
  }];
}
-(void)showButtons{
  [UIView animateWithDuration:0.5 delay:0.2 usingSpringWithDamping:0.5 initialSpringVelocity:0.8 options:1 animations:^{
    self.hoveringButton.transform = CGAffineTransformIdentity;
  } completion:nil];
  [UIView animateWithDuration:0.4 animations:^{
    self.hoveringButton.alpha = 1.0;
//    _bgView.alpha = 1.0;
  }];
}

-(void)expandButton{
  [self.view setNeedsUpdateConstraints];
  [UIView animateWithDuration:0.4 delay:0.0 usingSpringWithDamping:0.5 initialSpringVelocity:1.0 options:1 animations:^{
    _btnWidth.constant = 130;
    [self.view layoutIfNeeded];
  } completion:nil];
  [self.hoveringButton stopHovering];
//  [self.hoveringButton showWordMark];
  
  dispatch_after(dispatch_time(DISPATCH_TIME_NOW, (int64_t)(0.2 * NSEC_PER_SEC)), dispatch_get_main_queue(), ^{
    [self.hoveringButton showWordMark];
//    if(shouldLaunchApp){
//      [_containerView insertSubview:_viewLaunchAppNotice belowSubview:_shareBtnControl];
//      _viewLaunchAppNotice.frame = CGRectMake(20.0, _shareBtnControl.frame.origin.y-60.0, self.view.frame.size.width - 40.0, 90.0);
//      _viewLaunchAppNotice.layer.cornerRadius = 8.0;
//      _viewLaunchAppNotice.layer.masksToBounds = YES;
//      [self.hoveringButton showWordMark];
//    }else{
//      [self.hoveringButton showTagButton];
//    }
  });
}


-(void)dismissButtons:(void (^ __nullable)(void))completion{
  [UIView animateWithDuration:0.4 delay:0.2 usingSpringWithDamping:0.8 initialSpringVelocity:1 options:1 animations:^{
    self.hoveringButton.transform = CGAffineTransformMakeTranslation(0, 100);
  } completion:^(BOOL finished) {
    if(completion){
      completion();
    }
  }];
  [UIView animateWithDuration:0.2 delay:0.2 options:1 animations:^{
    self.hoveringButton.alpha = 0.0;
//    _bgView.alpha = 0.0;
    
  } completion:nil];
}


-(void)parseSharedItem{
  urlCounter = 0;
  attachmentIterations = self.extensionContext.inputItems.count;
  
  
  
  
  for (NSExtensionItem *item in self.extensionContext.inputItems) {
    NSString *URLinPlainText = [self validateSharedText:[item.attributedContentText string]];
    NSString *aTitle = [[SharedUtils shared] getDomainFromURL:[NSURL URLWithString:URLinPlainText]];
    if (URLinPlainText && URLinPlainText.length > 0 && aTitle)  {
      urlCounter += 1;
      [self shareURL:URLinPlainText]; //....................Share URL
    }else{
      urlCounter += item.attachments.count;
      BOOL isValidURL = false;
      for (NSItemProvider *itemProvider in item.attachments) {
        if ([itemProvider hasItemConformingToTypeIdentifier:(NSString *)kUTTypeURL]) {
          NSLog(@"URL ::::: ------------ %@",itemProvider);
          
          isValidURL = YES;
          [itemProvider loadItemForTypeIdentifier:(NSString *)kUTTypeURL options:nil completionHandler:^(NSURL *url, NSError *error) {
            
            if(url.isFileURL){
              dispatch_sync(dispatch_get_main_queue(), ^{
                self->urlCounter--;
                [self checkCounterAndDismiss];
              });
            }else{
              NSString *urlString = url.absoluteString;
              NSString *Extracted = [self validateSharedText:urlString];
              dispatch_sync(dispatch_get_main_queue(), ^{
                if(Extracted){
                  [self shareURL:Extracted]; //....................Share URL
                }else{
                  self->urlCounter--;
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
  
}

-(NSString*)validateSharedText:(NSString*)strText
{
  NSArray *aTemp = [strText extractUrls];
  if(aTemp.count > 0){
//    [self shareURL:[[aTemp firstObject] objectForKey:@"strLink"]];
    return [[aTemp firstObject] objectForKey:@"strLink"];
  }
  return nil;
  
}

-(void)shareURL:(NSString*)strURL{
//  NSExtensionItem *extensionItem = [[NSExtensionItem alloc] init];
//  extensionItem.attachments = @[[[NSItemProvider alloc] initWithItem:strURL typeIdentifier:(NSString *)kUTTypeURL]];
  //Call API to save Link for Home screen.
  
  [[SharedFileHandler shared] writeJSONObjectToFile:@{@"event_name":@"BookmarkSave",@"event_ts":@([[SharedUtils shared] getJSTimeStamp]),@"params":@{@"url":strURL,@"source":@"Extension"}}];
  [[SharedFileHandler shared] close];
  NSString *aTitle = [[SharedUtils shared] getDomainFromURL:[NSURL URLWithString:strURL]];
  [self postLinkSaveDataWithTitle:aTitle?aTitle:@"" url:strURL];
  
//  [[NetworkHandler sharedInstance] callGETWebAPIWithRequest:strURL completion:^(id data, NSError *err) {
//    NSString *aHTML = (NSString*)data;
//    NSString *aTitle = [self scanString:aHTML startTag:@"<title>" endTag:@"</title>"];
//    [self postLinkSaveDataWithTitle:aTitle url:strURL];
//  }];

}

- (NSString *)scanString:(NSString *)string
                startTag:(NSString *)startTag
                  endTag:(NSString *)endTag
{
  
  NSString* scanString = @"";
  
  if (string.length > 0) {
    
    NSScanner* scanner = [[NSScanner alloc] initWithString:string];
    
    @try {
      [scanner scanUpToString:startTag intoString:nil];
      scanner.scanLocation += [startTag length];
      [scanner scanUpToString:endTag intoString:&scanString];
    }
    @catch (NSException *exception) {
      return nil;
    }
    @finally {
      return scanString;
    }
    
  }
  
  return scanString;
  
}

// Step - 4
-(void)postLinkSaveDataWithTitle:(NSString*)strTitle url:(NSString*)strURL{
  if(isAPIInProgress){
    return;
  }
  isAPIInProgress = YES;
  NSMutableDictionary *parameters = [NSMutableDictionary dictionary];
  parameters[@"query"] = @"mutation($title:String!,$url:String!){ addLinks(title:$title,url:$url){ data{id title} success msg msgId } }";
  
  parameters[@"variables"] = @{
    @"title": strTitle,
    @"url": strURL
  };
  
  [[NetworkHandler sharedInstance] postData:parameters :^(NSDictionary *data, NSError *err) {
    self->isAPIInProgress = NO;
    
    NSInteger seconds = 0;
    if(data){
      [self.view makeToast:@"Bookmarked successfully in MyLOFT" presentingView:self.view];
      [self expandButton];
      seconds = 5;
    }else{
      if([(NSString*)err isEqualToString:@"ADDLINK004"]){
        [self.hoveringButton stopHovering];
        [self.view makeToast:@"Link already exist" presentingView:self.view];
        seconds = 3;
      }else{
        [self.hoveringButton stopHovering];
        [self.view makeToast:@"Something went wrong" presentingView:self.view];
        seconds = 3;
      }
      
    }
    [NSTimer scheduledTimerWithTimeInterval:seconds
                                     target:self
                                   selector:@selector(timerAction:)
                                   userInfo:nil
                                    repeats:NO];
  } apiName:@"addLinks"];
}
-(void)timerAction:(NSTimer*)timer{
  [timer invalidate];
  [self dismissMe];
}
-(void)checkCounterAndDismiss{
  if(urlCounter <= 0 && attachmentIterations <= 0){
//    [self.view makeToast:@"No URL found" presentingView:self.view];
    self.view.userInteractionEnabled =  NO;
    dispatch_after(dispatch_time(DISPATCH_TIME_NOW, (int64_t)(3 * NSEC_PER_SEC)), dispatch_get_main_queue(), ^{
      [self dismissMe];
    });
  }
}



@end
