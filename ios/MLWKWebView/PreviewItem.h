//
//  PreviewItem.h
//  MyLOFT
//
//  Created by Mrugrajsinh Vansadia on 26/03/19.
//  Copyright © 2019 Facebook. All rights reserved.
//

#import <Foundation/Foundation.h>
#import <QuickLook/QuickLook.h>
NS_ASSUME_NONNULL_BEGIN

@interface PreviewItem : NSObject<QLPreviewItem>
@property(readonly, nullable, nonatomic) NSURL    *previewItemURL;
@property(readonly, nullable, nonatomic) NSString *previewItemTitle;

- (instancetype)initPreviewURL:(NSURL *)docURL WithTitle:(NSString *)title;
@end

NS_ASSUME_NONNULL_END
