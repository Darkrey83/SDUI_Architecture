//
//  ThemeManager.h
//  MyLOFT
//
//  Created by ARVIND on 14/09/23.
//  Copyright © 2023 Facebook. All rights reserved.
//

#import <Foundation/Foundation.h>
#import <UIKit/UIKit.h>

@interface ThemeManager : NSObject

+ (instancetype)sharedManager;
- (void)applyTheme :(NSDictionary*)colorThem;

@property (nonatomic, strong) UIColor *primaryColor;
@property (nonatomic, strong) UIColor *secondaryColor;
@property (nonatomic, strong) UIColor *backgroundColor;
@property (nonatomic, strong) UIColor *testColor;

@property (nonatomic, strong) UIColor *headerGradientColor1;
@property (nonatomic, strong) UIColor *headerGradientColor2;
@property (nonatomic, strong) UIColor *primaryBtnColor;
@property (nonatomic, strong) UIColor *primaryBtnDisableColor;
@property (nonatomic, strong) UIColor *primaryTagBGColor;
@property (nonatomic, strong) UIColor *txtFieldBlurBGColor;
@property (nonatomic, strong) UIColor *txtFieldBlurBorderColor;
@property (nonatomic, strong) UIColor *txtFieldErrorBGColor;
@property (nonatomic, strong) UIColor *txtFieldErrorBorderColor;
@property (nonatomic, strong) UIColor *tagTxtColor;
@property (nonatomic, strong) UIColor *btnTxtColor;
@property (nonatomic, strong) UIColor *iconColor;
@end
