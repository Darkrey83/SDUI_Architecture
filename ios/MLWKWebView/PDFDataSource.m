//
//  PDFDataSource.m
//  MyLOFT
//
//  Created by Mrugrajsinh Vansadia on 26/03/19.
//  Copyright © 2019 Facebook. All rights reserved.
//

#import "PDFDataSource.h"

@implementation PDFDataSource
- (instancetype)initWithPreviewItem:(PreviewItem *)item {
  self = [super init];
  if (self) {
    _item = item;
  }
  return self;
}
- (NSInteger)numberOfPreviewItemsInPreviewController:(QLPreviewController *)controller {
  return 1;
}
- (id<QLPreviewItem>)previewController:(QLPreviewController *)controller previewItemAtIndex:(NSInteger)index {
  return self.item;
}
@end
