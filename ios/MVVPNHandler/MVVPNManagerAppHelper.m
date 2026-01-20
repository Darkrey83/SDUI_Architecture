//
//  MVVPNManagerAppHelper.m
//  MyLOFT
//
//  Created by Mrugrajsinh Vansadia on 29/12/18.
//  Copyright © 2018 Facebook. All rights reserved.
//

#import "MVVPNManagerAppHelper.h"
#import "MVVPNManager.h"

@implementation MVVPNManagerAppHelper

+ (instancetype)sharedAppHelper {
  static MVVPNManagerAppHelper *sharedAppHelper = nil;
  static dispatch_once_t onceToken;
  dispatch_once(&onceToken, ^{
    sharedAppHelper = [[MVVPNManagerAppHelper alloc] init];
    
    [[NSNotificationCenter defaultCenter] addObserver:sharedAppHelper
                                             selector:@selector(appDidEnterBackground:)
                                                 name:UIApplicationDidEnterBackgroundNotification
                                               object:nil];
    [[NSNotificationCenter defaultCenter] addObserver:sharedAppHelper
                                             selector:@selector(appWillTerminate:)
                                                 name:UIApplicationWillTerminateNotification
                                               object:nil];
    [[NSNotificationCenter defaultCenter] addObserver:sharedAppHelper
                                             selector:@selector(appWillEnterForeground:)
                                                 name:UIApplicationDidBecomeActiveNotification
                                               object:nil];
    [[MVVPNManager sharedManager]setHelperObject:sharedAppHelper];
    
  });
  return sharedAppHelper;
}

-(UIApplicationState)appState{
  return [[UIApplication sharedApplication] applicationState];
}
#pragma mark -
-(void)appDidEnterBackground:(NSNotification*)aNotification{
  [[MVVPNManager sharedManager] appDidEnterBackground:aNotification];
}
-(void)appWillTerminate:(NSNotification*)aNotification{
  [[MVVPNManager sharedManager] appWillTerminate:aNotification];
}
-(void)appWillEnterForeground:(NSNotification*)aNotification{
  [[MVVPNManager sharedManager] appWillEnterForeground:aNotification];
}


@end
