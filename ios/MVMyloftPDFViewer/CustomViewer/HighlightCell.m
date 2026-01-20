//
//  HighlightCell.m
//  MLPDFViewer
//
//  Created by Mrugrajsinh Vansadia on 09/07/18.
//  Copyright © 2018 Eclat Engineering. All rights reserved.
//

#import "HighlightCell.h"
#import "ThemeManager.h"

@implementation HighlightCell

- (void)awakeFromNib {
    [super awakeFromNib];
    // Initialization code
}

- (void)setSelected:(BOOL)selected animated:(BOOL)animated {
    ThemeManager *themeManager = [ThemeManager sharedManager];
    UIColor *color = [[self viewWithTag:100] backgroundColor];
    [super setSelected:selected animated:animated];
    
    if (selected){
        [self viewWithTag:100].backgroundColor = color;
    }
    // Configure the view for the selected state
    [self.btnMenu setTintColor:themeManager.iconColor];
}

-(void)setHighlighted:(BOOL)highlighted animated:(BOOL)animated{
    UIColor *color = [[self viewWithTag:100] backgroundColor];
    [super setHighlighted:highlighted animated:animated];
    
    if (highlighted){
        [self viewWithTag:100].backgroundColor = color;
    }
}
@end
