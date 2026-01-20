//
//  PDFHighlightsVC.h
//  MLPDFViewer
//
//  Created by Mrugrajsinh Vansadia on 06/07/18.
//  Copyright © 2018 Eclat Engineering. All rights reserved.
//

#import <UIKit/UIKit.h>
#import "MLMLPDFHighlightModel.h"

@protocol HighlightListDelegate
-(void)highlightSelected:(MLArticleHighlight*)articleHighlight;
-(void)highlightDeleted:(MLArticleHighlight*)articleHighlight;
-(void)highlightCopied:(MLArticleHighlight*)articleHighlight;
@end

@interface PDFHighlightsVC : UIViewController
@property (weak, nonatomic) IBOutlet UIView *viewNoHighlights;
@property (nonatomic,strong)NSMutableArray<MLArticleHighlight*> *highlights;
@property (nonatomic,strong)NSMutableArray<MLArticleHighlight*> *arrayUsedForTableView;
@property (nonatomic,weak) id<HighlightListDelegate>delegate;
@end
