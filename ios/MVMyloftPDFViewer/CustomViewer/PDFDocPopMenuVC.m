//
//  PDFDocPopMenuVC.m
//  MLPDFViewer
//
//  Created by Mrugrajsinh Vansadia on 06/07/18.
//  Copyright © 2018 Eclat Engineering. All rights reserved.
//

#import "PDFDocPopMenuVC.h"
#import "ThemeManager.h"

@interface PDFDocPopMenuVC ()<UITableViewDataSource,UITableViewDelegate>
@property(nonatomic,strong)NSArray *datasource;
@property (nonatomic, strong) ThemeManager *themeManager;
@end

@implementation PDFDocPopMenuVC

- (void)viewDidLoad {
    [super viewDidLoad];
    self.themeManager = [ThemeManager sharedManager];
    _datasource = @[
                    @{@"title":NSLocalizedString(@"Listen(TTS)", nil),@"id":@(LISTEN),@"icon":@"icon_tts"},
                    @{@"title":NSLocalizedString(@"Open in", nil), @"id":@(OPEN_IN),@"icon":@"icon_open_in"},
                    @{@"title":NSLocalizedString(@"Add Tags", nil), @"id":@(ADD_TAG),@"icon":@"icon_tag"},
                    @{@"title":NSLocalizedString(@"Highlighted Text", nil),@"id":@(HIGHLIGHT),@"icon":@"icon_highlight"},
                    @{@"title":NSLocalizedString(@"Delete", nil),@"id":@(DELETE),@"icon":@"icon__delete"},
  ];
    // Do any additional setup after loading the view.
  UILabel *aHeaderTitle = (UILabel*)[self.view viewWithTag:14];
  aHeaderTitle.text = NSLocalizedString(@"Options", @"Options");

  UIImageView *aHeaderImgView = (UIImageView*)[self.view viewWithTag:13];
  aHeaderImgView.image = [UIImage imageNamed:@"icon_more_menu"];
  aHeaderImgView.tintColor = self.themeManager.primaryBtnColor;
}

- (void)didReceiveMemoryWarning {
    [super didReceiveMemoryWarning];
    // Dispose of any resources that can be recreated.
}

-(NSInteger)tableView:(UITableView *)tableView numberOfRowsInSection:(NSInteger)section{
    return _datasource.count;
}
-(UITableViewCell*)tableView:(UITableView *)tableView cellForRowAtIndexPath:(NSIndexPath *)indexPath{
    UITableViewCell *aCell = [tableView dequeueReusableCellWithIdentifier:@"aCell"];
    UILabel *aLblTitle = (UILabel*)[aCell viewWithTag:10];
    aLblTitle.text = [_datasource[indexPath.row] objectForKey:@"title"];
    
    UIImageView *aImgView = (UIImageView*)[aCell viewWithTag:11];
    aImgView.image = [UIImage imageNamed:[_datasource[indexPath.row] objectForKey:@"icon"]];
    aImgView.tintColor = self.themeManager.iconColor;
    return aCell;
}
-(CGFloat)tableView:(UITableView *)tableView heightForRowAtIndexPath:(NSIndexPath *)indexPath{
    return 50;
}
-(void)tableView:(UITableView *)tableView didSelectRowAtIndexPath:(NSIndexPath *)indexPath{
    [tableView deselectRowAtIndexPath:indexPath animated:YES];
    [self.delegate popUpOptionDidSelected:indexPath.row withInfo:_datasource[indexPath.row]];
}
@end
