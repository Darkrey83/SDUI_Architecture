//
//  SharedFileHandler.m
//  MyLOFT
//
//  Created by Mrugrajsinh Vansadia on 30/04/19.
//  Copyright © 2019 Facebook. All rights reserved.
//

#import "SharedFileHandler.h"
static SharedFileHandler *sharedObj = nil;

@implementation SharedFileHandler
+(instancetype)shared{
  if(!sharedObj){
    sharedObj = [[SharedFileHandler alloc]init];
  }
  return sharedObj;
}
-(void)openFileHanlderWithURL:(NSURL*)url createIfNeeded:(BOOL)createIfNeeded{
  if(_fileHandle){
    [_fileHandle closeFile];
    _fileHandle = nil;
  }
  if(![[NSFileManager defaultManager] fileExistsAtPath:url.path]){
    if(createIfNeeded){
      [[NSFileManager defaultManager]createFileAtPath:url.path contents:[@"" dataUsingEncoding:NSUTF8StringEncoding] attributes:nil];
    }else{
        return;
    }
  }
  _fileHandle = [NSFileHandle fileHandleForWritingToURL:url error:nil];
  
}
-(void)writeToFile:(NSString *)str{
  if(!_fileHandle){
    return;
  }
  [_fileHandle seekToEndOfFile];
  [_fileHandle writeData:[[@"\n" stringByAppendingString:str] dataUsingEncoding:NSUTF8StringEncoding]];
}
-(void)writeJSONObjectToFile:(NSDictionary*)aDict{
  if(!_fileHandle){
    return;
  }
  NSData *aData = [NSJSONSerialization dataWithJSONObject:aDict options:NSJSONWritingSortedKeys error:nil];
  [_fileHandle seekToEndOfFile];
  [_fileHandle writeData:[@"\n" dataUsingEncoding:NSUTF8StringEncoding]];
  [_fileHandle writeData:aData];
}
-(void)close{
  if(!_fileHandle){
    return;
  }
  [_fileHandle closeFile];
}
@end
