//
//  NSString+URLExtractor.h
//  MyApp
//
//  Created by Mrugrajsinh Vansadia on 13/06/17.
//
//

#import <Foundation/Foundation.h>

@interface NSString (URLExtractor)
-(NSArray*)extractUrls;
-(NSArray*)extractAllSupportedUrls;
- (NSString *)MD5String;
@end
