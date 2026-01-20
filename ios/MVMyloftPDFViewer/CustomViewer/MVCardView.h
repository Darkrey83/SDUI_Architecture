//
//  MVCardView.h
//  MLPDFViewer
//
//  Created by Mrugrajsinh Vansadia on 09/07/18.
//  Copyright © 2018 Eclat Engineering. All rights reserved.
//

#import <UIKit/UIKit.h>

@interface MVCardView : UIView{
  CAShapeLayer *popupShape;
}

@property(nonatomic,assign) IBInspectable CGFloat cornerRadius;
@property(nonatomic,assign) IBInspectable CGFloat shadowRadius;
@property(nonatomic,assign) IBInspectable NSUInteger shadowOffsetWidth;
@property(nonatomic,assign) IBInspectable NSUInteger shadowOffsetHeight;
@property(nonatomic,assign) IBInspectable CGFloat shadowOpacity;
@property(nonatomic,strong) IBInspectable UIColor *shadowColor;
@property(nonatomic,assign) IBInspectable BOOL allCorners;


@end
