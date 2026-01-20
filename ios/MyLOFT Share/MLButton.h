//
//  MLButton.h
//  MyLOFT Share
//
//  Created by Mrugrajsinh Vansadia on 20/07/18.
//  Copyright © 2018 Eclat Engineering. All rights reserved.
//

#import <UIKit/UIKit.h>

@interface MLButton : UIControl
@property (nonatomic,assign) IBInspectable BOOL shouldAddLogo;
@property (nonatomic,assign) BOOL isHovering;
-(void)stopLogoHovering;
-(void)startLogoHovering;
@end
