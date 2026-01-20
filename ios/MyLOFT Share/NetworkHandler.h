//
//  NetworkHandler.h
//  MyLOFT Share
//
//  Created by Mrugrajsinh Vansadia on 23/07/18.
//  Copyright © 2018 Eclat Engineering. All rights reserved.
//

#import <Foundation/Foundation.h>

typedef void(^CompletionHandler)(NSDictionary* data,NSError* err);
@interface NetworkHandler : NSObject

-(NSString*)loginToken;
+(instancetype)sharedInstance;
-(void)refreshToken:(CompletionHandler)handler;
-(void)postData:(NSDictionary*)parameters :(CompletionHandler)handler apiName:(NSString*)apiName;
-(void)postRequest:(NSURLRequest*)request withData:(NSDictionary*)parameters :(CompletionHandler)handler;
-(void)callGETWebAPIWithRequest:(NSString*)apiURL completion:(CompletionHandler)handler;
@end
