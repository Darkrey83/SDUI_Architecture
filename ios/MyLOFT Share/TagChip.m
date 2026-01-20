//
//  TagChip.m
//  MyApp
//
//  Created by Mrugrajsinh Vansadia on 08/06/17.
//
//

#import "TagChip.h"
#import "ThemeManager.h"

@implementation TagChip

/*
// Only override drawRect: if you perform custom drawing.
// An empty implementation adversely affects performance during animation.
- (void)drawRect:(CGRect)rect {
    // Drawing code
}
*/
-(void)awakeFromNib{
    [super awakeFromNib];
    ThemeManager *themeManager = [ThemeManager sharedManager];
    self.layer.cornerRadius = 4.0;
    self.layer.masksToBounds = YES;
    self.clipsToBounds = YES;
    self.layer.borderWidth = 1.0f;
    self.layer.borderColor = themeManager.primaryBtnColor.CGColor;
    self.viewContainer.backgroundColor = themeManager.primaryTagBGColor;
    [self.btnTag setTitleColor:themeManager.tagTxtColor forState:UIControlStateNormal];
    [self.btnTag setTintColor:themeManager.primaryBtnColor];

}

-(void)touchesEnded:(NSSet<UITouch *> *)touches withEvent:(UIEvent *)event{
    _removeChip(self);
}

-(void)setModel:(MLTagModel *)model{
  _model = model;
//  self.tagTitle.text = model.name;
  [self.btnTag setTitle: model.name forState:UIControlStateNormal];

}

-(IBAction)btnRemoveTag:(id)sender{
    if(_removeChip){
        _removeChip(self);
    }
}

@end
