//
//  DialogBoxVC.m
//  MyLOFT
//
//  Created by Mrugrajsinh Vansadia on 08/01/19.
//  Copyright © 2019 Facebook. All rights reserved.
//

#import "DialogBoxVC.h"
#import "MVCardView.h"
#import "ThemeManager.h"

@interface DialogBoxVC ()
@property(nonatomic,strong)IBOutlet MVCardView *containerView;
@property(nonatomic,strong)IBOutlet MVCardView *dialogView;
@property(nonatomic,strong)IBOutlet UIButton *btnCancel;
@property(nonatomic,strong)IBOutlet UIButton *btnDone;
@property(nonatomic,strong)IBOutlet UILabel *lblTitle;
@property(nonatomic,strong)IBOutlet UILabel *lblMessage;
@property (weak, nonatomic) IBOutlet NSLayoutConstraint *constraintBottomDialogBox;
@property (weak, nonatomic) IBOutlet UIImageView *imgViewDeleteIcon;
@property (nonatomic, strong) ThemeManager *themeManager;
@end

@implementation DialogBoxVC

- (void)viewDidLoad {
    [super viewDidLoad];
    // Do any additional setup after loading the view.
  self.themeManager = [ThemeManager sharedManager];
  self.btnDone.backgroundColor = self.themeManager.primaryBtnColor;
  [self.btnDone setTitleColor:self.themeManager.btnTxtColor forState:UIControlStateNormal];
  self.imgViewDeleteIcon.tintColor = self.themeManager.primaryBtnColor;
}

+(instancetype)showDialogWithMessage:(NSString*)strMessage title:(NSString*)strTitle andAction:(DialogBoxAction)actionBlock fromController:(UIViewController*)parentController{
  
  DialogBoxVC *aDialogBoxVC = (DialogBoxVC*)[[UIStoryboard storyboardWithName:@"PDFViewerStoryboard" bundle:nil] instantiateViewControllerWithIdentifier:@"DialogBoxVC"];
  aDialogBoxVC.strTitle = strTitle;
  aDialogBoxVC.strMessage = strMessage;
  aDialogBoxVC.actionHandler = actionBlock;
  [parentController addChildViewController:aDialogBoxVC];
  [aDialogBoxVC showDialog:strMessage title:strTitle];
  
  return aDialogBoxVC;
}

-(IBAction)buttonAction:(UIButton*)sender{
  if(self.actionHandler){
    self.actionHandler(sender.tag, sender.titleLabel.text);
  }
  [self closeDialog];
}

-(void)applyLayoutContraints{
  UIView *subView = self.containerView;
  UIView *parent = self.containerView.superview;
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
  //TOP
  NSLayoutConstraint *bottom =[NSLayoutConstraint
                               constraintWithItem:subView
                               attribute:NSLayoutAttributeBottom
                               relatedBy:NSLayoutRelationEqual
                               toItem:parent
                               attribute:NSLayoutAttributeBottom
                               multiplier:1.0f
                               constant:0.0f];
  
  NSLayoutConstraint *top =[NSLayoutConstraint
                               constraintWithItem:subView
                               attribute:NSLayoutAttributeTop
                               relatedBy:NSLayoutRelationEqual
                               toItem:parent
                               attribute:NSLayoutAttributeTop
                               multiplier:1.0f
                               constant:0.0f];
  
  //Add constraints to the Parent
  [parent addConstraint:trailing];
  [parent addConstraint:leading];
  [parent addConstraint:bottom];
  [parent addConstraint:top];
}

-(void)showDialog:(NSString *)strMessage title:(NSString *)strTitle {
  [self.parentViewController.view addSubview:self.view];
  UIView *currentWindow = self.parentViewController.navigationController.view;
  self.containerView.frame = currentWindow.frame;
  [currentWindow addSubview:self.containerView];
  [self applyLayoutContraints];
  
//  self.dialogView.transform = CGAffineTransformScale(self.dialogView.transform, 0.5, 0.5);
//  self.dialogView.transform = CGAffineTransformTranslate(self.dialogView.transform, 0.0, 50);
  self.dialogView.alpha = 0.0;
  self.containerView.backgroundColor = [self.containerView.backgroundColor colorWithAlphaComponent:0.0];
  self.lblTitle.text = strTitle;
    self.lblMessage.text = strMessage;
  [UIView animateWithDuration:0.4 animations:^{
    self.containerView.backgroundColor = [self.containerView.backgroundColor colorWithAlphaComponent:0.5];
  } completion:nil];

  [UIView animateWithDuration:0.4 animations:^{
//    self.dialogView.transform = CGAffineTransformIdentity;
    self.dialogView.alpha = 1.0;
  } completion:^(BOOL finished){
    [self.view layoutIfNeeded];
    self.constraintBottomDialogBox.constant = 0;
    [UIView animateWithDuration:0.55 animations:^{
      [self.view layoutIfNeeded];
    }];
  }];
}
-(void)closeDialog{
  
  [self.view layoutIfNeeded];
  self.constraintBottomDialogBox.constant = -300;
  [UIView animateWithDuration:0.55 animations:^{
    [self.view layoutIfNeeded];
  }completion:^(BOOL finished) {
    [UIView animateWithDuration:0.4 animations:^{
  //    self.dialogView.transform = CGAffineTransformScale(self.dialogView.transform, 0.5, 0.5);
      self.dialogView.alpha = 0.0;
    } completion:nil];
    
    [UIView animateWithDuration:0.4 animations:^{
      self.containerView.backgroundColor = [self.containerView.backgroundColor colorWithAlphaComponent:0.0];
    } completion:^(BOOL finished) {
      [self.containerView removeFromSuperview];
      [self.view removeFromSuperview];
      [self removeFromParentViewController];
    }];
  }];
}
@end
