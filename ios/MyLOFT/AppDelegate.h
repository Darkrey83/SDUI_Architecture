/**
 * Copyright (c) 2015-present, Facebook, Inc.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

#import <UIKit/UIKit.h>
#import <RCTAppDelegate.h>
#import <UserNotifications/UNUserNotificationCenter.h>
#import "SearchIndexManager.h"
@interface AppDelegate : RCTAppDelegate <UNUserNotificationCenterDelegate>
@property (nonatomic, strong) SearchIndexManager *searchManager;
@end
