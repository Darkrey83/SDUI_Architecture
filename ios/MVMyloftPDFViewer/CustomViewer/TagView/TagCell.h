#import <UIKit/UIKit.h>

@interface TagCell : UICollectionViewCell

@property (weak, nonatomic) IBOutlet UILabel *textLabel;
@property (weak, nonatomic) IBOutlet NSLayoutConstraint *maxWidthConstraint;
@property (weak, nonatomic) IBOutlet UIView *viewTagContainer;
@property (weak, nonatomic) IBOutlet UIButton *btnTags;

@end
