//
//  MLMLScrapedInfo.h
//
//  Created by   on 03/09/18
//  Copyright (c) 2018 __MyCompanyName__. All rights reserved.
//

#import <Foundation/Foundation.h>



@interface MLMLScrapedInfo : NSObject <NSCoding, NSCopying>
//type - string
//title - string
//url - string
//isReadabilityContent -bool
//html - string
//image - string
//readable - bool
//author - string
//doi - string
//biblioData - info
//abstract - string
@property (nonatomic, strong) NSString *pdf;
@property (nonatomic, strong) NSString *title;
@property (nonatomic, strong) NSString *image;
@property (nonatomic, strong) NSString *html;
@property (nonatomic, assign) BOOL readable;
//@property (nonatomic, assign) BOOL pdf;
@property (nonatomic, strong) NSString *url;
@property (nonatomic, assign) BOOL isReadabilityContent;
@property (nonatomic, assign) BOOL isSubscribedContent;
@property (nonatomic, assign) BOOL hasTemplate;
@property (nonatomic, assign) NSInteger hasFullTextAccess;
@property (nonatomic, strong) NSString *author;
@property (nonatomic, strong) NSString *doi;
@property (nonatomic, strong) NSString *abstract;
@property (nonatomic, strong) NSString *type;
@property (nonatomic, strong) NSDictionary *biblioData;




+ (instancetype)modelObjectWithDictionary:(NSDictionary *)dict;
- (instancetype)initWithDictionary:(NSDictionary *)dict;
- (NSDictionary *)dictionaryRepresentation;

@end
