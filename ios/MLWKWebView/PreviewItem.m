//
//  PreviewItem.m
//  MyLOFT
//
//  Created by Mrugrajsinh Vansadia on 26/03/19.
//  Copyright © 2019 Facebook. All rights reserved.
//

#import "PreviewItem.h"

@implementation PreviewItem
- (instancetype)initPreviewURL:(NSURL *)docURL
                     WithTitle:(NSString *)title {
  self = [super init];
  if (self) {
    _previewItemURL = [docURL copy];
    _previewItemTitle = [title copy];
  }
  return self;
}
@end
