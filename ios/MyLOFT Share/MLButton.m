//
//  MLButton.m
//  MyLOFT Share
//
//  Created by Mrugrajsinh Vansadia on 20/07/18.
//  Copyright © 2018 Eclat Engineering. All rights reserved.
//

#import "MLButton.h"

//#define kHeight  50
#define kWidth   0.96 * kHeight
//#define xOffset  50
//#define yOffset  50

#define pointAX xOffset + (0.50*kWidth)    // 70.96
#define pointBX xOffset + (kWidth)         //117.93
#define pointCX xOffset + (0.74 * kWidth)  //93.82
#define pointDX xOffset + (0)

#define pointAY yOffset + (-0.766 * kHeight) //32
#define pointBY yOffset + (-kHeight) // 9.31
#define pointCY yOffset + (-0.487 * kHeight) // 58.84
#define pointDY yOffset + (-0.74 * kHeight) //53.71
#define pointEY yOffset + (-kHeight)//34.5
#define pointLY yOffset + (-0.29 * kHeight)//78.05
#define pointFY yOffset + (-0.705 * kHeight)//40.6
#define pointGY yOffset + (-0.46 * kHeight)//64.41
#define pointHY yOffset + (-0.245 *kHeight)//85.59
#define pointJY yOffset + (0)//109.19


@interface MLButton()
{
  CAShapeLayer *buttonBG;
  CAShapeLayer *aUpperPart;
  CAShapeLayer *aLowerPart;
}
@end
@implementation MLButton

-(instancetype)initWithCoder:(NSCoder *)aDecoder{
  self = [super initWithCoder:aDecoder];
  _shouldAddLogo = YES;
  [self addBGLayer];
  return self;
}
-(instancetype)initWithFrame:(CGRect)frame{
  self = [super initWithFrame:frame];
  _shouldAddLogo = YES;
  [self addBGLayer];
  return self;
}

-(void)layoutSubviews{
  [super layoutSubviews];
  UIBezierPath *aPath = [UIBezierPath bezierPathWithRoundedRect:self.bounds cornerRadius:self.frame.size.height/2.0];
  buttonBG.path = aPath.CGPath;
  if(_shouldAddLogo){
      [self updateLogoWithSize];
  }
}

-(void)addBGLayer{
  buttonBG = [CAShapeLayer layer];
  UIBezierPath *aPath = [UIBezierPath bezierPathWithRoundedRect:self.bounds cornerRadius:self.frame.size.height/2.0];
  buttonBG.path = aPath.CGPath;
  buttonBG.fillColor = [UIColor whiteColor].CGColor;
  [self.layer addSublayer:buttonBG];
  if(_shouldAddLogo){
    [self drawMLLogo];
    [self startLogoHovering];
  }
}


-(void)drawMLLogo{
  //// Color Declarations
  UIColor* fillColor = [UIColor colorWithRed: 0.261 green: 0.745 blue: 0.886 alpha: 1];
  UIColor* fillColor2 = [UIColor colorWithRed: 0.144 green: 0.228 blue: 0.411 alpha: 1];
  UIColor* shadowTint = [UIColor colorWithRed: 0 green: 0 blue: 0 alpha: 1];
  
  //// upper-part Drawing
  aUpperPart = [CAShapeLayer layer];
  aLowerPart = [CAShapeLayer layer];
  [self.layer addSublayer:aLowerPart];
  [self.layer addSublayer:aUpperPart];
  
  aLowerPart.shadowColor = aUpperPart.shadowColor     = shadowTint.CGColor;
  aLowerPart.shadowOffset = aUpperPart.shadowOffset   = CGSizeMake(2, 10);
  aLowerPart.shadowRadius = aUpperPart.shadowRadius   = 10;
  aLowerPart.shadowOpacity = aUpperPart.shadowOpacity = 0.4;

  [aUpperPart setFillColor:fillColor.CGColor];
  [aUpperPart fillColor];

  [aLowerPart setFillColor:fillColor2.CGColor];
  [aLowerPart fillColor];
  
  [self updateLogoWithSize];
}

-(void)updateLogoWithSize{
  CGFloat kHeight = self.frame.size.height * 0.70;
  CGFloat xOffset = (self.frame.size.width - kWidth)/2.0;
  CGFloat yOffset = kHeight + (self.frame.size.height * 0.20);
  UIBezierPath* upperpartPath = [UIBezierPath bezierPath];
  [upperpartPath moveToPoint: CGPointMake(pointAX, pointAY)];
  [upperpartPath addLineToPoint: CGPointMake(pointBX, pointBY)];
  [upperpartPath addLineToPoint: CGPointMake(pointBX, pointCY)];
  [upperpartPath addLineToPoint: CGPointMake(pointCX, pointCY)];
  [upperpartPath addLineToPoint: CGPointMake(pointAX, pointLY)];
  [upperpartPath addLineToPoint: CGPointMake(pointDX, pointDY)];
  [upperpartPath addLineToPoint: CGPointMake(pointDX, pointEY)];
  [upperpartPath addLineToPoint: CGPointMake(pointAX, pointAY)];
  [upperpartPath closePath];
  upperpartPath.usesEvenOddFillRule = YES;
  aUpperPart.path = upperpartPath.CGPath;
  
  
  //// lower-part Drawing
  UIBezierPath* lowerpartPath = [UIBezierPath bezierPath];
  [lowerpartPath moveToPoint: CGPointMake(pointCX, pointGY)];
  [lowerpartPath addLineToPoint: CGPointMake(pointAX, pointHY)];
  [lowerpartPath addLineToPoint: CGPointMake(pointDX, pointFY)];
  [lowerpartPath addLineToPoint: CGPointMake(pointDX, pointGY)];
  [lowerpartPath addLineToPoint: CGPointMake(pointAX, pointJY)];
  [lowerpartPath addLineToPoint: CGPointMake(pointBX, pointGY)];
  [lowerpartPath addLineToPoint: CGPointMake(pointCX, pointGY)];
  [lowerpartPath closePath];
  lowerpartPath.usesEvenOddFillRule = YES;
  aLowerPart.path = lowerpartPath.CGPath;
}

-(void)startLogoHovering{
  
  _isHovering = YES;
  CABasicAnimation *aShadowAnim = [CABasicAnimation animationWithKeyPath:@"shadowOffset"];
  aShadowAnim.fromValue = [NSValue valueWithCGSize:CGSizeMake(2, 1)];
  aShadowAnim.toValue = [NSValue valueWithCGSize:CGSizeMake(3, 25)];
  aShadowAnim.repeatCount = HUGE_VALF;
  aShadowAnim.duration = .8;
  aShadowAnim.autoreverses = YES;
  [aUpperPart addAnimation:aShadowAnim forKey:@"ShadowAnim"];
  [aLowerPart addAnimation:aShadowAnim forKey:@"ShadowAnim"];
  
  CABasicAnimation *aShadowRadiusAnim = [CABasicAnimation animationWithKeyPath:@"shadowRadius"];
  aShadowRadiusAnim.fromValue = @5;
  aShadowRadiusAnim.toValue = @20;
  aShadowRadiusAnim.repeatCount = HUGE_VALF;
  aShadowRadiusAnim.duration = .8;
  aShadowRadiusAnim.autoreverses = YES;
  [aUpperPart addAnimation:aShadowRadiusAnim forKey:@"ShadowAnim2"];
  [aLowerPart addAnimation:aShadowRadiusAnim forKey:@"ShadowAnim2"];
  
}

-(void)stopLogoHovering{
  
  aLowerPart.shadowOffset = aUpperPart.shadowOffset   = CGSizeMake(0, 0);
  aLowerPart.shadowRadius = aUpperPart.shadowRadius   = 0;
  
  CALayer *uplayer = aUpperPart.presentationLayer;
  CABasicAnimation *aShadowAnim = [CABasicAnimation animationWithKeyPath:@"shadowOffset"];
  aShadowAnim.fromValue = [uplayer valueForKeyPath:@"shadowOffset"];
  aShadowAnim.toValue = [NSValue valueWithCGSize:CGSizeMake(0, 0)];
  aShadowAnim.duration = 0.3;
  
  CABasicAnimation *aShadowRadiusAnim = [CABasicAnimation animationWithKeyPath:@"shadowRadius"];
  aShadowRadiusAnim.fromValue = [uplayer valueForKeyPath:@"shadowRadius"];
  aShadowRadiusAnim.toValue = @0;
  aShadowRadiusAnim.duration = 0.3;
  
  [aUpperPart removeAllAnimations];
  [aLowerPart removeAllAnimations];
  
  [aUpperPart addAnimation:aShadowAnim forKey:@"ShadowAnim"];
  [aLowerPart addAnimation:aShadowAnim forKey:@"ShadowAnim"];
  
  [aUpperPart addAnimation:aShadowRadiusAnim forKey:@"ShadowAnim2"];
  [aLowerPart addAnimation:aShadowRadiusAnim forKey:@"ShadowAnim2"];
  _isHovering = false;
}

@end
