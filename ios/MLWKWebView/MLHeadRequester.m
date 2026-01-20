//
//  MLHeadRequester.m
//  MyLOFT
//
//  Created by Mrugrajsinh Vansadia on 28/09/18.
//  Copyright © 2018 Eclat Engineering. All rights reserved.
//
#import <CommonCrypto/CommonDigest.h>
#import "MLHeadRequester.h"
#import "AFNetworking.h"
#import "SharedUtils.h"
#import "SharedFileHandler.h"
@implementation MLHeadRequester

+(instancetype)requestHeadForRequest:(NSURLRequest*)aReq completion:(RequestCompletion)completion  downloadCompletion:(RequestCompletion)aDownloadHandler{
  MLHeadRequester *aRequester = [[MLHeadRequester alloc]init];
  [aRequester checkHeadForRequest:aReq completion:completion downloadCompletion:aDownloadHandler];
  return aRequester;
}


-(void)checkHeadForRequest:(NSURLRequest*)req completion:(RequestCompletion)completion downloadCompletion:(RequestCompletion)aDownloadHandler{
  _completionHandler = completion;
  _downloadHandler = aDownloadHandler;
  _request = req;
  NSMutableURLRequest *aURLRequest  = req.mutableCopy;
  aURLRequest.HTTPMethod = @"HEAD";
  
  NSURLSessionConfiguration *configuration = [NSURLSessionConfiguration defaultSessionConfiguration];
  NSURLSession *session = [NSURLSession sessionWithConfiguration:configuration delegate:nil delegateQueue:nil];
  
  NSURLSessionDataTask *postDataTask = [session dataTaskWithRequest:aURLRequest completionHandler:^(NSData *data, NSURLResponse *response, NSError *error) {
    NSString *aMimeType = response.MIMEType;
    
    if([aMimeType isEqualToString:@"application/pdf"]){
      [self downloadPDFOfRequest:_request retrying:NO error:nil];
    }
    
    if(_completionHandler)
      _completionHandler(aMimeType,_request,self,response,nil, nil,nil);
  }];
  [postDataTask resume];
}

+(instancetype)downloadWithRequest:(NSURLRequest*)aReq mimeType:(NSDictionary*)mimeInfo downloadCompletion:(RequestCompletion)aDownloadHandler{
  MLHeadRequester *aRequester = [[MLHeadRequester alloc]init];
  aRequester.request    = aReq;
  aRequester.mimeType   = mimeInfo;
  aRequester.downloadHandler = aDownloadHandler;
  [aRequester downloadPDFOfRequest:aReq retrying:NO error:nil];
//  [aRequester checkHeadForRequest:aReq completion:completion downloadCompletion:aDownloadHandler];
//  _request = req;
  return aRequester;
}
+(instancetype)downloadWithRequest:(NSMutableURLRequest*)aReq mimeType:(NSDictionary*)mimeInfo downloadCompletion:(RequestCompletion)aDownloadHandler formDataReq:(BOOL)isFormDataReq formData:(NSDictionary*)formData{
  
  MLHeadRequester *aRequester = [[MLHeadRequester alloc]init];
  aRequester.request    = aReq;
  aRequester.mimeType   = mimeInfo;
  aRequester.downloadHandler = aDownloadHandler;
  // isFormDataReq parameter is used to differenciate between multipart and URLencoding request
  if(isFormDataReq){
    [aRequester addMultipartDataWithParameters:formData toURLRequest:aReq];
  }else{
    [aRequester addFormDataWithParameters:formData toURLRequest:aReq];
  }
  [aRequester completeFormDataRequest:aReq];
//  [aRequester checkHeadForRequest:aReq completion:completion downloadCompletion:aDownloadHandler];
//  _request = req;
  return aRequester;
}
-(void)completeFormDataRequest:(NSURLRequest*)req {
  NSURLSession *session = [NSURLSession sharedSession];
  NSURLSessionDataTask *dataTask = [session dataTaskWithRequest:req
                                                completionHandler:^(NSData *data, NSURLResponse *response, NSError *error) {
        if(data){
          NSString *aStrTarget = [NSTemporaryDirectory() stringByAppendingPathComponent:response.suggestedFilename];
          [data writeToFile:aStrTarget atomically:YES];
          [self handleResponse:(NSHTTPURLResponse*)response location:[NSURL fileURLWithPath:aStrTarget] error:error req:req isFormDataReq:YES];
        }else{
          [self handleResponse:(NSHTTPURLResponse*)response location:nil error:error req:req isFormDataReq:YES];
        }
  }];
  [dataTask resume];
}

-(void)downloadPDFOfRequest:(NSURLRequest*)req retrying:(BOOL)isRetrying error:(NSError* _Nullable)err{
  _request = isRetrying ? [NSURLRequest requestWithURL:req.URL] : req;
  if(trialCount >1){
    if(_downloadHandler){
      _downloadHandler(nil,req,self,nil,err,nil,self.mimeType);
    }
    return;
  }
  trialCount++;
  NSURLSessionConfiguration *sessionConfiguration = [NSURLSessionConfiguration defaultSessionConfiguration];
  sessionConfiguration.requestCachePolicy = NSURLRequestReturnCacheDataElseLoad;
  [sessionConfiguration setHTTPCookieStorage:[NSHTTPCookieStorage sharedHTTPCookieStorage]];
  NSString *newUserAgent = [[SharedUtils shared] userAgentToInject];
  [sessionConfiguration setHTTPAdditionalHeaders:[NSDictionary dictionaryWithObjectsAndKeys:newUserAgent,@"User-Agent",nil]];
  NSOperationQueue *aOperationQueue = [NSOperationQueue mainQueue];
  NSURLSession *session = [NSURLSession sessionWithConfiguration:sessionConfiguration
                                                        delegate:nil
                                                   delegateQueue:aOperationQueue];
  NSURLSessionDownloadTask *downloadTask = [session downloadTaskWithRequest:_request completionHandler:^(NSURL * _Nullable location, NSURLResponse * _Nullable response, NSError * _Nullable error) {
    if(error){
      [self downloadPDFOfRequest:req retrying:YES error:error];
      return;
    }
    [self handleResponse:(NSHTTPURLResponse*)response location:location error:error req:req isFormDataReq:false];
  }];
  [downloadTask resume];
}

- (BOOL)isFileDownloadAllowed: (NSString*) ctype originalMimeType:(NSString*)originalMimeType {
    NSDictionary *aInfo = [[SharedUtils shared] getInfoForMimeType:ctype];
    if(aInfo){
      return true;
    }
    return false;
}

-(void)handleResponse:(NSHTTPURLResponse*)response location:(NSURL*)location error:(NSError*)error req:(NSURLRequest*)req isFormDataReq:(BOOL)isFormDataReq{
  BOOL isFileDownloadAllowed = [self isFileDownloadAllowed:response.MIMEType originalMimeType:_mimeType[@"originalMimeType"]];
  if(([response.MIMEType isEqualToString:_mimeType[@"mimeType"]] || [response.MIMEType isEqualToString:_mimeType[@"originalMimeType"]] || [response.MIMEType isEqualToString:_mimeType[@"originalMIMETypeFromResponse"]] || isFileDownloadAllowed || (isFormDataReq && ![response.MIMEType isEqualToString:@"text/html"])) && location){
      if(!_title){
        _title = response.suggestedFilename;
      }
        
        
        NSString *urlOfSource = _mimeType[@"fakeUrlOveride"] ? _mimeType[@"fakeUrlOveride"] : _request.URL.absoluteString;
        
        NSString *aStrTargettedName = [NSString stringWithFormat:@"%@.%@",[self MD5String:urlOfSource],_mimeType[@"fileExtension"]];
        NSString *aStrTarget;
        if(_mimeType[@"forcedGrab"] && [_mimeType[@"forcedGrab"] boolValue]){
          aStrTarget = [NSTemporaryDirectory() stringByAppendingPathComponent:aStrTargettedName];
          NSURL *aURLTarget = [NSURL fileURLWithPath:aStrTarget];
                NSError *err;
          if([[NSFileManager defaultManager]fileExistsAtPath:aURLTarget.path]){
            [[NSFileManager defaultManager] removeItemAtURL:aURLTarget error:nil];
          }
          [[NSFileManager defaultManager] moveItemAtURL:location toURL:aURLTarget error:&err];
        }else
        // pdf download case
        if([_mimeType[@"inCollection"] boolValue]){
          aStrTarget = [NSSearchPathForDirectoriesInDomains(NSDocumentDirectory, NSUserDomainMask, YES).lastObject stringByAppendingPathComponent:aStrTargettedName];
          NSURL *aURLTarget = [NSURL fileURLWithPath:aStrTarget];
                NSError *err;
          [[NSFileManager defaultManager] moveItemAtURL:location toURL:aURLTarget error:&err];
        }else{
          // other file download case
          aStrTarget = [NSTemporaryDirectory() stringByAppendingPathComponent:aStrTargettedName];
          NSURL *aURLTarget = [NSURL fileURLWithPath:aStrTarget];
          NSError *err;
          [[NSFileManager defaultManager] moveItemAtURL:location toURL:aURLTarget error:&err];
  //        aStrTarget = [NSSearchPathForDirectoriesInDomains(NSCachesDirectory, NSUserDomainMask, YES).lastObject stringByAppendingPathComponent:aStrTargettedName];
        }
        if(_downloadHandler){
          if([response.MIMEType isEqualToString:_mimeType[@"mimeType"]] || [response.MIMEType isEqualToString:_mimeType[@"originalMimeType"]] || [response.MIMEType isEqualToString:_mimeType[@"originalMIMETypeFromResponse"]] || isFileDownloadAllowed || (isFormDataReq && ![response.MIMEType isEqualToString:@"text/html"])){
            _downloadHandler(response.MIMEType,_request,self,response,nil,aStrTarget,_mimeType);
          }else{
            NSError *aErrCustom = [NSError errorWithDomain:@"FILE MIME MISMATCH" code:404 userInfo:[(NSHTTPURLResponse*)response allHeaderFields]];
            if(isFormDataReq){
                _downloadHandler(nil,req,self,nil,error,nil,self.mimeType);
            }else{
                [self downloadPDFOfRequest:req retrying:YES error:aErrCustom];
            }
          }
        }
      }else{
        NSLog(@"%@",location);
        NSError *aErrCustom = [NSError errorWithDomain:@"LOCAL LOC MISSING" code:404 userInfo:[(NSHTTPURLResponse*)response allHeaderFields]];
        if(isFormDataReq){
            _downloadHandler(nil,req,self,nil,error,nil,self.mimeType);
        }else{
            [self downloadPDFOfRequest:req retrying:YES error:aErrCustom];
        }
      }
}

- (NSString *)MD5String:(NSString*)str {
  const char * pointer = str.UTF8String;
  unsigned char md5Buffer[CC_MD5_DIGEST_LENGTH];

  CC_MD5(pointer, (CC_LONG)strlen(pointer), md5Buffer);

  NSMutableString * string = [NSMutableString stringWithCapacity:CC_MD5_DIGEST_LENGTH * 2];
  for (int i = 0; i < CC_MD5_DIGEST_LENGTH; i++) {
    [string appendFormat:@"%02x", md5Buffer[i]];
  }
  return string;
}


#pragma mark - Content-type: application/x-www-form-urlencoded

- (void)addFormDataWithParameters:(NSDictionary *)parameters toURLRequest:(NSMutableURLRequest *)request
{
    [request setValue:@"application/x-www-form-urlencoded" forHTTPHeaderField:@"Content-type"];
    NSString *query = [self joinQueryWithDictionary:parameters];
    request.HTTPBody = [query dataUsingEncoding:NSUTF8StringEncoding];
}


#pragma mark - Content-type: multipart/form-data

- (void)addMultipartDataWithParameters:(NSDictionary *)parameters toURLRequest:(NSMutableURLRequest *)request
{
    NSString *boundary = nil;
    NSData *post = [self multipartDataWithParameters:parameters boundary:&boundary];
    [request setValue:[@"multipart/form-data; boundary=" stringByAppendingString:boundary] forHTTPHeaderField:@"Content-type"];
    request.HTTPBody = post;
}

- (NSData *)multipartDataWithParameters:(NSDictionary *)parameters boundary:(NSString **)boundary
{
    NSMutableData *result = [[NSMutableData alloc] init];
    if (boundary && !*boundary) {
        char buffer[32];
        for (NSUInteger i = 0; i < 32; i++) buffer[i] = "0123456789ABCDEF"[rand() % 16];
        NSString *random = [[NSString alloc] initWithBytes:buffer length:32 encoding:NSASCIIStringEncoding];
        *boundary = [NSString stringWithFormat:@"MyApp--%@", random];
    }
    NSData *newline = [@"\r\n" dataUsingEncoding:NSUTF8StringEncoding];
    NSData *boundaryData = [[NSString stringWithFormat:@"--%@\r\n", boundary ? *boundary : @""] dataUsingEncoding:NSUTF8StringEncoding];
    
    for (NSArray *pair in [self flatten:parameters]) {
        [result appendData:boundaryData];
        [self appendToMultipartData:result key:pair[0] value:pair[1]];
        [result appendData:newline];
    }
    NSString *end = [NSString stringWithFormat:@"--%@--\r\n", boundary ? *boundary : @""];
    [result appendData:[end dataUsingEncoding:NSUTF8StringEncoding]];
    return result;
}

- (void)appendToMultipartData:(NSMutableData *)data key:(NSString *)key value:(id)value
{
    if ([value isKindOfClass:NSData.class]) {
        NSString *name = key;
        if ([key rangeOfString:@"%2F"].length) {
            NSRange r = [name rangeOfString:@"%2F"];
            key = [key substringFromIndex:r.location + r.length];
            name = [name substringToIndex:r.location];
        }
        NSString *string = [NSString stringWithFormat:@"Content-Disposition: form-data; name=\"%@\"; filename=\"%@\"\r\nContent-Type: application/octet-stream\r\n\r\n", name, key];
        [data appendData:[string dataUsingEncoding:NSUTF8StringEncoding]];
        [data appendData:value];
    } else {
        NSString *string = [NSString stringWithFormat:@"Content-Disposition: form-data; name=\"%@\"\r\n\r\n%@", key, value];
        [data appendData:[string dataUsingEncoding:NSUTF8StringEncoding]];
    }
}


#pragma mark - URL

- (NSString *)urlWithBase:(NSString *)root path:(NSArray *)path query:(NSDictionary *)query
{
    NSMutableString *result = [[NSMutableString alloc] initWithString:root];
    if (path) {
        if (![result hasSuffix:@"/"]) [result appendString:@"/"];
        [result appendString:[self joinPathWithArray:path]];
    }
    if (query) {
        if (![result rangeOfString:@"?"].length) [result appendString:@"?"];
        else if (![result hasSuffix:@"?"] && ![result hasSuffix:@"&"]) [result appendString:@"&"];
        [result appendString:[self joinQueryWithDictionary:query]];
    }
    return result;
}

- (NSString *)joinPathWithArray:(NSArray *)array
{
    NSMutableString *result = [[NSMutableString alloc] init];
    for (id component in array) {
        if (result.length) [result appendString:@"/"];
        [result appendString:[self escape:[component description]]];
    }
    return result;
}

- (NSString *)joinQueryWithDictionary:(NSDictionary *)dictionary
{
    NSMutableString *result = [[NSMutableString alloc] init];
    for (NSArray *pair in [self flatten:dictionary]) {
        if (result.length) [result appendString:@"&"];
        [result appendString:pair[0]];
        [result appendString:@"="];
        [result appendString:[self escape:[pair[1] description]]];
    }
    return result;
}

- (NSDictionary *)splitQueryWithString:(NSString *)string {
    NSMutableDictionary *result = [NSMutableDictionary dictionary];
    for (NSString *pair in [string componentsSeparatedByString:@"&"]) {
        NSRange r = [pair rangeOfString:@"="];
        if (r.location == NSNotFound) {
            [result setObject:@"" forKey:[self unescape:pair]];
        } else {
            NSString *value = [self unescape:[pair substringFromIndex:r.location + r.length]];
            [result setObject:value forKey:[self unescape:[pair substringToIndex:r.location]]];
        }
    }
    return result;
}


#pragma mark - Helpers

- (NSString *)unescape:(NSString *)string
{
    return CFBridgingRelease(CFURLCreateStringByReplacingPercentEscapesUsingEncoding(NULL, (__bridge CFStringRef)string, CFSTR(""), kCFStringEncodingUTF8));
}

- (NSString *)escape:(NSString *)string
{
    return CFBridgingRelease(CFURLCreateStringByAddingPercentEscapes(NULL, (__bridge CFStringRef)string, NULL, CFSTR("*'();:@&=+$,/?!%#[]"), kCFStringEncodingUTF8));
}

- (NSArray *)flatten:(NSDictionary *)dictionary
{
    NSMutableArray *result = [NSMutableArray arrayWithCapacity:dictionary.count];
    NSArray *keys = [dictionary.allKeys sortedArrayUsingSelector:@selector(compare:)];
    for (NSString *key in keys) {
        id value = [dictionary objectForKey:key];
        if ([value isKindOfClass:NSArray.class] || [value isKindOfClass:NSSet.class]) {
            NSString *k = [[self escape:key] stringByAppendingString:@"[]"];
            for (id v in value) {
                [result addObject:@[k, v]];
            }
        } else if ([value isKindOfClass:NSDictionary.class]) {
            for (NSString *k in value) {
                NSString *kk = [[self escape:key] stringByAppendingFormat:@"[%@]", [self escape:k]];
                [result addObject:@[kk, [value valueForKey:k]]];
            }
        } else {
            [result addObject:@[[self escape:key], value]];
        }
    }
    return result;
}




@end
