//
//  TagsVC.m
//  MyApp
//
//  Created by Mrugrajsinh Vansadia on 08/06/17.
//
//

#import "TagsVC.h"
#import "TagChip.h"
#import "NSString+URLExtractor.h"
#import "ExtToast+UIView.h"
#import "NetworkHandler.h"
#import "MLTagModel.h"
#import "CustomNavTitleView.h"
#import "FlowLayout.h"
#import "TagCell.h"
#import "ThemeManager.h"

#define kTintColor [UIColor colorWithRed:58/255.0 green:58/255.0 blue:60/255.0 alpha:1]
#define kBarColor [UIColor whiteColor]

@interface TagsVC ()<UITableViewDelegate,UITableViewDataSource,UITextFieldDelegate,UICollectionViewDelegate, UICollectionViewDataSource, UIGestureRecognizerDelegate>{
  NSMutableArray<MLTagModel*> *mutArrTags;
  NSMutableArray<MLTagModel*> *mutArrMaster;
  NSMutableArray<MLTagModel*> *mutArrExistingTags;
  NSMutableArray<MLTagModel*> *mutArrSelectedTags;
  NSString *currentTextValue;
  NSDictionary *datasource;
}
#pragma mark - @property
@property (strong, nonatomic) FlowLayout *layout;
@property(weak,nonatomic) IBOutlet UIActivityIndicatorView *activityIndicator;
@property(weak,nonatomic) IBOutlet UITableView *tblView;
@property(weak,nonatomic) IBOutlet UITextField *txtSearch;
@property (weak, nonatomic) IBOutlet UIScrollView *scrollView;
@property (weak, nonatomic) IBOutlet NSLayoutConstraint *topOfAddNewTag;
@property (weak, nonatomic) IBOutlet NSLayoutConstraint *heightOfAddTag;
@property (strong, nonatomic) IBOutlet UIView *viewEmptyState;
@property(weak,nonatomic) IBOutlet UIStackView *tagList;
@property (weak, nonatomic) IBOutlet UIButton *btnAddNew;
@property (strong, nonatomic) IBOutlet UIView *viewHeader;
@property (weak, nonatomic) IBOutlet UILabel *txtEmptyStateTitle;
@property (weak, nonatomic) IBOutlet UILabel *txtEmptyStateSubtext;
@property (weak, nonatomic) IBOutlet UIImageView *imgViewState;
@property (weak, nonatomic) IBOutlet UIButton *btnSaveTag;
@property (weak, nonatomic) IBOutlet UIButton *btnCancelTag;
@property (weak, nonatomic) IBOutlet UIView *viewSearchTxtContainer;
@property (weak, nonatomic) IBOutlet UIView *viewTblViewContainer;
@property (weak, nonatomic) IBOutlet NSLayoutConstraint *constraintStackViewHeight;
@property (weak, nonatomic) IBOutlet NSLayoutConstraint *constrainTblViewHeight;
@property (weak, nonatomic) IBOutlet UILabel *lblHeaderTitle;
@property (weak, nonatomic) IBOutlet UILabel *lblTagInUse;
@property (weak, nonatomic) IBOutlet NSLayoutConstraint *constraintTopToScrollView;

@property (weak, nonatomic) IBOutlet NSLayoutConstraint *constraintTopToTxtfield;
@property (weak, nonatomic) IBOutlet UIView *viewTagsDialog;
@property (weak, nonatomic) IBOutlet NSLayoutConstraint *constraintTopDialogBox;
@property (weak, nonatomic) IBOutlet NSLayoutConstraint *constraintBottomDialogBox;
@property (weak, nonatomic) IBOutlet UIView *viewOverlay;
@property (weak, nonatomic) IBOutlet UIView *viewAddNewTag;
@property (weak, nonatomic) IBOutlet UIButton *btnAddNewTag;
@property (weak, nonatomic) IBOutlet NSLayoutConstraint *constraintAddBtnHeight;
@property (weak, nonatomic) IBOutlet UILabel *lblErrorTxt;
@property (weak, nonatomic) IBOutlet NSLayoutConstraint *constraintLblErrorHeight;
@property (nonatomic, assign) BOOL isValid;
@property (nonatomic, strong) ThemeManager *themeManager;
@property (weak, nonatomic) IBOutlet UIImageView *imgViewAddTag;

@end

@implementation TagsVC
@synthesize collectionViewTags;

#pragma mark - ViewDidLoad
- (void)viewDidLoad {
  [super viewDidLoad];
  
  self.themeManager = [ThemeManager sharedManager];
  self.layout = [[FlowLayout alloc] init];
  self.layout.alignment = FlowAlignmentLeft;
  self.layout.estimatedItemSize = CGSizeMake(80, 30);
  self.layout.sectionInset = UIEdgeInsetsMake(0, 0, 0, 0);
  self.collectionViewTags.collectionViewLayout = self.layout;
  
  mutArrExistingTags = [NSMutableArray array];
  mutArrSelectedTags = [NSMutableArray array];
  self.tblView.tableFooterView = [[UIView alloc]init];
  
  _heightOfAddTag.constant = 0;
  _topOfAddNewTag.constant = 5;
  
  for (UIView *aview in _tagList.arrangedSubviews) {
    [_tagList removeArrangedSubview:aview];
    [aview removeFromSuperview];
  }
  
  
  mutArrMaster = [NSMutableArray array];
  [self searchForQuery:@""];
  self.view.userInteractionEnabled = NO;
  [_activityIndicator startAnimating];
  if(_isOffline){
    [[NSNotificationCenter defaultCenter]addObserver:self selector:@selector(reloadMasterTags:) name:@"REFRESH_ALL_TAGS" object:nil];
  }
  [self fetchTags];
  
  [_viewTblViewContainer.layer setShadowColor:[[UIColor grayColor] CGColor]];
  [_viewTblViewContainer.layer setShadowOffset:CGSizeMake(0, 5)];
  [_viewTblViewContainer.layer setShadowRadius:5.0];
  [_viewTblViewContainer.layer setShadowOpacity:0.5];
  [_viewTblViewContainer.layer setMasksToBounds:NO];
  [_viewTblViewContainer.layer setCornerRadius:8];
  [_viewTblViewContainer setClipsToBounds:NO];
  [_viewTblViewContainer setHidden:YES];
  
  [_txtSearch setTextColor:[UIColor colorWithRed:74/255.0 green:77/255.0 blue:86/255.0 alpha:1]];
  [_txtSearch setFont:[UIFont fontWithName:@"Mulish-Medium" size:12]];
  [_lblHeaderTitle setText:NSLocalizedString(@"Add Tags", @"Title of Tags Screen")];
  [_lblTagInUse setText:NSLocalizedString(@"Tags in use", @"Tags in use")];
  [self updateSaveBtnStyle:false];

  _viewTagsDialog.clipsToBounds = YES;
  _viewTagsDialog.layer.cornerRadius = 12;
  _viewTagsDialog.layer.maskedCorners = (kCALayerMaxXMinYCorner | kCALayerMinXMinYCorner);
  
  [UIView animateWithDuration:1 delay:5 options:UIViewAnimationOptionCurveEaseOut animations:^{
    [_viewOverlay setAlpha:1];
    [_viewTagsDialog setAlpha:1];
  }completion:^(BOOL finished) {
    [self.view layoutIfNeeded];
    _constraintTopDialogBox.constant = self.view.frame.size.height/2;
    _constraintBottomDialogBox.constant = 0;
    [UIView animateWithDuration:0.55 animations:^{
      [self.view layoutIfNeeded];
    }];
  }];
  
  UITapGestureRecognizer *tapOverlay = [[UITapGestureRecognizer alloc] initWithTarget:self action:@selector(onTappedOverlay)];
  [self.viewOverlay addGestureRecognizer:tapOverlay];

  
  [self setTextfieldColor:self.themeManager.txtFieldBlurBGColor :self.themeManager.txtFieldBlurBorderColor];
  UITapGestureRecognizer *tap = [[UITapGestureRecognizer alloc] initWithTarget:self action:@selector(dismissKeyboard)];
  tap.delegate = self;
  tap.numberOfTapsRequired = 1;
  tap.numberOfTouchesRequired = 1;
   // Set cancelsTouchesInView to NO to allow the tap event to pass through
  tap.cancelsTouchesInView = NO;
  [self.view addGestureRecognizer:tap];

//  [self.collectionViewTags.superview addGestureRecognizer:tap];

  _viewAddNewTag.layer.borderColor = self.themeManager.primaryBtnColor.CGColor;
  _viewAddNewTag.layer.borderWidth = 1.0;
  _viewAddNewTag.layer.cornerRadius = 4;
  
  _lblErrorTxt.textColor = self.themeManager.txtFieldErrorBorderColor;
  [self.btnSaveTag setTitleColor:self.themeManager.btnTxtColor forState:UIControlStateNormal];
  [self.imgViewAddTag setTintColor:self.themeManager.primaryBtnColor];
}

- (void)dismissKeyboard {
    // Causes the view (or one of its embedded text fields) to resign the first responder status.
    [self.view endEditing:YES];
}

- (BOOL)gestureRecognizer:(UIGestureRecognizer *)gestureRecognizer shouldRecognizeSimultaneouslyWithGestureRecognizer:(UIGestureRecognizer *)otherGestureRecognizer {
    return YES;
}

- (BOOL)gestureRecognizer:(UIGestureRecognizer *)gestureRecognizer shouldReceiveTouch:(UITouch *)touch
{
  if ([touch.view isDescendantOfView:_tblView] || [touch.view isDescendantOfView:_viewAddNewTag]) {
            
    // Don't let selections of auto-complete entries fire the
    // gesture recognizer
    return NO;
  }
        
  return YES;
}

- (void)onTappedOverlay {
  [_btnCancelTag sendActionsForControlEvents:UIControlEventTouchUpInside];
}

- (void)didReceiveMemoryWarning {
  [super didReceiveMemoryWarning];
  // Dispose of any resources that can be recreated.
}

-(void)dealloc{
  [[NSNotificationCenter defaultCenter] removeObserver:self];
}

#pragma mark - API call
-(void)fetchTags{
  if(self.isOffline){
    [self.shareDCallbackDelegate shareFetchTags:nil];
  }else{
    _viewEmptyState.hidden = YES;
    NSString *aQuery = @"query($where:TagWhereInput!,$first:Int,$skip:Int,$orderBy:TagOrderByInput!){ getTags(where:$where,first:$first,skip:$skip,orderBy:$orderBy){ success msgId msg data{id name}}}";
    NSDictionary *aWhere = @{};
    if([[_txtSearch text] length]>0){
      aWhere = @{@"name_contains": _txtSearch.text};
    }
    NSDictionary *aVariables = [NSMutableDictionary dictionaryWithObjectsAndKeys:
                                aWhere,@"where",
                                @"name_ASC",@"orderBy",nil];
    NSDictionary *aParams = @{@"query":aQuery,@"variables":aVariables};
    [[NetworkHandler sharedInstance] postData:aParams :^(NSDictionary *data, NSError *err) {
      if(err && ![data[@"success"] boolValue]){
        return;
      }
      NSArray *aReceivedTags = data[@"data"];
      
      [mutArrMaster removeAllObjects];
      for (NSDictionary *aDataInfo in aReceivedTags) {
        MLTagModel *aMod = [MLTagModel modelObjectWithDictionary:aDataInfo];
        aMod.name = aDataInfo[@"name"];
        [mutArrMaster addObject:aMod];
      }
      
      for (UIView *aview in _tagList.arrangedSubviews) {
        [_tagList removeArrangedSubview:aview];
        [aview removeFromSuperview];
      }
      [self searchForQuery:@""];
      self.view.userInteractionEnabled = YES;
      [_activityIndicator stopAnimating];
      _viewEmptyState.hidden = NO;
      [self.collectionViewTags reloadData];
      
    } apiName:@"getTags"];
  }
}

#pragma mark - Setup For Existing Tags
-(void)reloadMasterTags:(NSNotification*)obj{
  
  NSArray *aReceivedTags = obj.object;
  [mutArrMaster removeAllObjects];
  //  [mutArrTags removeAllObjects];
  
  for (NSDictionary *aDataInfo in aReceivedTags) {
    MLTagModel *aMod = [MLTagModel modelObjectWithDictionary:aDataInfo];
    [mutArrMaster addObject:aMod];
  }
  if([NSThread isMainThread]){
    [self reloadSelectedTagsChipsWithExistingTags];
    self.view.userInteractionEnabled = YES;
    [_activityIndicator stopAnimating];
  }else{
    dispatch_sync(dispatch_get_main_queue(), ^{
      [self reloadSelectedTagsChipsWithExistingTags];
      self.view.userInteractionEnabled = YES;
      [_activityIndicator stopAnimating];
    });
  }
}
-(void)setExistingTags:(NSMutableArray *)existingTags reload:(BOOL)shouldReload{
  if(shouldReload){
    _existingTags = existingTags;
    if([NSThread isMainThread]){
      [self reloadSelectedTagsChipsWithExistingTags];
    }else{
      [self performSelectorOnMainThread:@selector(reloadSelectedTagsChipsWithExistingTags) withObject:nil waitUntilDone:YES];
    }
  }
}
-(void)setExistingTags:(NSMutableArray *)existingTags{
  _existingTags = existingTags;
}
-(void)reloadSelectedTagsChipsWithExistingTags{
  for (UIView *aview in _tagList.arrangedSubviews) {
    [_tagList removeArrangedSubview:aview];
    [aview removeFromSuperview];
  }
  [mutArrExistingTags removeAllObjects];
  if(_existingTags.count == 0) {
    [_lblTagInUse setHidden:YES];
  } else {
    [_lblTagInUse setHidden:NO];
  }
  for (MLTagModel *aTag in _existingTags) {
    NSUInteger aIndex = [mutArrMaster indexOfObjectPassingTest:^BOOL(MLTagModel * _Nonnull obj, NSUInteger idx, BOOL * _Nonnull stop) {
      if([obj.name isEqualToString:aTag.name]){
        return YES;
      }else{return NO;}
    }];
    if(aIndex!=NSNotFound){
      [self addTag:mutArrMaster[aIndex] :true];
    }else{
      [self addTag:aTag :true];
    }
  }
  [self searchForQuery:@""];
}

#pragma mark - Other Methods
-(NSArray*)getDeletedTagsId{
  NSMutableArray *aIdOfDeletedTags = [NSMutableArray array];
  [_existingTags enumerateObjectsUsingBlock:^(MLTagModel *obj, NSUInteger idx, BOOL * _Nonnull stop) {
    NSUInteger aIndexOfFound = [mutArrExistingTags indexOfObjectPassingTest:^BOOL(MLTagModel * _Nonnull obj2, NSUInteger idx, BOOL * _Nonnull stop) {
      if([obj.name isEqualToString:obj2.name]){
        return YES;
      }
      return NO;
    }];
    if(aIndexOfFound == NSNotFound){
      NSString *aId = [self getIdForTagName:obj.name];
      [aIdOfDeletedTags addObject:aId];
    }
  }];
  return aIdOfDeletedTags;
}
-(NSString*)getIdForTagName:(NSString*)tag{
  NSUInteger aInt = [mutArrMaster indexOfObjectPassingTest:^BOOL(MLTagModel * _Nonnull obj, NSUInteger idx, BOOL * _Nonnull stop) {
    if([obj.name isEqualToString:tag]){
      return YES;
    }else{
      return NO;
    }
  }];
  if(aInt != NSNotFound){
    return [mutArrMaster[aInt] internalBaseClassIdentifier];
  }
  return nil;
}
-(void)loadData{
  [self showEmptyStateIfRequired:nil];
  [mutArrTags sortUsingComparator:^NSComparisonResult(MLTagModel *obj1, MLTagModel *obj2) {
    return [obj1.name compare:obj2.name];
  }];
  [self udateTableviewConstrain];
  [self.tblView reloadData];
}

-(void)udateTableviewConstrain{
  [self.view layoutIfNeeded];
  if(_isValid == NO) {
    _constrainTblViewHeight.constant = 0;
    return;
  }
  if(mutArrTags.count == 0 && _heightOfAddTag.constant == 0) {
    _constrainTblViewHeight.constant = 0;
  } else if (mutArrTags.count == 0 && _heightOfAddTag.constant != 0) {
    _constrainTblViewHeight.constant = 60;
  } else if (mutArrTags.count == 1 && _heightOfAddTag.constant == 0) {
    _constrainTblViewHeight.constant = 44;
  } else if (mutArrTags.count == 1 && _heightOfAddTag.constant != 0) {
    _constrainTblViewHeight.constant = 104;
  } else if (mutArrTags.count == 2 && _heightOfAddTag.constant == 0) {
    _constrainTblViewHeight.constant = 88;
  } else if (mutArrTags.count == 2 && _heightOfAddTag.constant != 0) {
    _constrainTblViewHeight.constant = 148;
  } else if (mutArrTags.count == 3 && _heightOfAddTag.constant == 0) {
    _constrainTblViewHeight.constant = 132;
  } else if (mutArrTags.count == 3 && _heightOfAddTag.constant != 0) {
    _constrainTblViewHeight.constant = 192;
  } else if (mutArrTags.count >= 4 && _heightOfAddTag.constant != 0) {
    _constrainTblViewHeight.constant = 236;
  } else {
    _constrainTblViewHeight.constant = 176;
  }
  
  [UIView animateWithDuration:0.3 animations:^{
    [self.view layoutIfNeeded];
  }];
}

-(void)touchesEnded:(NSSet<UITouch *> *)touches withEvent:(UIEvent *)event{
  [self.view endEditing:YES];
}

-(BOOL)isSelectedTagContains:(MLTagModel*)aModel{
  NSUInteger aIndex = [mutArrExistingTags indexOfObjectPassingTest:^BOOL(MLTagModel * _Nonnull obj, NSUInteger idx, BOOL * _Nonnull stop) {
    return obj.name == aModel.name;
  }];
  if(aIndex==NSNotFound){
    return NO;
  }else{
    return YES;
  }
}

-(void)updateViews{
  [self.view layoutIfNeeded];
  if(_tagList.arrangedSubviews.count==0){
    _topOfAddNewTag.constant = 5;
    _constraintTopToTxtfield.constant = 0;
    _constraintTopToScrollView.constant = 0;
    _constraintStackViewHeight.constant = 0;
    [self updateSaveBtnStyle:false];
  }else{
    _topOfAddNewTag.constant = 45;
    _constraintTopToTxtfield.constant = 4;
    _constraintTopToScrollView.constant = 4;
    _constraintStackViewHeight.constant = 40;
    [self updateSaveBtnStyle:true];
  }
  [UIView animateWithDuration:0.3 animations:^{
    [self.view layoutIfNeeded];
  }];
}

-(void)updateSearchWithText:(NSString*)aStrNew{
  [UIView performWithoutAnimation:^{
    [_btnAddNew setTitle:[NSString stringWithFormat:@"%@ \"%@\"",NSLocalizedString(@"add new tag", @"new tag tip"),aStrNew] forState:UIControlStateNormal];
    UIImage *img = [UIImage imageNamed:@"icon_add_circle_fill"];
    [_btnAddNew setImage:img forState:UIControlStateNormal];
    [_btnAddNew setTintColor:self.themeManager.primaryBtnColor];
  }];
  
  __block BOOL listAlreadyHaveTag = false;
  [mutArrTags enumerateObjectsUsingBlock:^(MLTagModel * _Nonnull obj, NSUInteger idx, BOOL * _Nonnull stop) {
    if([obj.name.lowercaseString isEqualToString:aStrNew.lowercaseString]){
      listAlreadyHaveTag = true;
    }
  }];
  if(aStrNew.length > 0 && _heightOfAddTag.constant != 60 && !listAlreadyHaveTag){
    _heightOfAddTag.constant = 60;
    [UIView animateWithDuration:0.3 animations:^{
      [self.view layoutIfNeeded];
    }];
  }else if((aStrNew.length == 0 && _heightOfAddTag.constant != 0) || listAlreadyHaveTag){
    _heightOfAddTag.constant = 0;
    
    [UIView performWithoutAnimation:^{
      [_btnAddNew setTitle:[NSString stringWithFormat:@""] forState:UIControlStateNormal];
    }];
    
    [UIView animateWithDuration:0.3 animations:^{
      [self.view layoutIfNeeded];
    }];
  }
}

-(void)searchForQuery:(NSString*)strQuery{
  dispatch_async(dispatch_get_global_queue(DISPATCH_QUEUE_PRIORITY_DEFAULT, NO), ^{
    NSPredicate *aPredicateFilterSelected = [NSPredicate predicateWithBlock:^BOOL(MLTagModel *evaluatedObject, NSDictionary<NSString *,id> * _Nullable bindings) {
      return ![mutArrExistingTags containsObject:evaluatedObject] && ![mutArrSelectedTags containsObject:evaluatedObject];
    }];
    NSArray *tempMaster = [mutArrMaster filteredArrayUsingPredicate:aPredicateFilterSelected];
//    mutArrSelectedTags
    
    if(strQuery.length == 0){
      mutArrTags = tempMaster.mutableCopy;
    }else{
      NSPredicate *aPredicateFilterSelected = [NSPredicate predicateWithBlock:^BOOL(MLTagModel *evaluatedObject, NSDictionary<NSString *,id> * _Nullable bindings) {
        return [evaluatedObject.name.lowercaseString containsString:strQuery.lowercaseString];
      }];
      NSArray *filteredArr = [tempMaster filteredArrayUsingPredicate:aPredicateFilterSelected];
      mutArrTags = filteredArr.mutableCopy;
      filteredArr = nil;
    }
    dispatch_sync(dispatch_get_main_queue(), ^{
      [self loadData];
    });
  });
}

-(void)showEmptyStateIfRequired:(NSString*)reason{
  if(mutArrTags.count ==0){
    if(!currentTextValue || currentTextValue.length == 0){
      self.txtEmptyStateTitle.text = NSLocalizedString(@"No Tags Found", @"No Tags Found");
      self.txtEmptyStateSubtext.text = NSLocalizedString(@"Tag your saved articles to organise and find them easily", @"Tag your saved articles to organise and find them easily");
      self.imgViewState.image = [UIImage imageNamed:@"Add_Tags_Empty"];
    }else{
      self.txtEmptyStateTitle.text = NSLocalizedString(@"No Search Results Found",@"No Search Results Found");
      self.txtEmptyStateSubtext.text = NSLocalizedString(@"No item was found matching your search",@"No item was found matching your search");
      self.imgViewState.image = [UIImage imageNamed:@"No_Search_Results_Found"];
    }
    self.tblView.tableFooterView = _viewEmptyState;
    //    self.tblView.scrollEnabled = false;
  }else{
    self.tblView.tableFooterView = [[UIView alloc]init];
  }
}

- (BOOL)validateTextField:(NSString *)text {
    NSString *pattern = @"^[^<>={}%*+\\/\\[\\]\\\\\u00D7\u00F7\u00B1\u2213]*$";
    
    NSError *error = nil;
    NSRegularExpression *regex = [NSRegularExpression regularExpressionWithPattern:pattern options:0 error:&error];
    
    if (error) {
        NSLog(@"Regex Error: %@", error.localizedDescription);
        return NO;
    }
    
    NSRange range = NSMakeRange(0, text.length);
    NSTextCheckingResult *match = [regex firstMatchInString:text options:0 range:range];
    
    return (match != nil);
}

-(void)updateSaveBtnStyle:(BOOL)isSaveBtnEnabled{
  if(isSaveBtnEnabled == true){
    self.btnSaveTag.backgroundColor = self.themeManager.primaryBtnColor;
  } else {
    self.btnSaveTag.backgroundColor = self.themeManager.primaryBtnDisableColor;
  }
  [_btnSaveTag setEnabled:isSaveBtnEnabled];
}
#pragma mark - Actions
-(void)addTag:(MLTagModel*)aTag :(BOOL)isForExistingTags{
  if(isForExistingTags == true) {
    NSInteger intIndex = [mutArrExistingTags indexOfObjectPassingTest:^BOOL(MLTagModel * _Nonnull obj, NSUInteger idx, BOOL * _Nonnull stop) {
      if([obj.name isEqualToString:aTag.name]){
        return YES;
      }
      return NO;
    }];
    if(intIndex == NSNotFound){
      [mutArrExistingTags addObject:aTag];
      [self.collectionViewTags reloadData];
    }else{
      NSLog(@"Already have this tag");
    }
  } else {
    NSInteger intIndex = [mutArrSelectedTags indexOfObjectPassingTest:^BOOL(MLTagModel * _Nonnull obj, NSUInteger idx, BOOL * _Nonnull stop) {
      if([obj.name isEqualToString:aTag.name]){
        return YES;
      }
      return NO;
    }];
    if(intIndex == NSNotFound){
      
      [mutArrSelectedTags addObject:aTag];
      TagChip *aChip = [[NSBundle mainBundle] loadNibNamed:@"TagChip" owner:nil options:nil].lastObject;
      aChip.model = aTag;
      [_tagList addArrangedSubview:aChip];
      //        [_tagList layoutIfNeeded];
      
      [aChip setRemoveChip:^(TagChip* tag){
        [self.view endEditing:YES];
        [_tagList removeArrangedSubview:tag];
        [mutArrTags addObject:tag.model];
        [mutArrSelectedTags removeObject:tag.model];
        [self searchForQuery:_txtSearch.text];
        [self updateViews];
        [tag setRemoveChip:nil];
        [tag removeFromSuperview];
      }];
      
      [self updateViews];
      if(self.scrollView.contentSize.width - self.scrollView.bounds.size.width >= 0) {
        CGPoint bottomOffset = CGPointMake(self.scrollView.contentSize.width - self.scrollView.bounds.size.width + self.scrollView.contentInset.right, 0);
        [self.scrollView setContentOffset:bottomOffset animated:YES];
      }
    }else{
      NSLog(@"Already have this tag");
    }
  }
}

- (IBAction)cancelAddTag:(id)sender {
  [_txtSearch resignFirstResponder];
//  if([self.navigationController.viewControllers firstObject]== self){
//    [self dismissViewControllerAnimated:YES completion:nil];
//  }else{
//    [self.navigationController popViewControllerAnimated:YES];
//  }
  [self dismissViewControllerAnimated:YES completion:nil];
}

- (IBAction)saveTags:(id)sender {
  [self.view endEditing:YES];
  if(!_isOffline && (!mutArrExistingTags || mutArrExistingTags.count == 0)){
    [self.view makeToast:@"Please select at least one tag to save." presentingView:self.view];
    return;
  }
  
  NSArray *newArray=mutArrExistingTags?[mutArrExistingTags arrayByAddingObjectsFromArray:mutArrSelectedTags]:[[NSArray alloc] initWithArray:mutArrSelectedTags];
  NSArray *uniqueEntries = (NSArray *)[[NSSet setWithArray:newArray] allObjects];
  
  if(_shareDCallbackDelegate){
    NSArray *aDeletedIds = [self getDeletedTagsId];
    [_shareDCallbackDelegate shareDidCompletedSuccessfullyWithTags:uniqueEntries deletedIds:aDeletedIds];
  }
  
//  if([self.navigationController.viewControllers firstObject]== self){
//    [self dismissViewControllerAnimated:YES completion:nil];
//  }else{
//    [self.navigationController popViewControllerAnimated:YES];
//  }
  [self dismissViewControllerAnimated:YES completion:nil];

}

- (IBAction)btnAddNewTagAction:(id)sender {
  NSString *trimmedTxtSearch = [_txtSearch.text stringByTrimmingCharactersInSet:[NSCharacterSet whitespaceCharacterSet]];
  NSInteger intIndex = [mutArrMaster indexOfObjectPassingTest:^BOOL(MLTagModel * _Nonnull obj, NSUInteger idx, BOOL * _Nonnull stop) {
    if([obj.name.lowercaseString isEqualToString:trimmedTxtSearch.lowercaseString]){
      return YES;
    }
    return NO;
  }];
  
  if(intIndex == NSNotFound){
    MLTagModel *aNewModel = [[MLTagModel alloc]init];
    aNewModel.name = trimmedTxtSearch;
    [self addTag:aNewModel :false];
    _txtSearch.text = @"";
    [self updateSearchWithText:_txtSearch.text];
    [self searchForQuery:_txtSearch.text];
  }else{
    MLTagModel *aTag = [mutArrMaster objectAtIndex:intIndex];
    [self addTag:aTag :false];
    NSInteger aIndexOfTable = [mutArrTags indexOfObject:aTag];
    if(aIndexOfTable != NSNotFound){
      [mutArrTags removeObject:aTag];
      [self.tblView deleteRowsAtIndexPaths:@[[NSIndexPath indexPathForRow:aIndexOfTable inSection:0]] withRowAnimation:UITableViewRowAnimationAutomatic];
      [self.tblView reloadData];
      _txtSearch.text = @"";
      [self updateSearchWithText:_txtSearch.text];
      [self searchForQuery:_txtSearch.text];
    }
  }
}

-(void)onPressTag:(UIButton*)sender{
  CGPoint buttonPosition = [sender convertPoint:CGPointZero toView:self.collectionViewTags];
  NSIndexPath *indexPath = [self.collectionViewTags indexPathForItemAtPoint:buttonPosition];
  MLTagModel *tagData = [mutArrExistingTags objectAtIndex:indexPath.row];
  [mutArrExistingTags removeObject:tagData];
  [self.collectionViewTags reloadData];
  [self updateSaveBtnStyle:true];
}

- (IBAction)btnOnPressBack:(id)sender {
  if(_shareDCallbackDelegate){
    [_shareDCallbackDelegate shareDidCancelled];
  }
//  if([self.navigationController.viewControllers firstObject]== self){
//    [self dismissViewControllerAnimated:YES completion:nil];
//  }else{
//    [self.navigationController popViewControllerAnimated:YES];
//  }
  [self dismissViewControllerAnimated:YES completion:nil];
}

-(void)setTextfieldColor:(UIColor*)background:(UIColor*)bordercolor{
  _viewSearchTxtContainer.backgroundColor = background;
  _viewSearchTxtContainer.layer.borderColor = bordercolor.CGColor;
  _viewSearchTxtContainer.layer.borderWidth = 1.0;
}

#pragma mark - UITextField Delegates
-(BOOL)textField:(UITextField *)textField shouldChangeCharactersInRange:(NSRange)range replacementString:(NSString *)string{
  NSString *aStrNew = [textField.text stringByReplacingCharactersInRange:range withString:string];
  currentTextValue = aStrNew;
  if([string isEqualToString:@","]){
    [self btnAddNewTagAction:_btnAddNew];
    return NO;
  }
  
  //  NSCharacterSet *unacceptedInput = [NSCharacterSet characterSetWithCharactersInString:@"#.[]/$\n"];
  //  if ([[string componentsSeparatedByCharactersInSet:unacceptedInput] count] > 1)
  //    return NO;
  _isValid = [self validateTextField:string];
  if(!_isValid) {
    [_lblErrorTxt setText:NSLocalizedString(@"You can't use < > = {} % * + / \\ [] × ÷ ± ∓", @"You can't use < > = {} % * + / \\ [] × ÷ ± ∓")];
    [self udateTableviewConstrain];
    [self setTextfieldColor:self.themeManager.txtFieldErrorBGColor :self.themeManager.txtFieldErrorBorderColor];
    [self.view layoutIfNeeded];
    _constraintLblErrorHeight.constant = 21;
    [UIView animateWithDuration:0.20 animations:^{
      [self.view layoutIfNeeded];
    }];
  } else {
    [_lblErrorTxt setText:@""];
    [self.view layoutIfNeeded];
    _constraintLblErrorHeight.constant = 0;
    [UIView animateWithDuration:0.20 animations:^{
      [self.view layoutIfNeeded];
    }];
    NSString *trimmedTxtSearch = [aStrNew stringByTrimmingCharactersInSet:[NSCharacterSet whitespaceCharacterSet]];
    [self searchForQuery:trimmedTxtSearch];
    [self updateSearchWithText:trimmedTxtSearch];
    [self setTextfieldColor:self.themeManager.primaryTagBGColor :self.themeManager.primaryBtnColor];
  }
  return YES;
}

-(void)textFieldDidBeginEditing:(UITextField *)textField {
  _viewTblViewContainer.hidden = NO;
  [self setTextfieldColor:self.themeManager.primaryTagBGColor :self.themeManager.primaryBtnColor];
  [self.view layoutIfNeeded];
  _constraintTopDialogBox.constant = 60;
  _constraintBottomDialogBox.constant = 0;
  [UIView animateWithDuration:0.55 animations:^{
    [self.view layoutIfNeeded];
  }];
}

-(void)textFieldDidEndEditing:(UITextField *)textField {
  _viewTblViewContainer.hidden = YES;
  [self setTextfieldColor:self.themeManager.txtFieldBlurBGColor :self.themeManager.txtFieldBlurBorderColor];
  [self.view layoutIfNeeded];
  _constraintTopDialogBox.constant = self.view.frame.size.height/2;
  _constraintBottomDialogBox.constant = 0;
  [UIView animateWithDuration:0.55 animations:^{
    [self.view layoutIfNeeded];
  }];
}

-(BOOL)textFieldShouldReturn:(UITextField *)textField{
  if(textField.text.length != 0){
    
    NSString *trimmed = [textField.text stringByTrimmingCharactersInSet:[NSCharacterSet whitespaceCharacterSet]];
    [self btnAddNewTagAction:trimmed];
  }
  [textField endEditing:YES];
  return YES;
}

#pragma mark - Tableview Delegate & Datasource
-(NSInteger)tableView:(UITableView *)tableView numberOfRowsInSection:(NSInteger)section{
  return mutArrTags.count;
}

-(UITableViewCell *)tableView:(UITableView *)tableView cellForRowAtIndexPath:(NSIndexPath *)indexPath{
  UITableViewCell *aCell = [tableView dequeueReusableCellWithIdentifier:@"aCell"];
  aCell.textLabel.text = [mutArrTags[indexPath.row] name];
  aCell.textLabel.textColor = [UIColor colorWithRed:94/255.0 green:104/255.0 blue:107/255.0 alpha:1];
  [aCell.textLabel setFont:[UIFont fontWithName:@"Mulish-Medium" size:12]];
  
  return aCell;
}

-(void)tableView:(UITableView *)tableView didSelectRowAtIndexPath:(NSIndexPath *)indexPath{
  [tableView deselectRowAtIndexPath:indexPath animated:YES];
  MLTagModel *aTag = [mutArrTags objectAtIndex:indexPath.row];
  [self addTag:aTag :false];
  [mutArrTags removeObjectAtIndex:indexPath.row];
  [tableView deleteRowsAtIndexPaths:@[indexPath] withRowAnimation:UITableViewRowAnimationAutomatic];
  [self showEmptyStateIfRequired:nil];
  [self updateSaveBtnStyle:true];
  [self udateTableviewConstrain];
  self.txtSearch.text = @"";
}

#pragma mark - CollectionView Delegate & Datasource
- (NSInteger)numberOfSectionsInCollectionView:(UICollectionView *)collectionView
{
  return 1;
}

- (NSInteger)collectionView:(UICollectionView *)collectionView numberOfItemsInSection:(NSInteger)section
{
  return mutArrExistingTags.count;
}

- (UICollectionViewCell *)collectionView:(UICollectionView *)collectionView cellForItemAtIndexPath:(NSIndexPath *)indexPath
{
  TagCell *cell = [collectionView dequeueReusableCellWithReuseIdentifier:@"IdTagCell" forIndexPath:indexPath];
  cell.maxWidthConstraint.constant = CGRectGetWidth(collectionView.bounds) - self.layout.sectionInset.left - self.layout.sectionInset.right - cell.layoutMargins.left - cell.layoutMargins.right - 10;
  [cell.btnTags setTitle: mutArrExistingTags[indexPath.row].name forState:UIControlStateNormal];
  [cell.btnTags addTarget:self action:@selector(onPressTag:) forControlEvents:UIControlEventTouchUpInside];
  
  return cell;
}

@end
