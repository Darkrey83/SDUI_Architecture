//
//  MVCardView.m
//  MLPDFViewer
//
//  Created by Mrugrajsinh Vansadia on 09/07/18.
//  Copyright © 2018 Eclat Engineering. All rights reserved.
//

#import "MVCardView.h"

@implementation MVCardView

- (id)init
{
    self = [super init];
    if (self != nil) {
        [self commonInit];
    }
    
    return self;
}

- (id)initWithFrame:(CGRect)frame
{
    self = [super initWithFrame:frame];
    if (self != nil) {
        [self commonInit];
    }
    
    return self;
}

-(instancetype)initWithCoder:(NSCoder *)aDecoder { //nib init
    self = [super initWithCoder:aDecoder];
    if (self != nil) {
        [self commonInit];
    }
    return self;
}
-(void)commonInit{
  if(!popupShape){
    popupShape = [CAShapeLayer layer];
    self.backgroundColor = [UIColor clearColor];
    [self.layer insertSublayer:popupShape atIndex:0];
  }
    self.allCorners = NO;
    self.cornerRadius = self.cornerRadius ? self.cornerRadius : 5.0;
    self.shadowOffsetWidth = self.shadowOffsetWidth? self.shadowOffsetWidth: 0;
    self.shadowOffsetHeight = self.shadowOffsetHeight? self.shadowOffsetHeight :3;
    self.shadowColor = self.shadowColor ? self.shadowColor: [UIColor blackColor];
    self.shadowOpacity = self.shadowOpacity ? self.shadowOpacity: 0.3;
    self.shadowRadius = self.shadowRadius ? self.shadowRadius : 3.0;
}
//@IBInspectable var cornerRadius: CGFloat = 2
//@IBInspectable var shadowOffsetWidth: Int = 0
//@IBInspectable var shadowOffsetHeight: Int = 3
//@IBInspectable var shadowColor: UIColor? = UIColor.blackColor()
//@IBInspectable var shadowOpacity: Float = 0.5

-(void)layoutSubviews{
    self.layer.cornerRadius = self.cornerRadius;
    UIBezierPath *aPath;
    if(self.allCorners){
      aPath = [UIBezierPath bezierPathWithRoundedRect:self.bounds cornerRadius:self.cornerRadius];
    }else{
      aPath = [UIBezierPath bezierPathWithRoundedRect:self.bounds byRoundingCorners:UIRectCornerTopLeft|UIRectCornerTopRight cornerRadii:CGSizeMake(self.cornerRadius, self.cornerRadius)];
    }
    popupShape.fillColor = [UIColor whiteColor].CGColor;
    popupShape.path = aPath.CGPath;
  
    self.layer.masksToBounds = false;
    self.layer.shadowColor = self.shadowColor.CGColor;
    self.layer.shadowOffset = CGSizeMake(self.shadowOffsetWidth, self.shadowOffsetHeight);
    self.layer.shadowOpacity = self.shadowOpacity;
    self.layer.shadowPath = aPath.CGPath;
    self.layer.shadowRadius = self.shadowRadius;
}

@end
