//
//  ThemeManager.m
//  MyLOFT
//
//  Created by ARVIND on 14/09/23.
//  Copyright © 2023 Facebook. All rights reserved.
//

#import <Foundation/Foundation.h>
#import "ThemeManager.h"
#import "UIColor+Hex.h"

@implementation ThemeManager

+ (instancetype)sharedManager {
  static ThemeManager *sharedManager = nil;
  static dispatch_once_t onceToken;
  dispatch_once(&onceToken, ^{
    sharedManager = [[self alloc] init];
    // Initialize default theme colors here
    sharedManager.headerGradientColor1 = [UIColor colorWithHex:@"#E9F8EB" alpha:1.0];
    sharedManager.headerGradientColor2 = [UIColor colorWithHex:@"#D9E7FF" alpha:1.0];
    sharedManager.primaryBtnColor = [UIColor colorWithHex:@"#43BEE2" alpha:1.0];
    sharedManager.primaryBtnDisableColor = [UIColor colorWithHex:@"#43BEE2" alpha:0.5];
    sharedManager.primaryTagBGColor = [UIColor colorWithHex:@"#43BEE2" alpha:0.2];
    
    sharedManager.txtFieldBlurBGColor = [UIColor colorWithHex:@"#F7F7F7" alpha:1.0];
    sharedManager.txtFieldBlurBorderColor = [UIColor colorWithHex:@"#C6C6C6" alpha:1.0];
    sharedManager.txtFieldErrorBGColor = [UIColor colorWithHex:@"#FFF3F3" alpha:1.0];
    sharedManager.txtFieldErrorBorderColor = [UIColor colorWithHex:@"#F4655D" alpha:1.0];
    sharedManager.tagTxtColor = [UIColor colorWithHex:@"#2C3638" alpha:1.0];
    sharedManager.btnTxtColor = [UIColor colorWithHex:@"#ffffff" alpha:1.0];
    sharedManager.iconColor = [UIColor colorWithHex:@"#000000" alpha:1.0];
    
  });
  return sharedManager;
}

- (void)applyTheme :(NSDictionary*)colorTheme{
  if(colorTheme[@"headerGradientColor1"]) {
    self.headerGradientColor1 = [UIColor colorWithHex:colorTheme[@"headerGradientColor1"] alpha:1.0];
  }
  if(colorTheme[@"headerGradientColor2"]) {
    self.headerGradientColor2 = [UIColor colorWithHex:colorTheme[@"headerGradientColor2"] alpha:1.0];
  }
  if(colorTheme[@"primaryBtnColor"]) {
    self.primaryBtnColor = [UIColor colorWithHex:colorTheme[@"primaryBtnColor"] alpha:1.0];
  }
  if(colorTheme[@"primaryBtnDisableColor"]) {
    self.primaryBtnDisableColor = [UIColor colorWithHex:colorTheme[@"primaryBtnDisableColor"] alpha:0.5];
  }
  if(colorTheme[@"primaryTagBGColor"]) {
    self.primaryTagBGColor = [UIColor colorWithHex:colorTheme[@"primaryTagBGColor"] alpha:0.2];
  }
  if(colorTheme[@"txtFieldBlurBGColor"]) {
    self.txtFieldBlurBGColor = [UIColor colorWithHex:colorTheme[@"txtFieldBlurBGColor"] alpha:1.0];
  }
  if(colorTheme[@"txtFieldBlurBorderColor"]) {
    self.txtFieldBlurBorderColor = [UIColor colorWithHex:colorTheme[@"txtFieldBlurBorderColor"] alpha:1.0];
  }
  if(colorTheme[@"txtFieldErrorBGColor"]) {
    self.txtFieldErrorBGColor = [UIColor colorWithHex:colorTheme[@"txtFieldErrorBGColor"] alpha:1.0];
  }
  if(colorTheme[@"txtFieldErrorBorderColor"]) {
    self.txtFieldErrorBorderColor = [UIColor colorWithHex:colorTheme[@"txtFieldErrorBorderColor"] alpha:1.0];
  }
  if(colorTheme[@"tagTxtColor"]) {
    self.tagTxtColor = [UIColor colorWithHex:colorTheme[@"tagTxtColor"] alpha:1.0];
  }
  if(colorTheme[@"btnTxtColor"]) {
    self.btnTxtColor = [UIColor colorWithHex:colorTheme[@"btnTxtColor"] alpha:1.0];
  }
  if(colorTheme[@"iconColor"]) {
    self.iconColor = [UIColor colorWithHex:colorTheme[@"iconColor"] alpha:1.0];
  }
}

@end
