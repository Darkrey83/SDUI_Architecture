//
//  TagChip.h
//  MyApp
//
//  Created by Mrugrajsinh Vansadia on 08/06/17.
//
//

#import <UIKit/UIKit.h>
#import "MLTagModel.h"
@interface TagChip : UIView
@property(nonatomic,weak) IBOutlet UILabel *tagTitle;
@property (weak, nonatomic) IBOutlet UIButton *btnTag;
@property (weak, nonatomic) IBOutlet UIView *viewContainer;
@property(nonatomic,strong) MLTagModel *model;
@property(nonatomic,strong) void (^removeChip)(TagChip* chipInstance);
@end
