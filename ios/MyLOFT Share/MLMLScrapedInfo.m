//
//  MLMLScrapedInfo.m
//
//  Created by   on 03/09/18
//  Copyright (c) 2018 __MyCompanyName__. All rights reserved.
//

#import "MLMLScrapedInfo.h"


NSString *const kMLMLScrapedInfoPdfurl = @"pdf";
NSString *const kMLMLScrapedInfoTitle = @"title";
NSString *const kMLMLScrapedInfoImage = @"image";
NSString *const kMLMLScrapedInfoHtml = @"html";
NSString *const kMLMLScrapedInfoReadable = @"readable";
NSString *const kMLMLScrapedInfoPdf = @"pdf";
NSString *const kMLMLScrapedInfoUrl = @"url";

NSString *const kMLMLScrapedInfoHasFullTextAccess     = @"hasFullTextAccess";
NSString *const kMLMLScrapedInfoIsReadabilityContent  = @"isReadabilityContent";
NSString *const kMLMLScrapedInfoHasTemplate           = @"hasTemplate";
NSString *const kMLMLScrapedInfoIsSubscribeContent  = @"isSubscribedContent";
NSString *const kMLMLScrapedInfoAuthor                = @"author";
NSString *const kMLMLScrapedInfoAbstract              = @"abstract";
NSString *const kMLMLScrapedInfoType                  = @"type";
NSString *const kMLMLScrapedInfoBiblioData            = @"biblioData";
NSString *const kMLMLScrapedInfoDOI            = @"doi";




@interface MLMLScrapedInfo ()

- (id)objectOrNilForKey:(id)aKey fromDictionary:(NSDictionary *)dict;

@end

@implementation MLMLScrapedInfo

@synthesize pdf = _pdf;
@synthesize title = _title;
@synthesize image = _image;
@synthesize html = _html;
@synthesize readable = _readable;
//@synthesize pdf = _pdf;
@synthesize hasFullTextAccess = _hasFullTextAccess;
@synthesize url = _url;
@synthesize isReadabilityContent = _isReadabilityContent;
@synthesize isSubscribedContent = _isSubscribedContent;
@synthesize author = _author;
@synthesize abstract = _abstract;
@synthesize type = _type;
@synthesize biblioData = _biblioData;
@synthesize hasTemplate = _hasTemplate;
@synthesize doi = _doi;



+ (instancetype)modelObjectWithDictionary:(NSDictionary *)dict {
    return [[self alloc] initWithDictionary:dict];
}

- (instancetype)initWithDictionary:(NSDictionary *)dict {
    self = [super init];
    
    // This check serves to make sure that a non-NSDictionary object
    // passed into the model class doesn't break the parsing.
    if (self && [dict isKindOfClass:[NSDictionary class]]) {
            self.pdf = [self objectOrNilForKey:kMLMLScrapedInfoPdfurl fromDictionary:dict];
            self.title = [self objectOrNilForKey:kMLMLScrapedInfoTitle fromDictionary:dict];
            self.image = [self objectOrNilForKey:kMLMLScrapedInfoImage fromDictionary:dict];
            self.html = [self objectOrNilForKey:kMLMLScrapedInfoHtml fromDictionary:dict];
            self.readable = [[self objectOrNilForKey:kMLMLScrapedInfoReadable fromDictionary:dict] boolValue];
//            self.pdf = [[self objectOrNilForKey:kMLMLScrapedInfoPdf fromDictionary:dict] boolValue];
            self.url = [self objectOrNilForKey:kMLMLScrapedInfoUrl fromDictionary:dict];
      self.doi = [self objectOrNilForKey:kMLMLScrapedInfoDOI fromDictionary:dict];
      self.isReadabilityContent = [[self objectOrNilForKey:kMLMLScrapedInfoIsReadabilityContent fromDictionary:dict] boolValue];
      self.isSubscribedContent = [[self objectOrNilForKey:kMLMLScrapedInfoIsSubscribeContent fromDictionary:dict] boolValue];
      self.hasFullTextAccess = [[self objectOrNilForKey:kMLMLScrapedInfoHasFullTextAccess fromDictionary:dict] integerValue];
      self.hasTemplate = [[self objectOrNilForKey:kMLMLScrapedInfoHasTemplate fromDictionary:dict] boolValue];
      self.author = [self objectOrNilForKey:kMLMLScrapedInfoAuthor fromDictionary:dict];
      self.abstract = [self objectOrNilForKey:kMLMLScrapedInfoAbstract fromDictionary:dict];
      self.type = [self objectOrNilForKey:kMLMLScrapedInfoType fromDictionary:dict];
      self.biblioData = [self objectOrNilForKey:kMLMLScrapedInfoBiblioData fromDictionary:dict];
      
    }
    
    return self;
    
}

- (NSDictionary *)dictionaryRepresentation {
    NSMutableDictionary *mutableDict = [NSMutableDictionary dictionary];
    [mutableDict setValue:self.pdf forKey:kMLMLScrapedInfoPdf];
    [mutableDict setValue:self.title forKey:kMLMLScrapedInfoTitle];
    [mutableDict setValue:self.image forKey:kMLMLScrapedInfoImage];
    [mutableDict setValue:self.html forKey:kMLMLScrapedInfoHtml];
    [mutableDict setValue:[NSNumber numberWithBool:self.readable] forKey:kMLMLScrapedInfoReadable];
//    [mutableDict setValue:[NSNumber numberWithBool:self.pdf] forKey:kMLMLScrapedInfoPdf];
    [mutableDict setValue:self.url forKey:kMLMLScrapedInfoUrl];
  [mutableDict setValue:self.doi forKey:kMLMLScrapedInfoDOI];
  [mutableDict setValue:[NSNumber numberWithBool:self.hasTemplate] forKey:kMLMLScrapedInfoHasTemplate];
  [mutableDict setValue:[NSNumber numberWithInteger:self.hasFullTextAccess] forKey:kMLMLScrapedInfoHasFullTextAccess];
  [mutableDict setValue:[NSNumber numberWithBool:self.isReadabilityContent] forKey:kMLMLScrapedInfoIsReadabilityContent];
  [mutableDict setValue:[NSNumber numberWithBool:self.isSubscribedContent] forKey:kMLMLScrapedInfoIsSubscribeContent];
  [mutableDict setValue:self.author forKey:kMLMLScrapedInfoAuthor];
  [mutableDict setValue:self.abstract forKey:kMLMLScrapedInfoAbstract];
  [mutableDict setValue:self.type forKey:kMLMLScrapedInfoType];
  [mutableDict setValue:self.biblioData forKey:kMLMLScrapedInfoBiblioData];


    return [NSDictionary dictionaryWithDictionary:mutableDict];
}

- (NSString *)description  {
    return [NSString stringWithFormat:@"%@", [self dictionaryRepresentation]];
}

#pragma mark - Helper Method
- (id)objectOrNilForKey:(id)aKey fromDictionary:(NSDictionary *)dict {
    id object = [dict objectForKey:aKey];
    return [object isEqual:[NSNull null]] ? nil : object;
}


#pragma mark - NSCoding Methods

- (id)initWithCoder:(NSCoder *)aDecoder {
    self = [super init];

  self.pdf = [aDecoder decodeObjectForKey:kMLMLScrapedInfoPdf];
  self.title = [aDecoder decodeObjectForKey:kMLMLScrapedInfoTitle];
  self.image = [aDecoder decodeObjectForKey:kMLMLScrapedInfoImage];
  self.html = [aDecoder decodeObjectForKey:kMLMLScrapedInfoHtml];
  self.readable = [aDecoder decodeBoolForKey:kMLMLScrapedInfoReadable];
//    self.pdf = [aDecoder decodeBoolForKey:kMLMLScrapedInfoPdf];
  self.url = [aDecoder decodeObjectForKey:kMLMLScrapedInfoUrl];
  self.doi = [aDecoder decodeObjectForKey:kMLMLScrapedInfoDOI];
  self.hasTemplate = [aDecoder decodeBoolForKey:kMLMLScrapedInfoHasTemplate];
  self.hasFullTextAccess = [aDecoder decodeIntegerForKey:kMLMLScrapedInfoHasFullTextAccess];
  self.isReadabilityContent = [aDecoder decodeBoolForKey:kMLMLScrapedInfoIsReadabilityContent];
  self.isSubscribedContent = [aDecoder decodeBoolForKey:kMLMLScrapedInfoIsSubscribeContent];
  self.author = [aDecoder decodeObjectForKey:kMLMLScrapedInfoAuthor];
  self.abstract = [aDecoder decodeObjectForKey:kMLMLScrapedInfoAbstract];
  self.type = [aDecoder decodeObjectForKey:kMLMLScrapedInfoType];
  self.biblioData = [aDecoder decodeObjectForKey:kMLMLScrapedInfoBiblioData];


    return self;
}

- (void)encodeWithCoder:(NSCoder *)aCoder
{

    [aCoder encodeObject:_pdf forKey:kMLMLScrapedInfoPdf];
    [aCoder encodeObject:_title forKey:kMLMLScrapedInfoTitle];
    [aCoder encodeObject:_image forKey:kMLMLScrapedInfoImage];
    [aCoder encodeObject:_html forKey:kMLMLScrapedInfoHtml];
    [aCoder encodeBool:_readable forKey:kMLMLScrapedInfoReadable];
//    [aCoder encodeBool:_pdf forKey:kMLMLScrapedInfoPdf];
    [aCoder encodeObject:_url forKey:kMLMLScrapedInfoUrl];
  [aCoder encodeObject:_doi forKey:kMLMLScrapedInfoDOI];
  [aCoder encodeBool:_hasTemplate forKey:kMLMLScrapedInfoHasTemplate];
  [aCoder encodeInteger:_hasFullTextAccess forKey:kMLMLScrapedInfoHasFullTextAccess];
  [aCoder encodeBool:_isReadabilityContent forKey:kMLMLScrapedInfoIsReadabilityContent];
  [aCoder encodeBool:_isSubscribedContent forKey:kMLMLScrapedInfoIsSubscribeContent];
  [aCoder encodeObject:_author forKey:kMLMLScrapedInfoAuthor];
  [aCoder encodeObject:_abstract forKey:kMLMLScrapedInfoAbstract];
  [aCoder encodeObject:_type forKey:kMLMLScrapedInfoType];
  [aCoder encodeObject:_biblioData forKey:kMLMLScrapedInfoBiblioData];

}

- (id)copyWithZone:(NSZone *)zone {
    MLMLScrapedInfo *copy = [[MLMLScrapedInfo alloc] init];
    
    
    
    if (copy) {

        copy.pdf = [self.pdf copyWithZone:zone];
        copy.title = [self.title copyWithZone:zone];
        copy.image = [self.image copyWithZone:zone];
        copy.html = [self.html copyWithZone:zone];
        copy.readable = self.readable;
//        copy.pdf = self.pdf;
        copy.url = [self.url copyWithZone:zone];
        copy.doi = [self.doi copyWithZone:zone];
      
      copy.author = [self.author copyWithZone:zone];
      copy.abstract = [self.abstract copyWithZone:zone];
      copy.type = [self.type copyWithZone:zone];
      copy.biblioData = [self.biblioData copyWithZone:zone];
      copy.isReadabilityContent = self.isReadabilityContent;
      copy.isSubscribedContent = self.isSubscribedContent;
      copy.hasTemplate = self.hasTemplate;
      copy.hasFullTextAccess = self.hasFullTextAccess;
    }
  
    return copy;
}


@end
