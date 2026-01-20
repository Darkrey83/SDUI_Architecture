//
//  MLBounds.m
//
//  Created by   on 09/07/18
//  Copyright (c) 2018 __MyCompanyName__. All rights reserved.
//

#import "MLBounds.h"


NSString *const kMLBoundsY = @"y";
NSString *const kMLBoundsW = @"w";
NSString *const kMLBoundsX = @"x";
NSString *const kMLBoundsH = @"h";


@interface MLBounds ()

- (id)objectOrNilForKey:(id)aKey fromDictionary:(NSDictionary *)dict;

@end

@implementation MLBounds

@synthesize y = _y;
@synthesize w = _w;
@synthesize x = _x;
@synthesize h = _h;


+ (instancetype)modelObjectWithDictionary:(NSDictionary *)dict {
    return [[self alloc] initWithDictionary:dict];
}

-(CGRect)bounds{
    return CGRectMake(self.x, self.y, self.w, self.h);
}

- (instancetype)initWithCGRect:(CGRect)rect{
    self = [super init];
    self.x = rect.origin.x;
    self.y = rect.origin.y;
    self.w = rect.size.width;
    self.h = rect.size.height;
    return  self;
}
- (instancetype)initWithDictionary:(NSDictionary *)dict {
    self = [super init];
    
    // This check serves to make sure that a non-NSDictionary object
    // passed into the model class doesn't break the parsing.
    if (self && [dict isKindOfClass:[NSDictionary class]]) {
            self.y = [[self objectOrNilForKey:kMLBoundsY fromDictionary:dict] doubleValue];
            self.w = [[self objectOrNilForKey:kMLBoundsW fromDictionary:dict] doubleValue];
            self.x = [[self objectOrNilForKey:kMLBoundsX fromDictionary:dict] doubleValue];
            self.h = [[self objectOrNilForKey:kMLBoundsH fromDictionary:dict] doubleValue];

    }
    
    return self;
    
}

- (NSDictionary *)dictionaryRepresentation {
    NSMutableDictionary *mutableDict = [NSMutableDictionary dictionary];
    [mutableDict setValue:[NSNumber numberWithDouble:self.y] forKey:kMLBoundsY];
    [mutableDict setValue:[NSNumber numberWithDouble:self.w] forKey:kMLBoundsW];
    [mutableDict setValue:[NSNumber numberWithDouble:self.x] forKey:kMLBoundsX];
    [mutableDict setValue:[NSNumber numberWithDouble:self.h] forKey:kMLBoundsH];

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

    self.y = [aDecoder decodeDoubleForKey:kMLBoundsY];
    self.w = [aDecoder decodeDoubleForKey:kMLBoundsW];
    self.x = [aDecoder decodeDoubleForKey:kMLBoundsX];
    self.h = [aDecoder decodeDoubleForKey:kMLBoundsH];
    return self;
}

- (void)encodeWithCoder:(NSCoder *)aCoder
{

    [aCoder encodeDouble:_y forKey:kMLBoundsY];
    [aCoder encodeDouble:_w forKey:kMLBoundsW];
    [aCoder encodeDouble:_x forKey:kMLBoundsX];
    [aCoder encodeDouble:_h forKey:kMLBoundsH];
}

- (id)copyWithZone:(NSZone *)zone {
    MLBounds *copy = [[MLBounds alloc] init];
    
    
    
    if (copy) {

        copy.y = self.y;
        copy.w = self.w;
        copy.x = self.x;
        copy.h = self.h;
    }
    
    return copy;
}


@end
