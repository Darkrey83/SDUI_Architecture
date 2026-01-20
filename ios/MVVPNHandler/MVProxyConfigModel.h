// To parse this JSON:
//
//   NSError *error;
//   MVProxyConfigModel *proxyConfigModel = [MVProxyConfigModel fromJSON:json encoding:NSUTF8Encoding error:&error];

#import <Foundation/Foundation.h>

@class MVProxyConfigModel;

NS_ASSUME_NONNULL_BEGIN

#pragma mark - Object interfaces

@interface MVProxyConfigModel : NSObject
@property (nonatomic, copy)   NSString *instituteID;
@property (nonatomic, copy)   NSString *proxyHost;
@property (nonatomic, assign) NSInteger proxyPort;
@property (nonatomic, copy)   NSString *proxyPass;
@property (nonatomic, copy)   NSString *proxyUser;
@property (nonatomic, copy)   NSArray<NSString *> *whiteListDomains;
@property (nonatomic, assign) BOOL isOnCampus;

+ (_Nullable instancetype)fromJSON:(NSString *)json encoding:(NSStringEncoding)encoding error:(NSError *_Nullable *)error;
+ (_Nullable instancetype)fromData:(NSData *)data error:(NSError *_Nullable *)error;
- (NSString *_Nullable)toJSON:(NSStringEncoding)encoding error:(NSError *_Nullable *)error;
- (NSData *_Nullable)toData:(NSError *_Nullable *)error;
+ (instancetype)fromJSONDictionary:(NSDictionary *)dict;
@end

NS_ASSUME_NONNULL_END
