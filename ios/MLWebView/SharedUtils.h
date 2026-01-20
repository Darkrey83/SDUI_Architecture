//
//  SharedUtils.h
//  MyLOFT
//
//  Created by Mrugrajsinh Vansadia on 02/08/18.
//  Copyright © 2018 Eclat Engineering. All rights reserved.
//

#import <Foundation/Foundation.h>
#import <WebKit/WebKit.h>
@interface SharedUtils : NSObject
@property(nonatomic,strong)NSArray *gblWhitelistedDomains;
@property(nonatomic,strong)NSString *instituteHostName;
@property(nonatomic,strong)WKWebView *wkWebView;
@property(nonatomic,strong)NSString *userAgentToInject;

-(NSString*)getDomainFromURL:(NSURL *)aURL;
-(BOOL)hasDomainInList:(NSURL*)aURL;
+(instancetype)shared;
-(NSUInteger)getJSTimeStamp;
-(NSString *)groupDocumentPath;
-(NSString*)getJSPath:(NSString*)fileName;
-(void)clearCache;
-(NSDictionary*)getInfoForMimeType:(NSString*)strMimeType;
-(NSDictionary *)getInfoForFileExtension:(NSString *)strExtension;
@end
