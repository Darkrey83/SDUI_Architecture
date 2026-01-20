//
//  MLArticleHighlight.h
//
//  Created by   on 09/07/18
//  Copyright (c) 2018 __MyCompanyName__. All rights reserved.
//

#import <Foundation/Foundation.h>
#import <PDFKit/PDFKit.h>
#import "MLHighlight.h"



@interface MLArticleHighlight : NSObject <NSCoding, NSCopying>

@property (nonatomic, assign) double endProperty;
@property (nonatomic, strong) NSString *root;
@property (nonatomic, strong) NSString *internalBaseClassIdentifier;
@property (nonatomic, assign) double start;
@property (nonatomic, assign) NSInteger rangyid;
@property (nonatomic, strong) NSString *text;
@property (nonatomic, strong) NSString *updatedAt;
@property (nonatomic, strong) NSString *createdAt;
@property (nonatomic, strong) NSString *classProperty;

+ (instancetype)modelObjectWithDictionary:(NSDictionary *)dict;
- (instancetype)initWithDictionary:(NSDictionary *)dict;
- (NSDictionary *)dictionaryRepresentation;
- (MLHighlight*)highlightObject;
-(BOOL)isSameAs:(PDFAnnotation*)annotation;

@end
