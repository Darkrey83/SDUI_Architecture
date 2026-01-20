import { Platform } from 'react-native';
import * as sqlProvider from './SqlProvider';
import * as connection from './Connection';
import * as apiProvider from './ApiProvider';
import * as varProvider from './VarProvider';
import * as storageProvider from './StorageProvider';
import * as conprovider from './ConProvider';
import * as notProvider from './NotProvider';
import * as navProvider from './NavProvider';
import * as toastProvider from './ToastProvider';
import * as analyticsProvider from './AnalyticsProvider'
import { Observable } from 'rxjs'
import { translate } from '../locales/i18n';
import SearchIndexManager from '../components/SearchIndexManagerNativeModule';
import NativeReachabilityModule from '../components/NativeReachabilityModule';
import ArticleModule from '../components/ArticleModule';
import AsyncStorage from '@react-native-async-storage/async-storage';
import MVMyloftPDFViewerNativeModuleIos from '../components/MVMyloftPDFViewerNativeModule.ios';
import { posthogAsync } from '../config/posthog';
import posthogEvents from '../config/posthogEvents';
import screenNames from '../config/screenNames';
import * as Sentry from "@sentry/react-native";
import env from 'react-native-config'
import { Notifications } from 'react-native-notifications';
import * as chatBotProvider from './ChatBotProvider'
//sql query to insert university
export function insertUniversitySql(tempJson) {
  return new Promise((resolve) => {
    var sqlQuery = "INSERT OR REPLACE INTO universityList (id, email, instituteName, instituteShortName, appServiceURL, remotexsHostName, institutePAC, allowUserRegistration, city, state, country, aboutUs, usagePolicy, usagePolicyDate) VALUES ";
    var sqlParams = "";
    var sqlData = [];
    for (var i = 0; i < tempJson.length; i++) {
      if (i == tempJson.length - 1) {
        sqlParams += "(?,?,?,?,?,?,?,?,?,?,?,?,?,?)";
      }
      else {
        sqlParams += "(?,?,?,?,?,?,?,?,?,?,?,?,?,?),";
      }
      sqlData.push(tempJson[i].id, tempJson[i].email, tempJson[i].instituteName, tempJson[i].instituteShortName, tempJson[i].appServiceURL, tempJson[i].remotexsHostName, tempJson[i].insititutePAC, tempJson[i].allowUserRegistration, tempJson[i].city, tempJson[i].state, tempJson[i].country, tempJson[i].aboutUs, tempJson[i].usagePolicy, tempJson[i].usagePolicyDate);
    }

    if (sqlData.length != 0) {
      sqlProvider.insertDynamic(sqlQuery, sqlParams, sqlData).then((sqlData) => {

        resolve();
      });
    }
  });
}

//sql query to get university list
export function getUniversitySql() {
  return new Promise((resolve, reject) => {
    var sqlQuery = "SELECT * FROM universityList ORDER BY instituteName COLLATE NOCASE ASC";
    var sqlData = [];
    sqlProvider.getDynamic(sqlQuery, sqlData).then((data) => {
      resolve(data);
    }).catch((error) => {
      reject(error);
    });
  });
}

export function getUniversityList() {
  return new Observable((observer) => {

    //sql query to get university list
    getUniversitySql().then((data) => {
      observer.next(data);
    }).catch((error) => {
      // observer.error();
    });

    //graphql query to get university list 
    getUniversityListGraph().then((data) => {
      observer.next(data);
      observer.complete();
    }).catch((error) => {
      // observer.error();
    });

  });
}

//graphql query to get university list
export function getUniversityListGraph() {
  return new Promise((resolve, reject) => {
    var graphQuery = `query{
      getInstitutes{
        success
        msg
        msgId
        data{
          id
          instituteName
          instituteShortname
          email
          appServiceURL
          remotexsHostName
          institutePAC
          city
          state
          country
          aboutUs
          usagePolicy
          usagePolicyDate
        }
      }
    }`;
    var graphHeader = {
    };
    var graphData = {
    };

    apiProvider.executeQuery(graphQuery, graphHeader, graphData).then((result) => {
      if (result["data"]["getInstitutes"]["success"]) {
        var resultData = result["data"]["getInstitutes"]["data"];
        resolve(resultData);
      }
      else {
        let error = { success: false, msg: result["data"]["getInstitutes"]["msg"] }
        reject(error);
      }
    }).catch((error) => {
      reject(error);
    });
  });
}

//TODO: when multiple institute will be there, user status will be wrong in case of EXPIRED
//sql query to insert users university
export function insertUserUniversitySql(tempJson) {
  return new Promise((resolve) => {
    var sqlQuery = "INSERT OR REPLACE INTO userUniversityList (id, instituteName, userStatus, email, userId, isSelected) VALUES ";
    var sqlParams = "";
    var sqlData = [];
    var userData = tempJson["users"];
    var currentUserId = "";
    if (tempJson["currentUserId"]) {
      currentUserId = tempJson["currentUserId"];
    }
    var isSelected, instituteId, userId, userStatus;
    for (var i = 0; i < userData.length; i++) {
      if (userData[i]["institute"]) {
        sqlParams += "(?,?,?,?,?,?),";
        instituteId = userData[i]["institute"]["id"];
        userId = userData[i]["id"];
        userStatus = userData[i]["userStatus"];
        isSelected = false;
        if (userId == currentUserId) {
          isSelected = true;
          userStatus = tempJson["currentUserStatus"];
        }
        sqlData.push(instituteId, userData[i]["institute"]["instituteName"], userStatus, userData[i]["email"], userData[i]["id"], isSelected);
      }
    }

    if (sqlData.length != 0) {
      sqlParams = sqlParams.substring(0, sqlParams.length - 1);
      sqlProvider.insertDynamic(sqlQuery, sqlParams, sqlData).then((sqlData) => {
        resolve();
      });
    } else {
      resolve();
    }
  });
}

//sql query to update selected university
export function updateUniversityList(tempJson) {
  var sqlQuery;
  var sqlData = [];
  sqlQuery = "UPDATE userUniversityList set isSelected=CASE WHEN id=? then ? else ? end";
  sqlData.push(tempJson.id, tempJson.isSelected, 0);

  sqlProvider.updateDynamic(sqlQuery, sqlData).then((sqlData) => {

  });
}

//sql query to delete user university list
export function deleteUserUniversityList(deleteIds) {
  return new Promise((resolve) => {
    var sqlQuery = "DELETE FROM userUniversityList where userId IN ";
    var sqlParams = "(";
    var sqlData = [];
    for (var i = 0; i < deleteIds.length; i++) {
      if (i == deleteIds.length - 1) {
        sqlParams += "?)";
      }
      else {
        sqlParams += "?,";
      }
      sqlData.push(deleteIds[i]);
    }

    sqlQuery += sqlParams;
    sqlProvider.deleteDynamic(sqlQuery, sqlData).then((sqlData) => {

      resolve();
    });
  });
}


//sql query to get users institute list
export function getUserUniversitySql() {
  return new Promise((resolve, reject) => {
    var sqlQuery = "SELECT * FROM userUniversityList ORDER BY instituteName COLLATE NOCASE ASC";
    var sqlData = [];
    sqlProvider.getDynamic(sqlQuery, sqlData).then((data) => {
      resolve(data);
    }).catch((error) => {
      reject(error);
    });
  });
}

export function getUserUniversityList() {
  return new Observable((observer) => {

    //sql query to get users university list
    getUserUniversitySql().then((data) => {
      observer.next(data);
    }).catch((error) => {
      // observer.error();
    });

    //graphql query to get users university list 
    if (connection.isConnectedFun()) {
      getUserUniversityListGraph().then((data) => {
        observer.next(data);
        observer.complete();
      }).catch((error) => {
        // observer.error();
      });
    }

  });
}

//graphql query to get users university list
export function getUserUniversityListGraph() {
  return new Promise((resolve, reject) => {
    var graphQuery = `query{
      getUserAccountProfile{
        success
        msg
        msgId
        data{
          currentInstitute{
            id
            instituteName
          }
          users{
            id
            email
            userStatus
            institute{
              id
              instituteName
            }
          }
        }
      }
    }`;
    var graphHeader = {
    };
    var graphData = {
    };

    apiProvider.executeQuery(graphQuery, graphHeader, graphData).then((result) => {
      if (result["data"]["getUserAccountProfile"]["success"]) {
        var resultData = result["data"]["getUserAccountProfile"]["data"];
        insertUserUniversitySql(resultData).then(() => {

          getUserUniversitySql().then((resData) => {
            resolve(resData);
          });

        });
      }
      else {
        reject();
      }
    }).catch((error) => {
      reject();
    });
  });
}

//sql query to insert service
export function insertServiceSql(tempJson) {
  return new Promise((resolve) => {
    var sqlQuery = "INSERT OR REPLACE INTO serviceList (id, title, description, webform, createdAt) VALUES ";
    var sqlParams = "";
    var sqlData = [];
    for (var i = 0; i < tempJson.length; i++) {
      if (i == tempJson.length - 1) {
        sqlParams += "(?,?,?,?,?)";
      }
      else {
        sqlParams += "(?,?,?,?,?),";
      }
      sqlData.push(tempJson[i].id, tempJson[i].title, tempJson[i].description, tempJson[i].webform, new Date(tempJson[i].createdAt).getTime());
    }

    if (sqlData.length != 0) {
      sqlProvider.insertDynamic(sqlQuery, sqlParams, sqlData).then((sqlData) => {

        resolve();
      });
    }
  });
}

//sql query to get service list
export function getServiceSql() {
  return new Promise((resolve, reject) => {
    var sqlQuery = "SELECT * FROM serviceList ORDER BY title COLLATE NOCASE ASC";
    var sqlData = [];
    sqlProvider.getDynamic(sqlQuery, sqlData).then((data) => {
      resolve(data);
    }).catch((error) => {
      reject(error);
    });
  });
}

export function getServiceList() {
  return new Observable((observer) => {

    //sql query to get service list
    getServiceSql().then((data) => {
      observer.next(data);
    }).catch((error) => {
      // observer.error();
    });

    //graphql query to get service list 
    getServiceListGraph().then((data) => {
      observer.next(data);
      observer.complete();
    }).catch((error) => {
      // observer.error();
    });

  });
}

//graphql query to get service list
export function getServiceListGraph() {
  return new Promise((resolve, reject) => {
    var graphQuery = `query{
      getForms{
        success
        msg
        msgId
        data{
          id
          title
          description
          createdAt
          webform
        }
      }
    }`;
    var graphHeader = {
    };
    var graphData = {
    };

    apiProvider.executeQuery(graphQuery, graphHeader, graphData).then((result) => {
      if (result["data"]["getForms"]["success"]) {
        var resultData = result["data"]["getForms"]["data"];
        insertServiceSql(resultData).then(() => {
          getServiceSql().then((resData) => {
            resolve(resData);
          });
        });
      }
      else {
        reject();
      }
    }).catch((error) => {
      reject();
    });
  });
}

export function submitForm(tempJson, flag) {
  return new Observable((observer) => {

    //graphql query to submit service form 
    submitFormGraph(tempJson, flag).then((data) => {
      observer.next(data);
    }).catch((error) => {
      //observer.error();
    });

  });
}

//graphql query to submit service form
export function submitFormGraph(tempJson, flag, title) {
  return new Promise((resolve, reject) => {
    var graphQuery = `mutation submitForm($submissionData: String!, $formId: String!){
      submitForm(submissionData: $submissionData, formId: $formId){
        success
        msg
        msgId
      }
    }`;
    var graphHeader = {
    };
    var graphData = {
      "submissionData": tempJson.submissionData,
      "formId": tempJson.formId
    };
    var otherData = {
      "id": apiProvider.generateUUID(),
      "tableName": "formList",
      "actionType": "submitForm",
      "isSynced": false,
      "data": tempJson,
      "timestamp": new Date().getTime()
    };

    apiProvider.executeMutation(graphQuery, graphHeader, graphData, otherData, flag).then((result) => {
      if (result["data"]["submitForm"]["success"]) {
        postHogEventSubmitRequest(title, "true");
        resolve();
      }
      else {
        postHogEventSubmitRequest(title, "false", result["data"]["submitForm"]["msg"], result["data"]["submitForm"]["msgId"]);
        reject();
      }
    }).catch((error) => {
      // console.log("error", JSON.stringify(error));
      postHogEventSubmitRequest(title, "false", error.message, error.networkError.statusCode);
      reject();
    });
  });
}

const postHogEventSubmitRequest = (title, isSuccess, errorMsg, errorCode) => {
  let postHogJson = {};
  if (isSuccess == "true") {
    postHogJson = {
      "type": title,
      "isSuccess": isSuccess,
    };
  } else {
    postHogJson = {
      "type": title,
      "isSuccess": isSuccess,
      "errorMsg": errorMsg,
      "errorCode": errorCode
    };
  }

  analyticsProvider.logPosthogAnalyticsJson(posthogEvents.ServiceRequest, postHogJson);
}
//sql query to delete data of all table
export function deleteDataAllTable(tables) {
  var tableList;
  if (tables.length == 0) {
    tableList = ["collectionList", "articleList", "tagList", "articleTagLink",
      "highlightList", "notificationList", "announcementList", "universityList", "serviceList", "friendList",
      "syncTable", "userUniversityList", "preloadedCollectionList", "pcContentList",
      "linkList", "searchConfigList", "searchKeywordList", "contentList", "biblioList", "menuItemList"];
  } else {
    tableList = tables;
  }
  var sqlQuery = [];
  var sqlData = [];
  var temp = [];
  for (var i = 0; i < tableList.length; i++) {
    sqlQuery.push("DELETE FROM " + tableList[i]);
    sqlData.push(temp);
  }
  sqlProvider.deleteMultipleDynamic(sqlQuery, sqlData, false).then((sqlData) => {
  });
}

export function deleteLibraryLink() {
  var sqlQuery = "DELETE FROM linkList WHERE isLibrary=1";
  var sqlData = [];
  sqlProvider.deleteDynamic(sqlQuery, sqlData).then((sqlData) => {

  });
}

export function logout() {
  return new Promise(async (resolve, reject) => {
    setTimeout(() => {
      resetAllStorage();
    }, 500);
    //graphql query to logout from app
    logoutGraph().then(() => {
      resolve();
    }).catch((error) => {
      reject();
    });
  }).catch((error) => {
    // console.log('error', error);
  });
}

export function clearVarProviders() {
  varProvider.selectedCollectionId = ""
  varProvider.selectedCollectionName = ""
  varProvider.currentUserStatus = "" // assigning emply string because when 2 or more different user/account login into same device ,this variable will consist of old user account status for the first time until it is updated.
  varProvider.isVPNOptional = true
  varProvider.activeTabIndex = 0
  varProvider.VPNShownFirstTime = false
  varProvider.hideBottomTabs = false
  varProvider.searchUniversalText = ""
  varProvider.onBoardingHomeGuideVar = [];
  varProvider.homePopups = [];
  varProvider.isProfessionSelected = false;
  varProvider.isSubFieldSelected = false;
  varProvider.vpnDefaultStatus = null;
  varProvider.allowUserstoManageValue = false;
  varProvider.domainExceedStore = [];
  varProvider.selectedSearchConfigPath = "";
  varProvider.selectedInterestList = [];
  varProvider.openAccesssEventCountArr = [];
  varProvider.openAccesssEventCount = 0;
  varProvider.isUniversalSearchActive = false;
  varProvider.isLocalSearchActive = false;
  let tempJson = [
    {
      "id": "AcceptTerms",
      completed: false,
      isChecked: false
    },
    {
      "id": "UserCategorySelection",
      completed: false,
      isChecked: false
    },
    {
      "id": "SelectProfession",
      completed: false,
      isChecked: false
    },
    {
      "id": "SelectSubject",
      completed: false,
      isChecked: false
    },
    {
      "id": "VPN",
      completed: false,
      isChecked: false
    }
  ];
  varProvider.userSteps = tempJson;
}

// to reset all kind of storages like sqlite tables, local storage, global variables, cookies
export async function resetAllStorage() {
  var tables = [];
  Sentry.setUser(null);
  deleteDataAllTable(tables);
  let data = {
    event_name: "reset"
  }
  varProvider.triggerObserver?.next(data)
  // to persist some of the async storage values even after logout
  AsyncStorage.multiGet(["onlyWifi", "email", "isVPNLogged", "isFirstTime", "onBoardingGuideState", "OnBoardingJson", "profilingTimeStamp", "vpnDefaultStatus", "blackListedAccessDomain"]).then((data) => {
    var onlyWifi = data[0][1] ? data[0][1] : "";
    var email = data[1][1] ? data[1][1] : "";
    var isVPNLogged = data[2][1] ? data[2][1] : "";
    var isFirstTime = data[3][1] ? data[3][1] : "";
    var onBoardingGuideState = data[4][1] ? data[4][1] : "";
    var OnBoardingJson = data[5][1] ? data[5][1] : "";
    var profilingTimeStamp = data[6][1] ? data[6][1] : "";
    var vpnDefaultStatus = data[7][1] ? data[7][1] : "";
    var blackListedAccessDomain = data[8][1] ? data[8][1] : "";
    AsyncStorage.clear().then(() => {
      AsyncStorage.multiSet([
        ["onlyWifi", onlyWifi],
        ["email", email],
        ["isVPNLogged", isVPNLogged],
        ["isFirstTime", isFirstTime],
        ["onBoardingGuideState", onBoardingGuideState],
        ["OnBoardingJson", OnBoardingJson],
        ["profilingTimeStamp", profilingTimeStamp],
        ["vpnDefaultStatus", vpnDefaultStatus],
        ["blackListedAccessDomain", blackListedAccessDomain]
      ]);
    })
  });
  Notifications.removeAllDeliveredNotifications()
  chatBotProvider.resetErrorCounters();
  varProvider.justLoggedIn = false;
  varProvider.guidestates?.map((item, index) => {
    item.isShown = false
  })
  // to persist some of the native local storage values even after logout
  storageProvider.getItem("networkDNS").then((netDNS) => {
    storageProvider.clearItems();
    setTimeout(() => {
      storageProvider.setItem("networkDNS", netDNS);
    }, 500);
  });

  if (varProvider.loginFlag) {
    // if somehow resetAllStorage method gets called two times, we will only show toast message once with this condition
    let props = {
      type1: toastProvider.TOAST_INFO,
      title1: translate("LOGGED_OUT")
    }
    toastProvider.show(props);
  }
  clearVarProviders();
  varProvider.isSettingsTabChanged = true;
  varProvider.loginFlag = false;
  apiProvider.removeAllInterval();

  if (Platform.OS == "ios") {
    if (varProvider.isPDFOpen) {
      MVMyloftPDFViewerNativeModuleIos.closeViewer();
    }
    // remove indexed articles from spotlight search
    SearchIndexManager.removeAllIndices();
    // stop vpn
    NativeReachabilityModule.updateProxyDetailAndToken(null, null, null, true);
    // clear all cookies and cache
    NativeReachabilityModule.clearWebCache();
  } else {
    ArticleModule.clearAllCookies();
    // conprovider.stopProxyVPN();
  }
  posthogAsync.reset();
  if (!varProvider.isLoggedOut)
    navProvider.navigate("AuthApp", { resetStack: true });
}

//graphql query to logout from app
export function logoutGraph() {
  return new Promise((resolve, reject) => {

    var graphQuery = `mutation{
      logout{
        success
        msg
        msgId
      }
    }`;
    var graphHeader = {
    };
    var graphData = {
    };
    var otherData = {};

    apiProvider.executeMutation(graphQuery, graphHeader, graphData, otherData, false).then((result) => {
      if (result["data"]["logout"]["success"]) {
        logAnalyticsForLogout(true)
        resolve();
      }
      else {
        logAnalyticsForLogout(false, result["data"]["logout"]["msg"], result["data"]["logout"]["msgId"])
        resolve();
      }
    }).catch((error) => {
      reject();
    });
  });
}
function logAnalyticsForLogout(success, errorCode, errorMessage) {
  let postHogJson;
  if (success) {
    postHogJson = { "source": screenNames.Settings, "isSuccess": true };
  } else {
    postHogJson = { "source": screenNames.Settings, "isSuccess": false, "errorCode": errorCode, "errorMessage": errorMessage };
  }
  analyticsProvider.logPosthogAnalyticsJson(posthogEvents.Logout, postHogJson);
}

export function switchInstitute(tempJson, flag) {
  return new Observable((observer) => {

    //graphql query to swith institute 
    switchInstituteGraph(tempJson, flag).then((data) => {
      observer.next(data);
      observer.complete();
    }).catch((error) => {
      // observer.error();
    });

  });
}

//graphql query to switch institute
export function switchInstituteGraph(tempJson, flag) {
  return new Promise((resolve, reject) => {
    var graphQuery = `mutation switchInstitutes($emailId: String!, $instituteId: String!){
      switchInstitutes(emailId: $emailId, instituteId: $instituteId){
        success
        msg
        msgId
        token
        data{
          id
          userStatus
        }
      }
    }`;
    var graphHeader = {
    };
    var graphData = {
      "emailId": tempJson.emailId,
      "instituteId": tempJson.instituteId
    };
    var otherData = {
      "id": apiProvider.generateUUID(),
      "tableName": "formList",
      "actionType": "submitForm",
      "isSynced": false,
      "data": tempJson,
      "timestamp": new Date().getTime()
    };

    apiProvider.executeMutation(graphQuery, graphHeader, graphData, otherData, flag).then((result) => {
      if (result["data"]["switchInstitutes"]["success"]) {
        var resultData = result["data"]["switchInstitutes"]["data"];
        resolve(resultData);
        varProvider.userId = resultData["id"];
        var token = result["data"]["switchInstitutes"]["token"];
        storageProvider.setItem("token", token);
        varProvider.lastToken = token;
        var insJson = {
          "id": tempJson.instituteId,
          "isSelected": true
        };
        updateUniversityList(insJson);
        cleanupAfterSwitchInstitute();
        conprovider.getWhitelistedDomainList();
        apiProvider.setTokenInCookie(token);
      }
      else {
        var errorObj = result["data"]["switchInstitutes"];
        reject(errorObj);
      }
    }).catch((error) => {
      reject();
    });
  });
}

// to delete all kind of info that is specific to institute
export function cleanupAfterSwitchInstitute() {
  AsyncStorage.multiSet([
    ["universityChanged", "true"],
    ["contentUpdate", "true"],
    ["homeUpdate", "true"],
    ["coverImageId", ""],
    ["badgeCountJson", ""],
    ["allowUserstoManageValue", ""]
  ], (err) => {
  });

  //Reset institute proxy ip when institute gets switched
  storageProvider.setItem("instituteProxyIP", "");
  storageProvider.setItem("instituteProxyPort", "0");
  storageProvider.setItem("instituteProxyHost", "");
  storageProvider.setItem("whitelistedDomain", "");
  varProvider.instituteProxyIP = "";
  varProvider.instituteProxyHost = "";
  varProvider.instituteProxyPort = 0;
  varProvider.whiteListedDomainList = "";

  var tables = ["notificationList", "announcementList", "serviceList", "preloadedCollectionList", "pcContentList", "searchConfigList", "contentList", "biblioList"];
  deleteDataAllTable(tables);
  deleteLibraryLink(); //delete the bookmark link which are provided by library

  notProvider.getNotificationBadge();
  if (Platform.OS == "android") {
    ArticleModule.clearAllCookies();
  } else {
    NativeReachabilityModule.clearWebCache();
  }
}

//graphql query to get privacy policy and tos
export function getAppVersions() {
  return new Promise((resolve, reject) => {
    var graphQuery = `query{
      getAppVersions{
        success
        msg
        msgId
        data{
          id
          privacypol
          privacypolUpdateDate
          tos
          tosUpdateDate
          scraperJS
        }
      }
    }`;
    var graphHeader = {
    };
    var graphData = {
    };

    apiProvider.executeQuery(graphQuery, graphHeader, graphData).then((result) => {
      if (result["data"]["getAppVersions"]["success"]) {
        var resultData = result["data"]["getAppVersions"]["data"][0];
        AsyncStorage.multiSet([
          ["privacyPolicy", resultData["privacypol"] ? resultData["privacypol"] : ""],
          ["privacyPolicyDate", resultData["privacypolUpdateDate"] ? resultData["privacypolUpdateDate"] : ""],
          ["termsOfService", resultData["tos"] ? resultData["tos"] : ""],
          ["termsOfServiceDate", resultData["tosUpdateDate"] ? resultData["tosUpdateDate"] : ""],
          ["isAppVersionFetched", "true"]
        ], (err) => {
        });
        resolve(resultData);
      }
      else {
        reject();
      }
    }).catch((error) => {
      reject();
    });
  });
}


//graphql query to get download url for js file
export function getJSDownloadUrl(tempJson) {
  return new Promise((resolve, reject) => {
    var topArgument = "", bottomArgument = "", graphData = {};
    if (tempJson[tempJson["scraperString"]]) {
      topArgument += "$scraperJS: Boolean,";
      bottomArgument += tempJson["scraperString"] + ": $scraperJS,";
      graphData["scraperJS"] = true;
    }

    topArgument += "$appVersionId: ID!";
    bottomArgument += "appVersionId: $appVersionId";
    graphData["appVersionId"] = tempJson["appVersionId"];

    var graphQuery = `query requestJSDownloadURL(` + topArgument + `){
      requestJSDownloadURL(`+ bottomArgument + `){
        success
        msg
        msgId
        data{
          scraperJS
        }
      }
    }`;
    var graphHeader = {
    };
    apiProvider.executeQuery(graphQuery, graphHeader, graphData).then((result) => {
      // console.log(result);
      if (result["data"]["requestJSDownloadURL"]["success"]) {
        var resultData = result["data"]["requestJSDownloadURL"]["data"];
        resolve(resultData);
      }
      else {
        reject();
      }
    }).catch((error) => {
      // console.log(error);
      reject();
    });
  });
}


//graphql query to set privacy policy and terms of service
export function updateUserAccountProfile(tempJson) {
  return new Promise((resolve, reject) => {
    var graphData = {}, varJson = {};
    varJson["associatedAccount"] = {};
    varJson["associatedAccount"]["update"] = {};
    if (tempJson.privacyPolicyAcceptDate) {
      varJson["associatedAccount"]["update"]["privacyPolicyAcceptDate"] = tempJson.privacyPolicyAcceptDate;
    }
    if (tempJson.tosAcceptDate) {
      varJson["associatedAccount"]["update"]["tosAcceptDate"] = tempJson.tosAcceptDate;
    }
    if (tempJson.supportRestoreID) {
      varJson["associatedAccount"]["update"]["supportRestoreID"] = tempJson.supportRestoreID;
    }
    if (tempJson.upAcceptDate) {
      varJson["usagePolicyAcceptDate"] = tempJson.upAcceptDate;
    }
    graphData["varJson"] = varJson;
    var graphQuery = `mutation editUserProfile($varJson: UserUpdateInput!){
      editUserProfile(updateInput: $varJson){
        success
        msg
        msgId
      }
    }`;
    var graphHeader = {
    };
    var otherData = {
    };

    apiProvider.executeMutation(graphQuery, graphHeader, graphData, otherData, false).then((result) => {
      if (result["data"]["editUserProfile"]["success"]) {
        let postHogJson = { "isSuccess": true };
        analyticsProvider.logPosthogAnalyticsJson(posthogEvents.AcceptTerms, postHogJson);
        resolve();
        if (tempJson.upAcceptDate) {
          conprovider.getWhitelistedDomainList();
        }
      }
      else {
        let postHogJson = {
          "isSuccess": false,
          "errorMsg": result["data"]["editUserProfile"]["msg"],
          "errorCode": result["data"]["editUserProfile"]["msgId"]
        };
        analyticsProvider.logPosthogAnalyticsJson(posthogEvents.AcceptTerms, postHogJson);
        reject();
      }
    }).catch((error) => {
      reject();
    });
  });
}

//sql query to check if records are there or not
export function isRecordsAreThereInSql() {
  return new Promise((resolve, reject) => {
    var sqlData = [];

    var sqlQuery = "SELECT userId FROM userUniversityList";

    sqlProvider.getDynamic(sqlQuery, sqlData).then((data) => {
      resolve(data);
    }).catch((error) => {
      reject(error);
    });
  });
}

//graphql query to get help link list
export function getHelpLinkListGraph() {
  return new Promise((resolve, reject) => {
    var graphQuery = `query{
      getHelpLinks(orderBy:sortOrder_ASC){
        success
        msg
        msgId
        data{
          id
          title
          type
          link
        }
      }
    }`;
    var graphHeader = {
    };
    var graphData = {
    };

    apiProvider.executeQuery(graphQuery, graphHeader, graphData).then((result) => {
      if (result["data"]["getHelpLinks"]["success"]) {
        var resultData = result["data"]["getHelpLinks"]["data"];
        resolve(resultData);
      }
      else {
        reject();
      }
    }).catch((error) => {
      reject();
    });
  });
}

// to show guide based on saved state
export function showGuide(currentGuide, currentScreen) {
  return new Promise((resolve) => {
    AsyncStorage.multiGet(["onBoardingGuideState", "email"]).then((value) => {
      if (value[0][1]) {
        var guideState = JSON.parse(value[0][1]);
        var showGuide = false;
        for (var i = 0; i < guideState.length; i++) {
          if (value[1][1] == guideState[i].email) {
            if (guideState[i][currentGuide] != "true" && varProvider.currentScreen === currentScreen) {
              showGuide = true;
              break;
            }
            else {
              showGuide = false
            }
          }
        }
        resolve(showGuide)
      } else {
        // migrate this storage values to new implementation that has been done with "onBoardingGuideState" 
        AsyncStorage.multiGet(["isHomeGuideShown", "iseResourcesGuideShown", "isCollectionsGuideShown", "isSettingsGuideShown", "isArticleViewGuideShown", "isBrowserViewGuideShown"]).then((data) => {
          var isHomeGuideShown = data[0][1] ? data[0][1] : "";
          var iseResourcesGuideShown = data[1][1] ? data[1][1] : "";
          var isCollectionsGuideShown = data[2][1] ? data[2][1] : "";
          var isSettingsGuideShown = data[3][1] ? data[3][1] : "";
          var isArticleViewGuideShown = data[4][1] ? data[4][1] : "";
          var isBrowserViewGuideShown = data[5][1] ? data[5][1] : "";
          var tempJson = {
            email: value[1][1],
            isHomeGuideShown: isHomeGuideShown,
            iseResourcesGuideShown: iseResourcesGuideShown,
            isCollectionsGuideShown: isCollectionsGuideShown,
            isSettingsGuideShown: isSettingsGuideShown,
            isArticleViewGuideShown: isArticleViewGuideShown,
            isBrowserViewGuideShown: isBrowserViewGuideShown,
          }
          AsyncStorage.setItem("onBoardingGuideState", JSON.stringify([tempJson]));
          if (tempJson[currentGuide] != "true") {
            resolve(true)
          }
          else {
            resolve(false)
          }
        })
      }
    })
  })
}

// to persist the state that provided guide has been shown to the user
export function closeGuide(currentGuide) {
  AsyncStorage.multiGet(["onBoardingGuideState", "email"]).then((value) => {
    var guideState = JSON.parse(value[0][1]);
    for (var i = 0; i < guideState.length; i++) {
      if (value[1][1] == guideState[i].email) {
        guideState[i][currentGuide] = "true";
        AsyncStorage.setItem("onBoardingGuideState", JSON.stringify(guideState))
        break;
      }
    }
  })
}

export function onBoardingGuideShown(props, data) {
  // console.log("onBoardingGuideShown====>1", props, data)
  AsyncStorage.getItem("OnBoardingJson").then((value) => {
    let parseJson = JSON.parse(value)
    parseJson.find(e => {
      if (!e.value && e.id === props) {
        e.value = true
        if (data?.fromAutoDismiss) {
          let postHogJson = {
            "id": props,
            "isSeen": false,
            "autoDismiss": true,
            "source": data?.screenNames
          };
          analyticsProvider.logPosthogAnalyticsJson(posthogEvents.OnBoardingGuide, postHogJson);
          let posonBoard = varProvider.onBoardingHomeGuideVar?.findIndex(e => e.id == props);
          if (posonBoard != -1) {
            varProvider.onBoardingHomeGuideVar.splice(posonBoard, 1);
          }
        }
      }
    })
    AsyncStorage.setItem("OnBoardingJson", JSON.stringify(parseJson))
  })
}

export function checkMaintenance() {
  if (varProvider.checkIfMaintenanceEnabled) {
    resJson = { "isMaintenance": posthogAsync?.getFeatureFlag(env.MAINTAINANCE_FLAG) }
    varProvider.checkIfMaintenanceEnabled.next(resJson);
  }
}