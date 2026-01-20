//
//  PDFDocViewerVC.m
//  MLPDFViewer
//
//  Created by Mrugrajsinh Vansadia on 06/07/18.
//  Copyright © 2018 Eclat Engineering. All rights reserved.
//

#import "PDFDocViewerVC.h"
#import <PDFKit/PDFKit.h>
#import <Foundation/Foundation.h>
#import "PDFDocPopMenuVC.h"
#import "PDFHighlightsVC.h"
#import "MVCardView.h"
#import "OutlineView.h"
#import <AVFoundation/AVFoundation.h>
#import <MediaPlayer/MediaPlayer.h>
#import "NSArray+HOF.h"
#import "DialogBoxVC.h"
#import "RootNavController.h"
#import "CustomUIView.h"
#import "ThemeManager.h"
#import "UIView+Gradient.h"

#define SYSTEM_VERSION_EQUAL_TO(v)                  ([[[UIDevice currentDevice] systemVersion] compare:v options:NSNumericSearch] == NSOrderedSame)
#define SYSTEM_VERSION_GREATER_THAN(v)              ([[[UIDevice currentDevice] systemVersion] compare:v options:NSNumericSearch] == NSOrderedDescending)
#define SYSTEM_VERSION_GREATER_THAN_OR_EQUAL_TO(v)  ([[[UIDevice currentDevice] systemVersion] compare:v options:NSNumericSearch] != NSOrderedAscending)
#define SYSTEM_VERSION_LESS_THAN(v)                 ([[[UIDevice currentDevice] systemVersion] compare:v options:NSNumericSearch] == NSOrderedAscending)
#define SYSTEM_VERSION_LESS_THAN_OR_EQUAL_TO(v)     ([[[UIDevice currentDevice] systemVersion] compare:v options:NSNumericSearch] != NSOrderedDescending)


#define kTintColor [UIColor colorWithRed:58/255.0 green:58/255.0 blue:60/255.0 alpha:1]
#define kBarColor [UIColor whiteColor]

#define LinearGradientColorOne [UIColor colorWithRed:233/255.0 green:248/255.0 blue:235/255.0 alpha:1]
#define LinearGradientColorTwo [UIColor colorWithRed:217/255.0 green:58/231 blue:60/255 alpha:1]

@interface PDFDocViewerVC ()<PopoverDelegate,PDFViewDelegate,HighlightListDelegate,AVSpeechSynthesizerDelegate,UISearchBarDelegate,OutlineListDelegate,UIGestureRecognizerDelegate,ShareCallbackDelegate>{
  BOOL shouldShowStatusBar;
  BOOL isMenuOpened;
  NSDateFormatter *dateFormatter;
  AVSpeechUtterance *speechutt;
  CGFloat currentRate;
  NSRange currentCharRange;
  NSInteger currentUttPage;
  NSInteger currentSearchResult;
  NSTimer *searchTypingTimer;
  PDFAnnotation *selectedAnnotation;
  BOOL willAnnotationSelected;
  NSRange willSpeakRange;
  TagsCompletion tagHandler;
  TagsVC *tagVC;
  BOOL shouldLayoutSubviews;
}
@property (strong, nonatomic) NSMutableArray<MLArticleHighlight*> *allAnnotations;
@property (strong, nonatomic) NSMutableArray<PDFAnnotation*>      *allPDFAnnotations;
@property (strong, nonatomic) AVSpeechSynthesizer *synthesizer;
@property (strong, nonatomic) IBOutlet OutlineView *outlineContainer;
@property (strong,nonatomic) NSArray<PDFSelection*> *searchResults;
@property (weak, nonatomic) IBOutlet NSLayoutConstraint *heightOfBottomBar;
@property (weak, nonatomic) IBOutlet UIVisualEffectView *pageNumberContainer;
@property (weak, nonatomic) IBOutlet UILabel *lblPageNum;

@property (weak, nonatomic) IBOutlet NSLayoutConstraint *heightOfSpeeder;
@property (weak, nonatomic) IBOutlet UILabel *lblPageSliderNumber;
@property (weak, nonatomic) IBOutlet MVCardView *pageSlider;
@property (weak, nonatomic) IBOutlet UIImageView *knobView;
@property (assign, nonatomic) BOOL isSpeedBarVisible;
@property (weak, nonatomic) IBOutlet NSLayoutConstraint *heightOfPDFView;
@property (strong, nonatomic) PDFDocPopMenuVC *popupMenu;
@property (weak, nonatomic) IBOutlet PDFView *pdfView;
@property (weak, nonatomic) IBOutlet UIView *overlayView;
@property (weak, nonatomic) IBOutlet MVCardView *speedView;
@property (weak, nonatomic) IBOutlet UIView *knobLine;
@property (weak, nonatomic) IBOutlet UIView *bottomView;
@property (weak, nonatomic) IBOutlet NSLayoutConstraint *bottomOfBottomView;
@property (weak, nonatomic) IBOutlet NSLayoutConstraint *bottomOfPDfView;
@property (weak, nonatomic) IBOutlet CustomUIView *searchNavigatorView;
@property (weak, nonatomic) IBOutlet UIView *playbackView;
@property (weak, nonatomic) IBOutlet UIButton *btnPreviousResult;
@property (weak, nonatomic) IBOutlet UIButton *btnNextResult;
@property (weak, nonatomic) IBOutlet UIButton *btnPlayPause;
@property (weak, nonatomic) IBOutlet UILabel *lblSearchResults;

@property (weak, nonatomic) IBOutlet UIButton *btnTtsSpeed;
@property (weak, nonatomic) IBOutlet UIButton *btnClosePDF;
@property (weak, nonatomic) IBOutlet UIButton *btnContentMenu;
@property (weak, nonatomic) IBOutlet UIButton *btnMoreOption;
@property (weak, nonatomic) IBOutlet UIButton *btnShowHighlightView;
@property (weak, nonatomic) IBOutlet UIButton *btnOpenSearch;
@property (weak, nonatomic) IBOutlet UILabel *lblPDFTitle;
@property (weak, nonatomic) IBOutlet CustomUIView *viewHeader;
@property (weak, nonatomic) IBOutlet UIButton *btnHighlightTxt;
@property (weak, nonatomic) IBOutlet NSLayoutConstraint *ConstraintknobLineWidth;
@property (weak, nonatomic) IBOutlet NSLayoutConstraint *constraintBottomHighlightPopUp;
@property (weak, nonatomic) IBOutlet UIView *viewSearchBarContainer;
@property (weak, nonatomic) IBOutlet UISearchBar *searchBar;
@property (weak, nonatomic) IBOutlet UILabel *lblSpeedTxt;
@property (weak, nonatomic) IBOutlet UIButton *BtnSearchBarCancel;
@property (weak, nonatomic) IBOutlet UIButton *btnCloseTTS;
@property (strong, nonatomic) IBOutlet UIView *mainContainer;
@property (nonatomic, assign) BOOL isTtsStopped;
@property (nonatomic, assign) BOOL isTtsViewOpened;
@property (nonatomic, assign) BOOL isTtsBackBtnPressedForFirstTime;

@property (nonatomic) CGFloat initialWidth;
@property (nonatomic) CGFloat minWidth;
@property (nonatomic) CGFloat maxWidth;
@property (nonatomic) CGFloat minRate;
@property (nonatomic) CGFloat maxRate;
//@property (nonatomic, copy) NSString *fullSpeechText;

@property (nonatomic, assign) BOOL isOverlayTapped;
@property (nonatomic, assign) BOOL isFromHilightVC;
@property (weak, nonatomic) IBOutlet CustomUIView *viewSafeArea;
@property (nonatomic, strong) UITapGestureRecognizer *aSingleTapGesture;
@property (nonatomic, strong) NSMutableArray *speedArray;
@property (nonatomic, strong) ThemeManager *themeManager;
@property (weak, nonatomic) IBOutlet UIButton *btnPrevious;
@property (weak, nonatomic) IBOutlet UIButton *btnNext;

@end

@implementation PDFDocViewerVC
@synthesize synthesizer;

+(UINavigationController*)pdfDocViewerWithPDFURL:(NSURL*)url delegate:(id<PDFDocViewerDelegate>)delegate{
  UIStoryboard *aStoryboard = [UIStoryboard storyboardWithName:@"PDFViewerStoryboard" bundle:nil];
  PDFDocViewerVC *aDocViewer = [aStoryboard instantiateViewControllerWithIdentifier:@"PDFDocViewerVC"];
  aDocViewer.pdfURL = url;
  aDocViewer.delegate = delegate;
  
  aDocViewer.navigationController.navigationBarHidden = true;
  
  
  //    [[UINavigationBar appearance] setBarTintColor:kBarColor];
  //
  //    // iOS 15 native navbar color issue fix
  //    if(@available(iOS 15, *)){
  //      UINavigationBarAppearance *appearance = [[UINavigationBarAppearance alloc] init];
  //      appearance.backgroundColor = kBarColor;
  //      [UINavigationBar appearance].standardAppearance = appearance;
  //      [UINavigationBar appearance].scrollEdgeAppearance = appearance;
  //     }
  
  
  RootNavController *aNav = [[RootNavController alloc] initWithRootViewController:aDocViewer];;
  //    [aNav.navigationBar setTranslucent:NO];
  //    aNav.navigationBar.barTintColor = kBarColor;
  aNav.navigationBarHidden = true;
  
  return aNav;
}

- (void)viewDidLoad {
  [super viewDidLoad];
  self.themeManager = [ThemeManager sharedManager];
  self.knobLine.backgroundColor = self.themeManager.primaryBtnColor;
  UITapGestureRecognizer *aTapGesture = [[UITapGestureRecognizer alloc]initWithTarget:self action:@selector(closeMenu)];
  self.overlayView.userInteractionEnabled = YES;
  [self.overlayView addGestureRecognizer:aTapGesture];
  self.overlayView.hidden = YES;
  
  self.pdfView.autoScales = YES;
  self.pdfView.displayBox =  kPDFDisplayBoxBleedBox;
  [self setEnableHighlightMenu:YES];
  
  dateFormatter = [[NSDateFormatter alloc] init];
  dateFormatter.dateStyle =  NSISO8601DateFormatWithFullDate;
  
  NSLog(@"%@",[dateFormatter stringFromDate:[NSDate date]]);
  
  [self loadPDFFileFromURL:_pdfURL];
  
  [self.pdfView.documentView becomeFirstResponder];
  
  
  [[NSNotificationCenter defaultCenter]addObserver:self selector:@selector(annotationTapped:) name:PDFViewAnnotationHitNotification object:nil];
  
  [[NSNotificationCenter defaultCenter] addObserver:self selector:@selector(didHideEditMenu) name:UIMenuControllerDidHideMenuNotification object:nil];
  
  [[NSNotificationCenter defaultCenter]addObserver:self selector:@selector(pageChanged:) name:PDFViewPageChangedNotification object:nil];
  
  [[NSNotificationCenter defaultCenter] addObserver:self
                                           selector:@selector(pdfViewSelectionChanged:)
                                               name:PDFViewSelectionChangedNotification
                                             object:nil];
  _allAnnotations = [NSMutableArray array];
  [self.delegate pdfDocViewerNeedsHighlights:self];
  [self.delegate pdfDocViewerNeedsTags:self];
  
  
  self.heightOfSpeeder.constant = 0;
  self.bottomOfBottomView.constant = -152;
  self.speedView.alpha = 0.0;
  self.pageNumberContainer.userInteractionEnabled = NO;
  self.pageNumberContainer.alpha = 0.0;
  self.pageNumberContainer.transform = CGAffineTransformScale(self.pageNumberContainer.transform, 0.5, 0.5);
  
  
  currentRate = AVSpeechUtteranceDefaultSpeechRate;
  
//  UIPanGestureRecognizer *aPanGesture = [[UIPanGestureRecognizer alloc] initWithTarget:self action:@selector(panSpeedRateKnobHandler:)];
//  self.speedView.userInteractionEnabled = YES;
//  [self.speedView addGestureRecognizer:aPanGesture];

  self.speedView.userInteractionEnabled = YES;
  UISwipeGestureRecognizer *aSwipGestureRight = [[UISwipeGestureRecognizer alloc] initWithTarget:self action:@selector(swipRightSpeedRateKnobHandler:)];
  aSwipGestureRight.direction = UISwipeGestureRecognizerDirectionRight;
  [self.speedView addGestureRecognizer:aSwipGestureRight];
  
  UISwipeGestureRecognizer *aSwipGestureLeft = [[UISwipeGestureRecognizer alloc] initWithTarget:self action:@selector(swipLeftSpeedRateKnobHandler:)];
  aSwipGestureLeft.direction = UISwipeGestureRecognizerDirectionLeft;
  [self.speedView addGestureRecognizer:aSwipGestureLeft];
  
  
  UITapGestureRecognizer *aDoubleTapGesture = [[UITapGestureRecognizer alloc]initWithTarget:self action:@selector(tapToZoomHandler:)];
  aDoubleTapGesture.numberOfTapsRequired = 2;
  [self.pdfView addGestureRecognizer:aDoubleTapGesture];
  
  
  UIPanGestureRecognizer *aPanSliderGesture = [[UIPanGestureRecognizer alloc] initWithTarget:self action:@selector(panSliderHandler:)];
  self.pageSlider.userInteractionEnabled = YES;
  [self.pageSlider addGestureRecognizer:aPanSliderGesture];
  
  [_constraintBottomHighlightPopUp addObserver:self forKeyPath:@"constant" options:NSKeyValueObservingOptionNew context:NULL];
  AVAudioSession *audioSession = [AVAudioSession sharedInstance];
  [audioSession setActive:YES error:nil];
  [[NSNotificationCenter defaultCenter] addObserver:self selector:@selector(handleAudioSessionInterruption:) name:AVAudioSessionInterruptionNotification object:nil];
  
  _pageNumberContainer.layer.cornerRadius = 6.0;
  _pageNumberContainer.layer.masksToBounds = YES;
  [self setupBarButtons];
  
  
  self.navigationController.interactivePopGestureRecognizer.enabled = YES;
  self.navigationController.interactivePopGestureRecognizer.delegate = self;
  [self setNeedsStatusBarAppearanceUpdate];
  // Do any additional setup after loading the view.
  
  UIImage *img = [UIImage imageNamed:@"icon_pause_circle"];
  [_btnPlayPause setImage:img forState:UIControlStateNormal];
  
  // Set the minimum and maximum speed view width constraints.
  self.minWidth = 0;
  self.maxWidth = 342.0;
  // Set the minimum and maximum speech rates.
  self.minRate = 0.4;
  self.maxRate = 0.6;
  self.ConstraintknobLineWidth.constant = _maxWidth/2;
  [self.view layoutIfNeeded];
  [_knobLine.layer setCornerRadius:4];
  [_btnTtsSpeed setTitle:@"0.75x" forState:UIControlStateNormal];
  [_lblSpeedTxt setText:@"0.75x"];
  
  NSNotificationCenter *notificationCenter = [NSNotificationCenter defaultCenter];
  
  // Add observers for background and foreground events
  [notificationCenter addObserver:self selector:@selector(appMovedToBackground) name:UIApplicationDidEnterBackgroundNotification object:nil];
  [notificationCenter addObserver:self selector:@selector(appMovedToForeground) name:UIApplicationWillEnterForegroundNotification object:nil];
  
  UIImage *customImage = [UIImage imageNamed:@"close_round_circle"];
  [_searchBar setImage:customImage forSearchBarIcon:UISearchBarIconClear state:UIControlStateNormal];
  
  if (@available(iOS 13.0, *)) {
    [_searchBar.searchTextField setFont:[UIFont fontWithName:@"Mulish-Medium" size:12]];
    [_searchBar.searchTextField setTextColor:[UIColor colorWithRed:44/255.0 green:54/255.0 blue:56/255.0 alpha:1]];
    //    [_searchBar.searchTextField setBackgroundColor:UIColor.whiteColor];
    //    [_searchBar.searchTextField setClearButtonMode:UITextFieldViewModeNever];
    //    _searchBar.sear
    [_searchBar.searchTextField setLeftView:UITextFieldViewModeNever];
    [UISearchBar appearance].searchTextPositionAdjustment = UIOffsetMake(24, 0);
    
  }
  
  _bottomView.clipsToBounds = YES;
  _bottomView.layer.cornerRadius = 12;
  _bottomView.layer.maskedCorners = (kCALayerMaxXMinYCorner | kCALayerMinXMinYCorner);
  
  _isTtsStopped = true;
  _isTtsBackBtnPressedForFirstTime = true;
  
  _speedArray = [NSMutableArray arrayWithArray:@[
          @{@"val": @"0x", @"constrainWidth": @0},
          @{@"val": @"0.25x", @"constrainWidth": @57},
          @{@"val": @"0.50x", @"constrainWidth": @114},
          @{@"val": @"0.75x", @"constrainWidth": @171},
          @{@"val": @"1x", @"constrainWidth": @228},
          @{@"val": @"1.25x", @"constrainWidth": @285},
          @{@"val": @"1.5x", @"constrainWidth": @342}
      ]];
  CALayer *bottomBorder = [CALayer layer];
  bottomBorder.borderColor = [UIColor colorWithRed:217/255.0 green:223/255.0 blue:238/255.0 alpha:1].CGColor;
  bottomBorder.borderWidth = 1;
  bottomBorder.frame = CGRectMake(0, CGRectGetHeight(_viewHeader.frame)-1, CGRectGetWidth(_viewHeader.frame), 1);
  _viewHeader.clipsToBounds = YES;
  [_viewHeader.layer addSublayer:bottomBorder];
  [_btnNext setTintColor:self.themeManager.primaryBtnColor];
  [_btnPrevious setTintColor:self.themeManager.primaryBtnColor];
  [_btnClosePDF setTintColor:self.themeManager.iconColor];
  [_btnCloseTTS setTintColor:self.themeManager.primaryBtnColor];
  [_btnTtsSpeed setTintColor:self.themeManager.primaryBtnColor];
  [_btnPlayPause setTintColor:self.themeManager.primaryBtnColor];
  [_btnMoreOption setTintColor:self.themeManager.iconColor];
  [_btnNextResult setTintColor:self.themeManager.primaryBtnColor];
  [_btnOpenSearch setTintColor:self.themeManager.iconColor];
  [_btnContentMenu setTintColor:self.themeManager.primaryBtnColor];
  [_btnHighlightTxt setTintColor:self.themeManager.primaryBtnColor];
  [_btnPreviousResult setTintColor:self.themeManager.primaryBtnColor];
  [_btnShowHighlightView setTintColor:self.themeManager.iconColor];
  [_BtnSearchBarCancel setTintColor:self.themeManager.primaryBtnColor];
    
}

- (void)buildMenuWithBuilder:(id<UIMenuBuilder>)builder{
    if (@available(iOS 16.0, *)) {
        [builder removeMenuForIdentifier:UIMenuLookup];
        [builder removeMenuForIdentifier:UIMenuReplace];
        [builder removeMenuForIdentifier:UIMenuShare];
        [builder removeMenuForIdentifier:UIMenuFormat];
        // Add new .textStyle action
        UIAction *copy = [UIAction actionWithTitle:@"Copy" image:nil identifier:nil handler:^(UIAction *action){
            NSLog(@"action callback");
          [self customCopy:action];

        }];
      
        UIAction *define = [UIAction actionWithTitle:@"Define" image:nil identifier:nil handler:^(UIAction *action){
            NSLog(@"action callback");
          [self defineTheTerm:action];

        }];
      
        [builder replaceChildrenOfMenuForIdentifier:UIMenuStandardEdit fromChildrenBlock:^NSArray<UIMenuElement *> * _Nonnull(NSArray<UIMenuElement *> * _Nonnull existingChildren) {
            NSMutableArray *children = [NSMutableArray arrayWithArray:existingChildren];
            [children addObject:copy];
            [children addObject:define];
            return children;
        }];
    }
    [super buildMenuWithBuilder:builder];
}

- (BOOL)gestureRecognizer:(UIGestureRecognizer *)gestureRecognizer shouldRecognizeSimultaneouslyWithGestureRecognizer:(UIGestureRecognizer *)otherGestureRecognizer {
    return YES;
}

- (void)handleAudioSessionInterruption:(NSNotification *)notification {
  AVAudioSessionInterruptionType interruptionType = [notification.userInfo[AVAudioSessionInterruptionTypeKey] unsignedIntegerValue];
  if (interruptionType == AVAudioSessionInterruptionTypeBegan) {
    [self stopTTS];
  }
}

- (void)appMovedToBackground {
  //  [_btnPlayPause sendActionsForControlEvents:UIControlEventTouchUpInside];
}

- (void)appMovedToForeground {
  
}

- (void)dealloc {
  // Remove observer when the object is deallocated
  [[NSNotificationCenter defaultCenter] removeObserver:self];
  [self.constraintBottomHighlightPopUp removeObserver:self forKeyPath:@"constant"];
}

-(void)viewWillAppear:(BOOL)animated{
  [super viewWillAppear:animated];
}

- (void)pdfViewSelectionChanged:(NSNotification *)notification {
  if(_viewSearchBarContainer.isHidden == false || _isOverlayTapped == true || _isFromHilightVC == true ) {
    _isOverlayTapped = false;
    _isFromHilightVC = false;
    return;
  }
  PDFView *pdfView = notification.object;
  PDFSelection *currentSelection = [_pdfView currentSelection];
  if (currentSelection) {
    NSString *selectedText = [currentSelection string];
    if ([selectedText length] > 0) {
      [self.view layoutIfNeeded];
      _constraintBottomHighlightPopUp.constant = 0;
      [UIView animateWithDuration:0.55 animations:^{
        [self.view layoutIfNeeded];
      }];
    }
  }
  if(_isTtsStopped == false) {
    [self hideBottomView];
  }
}


-(void)setExistingTags:(NSMutableArray *)existingTags{
  _existingTags = nil;
  _existingTags = [NSMutableArray array];
  [existingTags enumerateObjectsUsingBlock:^(id  _Nonnull obj, NSUInteger idx, BOOL * _Nonnull stop) {
    MLTagModel *aTag = [[MLTagModel alloc] init];
    aTag.name = obj;
    aTag.isExisting = YES;
    [_existingTags addObject:aTag];
  }];
  
  if(tagVC){
    [tagVC setExistingTags:_existingTags reload:YES];
  }
}
-(void)reloadWithHighlights:(NSArray*)arrHighlights{
  
  if(!_allAnnotations)
    _allAnnotations = [NSMutableArray array];
  
  NSMutableArray *aTempHighlights = [NSMutableArray array];
  if(arrHighlights){
    for (NSDictionary *highlight in arrHighlights) {
      MLArticleHighlight *apdf = [[MLArticleHighlight alloc]initWithDictionary:highlight];
      apdf.text = apdf.text ? apdf.text : highlight[@"text"];
      [aTempHighlights addObject:apdf];
    }
  }
  
  [aTempHighlights enumerateObjectsUsingBlock:^(MLArticleHighlight *apdf, NSUInteger idx, BOOL * _Nonnull stop) {
    NSUInteger aIndex = [_allAnnotations indexOfObjectPassingTest:^BOOL(MLArticleHighlight * _Nonnull obj, NSUInteger idx, BOOL * _Nonnull stop) {
      return obj.rangyid == apdf.rangyid;// && [obj.text isEqualToString:apdf.text];
    }];
    if(aIndex == NSNotFound){
      [self addAnnotationFromPDFHightlight:apdf];
      [_allAnnotations addObject:apdf];
    }else{
      [_allAnnotations replaceObjectAtIndex:aIndex withObject:apdf];
    }
    
  }];
  NSLog(@"PDF Highlight Rendering completed");
}

- (BOOL)gestureRecognizer:(UIGestureRecognizer *)gestureRecognizer shouldBeRequiredToFailByGestureRecognizer:(UIGestureRecognizer *)otherGestureRecognizer
{
  return YES;
}

- (void)didReceiveMemoryWarning {
  [super didReceiveMemoryWarning];
  // Dispose of any resources that can be recreated.
}
-(void)viewWillTransitionToSize:(CGSize)size withTransitionCoordinator:(id<UIViewControllerTransitionCoordinator>)coordinator{
  NSLog(@"size");
  shouldLayoutSubviews = YES;
  if(size.width > size.height) {
    [_viewSafeArea setHidden:YES];
  } else {
    [_viewSafeArea setHidden:NO];
  }
  
}
-(void)viewDidLayoutSubviews{
  [super viewDidLayoutSubviews];
  
  [self.viewHeader addGradientFromTopColor:self.themeManager.headerGradientColor1 toBottomColor:self.themeManager.headerGradientColor2];
  if(shouldLayoutSubviews){
    self.pdfView.autoScales = true;
    shouldLayoutSubviews = false;
  }
  [self updatePageSlider:NO];
  if(self.outlineContainer){
    self.outlineContainer.frame = CGRectMake(0, 0, [[UIApplication sharedApplication] keyWindow].frame.size.width, [[UIApplication sharedApplication] keyWindow].frame.size.height);
  }
}

#pragma mark - Misc Methods

-(void)setupBarButtons{
  self.navigationItem.titleView = nil;
  if(self.hideOptions){
    UIImage *img = [UIImage imageNamed:@"icon_listen"];
    [_btnMoreOption setImage:img forState:UIControlStateNormal];
    [_btnMoreOption addTarget:self action:@selector(listenMenu) forControlEvents:UIControlEventTouchUpInside];
  }else{
    UIImage *img = [UIImage imageNamed:@"icon_more_menu"];
    [_btnMoreOption setImage:img forState:UIControlStateNormal];
    [_btnMoreOption addTarget:self action:@selector(openMenu) forControlEvents:UIControlEventTouchUpInside];
  }
  [_btnOpenSearch addTarget:self action:@selector(enableSearch) forControlEvents:UIControlEventTouchUpInside];
  [_btnContentMenu addTarget:self action:@selector(showOutLines) forControlEvents:UIControlEventTouchUpInside];
  
  if(![_pdfView.document outlineRoot]){
    _btnContentMenu.enabled = false;
  }
  [_btnClosePDF addTarget:self action:@selector(dismissMe) forControlEvents:UIControlEventTouchUpInside];
  [_btnShowHighlightView addTarget:self action:@selector(openHighlightView) forControlEvents:UIControlEventTouchUpInside];
  [_lblPDFTitle setText:self.title];
}
-(void)listenMenu{
  _isTtsBackBtnPressedForFirstTime = true;
  [self showBottomView:NO];
  [self startTTS];
}
-(void)loadPDFFileFromURL:(NSURL*)url{
  PDFDocument *aDocument = [[PDFDocument alloc]initWithURL:url];
  self.pdfView.document =  aDocument;
  self.pdfView.maxScaleFactor = 4.0;
  self.pdfView.minScaleFactor = self.pdfView.scaleFactorForSizeToFit;
  [self updatePageSlider:NO];
  self.pdfView.autoScales = true;
}

-(void)dismissMe{
  [self stopTTS];
  [self.delegate pdfDocViwerWillDismissed:self];
  [self dismissViewControllerAnimated:YES completion:nil];
}

-(void)openHighlightView{
  PDFHighlightsVC *highlightsVC = [self.storyboard instantiateViewControllerWithIdentifier:@"PDFHighlightsVC"];
  highlightsVC.highlights = self.allAnnotations;
  highlightsVC.delegate = self;
  [self.navigationController pushViewController:highlightsVC animated:YES];
}

#pragma mark - Outlines
-(void)showOutLines{
  shouldShowStatusBar = NO;
  
  self.outlineContainer.delegate = self;
  self.outlineContainer.outline = [_pdfView.document outlineRoot];
  self.outlineContainer.frame = CGRectMake(0, 0, [[UIApplication sharedApplication] keyWindow].frame.size.width, [[UIApplication sharedApplication] keyWindow].frame.size.height);
  [self.outlineContainer reload];
  
  [[[UIApplication sharedApplication] keyWindow] addSubview:self.outlineContainer];
  
  [UIView animateWithDuration:0.2 animations:^{
    self.navigationController.view.transform = CGAffineTransformScale(self.navigationController.view.transform, 0.95, 0.95);
  }];
  
}
-(void)outlineViewDidDismissed{
  [UIView animateWithDuration:0.2 animations:^{
    self.navigationController.view.transform = CGAffineTransformScale(CGAffineTransformIdentity, 1.0, 1.0);
  }completion:^(BOOL finished) {
    [self.outlineContainer removeFromSuperview];
  }];
}
-(void)outlineDidSelected:(PDFOutline *)outline{
  [_pdfView goToDestination:outline.destination];
}


#pragma mark - Actions
- (IBAction)onPressSearchBarCancel:(id)sender {
  self.searchResults = nil;
  self.pdfView.currentSelection = nil;
  [self hideBottomView];
  [self setupBarButtons];
  [_viewSearchBarContainer setHidden:YES];
  [_btnMoreOption setHidden:NO];
  [_btnOpenSearch setHidden:NO];
  [_btnClosePDF setHidden:NO];
  [_btnContentMenu setHidden:NO];
  [_btnShowHighlightView setHidden:NO];
  [self.view endEditing:YES];
}

- (IBAction)btnSpeedAction:(id)sender {
  [self toggleSpeedView:!self.isSpeedBarVisible];
}

-(void)openMenu{
  if(isMenuOpened){
    return;
  }
  isMenuOpened = YES;
  self.overlayView.alpha = 0.0;
  self.overlayView.hidden = false;
  
  
  self.popupMenu = [self.storyboard instantiateViewControllerWithIdentifier:@"PDFDocPopMenuVC"];
  self.popupMenu.delegate = self;
  [self addChildViewController:self.popupMenu];
  [self.view addSubview:self.popupMenu.view];
  
  UIView *subView = self.popupMenu.view;
  UIView *parent = self.view;
  subView.translatesAutoresizingMaskIntoConstraints = NO;
  
  
  
  [[subView.centerXAnchor constraintEqualToAnchor:parent.centerXAnchor] setActive:YES];
  
  NSLayoutConstraint *aWidth = [subView.widthAnchor constraintEqualToConstant:480];
  aWidth.priority = UILayoutPriorityRequired;
  [aWidth setActive:YES];
  
  NSLayoutConstraint *aLeading = [subView.leadingAnchor constraintGreaterThanOrEqualToAnchor:parent.leadingAnchor];
  aLeading.constant = 0.0;
  [aLeading setActive:YES];
  
  NSLayoutConstraint *aTrailing = [subView.trailingAnchor constraintGreaterThanOrEqualToAnchor:parent.trailingAnchor];
  aTrailing.constant = 0.0;
  [aTrailing setActive:YES];
  
  CGFloat bottomPadding = 0;
  if (@available(iOS 11.0, *)) {
    UIWindow *window = UIApplication.sharedApplication.keyWindow;
    bottomPadding = window.safeAreaInsets.bottom;
  }
  
  [[subView.bottomAnchor constraintGreaterThanOrEqualToAnchor:parent.bottomAnchor] setActive:YES];
  [[subView.heightAnchor constraintEqualToConstant:330.0 + bottomPadding] setActive:YES];
  
  self.popupMenu.view.transform = CGAffineTransformTranslate(CGAffineTransformIdentity, 0, self.popupMenu.view.frame.size.height);
  [UIView animateWithDuration:0.3 animations:^{
    self.popupMenu.view.transform = CGAffineTransformIdentity;
    self.overlayView.alpha = 1.0;
  }];
}

-(void)traitCollectionDidChange:(UITraitCollection *)previousTraitCollection{
  [super traitCollectionDidChange:previousTraitCollection];
  if(self.traitCollection.horizontalSizeClass == UIUserInterfaceSizeClassCompact){
    
  }
}

-(void)closeMenu{
  [UIView animateWithDuration:0.2 animations:^{
    self.overlayView.alpha = 0.0;
    self.popupMenu.view.transform = CGAffineTransformTranslate(CGAffineTransformIdentity, 0, self.popupMenu.view.frame.size.height);
    self.popupMenu.view.alpha = 0.0;
    self.isOverlayTapped = true;
  }completion:^(BOOL finished) {
    self.overlayView.hidden = YES;
    self->isMenuOpened = NO;
    [self.popupMenu.view removeFromSuperview];
    [self.popupMenu removeFromParentViewController];
    self.popupMenu = nil;
  }];
  [self.view layoutIfNeeded];
  _constraintBottomHighlightPopUp.constant = 300;
  [UIView animateWithDuration:0.55 animations:^{
    [self.view layoutIfNeeded];
  }];
  [self.pdfView clearSelection];
  [self.pdfView removeGestureRecognizer:self.aSingleTapGesture];
  self.aSingleTapGesture = nil;
}


-(void)didHideEditMenu{
  if(selectedAnnotation){
    selectedAnnotation.color = [UIColor yellowColor];
  }
  selectedAnnotation = nil;
  [self setEnableHighlightMenu:YES];
}

-(void)copyHighlight:(id)sender{
  if(selectedAnnotation){
    NSString *text = [self getStringFromAnnotation:selectedAnnotation];
    [[UIPasteboard generalPasteboard]setString:text];
  }
}
- (BOOL)canBecomeFirstResponder {
  return YES;
}

-(void)tapToZoomHandler:(UITapGestureRecognizer*)sender{
  CGPoint aPointOfInteraction = [sender locationInView:self.pdfView];
  PDFPage *aPage = [_pdfView pageForPoint:aPointOfInteraction nearest:YES];
  CGPoint aPagePoint = [_pdfView convertPoint:aPointOfInteraction toPage:aPage];
  
  [UIView animateWithDuration:0.4 delay:0.0 usingSpringWithDamping:0.7 initialSpringVelocity:1.0 options:1 animations:^{
    if(self.pdfView.scaleFactor <= self.pdfView.scaleFactorForSizeToFit){
      self.pdfView.scaleFactor = 2.0;
      [self.pdfView goToRect:CGRectMake(aPagePoint.x-50, aPagePoint.y-50, 100, 100) onPage:aPage];
    }else{
      self.pdfView.scaleFactor = self.pdfView.scaleFactorForSizeToFit;
    }
    
  } completion:nil];
}

- (IBAction)onPressHighlightBtn:(id)sender {
  [self highlightMe];
  [self closeMenu];
  if(_isTtsStopped == false) {
    [self showBottomView:NO];
  }
}

#pragma mark - Annotation Handling

-(void)annotationTapped:(NSNotification*)notification{
  PDFAnnotation *annotation = (PDFAnnotation*)notification.userInfo[@"PDFAnnotationHit"];
  NSUInteger pageNumber = [self.pdfView.document indexForPage:annotation.page];
  NSLog(@"Page: %lu", (unsigned long)pageNumber);
  
  if(selectedAnnotation){
    selectedAnnotation.color = [UIColor yellowColor];
  }
  selectedAnnotation  =  annotation;
  [self showOptionsAtAnnotation:selectedAnnotation];
}

-(void)highlightMe{
  NSLog(@"SOMETHING NEEDS TO HIGHTLIGHT");
  PDFSelection *aSelection = [_pdfView currentSelection];
  NSArray *highlightedSelection = [aSelection selectionsByLine];
  
  if(!aSelection || !highlightedSelection){
    return;
  }
  int totalPage = 0;
  for (PDFPage *aPageOfSelection in aSelection.pages) {
    totalPage++;
    NSInteger aPageIndex = [_pdfView.document indexForPage:aPageOfSelection];
    
    MLHighlight *aHighlight = [[MLHighlight alloc]init];
    
    NSMutableArray *aMutArrPoints = [NSMutableArray array];
    NSMutableArray *aTempSelection = [NSMutableArray array];
    for (PDFSelection *aSelectionPart in highlightedSelection) {
      PDFPage *aPage = [aSelectionPart.pages firstObject];
      NSInteger aSubPageIndex = [_pdfView.document indexForPage:aPage];
      if(aSubPageIndex == aPageIndex){
        [aTempSelection addObject:aSelectionPart];
      }
    }
    
    PDFSelection *aTempBoundedSelection = [[PDFSelection alloc] initWithDocument:_pdfView.document];
    [aTempBoundedSelection addSelections:aTempSelection];
    
    CGRect selectionBounds = [aTempBoundedSelection boundsForPage:aPageOfSelection];
    aHighlight.bounds = [[MLBounds alloc]initWithCGRect:selectionBounds];
    
    NSMutableString *fullSelectedText = [NSMutableString string];
    for (PDFSelection *aSelectionPart in aTempSelection) {
      PDFPage *aPage = [aSelectionPart.pages firstObject];
      NSInteger aSubPageIndex = [_pdfView.document indexForPage:aPage];
      CGRect bound = [aSelectionPart boundsForPage:[aSelectionPart.pages firstObject]];
      MLPoints *pntTopLeft = [[MLPoints alloc]init];
      pntTopLeft.x = bound.origin.x - selectionBounds.origin.x;
      pntTopLeft.y = bound.origin.y - selectionBounds.origin.y;
      pntTopLeft.pageNum = aSubPageIndex;
      
      MLPoints *pntTopRight = [[MLPoints alloc]init];
      pntTopRight.x = bound.origin.x+bound.size.width - selectionBounds.origin.x;
      pntTopRight.y = bound.origin.y - selectionBounds.origin.y;
      pntTopRight.pageNum = aSubPageIndex;
      
      MLPoints *pntBottomLeft = [[MLPoints alloc]init];
      pntBottomLeft.x = bound.origin.x - selectionBounds.origin.x;
      pntBottomLeft.y = bound.origin.y+bound.size.height - selectionBounds.origin.y;
      pntBottomLeft.pageNum = aSubPageIndex;
      
      MLPoints *pntBottomRight = [[MLPoints alloc]init];
      pntBottomRight.x = bound.origin.x+bound.size.width - selectionBounds.origin.x;
      pntBottomRight.y = bound.origin.y+bound.size.height - selectionBounds.origin.y;
      pntBottomRight.pageNum = aSubPageIndex;
      
      [aMutArrPoints addObjectsFromArray:@[pntTopLeft,pntTopRight,pntBottomLeft,pntBottomRight]];
      
      NSString *selectedText = [aSelectionPart string];
      [fullSelectedText appendString:selectedText];
    }
    
    aHighlight.points = aMutArrPoints;
    aHighlight.pageNumber = aPageIndex;
    
    MLArticleHighlight *articleHighlight = [[MLArticleHighlight alloc]init];
    articleHighlight.text = fullSelectedText;
    BOOL isDuplicate = NO;
    // Check for duplicates within the _allAnnotations array
    for (MLArticleHighlight *existingHighlight in _allAnnotations) {
        if ([existingHighlight.text isEqualToString:articleHighlight.text]) {
            // The "text" already exists in the _allAnnotations array, so it's a duplicate
            isDuplicate = YES;
            break;
        }
    }
    
    if(!isDuplicate && [NSJSONSerialization isValidJSONObject:aHighlight.dictionaryRepresentation]){
      articleHighlight.root = [[NSString alloc] initWithData:[NSJSONSerialization
                                                              dataWithJSONObject:aHighlight.dictionaryRepresentation
                                                              options:NSJSONWritingPrettyPrinted error:nil]
                                                    encoding:NSUTF8StringEncoding];
      
      if (totalPage > 1) {
          // Add a 5-second difference to the current date
          NSDate *newDate = [[NSDate date] dateByAddingTimeInterval:5.0];
          articleHighlight.createdAt = [dateFormatter stringFromDate:newDate];
          articleHighlight.rangyid = (NSInteger)[newDate timeIntervalSince1970];
      } else {
          articleHighlight.createdAt = [dateFormatter stringFromDate:[NSDate date]];
          articleHighlight.rangyid = (NSInteger)[[NSDate date] timeIntervalSince1970];
      }
      
//      articleHighlight.createdAt = [dateFormatter stringFromDate:[NSDate date]];
//      articleHighlight.rangyid = (NSInteger)[[NSDate date] timeIntervalSince1970];
      [self addAnnotationFromPDFHightlight:articleHighlight];
      [_allAnnotations addObject:articleHighlight];
      if(_delegate){
        [_delegate pdfDocViwer:self didAddedHighlight:articleHighlight];
      }
    }
  }
}

-(void)deleteSelectedAnnotation{
  dispatch_async(dispatch_get_global_queue(DISPATCH_QUEUE_PRIORITY_DEFAULT, 0), ^{
    NSUInteger aIndex = [_allAnnotations indexOfObjectPassingTest:^BOOL(MLArticleHighlight * _Nonnull obj, NSUInteger idx, BOOL * _Nonnull stop) {
      return [obj isSameAs:selectedAnnotation];
    }];
    
    if(aIndex != NSNotFound){
      NSLog(@"Deleted Successfully");
      if(_delegate){
        MLArticleHighlight *aHighlight = _allAnnotations[aIndex];
        [_allAnnotations removeObjectAtIndex:aIndex];
        [_delegate pdfDocViwer:self didDeletedHighlight:aHighlight];
      }
    }
    dispatch_sync(dispatch_get_main_queue(), ^{
      [_allPDFAnnotations removeObject:selectedAnnotation];
      [selectedAnnotation.page removeAnnotation:selectedAnnotation];
      [_pdfView clearSelection];
      selectedAnnotation = nil;
    });
  });
}
-(void)addAnnotationFromPDFHightlight:(MLArticleHighlight*)articleHightlight {
  MLHighlight *highlightObj = [articleHightlight highlightObject];
  NSMutableArray *aMutArrPoints = [NSMutableArray array];
  for (MLPoints *aPoint in highlightObj.points) {
    [aMutArrPoints addObject:[NSValue valueWithCGPoint:[aPoint point]]];
  }
  
  CGRect bound = [highlightObj.bounds bounds];
  PDFAnnotation *annotation = [[PDFAnnotation alloc] initWithBounds:bound forType:PDFAnnotationSubtypeHighlight withProperties:nil];
  [annotation setQuadrilateralPoints:aMutArrPoints];
  
  PDFPage *aPage = [_pdfView.document pageAtIndex:highlightObj.pageNumber];
  [aPage addAnnotation:annotation];
  [_allPDFAnnotations addObject:annotation];
  NSLog(@"PDFAnnotation: %@",annotation);
}

- (void)observeValueForKeyPath:(NSString *)keyPath ofObject:(id)object change:(NSDictionary *)change context:(void *)context {
    if (object == self.constraintBottomHighlightPopUp && [keyPath isEqualToString:@"constant"]) {
        NSNumber *newValue = change[NSKeyValueChangeNewKey];
        CGFloat newConstant = newValue.floatValue;
        
        if (newConstant == 0.0) {          
          BOOL gestureRecognizerExists = NO;
          for (UIGestureRecognizer *gestureRecognizer in self.pdfView.gestureRecognizers) {
              if ([gestureRecognizer isKindOfClass:[UITapGestureRecognizer class]]) {
                  UITapGestureRecognizer *tapGestureRecognizer = (UITapGestureRecognizer *)gestureRecognizer;
                  if (tapGestureRecognizer.numberOfTapsRequired == 1 && tapGestureRecognizer.delegate == self) {
                      gestureRecognizerExists = YES;
                      break;
                  }
              }
          }

          if (!gestureRecognizerExists) {
            self.aSingleTapGesture = [[UITapGestureRecognizer alloc]initWithTarget:self action:@selector(tapOnPDFHandler:)];
            self.aSingleTapGesture.numberOfTapsRequired = 1;
            self.aSingleTapGesture.delegate = self;
            [self.pdfView addGestureRecognizer:self.aSingleTapGesture];
          }
        } else {
          [self.pdfView removeGestureRecognizer:self.aSingleTapGesture];
          self.aSingleTapGesture = nil;
        }
    }
}

-(void)tapOnPDFHandler:(UITapGestureRecognizer*)sender
{
  if(willAnnotationSelected){
    willAnnotationSelected = NO;
  }else if([[UIMenuController sharedMenuController] isMenuVisible]){
    if(selectedAnnotation){
      selectedAnnotation.color = [UIColor yellowColor];
    }
    [_pdfView clearSelection];
    [[UIMenuController sharedMenuController]
     setMenuVisible:NO animated:YES];
    [_pdfView resignFirstResponder];
  }else{
    if(selectedAnnotation){
      selectedAnnotation.color = [UIColor yellowColor];
    }
    [_pdfView clearSelection];
    [_pdfView resignFirstResponder];
  }
  [self.view layoutIfNeeded];
  _constraintBottomHighlightPopUp.constant = 300;
  [UIView animateWithDuration:0.55 animations:^{
    [self.view layoutIfNeeded];
  }];
  [self closeMenu];
  [self.pdfView removeGestureRecognizer:self.aSingleTapGesture];
  self.aSingleTapGesture = nil;
}

//-(void)onTapView:(UITapGestureRecognizer*)sender {
//  [self.view layoutIfNeeded];
//  _constraintBottomHighlightPopUp.constant = 300;
//  [UIView animateWithDuration:0.55 animations:^{
//    [self.view layoutIfNeeded];
//  }];
//  [self.pdfView clearSelection];
//}
-(void)showOptionsAtAnnotation:(PDFAnnotation*)aSelectedAnnotation{
  
  if(aSelectedAnnotation){
    selectedAnnotation = aSelectedAnnotation;
    willAnnotationSelected = YES;
    selectedAnnotation.color           = [UIColor orangeColor];
    //    CGRect targetRectangle = self.tapView.frame;
    CGRect targetRectangle = selectedAnnotation.bounds;
    CGRect aTarget = [_pdfView convertRect:targetRectangle fromPage:selectedAnnotation.page];
//    [[UIMenuController sharedMenuController] setTargetRect:aTarget
//                                                    inView:_pdfView];
//    UIMenuItem *menuItem = [[UIMenuItem alloc] initWithTitle:NSLocalizedString(@"Delete", nil)
//                                                      action:@selector(deleteSelectedAnnotation)];
//    UIMenuItem *menuCopyItem = [[UIMenuItem alloc] initWithTitle:NSLocalizedString(@"Copy",nil)
//                                                          action:@selector(copyHighlight:)];
//    [[UIMenuController sharedMenuController]
//     setMenuItems:@[menuItem,menuCopyItem]];
//    [[UIMenuController sharedMenuController]
//     setMenuVisible:YES animated:YES];
    
    [self.view layoutIfNeeded];
    _constraintBottomHighlightPopUp.constant = 300;
    [self.view layoutIfNeeded];
      [self showDialogBoxWithMessage:NSLocalizedString(@"Are you sure you want to delete this Highlight?",nil) andTitle:NSLocalizedString(@"Delete Highlight", nil) buttonAction:^(NSInteger buttonIndex, NSString * _Nonnull buttonTitle) {
        if(buttonIndex == 101){
          [self deleteSelectedAnnotation];
        } else if(buttonIndex == 100){
          if(selectedAnnotation){
            selectedAnnotation.color = [UIColor yellowColor];
          }
          [_pdfView resignFirstResponder];
          [self closeMenu];
          [self.pdfView removeGestureRecognizer:self.aSingleTapGesture];
          self.aSingleTapGesture = nil;
        }
      }];
    
  }else if([[UIMenuController sharedMenuController] isMenuVisible]){
    [_pdfView clearSelection];
    [[UIMenuController sharedMenuController]
     setMenuVisible:NO animated:YES];
  }
}

-(NSString*)getStringFromAnnotation:(PDFAnnotation*)aSelectedAnnotation{
  CGRect rect = [aSelectedAnnotation bounds];
  NSMutableString *selectedString = [NSMutableString string];
  //        NSMutableArray *mutSelections = [NSMutableArray array];
  for (int i=0; i < selectedAnnotation.quadrilateralPoints.count/4; i++) {
    
    CGPoint aPointA = [(NSValue*)aSelectedAnnotation.quadrilateralPoints[(i*4)+0] CGPointValue];
    CGPoint aPointB = [(NSValue*)aSelectedAnnotation.quadrilateralPoints[(i*4)+1] CGPointValue];
    CGPoint aPointC = [(NSValue*)aSelectedAnnotation.quadrilateralPoints[(i*4)+2] CGPointValue];
    
    CGFloat originX = aPointA.x + rect.origin.x;
    CGFloat originY = aPointA.y + rect.origin.y;
    CGFloat sizeW   = aPointB.x - aPointA.x;
    CGFloat sizeH   = aPointC.y - aPointA.y;
    
    PDFSelection *aSelection = [aSelectedAnnotation.page selectionForRect:CGRectMake(originX, originY, sizeW, sizeH)];
    [selectedString appendString:aSelection.string];
    //            [mutSelections addObject:aSelection];
  }
  return selectedString;
}

#pragma mark -  Tags Delegtae
-(void)shareDidCancelled{
  tagVC = nil;
}
-(void)shareDidCompletedSuccessfullyWithTags:(NSArray<MLTagModel*>*)selectedTags deletedIds:(NSArray *)arrDeleted{
  NSMutableDictionary *aResponseInfo = [self getRawArrayFromTags:selectedTags];
  aResponseInfo[@"deletedTags"] = arrDeleted;
  [self.delegate pdfDocViewer:self didAddedTags:aResponseInfo];
  tagVC = nil;
}



-(NSMutableDictionary*)getRawArrayFromTags:(NSArray<MLTagModel*>*)selectedTags{
  if(!selectedTags || selectedTags.count==0){
    return @{@"tags":@[],@"tagNames":@[],@"articleTags":@[]}.mutableCopy;
  }
  
  NSPredicate *aPRed = [NSPredicate predicateWithBlock:^BOOL(MLTagModel *evaluatedObject, NSDictionary<NSString *,id> * _Nullable bindings) {
    if(!evaluatedObject.isExisting && evaluatedObject.internalBaseClassIdentifier){
      return YES;
    }else{
      return NO;
    }
  }];
  NSArray *aExistingTagModels = [selectedTags filteredArrayUsingPredicate:aPRed];
  
  aPRed = [NSPredicate predicateWithBlock:^BOOL(MLTagModel *evaluatedObject, NSDictionary<NSString *,id> * _Nullable bindings) {
    if(!evaluatedObject.isExisting && evaluatedObject.internalBaseClassIdentifier){
      return NO;
    }else{
      return YES;
    }
  }];
  NSArray *aNewTagModels = [selectedTags filteredArrayUsingPredicate:aPRed];
  
  NSMutableArray *aTagIds = [NSMutableArray array];
  [aExistingTagModels enumerateObjectsUsingBlock:^(MLTagModel *obj, NSUInteger idx, BOOL * _Nonnull stop) {
    [aTagIds addObject:obj.internalBaseClassIdentifier];
  }];
  
  NSMutableArray *aNewTagNames = [NSMutableArray array];
  [aNewTagModels enumerateObjectsUsingBlock:^(MLTagModel *obj, NSUInteger idx, BOOL * _Nonnull stop) {
    [aNewTagNames addObject:obj.name];
  }];
  
  NSMutableArray *aArticleTagsAll = [NSMutableArray array];
  [selectedTags enumerateObjectsUsingBlock:^(MLTagModel *obj, NSUInteger idx, BOOL * _Nonnull stop) {
    [aArticleTagsAll addObject:obj.name];
  }];
  
  
  NSMutableDictionary *aInfo = [NSMutableDictionary dictionary];
  aInfo[@"tags"] = aTagIds;
  aInfo[@"tagNames"] = aNewTagNames;
  aInfo[@"articleTags"] = aArticleTagsAll;
  return aInfo;
}

-(void)shareFetchTags:(TagsCompletion)completion{
  tagHandler = completion;
  [_delegate pdfDocViewerNeedsAllTags:self];
}
-(BOOL)prefersStatusBarHidden{
  return  NO;
}

#pragma mark - Popover Delegate
-(void)popUpOptionDidSelected:(NSInteger)index withInfo:(NSDictionary *)info{
  switch ([info[@"id"] integerValue]) {
    case OPEN_IN:
    {
      UIActivityViewController *activityViewController =
      [[UIActivityViewController alloc] initWithActivityItems:@[_pdfURL] applicationActivities:nil];
      if (UI_USER_INTERFACE_IDIOM() == UIUserInterfaceIdiomPhone) {
        [self presentViewController:activityViewController animated:YES completion:nil];
      }else{
        activityViewController.popoverPresentationController.sourceView = self.view;
        activityViewController.popoverPresentationController.sourceRect = CGRectMake(self.view.bounds.size.width/2, self.view.bounds.size.height/4, 0, 0);
        [self presentViewController:activityViewController animated:YES completion:nil];
      }
      break;
    }
    case ADD_TAG:
    {
      [_delegate pdfDocViewerNeedsTags:self];
      TagsVC *aTags = [self.storyboard instantiateViewControllerWithIdentifier:@"TagsVC"];
      aTags.shareDCallbackDelegate = self;
      aTags.existingTags = _existingTags;
      aTags.isOffline = YES;
      tagVC = aTags;
      aTags.modalPresentationStyle = UIModalPresentationOverFullScreen;
      aTags.modalTransitionStyle = UIModalTransitionStyleCoverVertical;
      
      
      //      CATransition *transition = [CATransition animation];
      //         transition.duration = 1; // Set the duration of the transition (in seconds)
      //         transition.type = kCATransitionFade;
      //
      //         // Add the transition to the presenting view controller's view layer
      //         [self.view.window.layer addAnimation:transition forKey:kCATransition];
      //
      
      
      //      [self.navigationController pushViewController:aTags animated:YES];
      [self presentViewController:aTags animated:YES completion:nil];
      
      break;
    }
    case HIGHLIGHT:
    {
      PDFHighlightsVC *highlightsVC = [self.storyboard instantiateViewControllerWithIdentifier:@"PDFHighlightsVC"];
      highlightsVC.highlights = self.allAnnotations;
      highlightsVC.delegate = self;
      [self.navigationController pushViewController:highlightsVC animated:YES];
      break;
    }
    case DELETE:
    {
      [self showDialogBoxWithMessage:NSLocalizedString(@"Are you sure you want to delete this Article?",nil) andTitle:NSLocalizedString(@"Delete Article?", nil) buttonAction:^(NSInteger buttonIndex, NSString * _Nonnull buttonTitle) {
        if(buttonIndex == 101){
          if(_isTtsStopped == false){
            [self stopTTS];
          }
          [self.delegate pdfDocViwerTappedForDelete:self];
        }
      }];
      break;
    }
    case LISTEN:
    {
      _isTtsBackBtnPressedForFirstTime = true;
      [self showBottomView:NO];
      [self startTTS];
      [self.delegate pdfDocViwerTappedForTTS:self];
      break;
    }
    default:
      break;
  }
  [self closeMenu];
}


#pragma mark - Delete Popup VC
-(void)showDialogBoxWithMessage:(NSString*)strMessage andTitle:(NSString*)strTitle buttonAction:(DialogBoxAction)action{
  [DialogBoxVC showDialogWithMessage:strMessage title:strTitle andAction:action fromController:self];
}



#pragma mark - HighlightList VC

-(void)highlightSelected:(MLArticleHighlight *)articleHighlight{
  if(articleHighlight && articleHighlight.highlightObject){
    MLHighlight *highLight =  articleHighlight.highlightObject;
    CGRect aFrame = [highLight.bounds bounds];
    if(highLight.pageNumber != NSNotFound && highLight.pageNumber < _pdfView.document.pageCount){
      PDFPage *aPage = [_pdfView.document pageAtIndex:highLight.pageNumber];
      [UIView animateWithDuration:0.5 animations:^{
        [self.pdfView goToRect:aFrame onPage:aPage];
      }];
    }
  }
}

-(void)highlightCopied:(MLArticleHighlight *)articleHighlight{
  [[UIPasteboard generalPasteboard]setString:articleHighlight.text];
}

-(void)highlightDeleted:(MLArticleHighlight *)articleHighlight{
  PDFAnnotation *aMatchedAnnotation;
  PDFPage *aPage = [self.pdfView.document pageAtIndex:[articleHighlight.highlightObject pageNumber]];
  for (PDFAnnotation *annotation in aPage.annotations) {
    if([articleHighlight isSameAs:annotation]){
      aMatchedAnnotation = annotation;
    }
  }
  if(aMatchedAnnotation){
    self.isFromHilightVC = true;
    [aPage removeAnnotation:aMatchedAnnotation];
    [_allPDFAnnotations removeObject:aMatchedAnnotation];
    [aMatchedAnnotation.page removeAnnotation:aMatchedAnnotation];
    [_pdfView clearSelection];
    aMatchedAnnotation = nil;
  }
  [self.delegate pdfDocViwer:self didDeletedHighlight:articleHighlight];
}
#pragma mark - Context Menu
-(void)setEnableHighlightMenu:(BOOL)enableHighlightMenu{
  if(enableHighlightMenu){
    UIMenuItem *menuCopyItem = [[UIMenuItem alloc] initWithTitle:NSLocalizedString(@"Copy", nil)
                                                          action:@selector(customCopy:)];
    
    UIMenuItem *menuDefineItem = [[UIMenuItem alloc] initWithTitle:NSLocalizedString(@"Define", nil)
                                                            action:@selector(defineTheTerm:)];
    
    NSMutableArray *aMenus = @[menuDefineItem,menuCopyItem].mutableCopy;
    if(!self.hideOptions){
      UIMenuItem *menuItem = [[UIMenuItem alloc] initWithTitle:NSLocalizedString(@"Highlight", nil)
                                                        action:@selector(highlightMe)];
      [aMenus insertObject:menuItem atIndex:0];
    }
    [[UIMenuController sharedMenuController] setMenuItems: aMenus];
    [[UIMenuController sharedMenuController] update];
  }else{
    [UIMenuController sharedMenuController].menuItems = nil;
    [[UIMenuController sharedMenuController] update];
  }
}

-(void)customCopy:(id)sender{
  [_pdfView copy:sender];
}
- (NSArray<NSString *> *)supportedEvents
{
  return @[NSLocalizedString(@"Highlight", nil),NSLocalizedString(@"Define", nil),NSLocalizedString(@"Delete", nil)];
}

- (BOOL)canPerformAction:(SEL)action withSender:(id)sender
{
  BOOL can = [super canPerformAction:action withSender:sender];
  //    if (can){
  //        return can;
  //    }
  
  if (action == @selector(defineTheTerm:) || action == @selector(highlightMe) || action == @selector(copyHighlight:) || action == @selector(customCopy:) || action == @selector(deleteSelectedAnnotation))
  {
    can = YES;
  }else{
    can = NO;
  }
  
  return can;
}


-(void)defineTheTerm:(NSString*)sender{
  NSString *aSelectedText = _pdfView.currentSelection.string;
  //    if ([UIReferenceLibraryViewController dictionaryHasDefinitionForTerm:aSelectedText]) {
  [[UINavigationBar appearance] setBackgroundColor:self.navigationController.navigationBar.tintColor];
  [[UINavigationBar appearance] setTranslucent:NO];
  UIReferenceLibraryViewController* ref =
  [[UIReferenceLibraryViewController alloc] initWithTerm:aSelectedText];
  ref.navigationController.navigationBar.tintColor = self.navigationController.navigationBar.tintColor;
  [self.navigationController presentViewController:ref animated:YES completion:nil];
  //    }
}


#pragma mark - Page Slider

-(void)pageChanged:(NSNotification*)notification{
  [self updatePageSlider:YES];
}
-(void)panSliderHandler:(UIPanGestureRecognizer*)sender{
  CGPoint pointOfInteraction = [sender locationInView:self.view];
  
  if(sender.state == UIGestureRecognizerStateBegan){
    [UIView animateWithDuration:0.35 animations:^{
      self.pageNumberContainer.alpha = 1.0;
    }];
    [UIView animateWithDuration:0.4 delay:0.0 usingSpringWithDamping:0.5 initialSpringVelocity:1.0 options:1 animations:^{
      self.pageNumberContainer.transform = CGAffineTransformScale(CGAffineTransformIdentity, 1.0, 1.0);
    } completion:nil];
  }else if(sender.state == UIGestureRecognizerStateEnded){
    [UIView animateWithDuration:0.45 animations:^{
      self.pageNumberContainer.alpha = 0.0;
    }];
    [UIView animateWithDuration:0.4 delay:0.2 usingSpringWithDamping:0.5 initialSpringVelocity:1.0 options:1 animations:^{
      self.pageNumberContainer.transform = CGAffineTransformScale(self.pageNumberContainer.transform, 0.5, 0.5);
    } completion:nil];
  }else if(sender.state == UIGestureRecognizerStateChanged){
    CGFloat topPadding = 64;
    if (@available(iOS 11.0, *)) {
      UIWindow *window = [UIApplication sharedApplication].keyWindow;
      topPadding = window.safeAreaInsets.top + 64;
    }
    
    CGFloat sliderKnobMinY =  topPadding + _pageSlider.frame.size.height;
    CGFloat sliderKnobMaxY =  sliderKnobMinY + _pdfView.frame.size.height - _pageSlider.frame.size.height;
    CGFloat sliderKnobPosY = pointOfInteraction.y - +(self.pageSlider.frame.size.height/2.0);
    
    CGFloat currentPageRatio = sliderKnobPosY/(sliderKnobMaxY - sliderKnobMinY);
    NSInteger currentNewPage = currentPageRatio * _pdfView.document.pageCount;
    
    if(currentNewPage != [_pdfView.document indexForPage:_pdfView.currentPage] && currentNewPage >=0 && currentNewPage < _pdfView.document.pageCount){
      [_pdfView goToPage:[_pdfView.document pageAtIndex:currentNewPage]];
    }
  }
}
-(void)updatePageSlider:(BOOL)animated{
  CGFloat topPadding = 64;
  if (@available(iOS 11.0, *)) {
    UIWindow *window = [UIApplication sharedApplication].keyWindow;
    topPadding = window.safeAreaInsets.top + 64;
    //        CGFloat bottomPadding = window.safeAreaInsets.bottom;
  }
  
  NSInteger aCurrentPageNum = [_pdfView.document indexForPage:_pdfView.currentPage]+1;
  CGFloat currentPageRatio = (aCurrentPageNum*1.0)/_pdfView.document.pageCount;
  if(aCurrentPageNum == 1){
    currentPageRatio = 0;
  }
  CGFloat sliderKnobMinY =  topPadding + _pageSlider.frame.size.height;
  CGFloat sliderKnobMaxY =  sliderKnobMinY + _pdfView.frame.size.height - _pageSlider.frame.size.height;
  
  
  CGFloat sliderKnobPosY = (sliderKnobMaxY - sliderKnobMinY) * currentPageRatio;
  if(animated){
    [UIView animateWithDuration:0.2 animations:^{
      self.pageSlider.center = CGPointMake(self.pdfView.frame.size.width-(self.pageSlider.frame.size.width/3.0), sliderKnobPosY+(self.pageSlider.frame.size.height/2.0));
    }];
  }else{
    self.pageSlider.center = CGPointMake(_pdfView.frame.size.width-(self.pageSlider.frame.size.width/3.0), sliderKnobPosY+(self.pageSlider.frame.size.height/2.0));
  }
  _lblPageNum.text = [NSString stringWithFormat:@"Page %ld",aCurrentPageNum];
  _lblPageSliderNumber.text = [NSString stringWithFormat:@"%ld",aCurrentPageNum];
}

#pragma mark - Bottom Panel Methods

- (IBAction)btnPreviousResultAction:(id)sender {
  NSInteger newIndex = currentSearchResult - 1;
  if(newIndex>=0){
    PDFSelection *aSelection = [_searchResults objectAtIndex:newIndex];
    [_pdfView goToSelection:aSelection];
    _pdfView.currentSelection = aSelection;
    aSelection.color = [UIColor greenColor];
    [_pdfView setHighlightedSelections:@[aSelection]];
    currentSearchResult= newIndex;
    [self updateSearchResultsNavigationView];
  }
}
- (IBAction)btnNextResultAction:(id)sender {
  NSInteger newIndex = currentSearchResult + 1;
  if(newIndex<_searchResults.count){
    PDFSelection *aSelection = [_searchResults objectAtIndex:newIndex];
    aSelection.color = [UIColor greenColor];
    _pdfView.currentSelection = aSelection;
    [_pdfView goToSelection:aSelection];
    [_pdfView setHighlightedSelections:@[aSelection]];
    currentSearchResult= newIndex;
    [self updateSearchResultsNavigationView];
  }
  
}

-(void)hideBottomView{
  [self.view layoutIfNeeded];
  self.bottomOfBottomView.constant = -152;
  self.bottomOfPDfView.constant = 0;
  [UIView animateWithDuration:0.35 animations:^{
    [self.view layoutIfNeeded];
  }];
}
-(void)showBottomView:(BOOL)isSearchBar{
  [self.view layoutIfNeeded];
  CGFloat bottomPadding = 0;
  if (@available(iOS 11.0, *)) {
    UIWindow *window = [UIApplication sharedApplication].keyWindow;
    bottomPadding = window.safeAreaInsets.bottom;
  }
  CGFloat defaultBarSize = 72;
  if(isSearchBar){
    defaultBarSize = 44.0;
    self.searchNavigatorView.hidden = NO;
    self.playbackView.hidden = YES;
  }else{
    self.searchNavigatorView.hidden = YES;
    self.playbackView.hidden = NO;
  }
  self.heightOfBottomBar.constant = defaultBarSize + bottomPadding;
  self.bottomOfBottomView.constant = 0;
  self.bottomOfPDfView.constant = -(self.heightOfBottomBar.constant);
  [UIView animateWithDuration:0.45 animations:^{
    [self.view layoutIfNeeded];
  }];
  
}

- (IBAction)btnPayPause:(id)sender {
  [self toggleSpeedView:NO];
  if(!synthesizer.isPaused){
    [self pauseAction];
  }else{
    [self playAction];
  }
}


#pragma mark - Search
-(void)enableSearch{
  [_btnMoreOption setHidden:YES];
  [_btnOpenSearch setHidden:YES];
  [_btnClosePDF setHidden:YES];
  [_btnContentMenu setHidden:YES];
  [_btnShowHighlightView setHidden:YES];
  [_viewSearchBarContainer setHidden:NO];
}

-(void)searchBar:(UISearchBar *)searchBar textDidChange:(NSString *)searchText{
  if(searchText.length >=3){
    [_pdfView.document cancelFindString];
    currentSearchResult = 0;
    [searchTypingTimer invalidate];
    searchTypingTimer = [NSTimer scheduledTimerWithTimeInterval:0.6 repeats:NO block:^(NSTimer * _Nonnull timer) {
      [timer invalidate];
      NSString *query = searchBar.text;
      dispatch_async(dispatch_get_global_queue(DISPATCH_QUEUE_PRIORITY_HIGH, NO), ^{
        
        NSArray<PDFSelection*> *arrResults = [self.pdfView.document findString:query withOptions:NSCaseInsensitiveSearch];
        self.searchResults = arrResults;
        PDFSelection *aCurrentSelection = [[PDFSelection alloc]initWithDocument:self.pdfView.document];
        [aCurrentSelection addSelections:arrResults];
        
        dispatch_sync(dispatch_get_main_queue(), ^{
          aCurrentSelection.color = [UIColor greenColor];
          self.pdfView.currentSelection = aCurrentSelection;
          [_pdfView setHighlightedSelections:@[aCurrentSelection]];
          [self updateSearchResultsNavigationView];
          if(self.searchResults.count > 0){
            [self showBottomView:YES];
          }else{
            self.searchResults = nil;
            self.pdfView.currentSelection = nil;
            [_pdfView setHighlightedSelections:@[]];
            [self hideBottomView];
          }
          
        });
      });
    }];
  }else{
    self.searchResults = nil;
    self.pdfView.currentSelection = nil;
    [_pdfView setHighlightedSelections:@[]];
    [self hideBottomView];
  }
}
-(void)searchBarSearchButtonClicked:(UISearchBar *)searchBar
{
  [self updateSearchResultsNavigationView];
  [searchBar resignFirstResponder];
}
-(void)searchBarCancelButtonClicked:(UISearchBar *)searchBar{
  searchBar.text = @"";
  self.searchResults = nil;
  self.pdfView.currentSelection = nil;
  [self hideBottomView];
  [searchBar resignFirstResponder];
}

-(void)updateSearchResultsNavigationView{
  _lblSearchResults.text = [NSString stringWithFormat:@"%ld/%ld",currentSearchResult+1,_searchResults.count];
}

#pragma mark - Speed Slider
-(void)stopTTS{
  [self.synthesizer stopSpeakingAtBoundary:AVSpeechBoundaryImmediate];
  currentRate = AVSpeechUtteranceDefaultSpeechRate;
  self.ConstraintknobLineWidth.constant = _maxWidth/2;
  [_btnTtsSpeed setTitle:@"0.75x" forState:UIControlStateNormal];
  [_lblSpeedTxt setText:@"0.75x"];
//  [self.btnMoreOption setEnabled:YES];
//  [self.btnContentMenu setEnabled:YES];
//  [self.btnShowHighlightView setEnabled:YES];
//  [self.btnOpenSearch setEnabled:YES];
  [self hideBottomView];
  [self toggleSpeedView:NO];
  [[UIApplication sharedApplication] endReceivingRemoteControlEvents];
  AVAudioSession *session = [AVAudioSession sharedInstance];
  [session setActive:NO error:nil];
  _isTtsStopped = true;
//  [_pdfView setUserInteractionEnabled:YES];
  self.synthesizer.delegate = nil;
  self.synthesizer = nil;
  [self clearNowPlayingInfo];
  UIImage *img = [UIImage imageNamed:@"icon_pause_circle"];
  [_btnPlayPause setImage:img forState:UIControlStateNormal];
  [[NSNotificationCenter defaultCenter] removeObserver:self name:AVAudioSessionRouteChangeNotification object:nil];
  
}
-(void)startTTS{
  [_btnPlayPause setSelected:NO];
  [self setupBarButtons];
  _isTtsStopped = false;
//  [self.btnMoreOption setEnabled:NO];
//  [self.btnContentMenu setEnabled:NO];
//  [self.btnShowHighlightView setEnabled:NO];
//  [self.btnOpenSearch setEnabled:NO];
  NSError *error = NULL;
  AVAudioSession *session = [AVAudioSession sharedInstance];
  [[UIApplication sharedApplication] beginReceivingRemoteControlEvents];
  [self becomeFirstResponder];
  if(error) {
    NSLog(@"%@",error);
  }
  [session setActive:YES error:&error];
  if (error) {
    NSLog(@"%@",error);
  }
  
  if(!synthesizer){
    synthesizer = [[AVSpeechSynthesizer alloc]init];
    synthesizer.delegate = self;
  }
  if(synthesizer.isSpeaking){
    [synthesizer stopSpeakingAtBoundary:AVSpeechBoundaryImmediate];
  }
  currentUttPage = 0;
  PDFPage *page = [_pdfView.document pageAtIndex:currentUttPage];
  // _fullSpeechText = page.string;
  speechutt = [AVSpeechUtterance speechUtteranceWithString:page.string];
  speechutt.voice = [AVSpeechSynthesisVoice voiceWithLanguage:@"en-us"];
  [speechutt setRate:currentRate];
  [synthesizer speakUtterance:speechutt];
  [self updateNowPlayingInfo];
//  [_pdfView setUserInteractionEnabled: NO];
}


-(void)playAction{
  if(synthesizer.isPaused){
    [_btnPlayPause setSelected:NO];
    [synthesizer continueSpeaking];
    UIImage *img = [UIImage imageNamed:@"icon_pause_circle"];
    [_btnPlayPause setImage:img forState:UIControlStateNormal];
  }else{
    [self startTTS];
    
  }
}
-(void)pauseAction{
  [_btnPlayPause setSelected:NO];
  UIImage *img = [UIImage imageNamed:@"icon_play_circle"];
  [_btnPlayPause setImage:img forState:UIControlStateNormal];
  [synthesizer pauseSpeakingAtBoundary:AVSpeechBoundaryImmediate];
}

-(void)toggleSpeedView:(BOOL)shouldShowBar{
  self.isSpeedBarVisible = shouldShowBar;
  [self.view layoutIfNeeded];
  
  if(self.isSpeedBarVisible){
    self.heightOfSpeeder.constant = 48;
    [UIView animateWithDuration:0.3 animations:^{
      self.knobView.alpha = self.knobLine.alpha = self.speedView.alpha = 1.0;
    }];
  }else{
    self.heightOfSpeeder.constant = 0;
    [UIView animateWithDuration:0.2 delay:0.01 options:UIViewAnimationOptionCurveEaseIn animations:^{
      self.speedView.alpha = self.knobView.alpha = self.knobLine.alpha = 0.0;
    } completion:nil];
  }
  
  [UIView animateWithDuration:0.4 delay:0.0 usingSpringWithDamping:0.8 initialSpringVelocity:1.0 options:UIViewAnimationOptionLayoutSubviews animations:^{
    [self.view layoutIfNeeded];
  } completion:nil];
}

-(void)swipRightSpeedRateKnobHandler:(UISwipeGestureRecognizer*)gestureRecognizer{
  if (gestureRecognizer.direction == UISwipeGestureRecognizerDirectionRight) {
        if(self.ConstraintknobLineWidth.constant <= 342 ){
          self.ConstraintknobLineWidth.constant = self.ConstraintknobLineWidth.constant + 57 ;
          [self updateSpeechutt];
        }
      }
}

-(void)swipLeftSpeedRateKnobHandler:(UISwipeGestureRecognizer*)gestureRecognizer{
   if (gestureRecognizer.direction == UISwipeGestureRecognizerDirectionLeft) {
        if(self.ConstraintknobLineWidth.constant > 57 ){
          self.ConstraintknobLineWidth.constant = self.ConstraintknobLineWidth.constant - 57 ;
          [self updateSpeechutt];
        }
      }
}


- (void)updateSpeechutt {
  
  CGFloat myConstraintConstant = self.ConstraintknobLineWidth.constant;
  NSNumber *constraintConstant = @(myConstraintConstant);
  
  for (NSUInteger index = 0; index < _speedArray.count; index++) {
    NSDictionary *item = _speedArray[index];
    NSString *val = item[@"val"];
    NSNumber *constrainWidth = item[@"constrainWidth"];
    if (self.ConstraintknobLineWidth.constant == [constrainWidth doubleValue] ) {
      [_btnTtsSpeed setTitle: val forState:UIControlStateNormal];
      [_lblSpeedTxt setText: val];
    }
  }
  
  // Optionally, trigger layout update to show the resizing in real-time.
  [self.view layoutIfNeeded];
  // Update the speech rate based on the updated width.
  [self updateSpeechRate];
  
  if (currentCharRange.location < speechutt.speechString.length) {
    [synthesizer stopSpeakingAtBoundary:AVSpeechBoundaryImmediate];
    // NSString *aNewString = [_fullSpeechText substringFromIndex:currentCharRange.location];
    NSString *aNewString = [speechutt.speechString substringFromIndex:currentCharRange.location];
    speechutt = [AVSpeechUtterance speechUtteranceWithString:aNewString];
    speechutt.voice = [AVSpeechSynthesisVoice voiceWithLanguage:@"en-us"];
    [speechutt setRate:currentRate];
    [synthesizer speakUtterance:speechutt];
  } else {
    // Handle the case when currentCharRange is out of bounds.
    NSLog(@"Invalid currentCharRange location: %lu", (unsigned long)currentCharRange.location);
    NSLog(@"speechutt.speechString %@", speechutt.speechString);
  }
}


- (void)updateSpeechRate {
  // Calculate the new rate based on the width constraint.
  CGFloat rateRange = self.maxRate - self.minRate;
  CGFloat widthRange = self.maxWidth - self.minWidth;
  CGFloat currentWidth = self.ConstraintknobLineWidth.constant;
  CGFloat rate = self.minRate + (rateRange * (currentWidth - self.minWidth) / widthRange);
  currentRate = rate;
//  NSString *myString = [[NSNumber numberWithFloat:rate] stringValue];
//  NSString *roundedNumberString = [NSString stringWithFormat:@"%.2fx", round([myString doubleValue] * 100) / 100];
//  [_btnTtsSpeed setTitle: roundedNumberString forState:UIControlStateNormal];
//  [_lblSpeedTxt setText: roundedNumberString];
}

-(IBAction)previousLine{
  [synthesizer stopSpeakingAtBoundary:AVSpeechBoundaryImmediate];
  PDFPage *aPage = [_pdfView.document pageAtIndex:currentUttPage];
  NSString *aFullPageText = aPage.string;
  NSString *aStrSpeaking  = speechutt.speechString;
  NSRange rngCurrentText  = [aFullPageText rangeOfString:aStrSpeaking];
  NSString *aPreviousText = @"";
  if(_isTtsBackBtnPressedForFirstTime == true) {
    _isTtsBackBtnPressedForFirstTime = false;
    aPreviousText = [aFullPageText substringToIndex:currentCharRange.location];
      NSMutableArray *aArrPrevLines  = [aPreviousText componentsSeparatedByString:@"."].mutableCopy;
      NSString *aPrevLine = [aArrPrevLines lastObject];
      NSString *aPartialNewText;
      if(aArrPrevLines.count > 1) {
        NSString *aNextText = [aFullPageText substringFromIndex:currentCharRange.location];
    
        aPartialNewText = [NSString stringWithFormat:@"%@%@",aPrevLine,aNextText];
        [aArrPrevLines removeLastObject];
        aPrevLine  = [aArrPrevLines lastObject];
      } else {
        if(currentUttPage > 1) {
          aPrevLine = nil;
        }
        aPartialNewText = [NSString stringWithFormat:@"%@",aStrSpeaking];
      }
    
      if(aPrevLine){
        speechutt = [AVSpeechUtterance speechUtteranceWithString:aPartialNewText];
        speechutt.voice = [AVSpeechSynthesisVoice voiceWithLanguage:@"en-us"];
        [speechutt setRate:currentRate];
        [synthesizer speakUtterance:speechutt];
        [_btnPlayPause setSelected:NO];
      }else{
        //Move to Previous Page
        [self startFromPreviousPage];
      }
  } else {
    aPreviousText = [aFullPageText substringToIndex:rngCurrentText.location];
    NSMutableArray *aArrPrevLines  = [aPreviousText componentsSeparatedByString:@"."].mutableCopy;
    NSString *aPrevLine = [aArrPrevLines lastObject];

    NSString *aPartialNewText = [NSString stringWithFormat:@"%@%@",aPrevLine,aStrSpeaking];
    rngCurrentText.location-=(aPrevLine.length+1);
    [aArrPrevLines removeLastObject];
    aPrevLine     = [aArrPrevLines lastObject];
  //  rngCurrentText.location-=aPrevLine.length;
    if(aPrevLine){
      NSString *aNewText = [NSString stringWithFormat:@"%@.%@",aPrevLine,aPartialNewText];
      speechutt = [AVSpeechUtterance speechUtteranceWithString:aNewText];
      speechutt.voice = [AVSpeechSynthesisVoice voiceWithLanguage:@"en-us"];
      [speechutt setRate:currentRate];
      [synthesizer speakUtterance:speechutt];
      [_btnPlayPause setSelected:NO];
    }else{
      //Move to Previous Page
      [self startFromPreviousPage];
    }
  }
}
-(IBAction)skipLine{
  if(synthesizer.isPaused){
    [self playAction];
  }
  _isTtsBackBtnPressedForFirstTime = false;
  [synthesizer stopSpeakingAtBoundary:AVSpeechBoundaryImmediate];
  NSString *aStrSpeaking = speechutt.speechString;
  //  int aPendingLength = aStrSpeaking.length - (currentCharRange.location+currentCharRange.length);
  // NSString *aSubPending = [_fullSpeechText substringFromIndex:currentCharRange.location];
  NSString *aSubPending = [aStrSpeaking substringFromIndex:currentCharRange.location];
  NSMutableArray *aArrWords = [aSubPending componentsSeparatedByString:@"."].mutableCopy;
  NSLog(@"%@", aArrWords);
  if(aArrWords && aArrWords.count>1){
    [aArrWords removeObjectAtIndex:0];
    NSString *aNewStr = [aArrWords componentsJoinedByString:@"."];
    speechutt = [AVSpeechUtterance speechUtteranceWithString:aNewStr];
    speechutt.voice = [AVSpeechSynthesisVoice voiceWithLanguage:@"en-us"];
    [speechutt setRate:currentRate];
    [synthesizer speakUtterance:speechutt];
  }else{
    //Move to Next Page
    NSLog(@"Skip Line");
    [self startFromNextPage];
  }
}

-(void)speechSynthesizer:(AVSpeechSynthesizer *)synthesizer willSpeakRangeOfSpeechString:(NSRange)characterRange utterance:(AVSpeechUtterance *)utterance{
  if(characterRange.location != NSNotFound){
    currentCharRange = characterRange;
    if(self.bottomOfBottomView.constant < 0 && _constraintBottomHighlightPopUp.constant != 0){
      [self showBottomView:NO];
    }
  }
}

-(void)speechSynthesizer:(AVSpeechSynthesizer *)synthesizer didFinishSpeechUtterance:(AVSpeechUtterance *)utterance{
  if(_isTtsStopped == true){
    [self clearNowPlayingInfo];
    return;
  }
  
  // Remove white spaces and non-visible characters from the spoken text.
  NSString *spokenText = [utterance.speechString stringByTrimmingCharactersInSet:[NSCharacterSet whitespaceAndNewlineCharacterSet]];
  
  NSUInteger spokenCharacters = spokenText.length;
  if (currentCharRange.location + currentCharRange.length >= spokenCharacters) {
    // If the page is fully spoken, move to the next page.
    [self startFromNextPage];
  }
}

-(void)startFromNextPage{
  currentUttPage++;
  if(currentUttPage <= _pdfView.document.pageCount-1){
    PDFPage *aPage = [_pdfView.document pageAtIndex:currentUttPage];
    [synthesizer stopSpeakingAtBoundary:AVSpeechBoundaryImmediate];
    NSString *aNewString = aPage.string;
    // _fullSpeechText = aNewString;
    speechutt = [AVSpeechUtterance speechUtteranceWithString:aNewString];
    speechutt.voice = [AVSpeechSynthesisVoice voiceWithLanguage:@"en-us"];
    [speechutt setRate:currentRate];
    [synthesizer speakUtterance:speechutt];
  }else{
    //End of PDF
    [self stopTTS];
  }
  
}
- (IBAction)btnCloseTTS:(id)sender {
  [self stopTTS];
}

-(void)startFromPreviousPage{
  currentUttPage--;
  if(currentUttPage <= _pdfView.document.pageCount-1 && currentUttPage >= 0){
    PDFPage *aPage = [_pdfView.document pageAtIndex:currentUttPage];
    [synthesizer stopSpeakingAtBoundary:AVSpeechBoundaryImmediate];
    NSString *aNewString = aPage.string;
    speechutt = [AVSpeechUtterance speechUtteranceWithString:aNewString];
    speechutt.voice = [AVSpeechSynthesisVoice voiceWithLanguage:@"en-us"];
    [speechutt setRate:currentRate];
    [synthesizer speakUtterance:speechutt];
  }else{
    //End of PDF
    [self stopTTS];
  }
}

#pragma mark - Background Play Handling
-(void)updateNowPlayingInfo{
  MPNowPlayingInfoCenter *nowPlayingInfoCenter = [MPNowPlayingInfoCenter defaultCenter];
  MPRemoteCommandCenter *remoCommandCenter = [MPRemoteCommandCenter sharedCommandCenter];
  
  MPMediaItemArtwork *albumArt;
  if (@available(iOS 10.0, *)) {
    albumArt = [[MPMediaItemArtwork alloc]initWithBoundsSize:CGSizeMake(200, 200) requestHandler:^UIImage * _Nonnull(CGSize size) {
      return  [UIImage imageNamed:@"myloft"];
    }];
  }
  nowPlayingInfoCenter.nowPlayingInfo = @{MPMediaItemPropertyTitle:@"PDF Reading",
                                          MPMediaItemPropertyArtist:@"MyLOFT",
                                          MPMediaItemPropertyArtwork:albumArt
  };
  remoCommandCenter.seekForwardCommand.enabled = false;
  remoCommandCenter.seekBackwardCommand.enabled = false;
  remoCommandCenter.togglePlayPauseCommand.enabled = false;
  [self toggleHandler:remoCommandCenter.previousTrackCommand withSelector:@selector(onPreviousTrack:) enabled:true];
  [self toggleHandler:remoCommandCenter.nextTrackCommand withSelector:@selector(onNextTrack:) enabled:true];
  [self toggleHandler:remoCommandCenter.playCommand withSelector:@selector(onPlay:) enabled:true];
  [self toggleHandler:remoCommandCenter.pauseCommand withSelector:@selector(onPause:) enabled:true];
}

- (void)clearNowPlayingInfo {
  MPRemoteCommandCenter *remoteCenter = [MPRemoteCommandCenter sharedCommandCenter];
  [self toggleHandler:remoteCenter.previousTrackCommand withSelector:@selector(onPreviousTrack:) enabled:false];
  [self toggleHandler:remoteCenter.nextTrackCommand withSelector:@selector(onNextTrack:) enabled:false];
  [self toggleHandler:remoteCenter.playCommand withSelector:@selector(onPlay:) enabled:false];
  [self toggleHandler:remoteCenter.pauseCommand withSelector:@selector(onPause:) enabled:false];
  [[NSNotificationCenter defaultCenter] removeObserver:self name:AVAudioSessionRouteChangeNotification object:nil];
  MPNowPlayingInfoCenter *nowPlayingInfoCenter = [MPNowPlayingInfoCenter defaultCenter];
  nowPlayingInfoCenter.nowPlayingInfo = nil;
}

- (void) toggleHandler:(MPRemoteCommand *) command withSelector:(SEL) selector enabled:(BOOL) enabled {
  [command removeTarget:self action:selector];
  if(enabled){
    [command addTarget:self action:selector];
  }
  command.enabled = enabled;
}

- (MPRemoteCommandHandlerStatus)onPreviousTrack:(MPRemoteCommandEvent*)event {
  [self previousLine];
  return MPRemoteCommandHandlerStatusSuccess;
}

- (MPRemoteCommandHandlerStatus)onNextTrack:(MPRemoteCommandEvent*)event {
  [self skipLine];
  return MPRemoteCommandHandlerStatusSuccess;
}

- (MPRemoteCommandHandlerStatus)onPlay:(MPRemoteCommandEvent*)event {
  [self playAction];
  return MPRemoteCommandHandlerStatusSuccess;
}

- (MPRemoteCommandHandlerStatus)onPause:(MPRemoteCommandEvent*)event {
  [self pauseAction];
  return MPRemoteCommandHandlerStatusSuccess;
}

@end
