//
//  NSURLProtocol+WebKitSupport.h
//  NSURLProtocol+WebKitSupport

#import <Foundation/Foundation.h>

@interface NSURLProtocol (WebKitSupport)

+ (void)wk_registerScheme:(NSString*)scheme;

+ (void)wk_unregisterScheme:(NSString*)scheme;

@end
