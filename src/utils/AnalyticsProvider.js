import { Platform } from 'react-native';
import * as varProvider from './VarProvider';
import * as apiProvider from './ApiProvider';
import * as sqlProvider from './SqlProvider';
import * as colProvider from './ColProvider';
import * as storageProvider from './StorageProvider';
import config from '../config/config';
import NativeReachabilityModule from '../components/NativeReachabilityModule';
import DeviceInfo from 'react-native-device-info';
import * as RefinerProvider from '../utils/RefinerProvider'
import screenNames from '../config/screenNames';
import { translate } from '../locales/i18n';
import { posthogAsync } from '../config/posthog';
import posthogEvents from '../config/posthogEvents';
import staticConfig from '../config/staticConfig';
import * as connection from './Connection';
import moment from 'moment';

var lastTimestamp, isSendInProgress, numberOfRetry, mlInterval;

//initiallize one common json to be used for each event and start interval for sending events
export function initAnalyticsJson(flag) {
  return new Promise((resolve) => {
    storageProvider.getItem("token").then(async (tokenValue) => {
      varProvider.lastToken = tokenValue;
      let manufacturer = await DeviceInfo.getManufacturer();
      let deviceId = await DeviceInfo.getUniqueId();
      varProvider.analyticsJson = {
        "event_name": "ScreenView",
        "device": manufacturer + " " + DeviceInfo.getModel() + ", OS_VER: " + DeviceInfo.getSystemVersion(),
        "deviceId": deviceId,
        "platform": Platform.OS == "ios" ? "IOS" : "ANDROID",
        // "token": tokenValue,
        "appVersion": DeviceInfo.getVersion(),
        "event_ts": "",
        "params": {}
      }
      if (tokenValue)
        varProvider.analyticsJson["token"] = tokenValue;
      if (flag) {
        resolve(tokenValue);
        if (mlInterval)
          clearInterval(mlInterval);
        //start interval
        initTimeInterval();
      } else {
        resolve()
      }

    });
  });
}

// To send analytics event every 20 seconds
function initTimeInterval() {
  // console.log("init time interval called");
  //set retry count and last time stamp to fetch events which have occured before this timestamp
  numberOfRetry = 3;
  lastTimestamp = new Date().getTime();
  startSendProcess();

  mlInterval = setInterval(() => {
    //if sending is already in progress dont call startsendprocess again
    if (!isSendInProgress) {
      numberOfRetry = 3;
      lastTimestamp = new Date().getTime();
      startSendProcess();
    }
  }, 20000);
}

//to fetch and send 100 analytics events
function startSendProcess() {
  // console.log("start send process called");
  if (numberOfRetry > 0) {
    processAnalytics();
  } else {
    //failed to send data
    // console.log("number of retries exceeded");
  }
}

//main method which fetches events from sqlite table and then prepares json and send request to api
function processAnalytics() {
  // console.log("process analytics called: ");
  isSendInProgress = true;
  var localTimestamp = lastTimestamp;

  //fetch analytics events
  getAnalyticsSql().then((data) => {
    // console.log(data);
    if (data.length != 0) {
      var finalJson = [];
      //prepare json to be sent to query (unshift all the events for last in first)
      for (var i = 0; i < data.length; i++) {
        finalJson.unshift(JSON.parse(data[i]["analyticsData"]));
      }
      // console.log(finalJson);

      //send the request to api
      sendAnalyticsRequest(finalJson).then((res) => {
        if (res["success"]) {
          // delete old record by using last time stamp on successfull query execution
          deleteAnalyticsSql(localTimestamp).then(() => {
            isSendInProgress = false;
            startSendProcess();
          });
        } else {
          isSendInProgress = false;
          numberOfRetry--;
          startSendProcess();
        }
      }).catch(() => {
        //query failed
        isSendInProgress = false;
        numberOfRetry--;
        startSendProcess();
      });

    } else {
      //there aren't any events before said timestamp
      isSendInProgress = false;
    }
  });
}

//fetch request
function sendAnalyticsRequest(finalJson) {
  return new Promise(async (resolve, reject) => {
    var isDev = (Platform.OS == "ios") ? await NativeReachabilityModule.isDebugMode() : __DEV__;
    if (!isDev) {
      storageProvider.getItem("token").then((tokenValue) => {
        var analyticsUrl = config.analyticsUrl;
        var reqBody = {};
        reqBody["data"] = finalJson;
        var header = {
          'Content-Type': 'application/json',
        }
        if (tokenValue)
          header["X-Authorization"] = tokenValue
        fetch(analyticsUrl, {
          method: 'POST',
          headers: header,
          body: JSON.stringify(reqBody),
        })
          .then((response) => response.json())
          .then((responseJson) => {
            // console.log("send analytics request response");
            // console.log(responseJson);
            resolve(responseJson);
          })
          .catch((error) => {
            // console.log(error);
            reject();
          });
      });
    } else {
      //don't send event if in development
      resolve({ "success": true });
    }
  });
}

//sql query to add one-one analytics event to analytics list
export function insertAnalyticsSql(tempJson) {
  return new Promise((resolve) => {
    var sqlQuery = "INSERT OR REPLACE INTO analyticsList (id, analyticsData, createdAt, updatedAt) VALUES ";
    var sqlParams = "";
    var sqlData = [];
    for (var i = 0; i < tempJson.length; i++) {
      if (i == tempJson.length - 1) {
        sqlParams += "(?,?,?,?)";
      }
      else {
        sqlParams += "(?,?,?,?),";
      }
      sqlData.push(apiProvider.generateUUID(), tempJson[i], new Date().getTime(), new Date().getTime());
    }

    if (sqlData.length != 0) {
      sqlProvider.insertAnalyticsDynamic(sqlQuery, sqlParams, sqlData).then((sqlData) => {
        resolve();
      });
    }
  });
}

//sql query to get analytics list
export function getAnalyticsSql() {
  return new Promise((resolve, reject) => {
    let sqlArg = "createdAt < " + lastTimestamp;
    var sqlQuery = "SELECT * FROM analyticsList WHERE " + sqlArg + " ORDER BY createdAt ASC LIMIT 100";
    var sqlData = [];
    sqlProvider.getAnalyticsDynamic(sqlQuery, sqlData).then((data) => {
      resolve(data);
    }).catch((error) => {
      reject(error);
    });
  });
}

//sql query to delete analytics list
export function deleteAnalyticsSql(ts) {
  return new Promise((resolve) => {
    var sqlQuery = "DELETE FROM analyticsList WHERE id in (SELECT id FROM analyticsList WHERE createdAt < ? ORDER BY createdAt ASC LIMIT 100)"
    var sqlData = [];
    sqlData.push(ts);
    sqlProvider.deleteAnalyticsDynamic(sqlQuery, sqlData).then((sqlData) => {
      resolve();
    });
  });
}

//prepare and insert event json into sqlite
export function logAnalyticsJson(eventName, paramJson) {
  try {
    for (var key in paramJson) {
      if (typeof (paramJson[key]) != "string") {
        paramJson[key] = "";
      }
    }
    let analyticsJson = varProvider.analyticsJson;
    analyticsJson["event_name"] = eventName;
    if (varProvider.lastToken) {
      analyticsJson["token"] = varProvider.lastToken;
    }
    else {
      varProvider.analyticsJson["ses_id"] = varProvider.sessionId;
      varProvider.analyticsJson["iid"] = varProvider.instituteId
    }

    analyticsJson["event_ts"] = new Date().getTime();
    analyticsJson["params"] = paramJson;

    //refiner tracking event and tracking screen
    RefinerProvider.TrackScreenTrackEvent(eventName, paramJson)

    let tempList = [];
    tempList.push(JSON.stringify(analyticsJson));
    // console.log(JSON.stringify(analyticsJson))
    insertAnalyticsSql(tempList);
    varProvider.triggerObserver.next(analyticsJson)
  } catch (error) {
  }
}

//this will log open access content event (LIKE, DISLIKE, OPEN (browser))
export function logOAevents(type, detailItem) {
  storageProvider.getItem('token').then(async tokenValue => {
    let url = config.oaAccessLogUrl;
    let header = {
      'X-Language': apiProvider.getLocales(),
      'Content-Type': 'application/json',
    };
    let bodyData = {
      "id": detailItem.id,
      "title": detailItem.title ? detailItem.title : "",
      "subject": detailItem.subject ? detailItem.subject : "",
      "publisher": detailItem.publisher ? detailItem.publisher : "",
      "url": detailItem.landingPageUrl ? detailItem.landingPageUrl : "",
      "source_title": detailItem.source_title ? detailItem.source_title : "",
      "event": type
    }
    // console.log('bodyData', bodyData);
    if (tokenValue) {
      header['x-authorization'] = tokenValue;
    }
    return await fetch(url, {
      method: 'POST',
      headers: header,
      body: JSON.stringify(bodyData),
    })
      .then(response => response.json())
      .then(responseJson => {
        // console.log('responseJson', responseJson);
      })
      .catch(error => {
        // console.log('error', error);
      })
  })
}
// this will log event in posthog 
export function logPosthogAnalyticsJson(eventName, paramJson) {
  // console.log(eventName)
  // console.log(paramJson)
  posthogAsync.capture(eventName, paramJson);
}
// this will log manual capture screen in posthog 
export function logPosthogAnalyticsScreenJson(screen, paramJson) {
  posthogAsync.screen(screen, paramJson);
}

export function logSearchEvent(keyword, source) {
  let searchJson = {
    "keyword": keyword,
    "source": source
  }
  logAnalyticsJson("Search", searchJson);
}

export function logBookmarkSaveEvent(url) {
  let bookmarkSaveJson = {
    "url": url,
    "source": "Browser"
  }
  logAnalyticsJson("BookmarkSave", bookmarkSaveJson);
}

export function logVPNEvent(isCreated) {
  const vpnJson = { "isConfigured": isCreated ? 'true' : 'false' };
  logAnalyticsJson("VPN", vpnJson);
  logPosthogAnalyticsJson(posthogEvents.VpnConfig, vpnJson)
}

export function logShareEvent(url, medium) {
  let shareJson = {
    "medium": medium,
    "url": url
  };
  logAnalyticsJson("Share", shareJson);
}

export function logCollectionChangeEvent(name, source) {
  let collectionChangeJson = {
    "name": name,
    "source": source
  }
  logAnalyticsJson("CollectionChange", collectionChangeJson);
}
export function logCollectionSaveEvent(name) {
  let collectionSaveJson = {
    "name": name,
    "source": "Collection"
  }
  logAnalyticsJson("CollectionSave", collectionSaveJson);
}

export function logUniversalSearchEvent(keyword) {
  let searchJson = {
    "keyword": keyword,
    "source": screenNames.UniversalSearch
  }
  logAnalyticsJson("Search", searchJson);
}
export function logOpenArticleNotifierPostHogEvent(item, index) {
  const posthogJson = {
    source: screenNames.ArticleNotifier,
    id: item._id,
    itemIndex: index + 1,
    type: staticConfig.journal,
    biblioTitle: item.containerTitle[0]
  }
  logPosthogAnalyticsJson(posthogEvents.OpenNotifierArticle, posthogJson);
}
export function logOpenEResourcePostHogEvent(source, item, index, target, menuType, menuItemId) {
  const isArticleNotifier = source === screenNames.ArticleNotifier;
  const isUniversal = source === staticConfig.Universal;

  const postHogJson = {
    source,
    itemIndex: index + 1,
    id: isArticleNotifier ? item._id : item.id,
    type: isArticleNotifier ? staticConfig.journal : item.type === staticConfig.file ? staticConfig.link : item.type,
    title: item.title
  };

  if (!isArticleNotifier && !isUniversal && menuItemId) {
    postHogJson.targetId = menuItemId;
  }

  if (!isArticleNotifier && !isUniversal && menuType) {
    postHogJson.targetType = menuType;
  }

  if (!isUniversal && !isArticleNotifier && target) {
    postHogJson.target = target;
  }
  logPosthogAnalyticsJson(posthogEvents.OpenEResources, postHogJson);
}

export function logFilterPosthogEvent(type, source, filterSelectedList, currentTitle, menuItemId, searchText) {
  let filterList;
  let posthogJson;
  if (typeof (filterSelectedList) == 'string') {
    filterList = filterSelectedList;
  } else {
    if (varProvider.currentScreen === screenNames.UniversalOAArticle) {
      filterList = filterSelectedList?.join(', ');
    } else {
      filterList = filterSelectedList?.map(item => item.title).join(', ');
    }
  }
  if (source == screenNames.ArticleNotifier) {
    posthogJson = {
      source,
      type,
      "filterBy": filterList
    }
  } else {
    if (source == staticConfig.eResources) {
      posthogJson = {
        source,
        type,
        "filterBy": filterList,
        target: currentTitle,
        targetId: menuItemId,
      }
    } else {
      posthogJson = {
        source,
        type,
        "filterBy": filterList,
      }
    }
    if (searchText) {
      posthogJson.keyword = searchText
    }
  }
  // console.log('posthogJson:====>',posthogJson);
  logPosthogAnalyticsJson(posthogEvents.Filter, posthogJson);
}

export function logSearchKeywordEvent(keyword, source) {
  let searchKeywordJson = {
    "keyword": keyword,
    "source": varProvider.activeScreen.includes(staticConfig.Universal) ? staticConfig.Universal :
      source === varProvider.searchEngine ? varProvider.activeScreen : source,
    "searchEngine": varProvider.isUniversalSearchActive ? "MyLOFT Search" : varProvider.searchEngine,
    "url": null
  };
  logAnalyticsJson("SearchKeyword", searchKeywordJson);
}
export function logContentOpenEvent(_apiType, contentItem, source, widgetName, widgetId) {
  let apiType = _apiType !== staticConfig.internal ? staticConfig.external : staticConfig.internal;
  const contentOpenJson = {
    "apiType": apiType,
    "eResourceId": contentItem.id,
    "source": source
  }
  if (source === screenNames.homeWidget) {
    contentOpenJson.widgetName = widgetName;
    contentOpenJson.widgetId = widgetId;
  }
  if (contentItem.type) {
    if (contentItem.type === staticConfig.file) {
      contentItem.type = staticConfig.link;
    }
    contentOpenJson.type = contentItem.type;
  }
  if (apiType !== staticConfig.internal) {
    contentOpenJson.eResourceName = contentItem.title;
  }
  // console.log('logContentOpenEvent:==>', contentOpenJson);

  logAnalyticsJson("eResourceOpen", contentOpenJson);
}

export function logOpenArticlePostHogEvent(item, index, source, target) {
  const { title, id, url, type, isReadable } = item;
  const isOffline = !connection.isConnectedFun() ? true : false;
  const postHogJson = {
    title,
    itemIndex: index + 1,
    id,
    url,
    source,
    articleType: source == screenNames.Shared ? "HTML" : type,
    ...(source !== screenNames.Shared && { isScrapped: isReadable }),
    ...(target && { target }),
    isOffline
  };
  logPosthogAnalyticsJson(posthogEvents.OpenArticle, postHogJson);
}
export function logOpenAnnPostHogEvent(type, item, source) {
  const posthogJson = {
    id: item.id,
    source,
    type
  };
  if (type === "Direct_Url") {
    posthogJson.url = item.url;
  }
  logPosthogAnalyticsJson(posthogEvents.OpenAnnouncement, posthogJson);

  let tempSrc = source
  if (source === "List") {
    tempSrc = "Announcements"
  } else if (source === "Push Notification") {
    tempSrc = "PushNotification"
  }
  const anaylticsJson = {
    "announcementId": item.id,
    "source": tempSrc,
    "type": type
  }
  logAnalyticsJson("AnnouncementOpen", anaylticsJson);
}

export function commonArticleActionsPostHogEvent(item, type, isSuccess, errorMsg, errorCode) {
  const isShareType = type === "Share";
  const isAddRemoveTagType = type === "Add Remove Tag";
  let source;
  if (varProvider.selectedCollectionId == "favoriteArticles" && varProvider.currentScreen === screenNames.Collections) {
    source = 'Favourites'
  } else {
    source = varProvider.currentScreen.includes(screenNames.UniversalSearchSavedArticle) ? staticConfig.Universal : varProvider.currentScreen;
  }
  const prop_tagName = isAddRemoveTagType && item.tagNameForPostHog.join(', ');
  const id = isShareType || isAddRemoveTagType ? item.articleId : item.id;
  const prop_medium = "MyLOFT"
  const propUrl = isShareType || isAddRemoveTagType ? item.articleURL : item.url;

  const postHogJson = {
    type,
    id,
    isSuccess,
    source,
    ...((type === "Fav UnFav") && { "isFavourite": item.isFavorite }),
    ...(isAddRemoveTagType && { prop_tagName }),
    ...(isShareType && { prop_medium }),
    ...(propUrl && { propUrl }),
    ...(isSuccess ? {} : { errorMsg, errorCode }),
  };

  if (varProvider.currentScreen === screenNames.Collections) {
    postHogJson.target = varProvider.selectedCollectionName;
  }
  logPosthogAnalyticsJson(posthogEvents.ArticleActions, postHogJson);
}

export function logPostHogSearchEvent(keyword, source, type, responseTime, target, isDataFound, universalTabObserver) {
  try {
    let searchPostHogJson = {
      "keyword": keyword,
      "source": source === screenNames.Content ? "eResources" : source,
      "type": type
    };
    if (type === "External") {
      searchPostHogJson["target"] = varProvider.searchEngine;
    } else if (type == "Local" || type === 'Universal') {
      if (target !== "") {
        searchPostHogJson["target"] = target;
      }
      const responseTimeMoment = moment(responseTime, 'hh:mm:ss a');
      const currentTimeMoment = moment();
      const timeDifferenceInSeconds = ((currentTimeMoment.diff(responseTimeMoment, 'milliseconds')) / 1000).toFixed(2);
      searchPostHogJson["latencyTime"] = parseFloat(timeDifferenceInSeconds);
      searchPostHogJson["isDataFound"] = isDataFound;

      if (type === 'Universal') {
        if (varProvider.isFromUniversalWidget) {
          searchPostHogJson["previousTab"] = "";
          searchPostHogJson["currentTab"] = "AICurate";
        } else {
          searchPostHogJson["previousTab"] = universalTabObserver.previousUniversalTab;
          searchPostHogJson["currentTab"] = universalTabObserver.currentUniversalTab;
        }
      }
    }
    // console.log("searchPostHogJson:===>", searchPostHogJson);
    logPosthogAnalyticsJson(posthogEvents.SearchKeyword, searchPostHogJson);
  } catch (error) {
    // console.log('searchPostHogJson error', error);
  }
}

export function favUnFavEResourcePostHogEvent(isSuccess, tempJson, errorMsg, errorCode) {
  const typeArr = [screenNames.Content, staticConfig.customLink, staticConfig.instituteContent, staticConfig.database, staticConfig.journal, staticConfig.ebook, staticConfig.customInstituteContent, staticConfig.filtered];
  const isFavorite = tempJson.contentType?.includes(staticConfig.favorite) || tempJson.contentType?.includes(staticConfig.favoriteLinksFiles);
  let source;
  if (isFavorite) {
    source = "Favourites";
  } else if (varProvider.currentScreen === screenNames.JournalArticles) {
    source = screenNames.JournalArticles;
  } else if (typeArr.includes(varProvider.currentScreen)) {
    source = staticConfig.eResources
  } else {
    source = staticConfig.Universal;
  }
  const postHogJson = {
    type: "Fav UnFav",
    isSuccess,
    source,
    isFavourite: tempJson.isFavorite,
    id: tempJson.contentIds[0],
    title: tempJson.title
  };
  if (isFavorite || source === staticConfig.eResources) {
    postHogJson.target = tempJson.menuItemTitle;
    postHogJson.targetId = tempJson.menuItemId;
    postHogJson.targetType = tempJson.menuItemType;
  }
  if (!isSuccess) {
    postHogJson.errorMsg = errorMsg;
    postHogJson.errorCode = errorCode;
  }
  logPosthogAnalyticsJson(posthogEvents.EResourceFavUnFav, postHogJson);
}

export function saveArticlePostHogEvent(isSuccess, tempJson, errorMsg, errorCode) {
  const postHogJson = {
    name: tempJson.title,
    url: tempJson.url,
    type: tempJson.type,
    source: varProvider.refScreenForPostHogEvent,
    doi: tempJson.doi,
    isReadable: tempJson.isReadable,
    isSuccess: isSuccess,
    ...(isSuccess ? {} : { errorMsg, errorCode }),
  };

  logPosthogAnalyticsJson(posthogEvents.ArticleSave, postHogJson);
}

export function sortPosthogEvent(tempJson) {
  const postHogJson = {
    sortBy: tempJson.sortBy === 1 ? "Date" : "Alphabetical",
    source: tempJson.source,
    ...((tempJson.source !== staticConfig.Universal) || (tempJson.target !== undefined && tempJson.targetId !== undefined) && {
      target: tempJson.target,
      targetId: tempJson.targetId,
    }),
  };
  logPosthogAnalyticsJson(posthogEvents.Sort, postHogJson);
}


export function openHelpCenterLinkPostHogEvent(item) {
  const postHogJson = {
    "id": item.id,
    "title": item.title,
    "url": item.link,
    "type": item.type,
  };
  logPosthogAnalyticsJson(posthogEvents.OpenHelpCenterLink, postHogJson);
}

export function collectionActionsPostHogEvent(type, tempJson, isSuccess, msg, msgId) {
  const source = varProvider.currentScreen;
  const postHogJson = {
    type,
    id: tempJson.id,
    isSuccess: isSuccess,
    source,
    name: tempJson.title,
    ...(isSuccess ? {} : { errorMsg: msg, errorCode: msgId }),
  };
  logPosthogAnalyticsJson(posthogEvents.CollectionActions, postHogJson);
}

export function logBrowsingErrorEvent(errorJson, url) {
  let whitelistedDomainArr = [];
  if (varProvider.whiteListedDomainList) {
    whitelistedDomainArr = varProvider.whiteListedDomainList.split(",");
  }
  var whiteListedHost = colProvider.isInWhitelistedDomain(url, whitelistedDomainArr);
  if (whiteListedHost) {
    let browsingErrorJson = {
      "statusCode": errorJson.statusCode ? errorJson.statusCode.toString() : "",
      "url": url,
      "title": errorJson.shortDesc ? errorJson.shortDesc : translate("BROWSER_EMPTY")
    }
    logAnalyticsJson("BrowsingError", browsingErrorJson);
  }
}

export function orderArticlePostHogEvent(isSuccess, tempJson, errorMsg, errorCode, isRequested) {
  let screenName = varProvider.currentScreen == screenNames.JournalArticles ? screenNames.JournalDetails : screenNames.ArticleNotifier
  const postHogJson = {
    service: "REPRINT DESK",
    isSuccess,
    source: screenName,
    journalName: tempJson.biblioTitle,
    articleTitle: tempJson.title,
    isRequested: isRequested
  };
  if (!isSuccess) {
    postHogJson.errorMsg = errorMsg;
    postHogJson.errorCode = errorCode;
  }
  // console.log('orderArticlePostHogEvent', postHogJson);
  logPosthogAnalyticsJson(posthogEvents.OrderArticle, postHogJson);
}
export function downloadArticlePostHogEvent(isSuccess, journalName, articleTitle, errorMsg, errorCode) {
  let screenName = "";
  if (varProvider.currentScreen == screenNames.JournalArticles) {
    screenName = screenNames.JournalDetails
  } else {
    screenName = varProvider.currentScreen
  }
  const postHogJson = {
    service: "REPRINT DESK",
    isSuccess,
    source: screenName,
    journalName,
    articleTitle,
  };
  if (!isSuccess) {
    postHogJson.errorMsg = errorMsg;
    postHogJson.errorCode = errorCode;
  }
  // console.log('orderArticlePostHogEvent', postHogJson);
  logPosthogAnalyticsJson(posthogEvents.DownloadArticle, postHogJson);
}

export function openAccessPostHogEvent(item, index, isModal, type, searchText) {
  const postHogJson = {
    id: String(item.id),
    source: varProvider.currentScreen.includes(staticConfig.Universal) ? staticConfig.Universal : varProvider.currentScreen,
    articleTitle: item.title ? item.title : "",
    biblioTitle: item.source_title ? item.source_title : "",
    itemIndex: parseInt(index + 1),
    isModal: isModal,
    isSearch: searchText?.length > 0 ? true : false
  };
  if (!isModal) {
    postHogJson.type = type;
  }
  // console.log('openAccessPostHogEvent', JSON.stringify(postHogJson, null, 2));
  logPosthogAnalyticsJson(posthogEvents.OpenRecommendedContent, postHogJson);

  if (!isModal) {
    const reportingJson = {
      id: String(item.id),
      source: varProvider.currentScreen.includes(staticConfig.Universal) ? 'Universal Search' : varProvider.currentScreen,
      contentType: JSON.parse(item.fullDocument)?.primary_location?.pdf_url ? "pdf" : "html",
      articleTitle: item.title ? item.title : "",
      biblioTitle: item.source_title ? item.source_title : "",
      action: "Open",
      isOpenAccess: true
    };
    // console.log('reportingJson', reportingJson);
    logAnalyticsJson("AICurate", reportingJson);
  }
}
export function openAccessActionPostHogEvent(item, type, isHighlighted) {
  const postHogJson = {
    id: type == staticConfig.EOR ? staticConfig.EOR : String(item.id),
    type: type,
    source: varProvider.currentScreen.includes(staticConfig.Universal) ? staticConfig.Universal : varProvider.currentScreen,
  };
  if (type != staticConfig.EOR) {
    postHogJson.articleTitle = item.title;
  }
  if (isHighlighted != undefined) {
    postHogJson.isHighlighted = isHighlighted;
  }
  // console.log('openAccessActionPostHogEvent', JSON.stringify(postHogJson, null, 2));
  logPosthogAnalyticsJson(posthogEvents.RecommendedContentAction, postHogJson);


  const reportingJson = {
    id: String(item.id),
    source: varProvider.currentScreen,
    articleTitle: item.title ? item.title : "",
    biblioTitle: item.source_title ? item.source_title : "",
    action: type
  };
  // console.log('reportingJson', reportingJson);
  logAnalyticsJson("AICurate", reportingJson);
}

export function openAIChatBot(type, isTriggered, TriggerName) {
  const postHogJson = {
    type: type,
    isTriggered: isTriggered,
    ...(TriggerName && { TriggerName }),
  };

  // console.log('postHogJson', postHogJson);
  logPosthogAnalyticsJson(posthogEvents.ChatbotAction, postHogJson);

  const reportingJson = {
    type: type,
    isTriggered: isTriggered.toString(),
    ...(TriggerName && { TriggerName }),
  };
  // console.log('reportingJson', reportingJson);
  logAnalyticsJson("ChatbotAction", reportingJson);
}