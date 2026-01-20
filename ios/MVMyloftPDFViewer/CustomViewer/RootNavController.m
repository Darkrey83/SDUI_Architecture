//
//  RootNavController.m
//  MLPDFViewer
//
//  Created by Mrugrajsinh Vansadia on 12/07/18.
//  Copyright © 2018 Eclat Engineering. All rights reserved.
//

#import "RootNavController.h"

@interface RootNavController (){
  CAGradientLayer *gradient;
}
@property(nonatomic,strong)UIView *shadowView;
@end

@implementation RootNavController

- (void)viewDidLoad {
    [super viewDidLoad];
    [self drawShadowViewBelowNav];
    // Do any additional setup after loading the view.
  [self applyLayoutContraints];
  [self drawShadowViewBelowNav];
}

- (void)didReceiveMemoryWarning {
    [super didReceiveMemoryWarning];
    // Dispose of any resources that can be recreated.
}

-(void)viewDidLayoutSubviews{
  [super viewDidLayoutSubviews];
  gradient.frame = CGRectMake(0, 0, self.view.frame.size.width, 10);
}

-(void)drawShadowViewBelowNav{
  self.navigationBar.shadowImage = [[UIImage alloc]init];
  gradient = [CAGradientLayer layer];
  gradient.frame = CGRectMake(0, 0, self.view.frame.size.width, 10);
  gradient.colors = [NSArray arrayWithObjects:[UIColor colorWithWhite:0.0 alpha:0.1].CGColor,[UIColor colorWithWhite:0.0 alpha:0.0].CGColor, nil];
  [self.shadowView.layer addSublayer:gradient];
}

-(CGFloat)getTopPadding{
  return (self.navigationBar.frame.size.height + [[UIApplication sharedApplication] statusBarFrame].size.height);
}
-(void)applyLayoutContraints{
  self.shadowView = [[UIView alloc] initWithFrame:CGRectMake(0, 0, 200, 25)];
  UIView *subView = self.shadowView;
  UIView *parent = self.view;
  
  [parent addSubview:subView];
  
  subView.translatesAutoresizingMaskIntoConstraints = NO;
  
  //Trailing
  NSLayoutConstraint *trailing =[NSLayoutConstraint
                                 constraintWithItem:subView
                                 attribute:NSLayoutAttributeTrailing
                                 relatedBy:NSLayoutRelationEqual
                                 toItem:parent
                                 attribute:NSLayoutAttributeTrailing
                                 multiplier:1.0f
                                 constant:0.f];
  //Leading
  NSLayoutConstraint *leading =[NSLayoutConstraint
                                constraintWithItem:subView
                                attribute:NSLayoutAttributeLeading
                                relatedBy:NSLayoutRelationEqual
                                toItem:parent
                                attribute:NSLayoutAttributeLeading
                                multiplier:1.0f
                                constant:0.f];
  
  NSLayoutConstraint *height = [NSLayoutConstraint
                                constraintWithItem:subView
                                attribute:NSLayoutAttributeHeight
                                relatedBy:NSLayoutRelationEqual
                                toItem:nil
                                attribute:NSLayoutAttributeNotAnAttribute
                                multiplier:0
                                constant:25];
  
  
//  NSLayoutConstraint *top =[NSLayoutConstraint
//                            constraintWithItem:subView
//                            attribute:NSLayoutAttributeTop
//                            relatedBy:NSLayoutRelationEqual
//                            toItem:parent
//                            attribute:NSLayoutAttributeTop
//                            multiplier:1.0f
//                            constant:[self getTopPadding]];
  
  NSLayoutYAxisAnchor * guide = self.navigationBar.bottomAnchor;
  [subView.topAnchor constraintEqualToAnchor:guide].active = YES;
  
  //Add constraints to the Parent
  [parent addConstraint:trailing];
  [parent addConstraint:leading];
  [subView addConstraint:height];
//  [parent addConstraint:top];
}
/*
#pragma mark - Navigation

// In a storyboard-based application, you will often want to do a little preparation before navigation
- (void)prepareForSegue:(UIStoryboardSegue *)segue sender:(id)sender {
    // Get the new view controller using [segue destinationViewController].
    // Pass the selected object to the new view controller.
}
*/

@end
