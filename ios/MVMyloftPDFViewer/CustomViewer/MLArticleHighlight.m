//
//  MLArticleHighlight.m
//
//  Created by   on 09/07/18
//  Copyright (c) 2018 __MyCompanyName__. All rights reserved.
//

#import "MLArticleHighlight.h"
#import "MLMLPDFHighlightModel.h"


NSString *const kMLArticleHighlightEnd = @"end";
NSString *const kMLArticleHighlightRoot = @"root";
NSString *const kMLArticleHighlightId = @"id";
NSString *const kMLArticleHighlightStart = @"start";
NSString *const kMLArticleHighlightRangyid = @"rangyid";
NSString *const kMLArticleHighlightText = @"text";
NSString *const kMLArticleHighlightUpdatedAt = @"updatedAt";
NSString *const kMLArticleHighlightCreatedAt = @"createdAt";
NSString *const kMLArticleHighlightClass = @"class";


@interface MLArticleHighlight ()

- (id)objectOrNilForKey:(id)aKey fromDictionary:(NSDictionary *)dict;

@end

@implementation MLArticleHighlight

@synthesize endProperty = _endProperty;
@synthesize root = _root;
@synthesize internalBaseClassIdentifier = _internalBaseClassIdentifier;
@synthesize start = _start;
@synthesize rangyid = _rangyid;
@synthesize text = _text;
@synthesize updatedAt = _updatedAt;
@synthesize createdAt = _createdAt;
@synthesize classProperty = _classProperty;


+ (instancetype)modelObjectWithDictionary:(NSDictionary *)dict {
    return [[self alloc] initWithDictionary:dict];
}

- (instancetype)initWithDictionary:(NSDictionary *)dict {
    self = [super init];
    
    // This check serves to make sure that a non-NSDictionary object
    // passed into the model class doesn't break the parsing.
    if (self && [dict isKindOfClass:[NSDictionary class]]) {
            self.endProperty = [[self objectOrNilForKey:kMLArticleHighlightEnd fromDictionary:dict] doubleValue];
            self.root = [self objectOrNilForKey:kMLArticleHighlightRoot fromDictionary:dict];
            self.internalBaseClassIdentifier = [self objectOrNilForKey:kMLArticleHighlightId fromDictionary:dict];
            self.start = [[self objectOrNilForKey:kMLArticleHighlightStart fromDictionary:dict] doubleValue];
            self.rangyid = [[self objectOrNilForKey:kMLArticleHighlightRangyid fromDictionary:dict] integerValue];
            self.text = [self objectOrNilForKey:kMLArticleHighlightText fromDictionary:dict];
            self.updatedAt = [self objectOrNilForKey:kMLArticleHighlightUpdatedAt fromDictionary:dict];
            self.createdAt = [self objectOrNilForKey:kMLArticleHighlightCreatedAt fromDictionary:dict];
            self.classProperty = [self objectOrNilForKey:kMLArticleHighlightClass fromDictionary:dict];

    }
    
    return self;
    
}

- (NSDictionary *)dictionaryRepresentation {
    NSMutableDictionary *mutableDict = [NSMutableDictionary dictionary];
    [mutableDict setValue:[NSNumber numberWithDouble:self.endProperty] forKey:kMLArticleHighlightEnd];
    [mutableDict setValue:self.root forKey:kMLArticleHighlightRoot];
    [mutableDict setValue:self.internalBaseClassIdentifier forKey:kMLArticleHighlightId];
    [mutableDict setValue:[NSNumber numberWithDouble:self.start] forKey:kMLArticleHighlightStart];
    [mutableDict setValue:[NSNumber numberWithInteger:self.rangyid] forKey:kMLArticleHighlightRangyid];
    [mutableDict setValue:self.text forKey:kMLArticleHighlightText];
    [mutableDict setValue:self.updatedAt forKey:kMLArticleHighlightUpdatedAt];
    [mutableDict setValue:self.createdAt forKey:kMLArticleHighlightCreatedAt];
    [mutableDict setValue:self.classProperty forKey:kMLArticleHighlightClass];

    return [NSDictionary dictionaryWithDictionary:mutableDict];
}

- (NSString *)description  {
    return [NSString stringWithFormat:@"%@", [self dictionaryRepresentation]];
}

-(PDFSelection*)selectionFromAnnotation:(PDFAnnotation*)selectedAnnotation{
    CGRect rect = [selectedAnnotation bounds];
    
    NSMutableArray *mutSelections = [NSMutableArray array];
    for (int i=0; i < selectedAnnotation.quadrilateralPoints.count/4; i++) {
        
        CGPoint aPointA = [(NSValue*)selectedAnnotation.quadrilateralPoints[(i*4)+0] CGPointValue];
        CGPoint aPointB = [(NSValue*)selectedAnnotation.quadrilateralPoints[(i*4)+1] CGPointValue];
        CGPoint aPointC = [(NSValue*)selectedAnnotation.quadrilateralPoints[(i*4)+2] CGPointValue];
        
        CGFloat originX = aPointA.x + rect.origin.x;
        CGFloat originY = aPointA.y + rect.origin.y;
        CGFloat sizeW   = aPointB.x - aPointA.x;
        CGFloat sizeH   = aPointC.y - aPointA.y;
        
        PDFSelection *aSelection = [selectedAnnotation.page selectionForRect:CGRectMake(originX, originY, sizeW, sizeH)];
        [mutSelections addObject:aSelection];
    }
    PDFSelection *aSelection = [[PDFSelection alloc]initWithDocument:selectedAnnotation.page.document];
    [aSelection addSelections:mutSelections];
    
    return aSelection;
}

-(BOOL)isSameAs:(PDFAnnotation *)annotation{
    PDFSelection *aSelection = [self selectionFromAnnotation:annotation];

    MLHighlight *aHighlightObj = [self highlightObject];
    NSInteger aPageNumber = [annotation.page.document indexForPage:annotation.page];
    NSString *aSelectedText = [aSelection.string stringByTrimmingCharactersInSet:[NSCharacterSet whitespaceAndNewlineCharacterSet]];
    NSString *existingText = [self.text stringByTrimmingCharactersInSet:[NSCharacterSet whitespaceAndNewlineCharacterSet]];
    //[aSelectedText isEqualToString:existingText] &&
    if(
       aPageNumber == aHighlightObj.pageNumber &&
       annotation.bounds.origin.x == aHighlightObj.bounds.x &&
       annotation.bounds.origin.y ==aHighlightObj.bounds.y &&
       annotation.bounds.size.width == aHighlightObj.bounds.w &&
       annotation.bounds.size.height == aHighlightObj.bounds.h){
        aHighlightObj = nil;
        return YES;
    }else{
        aHighlightObj = nil;
        return NO;
    }
}
#pragma mark - Helper Method
- (id)objectOrNilForKey:(id)aKey fromDictionary:(NSDictionary *)dict {
    id object = [dict objectForKey:aKey];
    return [object isEqual:[NSNull null]] ? nil : object;
}


#pragma mark - NSCoding Methods

- (id)initWithCoder:(NSCoder *)aDecoder {
    self = [super init];

    self.endProperty = [aDecoder decodeDoubleForKey:kMLArticleHighlightEnd];
    self.root = [aDecoder decodeObjectForKey:kMLArticleHighlightRoot];
    self.internalBaseClassIdentifier = [aDecoder decodeObjectForKey:kMLArticleHighlightId];
    self.start = [aDecoder decodeDoubleForKey:kMLArticleHighlightStart];
    self.rangyid = [aDecoder decodeIntegerForKey:kMLArticleHighlightRangyid];
    self.text = [aDecoder decodeObjectForKey:kMLArticleHighlightText];
    self.updatedAt = [aDecoder decodeObjectForKey:kMLArticleHighlightUpdatedAt];
    self.createdAt = [aDecoder decodeObjectForKey:kMLArticleHighlightCreatedAt];
    self.classProperty = [aDecoder decodeObjectForKey:kMLArticleHighlightClass];
    return self;
}

- (void)encodeWithCoder:(NSCoder *)aCoder
{

    [aCoder encodeDouble:_endProperty forKey:kMLArticleHighlightEnd];
    [aCoder encodeObject:_root forKey:kMLArticleHighlightRoot];
    [aCoder encodeObject:_internalBaseClassIdentifier forKey:kMLArticleHighlightId];
    [aCoder encodeDouble:_start forKey:kMLArticleHighlightStart];
    [aCoder encodeInteger:_rangyid forKey:kMLArticleHighlightRangyid];
    [aCoder encodeObject:_text forKey:kMLArticleHighlightText];
    [aCoder encodeObject:_updatedAt forKey:kMLArticleHighlightUpdatedAt];
    [aCoder encodeObject:_createdAt forKey:kMLArticleHighlightCreatedAt];
    [aCoder encodeObject:_classProperty forKey:kMLArticleHighlightClass];
}

- (id)copyWithZone:(NSZone *)zone {
    MLArticleHighlight *copy = [[MLArticleHighlight alloc] init];
    
    
    
    if (copy) {

        copy.endProperty = self.endProperty;
        copy.root = [self.root copyWithZone:zone];
        copy.internalBaseClassIdentifier = [self.internalBaseClassIdentifier copyWithZone:zone];
        copy.start = self.start;
        copy.rangyid = self.rangyid;
        copy.text = [self.text copyWithZone:zone];
        copy.updatedAt = [self.updatedAt copyWithZone:zone];
        copy.createdAt = [self.createdAt copyWithZone:zone];
        copy.classProperty = [self.classProperty copyWithZone:zone];
    }
    
    return copy;
}

-(MLHighlight *)highlightObject{
    NSDictionary *info = [NSJSONSerialization JSONObjectWithData:[[self root] dataUsingEncoding:NSUTF8StringEncoding] options:NSJSONReadingMutableLeaves error:nil];
    MLHighlight *highlightObj = [[MLHighlight alloc]initWithDictionary:info];
    return highlightObj;
}


@end
