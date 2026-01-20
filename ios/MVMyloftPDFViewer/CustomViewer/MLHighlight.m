//
//  MLMLPDFHighlight.m
//
//  Created by   on 09/07/18
//  Copyright (c) 2018 __MyCompanyName__. All rights reserved.
//

#import "MLHighlight.h"
#import "MLBounds.h"
#import "MLPoints.h"


NSString *const kMLMLPDFHighlightBounds = @"bounds";
NSString *const kMLMLPDFHighlightPoints = @"points";
NSString *const kMLMLPDFHighlightPage = @"page";


@interface MLHighlight ()

- (id)objectOrNilForKey:(id)aKey fromDictionary:(NSDictionary *)dict;

@end

@implementation MLHighlight

@synthesize bounds = _bounds;
@synthesize points = _points;
@synthesize pageNumber = _pageNumber;


+ (instancetype)modelObjectWithDictionary:(NSDictionary *)dict {
    return [[self alloc] initWithDictionary:dict];
}

- (instancetype)initWithDictionary:(NSDictionary *)dict {
    self = [super init];
    
    // This check serves to make sure that a non-NSDictionary object
    // passed into the model class doesn't break the parsing.
    if (self && [dict isKindOfClass:[NSDictionary class]]) {
            self.bounds = [MLBounds modelObjectWithDictionary:[dict objectForKey:kMLMLPDFHighlightBounds]];
    NSObject *receivedMLPoints = [dict objectForKey:kMLMLPDFHighlightPoints];
    NSMutableArray *parsedMLPoints = [NSMutableArray array];
    
    if ([receivedMLPoints isKindOfClass:[NSArray class]]) {
        for (NSDictionary *item in (NSArray *)receivedMLPoints) {
            if ([item isKindOfClass:[NSDictionary class]]) {
                [parsedMLPoints addObject:[MLPoints modelObjectWithDictionary:item]];
            }
       }
    } else if ([receivedMLPoints isKindOfClass:[NSDictionary class]]) {
       [parsedMLPoints addObject:[MLPoints modelObjectWithDictionary:(NSDictionary *)receivedMLPoints]];
    }

    self.points = [NSArray arrayWithArray:parsedMLPoints];
    self.pageNumber = [[self objectOrNilForKey:kMLMLPDFHighlightPage fromDictionary:dict] integerValue];
    }
    
    return self;
    
}

- (NSDictionary *)dictionaryRepresentation {
    NSMutableDictionary *mutableDict = [NSMutableDictionary dictionary];
    [mutableDict setValue:[self.bounds dictionaryRepresentation] forKey:kMLMLPDFHighlightBounds];
    NSMutableArray *tempArrayForPoints = [NSMutableArray array];
    
    for (NSObject *subArrayObject in self.points) {
        if ([subArrayObject respondsToSelector:@selector(dictionaryRepresentation)]) {
            // This class is a model object
            [tempArrayForPoints addObject:[subArrayObject performSelector:@selector(dictionaryRepresentation)]];
        } else {
            // Generic object
            [tempArrayForPoints addObject:subArrayObject];
        }
    }
    [mutableDict setValue:[NSNumber numberWithInteger:self.pageNumber] forKey:kMLMLPDFHighlightPage];
    [mutableDict setValue:[NSArray arrayWithArray:tempArrayForPoints] forKey:kMLMLPDFHighlightPoints];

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

    self.bounds = [aDecoder decodeObjectForKey:kMLMLPDFHighlightBounds];
    self.points = [aDecoder decodeObjectForKey:kMLMLPDFHighlightPoints];
    self.pageNumber = [aDecoder decodeIntegerForKey:kMLMLPDFHighlightPage];
    return self;
}

- (void)encodeWithCoder:(NSCoder *)aCoder
{

    [aCoder encodeObject:_bounds forKey:kMLMLPDFHighlightBounds];
    [aCoder encodeObject:_points forKey:kMLMLPDFHighlightPoints];
    [aCoder encodeInteger:_pageNumber forKey:kMLMLPDFHighlightPage];
}

- (id)copyWithZone:(NSZone *)zone {
    MLHighlight *copy = [[MLHighlight alloc] init];
    if (copy) {
        copy.bounds = [self.bounds copyWithZone:zone];
        copy.points = [self.points copyWithZone:zone];
        copy.pageNumber = self.pageNumber;
    }
    
    return copy;
}


@end
