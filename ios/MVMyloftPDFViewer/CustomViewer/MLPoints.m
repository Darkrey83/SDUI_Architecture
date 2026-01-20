//
//  MLPoints.m
//
//  Created by   on 09/07/18
//  Copyright (c) 2018 __MyCompanyName__. All rights reserved.
//

#import "MLPoints.h"


NSString *const kMLPointsX = @"x";
NSString *const kMLPointsY = @"y";
NSString *const kMLPointsPageNum = @"pageNum";



@interface MLPoints ()

- (id)objectOrNilForKey:(id)aKey fromDictionary:(NSDictionary *)dict;

@end

@implementation MLPoints

@synthesize x = _x;
@synthesize y = _y;
@synthesize pageNum = _pageNum;


+ (instancetype)modelObjectWithDictionary:(NSDictionary *)dict {
    return [[self alloc] initWithDictionary:dict];
}

- (instancetype)initWithDictionary:(NSDictionary *)dict {
    self = [super init];
    
    // This check serves to make sure that a non-NSDictionary object
    // passed into the model class doesn't break the parsing.
    if (self && [dict isKindOfClass:[NSDictionary class]]) {
            self.x = [[self objectOrNilForKey:kMLPointsX fromDictionary:dict] doubleValue];
            self.y = [[self objectOrNilForKey:kMLPointsY fromDictionary:dict] doubleValue];
            self.pageNum = [[self objectOrNilForKey:kMLPointsPageNum fromDictionary:dict] integerValue];

    }
    
    return self;
    
}

- (instancetype)initWithPoint:(CGPoint)point{
    self = [super init];
    self.x = point.x;
    self.y = point.y;
    return self;
}
- (CGPoint)point{
    return CGPointMake(self.x, self.y);
}

- (NSDictionary *)dictionaryRepresentation {
    NSMutableDictionary *mutableDict = [NSMutableDictionary dictionary];
    [mutableDict setValue:[NSNumber numberWithDouble:self.x] forKey:kMLPointsX];
    [mutableDict setValue:[NSNumber numberWithDouble:self.y] forKey:kMLPointsY];
    [mutableDict setValue:[NSNumber numberWithInteger:self.pageNum] forKey:kMLPointsPageNum];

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

    self.x = [aDecoder decodeDoubleForKey:kMLPointsX];
    self.y = [aDecoder decodeDoubleForKey:kMLPointsY];
    self.y = [aDecoder decodeIntegerForKey:kMLPointsPageNum];
    return self;
}

- (void)encodeWithCoder:(NSCoder *)aCoder
{

    [aCoder encodeDouble:_x forKey:kMLPointsX];
    [aCoder encodeDouble:_y forKey:kMLPointsY];
    [aCoder encodeInteger:_pageNum forKey:kMLPointsPageNum];
}

- (id)copyWithZone:(NSZone *)zone {
    MLPoints *copy = [[MLPoints alloc] init];
    
    
    
    if (copy) {

        copy.x = self.x;
        copy.y = self.y;
        copy.pageNum = self.pageNum;
    }
    
    return copy;
}


@end
