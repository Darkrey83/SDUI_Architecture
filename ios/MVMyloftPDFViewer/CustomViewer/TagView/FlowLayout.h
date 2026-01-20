//
//  FlowLayout.h
//  MyLOFT
//
//  Created by ARVIND on 19/07/23.
//  Copyright © 2023 Facebook. All rights reserved.
//

#import <UIKit/UIKit.h>

typedef NS_ENUM(NSInteger, FlowAlignment) {
    FlowAlignmentJustyfied,
    FlowAlignmentLeft,
    FlowAlignmentCenter,
    FlowAlignmentRight
};

@interface FlowLayout : UICollectionViewFlowLayout

@property (assign, nonatomic) FlowAlignment alignment;

@end
