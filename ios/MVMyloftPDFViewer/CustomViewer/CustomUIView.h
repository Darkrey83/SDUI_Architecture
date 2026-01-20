//
//  CustomUIView.h
//  MyLOFT
//
//  Created by ARVIND on 19/07/23.
//  Copyright © 2023 Facebook. All rights reserved.
//

#import <UIKit/UIKit.h>

IB_DESIGNABLE

@interface CustomUIView : UIView

/**
 *  Gradient layer provide canvas to draw gradient
 */
@property (strong, nonatomic) CAGradientLayer *gradientLayer;
/**
 *  Blur layer allow to customize the blur effect
 */
@property (strong, nonatomic) CALayer *blurLayer;
/**
 *  First color of gradient i.e. it appears on top when angleº set to 0.0.
 */
@property (strong, nonatomic) IBInspectable UIColor *firstColor;
/**
 *  Second color of gradient i.e. it appears in bottom when angleº set to 0.0.
 */
@property (strong, nonatomic) IBInspectable UIColor *secondColor;
/**
 *  Angleº will describe the tilt of gradient.
 */
@property (assign, nonatomic) IBInspectable CGFloat angleº;
/**
 *  Color ratio will describe the proportion of colors. Its value ranges from 0.0 to 1.0 default is 0.5.
 */
@property (assign, nonatomic) IBInspectable CGFloat colorRatio;
/**
 *  Fade intensity will describe the disperse of colors. Its value ranges from 0.0 to 1.0 default is 0.0.
 */
@property (assign, nonatomic) IBInspectable CGFloat fadeIntensity;
/**
 *  Is blur allows to add visual effect on gradient view. Can't be changed during run-time.
 */
@property (assign, nonatomic) IBInspectable BOOL isBlur;
/**
 *  Blur opacity will describe the transparency of blur. Its value ranges from 0.0 to 1.0 default is 0.0. It is suggested to set EZYGradientView background color as clear color for better results.
 */
@property (assign, nonatomic) IBInspectable CGFloat blurOpacity;


@property (nonatomic) IBInspectable UIColor *borderColor;
@property (nonatomic) IBInspectable CGFloat borderWidth;
@property (nonatomic) IBInspectable CGFloat cornerRadius;
@property (nonatomic) IBInspectable CGFloat topLeft;
@property (nonatomic) IBInspectable CGFloat topRight;
@property (nonatomic) IBInspectable CGFloat bottomLeft;
@property (nonatomic) IBInspectable CGFloat bottomRight;
@end
