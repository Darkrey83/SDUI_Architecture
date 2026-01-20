//
//  PDFDocPopMenuVC.h
//  MLPDFViewer
//
//  Created by Mrugrajsinh Vansadia on 06/07/18.
//  Copyright © 2018 Eclat Engineering. All rights reserved.
//

#import <UIKit/UIKit.h>

typedef enum : NSUInteger {
    OPEN_IN= 0,
    ADD_TAG ,
    HIGHLIGHT,
    DELETE,
    LISTEN,
} MenuIndex;

@protocol PopoverDelegate
    -(void)popUpOptionDidSelected:(NSInteger)index withInfo:(NSDictionary*)info;
@end

@interface PDFDocPopMenuVC : UIViewController
@property(weak,nonatomic)id<PopoverDelegate> delegate;
@end
