import * as apiProvider from './ApiProvider';
import * as sqlProvider from './SqlProvider';
import * as varProvider from './VarProvider';
import * as colProvider from './ColProvider';
import * as analyticsProvider from './AnalyticsProvider'
import * as storageProvider from './StorageProvider';
import config from '../config/config';
import { Platform } from 'react-native';
import screenNames from '../config/screenNames';
import posthogEvents from '../config/posthogEvents';
import RNFetchBlob from 'rn-fetch-blob';
import AsyncStorage from '@react-native-async-storage/async-storage';
import DeviceInfo from 'react-native-device-info';
import moment from 'moment';
import env from 'react-native-config'

//sql query to insert bookmark link in sqlite
export function insertBookmarkLink(tempJson, isLibrary) {
  return new Promise((resolve) => {
    var sqlQuery = "INSERT OR REPLACE INTO linkList (id, title, url, faviconUrl, isLibrary, orderIndex, createdAt, updatedAt, type, eResourceId, multiUrl, isLottieEnabled) VALUES ";
    var sqlParams = "";
    var sqlData = [];
    var pubApiUrl = "";
    var multUrls;
    for (var i = 0; i < tempJson.length; i++) {
      multUrls = [];
      let type = "", eResourceId = "";
      if (i == tempJson.length - 1) {
        sqlParams += "(?,?,?,?,?,?,?,?,?,?,?,?)";
      }
      else {
        sqlParams += "(?,?,?,?,?,?,?,?,?,?,?,?),";
      }
      if (isLibrary) {
        type = tempJson[i].type;
        if (tempJson[i]["type"] === "LinkTypeInstituteContent") {
          if (tempJson[i]["linkedInstContent"]["pubAPICreds"]) {
            pubApiUrl = generatePubApiUrl(tempJson[i]["linkedInstContent"].libUrl, tempJson[i]["linkedInstContent"]["pubAPICreds"]["type"]["id"], tempJson[i]["linkedInstContent"].id);
          }
          else if (tempJson[i]["linkedInstContent"]["multiUrls"].length >= 1) {
            pubApiUrl = tempJson[i]["linkedInstContent"]["multiUrls"][0].url
            multUrls = tempJson[i]["linkedInstContent"]["multiUrls"];
          }
          else {
            pubApiUrl = tempJson[i]["linkedInstContent"]["libUrl"];
          }
          eResourceId = tempJson[i]["linkedInstContent"].id;
        } else {
          if (tempJson[i]["pubAPICreds"]) {
            pubApiUrl = generatePubApiUrl(tempJson[i].url, tempJson[i]["pubAPICreds"]["type"]["id"], undefined);
          }
          else {
            pubApiUrl = tempJson[i]["url"];
          }
        }
      }
      else {
        pubApiUrl = tempJson[i]["url"];
      }
      sqlData.push(tempJson[i].id, tempJson[i].title, pubApiUrl, tempJson[i].faviconUrl, isLibrary, typeof (tempJson[i].orderIndex) === 'number' ? tempJson[i].orderIndex : i, new Date(tempJson[i].createdAt).getTime(), new Date(tempJson[i].updatedAt).getTime(), type, eResourceId, JSON.stringify(multUrls), tempJson[i].isLottieEnabled);
    }
    if (sqlData.length != 0) {
      sqlProvider.insertDynamic(sqlQuery, sqlParams, sqlData).then((sqlData) => {
        resolve();
      });
    } else {
      resolve();
    }
  });
}

//sql query to add search configs
export function insertSearchConfigSql(tempJson) {
  return new Promise((resolve) => {
    var sqlQuery = "INSERT OR REPLACE INTO searchConfigList (id, title, searchURL, iconURL, orderIndex, isSelected, enablePPA, ppaConfigId, PPAInjectionConfig, PPAInstituteConfig) VALUES ";
    var sqlParams = "";
    var sqlData = [];
    for (var i = 0; i < tempJson.length; i++) {
      if (i == tempJson.length - 1) {
        sqlParams += "(?,?,?,?,?, COALESCE((SELECT isSelected FROM searchConfigList WHERE id=?), 0),?,?,?,?)";
      }
      else {
        sqlParams += "(?,?,?,?,?, COALESCE((SELECT isSelected FROM searchConfigList WHERE id=?), 0),?,?,?,?),";
      }
      sqlData.push(tempJson[i].id, tempJson[i].title, tempJson[i].searchURL, tempJson[i]["masterSearch"]["iconURL"], tempJson[i].orderIndex, tempJson[i].id, JSON.stringify(tempJson[i].enablePPA), JSON.stringify(tempJson[i].ppaConfigId), JSON.stringify(tempJson[i].PPAInjectionConfig), JSON.stringify(tempJson[i].PPAInstituteConfig));
    }

    if (sqlData.length != 0) {
      sqlProvider.insertDynamic(sqlQuery, sqlParams, sqlData).then((sqlData) => {
        resolve();
      });
    }
  });
}

//sql query to update search config list
export function updateSearchConfig(id) {
  return new Promise((resolve) => {
    var sqlQuery;
    var sqlData = [];
    sqlQuery = "UPDATE searchConfigList set isSelected=CASE WHEN id=? then ? else ? end";
    sqlData.push(id, 1, 0);

    sqlProvider.updateDynamic(sqlQuery, sqlData).then((sqlData) => {
      resolve();
    });
  });
}

//sql query to delete search config list
export function deleteSearchConfigSql(deleteIds) {
  return new Promise((resolve) => {
    var sqlQuery = "DELETE FROM searchConfigList where id IN ";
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

//sql query to check if there is any selected search config
export function isSearchConfigSelected() {
  return new Promise((resolve, reject) => {
    var sqlData = [];
    sqlData.push(1);

    var sqlQuery = "SELECT id,isSelected FROM searchConfigList WHERE isSelected=?";

    sqlProvider.getDynamic(sqlQuery, sqlData).then((data) => {
      resolve(data);
    }).catch((error) => {
      reject(error);
    });
  });
}

//sql query to add recent search keyword
export function insertSearchKeywordsSql(tempJson) {
  return new Promise((resolve) => {
    var sqlQuery = "INSERT OR REPLACE INTO searchKeywordList (id, title, createdAt, updatedAt) VALUES ";
    var sqlParams = "";
    var sqlData = [];
    for (var i = 0; i < tempJson.length; i++) {
      if (i == tempJson.length - 1) {
        sqlParams += "(?,?,?,?)";
      }
      else {
        sqlParams += "(?,?,?,?),";
      }
      sqlData.push(tempJson[i].id, tempJson[i].keyword, new Date(tempJson[i].createdAt).getTime(), new Date(tempJson[i].updatedAt).getTime());
    }

    if (sqlData.length != 0) {
      sqlProvider.insertDynamic(sqlQuery, sqlParams, sqlData).then((sqlData) => {
        resolve();
      });
    }
  });
}

//sql query to delete search keyword list
export function deleteSearchKeywordsSql(deleteIds) {
  return new Promise((resolve) => {
    var sqlQuery = "DELETE FROM searchKeywordList where id IN ";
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

//sql query to delete bookmark links
export function deleteLinkSql(deleteLinkIds) {
  return new Promise((resolve) => {
    var sqlQuery = "DELETE FROM linkList where id IN ";
    var sqlParams = "(";
    var sqlData = [];
    for (var i = 0; i < deleteLinkIds.length; i++) {
      if (i == deleteLinkIds.length - 1) {
        sqlParams += "?)";
      }
      else {
        sqlParams += "?,";
      }
      sqlData.push(deleteLinkIds[i]);
    }

    sqlQuery += sqlParams;
    sqlProvider.deleteDynamic(sqlQuery, sqlData).then((sqlData) => {
      resolve();
    });
  });
}

//sql query to get bookmark links
export function getLinkSql(flag) {
  return new Promise((resolve, reject) => {
    var sqlQuery;
    if (flag) {
      sqlQuery = "SELECT * FROM linkList where isLibrary=1 ORDER BY orderIndex ASC";
    } else {
      // sqlQuery = "SELECT * FROM linkList ORDER BY orderIndex ASC";
      sqlQuery = "SELECT * FROM linkList where isLibrary=0 ORDER BY orderIndex ASC";
    }
    var sqlData = [];
    sqlProvider.getDynamic(sqlQuery, sqlData).then((data) => {
      resolve(data);
    }).catch((error) => {
      reject(error);
    });
  });
}

export function isBookmarkInSql(url) {
  return new Promise((resolve, reject) => {

    var sqlData = [];
    sqlData.push(url);

    var sqlQuery = "SELECT * FROM linkList WHERE url=?";

    sqlProvider.getDynamic(sqlQuery, sqlData).then((data) => {
      resolve(data);
    }).catch((error) => {
      reject(error);
    });
  });
}

// to get list of my bookmarks
export function getUserLinkSql() {
  return new Promise((resolve, reject) => {
    var sqlQuery = "SELECT * FROM linkList where isLibrary=0";
    var sqlData = [];
    sqlProvider.getDynamic(sqlQuery, sqlData).then((data) => {
      if (data.length == 0 || data.length < 10) {
        resolve(data);
      } else {
        reject();
      }
    }).catch((error) => {
      reject(error);
    });
  });
}

//sql query to get search config
export function getSearchConfigSql() {
  return new Promise((resolve, reject) => {
    var sqlQuery = "SELECT * FROM searchConfigList ORDER BY orderIndex ASC";
    var sqlData = [];
    sqlProvider.getDynamic(sqlQuery, sqlData).then((data) => {
      resolve(data);
    }).catch((error) => {
      reject(error);
    });
  });
}

//sql query to get search keywords
export function getSearchKeywordsSql() {
  return new Promise((resolve, reject) => {
    var sqlQuery = "SELECT * FROM searchKeywordList ORDER BY updatedAt DESC";
    var sqlData = [];
    sqlProvider.getDynamic(sqlQuery, sqlData).then((data) => {
      resolve(data);
    }).catch((error) => {
      reject(error);
    });
  });
}

//graphql query to get app settings
export function getAppSettingsGraph() {
  return new Promise((resolve, reject) => {
    var graphQuery = `query {
      getAppSettings {
        success
        msg
        msgId
        data{
          id
          shouldShowJournalDetail
          optionalProxy
          logoUrl
          coverUrl
          updatedAt
          allowFormSubmission
          isAiChatbotEnabled
          links{
            id
            title
            url
            faviconUrl
            createdAt
            updatedAt
          }
          searchConfigs{
            id
            title
            searchURL
            orderIndex
            enablePPA
            ppaConfigId
            PPAInjectionConfig
            PPAInstituteConfig
            masterSearch{
              iconURL
            }
          }
          homeLayout{
            brandCoverType
            recentlySaved
            userBookmarkMax
            addressBarEnabled
          }
          ppaConfig {
            id
            orderConfig
            configLevel
            enableForAll
            allowedUserCat {
              ucId
            }
            masterPPAConfig {
              serviceName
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
      if (result["data"]["getAppSettings"]["success"]) {
        var resultData = result["data"]["getAppSettings"]["data"];
        resolve(resultData);
        if (resultData["searchConfigs"]) {
          insertSearchConfigSql(resultData["searchConfigs"]);
        }
      }
      else {
        reject();
      }
    }).catch((error) => {
      reject();
    });
  });
}

function generatePubApiUrl(url, apiCredId, contentId) {
  pubApiUrl = config.pubApiUrl;
  if (contentId === undefined) {
    pubApiUrl = pubApiUrl + "?url=" + encodeURIComponent(url);
  }
  pubApiUrl = pubApiUrl.replace(/:instituteContentId/g, contentId !== undefined ? contentId : "link");
  pubApiUrl = pubApiUrl.replace(/:APIIntegrationTypeId/g, apiCredId);
  let deviceLocale = apiProvider.getLocales();
  pubApiUrl = pubApiUrl.replace(/:lang/g, deviceLocale);
  let deviceOS = (Platform.OS == "ios") ? "IOS" : "ANDROID";
  return pubApiUrl.replace(/:deviceType/g, deviceOS);
}

//graphql query to get app settings
export function getHomeScreenDataGraph() {
  return new Promise((resolve, reject) => {
    var graphQuery = `query {
      getAllHomeScreenData(links: true, libLinks: true, searchKeywords: true) {
        success
        msg
        msgId
        data{
          links{
            id
            title
            url
            faviconUrl
            createdAt
            updatedAt
          }
          libLinks{
            id
            title
            url
            type
            faviconUrl
            createdAt
            updatedAt
            isLottieEnabled
            pubAPICreds{
              id
              type{
                id
              }
            }
            linkedInstContent{
              id
              libUrl
              pubAPICreds{
                id
                type{
                  id
                }
              }
              multiUrls{
                id
                url
                resourceGroup{
                  id
                  name
                }
              }
            }
          }
          searchKeywords{
            id
            keyword
            createdAt
            updatedAt
          }
        }
      }
    }`;
    var graphHeader = {
    };
    var graphData = {
    };

    apiProvider.executeQuery(graphQuery, graphHeader, graphData).then((result) => {
      if (result["data"]["getAllHomeScreenData"]["success"]) {
        var resultData = result["data"]["getAllHomeScreenData"]["data"];
        resolve(resultData);
        insertSearchKeywordsSql(resultData["searchKeywords"]);
      }
      else {
        reject();
      }
    }).catch((error) => {
      reject();
    });
  });
}

//graphql query to add link
export function addLinkGraph(tempJson) {
  return new Promise((resolve, reject) => {
    var graphQuery = `mutation addLinks($title: String!, $url: String!){
      addLinks(title: $title, url: $url){
        msg
        msgId
        success
        data{
          id
          title
          url
          faviconUrl
          createdAt
          updatedAt
        }
      }
    }`;
    var graphHeader = {
    };
    var graphData = {
      "title": tempJson.title,
      "url": tempJson.url
    };
    var otherData = {
    };

    apiProvider.executeMutation(graphQuery, graphHeader, graphData, otherData, false).then((result) => {
      if (result["data"]["addLinks"]["success"]) {
        var resultData = result["data"]["addLinks"]["data"];
        var resJson = { "data": resultData, "success": true, "msg": result["data"]["addLinks"]["msg"] }
        let postHogJson = {
          "type": 'Add',
          "id": resultData[resultData.length - 1].id,
          "isSuccess": true,
          "url": resultData[resultData.length - 1].url,
        };
        // console.log("resultData", resultData);
        resolve(resJson);
        analyticsProvider.logPosthogAnalyticsJson(posthogEvents.BookmarkAction, postHogJson)
      }
      else {
        var resJson = { "data": [], "success": false, "msg": result["data"]["addLinks"]["msg"] }
        resolve(resJson);
        let postHogJson = {
          "type": 'Add',
          "id": "",
          "isSuccess": false,
          "url": tempJson.url,
          "errorMsg": result["data"]["addLinks"]['msg'],
          "errorCode": result["data"]["addLinks"]['msgId'],
        };
        analyticsProvider.logPosthogAnalyticsJson(posthogEvents.BookmarkAction, postHogJson)
      }
    }).catch((error) => {
      reject();
    });
  });
}

//graphql query to delete link
export function deleteLinkGraph(tempJson, deleteItem) {
  return new Promise((resolve, reject) => {
    var graphQuery = `mutation deleteLinks($deletedIds: [LinkIDInput!]){
      deleteLinks(deletedIds: $deletedIds, delLinks: true, delSearchKeywords: false){
        msg
        msgId
        success
      }
    }`;
    var graphHeader = {
    };
    var graphData = {
      "deletedIds": tempJson
    };
    var otherData = {
    };

    apiProvider.executeMutation(graphQuery, graphHeader, graphData, otherData, false).then((result) => {
      if (result["data"]["deleteLinks"]["success"]) {
        let postHogJson = {
          "type": 'Delete',
          "id": deleteItem.id,
          "isSuccess": true,
          "url": deleteItem.url
        };
        resolve();
        analyticsProvider.logPosthogAnalyticsJson(posthogEvents.BookmarkAction, postHogJson)
      }
      else {
        let postHogJson = {
          "type": 'Delete',
          "id": deleteItem.id,
          "isSuccess": false,
          "url": deleteItem.url,
          "errorMsg": result["data"]["deleteLinks"]['msg'],
          "errorCode": result["data"]["deleteLinks"]['msgId'],
        };
        reject();
        analyticsProvider.logPosthogAnalyticsJson(posthogEvents.BookmarkAction, postHogJson)
      }
    }).catch((error) => {
      reject();
    });
  });
}


//graphql query to add link
export function addKeywordGraph(tempJson) {
  return new Promise((resolve, reject) => {
    var graphQuery = `mutation addSearchKeywords($searchKeywordsInputData: [RecentSearchKeywordsInput!]!){
      addSearchKeywords(searchKeywordsInputData: $searchKeywordsInputData){
        msg
        msgId
        success
        data{
          id
          keyword
          createdAt
          updatedAt
        }
      }
    }`;
    var graphHeader = {
    };
    var graphData = {
      "searchKeywordsInputData": tempJson
    };
    var otherData = {
    };

    apiProvider.executeMutation(graphQuery, graphHeader, graphData, otherData, false).then((result) => {
      if (result["data"]["addSearchKeywords"]["success"]) {
        var resultData = result["data"]["addSearchKeywords"]["data"];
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

//graphql query to get app version for force update
export function getForceUpdateDataGraph(currentVer) {
  return new Promise((resolve, reject) => {
    var graphQuery = `query validateMyAppVersion($myVersion: String!){
        validateMyAppVersion(myVersion: $myVersion){
        msgId
        data{
          min
          your
          current
          status
        }
        success
      }
    }`;
    var graphHeader = {
    };
    var graphData = {
      "myVersion": currentVer
    };

    apiProvider.executeQuery(graphQuery, graphHeader, graphData).then((result) => {
      if (result["data"]["validateMyAppVersion"]["success"]) {
        var resultData = result["data"]["validateMyAppVersion"]["data"];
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

//graphql query to delete search keywords
export function deleteKeywordGraph(tempJson) {
  return new Promise((resolve, reject) => {
    var graphQuery = `mutation deleteLinks($deletedskIDs: [SearchKeywordIDInput!]){
      deleteLinks(deletedskIDs: $deletedskIDs, delSearchKeywords: true, delLinks: false){
        msg
        msgId
        success
      }
    }`;
    var graphHeader = {
    };
    var graphData = {
      "deletedskIDs": tempJson
    };
    var otherData = {
    };

    apiProvider.executeMutation(graphQuery, graphHeader, graphData, otherData, false).then((result) => {
      if (result["data"]["deleteLinks"]["success"]) {
        resolve();
      }
      else {
        reject(result);
      }
    }).catch((error) => {
      reject();
    });
  });
}

//graphql query to get UserCategory list
export function getUserCategoryList(tempJson) {
  return new Promise((resolve, reject) => {
    var topArgument = "", bottomArgument = "", graphData = {};
    if (tempJson.searchText) {
      topArgument = `$searchText: String, $instituteId: ID!, $first: Int!, $skip: Int!`;
      bottomArgument = `where: { institute: { id: $instituteId }, name_contains: $searchText }, orderby: name_ASC, first: $first, skip: $skip`;
    } else {
      topArgument = `$instituteId: ID!, $first: Int!, $skip: Int!`;
      bottomArgument = `where: { institute: { id: $instituteId }}, orderby: name_ASC, first: $first, skip: $skip`;
    }

    graphData = {
      "searchText": tempJson.searchText ? tempJson.searchText.trim() : null,
      "instituteId": tempJson.instituteId,
      "first": tempJson.first,
      "skip": tempJson.skip
    };

    var graphQuery = `query getUserCategoriesOfInstituteForSignUp(` + topArgument + `){
      getUserCategoriesOfInstituteForSignUp(`+ bottomArgument + `){
        success
        msg
        msgId
        data {
          name
          ucId
        }
      }
    }`;
    var graphHeader = {
    };

    apiProvider.executeQuery(graphQuery, graphHeader, graphData).then((result) => {
      if (result["data"]["getUserCategoriesOfInstituteForSignUp"]["success"]) {
        var resultData = result["data"]["getUserCategoriesOfInstituteForSignUp"]["data"];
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

//graphql query to set user category
export function setUserCategory(ucId) {
  return new Promise((resolve, reject) => {
    var graphQuery = `mutation editUserProfile($ucId: String){
      editUserProfile(updateInput: {ucId: $ucId}){
        success
        msg
        msgId
      }
    }`;
    var graphHeader = {
    };
    var graphData = {
      "ucId": ucId
    };
    var otherData = {};

    apiProvider.executeMutation(graphQuery, graphHeader, graphData, otherData, false).then((result) => {
      if (result["data"]["editUserProfile"]["success"]) {
        resolve();
      }
      else {
        reject();
      }
    }).catch((error) => {
      reject();
    });
  });
}

export function getFaviconUrl(str) {
  return new Promise((resolve, reject) => {
    storageProvider.getItem("token").then(async (tokenValue) => {
      var url = config.iconUrl + str;
      var deviceId = await DeviceInfo.getUniqueId();
      var deviceOS = (Platform.OS == "ios") ? "IOS" : "ANDROID";
      var header = {
        'X-Device': deviceOS,
        'X-DeviceID': deviceId,
      };
      if (tokenValue) {
        header['x-Authorization'] = tokenValue;
      }
      fetch(url, {
        method: 'GET',
        headers: header,
      })
        .then((response) => response.json())
        .then((responseJson) => {
          resolve(responseJson);
        })
        .catch((error) => {
          reject(error);
        });
    });
  });
}

export function addRandomStrToImgPath() {
  return "?" + Math.random();
}

//to send signal to home to fetch article list from sqlite
export function sendSignalToHomeOrCollection(flag) {
  var isForHome = flag ? flag : false;
  let resJson = {};
  resJson["data"] = [];
  resJson["isForHome"] = isForHome;
  resJson["alreadySynced"] = true;
  resJson["error"] = false;
  if (varProvider.articleObserver) {
    varProvider.articleObserver.next(resJson);
  }
}

// to excute head request
export function makeHeadRequestS3(url) {
  return new Promise((resolve, reject) => {
    fetch(url, {
      method: 'HEAD',
      headers: {
        'Cache-Control': 'no-cache'
      }
    })
      .then((response) => {
        resolve(response);
      }).catch((error) => {
        reject(error);
      })
  });
}

// to execute get request
export function makeGetRequestS3(url) {
  return new Promise((resolve, reject) => {
    fetch(url, {
      method: 'GET',
      headers: {
        'Cache-Control': 'no-cache'
      }
    })
      .then((response) => response.json())
      .then((response) => {
        resolve(response);
      }).catch((error) => {
        reject(error);
      })
  });
}

export function sortByOrderIndex(a, b) {
  a = Number(a.orderIndex);
  b = Number(b.orderIndex);
  return a - b;
}

//deepLink check function from anywhere any screen in the app 
export function screenNameCheckForDeepLink() {
  let screenArr = [screenNames.Help, screenNames.AddTags, screenNames.UsagePolicy, screenNames.Notifications, screenNames.Highlights, screenNames.AnnouncementsData,
  screenNames.ServicesForm, screenNames.FollowUS, screenNames.SettingHelpCenter, screenNames.Announcements, screenNames.ShareArticle,
  screenNames.MoveToCollection, screenNames.UniversalSearchSavedArticle, screenNames.UniversalSearchContent,
  screenNames.ContentDescription, screenNames.Services, screenNames.ArticleNotifier]
  if (screenArr.includes(varProvider.currentScreen))
    return true
  else return false
}

export const openExternalLinkAlertCheck = (url) => {
  let listOfDomains = [];
  listOfDomains = varProvider.whiteListedDomainList.split(',');
  var isInWhitelistedDomain = colProvider.isInWhitelistedDomain(url.toLowerCase(), listOfDomains);
  if (listOfDomains.includes(isInWhitelistedDomain)) {
    return true
  }
  return false;
}

export function postHogBookmarkLibraryOpenEvent(item) {
  const { url, isLibrary, id, title, eResourceId, type } = item;
  if (isLibrary == 0) {
    let postHogJson = {
      "id": id,
      "url": url
    };
    analyticsProvider.logPosthogAnalyticsJson(posthogEvents.OpenBookmark, postHogJson)
  } else if (isLibrary == 1) {
    let postHogJson = {
      "id": id,
      "title": title,
      "url": url,
      ...(type == "LinkTypeInstituteContent" && { "eResourceId": eResourceId }),
      "isInstituteContent": type == "LinkTypeInstituteContent" ? true : false
    };
    analyticsProvider.logPosthogAnalyticsJson(posthogEvents.OpenLibraryRecommended, postHogJson)
  }
}

export function checkArticleNotifierInstituteAccess() {
  return new Promise(async (resolve, reject) => {
    storageProvider.getItem('token').then(tokenValue => {
      // console.log('token \t token \t', tokenValue);
      var url =
        config.articleNotifierBaseUrl + config.articleNotifierUrlAccess;
      var header = {
        'X-Language': apiProvider.getLocales(),
      };
      if (tokenValue) {
        header['x-authorization'] = tokenValue;
      }
      fetch(url, {
        method: 'GET',
        headers: header,
      })
        .then(response => response.json())
        .then(responseJson => {
          // console.log('responseJson', responseJson);
          if (responseJson.data) {
            // console.log('responseJson.data', responseJson.data);
            AsyncStorage.setItem('articleNotifierInstituteAccess', JSON.stringify(responseJson?.data?.isFeatureFlagEnabled))
            varProvider.articleNotifierInstituteAccess = responseJson?.data?.isFeatureFlagEnabled
          } else {
            // console.log('responseJson.msg', responseJson?.msg);
          }
          resolve(responseJson);
        })
        .catch(error => {
          // console.log(error);
          reject();
        });
    });
  });
}

export function getUserArticleNotifierPreference() {
  return new Promise(async (resolve, reject) => {
    storageProvider.getItem('token').then(tokenValue => {
      // console.log('token \t token \t', tokenValue);
      var url =
        config.articleNotifierBaseUrl + config.articleNotifierUrlPreference;
      var header = {
        'X-Language': apiProvider.getLocales(),
      };
      if (tokenValue) {
        header['x-authorization'] = tokenValue;
      }
      fetch(url, {
        method: 'GET',
        headers: header,
      })
        .then(response => response.json())
        .then(responseJson => {
          // console.log('responseJson', responseJson);
          if (responseJson.data && responseJson.data.preference) {
            // console.log('responseJson.data', responseJson.data);
            varProvider.articleNotifierPreference = responseJson?.data?.preference.toString()
          } else {
            // console.log('responseJson.msg', responseJson?.msg);
          }
          resolve(responseJson);
        })
        .catch(error => {
          // console.log(error);
          reject();
        });
    });
  });
}

// fetch and save image in file
export function saveImage(url, id, imageName, needToCheckIfExist) {
  return new Promise((resolve, reject) => {
    var temporaryPath, targetPath;
    if (imageName) {
      temporaryPath = RNFetchBlob.fs.dirs.DocumentDir + "/temp_" + imageName + "_" + id + ".jpg";
      targetPath = RNFetchBlob.fs.dirs.DocumentDir + "/" + imageName + "_" + id + ".jpg";
    } else {
      temporaryPath = RNFetchBlob.fs.dirs.DocumentDir + "/temp_" + id + ".jpg";
      targetPath = RNFetchBlob.fs.dirs.DocumentDir + "/" + id + ".jpg";
    }

    RNFetchBlob
      .config({
        fileCache: true,
        // by adding this option, the temp files will have a file extension
        path: temporaryPath
      })
      .fetch('GET', url, {
      })
      .then(async (res) => {
        // the temp file path with file extension `png`
        // console.log(res);
        // console.log('The file saved to ', res.path());
        if (res["respInfo"] && res["respInfo"]["headers"]) {
          var types = colProvider.findValueOfProperty(res["respInfo"]["headers"], "content-type");
          if (types.length != 0) {
            var ctype = types[0];
            // check if downloaded file type is image or not. so we've kept two condition that we usually receive download fails
            if (ctype.indexOf("xml") == -1 && ctype.indexOf("html") == -1) {

              if (needToCheckIfExist) {
                let isExist = await RNFetchBlob.fs.exists(targetPath);
                if (isExist) {
                  await RNFetchBlob.fs.unlink(targetPath).catch((error) => { });
                }
              }

              RNFetchBlob.fs.mv(temporaryPath, targetPath).then((data) => {
                // console.log("file renamed successfully");
                var resolvedPath = "file://" + targetPath;
                resolve(resolvedPath);
              }).catch((err) => {
                // console.log(err);
                reject();
                RNFetchBlob.fs.unlink(targetPath).catch((error) => { });
              });

            } else {
              reject();
            }
          } else {
            reject();
          }
        } else {
          reject();
        }
      }).catch((err) => {
        reject(err);
      });
  });
}

export function deleteCachedDir() {
  let dirs = RNFetchBlob.fs.dirs;
  RNFetchBlob.fs.exists(dirs.CacheDir + '/cachedPdf/')
    .then((exists) => {
      if (exists) {
        return RNFetchBlob.fs.unlink(dirs.CacheDir + '/cachedPdf/').catch((error) => { });
      } else {
        // console.log('Directory does not exist.');
        return null;
      }
    })
    .then((res) => {
      if (res !== null) {
        // console.log('Directory deleted successfully.');
      }
    })
    .catch((error) => {
      // console.error('Error deleting directory:', error);
    });
}

export function checkRemainingMembershipDays(membershipExpiryDate) {
  let remainingDays;
  if (membershipExpiryDate) {
    let currentDate = moment();
    let expiryDate = moment(membershipExpiryDate);
    remainingDays = expiryDate.diff(currentDate, 'days');
    // console.log('Remaining days:', remainingDays);
  }
  return remainingDays;
}

export function checkRemainingMembershipHours(membershipExpiryDate) {
  let remaininghours;
  if (membershipExpiryDate) {
    let currentDate = moment();
    let expiryDate = moment(membershipExpiryDate);
    remaininghours = expiryDate.diff(currentDate, 'hours');
    // console.log('Remaining hours:', currentDate, expiryDate, remaininghours);
  }
  return remaininghours;
}

export const getDefaultTriggerJson = async () => {
  try {
    const response = await fetch(config.defaultChatBotTriggerJson, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
        'Cache-Control': 'no-cache'
      },
    });
    const responseJson = await response.json();
    // console.log('responseJson:===>', responseJson);
    return responseJson; // Return the result
  } catch (error) {
    // console.error('Error fetching trigger json:', error);
    return null;
  }
}

export const validateIDPSession = async (sessionToken) => {
  return new Promise(async (resolve, reject) => {
    const url = `${env.AUTH_URL}/idp/validate-login/${varProvider.currentInstituteId}`;
    // console.log('url:==>', url);
    var header = {
      'Content-Type': 'application/json',
    }
    header["X-Authorization"] = varProvider.lastToken
    header["X-DeviceID"] = await DeviceInfo.getUniqueId()
    const response = await fetch(url, {
      method: 'POST',
      headers: header,
      body: JSON.stringify({ "sessionToken": sessionToken }),
    }).catch((error) => {
      console.log('error', error);
    })

    const data = await response.json();
    if (data.acsUrl && data.SAMLResponse) {
      resolve(data);
      // setSAMLData({ acsUrl: data.acsUrl, SAMLResponse: data.SAMLResponse });
    } else {
      reject(data)
    }
  });
};
