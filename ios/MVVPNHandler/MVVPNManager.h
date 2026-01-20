//
//  MVVPNManager.h
//  MyLOFT
//
//  Created by Mrugrajsinh Vansadia  on 10/12/18
//  Copyright (c) 2018 Eclat Engineering Pvt Ltd. All rights reserved.
//

#import <Foundation/Foundation.h>
#import <NetworkExtension/NetworkExtension.h>
#import "MVProxyConfigModel.h"
#import <MMWormhole/MMWormhole.h>
NS_ASSUME_NONNULL_BEGIN

typedef void(^RestartHandler)(void);
typedef void(^BooleanHandler)(BOOL);

typedef enum : NSUInteger {
  MLVPNStatusON,
  MLVPNStatusOFF,
  MLVPNStatusConnecting,
  MLVPNStatusDisconnecting
} MLVPNStatus;

@interface MVVPNManager : NSObject{
  BOOL isConnectionMadeOnce;
  BOOL observerAdded;
  NSTimeInterval lastPingInterval;
  BOOL isCreatingVPNManager;
  NSTimeInterval vpnStartTimeStamp;
}
@property(nonatomic,strong, nullable)NSTimer *gblTimer;;
@property(nonatomic,assign) MLVPNStatus vpnStatus;
@property(nonatomic,strong) NETunnelProviderManager *vpnManager;
@property(nonatomic,strong,nullable) id observerObj;
@property(nonatomic,strong,nullable) RestartHandler prefChangeHandler;
@property(nonatomic,strong) MVProxyConfigModel *proxyConfig;
@property(nonatomic,strong) MMWormhole *wormhole;
@property(nonatomic,strong) id helperObject;
@property(nonatomic,assign) BOOL isExtension;
@property(nonatomic,strong,nullable)BooleanHandler vpnStatusResolverBlock;
//-(void)connectFromExtension:(NSString*)aToken;
-(void)startTimer;
-(void)setProxyConfigWithLoad;
+(instancetype)sharedManager;
-(void)connect;
-(void)disconnect;
-(void)checkForPermission;
-(void)checkIfVPNConnected;
-(void)addVPNConfiguration:(BooleanHandler)handler;
-(void)checkIfVPNConfigAdded:(BooleanHandler)handler;
-(void)setOnCampusFlag:(BOOL)isOnCampus;
-(void)appDidEnterBackground:(NSNotification*)aNotification;
-(void)appWillTerminate:(NSNotification*)aNotification;
-(void)appWillEnterForeground:(NSNotification*)aNotification;
//-(void)startVPN;
//-(void)stopVPN;
//-(void)restartVPN;
//-(void)initializeConfig;
@end

NS_ASSUME_NONNULL_END
