//
//  UIColor+Hex.m
//  MyLOFT
//
//  Created by ARVIND on 15/09/23.
//  Copyright © 2023 Facebook. All rights reserved.
//

#import <Foundation/Foundation.h>
#import "UIColor+Hex.h"

@implementation UIColor (Hex)

+ (UIColor *)colorWithHex:(NSString *)hex alpha:(CGFloat)alpha {
    NSString *cleanedHex = [hex stringByReplacingOccurrencesOfString:@"#" withString:@""];
    NSScanner *scanner = [NSScanner scannerWithString:cleanedHex];
    unsigned hexColor;
    if ([scanner scanHexInt:&hexColor]) {
        return [UIColor colorWithRed:((hexColor & 0xFF0000) >> 16) / 255.0
                               green:((hexColor & 0x00FF00) >> 8) / 255.0
                                blue:(hexColor & 0x0000FF) / 255.0
                               alpha:alpha];
    } else {
        // Return a default color if parsing fails
        return [UIColor clearColor];
    }
}

@end
