//
//  CustomPDFView.m
//  MLPDFViewer
//
//  Created by Mrugrajsinh Vansadia on 11/07/18.
//  Copyright © 2018 Eclat Engineering. All rights reserved.
//

#import "CustomPDFView.h"

@implementation CustomPDFView

/*
// Only override drawRect: if you perform custom drawing.
// An empty implementation adversely affects performance during animation.
- (void)drawRect:(CGRect)rect {
    // Drawing code
}
*/

- (BOOL)canPerformAction:(SEL)action withSender:(id)sender{
    return NO;
}
-(BOOL)becomeFirstResponder{
    NSLog(@"Its become First Responder");
    return [super becomeFirstResponder];
}
@end
