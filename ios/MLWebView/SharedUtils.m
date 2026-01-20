//
//  SharedUtils.m
//  MyLOFT
//
//  Created by Mrugrajsinh Vansadia on 02/08/18.
//  Copyright © 2018 Eclat Engineering. All rights reserved.
//

#import "SharedUtils.h"
#import <WebKit/WebKit.h>
static SharedUtils *sharedObj=nil;
static NSArray *arrExportTypes = nil;
@implementation SharedUtils
+(instancetype)shared{
  if(!sharedObj){
    sharedObj = [[SharedUtils alloc]init];
    if([NSThread isMainThread]){
      sharedObj.wkWebView = [[WKWebView alloc]init];
      [sharedObj.wkWebView evaluateJavaScript:@"navigator.userAgent" completionHandler:^(id __nullable userAgent, NSError * __nullable error) {
              NSLog(@"%@", userAgent);
        sharedObj.userAgentToInject = userAgent;
        sharedObj.wkWebView = nil;
      //      CriOS/85.0.4183.109
      }];
    }else{
    dispatch_sync(dispatch_get_main_queue(), ^{
      sharedObj.wkWebView = [[WKWebView alloc]init];
      [sharedObj.wkWebView evaluateJavaScript:@"navigator.userAgent" completionHandler:^(id __nullable userAgent, NSError * __nullable error) {
              NSLog(@"%@", userAgent);
        sharedObj.userAgentToInject = userAgent;
        sharedObj.wkWebView = nil;
      //      CriOS/85.0.4183.109
      }];
    });
    }
  }
  NSString *appGroupIdentifier = [[NSBundle mainBundle] objectForInfoDictionaryKey:@"APP_GROUP_SHARE"];
  NSUserDefaults *aUserDefaults= [[NSUserDefaults alloc]initWithSuiteName:appGroupIdentifier];
  NSString *aStrDomains = [aUserDefaults objectForKey:@"whitelistedDomain"];
  if(!aStrDomains || aStrDomains.length == 0){
    [sharedObj setGblWhitelistedDomains:@[]];
  }else{
    [sharedObj setGblWhitelistedDomains:[aStrDomains componentsSeparatedByString:@","]];
  }
  
  return sharedObj;
}

-(NSString *)groupDocumentPath{
  NSString *appGroupIdentifier = [[NSBundle mainBundle] objectForInfoDictionaryKey:@"APP_GROUP_SHARE"];
  NSString *appGroupDirectoryPath = [[NSFileManager defaultManager] containerURLForSecurityApplicationGroupIdentifier:appGroupIdentifier].path;
  
  return appGroupDirectoryPath;
}

-(NSUInteger)getJSTimeStamp{
  NSDate *aDate = [NSDate date];
  NSTimeInterval aCurrentTS = [aDate timeIntervalSince1970];
  return ceil(aCurrentTS * 1000);
}

-(NSString*)getDomainFromURL:(NSURL *)aURL{
  if(_gblWhitelistedDomains){
    NSString *aHostName = aURL.host;
    __block NSString *foundDomain;
    [_gblWhitelistedDomains enumerateObjectsUsingBlock:^(NSString  *obj, NSUInteger idx, BOOL * _Nonnull stop) {
      if([aHostName containsString:obj]){
        foundDomain = obj;
      }
    }];
    if(foundDomain){
      return foundDomain;
    }
  }
  
  NSString *urlHost = aURL.host;
  
  NSArray *splitArr = [urlHost componentsSeparatedByString:@"."];
  NSInteger arrLen = splitArr.count;
  NSString *domain;
  
  if(arrLen >0){
    domain =[NSString stringWithFormat:@"%@.%@",splitArr[arrLen - 2],splitArr[arrLen - 1]];
    if([splitArr[arrLen - 2] length] == 2 && [splitArr[arrLen - 1] length] == 2){
      domain =[NSString stringWithFormat:@"%@.%@",splitArr[arrLen - 3],domain];
    }
  }
  
  return domain;
}
-(NSString*)getJSPath:(NSString*)fileName{
  NSString *aStrSharedSource = [[self groupDocumentPath] stringByAppendingPathComponent:fileName];
  if([[NSFileManager defaultManager] fileExistsAtPath:aStrSharedSource]){
    return aStrSharedSource;
  }
  
  NSString *aStrDirPath = [NSSearchPathForDirectoriesInDomains(NSDocumentDirectory, NSUserDomainMask, YES).lastObject stringByAppendingPathComponent:fileName];
  if([[NSFileManager defaultManager] fileExistsAtPath:aStrDirPath]){
    return aStrDirPath;
  }
  
  NSArray *aNameCompo = [fileName componentsSeparatedByString:@"."];
  NSString *aBundlePath = [[NSBundle mainBundle]pathForResource:[aNameCompo firstObject] ofType:[aNameCompo lastObject]];
  return aBundlePath;
}
-(BOOL)hasDomainInList:(NSURL*)aURL{
  NSString *aDomain = [self getDomainFromURL:aURL];
  return [_gblWhitelistedDomains containsObject:aDomain];
}

-(void)clearCache{
  //  return;
  // Optional data
  NSSet *websiteDataTypes
  = [NSSet setWithArray:@[
                          WKWebsiteDataTypeDiskCache,
                          WKWebsiteDataTypeOfflineWebApplicationCache,
                          WKWebsiteDataTypeMemoryCache,
                          WKWebsiteDataTypeLocalStorage,
                          WKWebsiteDataTypeCookies,
                          WKWebsiteDataTypeSessionStorage,
                          //WKWebsiteDataTypeIndexedDBDatabases,
                          //WKWebsiteDataTypeWebSQLDatabases,
                          //WKWebsiteDataTypeFetchCache, //(iOS 11.3, *)
                          //WKWebsiteDataTypeServiceWorkerRegistrations, //(iOS 11.3, *)
                          ]];
  // All kinds of data
  // NSSet *websiteDataTypes = [WKWebsiteDataStore allWebsiteDataTypes];
  // Date from
  NSDate *dateFrom = [NSDate dateWithTimeIntervalSince1970:0];
  // Execute
  [[WKWebsiteDataStore defaultDataStore] removeDataOfTypes:websiteDataTypes modifiedSince:dateFrom completionHandler:^{
    // Done
  }];
}

-(NSArray*)exportFormats{
  if(!arrExportTypes){
    NSString *aPathOfFile = [[NSBundle mainBundle]pathForResource:@"exportFileSupport" ofType:@"json"];
    
    arrExportTypes = [NSJSONSerialization JSONObjectWithData:[NSData dataWithContentsOfFile:aPathOfFile options:NSDataReadingMapped error:nil]
                                                     options:NSJSONReadingMutableContainers error:nil];
  }
  return arrExportTypes;
}

-(NSDictionary *)getInfoForMimeType:(NSString *)strMimeType{
  NSUInteger aIndex = [[self exportFormats] indexOfObjectPassingTest:^BOOL(id  _Nonnull obj, NSUInteger idx, BOOL * _Nonnull stop) {
    if([obj[@"mimeType"] isEqualToString:strMimeType]){
      return true;
    }
    return false;
  }];
  return aIndex != NSNotFound ? arrExportTypes[aIndex] : nil;
}
-(NSDictionary *)getInfoForFileExtension:(NSString *)strExtension{
  NSUInteger aIndex = [[self exportFormats] indexOfObjectPassingTest:^BOOL(id  _Nonnull obj, NSUInteger idx, BOOL * _Nonnull stop) {
    if([obj[@"fileExtension"] isEqualToString:strExtension]){
      return true;
    }
    return false;
  }];
  return aIndex != NSNotFound ? arrExportTypes[aIndex] : nil;
}
@end
