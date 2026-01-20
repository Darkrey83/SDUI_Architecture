//
//  OutlineView.h
//  MLPDFViewer
//
//  Created by Mrugrajsinh Vansadia on 10/07/18.
//  Copyright © 2018 Eclat Engineering. All rights reserved.
//

#import <UIKit/UIKit.h>
#import <PDFKit/PDFKit.h>

@protocol OutlineListDelegate
-(void)outlineViewDidDismissed;
-(void)outlineDidSelected:(PDFOutline*)outline;
@end

@interface OutlineView : UIView<UITableViewDelegate,UITableViewDataSource>
@property (weak, nonatomic) IBOutlet UITableView *tableView;
@property (weak, nonatomic) IBOutlet UIView *tblContainer;
@property(nonatomic,strong)PDFOutline *outline;
@property(nonatomic,weak)id <OutlineListDelegate> delegate;
-(void)reload;
@end
