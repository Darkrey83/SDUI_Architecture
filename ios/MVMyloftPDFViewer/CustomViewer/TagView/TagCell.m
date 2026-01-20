#import "TagCell.h"
#import "ThemeManager.h"

@implementation TagCell

- (void)awakeFromNib
{
    [super awakeFromNib];
    ThemeManager *themeManager = [ThemeManager sharedManager];
    self.layer.backgroundColor = themeManager.primaryTagBGColor.CGColor;
    self.layer.borderColor = themeManager.primaryBtnColor.CGColor;
    self.layer.borderWidth = 1.0f;
    [self.btnTags setTitleColor:themeManager.tagTxtColor forState:UIControlStateNormal];
  [self.btnTags setTintColor: themeManager.primaryBtnColor];
}

- (void)layoutSubviews
{
    [super layoutSubviews];
    self.layer.cornerRadius = 4;
}

@end
