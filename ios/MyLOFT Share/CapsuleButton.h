//
//  CapsuleButton.h
//  MyLOFT Share
//
//  Created by Mrugrajsinh Vansadia on 21/07/18.
//  Copyright © 2018 Eclat Engineering. All rights reserved.
//

#import <UIKit/UIKit.h>
#import "MLButton.h"
@interface CapsuleButton : UIControl
@property (weak, nonatomic) IBOutlet UIButton *btnTagArticle;
@property (weak, nonatomic) IBOutlet MLButton *btnLogo;
@property (weak, nonatomic) IBOutlet UIImageView *wordMark;
@property(nonatomic,strong)CAShapeLayer *buttonBG;
-(void)showTagButton;
-(void)showWordMark;
-(void)startHovering;
-(void)stopHovering;
@end
