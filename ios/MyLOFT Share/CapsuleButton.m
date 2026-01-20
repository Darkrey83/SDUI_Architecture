//
//  CapsuleButton.m
//  MyLOFT Share
//
//  Created by Mrugrajsinh Vansadia on 21/07/18.
//  Copyright © 2018 Eclat Engineering. All rights reserved.
//

#import "CapsuleButton.h"

@implementation CapsuleButton
@synthesize buttonBG;

-(instancetype)initWithCoder:(NSCoder *)aDecoder{
  self = [super initWithCoder:aDecoder];
  [self addBGLayer];
  self.btnTagArticle.alpha = 0.0;
  self.btnTagArticle.hidden = YES;
  self.userInteractionEnabled = YES;
  return self;
}
-(instancetype)initWithFrame:(CGRect)frame{
  self = [super initWithFrame:frame];
  [self addBGLayer];
  self.btnTagArticle.alpha = 0.0;
  self.btnTagArticle.hidden = YES;
  self.userInteractionEnabled = YES;
  return self;
}

-(void)layoutSubviews{
  [super layoutSubviews];
//  UIBezierPath *aPath = [UIBezierPath bezierPathWithRoundedRect:self.bounds cornerRadius:self.frame.size.height/2.0];
//  buttonBG.path = aPath.CGPath;
  
  // get current animation for bounds
  CAAnimation *anim = [self.layer animationForKey:@"bounds.size"];
  
  [CATransaction begin];
  if(anim) {
    // animating, apply same duration and timing function.
    [CATransaction setAnimationDuration:anim.duration];
    [CATransaction setAnimationTimingFunction:anim.timingFunction];
    
    CABasicAnimation *pathAnimation = [CABasicAnimation animationWithKeyPath:@"path"];
    [buttonBG addAnimation:pathAnimation forKey:@"path"];
  }
  else {
    // not animating, we should disable implicit animations.
    [CATransaction disableActions];
  }
  
  buttonBG.path = [UIBezierPath bezierPathWithRoundedRect:self.bounds cornerRadius:self.frame.size.height/2.0].CGPath;
  buttonBG.frame = self.bounds;
  [CATransaction commit];
}

-(void)addBGLayer{
  buttonBG = [CAShapeLayer layer];
  UIBezierPath *aPath = [UIBezierPath bezierPathWithRoundedRect:self.bounds cornerRadius:self.frame.size.height/2.0];
  buttonBG.path = aPath.CGPath;
  buttonBG.fillColor = [UIColor whiteColor].CGColor;
  [self.layer insertSublayer:buttonBG atIndex:0];
}

-(void)showWordMark{
    self.wordMark.alpha = 0.0;
    self.wordMark.hidden = NO;
    self.wordMark.transform = CGAffineTransformScale(self.wordMark.transform, 0.2, 0.2);
    [UIView animateWithDuration:0.3 delay:0.0 usingSpringWithDamping:0.8 initialSpringVelocity:1.0 options:1 animations:^{
        self.wordMark.alpha = 1.0;
        self.wordMark.transform = CGAffineTransformIdentity;
    } completion:nil];
}

-(void)showTagButton{
  [self addSeparator];
  
  self.btnTagArticle.alpha = 0.0;
  self.btnTagArticle.hidden = NO;
  self.btnTagArticle.transform = CGAffineTransformScale(self.btnTagArticle.transform, 0.2, 0.2);
  [UIView animateWithDuration:0.3 delay:0.0 usingSpringWithDamping:0.8 initialSpringVelocity:1.0 options:1 animations:^{
    self.btnTagArticle.alpha = 1.0;
    self.btnTagArticle.transform = CGAffineTransformIdentity;
  } completion:nil];
}
-(void)addSeparator{
  CAShapeLayer *aSeparator = [CAShapeLayer layer];
  UIBezierPath* linePath = [UIBezierPath bezierPath];
  [linePath moveToPoint: CGPointMake(self.frame.size.width/2.0, 0)];
  [linePath addLineToPoint:CGPointMake(self.frame.size.width/2.0, self.frame.size.height)];
  aSeparator.path = linePath.CGPath;
  aSeparator.strokeColor = [UIColor colorWithWhite:0.0 alpha:0.2].CGColor;
  aSeparator.lineWidth = 0.5;
  [aSeparator strokeColor];
  [aSeparator setStrokeStart:0.0];
  [aSeparator setStrokeEnd:0.0];
  [self.layer addSublayer:aSeparator];
  
  [CATransaction begin];
  CABasicAnimation *pathAnimation = [CABasicAnimation animationWithKeyPath:@"strokeEnd"];
  pathAnimation.toValue = @1.0;
  pathAnimation.duration = 0.1;
  [aSeparator addAnimation:pathAnimation forKey:@"path"];
  [CATransaction setCompletionBlock:^{
    [aSeparator setStrokeEnd:1.0];
  }];
  [CATransaction commit];
}
-(void)startHovering{
  [_btnLogo startLogoHovering];
}
-(void)stopHovering{
  [_btnLogo stopLogoHovering];
  UIColor* shadowTint = [UIColor colorWithRed: 0 green: 0 blue: 0 alpha: 1];
  buttonBG.shadowColor    = shadowTint.CGColor;
  buttonBG.shadowOpacity  = 0.4;
  [self raiseButton];
}

-(void)raiseButton{
  
  CABasicAnimation *aShadowAnim = [CABasicAnimation animationWithKeyPath:@"shadowOffset"];
  aShadowAnim.fromValue = [NSValue valueWithCGSize:CGSizeMake(0, 0)];
  aShadowAnim.toValue = [NSValue valueWithCGSize:CGSizeMake(2, 3)];
  aShadowAnim.duration = .2;
  
  
  CABasicAnimation *aShadowRadiusAnim = [CABasicAnimation animationWithKeyPath:@"shadowRadius"];
  aShadowRadiusAnim.fromValue = @0;
  aShadowRadiusAnim.toValue = @2;
  aShadowRadiusAnim.duration = .2;
  
  buttonBG.shadowOffset   = CGSizeMake(2, 3);
  buttonBG.shadowRadius   = 9;
  
  [buttonBG addAnimation:aShadowAnim forKey:@"ShadowAnim"];
  [buttonBG addAnimation:aShadowRadiusAnim forKey:@"ShadowAnim2"];
  
}

-(void)pushButton{
  
  CALayer *aPresentationLayer = buttonBG.presentationLayer;
  
  CABasicAnimation *aShadowAnim = [CABasicAnimation animationWithKeyPath:@"shadowOffset"];
  aShadowAnim.fromValue = [aPresentationLayer valueForKeyPath:@"shadowOffset"];
  aShadowAnim.toValue = [NSValue valueWithCGSize:CGSizeMake(0, 0)];
  aShadowAnim.duration = .2;
  
  
  CABasicAnimation *aShadowRadiusAnim = [CABasicAnimation animationWithKeyPath:@"shadowRadius"];
  aShadowRadiusAnim.fromValue = [aPresentationLayer valueForKeyPath:@"shadowRadius"];
  aShadowRadiusAnim.toValue = @0;
  aShadowRadiusAnim.duration = .2;
  
  buttonBG.shadowOffset   = CGSizeMake(0, 0);
  buttonBG.shadowRadius   = 0;
  
  [buttonBG addAnimation:aShadowAnim forKey:@"ShadowAnim"];
  [buttonBG addAnimation:aShadowRadiusAnim forKey:@"ShadowAnim2"];
}

-(BOOL)beginTrackingWithTouch:(UITouch *)touch withEvent:(UIEvent *)event{
  if(!_btnLogo.isHovering){
      [self pushButton];
    [super beginTrackingWithTouch:touch withEvent:event];
    return YES;
  }
  return NO;
}

- (BOOL)continueTrackingWithTouch:(UITouch *)touch withEvent:(nullable UIEvent *)event{
  CGPoint  aPoint = [touch locationInView:self];
  NSLog(@"%@",NSStringFromCGPoint(aPoint));
  if(CGRectContainsPoint(self.bounds, aPoint)){
      return YES;
  }else{
    if(!_btnLogo.isHovering){
      [self raiseButton];
    }
    return NO;
  }
  
}

-(void)cancelTrackingWithEvent:(UIEvent *)event{
  if(!_btnLogo.isHovering){
    [self raiseButton];
  }
}
-(void)endTrackingWithTouch:(UITouch *)touch withEvent:(UIEvent *)event{
  if(!_btnLogo.isHovering){
    [self raiseButton];
  }
  [super endTrackingWithTouch:touch withEvent:event];
}
@end
