//
//  PDFDataSource.h
//  MyLOFT
//
//  Created by Mrugrajsinh Vansadia on 26/03/19.
//  Copyright © 2019 Facebook. All rights reserved.
//

#import <Foundation/Foundation.h>
#import <QuickLook/QuickLook.h>
#import "PreviewItem.h"
NS_ASSUME_NONNULL_BEGIN

@interface PDFDataSource : NSObject<QLPreviewControllerDataSource>
@property (strong, nonatomic) PreviewItem *item;
- (instancetype)initWithPreviewItem:(PreviewItem *)item;
@end

NS_ASSUME_NONNULL_END
