import { Platform } from 'react-native';
import config from '../config/config';
import * as sqlProvider from './SqlProvider';
import * as dataProvider from './DataProvider';
import * as colProvider from './ColProvider';
import * as conProvider from './ConProvider';
import * as varProvider from './VarProvider';
import * as setProvider from './SetProvider';
import * as connection from './Connection';
import * as insProvider from './InsProvider';
import * as storageProvider from './StorageProvider';
import * as timeCheckProvider from './TimeCheckProvider'
import * as homeProvider from './HomeProvider'
import * as analyticsProvider from './AnalyticsProvider';
import DeviceInfo from 'react-native-device-info';
import { ApolloClient, split, HttpLink, InMemoryCache, gql } from "@apollo/client";
import { getMainDefinition } from '@apollo/client/utilities';
import { onError } from "@apollo/client/link/error";
import AsyncStorage from '@react-native-async-storage/async-storage';
import NativeReachabilityModule from '../components/NativeReachabilityModule';
import CookieManager from '@react-native-cookies/cookies';
import { I18n } from 'i18n-js';
import * as RNLocalize from "react-native-localize";
import { Notifications } from 'react-native-notifications';
import * as RefinerProvider from '../utils/RefinerProvider';
import { posthogAsync } from '../config/posthog';
import posthogEvents from '../config/posthogEvents';
import * as sduiDataProvider from '../utils/SDUIDataProvider';
import * as MD5 from '../utils/MD5';
import env from 'react-native-config';
import * as Sentry from "@sentry/react-native";

var isRefreshOn = false, tokenInterval, syncIntervalVar, fcmRetryCount = 3, numberOfRetry;
const i18n = new I18n();
// initialize apollo client for http requests and subscription
export function initApi() {
  // Create an http link:
  const httpLink = new HttpLink({
    uri: config.graphUrl
  });

  // using the ability to split links, you can send data to each link
  // depending on what kind of operation is being sent

  const errorlink = onError(({ graphQLErrors, networkError, operation, forward, response }) => {
    // console.log(networkError)
    // console.log(graphQLErrors)
    // console.log(response)
  });


  const link = split(
    // split based on operation type
    ({ query }) => {
      const definition = getMainDefinition(query);
      return (definition.kind === 'OperationDefinition');
    },
    errorlink.concat(httpLink),
  );

  varProvider.client = new ApolloClient({
    link,
    cache: new InMemoryCache()
  });

  // initialize observables used throughout app
  colProvider.initObservables();

  // update refresh token first
  if (varProvider.loginFlag) {
    initToken();
  }
}

export function initToken() {
  refreshToken().then((data) => {
    dataProvider.initSync(); //start sync process for offline db
    aliveInterval(); //refresh token interval
    insProvider.getUserProfile(); //get user status and other important info related to users
    registerNotification(); //initialize push notification to get device token
    syncInterval(); //start 5 minute interval for syncing offline db
    checkArticleNotifierAcessAndPrefrence();
  }).catch((err) => {
  });
}

const checkArticleNotifierAcessAndPrefrence = async () => {
  try {
    await homeProvider.checkArticleNotifierInstituteAccess();
  } catch (error) {
    numberOfRetry--;
    if (numberOfRetry >= 0) {
      checkArticleNotifierAcessAndPrefrence();
    } else {
      AsyncStorage.getItem('articleNotifierInstituteAccess').then((value) => {
        if (value)
          varProvider.articleNotifierInstituteAccess = JSON.parse(value)
      })
    }
  }
}


// 5 minute interval for syncing offline db
function syncInterval() {
  syncIntervalVar = setInterval(() => {
    if (connection.isConnectedFun()) {
      if (!varProvider.isSyncInProgress) {
        dataProvider.initSync();
      }
    }
  }, 300000);
  //5 minute
}

// 13 minute interval for updating refresh token
export function aliveInterval() {
  if (tokenInterval) {
    clearInterval(tokenInterval);
  }
  tokenInterval = setInterval(() => {
    refreshToken();
  }, 780000);
  //13 minute
}

export function removeAllInterval() {
  if (tokenInterval)
    clearInterval(tokenInterval);
  if (syncIntervalVar)
    clearInterval(syncIntervalVar);
}

function checkCountObserver() {
  if (varProvider.badgeCountObserver) {
    var resJson = {};
    resJson["badge"] = true;
    varProvider.badgeCountObserver.next(resJson);
  }
}
export function setupNotification() {

  Notifications.events().registerNotificationReceivedForeground((notification, completion) => {
    // console.log("Notification Received - Foreground", notification.payload);
    if ((notification.payload.aps.displayType == "DISPLAY_BANNER" || notification.payload.aps.displayType == "DISPLAY_DIALOG")) {
      let resJson = {};
      resJson["data"] = notification;
      if (varProvider.flashBannerObserver) {
        varProvider.flashBannerObserver.next(resJson);
      }
      completion({ alert: false, sound: false, badge: false });
    } else {
      completion({ alert: true, sound: true, badge: false });
    }
    checkCountObserver();
  });

  Notifications.events().registerNotificationOpened((notification, completion, action) => {
    // console.log("Notification opened by device user", notification.payload);
    var resJson = {};
    if (varProvider.loginFlag) {
      // if annId is available then open the announcement detail screen or else open in in-app-browser
      if (notification.payload.aps.type) {
        // navProvider.navigate("NotificationData", { "id": notification.payload.aps.annId });
        resJson["type"] = "ARTICLE NOTIFIER";
      } else if (notification.payload.aps.annId) {
        // navProvider.navigate("NotificationData", { "id": notification.payload.aps.annId });
        resJson["type"] = "announcement";
      } else if (notification.payload.aps.url) {
        //if user is already at browserView, then another instance of browser will be created for opening the push notifications
        // if (varProvider.currentScreen == screenNames.BrowserView) {
        //   navProvider.push("BrowserView", { "url": notification.payload.aps.url, "id": notification.payload.aps.notifId, "userScreen": screenNames.BrowserView });
        // }
        // else {
        //   navProvider.navigate("BrowserView", { "url": notification.payload.aps.url, "id": notification.payload.aps.notifId });
        // }
        resJson["type"] = "shared";
      }
    }
    resJson["openFrom"] = 'foreground';
    resJson["notification"] = notification;
    if (varProvider.notificationObserver) {
      varProvider.notificationObserver.next(resJson);
    }
    completion();
  });

  Notifications.events().registerNotificationReceivedBackground((notification, completion) => {
    //console.log("Notification Received - Background", notification.payload);
    if ((notification.payload.aps.displayType == "DISPLAY_BANNER" || notification.payload.aps.displayType == "DISPLAY_DIALOG")) {
      let resJson = {};
      resJson["data"] = notification;
      if (varProvider.flashBannerObserver) {
        varProvider.flashBannerObserver.next(resJson);
      }
    }
    checkCountObserver();
    // Calling completion on iOS with `alert: true` will present the native iOS inApp notification.
    completion({ alert: true, sound: true, badge: false });
  });

  Notifications.getInitialNotification()
    .then((notification) => {
      if (notification != undefined) {
        var resJson = {};
        // if annId is available then open the announcement detail screen or else open in in-app-browser
        if (notification.payload.aps.type) {
          resJson["type"] = "ARTICLE NOTIFIER";
        } else if (notification.payload.aps.annId) {
          // setTimeout(() => {
          //   navProvider.navigate("NotificationData", { "id": notification.payload.aps.annId });
          // }, 500)
          resJson["type"] = "announcement";
        } else if (notification.payload.aps.url) {
          //if user is already at browserView, then another instance of browser will be created for opening the push notifications
          // if (varProvider.currentScreen == screenNames.BrowserView) {
          // setTimeout(() => {
          //   navProvider.push("BrowserView", { "url": notification.payload.aps.url, "id": notification.payload.aps.notifId, "userScreen": screenNames.BrowserView });
          // }, 500)
          // }
          // else {
          // setTimeout(() => {
          //   navProvider.navigate("BrowserView", { "url": notification.payload.aps.url, "id": notification.payload.aps.notifId });
          // }, 500)
          // }
          resJson["type"] = "shared";
        }
        resJson["notification"] = notification;
        setTimeout(() => {
          if (varProvider.notificationObserver) {
            varProvider.notificationObserver.next(resJson);
          }
        }, 500);
      }
    })
    .catch((err) => console.error("getInitialNotifiation() failed", err));
}

export function registerNotification() {
  Notifications.registerRemoteNotifications();
  Notifications.events().registerRemoteNotificationsRegistered((event) => {
    // TODO: Send the token to my server so it could send back push notifications...
    // console.log("Device Token Received", event.deviceToken);
    registerDeviceToken(event.deviceToken);
  });
  Notifications.events().registerRemoteNotificationsRegistrationFailed((event) => {
    console.error(event);
  });

  Notifications.events().registerRemoteNotificationsRegistrationDenied((error) => {
    //console.log(error)
  });
}

// fetch request to send device token to our backend for push notification
function registerDeviceToken(fcmToken) {
  storageProvider.getItem("token").then(async (tokenValue) => {
    if (tokenValue) {
      var aHeaders = {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
        'X-Authorization': tokenValue,
      };

      var isDev = (Platform.OS == "ios") ? await NativeReachabilityModule.isDebugMode() : __DEV__;
      if (isDev) {
        aHeaders["X-DebugMode"] = 1;
      }

      fetch(config.rdtUrl, {
        method: 'POST',
        headers: aHeaders,
        body: JSON.stringify({
          deviceToken: fcmToken
        }),
      })
        .then((response) => response.json())
        .then((responseJson) => {
          if (!responseJson["success"]) {
            if (fcmRetryCount > 0) {
              fcmRetryCount--;
              registerDeviceToken(fcmToken);
            }
          }
        })
        .catch((error) => {
          if (fcmRetryCount > 0) {
            fcmRetryCount--;
            registerDeviceToken(fcmToken);
          }
        });
    }
  });
}

function identifyForSentry(token) {
  try {
    const tokenInfo = conProvider.parseJwt(token);
    Sentry.setUser({ id: tokenInfo.uId });
    Sentry.setTag('iid', tokenInfo.instId);
  } catch (error) {
  }
}

async function posthogRegister() {
  posthogAsync.register({
    deviceId: await DeviceInfo.getUniqueId(),
    environment: env.ENVIRONMENT,
    languageCode: getLocales(),
    platform: "mobile"
  })
}

function identifyForPosthogAndRefiner(token) {
  try {
    AsyncStorage.multiGet(["userCategory", "refinerId"]).then(async (value) => {
      posthogAsync.reloadFeatureFlags();
      const tokenInfo = conProvider.parseJwt(token);
      let userCatDetails = JSON.parse(value[0][1]);
      let refinerId = value[1][1]
      userCatDetails = userCatDetails.map((ele) => {
        return ele?.masterCat?.name;
      });
      userCatDetails = userCatDetails.filter((value, index, self) => {
        return self.indexOf(value) === index;
      });
      posthogAsync.identify(tokenInfo.uId, {
        email: tokenInfo.uId,
        uId: tokenInfo.uId,
        aId: tokenInfo.aId,
        ucId: tokenInfo.catId,
        masterUserCat: userCatDetails,
        instituteId: tokenInfo.instId,
        instituteCountry: varProvider.currentCountry,
        sessionId: MD5.MD5(token),
        deviceId: await DeviceInfo.getUniqueId(),
        environment: env.ENVIRONMENT,
        languageCode: getLocales(),
        platform: "mobile"
      })
      let userTraits = {
        id: tokenInfo.uId,
        instituteId: tokenInfo.instId,
        masterUserCat: userCatDetails,
        languageCode: getLocales(),
        m_version: DeviceInfo.getVersion(),
        m_osVersion: DeviceInfo.getSystemVersion(),
        m_os: Platform.OS === "ios" ? "ios" : "android",
      }
      RefinerProvider.IdentifyUser(tokenInfo.uId, userTraits, refinerId);
    })
  } catch (error) {

  }
}

//refresh authentication token
export function refreshToken() {
  return new Promise((resolve, reject) => {
    if (!isRefreshOn) {
      refreshTokenProcess().then((token) => {
        resolve();
        isRefreshOn = false;
        conProvider.getWhitelistedDomainList();
        RefinerProvider.TrackNewSessionEvent();
        posthogRegister();
        identifyForPosthogAndRefiner(token);
        identifyForSentry(token)
        sduiDataProvider.checkSDUIJson(false, true);
        checkIf24HoursPassed();
        generateRandomNo()
        updategetListOfDomainRules();
      }).catch((error) => {
        sduiDataProvider.checkSDUIJson(false, true);
        reject();
        isRefreshOn = false;
      });
    } else {
      setTimeout(() => {
        resolve();
      }, 500);
    }
  });
}

// to set cookie for IDP session
export async function setTokenInCookie(token) {

  var expiryDate = new Date();
  expiryDate.setMonth(expiryDate.getMonth() + 1);

  var deviceId = await DeviceInfo.getUniqueId();
  // set a cookie with token and device id for idp session to continue
  try {
    CookieManager.set(config.idpUrl, {
      name: 'ml_tk',
      value: token,
      expires: expiryDate.toISOString(),
      domain: config.envDomain
    }).then((done) => {
      // console.log('CookieManager.set =>', done);
    });

    CookieManager.set(config.idpUrl, {
      name: 'ml_did',
      value: deviceId,
      expires: expiryDate.toISOString(),
      domain: config.envDomain
    }).then((done) => {
      // console.log('CookieManager.set =>', done);
    });

  } catch (err) {
  }
}

function refreshTokenProcess() {
  return new Promise(async (resolve, reject) => {
    try {
      isRefreshOn = true;
      var deviceId = await DeviceInfo.getUniqueId();
      var appVersion = DeviceInfo.getVersion().split("-")[0];
      var deviceLocale = getLocales();
      var deviceOS = (Platform.OS == "ios") ? "IOS" : "ANDROID";
      storageProvider.getItem("token").then((tokenVal) => {
        if (tokenVal) {
          varProvider.client
            .mutate({
              mutation: gql`
              mutation($version:String){
              refreshToken(version: $version){
                    token
                    success
                    statusByThreshold
                    status
                    showCustomMessageByThreshold
                    showCustomMessage
                    msg
                    msgId
                  }
                }
              `,
              variables: {
                version: "v2"
              },
              context: {
                headers: {
                  "X-Authorization": tokenVal,
                  "X-Language": deviceLocale,
                  "X-Device": deviceOS,
                  "X-DeviceID": deviceId,
                  "X-App-Version": appVersion,
                  "X-Origin": env.DEEPLINK_URL
                }
              }
            })
            .then(result => {
              // console.log("refreshTokenProcess", result["data"]);
              if (result["data"]["refreshToken"]["success"]) {
                var token = result["data"]["refreshToken"]["token"];
                if (token) {
                  storageProvider.setItem("token", token);
                  resolve(token);
                  var previousToken = varProvider.lastToken;
                  //if token has changed refetch required information related to user
                  if (previousToken && previousToken != token) {
                    aliveInterval();
                    //get institute id before token change
                    AsyncStorage.getItem("instituteId").then((oldInstituteId) => {
                      if (oldInstituteId) {
                        //get new institute id from user profile
                        insProvider.getUserProfile().then(() => {
                          AsyncStorage.getItem("instituteId").then((newInstituteId) => {
                            //check if institute id is changed(case where institute has changed from remote)
                            if (newInstituteId != oldInstituteId) {
                              //cleanup all the storage and values which needs to be reset after switch institute
                              setProvider.cleanupAfterSwitchInstitute();
                            }
                          });
                        });
                      }
                    });
                  }
                  varProvider.lastToken = token;
                  // set cookie for IDP session
                  setTokenInCookie(token)
                  let webHookJson = []
                  if ((result["data"]["refreshToken"]["showCustomMessage"] && result["data"]["refreshToken"]["status"]) != null) {
                    webHookJson.push(
                      {
                        "type": "Normal",
                        "showCustomMessage": result["data"]["refreshToken"]["showCustomMessage"],
                        "status": result["data"]["refreshToken"]["status"]
                      })
                  }
                  if ((result["data"]["refreshToken"]["showCustomMessageByThreshold"] && result["data"]["refreshToken"]["statusByThreshold"]) != null) {
                    webHookJson.push(
                      {
                        "type": "Threshold",
                        "showCustomMessage": result["data"]["refreshToken"]["showCustomMessageByThreshold"],
                        "status": result["data"]["refreshToken"]["statusByThreshold"]
                      })
                  }
                  if (((result["data"]["refreshToken"]["showCustomMessageByThreshold"] &&
                    result["data"]["refreshToken"]["statusByThreshold"]) ||
                    (result["data"]["refreshToken"]["showCustomMessage"] && result["data"]["refreshToken"]["status"]))
                    != null) {
                    varProvider.webHookJson = webHookJson
                  }
                }
                else {
                  //if somehow refreshToken call fails then reject promise so that appropriate error message can be show to user
                  reject();
                }
              } else {
                //only auto logout user if msgId is invalidtoken
                if (result["data"]["refreshToken"]["msgId"] == "INVALIDTOKEN") {
                  var errorCode = "INVALIDTOKEN";
                  var errorMessage = result["data"]["refreshToken"]["msg"];
                  logAutoLogoutEvent(errorCode, errorMessage);
                  setProvider.resetAllStorage();
                  reject();
                } else {
                  reject();
                }
              }
            }).catch(error => {
              reject();
            });
        } else {
          var errorCode = "STORAGE_ERROR";
          var errorMessage = "Logged out due to Storage error";
          logAutoLogoutEvent(errorCode, errorMessage);
          setProvider.resetAllStorage();
          reject();
        }

      }).catch((error) => {
        var errorCode = "STORAGE_CATCH";
        var errorMessage = "Logged out due to Storage exception";
        logAutoLogoutEvent(errorCode, errorMessage);
        setProvider.resetAllStorage();
        reject(error);
      });
    } catch (error) {
    }
  });
}

function logAutoLogoutEvent(errorCode, errorMessage) {
  let autoLogoutJson = {
    "errorCode": errorCode,
    "errorMessage": errorMessage,
    "isLoggedIn": (varProvider.loginFlag == true || varProvider.loginFlag == false) ? varProvider.loginFlag.toString() : "false"
  };
  analyticsProvider.logAnalyticsJson("AutoLogout", autoLogoutJson);

  let postHogJson = {
    "source": "Auto Logout",
    "errorCode": errorCode,
    "errorMessage": errorMessage,
    "isSuccess": false
  };
  analyticsProvider.logPosthogAnalyticsJson(posthogEvents.Logout, postHogJson);
}

// for inserting entries in syncTable that needs to be synced
export function insertList(allData) {
  var sqlQuery = "INSERT OR REPLACE INTO syncTable (id, tableName, actionType, recordId, data, isSynced, timestamp) VALUES ";
  var sqlParams = "(?,?,?,?,?,?,?)";
  var sqlData = [];
  sqlData.push(allData.id, allData.tableName, allData.actionType, allData.data["id"], JSON.stringify(allData.data), allData.isSynced, allData.timestamp);

  sqlProvider.insertDynamic(sqlQuery, sqlParams, sqlData).then((sqlData) => {
  });
}

//graphql mutation execution function
//this function is used throughout app to make mutation api calls
export function executeMutation(graphQuery, graphHeader, graphData, otherData, isSyncRequired, isTokenRequired = true, isRetry = false) {
  return new Promise(async (resolve, reject) => {
    try {
      var deviceId = await DeviceInfo.getUniqueId();
      var appVersion = DeviceInfo.getVersion().split("-")[0];
      var deviceLocale = getLocales();
      var deviceOS = (Platform.OS == "ios") ? "IOS" : "ANDROID";
      if (!varProvider.isSyncInProgress || !isSyncRequired) {
        if (connection.isConnectedFun()) {
          if (isTokenRequired) {
            let refToken = await storageProvider.getItem("token");
            graphHeader["X-Authorization"] = refToken;
          }
          graphHeader["X-Language"] = deviceLocale;
          graphHeader["X-Device"] = deviceOS;
          graphHeader["X-DeviceID"] = deviceId;
          graphHeader["X-App-Version"] = appVersion;
          graphHeader["X-Origin"] = env.DEEPLINK_URL;
          varProvider.client
            .mutate({
              mutation: gql(graphQuery),
              context: {
                headers: graphHeader
              },
              variables: graphData,
            })
            .then(result => {
              // console.log(result);
              if (isRetry) {
                resolve(result);
              } else {
                var subJson = result["data"];
                var msgId = "", isSuccess = true;
                for (var key in subJson) {
                  if (subJson[key]) {
                    msgId = subJson[key]["msgId"];
                    isSuccess = subJson[key]["success"];
                  }
                }
                if (isTokenRequired && !isSuccess && msgId == "INVALIDTOKEN") {
                  //success false and invalid token found, so first refresh token and again make request
                  refreshToken().then(() => {
                    executeMutation(graphQuery, graphHeader, graphData, otherData, isSyncRequired, true, isTokenRequired).then((newResult) => {
                      resolve(newResult);
                    }).catch((newError) => {
                      reject(newError);
                    });
                  }).catch(() => {
                    //could not make request
                    resolve(result);
                  });
                } else {
                  resolve(result);
                }
              }
            }).catch(error => {
              //if some network error occurs
              //function to store offline actions in sync table to perform it later
              // console.log(error)
              if (isSyncRequired) {
                insertList(otherData);
              }
              reject(error);
            });
        } else {
          //function to store offline actions in sync table to perform it later
          if (isSyncRequired) {
            insertList(otherData);
          }
          reject();
        }
      } else {
        if (isSyncRequired) {
          insertList(otherData);
        }
      }
    } catch (error) {
      reject();
    }
  });

}

//graphql query execution function
//this function is used throughout app to make query api calls
export function executeQuery(graphQuery, graphHeader, graphData, otherData, isTokenRequired = true, isRetry = false) {
  return new Promise(async (resolve, reject) => {
    try {
      var deviceId = await DeviceInfo.getUniqueId();
      var appVersion = DeviceInfo.getVersion().split("-")[0];
      var deviceLocale = getLocales();
      var deviceOS = (Platform.OS == "ios") ? "IOS" : "ANDROID";
      if (connection.isConnectedFun()) {
        if (isTokenRequired) {
          let refToken = await storageProvider.getItem("token");
          graphHeader["X-Authorization"] = refToken;
          // console.log("graphHeader", refToken);
        }
        graphHeader["X-Language"] = deviceLocale;
        graphHeader["X-Device"] = deviceOS;
        graphHeader["X-DeviceID"] = deviceId;
        graphHeader["X-App-Version"] = appVersion;
        graphHeader["X-Origin"] = env.DEEPLINK_URL;
        varProvider.client
          .query({
            query: gql(graphQuery),
            fetchPolicy: "network-only",
            context: {
              headers: graphHeader
            },
            variables: graphData,
          })
          .then(result => {
            // console.log(result);
            if (isRetry) {
              resolve(result);
            } else {
              var subJson = result["data"];
              var msgId = "", isSuccess = true;
              for (var key in subJson) {
                if (subJson[key]) {
                  msgId = subJson[key]["msgId"];
                  isSuccess = subJson[key]["success"];
                }
              }
              if (isTokenRequired && !isSuccess && msgId == "INVALIDTOKEN") {
                //success false and invalid token found, so first refresh token and again make request
                refreshToken().then(() => {
                  executeQuery(graphQuery, graphHeader, graphData, otherData, true, isTokenRequired).then((newResult) => {
                    resolve(newResult);
                  }).catch((newError) => {
                    reject(newError);
                  });;
                }).catch(() => {
                  //could not make request
                  resolve(result);
                });
              } else {
                resolve(result);
              }
            }

            // resolve(result);
          }).catch(error => {
            //graphql or network error
            reject(error);
          });
      }
      else {
        //add this action with required data to synctable
        //tableName, actionType, data, isSynced, timestamp
        reject();
      }
    } catch (error) {
      reject();
    }
  });
}

// to generate random unique id
export function generateUUID() {
  var d = new Date().getTime();
  var uuid = 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    var r = (d + Math.random() * 16) % 16 | 0;
    d = Math.floor(d / 16);
    return (c == 'x' ? r : (r & 0x3 | 0x8)).toString(16);
  });
  return uuid;
}

// to generate random unique id for sessionID
export function generateUUIDReport() {
  var d = new Date().getTime();
  var uuid = 'xxxxxxxx_xxxx_4xxx_yxxx_xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    var r = (d + Math.random() * 16) % 16 | 0;
    d = Math.floor(d / 16);
    return (c == 'x' ? r : (r & 0x3 | 0x8)).toString(16);
  });
  return uuid;
}

export function getLocales() {
  if (varProvider.locale == undefined || varProvider.locale == null) {
    // To get the current locale of a mobile device
    const locales = RNLocalize.getLocales();
    if (Array.isArray(locales)) {
      i18n.locale = locales[0].languageTag;
      varProvider.locale = locales[0];
    }
  }
  return varProvider.locale.scriptCode ? varProvider.locale.languageCode + "-" + varProvider.locale.scriptCode : varProvider.locale.languageCode;
}

function checkIf24HoursPassed() {
  try {
    timeCheckProvider.checkIf24HoursPassedForBottomModal().then((res) => {
      if (res == "true" || res == "empty") {
        varProvider.checkIf24HoursPassed = true;
      }
    });
  } catch (error) {
    // console.error("Error checking if 24 hours passed:", error);
  }
}

//generate initial random number and save it to asyncStorage so that we can use in OA content detail screen 
//to show tooltipview based on this value 
function generateRandomNo() {
  AsyncStorage.getItem("openAccesssEventCount").then((storedCount) => {
    if (!storedCount) {
      const number = Math.floor(Math.random() * 10) + 1;
      AsyncStorage.setItem('openAccesssEventCount', JSON.stringify(number));
    }
  })
}

async function updategetListOfDomainRules() {
  var graphQuery = `query getDomainRule {
        getDomainRule {
            data {
                id
                name
                value
                domains
                targetType
            }
            msg
            msgId
            success
        }
    }`
  var graphHeader = {};

  var graphData = {
  };

  var otherData = {};
  executeQuery(graphQuery, graphHeader, graphData, otherData, true).then((result) => {
    let domainList = [];
    if (result["data"]["getDomainRule"]["data"]) {
      var list = result["data"]["getDomainRule"]["data"]
      domainList.push(...list)
      varProvider.instDomainList = domainList;
    }
  }).catch((error) => {
    // console.log("error=======>", error)
  });
}