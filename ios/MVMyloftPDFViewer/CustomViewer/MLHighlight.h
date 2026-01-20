//
//  MLHighlight
//
//  Created by   on 09/07/18
//  Copyright (c) 2018 __MyCompanyName__. All rights reserved.
//

#import <Foundation/Foundation.h>

@class MLBounds;

@interface MLHighlight : NSObject <NSCoding, NSCopying>

@property (nonatomic, strong) MLBounds *bounds;
@property (nonatomic, strong) NSArray *points;
@property (nonatomic, assign) NSInteger pageNumber;

+ (instancetype)modelObjectWithDictionary:(NSDictionary *)dict;
- (instancetype)initWithDictionary:(NSDictionary *)dict;
- (NSDictionary *)dictionaryRepresentation;

@end
