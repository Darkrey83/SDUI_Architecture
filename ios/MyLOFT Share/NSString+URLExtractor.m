//
//  NSString+URLExtractor.m
//  MyApp
//
//  Created by Mrugrajsinh Vansadia on 13/06/17.
//
//

#import "NSString+URLExtractor.h"
#import <CommonCrypto/CommonDigest.h>

@implementation NSString (URLExtractor)
-(NSArray*)extractUrls{

    NSMutableArray *mutArrUrls = [NSMutableArray array];
    
    NSString *pattern = @"(,|\\.)?\\s+"; // Match a comma not followed by white space.
    NSString *tempSeparator = @"#$#$#$#$"; // You can also just use "|", as long as you are sure it is not in your input.
    
    // Now replace the single commas but not the ones you want to keep
    NSString *cleanedStr = [self stringByReplacingOccurrencesOfString: pattern
                                                           withString: tempSeparator
                                                              options: NSRegularExpressionSearch
                                                                range: NSMakeRange(0, self.length)];
    
    // Now all that is needed is to split the string
    NSArray *result = [cleanedStr componentsSeparatedByString: tempSeparator];
    
    [result enumerateObjectsUsingBlock:^(NSString *strUrl, NSUInteger idx, BOOL * _Nonnull stop) {
            NSDictionary *linkObj = [self getURLLinkObject:strUrl];
            if(linkObj){
                [mutArrUrls addObject:linkObj];
            }
    }];
    
    return mutArrUrls;
}

-(NSArray*)extractAllSupportedUrls{
    
    
    NSMutableArray *mutArrUrls = [NSMutableArray array];
    
    NSString *pattern = @"(,|\\.)?\\s+"; // Match a comma not followed by white space.
    NSString *tempSeparator = @"#$#$#$#$"; // You can also just use "|", as long as you are sure it is not in your input.
    
    // Now replace the single commas but not the ones you want to keep
    NSString *cleanedStr = [self stringByReplacingOccurrencesOfString: pattern
                                                              withString: tempSeparator
                                                                 options: NSRegularExpressionSearch
                                                                   range: NSMakeRange(0, self.length)];
    
    // Now all that is needed is to split the string
    NSArray *result = [cleanedStr componentsSeparatedByString: tempSeparator];
    
    [result enumerateObjectsUsingBlock:^(NSString *strUrl, NSUInteger idx, BOOL * _Nonnull stop) {
        NSDictionary *linkObj = [self getEmailLinkObject:strUrl];
        if(!linkObj){
            linkObj = [self getURLLinkObject:strUrl];
            NSString *aPrevLink = [self stripHTTPFromString:strUrl];
            NSInteger intPhoneIndexIfExist = [mutArrUrls indexOfObjectPassingTest:^BOOL(NSDictionary *obj, NSUInteger idx, BOOL * _Nonnull stop) {
                
                if([[self stripHTTPFromString:obj[@"strLink"]] isEqualToString:aPrevLink]){
                    return YES;
                }else{
                    return NO;
                }
            }];
            if(linkObj && intPhoneIndexIfExist == NSNotFound){
                [mutArrUrls addObject:linkObj];
            }
        }else{
            
            NSInteger intPhoneIndexIfExist = [mutArrUrls indexOfObjectPassingTest:^BOOL(NSDictionary *obj, NSUInteger idx, BOOL * _Nonnull stop) {
                if([obj[@"strLink"] isEqualToString:strUrl]){
                    return YES;
                }else{
                    return NO;
                }
            }];
            
            if(intPhoneIndexIfExist==NSNotFound)
                [mutArrUrls addObject:linkObj];
        }
        
    }];
    
    return mutArrUrls;
}

-(NSString*)stripHTTPFromString:(NSString*)strUrl{
    NSString *aPrevLink = [strUrl stringByReplacingOccurrencesOfString:@"http://" withString:@"" options:NSCaseInsensitiveSearch range:NSMakeRange(0, strUrl.length)];
    aPrevLink = [aPrevLink stringByReplacingOccurrencesOfString:@"https://" withString:@"" options:NSCaseInsensitiveSearch range:NSMakeRange(0, aPrevLink.length)];
    return  aPrevLink;
}

-(NSArray*)extractPhone:(NSString*)strText{
    
    NSString *strPhoneREGEX = @"(?:\\+?(\\d{1,3}))?[-. (]*(\\d{3})[-. )]*(\\d{3})[-. ]*(\\d{4})(?: *x(\\d+))?";
    NSMutableArray *arrPhone   = [self getResultsForRegEx:strPhoneREGEX fromText:strText];
    
    NSMutableArray *aMutArrPhones = [NSMutableArray array];
    
    for (NSString *strUrl in arrPhone) {
        
        NSString *strTrimmedURL = [strUrl stringByTrimmingCharactersInSet:[NSCharacterSet whitespaceCharacterSet]];
        NSDictionary *aLinkModel =@{@"strLink" : strTrimmedURL, @"linkType" : @2};
        [aMutArrPhones addObject:aLinkModel];
    }
    [arrPhone removeAllObjects];
    arrPhone = nil;
    
    return aMutArrPhones;
}
-(NSMutableArray*)getResultsForRegEx:(NSString*)strRegEx fromText:(NSString*)strText{
    
    NSError *error;
    NSRegularExpression *regex = [NSRegularExpression regularExpressionWithPattern:strRegEx
                                                                           options:NSRegularExpressionCaseInsensitive
                                                                             error:&error];
    NSArray *arrayOfAllMatches = [regex matchesInString:strText options:0 range:NSMakeRange(0, [strText length])];
    NSMutableArray *arrayOfURLs = [[NSMutableArray alloc] init];
    
    for (NSTextCheckingResult *match in arrayOfAllMatches) {
        NSString* substringForMatch = [strText substringWithRange:match.range];
        [arrayOfURLs addObject:substringForMatch];
    }
    return arrayOfURLs;
}


-(NSDictionary*)getEmailLinkObject:(NSString*)strUrl{
    NSString *urlRegEx = @"([A-Za-z0-9_\\-\\.\\+])+\\@([A-Za-z0-9_\\-\\.])+\\.([A-Za-z]+)";
    
    NSRegularExpression *aTempRegExp = [NSRegularExpression regularExpressionWithPattern:urlRegEx options:0 error:nil];
    NSArray *aTempArr = [aTempRegExp matchesInString:strUrl options:0 range:NSMakeRange(0, strUrl.length)];
    
    if(aTempArr.count>0){
        
        NSString *strTrimmedURL = [strUrl stringByTrimmingCharactersInSet:[NSCharacterSet whitespaceCharacterSet]];
        NSDictionary *aLinkModel =@{@"strLink" : strTrimmedURL, @"linkType" : @3};
        return aLinkModel;
    }
    return nil;
}

-(NSDictionary*)getURLLinkObject:(NSString*)strUrl{
    
    NSString *urlRegEx =  @"([a-z]|[1-9])\\.(aero|asia|biz|cat|com|coop|edu|gov|info|int|jobs|mil|mobi|museum|name|net|org|pro|tel|travel|ac|ad|ae|af|ag|ai|al|am|an|ao|aq|ar|as|at|au|aw|ax|az|ba|bb|bd|be|bf|bg|bh|bi|bj|bm|bn|bo|br|bs|bt|bv|bw|by|bz|ca|cc|cd|cf|cg|ch|ci|ck|cl|cm|cn|co|cr|cu|cv|cx|cy|cz|cz|de|dj|dk|dm|do|dz|ec|ee|eg|er|es|et|eu|fi|fj|fk|fm|fo|fr|ga|gb|gd|ge|gf|gg|gh|gi|gl|gm|gn|gp|gq|gr|gs|gt|gu|gw|gy|hk|hm|hn|hr|ht|hu|id|ie|il|im|in|io|iq|ir|is|je|jm|jo|jp|ke|kg|kh|ki|km|kn|kp|kr|kw|ky|kz|la|lb|lc|li|lk|lr|ls|lt|lu|lv|ly|ma|mc|md|me|mg|mh|mk|ml|mn|mn|mo|mp|mr|ms|mt|mu|mv|mw|mx|my|mz|na|nc|ne|nf|ng|ni|nl|no|np|nr|nu|nz|nom|pa|pe|pf|pg|ph|pk|pl|pm|pn|pr|ps|pt|pw|py|qa|re|ra|rs|ru|rw|sa|sb|sc|sd|se|sg|sh|si|sj|sj|sk|sl|sm|sn|so|sr|st|su|sv|sy|sz|tc|td|tf|tg|th|tj|tk|tl|tm|tn|to|tp|tr|tt|tv|tw|tz|ua|ug|uk|us|uy|uz|va|vc|ve|vg|vi|vn|vu|wf|ws|ye|yt|yu|za|zm|zw|arpa|design|it)(/|\\?|\\b)";
    
    NSRegularExpression *aTempRegExp = [NSRegularExpression regularExpressionWithPattern:urlRegEx options:0 error:nil];
    NSArray *aTempArr = [aTempRegExp matchesInString:strUrl.lowercaseString options:0 range:NSMakeRange(0, strUrl.length)];
    
    if(aTempArr.count>0){
        NSString *strTrimmedURL = [strUrl stringByTrimmingCharactersInSet:[NSCharacterSet whitespaceCharacterSet]];
        NSDictionary *aLinkModel =@{@"strLink" : strTrimmedURL, @"linkType" : @1};
        return aLinkModel;
    }
    return nil;
}

- (NSString *)MD5String{
    const char *cStr = [self UTF8String];
    unsigned char result[CC_MD5_DIGEST_LENGTH];
    CC_MD5( cStr, (CC_LONG)strlen(cStr), result );
    
    return [NSString stringWithFormat:
            @"%02X%02X%02X%02X%02X%02X%02X%02X%02X%02X%02X%02X%02X%02X%02X%02X",
            result[0], result[1], result[2], result[3],
            result[4], result[5], result[6], result[7],
            result[8], result[9], result[10], result[11],
            result[12], result[13], result[14], result[15]
            ].lowercaseString;
}

@end
