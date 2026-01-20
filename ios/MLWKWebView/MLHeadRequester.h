//
//  MLHeadRequester.h
//  MyLOFT
//
//  Created by Mrugrajsinh Vansadia on 28/09/18.
//  Copyright © 2018 Eclat Engineering. All rights reserved.
//

#import <Foundation/Foundation.h>

NS_ASSUME_NONNULL_BEGIN
typedef void(^RequestCompletion)(NSString* _Nullable mimeType, NSURLRequest *req,id requester,NSURLResponse* _Nullable res,NSError* _Nullable err,NSString* _Nullable savedAt, NSDictionary* _Nullable mimeInfo);
@interface MLHeadRequester : NSObject{
  NSInteger trialCount;
}
@property(nonatomic,strong)RequestCompletion completionHandler;
@property(nonatomic,strong)RequestCompletion downloadHandler;
@property(nonatomic,strong)NSURLRequest *request;
@property(nonatomic,strong)NSString *title;
@property(nonatomic,strong)NSDictionary *mimeType;

-(void)downloadPDFOfRequest:(NSURLRequest*)req retrying:(BOOL)isRetrying error:(NSError* _Nullable)err;
+(instancetype)requestHeadForRequest:(NSURLRequest*)aReq completion:(RequestCompletion)completion  downloadCompletion:(RequestCompletion)aDownloadHandler;
+(instancetype)downloadWithRequest:(NSURLRequest*)aReq mimeType:(NSDictionary*)mimeInfo downloadCompletion:(RequestCompletion)aDownloadHandler;
+(instancetype)downloadWithRequest:(NSMutableURLRequest*)aReq mimeType:(NSDictionary*)mimeInfo downloadCompletion:(RequestCompletion)aDownloadHandler formDataReq:(BOOL)isFormDataReq formData:(NSDictionary*)formData;
-(void)checkHeadForRequest:(NSURLRequest*)req completion:(RequestCompletion)completion downloadCompletion:(RequestCompletion)aDownloadHandler;
@end

NS_ASSUME_NONNULL_END
