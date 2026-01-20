//
//  ShareCallbackDelegate.h
//  MyApp
//
//  Created by Mrugrajsinh Vansadia on 08/06/17.
//
//
#import "MLTagModel.h"

typedef void(^TagsCompletion)(id data);

@protocol ShareCallbackDelegate <NSObject>
-(void)shareDidCancelled;
-(void)shareDidCompletedSuccessfullyWithTags:(NSArray<MLTagModel*>*)selectedTags deletedIds:(NSArray*)arrDeleted;
-(void)shareFetchTags:(TagsCompletion)completion;
@end
