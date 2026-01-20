//
//  MLBounds.h
//
//  Created by   on 09/07/18
//  Copyright (c) 2018 __MyCompanyName__. All rights reserved.
//

#import <Foundation/Foundation.h>
#import <UIKit/UIKit.h>



@interface MLBounds : NSObject <NSCoding, NSCopying>

@property (nonatomic, assign) double y;
@property (nonatomic, assign) double w;
@property (nonatomic, assign) double x;
@property (nonatomic, assign) double h;


+ (instancetype)modelObjectWithDictionary:(NSDictionary *)dict;
- (instancetype)initWithDictionary:(NSDictionary *)dict;
- (instancetype)initWithCGRect:(CGRect)rect;
- (CGRect)bounds;
- (NSDictionary *)dictionaryRepresentation;

@end
