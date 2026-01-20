import { Platform } from 'react-native';
import * as varProvider from './VarProvider';
import * as dataProvider from './DataProvider';
import * as conProvider from './ConProvider';
import NativeReachabilityModule from '../components/NativeReachabilityModule';
import VPNModule from '../components/VPNModule';
import NetInfo from "@react-native-community/netinfo";
import { httpErrors } from '../config/httpErrors';
import { translate } from '../locales/i18n';
import Orientation from 'react-native-orientation-locker';
import { isTablet } from 'react-native-device-info';
import * as chatBotProvider from './ChatBotProvider';
import { TriggerKeys } from './defaultTriggers';

export var isConnected, connectionType, connectionListener, delayTime = null;

export function initConnection() {
  isConnected = true;
  if (Platform.OS == "ios") {
    initiOSConnection();
  } else {
    initAndroidConnection();
  }
}

function initiOSConnection() {
  connectionListener = NativeReachabilityModule.eventEmitter.addListener('ReachabilityEvent', (data) => {
    connectionType = data.isReachableViaWifi ? "wifi" : "other";
    if (data.isReachable != 1) {
      isConnected = false;
    }
    else {
      isConnected = true;

      //get oncampus-offcampus status from the api and set the proxy accordingly
      iosOnCampusProxy(false);

      // initialize sync process when internet gets connected
      if (varProvider.loginFlag) {
        if (!varProvider.isSyncInProgress) {
          dataProvider.initSync();
        }
      }
    }
    if (varProvider.connectionObserver) {
      varProvider.connectionObserver.next();
    }
  });
  NativeReachabilityModule.initReachabilityWithHost("www.google.com");
}

async function iosOnCampusProxy(isRetried) {
  const shouldCheckVPN = await conProvider.useShouldCheckVPNFlag();
  conProvider.getProxyTypeGraph().then((resData) => {
    var isOnCampus = (resData.type == "ON_CAMPUS");
    //if oncampus then disable the proxy
    if (shouldCheckVPN)
      NativeReachabilityModule.updateCampusStatus(varProvider.allowUserstoManageValue ? false : isOnCampus);
  }).catch(() => {
    if (!isRetried) {
      iosOnCampusProxy(true);
    } else {
      if (shouldCheckVPN)
        //query failed two times so as fallback set the proxy
        NativeReachabilityModule.updateCampusStatus(false);
    }
  });
}

export function reInitConnectionListener() {
  if (connectionListener) {
    connectionListener.remove();
    initiOSConnection();
  }
}


function initAndroidConnection() {
  function handleFirstConnectivityChange(connectionInfo) {
    // added below if condition to fix issue where it returns true for isConnected when VPN is connected even if interenet is off
    if (connectionInfo.type != "vpn") {
      if (delayTime) {
        clearTimeout(delayTime);
      }
      delayTime = setTimeout(() => {
        // console.log('First change, type: ' + connectionInfo.type + ', isConnected: ' + connectionInfo.isConnected);
        connectionType = connectionInfo.type;
        if (connectionInfo.isConnected) {
          isConnected = true;

          //get oncampus-offcampus status from the api and set the proxy accordingly
          androidOnCampusProxy(false);

          // initialize sync process when internet gets connected
          if (varProvider.loginFlag) {
            if (!varProvider.isSyncInProgress) {
              dataProvider.initSync();
            }
          }
        }
        else {
          isConnected = false;
        }
        if (varProvider.connectionObserver) {
          varProvider.connectionObserver.next();
        }
      }, 2000);
    } else {
      if (!connectionInfo.details.carrier || !connectionInfo.isWifiEnabled) {
        isConnected = false
        if (varProvider.connectionObserver) {
          varProvider.connectionObserver.next();
        }
      }
    }
  }

  NetInfo.addEventListener(handleFirstConnectivityChange);
}

async function androidOnCampusProxy(isRetried) {
  const shouldCheckVPN = await conProvider.useShouldCheckVPNFlag();
  conProvider.getProxyTypeGraph().then((resData) => {
    var isOnCampus = (resData.type == "ON_CAMPUS");
    //if oncampus then disable the proxy
    if (isOnCampus && !varProvider.allowUserstoManageValue) {
      // VPNModule.stopVPN();
    } else if (varProvider.loginFlag && shouldCheckVPN) {
      // conProvider.updateProxyDetailsForAndroid(false);
    }
  }).catch(() => {
    if (!isRetried) {
      androidOnCampusProxy(true);
    } else if (varProvider.loginFlag && shouldCheckVPN) {
      //query failed two times so as fallback set the proxy
      // conProvider.updateProxyDetailsForAndroid(false);
    }
  });
}

export function isConnectedFun() {
  if (!isConnected) {
    setTimeout(() => {
      manuallyFetchConnectionInfo();
    }, 0);
  }
  return isConnected;
}

export function manuallyFetchConnectionInfo() {
  NetInfo.fetch().then((connectionInfo) => {
    // console.log('Initial, type: ' + connectionInfo.type + ', isConnected: ' + connectionInfo.isConnected);
    // added below if condition to fix issue where it returns true for isConnected when VPN is connected even if interenet is off
    if (connectionInfo.type != "vpn") {
      connectionType = connectionInfo.type;
      isConnected = connectionInfo.isConnected
    } else {
      if (Platform.OS == "android" && (!connectionInfo.details.carrier || !connectionInfo.isWifiEnabled)) {
        isConnected = false
      }
    }
  });
}

export function getGraphError(error) {
  var graphError = ""
  return new Promise((resolve) => {
    if (error && error.success == false) {
      resolve({ success: error.success, shortDesc: translate("TECHNICAL_EMPTY"), desc: error.msg })
    }
    else if (error && error.networkError && error.networkError.statusCode) {
      graphError = httpErrors.find(element => element.statusCode == error.networkError.statusCode);
      resolve(graphError)
    }
    else {
      graphError = error;
      resolve(graphError)
    }
    if (graphError && graphError === "ACCESSDENIED_USER_CATEGORY_NOERESOURCES_ALLOWED") {
      this.errorCode = TriggerKeys.ContentAccessDenied;
    } else {
      this.errorCode = TriggerKeys.GenericError; // GenericError is used for any technical error, something went wrong, access denied
    }
    if (this.errorCode) {
      chatBotProvider.triggerAIChatBot({ errorCode: this.errorCode, screenNames: varProvider.activeScreen })
    }
  }).catch(() => {
    resolve(graphError)
  })
}

export function orientationLockForMobile() {
  if (!isTablet()) {
    Orientation.lockToPortrait();
  }
}