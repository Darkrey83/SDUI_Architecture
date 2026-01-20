//
//  TagsVC.h
//  MyApp
//
//  Created by Mrugrajsinh Vansadia on 08/06/17.
//
//

#import <UIKit/UIKit.h>
#import "ShareCallbackDelegate.h"

@interface TagsVC : UIViewController
@property(nonatomic,strong) NSString *strURLShared;
@property(nonatomic,assign) BOOL isOffline;
@property (strong, nonatomic) NSMutableArray *existingTags;
@property(nonatomic,weak) id <ShareCallbackDelegate> shareDCallbackDelegate;
@property (weak, nonatomic) IBOutlet UICollectionView *collectionViewTags;
-(void)setExistingTags:(NSMutableArray *)existingTags reload:(BOOL)shouldReload;
@end
