//
//  SharedFileHandler.h
//  MyLOFT
//
//  Created by Mrugrajsinh Vansadia on 30/04/19.
//  Copyright © 2019 Facebook. All rights reserved.
//

#import <Foundation/Foundation.h>

NS_ASSUME_NONNULL_BEGIN

@interface SharedFileHandler : NSObject
@property(nonatomic,strong)NSFileHandle *fileHandle;
+(instancetype)shared;
-(void)openFileHanlderWithURL:(NSURL*)url createIfNeeded:(BOOL)createIfNeeded;
-(void)writeToFile:(NSString *)str;
-(void)writeJSONObjectToFile:(NSDictionary*)aDict;
-(void)close;
@end

NS_ASSUME_NONNULL_END
