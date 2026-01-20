//
//  UIView+Gradient.m
//  MyLOFT
//
//  Created by ARVIND on 15/09/23.
//  Copyright © 2023 Facebook. All rights reserved.
//

#import <Foundation/Foundation.h>
#import "UIView+Gradient.h"
#import <QuartzCore/QuartzCore.h>

@implementation UIView (Gradient)

- (void)addGradientFromTopColor:(UIColor *)topColor toBottomColor:(UIColor *)bottomColor {
    // Check if a gradient layer is already added
    CAGradientLayer *existingGradientLayer = nil;
    for (CALayer *sublayer in self.layer.sublayers) {
        if ([sublayer isKindOfClass:[CAGradientLayer class]]) {
            existingGradientLayer = (CAGradientLayer *)sublayer;
            break;
        }
    }
    
    if (existingGradientLayer) {
        // If a gradient layer already exists, update its colors
        existingGradientLayer.colors = @[(id)topColor.CGColor, (id)bottomColor.CGColor];
    } else {
        // If no gradient layer exists, create one
        CAGradientLayer *gradientLayer = [CAGradientLayer layer];
        gradientLayer.colors = @[(id)topColor.CGColor, (id)bottomColor.CGColor];
        gradientLayer.startPoint = CGPointMake(0.5, 0.0); // Top
        gradientLayer.endPoint = CGPointMake(0.5, 1.0); // Bottom
        gradientLayer.frame = self.bounds;
        [self.layer insertSublayer:gradientLayer atIndex:0]; // Add the gradient as the background
    }
}

@end
