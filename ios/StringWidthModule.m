//
//  StringWidthModule.m
//  MyLOFT
//
//  Created by ARVIND on 17/08/23.
//  Copyright © 2023 Facebook. All rights reserved.
//

#import <Foundation/Foundation.h>
#import "StringWidthModule.h"
#import <React/RCTLog.h>
#import <UIKit/UIKit.h>

@implementation StringWidthModule

RCT_EXPORT_MODULE();

RCT_EXPORT_METHOD(getStringWidth:(NSString *)inputString
                  fontSize:(CGFloat)fontSize
                  fontFamily:(NSString *)fontFamily
                  letterSpacing:(CGFloat)letterSpacing
                  fontWeight:(NSString *)fontWeight
                  resolver:(RCTPromiseResolveBlock)resolve
                  rejecter:(RCTPromiseRejectBlock)reject)
{
  UIFontWeight weight = [self fontWeightFromString:fontWeight];
  UIFontDescriptor *fontDescriptor = [UIFontDescriptor fontDescriptorWithName:fontFamily size:fontSize];
  UIFont *font = [UIFont fontWithDescriptor:fontDescriptor size:fontSize];
  
  NSDictionary *attributes = @{
    NSFontAttributeName: font,
    NSKernAttributeName: @(letterSpacing)
  };
  
  CGSize size = [inputString sizeWithAttributes:attributes];
  
  resolve(@(size.width));
}

- (UIFontWeight)fontWeightFromString:(NSString *)fontWeight {
  if ([fontWeight isEqualToString:@"normal"]) {
    return UIFontWeightRegular;
  } else if ([fontWeight isEqualToString:@"bold"]) {
    return UIFontWeightBold;
  }
  return UIFontWeightRegular; // Default to normal weight
}

@end
