//
//  DialogBoxVC.h
//  MyLOFT
//
//  Created by Mrugrajsinh Vansadia on 08/01/19.
//  Copyright © 2019 Facebook. All rights reserved.
//

#import <UIKit/UIKit.h>

NS_ASSUME_NONNULL_BEGIN

typedef void(^DialogBoxAction)(NSInteger,NSString*);

@interface DialogBoxVC : UIViewController
@property(nonatomic,strong)DialogBoxAction actionHandler;
@property(nonatomic,strong)NSString *strTitle;
@property(nonatomic,strong)NSString *strMessage;

+(instancetype)showDialogWithMessage:(NSString*)strMessage title:(NSString*)strTitle andAction:(DialogBoxAction)actionBlock fromController:(UIViewController*)parentController;
@end

NS_ASSUME_NONNULL_END
