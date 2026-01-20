#import <UIKit/UIKit.h>
@interface UIView (Toast)

// each makeToast method creates a view and displays it as toast
- (void)makeToast:(NSString *)message presentingView:(UIView*)view;
- (void)makeToast:(NSString *)message duration:(NSTimeInterval)interval position:(id)position presentingView:(UIView*)view;
- (void)makeToast:(NSString *)message
         duration:(NSTimeInterval)duration
         position:(id)position addPixelsY:(int)addPixelsY
             data:(NSDictionary*)_data
          styling:(NSDictionary*)_styling
       callbackId:(NSString *)_callbackId
   presentingView:(UIView*)view;
- (void)makeToast:(NSString *)message duration:(NSTimeInterval)interval position:(id)position image:(UIImage *)image presentingView:(UIView*)view;
- (void)makeToast:(NSString *)message duration:(NSTimeInterval)interval position:(id)position title:(NSString *)title presentingView:(UIView*)view;
- (void)makeToast:(NSString *)message duration:(NSTimeInterval)interval position:(id)position title:(NSString *)title image:(UIImage *)image presentingView:(UIView*)view;

- (void)hideToast;

// displays toast with an activity spinner
- (void)makeToastActivity;
- (void)makeToastActivity:(id)position;
- (void)hideToastActivity;

// the showToast methods display any view as toast
- (void)ext_showToast:(UIView *)toast presentingView:(UIView*)view;
- (void)ext_showToast:(UIView *)toast duration:(NSTimeInterval)duration position:(id)point addedPixelsY:(int) addPixelsY presentingView:(UIView*)v;
- (void)ext_showToast:(UIView *)toast duration:(NSTimeInterval)duration position:(id)point presentingView:(UIView*)view;

@end
