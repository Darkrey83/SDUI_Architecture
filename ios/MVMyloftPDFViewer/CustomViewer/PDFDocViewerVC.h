//
//  PDFDocViewerVC.h
//  MLPDFViewer
//
//  Created by Mrugrajsinh Vansadia on 06/07/18.
//  Copyright © 2018 Eclat Engineering. All rights reserved.
//

#import <UIKit/UIKit.h>
#import "MLMLPDFHighlightModel.h"
#import "TagsVC.h"

@protocol PDFDocViewerDelegate;
@interface PDFDocViewerVC : UIViewController
@property(nonatomic,strong)NSURL *pdfURL;
@property(nonatomic,strong)NSString *articleId;
@property(nonatomic,assign)BOOL hideOptions;
@property(nonatomic,strong)NSString *title;
@property (strong, nonatomic) NSMutableArray *existingTags;

@property(nonatomic,weak)id<PDFDocViewerDelegate> delegate;
+(UINavigationController*)pdfDocViewerWithPDFURL:(NSURL*)url delegate:(id<PDFDocViewerDelegate>)delegate;
-(void)reloadWithHighlights:(NSArray*)arrHighlights;
@end

@protocol PDFDocViewerDelegate
-(void)pdfDocViwer:(PDFDocViewerVC*)viewer didAddedHighlight:(MLArticleHighlight*)highlight;
-(void)pdfDocViwer:(PDFDocViewerVC*)viewer didDeletedHighlight:(MLArticleHighlight*)highlight;
-(void)pdfDocViewer:(PDFDocViewerVC*)viewer didAddedTags:(NSDictionary*)tags;
-(void)pdfDocViwerWillDismissed:(PDFDocViewerVC*)viewer;
-(void)pdfDocViwerTappedForDelete:(PDFDocViewerVC*)viewer;
-(void)pdfDocViwerTappedForTTS:(PDFDocViewerVC*)viewer;
-(void)pdfDocViewerNeedsTags:(PDFDocViewerVC*)viewer;
-(void)pdfDocViewerNeedsAllTags:(PDFDocViewerVC*)viewer;
-(void)pdfDocViewerNeedsHighlights:(PDFDocViewerVC*)viewer;
@end
