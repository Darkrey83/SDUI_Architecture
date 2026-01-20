//
//  PDFHighlightsVC.m
//  MLPDFViewer
//
//  Created by Mrugrajsinh Vansadia on 06/07/18.
//  Copyright © 2018 Eclat Engineering. All rights reserved.
//

#import "PDFHighlightsVC.h"
#import "NSDate+TimeAgo.h"
#import "UIView+Toast.h"
#import "CustomNavTitleView.h"
#import "HighlightCell.h"
#import "CustomUIView.h"
#import "ThemeManager.h"
#import "UIView+Gradient.h"

#define kTintColor [UIColor colorWithRed:58/255.0 green:58/255.0 blue:60/255.0 alpha:1]
#define kBarColor  [UIColor whiteColor]

@interface PDFHighlightsVC (){
  NSDateFormatter *dateFormatter;
  NSDateFormatter *isoDateFormatter;
}
#pragma mark - @property
@property (weak, nonatomic) IBOutlet UITableView *tableView;
@property (weak, nonatomic) IBOutlet NSLayoutConstraint *constraintBottomMenuView;
@property (weak, nonatomic) IBOutlet UIButton *btnShare;
@property (weak, nonatomic) IBOutlet UIButton *btnCopy;
@property (weak, nonatomic) IBOutlet UIButton *btnDelete;
@property (weak, nonatomic) IBOutlet UIView *viewOverlay;
@property (nonatomic,strong) NSIndexPath *cardMenuIndex;
@property (weak, nonatomic) IBOutlet UILabel *lblHeaderTitle;
@property (weak, nonatomic) IBOutlet CustomUIView *viewPopUpContainer;
@property (weak, nonatomic) IBOutlet CustomUIView *viewHeader;
@property (weak, nonatomic) IBOutlet CustomUIView *viewBackGround;
@property (strong, nonatomic) IBOutlet UIView *mainBGContainer;
@property (weak, nonatomic) IBOutlet UIButton *btnBack;
@property (nonatomic, strong) ThemeManager *themeManager;

@end

@implementation PDFHighlightsVC

#pragma mark - ViewDidLoad
- (void)viewDidLoad {
  [super viewDidLoad];
  
  self.themeManager = [ThemeManager sharedManager];
  dateFormatter = [[NSDateFormatter alloc]init];
  dateFormatter.dateFormat = @"dd/MM/yyyy";
  isoDateFormatter = [[NSDateFormatter alloc]init];
  isoDateFormatter.dateFormat = @"yyyy-MM-dd'T'HH:mm:ss.sssZ";
  
  if(_highlights.count ==0){
    self.tableView.tableFooterView = _viewNoHighlights;
    self.tableView.scrollEnabled = false;
  }else{
//    NSSortDescriptor *dateSortHighlights = [NSSortDescriptor sortDescriptorWithKey:@"createdAt" ascending:NO];
//    _arrayUsedForTableView = [self.highlights sortedArrayUsingDescriptors:@[dateSortHighlights]];
////    [isoDateFormatter dateFromString:articleHighlight.createdAt]
//
//    self.highlights = _arrayUsedForTableView;
    self.tableView.tableFooterView = [[UIView alloc]init];
  }
  
  UITapGestureRecognizer *aTapGesture = [[UITapGestureRecognizer alloc]initWithTarget:self action:@selector(closeMenu)];
  [_viewOverlay setUserInteractionEnabled:YES];
  [_viewOverlay setHidden: YES];
  [_viewOverlay addGestureRecognizer:aTapGesture];
  [_lblHeaderTitle setText:NSLocalizedString(@"Highlighted Text", @"Title of highlight list Screen")];
  [_btnShare addTarget:self action:@selector(shareHighlightAction:) forControlEvents:UIControlEventTouchUpInside];
  [_btnCopy addTarget:self action:@selector(copyHighlightAction:) forControlEvents:UIControlEventTouchUpInside];
  [_btnDelete addTarget:self action:@selector(deleteHighlight:) forControlEvents:UIControlEventTouchUpInside];
  
  _constraintBottomMenuView.constant = -100;
  [self.view layoutIfNeeded];
  
  _viewPopUpContainer.clipsToBounds = YES;
  _viewPopUpContainer.layer.cornerRadius = 12;
  _viewPopUpContainer.layer.maskedCorners = (kCALayerMaxXMinYCorner | kCALayerMinXMinYCorner);
  
  CALayer *bottomBorder = [CALayer layer];
  bottomBorder.borderColor = [UIColor colorWithRed:217/255.0 green:223/255.0 blue:238/255.0 alpha:1].CGColor;
  bottomBorder.borderWidth = 1;
  bottomBorder.frame = CGRectMake(0, CGRectGetHeight(_viewHeader.frame)-1, CGRectGetWidth(_viewHeader.frame), 1);
  _viewHeader.clipsToBounds = YES;
  [_viewHeader.layer addSublayer:bottomBorder];
  [_btnBack setTintColor:self.themeManager.iconColor];
  [_btnCopy setTintColor:self.themeManager.primaryBtnColor];
  [_btnShare setTintColor:self.themeManager.primaryBtnColor];
  [_btnDelete setTintColor:self.themeManager.primaryBtnColor];
}

- (void)didReceiveMemoryWarning {
  [super didReceiveMemoryWarning];
  // Dispose of any resources that can be recreated.
}

-(void)viewDidLayoutSubviews{
  [super viewDidLayoutSubviews];
  [self.viewHeader addGradientFromTopColor:self.themeManager.headerGradientColor1 toBottomColor:self.themeManager.headerGradientColor2];
  [self.mainBGContainer addGradientFromTopColor:self.themeManager.headerGradientColor1 toBottomColor:self.themeManager.headerGradientColor2];
  _viewNoHighlights.frame = self.view.bounds;
  CGPoint aToastPos = CGPointMake(self.view.bounds.size.width/2.0, (self.view.bounds.size.height - (self.view.bounds.size.height)*0.1));
  [CSToastManager setDefaultPosition:[NSValue valueWithCGPoint:aToastPos]];
}

#pragma mark - Tableview Delegate & Datasource
-(NSInteger)tableView:(UITableView *)tableView numberOfRowsInSection:(NSInteger)section{
  return self.highlights.count;
}
-(UITableViewCell*)tableView:(UITableView *)tableView cellForRowAtIndexPath:(NSIndexPath *)indexPath{
  HighlightCell *aCell = [tableView dequeueReusableCellWithIdentifier:@"aCell"];
  UILabel *aLblTitle = (UILabel*)[aCell viewWithTag:10];
  
  MLArticleHighlight *articleHighlight = _highlights[indexPath.row];
  aLblTitle.text = articleHighlight.text;
  
  UILabel *aLblDate = [aCell viewWithTag:203];
  
  NSDate *aDate = [isoDateFormatter dateFromString:articleHighlight.createdAt];
  aLblDate.text = [aDate timeAgo];
  
  [aCell.btnMenu addTarget:self action:@selector(showOptionPopUP:) forControlEvents:UIControlEventTouchUpInside];
  
  return aCell;
}
-(CGFloat)tableView:(UITableView *)tableView heightForRowAtIndexPath:(NSIndexPath *)indexPath{
  return UITableViewAutomaticDimension;
}
-(void)tableView:(UITableView *)tableView didSelectRowAtIndexPath:(NSIndexPath *)indexPath{
  [tableView deselectRowAtIndexPath:indexPath animated:YES];
  [_delegate highlightSelected:_highlights[indexPath.row]];
  [self.navigationController popViewControllerAnimated:YES];
  
}

#pragma mark - UITapGesture Action
-(void)closeMenu {
  [self.view layoutIfNeeded];
  _constraintBottomMenuView.constant = -100;
  _viewOverlay.hidden = YES;
  _cardMenuIndex = NULL;
  [UIView animateWithDuration:0.45 animations:^{
    [self.view layoutIfNeeded];
  }];
}

#pragma mark - Actions
- (IBAction)btnOnPressBack:(id)sender {
  [self.navigationController popViewControllerAnimated:YES];
}

-(void)copyHighlightAction:(UIButton*)sender{
  MLArticleHighlight *aArticle = [self.highlights objectAtIndex:_cardMenuIndex.row];
  
  [[UIPasteboard generalPasteboard]setString:aArticle.text];
  //#Bug-100
  [self.navigationController.view makeToast:NSLocalizedString(@"Text copied to Clipboard", @"Text copied to Clipboard") duration:1.0 position:[CSToastManager defaultPosition]];
  
}
-(void)shareHighlightAction:(UIButton*)sender{
  MLArticleHighlight *aArticle = [self.highlights objectAtIndex:_cardMenuIndex.row];
  
  UIActivityViewController *aActivityVC = [[UIActivityViewController alloc]initWithActivityItems:@[aArticle.text] applicationActivities:nil];
  
  if(UI_USER_INTERFACE_IDIOM() == UIUserInterfaceIdiomPhone){
    [self presentViewController:aActivityVC animated:YES completion:nil];
  }else{
    //#Bug-92 : To Handle ActivityVC in iPad
    CGRect aRect =  [sender.superview convertRect:sender.frame toView:self.view];
    aActivityVC.popoverPresentationController.sourceView = self.view;
    aActivityVC.popoverPresentationController.sourceRect = aRect;
    [self presentViewController:aActivityVC animated:YES completion:nil];
  }
}
-(void)deleteHighlight:(UIButton*)articleHighlight{
  MLArticleHighlight *aArticle = [self.highlights objectAtIndex:_cardMenuIndex.row];
  [self.delegate highlightDeleted:aArticle];
  [self.tableView beginUpdates];
  [self.highlights removeObjectAtIndex:_cardMenuIndex.row];
  [self.tableView deleteRowsAtIndexPaths:@[_cardMenuIndex] withRowAnimation:UITableViewRowAnimationAutomatic];
  [self.tableView endUpdates];
  [self closeMenu];
  if(_highlights.count ==0){
    self.tableView.tableFooterView = _viewNoHighlights;
    self.tableView.scrollEnabled = false;
  }else{
    self.tableView.tableFooterView = [[UIView alloc]init];
  }
}
-(void)copyHighlight:(MLArticleHighlight*)articleHighlight{
  [self.delegate highlightCopied:articleHighlight];
}

-(void)showOptionPopUP:(UIButton*)sender {
  CGPoint buttonPosition = [sender convertPoint:CGPointZero toView:self.tableView];
  NSIndexPath *indexPath = [self.tableView indexPathForRowAtPoint:buttonPosition];
  
  _cardMenuIndex = indexPath;
  [self.view layoutIfNeeded];
  _constraintBottomMenuView.constant = 0;
  _viewOverlay.hidden = NO;
  [UIView animateWithDuration:0.45 animations:^{
    [self.view layoutIfNeeded];
  }];
}

@end
