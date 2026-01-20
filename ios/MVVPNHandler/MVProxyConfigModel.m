#import "MVProxyConfigModel.h"

// Shorthand for simple blocks
#define λ(decl, expr) (^(decl) { return (expr); })

// nil → NSNull conversion for JSON dictionaries
static id NSNullify(id _Nullable x) {
    return (x == nil || x == NSNull.null) ? NSNull.null : x;
}

NS_ASSUME_NONNULL_BEGIN

#pragma mark - Private model interfaces

@interface MVProxyConfigModel (JSONConversion)
+ (instancetype)fromJSONDictionary:(NSDictionary *)dict;
- (NSDictionary *)JSONDictionary;
@end

static id map(id collection, id (^f)(id value)) {
    id result = nil;
    if ([collection isKindOfClass:NSArray.class]) {
        result = [NSMutableArray arrayWithCapacity:[collection count]];
        for (id x in collection) [result addObject:f(x)];
    } else if ([collection isKindOfClass:NSDictionary.class]) {
        result = [NSMutableDictionary dictionaryWithCapacity:[collection count]];
        for (id key in collection) [result setObject:f([collection objectForKey:key]) forKey:key];
    }
    return result;
}

#pragma mark - JSON serialization

MVProxyConfigModel *_Nullable MVProxyConfigModelFromData(NSData *data, NSError **error)
{
    @try {
        id json = [NSJSONSerialization JSONObjectWithData:data options:NSJSONReadingAllowFragments error:error];
        return *error ? nil : [MVProxyConfigModel fromJSONDictionary:json];
    } @catch (NSException *exception) {
        *error = [NSError errorWithDomain:@"JSONSerialization" code:-1 userInfo:@{ @"exception": exception }];
        return nil;
    }
}

MVProxyConfigModel *_Nullable MVProxyConfigModelFromJSON(NSString *json, NSStringEncoding encoding, NSError **error)
{
    return MVProxyConfigModelFromData([json dataUsingEncoding:encoding], error);
}

NSData *_Nullable MVProxyConfigModelToData(MVProxyConfigModel *proxyConfigModel, NSError *error)
{
    @try {
        id json = [proxyConfigModel JSONDictionary];
        NSData *data = [NSJSONSerialization dataWithJSONObject:json options:kNilOptions error:&error];
        return error ? nil : data;
    } @catch (NSException *exception) {
        error = [NSError errorWithDomain:@"JSONSerialization" code:-1 userInfo:@{ @"exception": exception }];
        return nil;
    }
}

NSString *_Nullable MVProxyConfigModelToJSON(MVProxyConfigModel *proxyConfigModel, NSStringEncoding encoding, NSError *error)
{
    NSData *data = MVProxyConfigModelToData(proxyConfigModel, error);
    return data ? [[NSString alloc] initWithData:data encoding:encoding] : nil;
}

@implementation MVProxyConfigModel
+ (NSDictionary<NSString *, NSString *> *)properties
{
    static NSDictionary<NSString *, NSString *> *properties;
    return properties = properties ? properties : @{
        @"instituteId": @"instituteID",
        @"proxyHost": @"proxyHost",
        @"proxyPort": @"proxyPort",
        @"proxyPass": @"proxyPass",
        @"proxyUser": @"proxyUser",
        @"whiteListDomains": @"whiteListDomains",
        @"isOnCampus": @"isOnCampus"
    };
}

+ (_Nullable instancetype)fromData:(NSData *)data error:(NSError *_Nullable *)error
{
    return MVProxyConfigModelFromData(data, error);
}

+ (_Nullable instancetype)fromJSON:(NSString *)json encoding:(NSStringEncoding)encoding error:(NSError *_Nullable *)error
{
    return MVProxyConfigModelFromJSON(json, encoding, error);
}

+ (instancetype)fromJSONDictionary:(NSDictionary *)dict
{
    return dict ? [[MVProxyConfigModel alloc] initWithJSONDictionary:dict] : nil;
}

- (instancetype)initWithJSONDictionary:(NSDictionary *)dict
{
    if (self = [super init]) {
        [self setValuesForKeysWithDictionary:dict];
    }
    return self;
}

- (void)setValue:(nullable id)value forKey:(NSString *)key
{
    id resolved = MVProxyConfigModel.properties[key];
    if (resolved) [super setValue:value forKey:resolved];
}

- (NSDictionary *)JSONDictionary
{
    id dict = [[self dictionaryWithValuesForKeys:MVProxyConfigModel.properties.allValues] mutableCopy];

    // Rewrite property names that differ in JSON
    for (id jsonName in MVProxyConfigModel.properties) {
        id propertyName = MVProxyConfigModel.properties[jsonName];
        if (![jsonName isEqualToString:propertyName]) {
            dict[jsonName] = dict[propertyName];
            [dict removeObjectForKey:propertyName];
        }
    }

    return dict;
}

- (NSData *_Nullable)toData:(NSError * _Nullable )error
{
    return MVProxyConfigModelToData(self, error);
}

- (NSString *_Nullable)toJSON:(NSStringEncoding)encoding error:(NSError *_Nullable )error
{
    return MVProxyConfigModelToJSON(self, encoding, error);
}
@end

NS_ASSUME_NONNULL_END
