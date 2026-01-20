package com.eclat.myloft;

import android.app.Activity;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.net.ConnectivityManager;
import android.net.LinkProperties;
import android.net.Network;
import android.net.VpnService;
import android.os.Build;

import androidx.annotation.RequiresApi;
import androidx.localbroadcastmanager.content.LocalBroadcastManager;

import com.eclat.myloft.netguard.ServiceSinkhole;
import com.facebook.react.bridge.ActivityEventListener;
import com.facebook.react.bridge.BaseActivityEventListener;
import com.facebook.react.bridge.LifecycleEventListener;
import com.facebook.react.bridge.Promise;
import com.facebook.react.bridge.ReactApplicationContext;
import com.facebook.react.bridge.ReactContext;
import com.facebook.react.bridge.ReactContextBaseJavaModule;
import com.facebook.react.bridge.ReactMethod;
import com.facebook.react.bridge.ReadableArray;
import com.facebook.react.modules.core.DeviceEventManagerModule;

import java.util.ArrayList;
import java.util.Objects;

public class VPNModule extends ReactContextBaseJavaModule {

    private ReactContext mReactContext;
    private static final int REQUEST_VPN = 1;
    private Promise configPromise;
    private String aProxyIP;
    private int aProxyPort;
    private String aProxyAuth;
    private ReadableArray aWhitelistedDomains;
    private boolean aShouldUseNetworkDNS;
    private boolean isAppForeground = true;

    public VPNModule(ReactApplicationContext reactContext) {
        super(reactContext);
        this.mReactContext = reactContext;

        // Add the listener for `onActivityResult`
//        reactContext.addActivityEventListener(mActivityEventListener);
        LocalBroadcastManager localBroadcastManager = LocalBroadcastManager.getInstance(reactContext);
        localBroadcastManager.registerReceiver(mLocalBroadcastReceiver, new IntentFilter("vpn-connection-event"));
//        reactContext.addLifecycleEventListener(mLifecycleEventListener);
    }

    @Override
    public String getName() {
        return "VPNModule";
    }

    //  To check if VPN is configured or not
    @ReactMethod
    void isVPNConfigured(Promise promise) {
//        System.out.println("is vpn configured called");
        final Intent prepare = VpnService.prepare(mReactContext);
        if (prepare == null) {
            promise.resolve(true);
        } else {
            promise.resolve(false);
        }
    }

    //  To stop VPN service
    @ReactMethod
    void stopVPN(Promise promise) {
//        System.out.println("stop VPN called");
        ServiceSinkhole.stop("switch off", mReactContext, false);
    }

    //  For configuring VPN by providing all required info
    @ReactMethod
    void configureVPN(String proxyIP, int proxyPort, String proxyAuth, ReadableArray whitelistedDomains, boolean shouldUseNetworkDNS, Promise promise) {
//        System.out.println("configure vpn called");
        configPromise = promise;
        aProxyIP = proxyIP;
        aProxyPort = proxyPort;
        aProxyAuth = proxyAuth;
        aWhitelistedDomains = whitelistedDomains;
        aShouldUseNetworkDNS = shouldUseNetworkDNS;

        Activity currentActivity = getCurrentActivity();
        final Intent prepare = VpnService.prepare(mReactContext);
        if (prepare == null) {
//            System.out.println("vpn service prepare done");
            configPromise.resolve(true);
//            mActivityEventListener.onActivityResult(currentActivity, REQUEST_VPN, Activity.RESULT_OK, null);
        } else {
//            System.out.println("vpn service not null");
            currentActivity.startActivityForResult(prepare, REQUEST_VPN);
        }

    }

    @ReactMethod
    void updateVPN(String proxyIP, int proxyPort, String proxyAuth, ReadableArray whitelistedDomains, boolean shouldUseNetworkDNS, Promise promise) {
//        System.out.println("update vpn called");

        ArrayList<Object> list = whitelistedDomains.toArrayList();
        ArrayList<String> strings = new ArrayList<>(list.size());
        for (Object object : list) {
            strings.add(Objects.toString(object, null));
        }

        // TODO: pass all the info to service sink hole
        ServiceSinkhole.updateProxyDetails(proxyIP, proxyPort, proxyAuth, strings, shouldUseNetworkDNS, mReactContext);
    }

//    private final ActivityEventListener mActivityEventListener = new BaseActivityEventListener() {
//        @Override
//        public void onActivityResult(Activity activity, int requestCode, int resultCode, Intent data) {
//            super.onActivityResult(activity, requestCode, resultCode, data);
////            System.out.println("on activity result: " + resultCode);
//            if (requestCode == REQUEST_VPN && resultCode == Activity.RESULT_OK && isAppForeground) {
////                System.out.println("service sink hole start called");
//                configPromise.resolve(true);
//                ServiceSinkhole.start("prepared", mReactContext);
//
//                ArrayList<Object> list = aWhitelistedDomains.toArrayList();
//                ArrayList<String> domainsArray = new ArrayList<>(list.size());
//                for (Object object : list) {
//                    domainsArray.add(Objects.toString(object, null));
//                }
//
//                ServiceSinkhole.updateProxyDetails(aProxyIP, aProxyPort, aProxyAuth, domainsArray, aShouldUseNetworkDNS, mReactContext);
//            } else {
//                if (configPromise != null) {
//                    configPromise.resolve(false);
//                }
//            }
//        }
//    };

    private BroadcastReceiver mLocalBroadcastReceiver = new BroadcastReceiver() {
        @Override
        public void onReceive(Context context, Intent intent) {
            // System.out.println("received broadcast vpn connection event");
            mReactContext.getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter.class)
                    .emit("VPNConnectionEvent", "vpn is connected");
        }
    };

//    private final LifecycleEventListener mLifecycleEventListener = new LifecycleEventListener() {
//        @Override
//        public void onHostResume() {
//            // System.out.println("vpn on host resume");
//            isAppForeground = true;
//        }
//
//        @Override
//        public void onHostPause() {
//            // System.out.println("vpn on host pause");
//            isAppForeground = false;
//            ServiceSinkhole.stop("switch off", mReactContext, false);
//        }
//
//        @Override
//        public void onHostDestroy() {
//            // System.out.println("vpn on host destroy");
//            isAppForeground = false;
//            ServiceSinkhole.stop("switch off", mReactContext, false);
//        }
//    };

    //    To checkc if private DNS is on or not
    @RequiresApi(api = Build.VERSION_CODES.P)
    @ReactMethod
    private void isPrivateDNSMode(Promise promise) {
        if (Build.VERSION.SDK_INT >= 28) {
            try {
                ConnectivityManager cm = (ConnectivityManager) mReactContext.getSystemService(Context.CONNECTIVITY_SERVICE);
                Network an = cm.getActiveNetwork();
                LinkProperties lp = cm.getLinkProperties(an);
                promise.resolve(lp.isPrivateDnsActive());
            } catch (Exception e) {
                promise.resolve(false);
            }
        } else {
            promise.resolve(false);
        }
    }
}