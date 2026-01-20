//
//  MVVPNManagerAppHelper.h
//  MyLOFT
//
//  Created by Mrugrajsinh Vansadia on 29/12/18.
//  Copyright © 2018 Facebook. All rights reserved.
//

#import <Foundation/Foundation.h>
#import <UIKit/UIKit.h>

NS_ASSUME_NONNULL_BEGIN

@interface MVVPNManagerAppHelper : NSObject
+ (instancetype)sharedAppHelper;
-(UIApplicationState)appState;
@end

NS_ASSUME_NONNULL_END
