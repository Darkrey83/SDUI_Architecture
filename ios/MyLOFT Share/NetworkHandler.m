//
//  NetworkHandler.m
//  MyLOFT Share
//
//  Created by Mrugrajsinh Vansadia on 23/07/18.
//  Copyright © 2018 Eclat Engineering. All rights reserved.
//

#import "NetworkHandler.h"
#import "AFNetworking.h"

static NetworkHandler *sharedInstance = nil;

@interface NetworkHandler()
{
  AFURLSessionManager *manager;
}
@end
@implementation NetworkHandler
+(instancetype)sharedInstance{
  if(!sharedInstance){
    sharedInstance = [[NetworkHandler alloc]init];
  }
  return sharedInstance;
}

-(NSString*)loginToken{
  NSString *appGroupIdentifier = [[NSBundle mainBundle] objectForInfoDictionaryKey:@"APP_GROUP_SHARE"];
  NSUserDefaults *aUserDefaults= [[NSUserDefaults alloc]initWithSuiteName:appGroupIdentifier];
  NSString *aStrToken = [aUserDefaults objectForKey:@"token"];
  if(aStrToken)
    return aStrToken;
  else
    return nil;
}
-(void)refreshToken:(CompletionHandler)handler{
  NSString *aQuery = @"mutation refreshToken{refreshToken{ token msg }}";
  NSDictionary *parameters = @{@"query":aQuery};
  NSMutableURLRequest *request = [self getHeadersAndRequestForParam:parameters];
  
  if(!manager){
    NSURLSessionConfiguration *configuration = [NSURLSessionConfiguration defaultSessionConfiguration];
    manager = [[AFURLSessionManager alloc] initWithSessionConfiguration:configuration];
  }
  NSURLSessionDataTask *dataTask = [manager dataTaskWithRequest:request uploadProgress:nil downloadProgress:nil completionHandler:^(NSURLResponse * _Nonnull response, id  _Nullable responseObject, NSError * _Nullable error) {
    NSLog(@"%@",responseObject);
    NSString *aToken = [[[responseObject objectForKey:@"data"] objectForKey:@"refreshToken"] objectForKey:@"token"];
    if(aToken && ![aToken isKindOfClass:[NSNull class]]){
      NSString *appGroupIdentifier = [[NSBundle mainBundle] objectForInfoDictionaryKey:@"APP_GROUP_SHARE"];
      NSUserDefaults *aUserDefaults= [[NSUserDefaults alloc]initWithSuiteName:appGroupIdentifier];
      [aUserDefaults setObject:aToken forKey:@"token"];
      [aUserDefaults synchronize];
      if(handler){
        handler([responseObject objectForKey:@"data"],nil);
      }
    }else{
      if(handler){
        handler(nil,error);
      }
    }
  }];
  [dataTask resume];
}
-(void)callGETWebAPIWithRequest:(NSString*)apiURL completion:(CompletionHandler)handler{
  NSMutableURLRequest *urlRequest = [[NSMutableURLRequest alloc] initWithURL:[NSURL URLWithString:apiURL]];
  
  //create the Method "GET"
  [urlRequest setHTTPMethod:@"GET"];
  
  NSURLSession *session = [NSURLSession sharedSession];
  
  NSURLSessionDataTask *dataTask = [session dataTaskWithRequest:urlRequest completionHandler:^(NSData *data, NSURLResponse *response, NSError *error)
  {
    NSHTTPURLResponse *httpResponse = (NSHTTPURLResponse *)response;
    if(httpResponse.statusCode == 200)
    {
      NSString *aResponseString = [[NSString alloc] initWithData:data encoding:NSUTF8StringEncoding];
      handler(aResponseString,nil);
    }
    else
    {
      NSLog(@"Error");
      handler(nil,error);
    }
  }];
  [dataTask resume];
}
-(void)postRequest:(NSURLRequest*)request withData:(NSDictionary*)parameters :(CompletionHandler)handler{
  
  if(!manager){
    NSURLSessionConfiguration *configuration = [NSURLSessionConfiguration defaultSessionConfiguration];
    manager = [[AFURLSessionManager alloc] initWithSessionConfiguration:configuration];
  }
  NSURLSessionDataTask *dataTask = [manager dataTaskWithRequest:request
                                                 uploadProgress:nil
                                               downloadProgress:nil
                                              completionHandler:^(NSURLResponse * _Nonnull response, id  _Nullable responseObject, NSError * _Nullable error) {
                                                if(!error){
                                                  if([responseObject[@"success"] boolValue]){
                                                    if(handler){
                                                      handler(responseObject,nil);
                                                    }
                                                  }else{
                                                    [self refreshToken:^(NSDictionary *data, NSError *err) {
                                                      NSMutableURLRequest *newRequest = request.mutableCopy;
                                                      if(data){
                                                        [newRequest setValue:[self loginToken] forHTTPHeaderField:@"X-Authorization"];
                                                      }
                                                      [self postRequest:newRequest withData:parameters :handler];
                                                    }];
                                                  }
                                                }else{
                                                  handler(nil,error);
                                                }
                                              }];
  [dataTask resume];
}

-(void)postData:(NSDictionary*)parameters :(CompletionHandler)handler apiName:(NSString*)apiName{
  
  NSMutableURLRequest *request = [self getHeadersAndRequestForParam:parameters];
  if(!manager){
    NSURLSessionConfiguration *configuration = [NSURLSessionConfiguration defaultSessionConfiguration];
    manager = [[AFURLSessionManager alloc] initWithSessionConfiguration:configuration];
  }
  NSURLSessionDataTask *dataTask = [manager dataTaskWithRequest:request
                                                 uploadProgress:nil
                                               downloadProgress:nil
                                              completionHandler:^(NSURLResponse * _Nonnull response, id  _Nullable responseObject, NSError * _Nullable error) {
                                                NSLog(@"%@",responseObject);
                                                NSDictionary *aResponse = responseObject[@"data"][apiName];
                                                if([aResponse[@"success"] boolValue] || [aResponse[@"msgId"] isEqualToString:@"ARTICLEADD004"]){
                                                  if(handler){
                                                    handler(aResponse,nil);
                                                  }
                                                }else if([aResponse[@"msgId"] isEqualToString:@"INVALIDTOKEN"]){
                                                  NSLog(@"Access Token Expired... Needs to refresh.....");
                                                  [self refreshToken:^(NSDictionary *data, NSError *err) {
                                                    [self postData:parameters :handler apiName:apiName];
                                                  }];
                                                }else if(!error){
                                                  if(handler){
                                                    handler(nil,aResponse[@"msgId"]);
                                                  }
                                                }else{
                                                  handler(nil,error);
                                                }
                                              }];
  [dataTask resume];
}

-(NSMutableURLRequest*)getHeadersAndRequestForParam:(NSDictionary*)info{
  
  NSString *bundlePath = [[NSBundle mainBundle] pathForResource:@"Info" ofType:@"plist"];
  NSMutableDictionary *infoDict = [NSMutableDictionary dictionaryWithContentsOfFile:bundlePath];
  NSString *aURLstring = [infoDict objectForKey:@"GRAPH_URL"];
  NSError *aError;
  NSData *aData = [NSJSONSerialization dataWithJSONObject:info options:NSJSONWritingPrettyPrinted error:&aError];
  NSString *aStr = [[NSString alloc]initWithData:aData encoding:NSUTF8StringEncoding];
  NSLog(@"%@",aStr);
  NSMutableURLRequest *request = [[AFJSONRequestSerializer serializer]requestWithMethod:@"POST"
                                                                              URLString:aURLstring
                                                                             parameters:info
                                                                                  error:&aError];
  [request setValue:@"application/json" forHTTPHeaderField:@"Content-Type"];
  [request setValue:@"application/json" forHTTPHeaderField:@"X-Language"];
  [request setValue:[self loginToken] forHTTPHeaderField:@"X-Authorization"];
  [request setValue:@"IOS" forHTTPHeaderField:@"X-Device"];
  [request setValue:[[UIDevice currentDevice]identifierForVendor].UUIDString forHTTPHeaderField:@"X-DeviceID"];
  [request setValue:[[NSBundle mainBundle] objectForInfoDictionaryKey: @"CFBundleShortVersionString"] forHTTPHeaderField:@"X-App-Version"];
  
  return request;
}
@end
