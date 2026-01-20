//
//  OutlineView.m
//  MLPDFViewer
//
//  Created by Mrugrajsinh Vansadia on 10/07/18.
//  Copyright © 2018 Eclat Engineering. All rights reserved.
//

#import "OutlineView.h"

@implementation OutlineView

-(instancetype)initWithFrame:(CGRect)frame{
    return [super initWithFrame:frame];
}
-(instancetype)initWithCoder:(NSCoder *)aDecoder{
    return [super initWithCoder:aDecoder];
}

-(void)reload{
    self.tblContainer.transform = CGAffineTransformTranslate(CGAffineTransformIdentity, -self.tblContainer.frame.size.width, 0);
    [UIView animateWithDuration:0.3 animations:^{
        self.tblContainer.transform = CGAffineTransformIdentity;
    }];
    if(!self.tableView.tableFooterView){
        self.tableView.tableFooterView =[[UIView alloc]init];
    }
}
-(void)setOutline:(PDFOutline *)outline{
    _outline = outline;
    [_tableView reloadData];
}
-(NSInteger)tableView:(UITableView *)tableView numberOfRowsInSection:(NSInteger)section{
    return (NSInteger)self.outline.numberOfChildren;
}
-(UITableViewCell*)tableView:(UITableView *)tableView cellForRowAtIndexPath:(NSIndexPath *)indexPath{
    UITableViewCell *aCell = [tableView dequeueReusableCellWithIdentifier:@"aCell"];
    UILabel *aLblTitle = (UILabel*)[aCell viewWithTag:100];
    aLblTitle.text = [[_outline childAtIndex:indexPath.row] label];

    return aCell;
}
-(CGFloat)tableView:(UITableView *)tableView heightForRowAtIndexPath:(NSIndexPath *)indexPath{
    return UITableViewAutomaticDimension;
}

-(void)tableView:(UITableView *)tableView didSelectRowAtIndexPath:(NSIndexPath *)indexPath{
    PDFOutline *aOutline = [_outline childAtIndex:indexPath.row];
    [_delegate outlineDidSelected:aOutline];
    [self dismissMe];
}
-(void)dismissMe{
    [_delegate outlineViewDidDismissed];
    [UIView animateWithDuration:0.2 animations:^{
        self.tblContainer.transform = CGAffineTransformTranslate(CGAffineTransformIdentity, -self.tblContainer.frame.size.width, 0);
    }];
}
- (IBAction)tapHandler:(id)sender {
    [self dismissMe];
}

@end
