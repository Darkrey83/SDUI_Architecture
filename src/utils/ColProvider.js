import { Platform, PermissionsAndroid, ActionSheetIOS, Alert } from 'react-native';
import * as sqlProvider from './SqlProvider';
import * as apiProvider from './ApiProvider';
import * as varProvider from './VarProvider';
import * as articleProvider from './ArticleProvider';
import * as analyticsProvider from './AnalyticsProvider';
import { Observable } from 'rxjs'
import { Subject } from 'rxjs';
import * as MD5 from '../utils/MD5';
import imageJson from '../config/imageJson';
import RNFetchBlob from 'rn-fetch-blob';
import SearchIndexManager from '../components/SearchIndexManagerNativeModule';
import pako from 'pako';
import config from '../config/config';
import AsyncStorage from '@react-native-async-storage/async-storage';
import ArticleModule from '../components/ArticleModule';
import NativeReachabilityModule from '../components/NativeReachabilityModule';
import * as toastProvider from '../utils/ToastProvider';
import { translate } from '../locales/i18n';
import screenNames from '../config/screenNames';
import posthogEvents from '../config/posthogEvents';
import ShareIntentModule from '../components/ShareIntentModule';
import env from 'react-native-config'
import staticConfig from '../config/staticConfig';

var articleSkip = 0, pagingCount = config.articlePagingCount, syncRetryCount = 3;

// initialize all the observables that are required throughout the app
// purpose of all observables are described in VarProvider.js file
export function initObservables() {
  varProvider.collectionObservable = new Observable((observer) => {
    varProvider.collectionObserver = observer;
  });

  varProvider.articleObserver = new Subject();

  varProvider.notificationObserver = new Subject();

  varProvider.connectionObserver = new Subject();

  varProvider.modalClosedObserver = new Subject();

  varProvider.checkIfMaintenanceEnabled = new Subject();

  varProvider.sduiObserver = new Subject();

  varProvider.vpnObserver = new Subject();

  varProvider.flashBannerObserver = new Subject();

  varProvider.deepLinkObserver = new Subject();

  varProvider.manageTagObserver = new Subject();

  varProvider.moveToCollectionObserver = new Subject();

  varProvider.saveArticleObserver = new Subject();

  varProvider.hideBottomTabsObserver = new Subject();

  varProvider.browserViewNotificationDataObserver = new Subject();

  varProvider.linksFilesRefreshListObserver = new Subject();

  varProvider.badgeCountObserver = new Subject();

  varProvider.checkArrayForModal = new Subject();

  varProvider.triggerObserver = new Subject();

  varProvider.chatBotTriggerObserver = new Subject();

  varProvider.checkifUserProfileAPIUpdated = new Subject();

  varProvider.toggleAICurateObserver = new Subject();

  varProvider.prevUniversalTabObserver = new Subject()

  varProvider.IDPValidateObserver = new Subject()
}

//sql query to add collection to collection list
export function insertCollectionSql(tempJson) {
  return new Promise((resolve) => {
    var sqlQuery = "INSERT OR REPLACE INTO collectionList (id, title, description, isDefault, type, createdAt, updatedAt) VALUES ";
    var sqlParams = "";
    var sqlData = [];
    for (var i = 0; i < tempJson.length; i++) {
      if (i == tempJson.length - 1) {
        sqlParams += "(?,?,?,?,?,?,?)";
      }
      else {
        sqlParams += "(?,?,?,?,?,?,?),";
      }
      sqlData.push(tempJson[i].id, tempJson[i].title, tempJson[i].description, tempJson[i].isDefault, tempJson[i].type, new Date(tempJson[i].createdAt).getTime(), new Date(tempJson[i].updatedAt).getTime());
    }

    if (sqlData.length != 0) {
      sqlProvider.insertDynamic(sqlQuery, sqlParams, sqlData).then((sqlData) => {
        resolve();
      });
    }
  });
}

//sql query to edit title or set default collection
export function updateCollectionSql(tempJson, flag) {
  var sqlQuery;
  var sqlData = [];
  if (flag == "editBefore") {
    sqlQuery = "UPDATE collectionList set title=? where id=?";
    sqlData.push(tempJson.title, tempJson.id);
  } else if (flag == "editAfter" || flag == "setDefaultAfter" || flag == "addAfter") {
    sqlQuery = "UPDATE collectionList set id=?,updatedAt=? where id=?";
    sqlData.push(tempJson.id, new Date(tempJson.updatedAt).getTime(), tempJson.oldId);
  } else if (flag == "setDefaultBefore") {
    // sqlQuery = "UPDATE collectionList set isDefault=? where isDefault=?;UPDATE collectionList set isDefault=? where id=?;";
    sqlQuery = "UPDATE collectionList set isDefault=CASE WHEN id=? then ? else ? end";
    // sqlData.push(0, 1, tempJson.isDefault, tempJson.id);
    sqlData.push(tempJson.id, tempJson.isDefault, 0);
  }

  sqlProvider.updateDynamic(sqlQuery, sqlData).then((sqlData) => {
  });
}

//sql query to delete collection
export function deleteCollectionSql(tempJson) {
  var sqlQuery = "DELETE FROM collectionList WHERE id IN ";
  var sqlParams = "(?)";
  var sqlData = [];
  sqlData.push(tempJson.id);
  sqlQuery += sqlParams;
  sqlProvider.deleteDynamic(sqlQuery, sqlData).then((sqlData) => {
  });
}

//sql query to get collection list
export function getCollectionSql() {
  return new Promise((resolve, reject) => {
    var sqlQuery = "SELECT * FROM collectionList ORDER BY title COLLATE NOCASE ASC";
    var sqlData = [];
    sqlProvider.getDynamic(sqlQuery, sqlData).then((data) => {
      resolve(data);
    }).catch((error) => {
      reject(error);
    });
  });
}

//graphql query to get collection list
export function getCollectionListGraph() {
  return new Promise((resolve, reject) => {
    var graphQuery = `query{
    getCollections(order: title_ASC){
      msg
      msgId
      success
      data{
        title
        id
        isDefault
        description
        type
        createdAt
        updatedAt
      }
    }
  }`;
    var graphHeader = {
    };
    var graphData = {
    };

    apiProvider.executeQuery(graphQuery, graphHeader, graphData).then((result) => {
      if (result["data"]["getCollections"]["success"]) {
        var resultData = result["data"]["getCollections"]["data"];
        for (var i = 0; i < resultData.length; i++) {
          if (resultData[i].isDefault) {
            varProvider.defaultCollectionId = resultData[i].id;
            varProvider.defaultCollectionName = resultData[i].title;
            varProvider.defaultCollectionType = resultData[i].type;
            AsyncStorage.multiSet([
              ["defaultCollectionId", varProvider.defaultCollectionId],
              ["defaultCollectionName", varProvider.defaultCollectionName],
              ["defaultCollectionType", varProvider.defaultCollectionType]
            ]);
          }
        }
        // insert fetched collection in sqlite table for offline support
        insertCollectionSql(resultData).then(() => {
          getCollectionSql().then((resData) => {
            resolve(resData);
            if (varProvider.collectionObserver) {
              let tempJson = {
                "data": resData,
                "isSetColId": false
              }
              varProvider.collectionObserver.next(tempJson);
            }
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

// to add new collection
export function addCollection(uuid, title, updatedAt) {
  return new Observable((observer) => {
    var tempJson = [];
    tempJson.push({
      "id": uuid,
      "title": title,
      "description": "",
      "isDefault": false,
      "createdAt": updatedAt,
      "updatedAt": updatedAt
    });

    //sql query to add collection to collection list
    //first we insert newly created collection entry in sqlite table
    insertCollectionSql(tempJson);

    //graphql query to add collection
    addCollectionGraph(tempJson, true).then((data) => {
      observer.next(data);
      observer.complete();
    }).catch((error) => {
      //observer.error();
    });

  });
}

//graphql query to add collection
export function addCollectionGraph(tempJson, flag) {
  return new Promise((resolve, reject) => {
    var graphQuery = `mutation addCollection($title: String!, $description: String!){
      addCollection(title: $title, description: $description){
        msg
        success
        msgId
        data{
          title
          id
          isDefault
          description
          createdAt
          updatedAt
        }
      }
    }`;
    var graphHeader = {
    };
    var graphData = {
      "title": tempJson[0].title,
      "description": ""
    };
    var otherData = {
      "id": apiProvider.generateUUID(),
      "tableName": "collectionList",
      "actionType": "addCollection",
      "isSynced": false,
      "data": tempJson[0],
      "timestamp": new Date().getTime()
    };

    apiProvider.executeMutation(graphQuery, graphHeader, graphData, otherData, flag).then((result) => {
      if (result["data"]["addCollection"]["success"]) {
        var resultData = result["data"]["addCollection"]["data"];
        resultData["oldId"] = tempJson[0].id;
        // update the status(id and updatedAt) of newly created collection in sqlite table
        updateCollectionSql(resultData, "addAfter");
        resolve(resultData);
        analyticsProvider.collectionActionsPostHogEvent("Add", tempJson[0], true)

      }
      else {
        reject();
        analyticsProvider.collectionActionsPostHogEvent("Add", tempJson[0], false, result["data"]["addCollection"]["msg"], result["data"]["addCollection"]["msgId"])

      }
    }).catch((error) => {
      reject();
    });
  });
}

// to edit existing collection
export function editCollection(tempJson) {
  return new Observable((observer) => {

    //sql query to edit title of collection
    updateCollectionSql(tempJson, "editBefore");
    updateArticleSql(tempJson, "editCollectionNameBefore");

    //graphql query to edit title of collection
    editCollectionGraph(tempJson, true).then((data) => {
      observer.next(tempJson);
      observer.complete();
    }).catch((error) => {
      //observer.error();
    });

  });
}

//graphql query to edit title of collection
export function editCollectionGraph(tempJson, flag) {
  return new Promise((resolve, reject) => {
    var graphQuery = `mutation editCollection($id: String!, $title: String!){
    editCollection(id: $id, title: $title){
      msg
      success
      msgId
      data{
        title
        id
        isDefault
        description
        createdAt
        updatedAt
      }
    }
  }`;
    var graphHeader = {
    };
    var graphData = {
      "id": tempJson.id,
      "title": tempJson.title,
    };
    var otherData = {
      "id": apiProvider.generateUUID(),
      "tableName": "collectionList",
      "actionType": "editCollection",
      "isSynced": false,
      "data": tempJson,
      "timestamp": new Date().getTime()
    };

    apiProvider.executeMutation(graphQuery, graphHeader, graphData, otherData, flag).then((result) => {
      if (result["data"]["editCollection"]["success"]) {
        var resultData = result["data"]["editCollection"]["data"];
        resultData["oldId"] = tempJson.id;
        updateCollectionSql(resultData, "editAfter");
        resolve(resultData);
        analyticsProvider.collectionActionsPostHogEvent("Edit", tempJson, true)
      }
      else {
        if (flag) {
          apiProvider.insertList(otherData);
          analyticsProvider.collectionActionsPostHogEvent("Edit", tempJson, false, result["data"]["editCollection"]["msg"], result["data"]["editCollection"]["msgId"])
        }
        reject();
      }
    }).catch((error) => {
      reject();
    });
  });
}

// to mark a collection as default
export function setDefaultCollection(tempJson) {
  return new Observable((observer) => {

    //sql query to set default collection
    updateCollectionSql(tempJson, "setDefaultBefore");

    //graphql query to set default collection
    setDefaultCollectionGraph(tempJson, true).then((data) => {
      observer.next(data);
      observer.complete();
    }).catch((error) => {
      //observer.error();
    });

  });
}

//graphql query to set default collection
export function setDefaultCollectionGraph(tempJson, flag) {
  return new Promise((resolve, reject) => {
    var graphQuery = `mutation editCollection($id: String!, $isDefault: Boolean){
    editCollection(id: $id, isDefault: $isDefault){
      msg
      success
      msgId
      data{
        title
        id
        isDefault
        type
        description
        createdAt
        updatedAt
      }
    }
  }`;
    var graphHeader = {
    };
    var graphData = {
      "id": tempJson.id,
      "isDefault": tempJson.isDefault,
    };
    var otherData = {
      "id": apiProvider.generateUUID(),
      "tableName": "collectionList",
      "actionType": "setDefaultCollection",
      "isSynced": false,
      "data": tempJson,
      "timestamp": new Date().getTime()
    };

    apiProvider.executeMutation(graphQuery, graphHeader, graphData, otherData, flag).then((result) => {
      if (result["data"]["editCollection"]["success"]) {
        var resultData = result["data"]["editCollection"]["data"];
        resultData["oldId"] = tempJson.id;
        updateCollectionSql(resultData, "setDefaultAfter");
        resolve(resultData);
        varProvider.defaultCollectionId = resultData.id;
        varProvider.defaultCollectionName = resultData.title;
        varProvider.defaultCollectionType = resultData.type;
        AsyncStorage.multiSet([
          ["defaultCollectionId", varProvider.defaultCollectionId],
          ["defaultCollectionName", varProvider.defaultCollectionName],
          ["defaultCollectionType", varProvider.defaultCollectionType]
        ]);
        analyticsProvider.collectionActionsPostHogEvent("Pin", tempJson, true)
      }
      else {
        reject();
        analyticsProvider.collectionActionsPostHogEvent("Pin", tempJson, false, result["data"]["editCollection"]["msg"], result["data"]["editCollection"]["msgId"])
      }
    }).catch((error) => {
      reject();
    });
  });
}

// to delete a collection
export function deleteCollection(tempJson) {
  return new Observable((observer) => {

    //sql query to delete collection
    deleteCollectionSql(tempJson);

    //graphql query to delete collection
    deleteCollectionGraph(tempJson, true).then((data) => {
      observer.next(data);
      observer.complete();
    }).catch((error) => {
      //observer.error();
    });

  });
}

//graphql query to delete collection
export function deleteCollectionGraph(tempJson, flag) {
  return new Promise((resolve, reject) => {
    var graphQuery = `mutation deleteCollection($CollectionId: String!, $defaultCollectionId: String!){
      deleteCollection(CollectionId: $CollectionId, defaultCollectionId: $defaultCollectionId){
        msg
        success
        msgId
      }
    }`;
    var graphHeader = {
    };
    var graphData = {
      "CollectionId": tempJson.id,
      "defaultCollectionId": varProvider.defaultCollectionId,
    };
    var otherData = {
      "id": apiProvider.generateUUID(),
      "tableName": "collectionList",
      "actionType": "deleteCollection",
      "isSynced": false,
      "data": tempJson,
      "timestamp": new Date().getTime()
    };

    apiProvider.executeMutation(graphQuery, graphHeader, graphData, otherData, flag).then((result) => {
      if (result["data"]["deleteCollection"]["success"]) {
        resolve();
        analyticsProvider.collectionActionsPostHogEvent("Delete", tempJson, true)
      }
      else {
        reject();
        analyticsProvider.collectionActionsPostHogEvent("Delete", tempJson, false, result["data"]["deleteCollection"]["msg"], result["data"]["deleteCollection"]["msgId"])

      }
    }).catch((error) => {
      reject();
    });
  });
}

/* Article list and all its functions */

/* tempJson is json that can have following keys:
      limit: pagination count
      offset: to fetch data after spefic index number or position
      lastTimestamp: to fetch articles that are created after spefic timestamp
      isFilter: whether filter is active or not
      appliedFilter: array of applied filters (for further info about appliedFilter refer to "callbackFun" function in "Collections.js")
*/
//sql query to get article list
export function getArticleSql(tempJson) {
  return new Promise((resolve, reject) => {

    var isTagName = false, tagValue, isSearchText = false, searchValue, tagQuestionMarks = "";
    var sqlArg = "", sqlArgHaving = "";
    var sqlData = [];
    // to handle case of fetching only favorite articles or articles from specific collection
    if (varProvider.selectedCollectionId == "favoriteArticles") {
      sqlArg = "al.isFavorite = ? AND ";
      sqlData.push(1);
    } else if (tempJson.isUniversalSearch) {
      sqlArg = ""
    } else {
      sqlArg = "al.collectionId = ? AND ";
      sqlData.push(varProvider.selectedCollectionId);
    }

    // 3 types of filter is handled here: filter by tags, filter by No. of days, filter by search text
    if (tempJson.isFilter) {
      var appliedFilter = tempJson.appliedFilter;
      for (var i = 0; i < appliedFilter.length; i++) {
        if (appliedFilter[i].dataKey == "tagName") {
          // filter by tags
          isTagName = true;
          tagValue = appliedFilter[i].sqlValue;
          for (var m = 0; m < tagValue.length; m++) {
            if (m == tagValue.length - 1) {
              tagQuestionMarks += "tagList LIKE ?";
            }
            else {
              tagQuestionMarks += "tagList LIKE ? OR ";
            }
          }
        } else if (appliedFilter[i].dataKey == "searchText") {
          // filter by search Text
          isSearchText = true;
          searchValue = appliedFilter[i].sqlValue;
        } else {
          sqlArg += appliedFilter[i].sqlKey + " AND ";
          if (appliedFilter[i].dataKey == "dateRange") {
            // filter by no. of days
            let minimumDate = appliedFilter[i].sqlValue[0];
            let maximumDate = appliedFilter[i].sqlValue[1];
            sqlData.push(minimumDate);
            sqlData.push(maximumDate);
          } else {
            sqlData.push(appliedFilter[i].sqlValue);
          }
        }
      }
    }

    // to get articles that are created after provided timestamp
    if (tempJson.lastTimestamp) {
      sqlArg += "al.createdAt >= ?" + " AND ";
      sqlData.push(tempJson.lastTimestamp);
      if (isTagName) {
        for (var k = 0; k < tagValue.length; k++) {
          let retext = "%" + tagValue[k] + "%";
          sqlData.push(retext);
        }
      }
      if (isSearchText) {
        sqlData.push(searchValue);
        sqlData.push(searchValue);
      }
    } else {
      if (isTagName) {
        for (var k = 0; k < tagValue.length; k++) {
          let retext = "%" + tagValue[k] + "%";
          sqlData.push(retext);
        }
      }
      if (isSearchText) {
        sqlData.push(searchValue);
        sqlData.push(searchValue);
        sqlData.push(searchValue);
      }
      sqlData.push(tempJson.limit, tempJson.offset);
    }

    if (isTagName && isSearchText) {
      sqlArgHaving = "HAVING " + tagQuestionMarks + " AND (tagList LIKE ? OR al.title LIKE ? OR al.url LIKE ?)";
    } else if (isTagName) {
      sqlArgHaving = "HAVING " + tagQuestionMarks;
    } else if (isSearchText) {
      sqlArgHaving = "HAVING tagList LIKE ? OR al.title LIKE ? OR al.url LIKE ?";
    }

    sqlArg = sqlArg.substring(0, sqlArg.length - 5);
    var sqlQuery;
    if (tempJson.lastTimestamp) {
      sqlQuery = "SELECT al.*, GROUP_CONCAT(tl.title, '*') as tagList FROM articleList al LEFT JOIN articleTagLink atl ON al.id = atl.articleId LEFT JOIN tagList tl ON tl.id = atl.tagId WHERE " + sqlArg + " GROUP BY al.id " + sqlArgHaving + " ORDER BY al.createdAt DESC";
    } else {
      sqlQuery = "SELECT al.*, GROUP_CONCAT(tl.title, '*') as tagList FROM articleList al LEFT JOIN articleTagLink atl ON al.id = atl.articleId LEFT JOIN tagList tl ON tl.id = atl.tagId WHERE " + sqlArg + " GROUP BY al.id " + sqlArgHaving + " ORDER BY al.createdAt DESC LIMIT (?) OFFSET (?)";
    }
    sqlProvider.getDynamic(sqlQuery, sqlData).then((data) => {
      resolve(data);
    }).catch((error) => {
      reject(error);
    });
  });
}

//sql query to insert article
// update all tables related to articles like articleTagLink, tagList, highlightList
export function insertArticleSql(tempJson) {
  return new Promise((resolve) => {
    var tagList = [];

    // to insert article
    var sqlQuery = "INSERT OR REPLACE INTO articleList (id, title, url, type, imageURL, isFavorite, isImageAvailable, readStatus, isReadable, viaTemplate, contentURL, collectionName, collectionId, collectionType, isDownloaded, isImageFailed, isDataFailed, isPushed, pushType, doi, pdfURL, createdAt, updatedAt) VALUES ";
    var sqlParams = "";
    var sqlData = [];

    // to delete all article-tag link for an article
    var sqlQueryDel = "DELETE FROM articleTagLink WHERE articleId IN ";
    var sqlParamsDel = "(";
    var sqlDataDel = [];

    // to insert tags
    var sqlQuery1 = "INSERT OR REPLACE INTO tagList (id, title, createdAt, updatedAt) VALUES ";
    var sqlParams1 = "";
    var sqlData1 = [];

    // to insert updated article-tag link
    var sqlQuery2 = "INSERT OR REPLACE INTO articleTagLink (id, articleId, tagId) VALUES ";
    var sqlParams2 = "";
    var sqlData2 = [];

    // to insert highlight list for an article
    var sqlQuery3 = "INSERT OR REPLACE INTO highlightList (id, articleId, start, end, root, highlightText, class, rangyId, createdAt, updatedAt) VALUES ";
    var sqlParams3 = "";
    var sqlData3 = [];

    var iosSearchIndices = [];

    for (var i = 0; i < tempJson.length; i++) {
      /* prepare params and data for insertion in articleList table */
      if (i == tempJson.length - 1) {
        sqlParams += "(?,?,?,?,?,?,?,?,?,?,?,?,?,?,COALESCE((SELECT isDownloaded FROM articleList WHERE id=?), 0),COALESCE((SELECT isImageFailed FROM articleList WHERE id=?), 0),COALESCE((SELECT isDataFailed FROM articleList WHERE id=?), 0),?,?,?,?,?,?)";
      }
      else {
        sqlParams += "(?,?,?,?,?,?,?,?,?,?,?,?,?,?,COALESCE((SELECT isDownloaded FROM articleList WHERE id=?), 0),COALESCE((SELECT isImageFailed FROM articleList WHERE id=?), 0),COALESCE((SELECT isDataFailed FROM articleList WHERE id=?), 0),?,?,?,?,?,?),";
      }
      var colName = varProvider.defaultCollectionName;
      var colId = varProvider.defaultCollectionId;
      var colType = varProvider.defaultCollectionType;
      if (tempJson[i]["collection"].length != 0) {
        colName = tempJson[i]["collection"][0].title;
        colId = tempJson[i]["collection"][0].id;
        colType = tempJson[i]["collection"][0].type;
      }
      if (tempJson[i].isPushed) {
        sqlData.push(tempJson[i].id, tempJson[i].refArticle.title, tempJson[i].refArticle.url, tempJson[i].refArticle.type, tempJson[i].refArticle.imageURL, tempJson[i].isFavorite, tempJson[i].refArticle.isImageAvailable, tempJson[i].readStatus, tempJson[i].refArticle.isScraped, tempJson[i].viaTemplate, tempJson[i].refArticle.contentURL, colName, colId, colType, tempJson[i].id, tempJson[i].id, tempJson[i].id, tempJson[i].isPushed, tempJson[i].refArticle.pushType, tempJson[i].doi, tempJson[i].pdfURL, new Date(tempJson[i].createdAt).getTime(), new Date(tempJson[i].updatedAt).getTime());
      }
      else {
        sqlData.push(tempJson[i].id, tempJson[i].title, tempJson[i].url, tempJson[i].type, tempJson[i].imageURL, tempJson[i].isFavorite, tempJson[i].isImageAvailable, tempJson[i].readStatus, tempJson[i].isReadable, tempJson[i].viaTemplate, tempJson[i].contentURL, colName, colId, colType, tempJson[i].id, tempJson[i].id, tempJson[i].id, tempJson[i].isPushed, "", tempJson[i].doi, tempJson[i].pdfURL, new Date(tempJson[i].createdAt).getTime(), new Date(tempJson[i].updatedAt).getTime());
      }

      /* preapre params and data for insertion in tagList and articleTagLink table */
      var tags = tempJson[i]["tags"];
      for (var j = 0; j < tags.length; j++) {
        if (tagList.indexOf(tags[j].id) == -1) {
          sqlParams1 += "(?,?,?,?),";
          sqlData1.push(tags[j].id, tags[j].name, new Date(tags[j].createdAt).getTime(), new Date(tags[j].updatedAt).getTime());
          tagList.push(tags[j].id);
        }
        sqlParams2 += "(?,?,?),";
        sqlData2.push(tempJson[i].id + tags[j].id, tempJson[i].id, tags[j].id);
      }

      /* prepare params and data for deleting records from articleTagLink */
      sqlParamsDel += "?,";
      sqlDataDel.push(tempJson[i].id);

      /* prepare params and data for insertion in highlightList table */
      var highlights = tempJson[i]["highlights"];
      for (var k = 0; k < highlights.length; k++) {
        sqlParams3 += "(?,?,?,?,?,?,?,?,?,?),";
        sqlData3.push(highlights[k].id, tempJson[i].id, highlights[k].start, highlights[k].end, highlights[k].root, highlights[k].text, highlights[k].class, highlights[k].rangyid, new Date(highlights[k].createdAt).getTime(), new Date(highlights[k].updatedAt).getTime());
      }

      /* prepare data for indexing it for ios spotlight search */
      if (isGraphId(tempJson[i].id)) {
        iosSearchIndices.push({ "id": tempJson[i].id, "title": tempJson[i].title });
      }
    }

    // index articles for ios spotlight search
    if (Platform.OS == 'ios') {
      SearchIndexManager.indexArticles(iosSearchIndices);
    }

    sqlParams1 = sqlParams1.substring(0, sqlParams1.length - 1);
    sqlParams2 = sqlParams2.substring(0, sqlParams2.length - 1);
    sqlParamsDel = sqlParamsDel.substring(0, sqlParamsDel.length - 1);
    sqlParams3 = sqlParams3.substring(0, sqlParams3.length - 1);

    sqlParamsDel += ")";
    sqlQueryDel += sqlParamsDel;

    /*
      1. insert articles 
      2. delete article-tag link record for articles to sync it
      3. insert tags and article-tag link records
      4. insert highlights
    */
    sqlProvider.insertDynamic(sqlQuery, sqlParams, sqlData).then((sqlData) => {
      sqlProvider.deleteDynamic(sqlQueryDel, sqlDataDel).then((sqlDataRes) => {
        if (sqlData1.length != 0) {
          sqlProvider.insertDynamic(sqlQuery1, sqlParams1, sqlData1).then((sqlData1) => {
            sqlProvider.insertDynamic(sqlQuery2, sqlParams2, sqlData2).then((sqlData2) => {
              if (sqlData3.length != 0) {
                sqlProvider.insertDynamic(sqlQuery3, sqlParams3, sqlData3).then((sqlData3) => {
                  resolve();
                });
              } else {
                resolve();
              }
            });
          });
        } else {
          // if there aren't any tags added to an article then skip insertion call of article-tag link and taglist
          if (sqlData3.length != 0) {
            sqlProvider.insertDynamic(sqlQuery3, sqlParams3, sqlData3).then((sqlData3) => {
              resolve();
            });
          } else {
            resolve();
          }
        }
      });
    });
  });
}

//sql query to favorite article, edit article and update read status of article
export function updateArticleSql(tempJson, flag) {
  var sqlQuery;
  var sqlData = [];
  if (flag == "favoriteBefore") {
    sqlQuery = "UPDATE articleList set isFavorite=? where id=?";
    sqlData.push(tempJson.isFavorite, tempJson.id);
  } else if (flag == "editBefore") {
    sqlQuery = "UPDATE articleList set title=? where id=?";
    sqlData.push(tempJson.title, tempJson.id);
  } else if (flag == "readBefore") {
    sqlQuery = "UPDATE articleList set readStatus=? where id=?";
    sqlData.push(tempJson.readStatus, tempJson.id);
  } else if (flag == "editArticleCollectionBefore") {
    sqlQuery = "UPDATE articleList set collectionName=?,collectionId=?,collectionType=? where id=?";
    sqlData.push(tempJson.collectionName, tempJson.newCollectionId, tempJson.collectionType, tempJson.id);
  } else if (flag == "favoriteAfter" || flag == "editAfter" || flag == "readAfter" || flag == "editArticleCollectionAfter") {
    sqlQuery = "UPDATE articleList set id=?,updatedAt=? where id=?";
    sqlData.push(tempJson.id, new Date(tempJson.updatedAt).getTime(), tempJson.oldId);
  } else if (flag == "addAfter") {
    var iosSearchIndices = [];
    if (isGraphId(tempJson.id)) {
      iosSearchIndices.push({ "id": tempJson.id, "title": tempJson.title });
    }

    if (Platform.OS == 'ios') {
      SearchIndexManager.indexArticles(iosSearchIndices);
    }

    sqlQuery = "UPDATE articleList set id=?,createdAt=?,updatedAt=? where id=?";
    sqlData.push(tempJson.id, new Date(tempJson.createdAt).getTime(), new Date(tempJson.updatedAt).getTime(), tempJson.oldId);
  } else if (flag == "editCollectionNameBefore") {
    sqlQuery = "UPDATE articleList set collectionName=? where collectionId=?";
    sqlData.push(tempJson.title, tempJson.id);
  }

  sqlProvider.updateDynamic(sqlQuery, sqlData).then((sqlData) => {
  });
}

//sql query to delete article
export function deleteArticleSql(tempJson) {
  var articleIds = getArticleIds(tempJson);

  var sqlQuery = "DELETE FROM articleList where id IN ";
  var sqlParams = "(";
  var sqlData = [];
  var iosSearchIndices = [];
  for (var i = 0; i < articleIds.length; i++) {
    if (i == articleIds.length - 1) {
      sqlParams += "?)";
    }
    else {
      sqlParams += "?,";
    }
    sqlData.push(articleIds[i]);
    if (isGraphId(articleIds[i])) {
      iosSearchIndices.push(articleIds[i]);
    }
  }

  if (Platform.OS == 'ios') {
    SearchIndexManager.removeIndices(iosSearchIndices);
  }

  var articleUrls = getArticleUrls(tempJson);
  if (articleUrls.length != 0) {
    deleteArticleFiles(articleUrls);
  }

  sqlQuery += sqlParams;
  sqlProvider.deleteDynamic(sqlQuery, sqlData).then((sqlData) => {
  });
}

//sql query to add tags to article
export function addArticleTagsSql(tempJson) {
  var sqlQuery = "INSERT OR REPLACE INTO tagList (id, title, createdAt, updatedAt) VALUES ";
  var sqlParams = "";
  var sqlData = [];

  var sqlQuery1 = "INSERT OR REPLACE INTO articleTagLink (id, articleId, tagId) VALUES ";
  var sqlParams1 = "";
  var sqlData1 = [];

  var randomIds = tempJson["randomId"];
  var tagNames = tempJson["tagName"];
  var tagIds = tempJson["tagId"];
  var articleId = tempJson["articleId"];
  for (var i = 0; i < tagNames.length; i++) {
    sqlParams += "(?,?,?,?),";
    sqlParams1 += "(?,?,?),";
    sqlData.push(randomIds[i], tagNames[i], new Date().getTime(), new Date().getTime());
    sqlData1.push(articleId + randomIds[i], articleId, randomIds[i]);
  }

  for (var i = 0; i < tagIds.length; i++) {
    sqlParams1 += "(?,?,?),";
    sqlData1.push(articleId + tagIds[i], articleId, tagIds[i]);
  }

  sqlParams = sqlParams.substring(0, sqlParams.length - 1);
  sqlParams1 = sqlParams1.substring(0, sqlParams1.length - 1);

  if (sqlData.length != 0) {
    sqlProvider.insertDynamic(sqlQuery, sqlParams, sqlData).then((sqlData) => {
      sqlProvider.insertDynamic(sqlQuery1, sqlParams1, sqlData1).then((sqlData1) => {
      });
    });
  } else {
    sqlProvider.insertDynamic(sqlQuery1, sqlParams1, sqlData1).then((sqlData1) => {
    });
  }
}

//sql query to update tags of article
export function updateArticleTagsSql(tempJson, oldJson) {
  var sqlQuery = [];
  var sqlData = [];

  var sqlQuery1 = [];
  var sqlData1 = [];

  var randomIds = oldJson["randomId"];
  var tagNames = oldJson["tagName"];
  var newTags = tempJson["tags"];
  var updatedJson = [];
  var articleId = oldJson["articleId"];
  for (var m = 0; m < tagNames.length; m++) {
    for (var n = 0; n < newTags.length; n++) {
      if (tagNames[m] == newTags[n].name) {
        updatedJson.push({
          "oldId": randomIds[m],
          "newId": newTags[n].id,
          "updatedAt": newTags[n].updatedAt
        });
        break;
      }
    }
  }

  var temp = [], temp1 = [];
  for (var i = 0; i < updatedJson.length; i++) {
    sqlQuery.push("UPDATE tagList SET id=?,updatedAt=? WHERE id=?;");
    temp = [];
    temp.push(updatedJson[i].newId, updatedJson[i].updatedAt, updatedJson[i].oldId);
    sqlData.push(temp);

    sqlQuery1.push("UPDATE articleTagLink SET id=?,tagId=? WHERE id=?;");
    temp1 = [];
    temp1.push(articleId + updatedJson[i].newId, updatedJson[i].newId, articleId + updatedJson[i].oldId);
    sqlData1.push(temp1);
  }

  if (sqlData.length != 0) {
    sqlProvider.updateMultipleDynamic(sqlQuery, sqlData).then((sqlData) => {
      sqlProvider.updateMultipleDynamic(sqlQuery1, sqlData1).then((sqlData1) => {
      });
    });
  }
  else {
    if (sqlData1.length != 0) {
      sqlProvider.updateMultipleDynamic(sqlQuery1, sqlData1).then((sqlData1) => {
      });
    }
  }
}

//sql query to delete tags of article
export function deleteArticleTagsSql(tempJson) {
  var sqlQuery = "DELETE FROM articleTagLink where articleId IN (?) AND tagId IN ";
  var sqlParams = "(";
  var sqlData = [];
  var articleId = tempJson["articleId"];
  sqlData.push(articleId);
  var tagId = tempJson["tagId"];
  for (var i = 0; i < tagId.length; i++) {
    if (i == tagId.length - 1) {
      sqlParams += "?)";
    }
    else {
      sqlParams += "?,";
    }
    sqlData.push(tagId[i]);
  }
  sqlQuery += sqlParams;

  sqlProvider.deleteDynamic(sqlQuery, sqlData).then((sqlData) => {
  });
}

//sql query to get article list
export function getSingleArticleSql(tempJson) {
  return new Promise((resolve, reject) => {

    var sqlArg = "";
    var sqlData = [];
    sqlArg = "al.id = ?";
    sqlData.push(tempJson.id);

    var sqlQuery = "SELECT al.*, GROUP_CONCAT(tl.title, '*') as tagList FROM articleList al LEFT JOIN articleTagLink atl ON al.id = atl.articleId LEFT JOIN tagList tl ON tl.id = atl.tagId WHERE " + sqlArg + " GROUP BY al.id ORDER BY al.createdAt DESC";

    sqlProvider.getDynamic(sqlQuery, sqlData).then((data) => {
      resolve(data);
    }).catch((error) => {
      reject(error);
    });
  });
}
//sql query to get favorite articles
export function getFavoriteArticleSql(tempJson) {
  return new Promise((resolve, reject) => {
    var sqlQuery;
    var sqlData = [];
    if (tempJson.isFilter) {
      sqlQuery = "SELECT al.*, GROUP_CONCAT(tl.title, '*') as tagList FROM articleList al LEFT JOIN articleTagLink atl ON al.id = atl.articleId LEFT JOIN tagList tl ON tl.id = atl.tagId WHERE al.isFavorite=1 GROUP BY al.id HAVING tagList LIKE ? OR al.title LIKE ? OR al.url LIKE ? ORDER BY al.createdAt DESC LIMIT (?) OFFSET (?)";
      sqlData.push(tempJson.searchText);
      sqlData.push(tempJson.searchText);
      sqlData.push(tempJson.searchText);
    } else {
      sqlQuery = "SELECT al.*, GROUP_CONCAT(tl.title, '*') as tagList FROM articleList al LEFT JOIN articleTagLink atl ON al.id = atl.articleId LEFT JOIN tagList tl ON tl.id = atl.tagId WHERE al.isFavorite=1 GROUP BY al.id ORDER BY al.createdAt DESC LIMIT (?) OFFSET (?)";
    }
    sqlData.push(pagingCount);
    sqlData.push(tempJson.offset);
    sqlProvider.getDynamic(sqlQuery, sqlData).then((data) => {
      resolve(data);
    }).catch((error) => {
      reject(error);
    });
  });
}

//sql query to get recent articles
export function getRecentArticleSql() {
  return new Promise((resolve, reject) => {
    var sqlQuery = "SELECT al.*, GROUP_CONCAT(tl.title, '*') as tagList FROM articleList al LEFT JOIN articleTagLink atl ON al.id = atl.articleId LEFT JOIN tagList tl ON tl.id = atl.tagId GROUP BY al.id ORDER BY al.createdAt DESC LIMIT " + config.recentArticleCount;
    var sqlData = [];
    sqlProvider.getDynamic(sqlQuery, sqlData).then((data) => {
      resolve(data);
    }).catch((error) => {
      reject(error);
    });
  });
}

//sql query to get recent articles
export function getUniversalArticleSql(tempJson) {
  return new Promise((resolve, reject) => {
    let sqlQuery = "SELECT al.*, GROUP_CONCAT(tl.title, '') as tagList FROM articleList al LEFT JOIN articleTagLink atl ON al.id = atl.articleId LEFT JOIN tagList tl ON tl.id = atl.tagId";
    const conditions = [];

    if (tempJson.filterTypeList?.length > 0) {
      if (tempJson.filterTypeList.includes("HTML")) {
        conditions.push("(al.type = 'HTML' AND al.isReadable = 1)");
      }
      if (tempJson.filterTypeList.includes("URL")) {
        conditions.push("(al.type = 'HTML' AND al.isReadable = 0)");
      }
      if (tempJson.filterTypeList.includes("PDF")) {
        conditions.push("al.type = 'PDF'");
      }
    }

    if (conditions.length > 0) {
      sqlQuery += " WHERE " + conditions.join(" OR ");
    }

    const orderDirection = tempJson.orderBy === staticConfig.CREATEDAT_DESC ? "al.createdAt DESC" : "al.title ASC";

    sqlQuery += ` GROUP BY al.id HAVING tagList LIKE ? OR al.title LIKE ? OR al.url LIKE ? ORDER BY ${orderDirection} LIMIT ? OFFSET ?`;

    let searchtext = "%" + tempJson.searchText + "%";
    const sqlData = [searchtext, searchtext, searchtext, tempJson.limit, tempJson.offset];

    sqlProvider.getDynamic(sqlQuery, sqlData).then((data) => {
      resolve(data);
    }).catch((error) => {
      // console.log(error)
      reject(error);
    });
  });
}

export function getArticleTypeCounts(tempJson) {
  return new Promise((resolve, reject) => {
    // SQL query to count articles of specific types based on search text
    var sqlQuery = `
      SELECT 
          CASE 
              WHEN type = 'HTML' AND isReadable = 1 THEN 'HTML'
              WHEN type = 'HTML' AND isReadable = 0 THEN 'URL'
              ELSE type 
          END as type, 
          COUNT(*) as count 
      FROM 
          articleList 
      WHERE 
          (title LIKE ? OR url LIKE ?) 
          AND (type IN ('HTML', 'URL', 'PDF')) 
      GROUP BY 
          CASE 
              WHEN type = 'HTML' AND isReadable = 1 THEN 'HTML'
              WHEN type = 'HTML' AND isReadable = 0 THEN 'URL'
              ELSE type 
          END
    `;

    var sqlData = [];
    let searchText = "%" + tempJson.searchText + "%";
    sqlData.push(searchText, searchText); // Push search text for title and url

    sqlProvider.getDynamic(sqlQuery, sqlData).then((data) => {
      // Initialize counts for each type
      const typeCounts = {
        HTML: 0,
        URL: 0,
        PDF: 0
      };

      // Populate counts based on the query results
      data.forEach(row => {
        typeCounts[row.type] = row.count; // Assign counts to respective types
      });

      // Resolve with only counts
      resolve(typeCounts); // Resolve with only counts
    }).catch((error) => {
      reject(error); // Reject the promise in case of an error
    });
  });
}
//sql query to check if given article is there or not
export function isArticleInSql(url) {
  return new Promise((resolve, reject) => {

    // var sqlArg = "";
    var sqlData = [];
    // sqlArg = "al.url = ?";
    sqlData.push(url);

    var sqlQuery = "SELECT id,url,title,collectionId,collectionName FROM articleList WHERE url=?";

    sqlProvider.getDynamic(sqlQuery, sqlData).then((data) => {
      resolve(data);
    }).catch((error) => {
      reject(error);
    });
  });
}

//sql query to check if given collection is there or not
export function isCollectionInSql(tempJson) {
  return new Promise((resolve, reject) => {
    var sqlQuery = "SELECT * FROM collectionList where title=?";
    var sqlData = [];
    sqlData.push(tempJson.title);
    sqlProvider.getDynamic(sqlQuery, sqlData).then((data) => {
      resolve(data);
    }).catch((error) => {
      reject(error);
    });
  });
}

// to delete html file or article thumbnail image
export function deleteArticleFiles(articleUrls) {
  var imagePath, filePath, urlMD;
  for (var i = 0; i < articleUrls.length; i++) {
    urlMD = MD5.MD5(articleUrls[i]);
    imagePath = RNFetchBlob.fs.dirs.DocumentDir + "/" + urlMD + ".jpg";
    filePath = RNFetchBlob.fs.dirs.DocumentDir + "/" + urlMD + ".html";

    RNFetchBlob.fs.unlink(imagePath).catch((error) => { });
    RNFetchBlob.fs.unlink(filePath).catch((error) => { });
  }
}

// to fetch and sync all the articles
export function getArticleList() {
  return new Promise((resolve, reject) => {

    var tempJson = {
      "limit": pagingCount,
      "offset": 0
    };
    //sql query to get article list
    getArticleSql(tempJson).then((data) => {
      resolve(data);
    }).catch((error) => {
      reject();
    });

    if (!varProvider.isSyncInProgress) {
      this.getSyncArticles(0);
    }

  });
}

// fetch 40-40 articles and sync with sqlite tables
// pagination count can be changed via config variable "syncArticlePagingCount"
export function getSyncArticles(skipValue) {
  if (skipValue == 0)
    syncRetryCount = 3;
  articleSkip = skipValue;
  // isAllArticle denotes whether all articles have been synced or not (if true: all synced)
  AsyncStorage.getItem("isAllArticle").then((articleValue) => {
    varProvider.isAllArticle = (articleValue == "true");
    if (varProvider.isAllArticle) {
      //getArticleListGraph with certain timestamp
      // we only fetch articles from last synced time so that we don't make repetitive api calls
      AsyncStorage.getItem("articleTimestamp").then((value) => {
        //pass the article timestamp
        var tempJson = {
          "timestamp": value,
          "first": 0,
          "skip": 0
        };
        this.getArticleListGraph(tempJson).then((data) => {
          AsyncStorage.setItem("articleTimestamp", new Date().toISOString());
          // once all articles are synced, start process for downloading html content of it into file
          articleProvider.startArticleDownloading();
        }).catch(() => {
          articleProvider.startArticleDownloading();
        });
      });
    }
    else {
      //pass first and skip
      //get 40-40 articles
      var tempJson = {
        "timestamp": "",
        "first": config.syncArticlePagingCount,
        "skip": skipValue
      };
      this.getArticleListGraph(tempJson).then((data) => {
        // if received data length is same as our provided paging count that means we still need to fetch more articles
        if (data.length == config.syncArticlePagingCount) {
          this.getSyncArticles(articleSkip);
        } else {
          varProvider.isAllArticle = true;
          AsyncStorage.setItem("isAllArticle", "true");
          AsyncStorage.setItem("articleTimestamp", new Date().toISOString());
          articleProvider.startArticleDownloading();
        }
      }).catch((error) => {
        articleProvider.startArticleDownloading();
        if (error.actualError) {
          syncRetryCount--;
          if (syncRetryCount >= 0) {
            this.getSyncArticles(articleSkip);
          }
        }
      });
    }
  });
}

/* tempJson is json that can have following keys:
      first: pagination count
      skip: to fetch data after spefic index number or position
      timestamp: to fetch articles that are updated after spefic timestamp
      isFilter: whether filter is active or not
      appliedFilter: array of applied filters (for further info about appliedFilter refer to "callbackFun" function in "Collections.js")
*/
//graphql query to get article list
export function getArticleListGraph(tempJson) {
  // console.log('tempJson:--->',tempJson);
  return new Promise((resolve, reject) => {
    var topArgument = "", bottomArgument = "", tempBottomArgument = "", graphData = {}, appliedFilter;
    appliedFilter = tempJson.appliedFilter;
    if (tempJson.isFilter) {
      for (var i = 0; i < appliedFilter.length; i++) {
        if (appliedFilter[i].dataKey == "searchText") {
          topArgument += appliedFilter[i].topKey + ",";
          tempBottomArgument += 'OR: [{title_contains: $searchText},{url_contains: $searchText}, {tags_some: {name_contains: $searchText}}],'
          graphData[appliedFilter[i].dataKey] = appliedFilter[i].dataValue;
          if (tempJson.filterTypeList?.length > 0) {
            tempBottomArgument += `type_in: [${tempJson.filterTypeList}]`;
          }
        } else {
          topArgument += appliedFilter[i].topKey + ",";
          tempBottomArgument += appliedFilter[i].bottomKey + ",";
          if (appliedFilter[i].dataKey == "dateRange") {
            graphData["createdAt_gte"] = appliedFilter[i].dataValue[0];
            graphData["createdAt_lte"] = appliedFilter[i].dataValue[1];
          } else {
            graphData[appliedFilter[i].dataKey] = appliedFilter[i].dataValue;
          }
        }
      }
      graphData["first"] = tempJson.first;
      graphData["skip"] = tempJson.skip;
      graphData["orderBy"] = tempJson.orderBy;
      if (!tempJson.isUniversalSearch) {
        graphData["collectionId"] = varProvider.selectedCollectionId;
        topArgument += "$first: Int, $skip: Int, $collectionId: ID, $orderBy: ArticleOrderByInput";
        tempBottomArgument += "collection_some: {id: $collectionId}";
      } else {
        topArgument += "$first: Int, $skip: Int, $orderBy: ArticleOrderByInput";
      }
      bottomArgument = `where: {` + tempBottomArgument + `}, orderBy: $orderBy, first: $first, skip: $skip`;
    } else {
      topArgument = `$timestamp: DateTime, $first: Int, $skip: Int, $orderBy: ArticleOrderByInput`;
      bottomArgument = `where: { updatedAt_gt: $timestamp }, orderBy: $orderBy, first: $first, skip: $skip`;
      graphData = {
        "timestamp": tempJson.timestamp,
        "first": tempJson.first,
        "skip": tempJson.skip,
        "orderBy": tempJson.orderBy
      };
    }

    var graphQuery = `query getArticles(` + topArgument + `){
      getArticles(`+ bottomArgument + `){
        msg
        msgId
        success
        facets
        data{
          id
          title
          url
          type
          contentURL
          isImageAvailable
          imageURL
          isReadable
          viaTemplate
          isFavorite
          readStatus
          doi
          pdfURL
          createdAt
          updatedAt
          tags{
            id
            name
            createdAt
            updatedAt
          }
          collection{
            id
            title
            type
          }
          highlights{
            id
            start
            end
            root
            text
            class
            rangyid
            createdAt
            updatedAt
          }
          isPushed
          refArticle{
            title
            url
            type
            contentURL
            isScraped
            isImageAvailable
            imageURL
            pushType
          }
        }
      }
    }`;
    var graphHeader = {
    };
    // console.log('graphData', graphData);
    // console.log('graphQuery', graphQuery);
    apiProvider.executeQuery(graphQuery, graphHeader, graphData).then((result) => {
      if (result["data"]["getArticles"]["success"]) {
        var resultData = result["data"]["getArticles"]["data"];
        var facets = result["data"]["getArticles"]['facets'];

        articleSkip += config.syncArticlePagingCount;
        if (tempJson.isFilter) {
          resolve({ resultData, facets });
        }
        else {
          if (resultData.length != 0) {
            insertArticleSql(resultData).then(() => {
              if (tempJson.skip == 0) {
                var resJson = {};
                if (varProvider.isAllArticle) {
                  //already synced
                  resJson["data"] = resultData;
                  resJson["alreadySynced"] = true;
                  resJson["error"] = false;
                  if (varProvider.articleObserver) {
                    varProvider.articleObserver.next(resJson);
                  }
                } else {
                  //tell collection screen to fetch articles via sql query
                  resJson["data"] = [];
                  resJson["alreadySynced"] = false;
                  resJson["error"] = false;
                  if (varProvider.articleObserver) {
                    varProvider.articleObserver.next(resJson);
                  }
                }
                resolve(resultData);
              } else {
                //no need to send anything to collection screen
                resolve(resultData);
              }

            });
          } else {
            var promiseRes = { actualError: false };
            reject(promiseRes);
            var resJson = {};
            resJson["error"] = true;
            if (varProvider.articleObserver) {
              varProvider.articleObserver.next(resJson);
            }
          }
        }
      }
      else {
        let error = { success: false, msg: result["data"]["getArticles"]["msg"] }
        var promiseRes = { actualError: true, error: error };
        reject(promiseRes);
        var resJson = {};
        resJson["error"] = true;
        if (varProvider.articleObserver) {
          varProvider.articleObserver.next(resJson);
        }
      }
    }).catch((error) => {
      // console.log(error);
      var promiseRes = { actualError: true, error: error };
      reject(promiseRes);
      var resJson = {};
      resJson["error"] = true;
      if (varProvider.articleObserver) {
        varProvider.articleObserver.next(resJson);
      }
    });
  });
}

export function favoriteArticle(tempJson) {
  return new Observable((observer) => {

    //sql query to favorite article
    updateArticleSql(tempJson, "favoriteBefore");

    //graphql query to favorite article
    favoriteArticleGraph(tempJson, true).then((data) => {
      observer.next(tempJson);
      observer.complete();
    }).catch((error) => {
      //observer.error();
    });

  });
}

//graphql query to favorite article
export function favoriteArticleGraph(tempJson, flag) {
  return new Promise((resolve, reject) => {
    var graphQuery = `mutation editArticle($id: String!, $isFavorite: Boolean){
    editArticle(id: $id, isFavorite: $isFavorite){
      success
      msg
      msgId
      data{
        id
        updatedAt
      }
    }
  }`;
    var graphHeader = {
    };
    var graphData = {
      "id": tempJson.id,
      "isFavorite": tempJson.isFavorite,
    };
    var otherData = {
      "id": apiProvider.generateUUID(),
      "tableName": "articleList",
      "actionType": "favoriteArticle",
      "isSynced": false,
      "data": tempJson,
      "timestamp": new Date().getTime()
    };

    apiProvider.executeMutation(graphQuery, graphHeader, graphData, otherData, flag).then((result) => {
      if (result["data"]["editArticle"]["success"]) {
        var resultData = result["data"]["editArticle"]["data"];
        resultData["oldId"] = tempJson.id;
        updateArticleSql(resultData, "favoriteAfter");
        resolve(resultData);
        analyticsProvider.commonArticleActionsPostHogEvent(tempJson, "Fav UnFav", true)
      }
      else {
        reject();
        analyticsProvider.commonArticleActionsPostHogEvent(tempJson, "Fav UnFav", false, result["data"]["editArticle"]['msg'], result["data"]["editArticle"]['msgId'])
      }
    }).catch((error) => {
      reject();
    });
  });
}

export function editArticle(tempJson) {
  return new Observable((observer) => {
    //sql query to edit title of article
    updateArticleSql(tempJson, "editBefore");

    //graphql query to edit title of article
    editArticleGraph(tempJson, true).then((data) => {
      observer.next(tempJson);
      observer.complete();
    }).catch((error) => {
      //observer.error();
    });

  });
}

//graphql query to edit title of article
export function editArticleGraph(tempJson, flag) {
  return new Promise((resolve, reject) => {
    var graphQuery = `mutation editArticle($id: String!, $title: String){
      editArticle(id: $id, title: $title){
      success
      msg
      msgId
      data{
        id
        updatedAt
      }
    }
  }`;
    var graphHeader = {
    };
    var graphData = {
      "id": tempJson.id,
      "title": tempJson.title,
    };
    var otherData = {
      "id": apiProvider.generateUUID(),
      "tableName": "articleList",
      "actionType": "editArticle",
      "isSynced": false,
      "data": tempJson,
      "timestamp": new Date().getTime()
    };

    apiProvider.executeMutation(graphQuery, graphHeader, graphData, otherData, flag).then((result) => {
      if (result["data"]["editArticle"]["success"]) {
        var resultData = result["data"]["editArticle"]["data"];
        resultData["oldId"] = tempJson.id;
        updateArticleSql(resultData, "editAfter");
        resolve(resultData);
        analyticsProvider.commonArticleActionsPostHogEvent(tempJson, "Edit Title", true)
      }
      else {
        reject();
        analyticsProvider.commonArticleActionsPostHogEvent(tempJson, "Edit Title", false, result["data"]["editArticle"]['msg'], result["data"]["editArticle"]['msgId'])
      }
    }).catch((error) => {
      reject();
    });
  });
}

export function readArticle(tempJson) {
  return new Observable((observer) => {
    //sql query to update read status of article
    updateArticleSql(tempJson, "readBefore");

    //graphql query to update read status of article
    readArticleGraph(tempJson, true).then((data) => {
      observer.next(tempJson);
      observer.complete();
    }).catch((error) => {
      //observer.error();
    });

  });
}

//graphql query to update read status article
export function readArticleGraph(tempJson, flag) {
  return new Promise((resolve, reject) => {
    var graphQuery = `mutation editArticle($id: String!, $readStatus: Boolean){
    editArticle(id: $id, readStatus: $readStatus){
      success
      msg
      msgId
      data{
        id
        updatedAt
      }
    }
  }`;
    var graphHeader = {
    };
    var graphData = {
      "id": tempJson.id,
      "readStatus": tempJson.readStatus,
    };
    var otherData = {
      "id": apiProvider.generateUUID(),
      "tableName": "articleList",
      "actionType": "readArticle",
      "isSynced": false,
      "data": tempJson,
      "timestamp": new Date().getTime()
    };

    apiProvider.executeMutation(graphQuery, graphHeader, graphData, otherData, flag).then((result) => {
      if (result["data"]["editArticle"]["success"]) {
        var resultData = result["data"]["editArticle"]["data"];
        resultData["oldId"] = tempJson.id;
        updateArticleSql(resultData, "readAfter");
        resolve(resultData);
        analyticsProvider.commonArticleActionsPostHogEvent(tempJson, "Mark Read Unread", true)
      }
      else {
        analyticsProvider.commonArticleActionsPostHogEvent(tempJson, "Mark Read Unread", false, result["data"]["editArticle"]['msg'], result["data"]["editArticle"]['msgId'])
        reject();
      }
    }).catch((error) => {
      reject();
    });
  });
}

export function deleteArticle(tempJson) {
  return new Observable((observer) => {

    //sql query to delete article
    deleteArticleSql(tempJson);

    //graphql query to delete article
    deleteArticleGraph(tempJson, true).then((data) => {
      observer.next(tempJson);
      observer.complete();
    }).catch((error) => {
      //observer.error();
    });

  });
}

//graphql query to delete article
export function deleteArticleGraph(tempJson, flag) {
  return new Promise((resolve, reject) => {
    var articleIds = getArticleIds(tempJson);

    var graphQuery = `mutation deleteArticles($deleteIds: [String]!){
    deleteArticles(deleteIds: $deleteIds){
      success
      msg
      msgId
    }
  }`;
    var graphHeader = {
    };
    var graphData = {
      "deleteIds": articleIds
    };
    var otherData = {
      "id": apiProvider.generateUUID(),
      "tableName": "articleList",
      "actionType": "deleteArticle",
      "isSynced": false,
      "data": tempJson,
      "timestamp": new Date().getTime()
    };

    apiProvider.executeMutation(graphQuery, graphHeader, graphData, otherData, flag).then((result) => {
      if (result["data"]["deleteArticles"]["success"]) {
        resolve();
        analyticsProvider.commonArticleActionsPostHogEvent(tempJson[0], "Delete", true)
      }
      else {
        analyticsProvider.commonArticleActionsPostHogEvent(tempJson[0], "Delete", false, result["data"]["deleteArticles"]['msg'], result["data"]["deleteArticles"]['msgId'])
        reject();
      }
    }).catch((error) => {
      reject();
    });
  });
}

export function addArticleTags(tempJson) {
  return new Observable((observer) => {

    for (var i = 0; i < tempJson["tagName"].length; i++) {
      tempJson["randomId"][i] = apiProvider.generateUUID();
    }

    //sql query to favorite article
    addArticleTagsSql(tempJson);
    //graphql query to favorite article
    addArticleTagsGraph(tempJson, true).then((data) => {
      observer.next(tempJson);
      observer.complete();
    }).catch((error) => {
      //observer.error();
    });

  });
}

//graphql query to favorite article
export function addArticleTagsGraph(tempJson, flag) {
  return new Promise((resolve, reject) => {
    var graphData = {
      "articleID": tempJson.articleId,
      "tagNames": tempJson.tagName,
      "tagIDs": tempJson.tagId
    };
    if (tempJson.title) {
      graphData["title"] = tempJson.title;
    }
    var graphQuery = `mutation addArticleTags($articleID: String!, $tagNames: [String!], $tagIDs: [ID!], $title: String){
      addArticleTags(articleID: $articleID, tagNames: $tagNames, tagIDs: $tagIDs, title: $title){
        success
        msg
        msgId
        data{
          id
          updatedAt
          tags{
            id
            name
            createdAt
            updatedAt
          }
        }
      }
    }`;
    var graphHeader = {
    };
    var otherData = {
      "id": apiProvider.generateUUID(),
      "tableName": "articleList",
      "actionType": "addArticleTags",
      "isSynced": false,
      "data": tempJson,
      "timestamp": new Date().getTime()
    };

    apiProvider.executeMutation(graphQuery, graphHeader, graphData, otherData, flag).then((result) => {
      if (result["data"]["addArticleTags"]["success"]) {
        var resultData = result["data"]["addArticleTags"]["data"];
        updateArticleTagsSql(resultData, tempJson);
        resolve(resultData);
        analyticsProvider.commonArticleActionsPostHogEvent(tempJson, "Add Remove Tag", true)
      }
      else {
        reject();
        analyticsProvider.commonArticleActionsPostHogEvent(tempJson, "Add Remove Tag", false, result["data"]["disconnectArticleTags"]['msg'], result["data"]["disconnectArticleTags"]['msgId'])

      }
    }).catch((error) => {
      reject();
    });
  });
}

export function deleteArticleTags(tempJson) {
  return new Observable((observer) => {
    //sql query to delete tags of article
    deleteArticleTagsSql(tempJson);

    //graphql query to delete tags of article
    deleteArticleTagsGraph(tempJson, true).then((data) => {
      observer.next();
      observer.complete();
    }).catch((error) => {
      //observer.error();
    });

  });
}

//graphql query to delete tags of article
export function deleteArticleTagsGraph(tempJson, flag) {
  return new Promise((resolve, reject) => {
    var graphQuery = `mutation disconnectArticleTags($articleId: String!, $tagsList: [String!]!, $title: String){
      disconnectArticleTags(articleId: $articleId, tagsList: $tagsList, title: $title){
      success
      msg
      msgId
    }
  }`;
    var graphHeader = {
    };
    var graphData = {
      "articleId": tempJson.articleId,
      "tagsList": tempJson.tagId,
      "title": tempJson.title
    };
    var otherData = {
      "id": apiProvider.generateUUID(),
      "tableName": "articleTagLink",
      "actionType": "deleteArticleTags",
      "isSynced": false,
      "data": tempJson,
      "timestamp": new Date().getTime()
    };
    apiProvider.executeMutation(graphQuery, graphHeader, graphData, otherData, flag).then((result) => {
      if (result["data"]["disconnectArticleTags"]["success"]) {
        analyticsProvider.commonArticleActionsPostHogEvent(tempJson, "Add Remove Tag", true)
        resolve();
      }
      else {
        analyticsProvider.commonArticleActionsPostHogEvent(tempJson, "Add Remove Tag", false, result["data"]["disconnectArticleTags"]['msg'], result["data"]["disconnectArticleTags"]['msgId'])
        reject();
      }
    }).catch((error) => {
      reject();
    });
  });
}

export function editArticleCollection(tempJson) {
  return new Observable((observer) => {
    //sql query to edit collection of article
    updateArticleSql(tempJson, "editArticleCollectionBefore");

    //graphql query to edit collection of article
    editArticleCollectionGraph(tempJson, true).then((data) => {
      observer.next(tempJson);
      observer.complete();
    }).catch((error) => {
      observer.error(error);
    });

  });
}

//graphql query to favorite article
export function editArticleCollectionGraph(tempJson, flag) {
  return new Promise((resolve, reject) => {
    var graphData = {
      "id": tempJson.id,
      "currentCollectionID": tempJson.currentCollectionId,
      "newCollectionID": tempJson.newCollectionId
    };
    // checking if newCollectionId is system generated then swap it with new collection generated id from api
    if (tempJson.newCollectionId?.includes("-") && varProvider.newAddedCollection != "") {
      if (varProvider.newAddedCollection.oldId === tempJson.newCollectionId)
        graphData["newCollectionID"] = varProvider.newAddedCollection.newId;
    }
    if (tempJson.title) {
      graphData["title"] = tempJson.title;
    }

    var graphQuery = `mutation editArticleCollection($id: String!, $currentCollectionID: String!, $newCollectionID: String!, $title: String){
      editArticleCollection(id: $id, currentCollectionID: $currentCollectionID, newCollectionID: $newCollectionID, title: $title){
        success
        msg
        msgId
        data{
          id
          updatedAt
        }
      }
    }`;
    var graphHeader = {
    };
    var otherData = {
      "id": apiProvider.generateUUID(),
      "tableName": "articleList",
      "actionType": "editArticleCollection",
      "isSynced": false,
      "data": tempJson,
      "timestamp": new Date().getTime()
    };

    apiProvider.executeMutation(graphQuery, graphHeader, graphData, otherData, flag).then((result) => {
      if (result["data"]["editArticleCollection"]["success"]) {
        var resultData = result["data"]["editArticleCollection"]["data"];
        resultData["oldId"] = tempJson.id;
        resultData["newCollectionId"] = tempJson.newCollectionId;
        resultData["collectionName"] = tempJson.collectionName;
        resultData["collectionType"] = tempJson.collectionType;
        updateArticleSql(resultData, "editArticleCollectionAfter");
        resolve(resultData);
        analyticsProvider.commonArticleActionsPostHogEvent(tempJson, "Move", true)
      }
      else if (tempJson.newCollectionId?.includes("-")) {
        reject("SYSTEM_GENERATED_ID");
        analyticsProvider.commonArticleActionsPostHogEvent(tempJson, "Move", false, "SYSTEM_GENERATED_ID", "SYSTEM_GENERATED_ID")
      }
      else {
        reject();
        analyticsProvider.commonArticleActionsPostHogEvent(tempJson, "Move", false, result["data"]["editArticleCollection"]['msg'], result["data"]["editArticleCollection"]['msgId'])
      }
    }).catch((error) => {
      reject();
    });
  });
}

//sql query to add highlights to article
export function addArticleHighlightSql(tempJson) {
  return new Promise((resolve) => {
    var sqlQuery = "INSERT OR REPLACE INTO highlightList (id, articleId, start, end, root, highlightText, class, rangyId ,createdAt, updatedAt) VALUES ";
    var sqlParams = "";
    var sqlData = [];

    var randomIds = tempJson["randomId"];
    var articleId = tempJson["articleId"];
    var highlightData = tempJson["highlightData"];
    for (var i = 0; i < highlightData.length; i++) {
      if (i == highlightData.length - 1) {
        sqlParams += "(?,?,?,?,?,?,?,?,?,?)";
      }
      else {
        sqlParams += "(?,?,?,?,?,?,?,?,?,?),";
      }
      sqlData.push(randomIds[i], articleId, highlightData[i].start, highlightData[i].end, highlightData[i].root, highlightData[i].text, highlightData[i].class, highlightData[i].rangyid, new Date().getTime(), new Date().getTime());
    }

    sqlProvider.insertDynamic(sqlQuery, sqlParams, sqlData).then((sqlData) => {
      resolve();
    });
  });
}

function updateArticleHighlightSql(tempJson, oldJson) {
  var sqlQuery = [];
  var sqlData = [];

  var randomIds = oldJson["randomId"];
  var highlightData = oldJson["highlightData"];
  var newHighlights = tempJson;
  var updatedJson = [];
  for (var m = 0; m < highlightData.length; m++) {
    for (var n = 0; n < newHighlights.length; n++) {
      if (highlightData[m].rangyid == newHighlights[n].rangyid) {
        updatedJson.push({
          "oldId": randomIds[m],
          "newId": newHighlights[n].id,
          "updatedAt": newHighlights[n].updatedAt
        });
        break;
      }
    }
  }

  for (var i = 0; i < updatedJson.length; i++) {
    sqlQuery.push("UPDATE highlightList SET id=?,updatedAt=? WHERE id=?;");
    var temp = [];
    temp.push(updatedJson[i].newId, updatedJson[i].updatedAt, updatedJson[i].oldId);
    sqlData.push(temp);
  }

  if (sqlData.length != 0) {
    sqlProvider.updateMultipleDynamic(sqlQuery, sqlData).then((sqlData) => {
    });
  }
}

function deleteArticleHighlightSql(tempJson) {
  var sqlQuery = "DELETE FROM highlightList WHERE id IN ";
  var sqlParams = "(";
  var sqlData = [];

  var highlightId = tempJson["highlightId"];
  for (var i = 0; i < highlightId?.length; i++) {
    if (i == highlightId.length - 1) {
      sqlParams += "?)";
    }
    else {
      sqlParams += "?,";
    }
    sqlData.push(highlightId[i]);
  }

  sqlQuery += sqlParams;
  sqlProvider.deleteDynamic(sqlQuery, sqlData).then((sqlData) => {
  });
}

export function addArticleHighlight(tempJson) {
  return new Observable((observer) => {

    //sql query to add highlights of article
    addArticleHighlightSql(tempJson);

    //graphql query to add highlight of article
    addArticleHighlightGraph(tempJson, true).then((data) => {
      observer.next(data);
      observer.complete();
    }).catch((error) => {
      //observer.error();
    });

  });
}

//graphql query to add highlight of article
export function addArticleHighlightGraph(tempJson, flag) {
  return new Promise((resolve, reject) => {
    var graphQuery = `mutation editArticleHighlights($id: String!, $connection: ArticleHighlightConnectionType!, $highlightData: [ArticleHighlightInput]){
      editArticleHighlights(id: $id, connection: $connection, highlightData: $highlightData){
      success
      msg
      msgId
      data
      {
        id
        start
        end
        root
        text
        class
        rangyid
        createdAt
        updatedAt
      }
    }
  }`;
    var graphHeader = {
    };
    var graphData = {
      "id": tempJson.articleId,
      "connection": "create",
      "highlightData": tempJson.highlightData
    };
    var otherData = {
      "id": apiProvider.generateUUID(),
      "tableName": "highlightList",
      "actionType": "addArticleHighlights",
      "isSynced": false,
      "data": tempJson,
      "timestamp": new Date().getTime()
    };

    apiProvider.executeMutation(graphQuery, graphHeader, graphData, otherData, flag).then((result) => {
      if (result["data"]["editArticleHighlights"]["success"]) {
        var resultData = result["data"]["editArticleHighlights"]["data"];
        updateArticleHighlightSql(resultData, tempJson);
        resolve(resultData);
        articleHighlightPostHogEvent(true, "Add Highlight", tempJson);
      }
      else {
        reject();
        articleHighlightPostHogEvent(false, "Add Highlight", tempJson, result["data"]["editArticleHighlights"]["msg"], result["data"]["editArticleHighlights"]["msgId"])
      }
    }).catch((error) => {

      reject();
    });
  });
}

export function deleteArticleHighlight(tempJson) {
  return new Observable((observer) => {

    //sql query to add/delete highlights of article
    deleteArticleHighlightSql(tempJson);

    //graphql query to delete highlight of article
    deleteArticleHighlightGraph(tempJson, true).then((data) => {
      observer.next();
      observer.complete();
    }).catch((error) => {
      //observer.error();
    });

  });
}

//graphql query to delete highlight of article
export function deleteArticleHighlightGraph(tempJson, flag) {
  return new Promise((resolve, reject) => {
    var graphQuery = `mutation editArticleHighlights($id: String!, $connection: ArticleHighlightConnectionType!, $highlightId: [String]){
      editArticleHighlights(id: $id, connection: $connection, highlightId: $highlightId){
      success
      msg
      msgId
    }
  }`;
    var graphHeader = {
    };
    var graphData = {
      "id": tempJson.articleId,
      "connection": "delete",
      "highlightId": tempJson.highlightId
    };
    var otherData = {
      "id": apiProvider.generateUUID(),
      "tableName": "highlightList",
      "actionType": "deleteArticleHighlights",
      "isSynced": false,
      "data": tempJson,
      "timestamp": new Date().getTime()
    };

    apiProvider.executeMutation(graphQuery, graphHeader, graphData, otherData, flag).then((result) => {
      if (result["data"]["editArticleHighlights"]["success"]) {
        articleHighlightPostHogEvent(true, "Delete Highlight", tempJson);
        resolve();
      }
      else {
        articleHighlightPostHogEvent(false, "Delete Highlight", tempJson, result["data"]["editArticleHighlights"]["msg"], result["data"]["editArticleHighlights"]["msgId"])
        reject();
      }
    }).catch((error) => {
      reject();
    });
  });
}

function articleHighlightPostHogEvent(isSuccess, eventType, tempJson, errorMsg, errorCode) {
  let postHogJson = {};
  if (isSuccess) {
    postHogJson = { "id": tempJson?.articleId, "source": tempJson?.source, "articleType": tempJson?.articleType, "type": eventType, "isSuccess": true }
  } else {
    postHogJson = { "id": tempJson?.articleId, "source": tempJson?.source, "articleType": tempJson?.articleType, "type": eventType, "isSuccess": false, "errorMsg": errorMsg, "errorCode": errorCode }
  }
  analyticsProvider.logPosthogAnalyticsJson(posthogEvents.ArticleHighlight, postHogJson);
}

export function shareArticle(tempJson) {
  return new Observable((observer) => {

    //graphql query to share article
    shareArticleGraph(tempJson, true).then((data) => {
      observer.next(tempJson);
      observer.complete();
    }).catch((error) => {
      //observer.error();
    });

  });
}

//graphql query to share article
export function shareArticleGraph(tempJson, flag) {
  return new Promise((resolve, reject) => {
    var graphQuery = `mutation shareArticle($userEmail: String!, $toEmail: [String!]!, $articleURL: String!, $articleTitle: String!){
    shareArticle(userEmail: $userEmail, toEmail: $toEmail, articleURL: $articleURL, articleTitle: $articleTitle){
      success
      msg
      msgId
    }
  }`;
    var graphHeader = {
    };
    var graphData = {
      "userEmail": tempJson.userEmail,
      "toEmail": tempJson.toEmail,
      "articleURL": tempJson.articleURL,
      "articleTitle": tempJson.articleTitle
    };
    var otherData = {
      "id": apiProvider.generateUUID(),
      "tableName": "articleList",
      "actionType": "shareArticle",
      "isSynced": false,
      "data": tempJson,
      "timestamp": new Date().getTime()
    };
    apiProvider.executeMutation(graphQuery, graphHeader, graphData, otherData, flag).then((result) => {
      if (result["data"]["shareArticle"]["success"]) {
        resolve();
        analyticsProvider.commonArticleActionsPostHogEvent(tempJson, "Share", true)
      }
      else {
        analyticsProvider.commonArticleActionsPostHogEvent(tempJson, "Share", false, result["data"]["shareArticle"]['msg'], result["data"]["shareArticle"]['msgId'])
        reject();
      }
    }).catch((error) => {

      reject();
    });
  });
}

export function insertArticleHighlightsSql(tempJson) {
  return new Promise((resolve) => {
    var sqlQuery = "INSERT OR REPLACE INTO highlightList (id, articleId, start, end, root, highlightText, class, rangyId, createdAt, updatedAt) VALUES ";
    var sqlParams = "";
    var sqlData = [];
    var articleId = tempJson["articleId"];
    var highlightData = tempJson["highlightData"];
    for (var i = 0; i < highlightData.length; i++) {
      if (i == highlightData.length - 1) {
        sqlParams += "(?,?,?,?,?,?,?,?,?,?)";
      }
      else {
        sqlParams += "(?,?,?,?,?,?,?,?,?,?),";
      }
      sqlData.push(highlightData[i].id, articleId, highlightData[i].start, highlightData[i].end, highlightData[i].root, highlightData[i].text, highlightData[i].class, highlightData[i].rangyid, new Date(highlightData[i].createdAt).getTime(), new Date(highlightData[i].updatedAt).getTime());
    }

    if (sqlData.length != 0) {
      sqlProvider.insertDynamic(sqlQuery, sqlParams, sqlData).then((sqlData) => {
        resolve();
      });
    }
  });
}

//sql query to get highlights of article
export function getArticleHighlightSql(tempJson) {
  return new Promise((resolve, reject) => {
    var sqlQuery = "SELECT * FROM highlightList where articleId=? ORDER BY createdAt DESC";
    var sqlData = [];
    sqlData.push(tempJson.articleId);
    sqlProvider.getDynamic(sqlQuery, sqlData).then((data) => {
      resolve(data);
    }).catch((error) => {
      reject(error);
    });
  });
}

export function getArticleHighlightList(tempJson) {
  return new Observable((observer) => {

    //sql query to get highlights of article
    getArticleHighlightSql(tempJson).then((data) => {
      observer.next(data);
    }).catch((error) => {
      // observer.error();
    });

    //graphql query to get highlights of article 
    getArticleHighlightListGraph(tempJson).then((data) => {
      observer.next(data);
      observer.complete();
    }).catch((error) => {
      // observer.error();
    });

  });
}

//graphql query to get highlights of article
export function getArticleHighlightListGraph(tempJson) {
  return new Promise((resolve, reject) => {
    var graphQuery = `query getArticles($id: ID){
      getArticles(where: { id: $id }, orderBy: createdAt_DESC){
        msg
        msgId
        success
        data{
          id
          highlights{
            id
            start
            end
            root
            text
            class
            rangyid
            createdAt
            updatedAt
          }
        }
      }
    }`;
    var graphHeader = {
    };
    var graphData = {
      "id": tempJson.articleId
    };

    apiProvider.executeQuery(graphQuery, graphHeader, graphData).then((result) => {
      if (result["data"]["getArticles"]["success"]) {
        var resultData = result["data"]["getArticles"]["data"][0]["highlights"];
        if (resultData && resultData.length != 0) {
          var tempList = {};
          tempList["articleId"] = tempJson.articleId;
          tempList["highlightData"] = resultData;
          insertArticleHighlightsSql(tempList).then(() => {
            getArticleHighlightSql(tempJson).then((resData) => {
              resolve(resData);
            });
          });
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

//sql query to add tag to tags list
export function insertTagsSql(tempJson) {
  return new Promise((resolve) => {
    var sqlQuery = "INSERT OR REPLACE INTO tagList (id, title, createdAt, updatedAt) VALUES ";
    var sqlParams = "";
    var sqlData = [];
    for (var i = 0; i < tempJson.length; i++) {
      if (i == tempJson.length - 1) {
        sqlParams += "(?,?,?,?)";
      }
      else {
        sqlParams += "(?,?,?,?),";
      }
      sqlData.push(tempJson[i].id, tempJson[i].name, new Date(tempJson[i].createdAt).getTime(), new Date(tempJson[i].updatedAt).getTime());
    }

    if (sqlData.length != 0) {
      sqlProvider.insertDynamic(sqlQuery, sqlParams, sqlData).then((sqlData) => {
        resolve();
      });
    }
    else {
      resolve(sqlData);
    }
  });
}


//sql query to get tags list
export function getTagSql() {
  return new Promise((resolve, reject) => {
    var sqlQuery = "SELECT * FROM tagList ORDER BY title COLLATE NOCASE ASC";
    var sqlData = [];
    sqlProvider.getDynamic(sqlQuery, sqlData).then((data) => {
      resolve(data);
    }).catch((error) => {
      reject(error);
    });
  });
}

export function getTagList() {
  return new Observable((observer) => {

    //sql query to get tags list
    getTagSql().then((data) => {
      observer.next(data);
    }).catch((error) => {
      // observer.error();
    });

    //graphql query to get tags list 
    getTagListGraph().then((data) => {
      observer.next(data);
      observer.complete();
    }).catch((error) => {
      // observer.error();
    });

  });
}

//graphql query to get collection list
export function getTagListGraph() {
  return new Promise((resolve, reject) => {
    var graphQuery = `query getTags($first: Int, $skip: Int){
    getTags(orderBy: name_ASC, first: $first, skip: $skip){
      success
      msg
      msgId
      data{
        id
        name
        createdAt
        updatedAt
      }
    }
  }`;
    var graphHeader = {
    };
    var graphData = {
    };

    apiProvider.executeQuery(graphQuery, graphHeader, graphData).then((result) => {
      if (result["data"]["getTags"]["success"]) {
        var resultData = result["data"]["getTags"]["data"];
        deleteTagSql("", true).then(() => {
          insertTagsSql(resultData).then(() => {
            getTagSql().then((resData) => {
              resolve(resData);
            });
          });
        })
      }
      else {
        let error = { success: false, msg: result["data"]["getTags"]["msg"] }
        reject(error);
      }
    }).catch((error) => {
      reject(error);
    });
  });
}

export function updateTagSql(tempJson, flag) {
  var sqlQuery;
  var sqlData = [];
  if (flag == "editBefore") {
    sqlQuery = "UPDATE tagList set title=? where id=?";
    sqlData.push(tempJson.title, tempJson.id);
  } else if (flag == "editAfter") {
    sqlQuery = "UPDATE tagList set id=? where id=?";
    sqlData.push(tempJson.id, tempJson.oldId);
  }

  sqlProvider.updateDynamic(sqlQuery, sqlData).then((sqlData) => {

  });
}

export function editTag(tempJson) {
  return new Observable((observer) => {

    //sql query to edit title of tag
    updateTagSql(tempJson, "editBefore");

    //graphql query to edit title of tag
    editTagGraph(tempJson, true).then((data) => {
      observer.next(tempJson);
      observer.complete();
    }).catch((error) => {
      //observer.error();
    });

  });
}

//graphql query to edit title of tag
export function editTagGraph(tempJson, flag) {
  return new Promise((resolve, reject) => {
    var graphQuery = `mutation editTag($tagID: String!, $name: String!){
      editTag(tagID: $tagID, name: $name){
      success
      msg
      msgId
    }
  }`;
    var graphHeader = {
    };
    var graphData = {
      "tagID": tempJson.id,
      "name": tempJson.title,
    };
    var otherData = {
      "id": apiProvider.generateUUID(),
      "tableName": "tagList",
      "actionType": "editTag",
      "isSynced": false,
      "data": tempJson,
      "timestamp": new Date().getTime()
    };

    apiProvider.executeMutation(graphQuery, graphHeader, graphData, otherData, flag).then((result) => {
      if (result["data"]["editTag"]["success"]) {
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

export function deleteTagSql(tempJson, deleteDuplicateTag) {
  return new Promise((resolve) => {
    var sqlQuery
    var sqlData = []
    var sqlQuery1
    var sqlData1 = []
    if (deleteDuplicateTag) {
      sqlQuery = "DELETE FROM tagList WHERE id LIKE "
      sqlData.push("%-%");
    }
    else {
      sqlQuery = "DELETE FROM tagList WHERE id IN ";
      sqlData.push(tempJson.id);
    }
    var sqlParams = "(?)";
    sqlQuery += sqlParams;
    sqlProvider.deleteDynamic(sqlQuery, sqlData).then((sqlData) => {
      resolve()
    });

    if (deleteDuplicateTag) {
      sqlQuery1 = "DELETE FROM tagList WHERE id LIKE "
      sqlData1.push("%-%");
    }
    else {
      sqlQuery1 = "DELETE FROM articleTagLink WHERE tagId IN ";
      sqlData1.push(tempJson.id);
    }
    var sqlParams1 = "(?)";
    sqlQuery1 += sqlParams1;
    sqlProvider.deleteDynamic(sqlQuery1, sqlData1).then((sqlData1) => {
    });
  })
}

export function deleteTag(tempJson) {
  return new Observable((observer) => {

    //sql query to delete tag
    deleteTagSql(tempJson);

    //graphql query to delete tag
    deleteTagGraph(tempJson, true).then((data) => {
      observer.next(data);
      observer.complete();
    }).catch((error) => {
      //observer.error();
    });

  });
}

//graphql query to delete tag
export function deleteTagGraph(tempJson, flag) {
  return new Promise((resolve, reject) => {
    var tagList = [];
    tagList.push(tempJson.id);
    var graphQuery = `mutation deleteTags($tagList: [String!]!){
      deleteTags(tagsList: $tagList){
        success
        msg
        msgId
      }
    }`;
    var graphHeader = {
    };
    var graphData = {
      "tagList": tagList
    };
    var otherData = {
      "id": apiProvider.generateUUID(),
      "tableName": "tagList",
      "actionType": "deleteTag",
      "isSynced": false,
      "data": tempJson,
      "timestamp": new Date().getTime()
    };

    apiProvider.executeMutation(graphQuery, graphHeader, graphData, otherData, flag).then((result) => {
      if (result["data"]["deleteTags"]["success"]) {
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


export function addArticle(tempList) {
  return new Observable((observer) => {
    var tempJson = [];
    tempJson.push({
      "id": apiProvider.generateUUID(),
      "title": tempList.title,
      "url": tempList.url,
      "html": tempList.html,
      "contentURL": tempList.contentURL,
      "type": tempList.type,
      "isReadable": tempList.isReadable,
      "viaTemplate": tempList.viaTemplate,
      "doi": tempList.doi,
      "pdfURL": tempList.pdfURL,
      "imageURL": tempList.imageURL,
      "isImageAvailable": tempList.imageURL ? true : false,
      "collection": [],
      "tags": [],
      "highlights": [],
      "createdAt": new Date().toISOString(),
      "updatedAt": new Date().toISOString(),
      "doi": tempList.doi
    });


    //sql query to add article to article list
    insertArticleSql(tempJson);

    //graphql query to add article
    addArticleGraph(tempJson, true).then((data) => {
      observer.next(data);
      observer.complete();
      articleProvider.startArticleDownloading();
    }).catch((error) => {
      //observer.error();
    });

  });
}

//graphql query to add article
export function addArticleGraph(tempJson, flag) {
  return new Promise((resolve, reject) => {
    var graphQuery = `mutation addArticle($title: String!, $url: String!, $html:String!, $contentURL: String!, $type:ArticleType!, $isReadable: Boolean!, $imageURL:String, $viaTemplate: Boolean, $doi:String, $pdfURL:String){
      addArticle(title: $title, url:$url, html:$html, contentURL: $contentURL, type: $type, isReadable: $isReadable, imageURL: $imageURL, viaTemplate: $viaTemplate, doi: $doi, pdfURL: $pdfURL){
        msg
        success
        msgId
        data{
          id
          url
          createdAt
          updatedAt
          collection{
            id
            title
          }
        }
      }
    }`;
    var graphHeader = {
    };
    var graphData = {
      "title": tempJson[0].title,
      "url": tempJson[0].url,
      "html": tempJson[0].html,
      "contentURL": tempJson[0].contentURL,
      "type": tempJson[0].type,
      "isReadable": tempJson[0].isReadable,
      "imageURL": tempJson[0].imageURL,
      "viaTemplate": tempJson[0].viaTemplate,
      "doi": tempJson[0].doi,
      "pdfURL": tempJson[0].pdfURL
    };
    var otherData = {
      "id": apiProvider.generateUUID(),
      "tableName": "articleList",
      "actionType": "addArticle",
      "isSynced": false,
      "data": tempJson[0],
      "timestamp": new Date().getTime()
    };

    apiProvider.executeMutation(graphQuery, graphHeader, graphData, otherData, flag).then((result) => {
      if (result["data"]["addArticle"]["success"]) {
        var resultData = result["data"]["addArticle"]["data"];
        resultData["oldId"] = tempJson[0].id;
        updateArticleSql(resultData, "addAfter");
        resolve(resultData);
        analyticsProvider.saveArticlePostHogEvent(true, tempJson[0])
      }
      else {
        reject();
        analyticsProvider.saveArticlePostHogEvent(false, tempJson[0], result["data"]["addArticle"]["msg"], result["data"]["addArticle"]["msgId"])
      }
    }).catch((error) => {

      reject();
    });
  });
}


export function getArticleData(path) {
  return new Observable((observer) => {

    //graphql query to get article data 
    getArticleDataGraph(path).then((data) => {
      observer.next(data);
    }).catch((error) => {
      //observer.error();
    });

  });
}

//graphql query to get article data
export function getArticleDataGraph(path, isPushed) {
  return new Promise((resolve, reject) => {
    var graphQuery = `query getArticleData($path: String!, $isPushed: Boolean){
      getArticleData(path: $path, isPushed: $isPushed){
      success
      msg
      msgId
      data
    }
  }`;
    var graphHeader = {
    };
    var graphData = {
      "path": path,
      "isPushed": isPushed
    };

    apiProvider.executeQuery(graphQuery, graphHeader, graphData).then((result) => {
      // console.log(result);
      var resJson = {};
      if (result["data"]["getArticleData"]["success"]) {
        var resultData = result["data"]["getArticleData"]["data"];
        var pakoData = pako.inflate(resultData, { to: 'string' });
        resJson["success"] = true;
        resJson["data"] = pakoData;
        resolve(resJson);
      }
      else {
        resJson["success"] = false;
        resJson["msg"] = result["data"]["getArticleData"]["msg"]
        resolve(resJson);
      }
    }).catch((error) => {

      reject(error);
    });
  });
}

export function getArticleImage(path) {
  return new Observable((observer) => {

    //graphql query to get article image 
    getArticleImageGraph(path).then((data) => {
      observer.next(data);
    }).catch((error) => {
      //observer.error();
    });

  });
}

//graphql query to get article image
export function getArticleImageGraph(path) {
  return new Promise((resolve, reject) => {
    var graphQuery = `query getArticleData($path: String!){
      getArticleData(path: $path){
      success
      msg
      msgId
      data
    }
  }`;
    var graphHeader = {
    };
    var graphData = {
      "path": path
    };

    apiProvider.executeQuery(graphQuery, graphHeader, graphData).then((result) => {
      if (result["data"]["getArticleData"]["success"]) {
        var resultData = result["data"]["getArticleData"]["data"];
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


export function updateSingleArticleSql(queryArg, queryData) {
  var sqlQuery;
  sqlQuery = "UPDATE articleList set " + queryArg + " where id=?";

  sqlProvider.updateDynamic(sqlQuery, queryData).then((sqlData) => {

  });
}

export function updateArticleCollectionSql(sqlQuery, queryData) {
  sqlProvider.updateDynamic(sqlQuery, queryData).then((sqlData) => {

  });
}

export function updateSingleCollectionSql(queryArg, queryData) {
  var sqlQuery;
  sqlQuery = "UPDATE collectionList set " + queryArg + " where id=?";

  sqlProvider.updateDynamic(sqlQuery, queryData).then((sqlData) => {

  });
}

export function updateSingleCollectionDefaultSql(sqlQuery, queryData) {
  sqlProvider.updateDynamic(sqlQuery, queryData).then((sqlData) => {

  });
}

export function updateSingleTagSql(queryArg, queryData) {
  var sqlQuery;
  sqlQuery = "UPDATE tagList set " + queryArg + " where id=?";

  sqlProvider.updateDynamic(sqlQuery, queryData).then((sqlData) => {

  });
}

export function getArticleTagId(tempJson) {
  return new Promise((resolve, reject) => {
    var sqlQuery = "SELECT * FROM articleTagLink where articleId=?";
    var sqlData = [];
    sqlData.push(tempJson.id);
    sqlProvider.getDynamic(sqlQuery, sqlData).then((data) => {
      resolve(data);
    }).catch((error) => {
      reject(error);
    });
  });
}

// //sql queries related to article subscription data
// function processArticleSubscribedData(data) {
//   var subObject = data["data"]["articleSubscribe"];
//   var articleNode = data["data"]["articleSubscribe"]["node"];
//   var prevArticleNode = data["data"]["articleSubscribe"]["previousValues"];

//   /*if (subObject.mutation == "UPDATED") {
//     var updatedFields = subObject["updatedFields"];
//     if (updatedFields && updatedFields.length != 0) {
//       //sql query to update article
//       var queryArg = "", queryData = [];
//       for (var i = 0; i < updatedFields.length; i++) {
//         queryArg += updatedFields[i] + "=?,";
//         if (updatedFields[i] == "createdAt" || updatedFields[i] == "updatedAt") {
//           var tempDate = new Date(articleNode[updatedFields[i]]).getTime();
//           queryData.push(tempDate);
//         } else {
//           queryData.push(articleNode[updatedFields[i]]);
//         }
//       }
//       queryArg = queryArg.substring(0, queryArg.length - 1);
//       queryData.push(articleNode["id"]);
//       updateSingleArticleSql(queryArg, queryData);

//     } else {
//       //collection and tags case
//       var tempArticle = [];
//       articleNode["highlights"] = [];
//       tempArticle.push(articleNode);
//       insertArticleSql(tempArticle).then(() => {
//         // var tempJson = {
//         //   "id": articleNode.id
//         // };
//         // getArticleTagId(tempJson).then((tagItems) => {

//         //   var newTagId = [];
//         //   var tags = articleNode["tags"];
//         //   for (var i = 0; i < tags.length; i++) {
//         //     newTagId.push(tags[i].id);
//         //   }

//         //   var deleteId = [];
//         //   for (var j = 0; j < tagItems.length; j++) {
//         //     if (newTagId.indexOf(tagItems[j].tagId) != -1) {
//         //       deleteId.push(tagItems[j].tagId);
//         //     }
//         //   }

//         //   if (deleteId.length != 0) {
//         //     var tempList = {};
//         //     tempList["articleId"] = articleNode.id;
//         //     tempList["tagId"] = deleteId;
//         //     deleteArticleTagsSql(tempList);
//         //   }

//         // });
//       });

//     }
//   }*/
//   if (subObject.mutation == "CREATED") {

//     //check if article is already added in the table by md5 of url 
//     // var urlMD = MD5.MD5(articleNode.url);
//     isArticleInSql(articleNode.isPushed ? articleNode.refArticle.url : articleNode.url).then((articleData) => {
//       if (articleData.length == 0) {
//         var tempArticle = [];
//         articleNode["highlights"] = [];
//         tempArticle.push(articleNode);
//         insertArticleSql(tempArticle).then(() => {
//           articleProvider.startArticleDownloading();
//         });
//       } else {
//         //article has been already added to sql
//       }
//     });

//   } else if (subObject.mutation == "DELETED") {

//     var tempArticle = [];
//     tempArticle.push(prevArticleNode);
//     deleteArticleSql(tempArticle);

//   }
// }

// //sql queries related to collection subscription data
// function processCollectionSubscribedData(data) {
//   var subObject = data["data"]["collectionsSubscribe"];
//   var collectionNode = data["data"]["collectionsSubscribe"]["node"];
//   var prevCollectionNode = data["data"]["collectionsSubscribe"]["previousValues"];

//   /*if (subObject.mutation == "UPDATED") {
//     var updatedFields = subObject["updatedFields"];
//     if (updatedFields && updatedFields.length != 0) {
//       //sql query to update collection
//       var queryArg = "";
//       var queryData = [], queryData1 = [];
//       var isDefaultFlag = false;
//       for (var i = 0; i < updatedFields.length; i++) {
//         queryArg += updatedFields[i] + "=?,";
//         if (updatedFields[i] == "createdAt" || updatedFields[i] == "updatedAt") {
//           var tempDate = new Date(collectionNode[updatedFields[i]]).getTime();
//           queryData.push(tempDate);
//         } else {
//           if (updatedFields[i] == "isDefault") {
//             isDefaultFlag = true;
//           } else {
//             queryData.push(collectionNode[updatedFields[i]]);
//           }
//         }

//         if (updatedFields[i] == "title") {
//           queryData1.push(collectionNode[updatedFields[i]]);
//         }
//       }

//       if (isDefaultFlag) {
//         var sqlQuery = "UPDATE collectionList set isDefault=CASE WHEN id=? then ? else ? end";
//         var sqlData = [];
//         sqlData.push(collectionNode["id"], collectionNode["isDefault"], 0);
//         updateSingleCollectionDefaultSql(sqlQuery, sqlData);
//       } else {
//         queryArg = queryArg.substring(0, queryArg.length - 1);
//         queryData.push(collectionNode["id"]);
//         updateSingleCollectionSql(queryArg, queryData);
//       }

//       if (queryData1.length != 0) {
//         var sqlQueryCol = "UPDATE articleList set collectionName=? WHERE collectionName=?";
//         queryData1.push(prevCollectionNode["title"]);
//         updateArticleCollectionSql(sqlQueryCol, queryData1);
//       }
//     }

//   }*/
//   if (subObject.mutation == "CREATED") {

//     isCollectionInSql(collectionNode).then((collectionData) => {
//       if (collectionData.length == 0) {
//         var tempCollection = [];
//         tempCollection.push(collectionNode);
//         insertCollectionSql(tempCollection);
//       } else {
//         //collection has been already added to sql
//       }
//     });

//   } else if (subObject.mutation == "DELETED") {

//     deleteCollectionSql(prevCollectionNode);

//   }
// }

//sql query to insert friends list
export function insertFriendSql(tempJson) {
  return new Promise((resolve) => {
    var sqlQuery = "INSERT OR REPLACE INTO friendList (email) VALUES ";
    var sqlParams = "";
    var sqlData = [];
    for (var i = 0; i < tempJson.length; i++) {
      if (i == tempJson.length - 1) {
        sqlParams += "(?)";
      }
      else {
        sqlParams += "(?),";
      }
      sqlData.push(tempJson[i]);
    }

    if (sqlData.length != 0) {
      sqlProvider.insertDynamic(sqlQuery, sqlParams, sqlData).then((sqlData) => {

        resolve();
      });
    }
  });
}

//sql query to get friend list
export function getFriendSql() {
  return new Promise((resolve, reject) => {
    var sqlQuery = "SELECT * FROM friendList ORDER BY email COLLATE NOCASE ASC";
    var sqlData = [];
    sqlProvider.getDynamic(sqlQuery, sqlData).then((data) => {
      resolve(data);
    }).catch((error) => {
      reject(error);
    });
  });
}

export function getFriendList() {
  return new Observable((observer) => {

    //sql query to get friend list
    getFriendSql().then((data) => {
      observer.next(data);
    }).catch((error) => {
      // observer.error();
    });

    //graphql query to get friend list 
    getFriendListGraph().then((data) => {
      observer.next(data);
      observer.complete();
    }).catch((error) => {
      // observer.error();
    });

  });
}

//graphql query to get friend list
export function getFriendListGraph() {
  return new Promise((resolve, reject) => {
    var graphQuery = `query{
      getFriendsList{
        success
        msg
        msgId
        data
      }
    }`;
    var graphHeader = {
    };
    var graphData = {
    };

    apiProvider.executeQuery(graphQuery, graphHeader, graphData).then((result) => {
      if (result["data"]["getFriendsList"]["success"]) {
        var resultData = result["data"]["getFriendsList"]["data"];
        insertFriendSql(resultData).then(() => {

          getFriendSql().then((resData) => {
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

//graphql query to get deleted Records
export function getDeletedRecordsGraph() {
  return new Promise((resolve, reject) => {
    AsyncStorage.getItem("deletedRecordTimestamp").then((timestamp) => {
      var graphQuery = `query getDeletedRecords($timestamp: DateTime){
      getDeletedRecords(where: { createdAt_gt: $timestamp}, orderBy: createdAt_DESC){
        success
        msg
        msgId
        data{
          id
          recordId
          recordType
          createdAt
          updatedAt
        }
      }
    }`;
      var graphHeader = {
      };
      var graphData = {
        "timestamp": timestamp ? timestamp : undefined
      };
      apiProvider.executeQuery(graphQuery, graphHeader, graphData).then((result) => {
        if (result["data"]["getDeletedRecords"]["success"]) {
          var resultData = result["data"]["getDeletedRecords"]["data"];
          resolve(resultData);
        }
        else {
          reject();
        }
      }).catch((error) => {
        reject();
      });
    });
  });
}

//add tag or move to collection when saving article
export function saveCollectionOrTags(data, articleTitle) {
  // console.log(varProvider.saveArticleJson);
  if (varProvider.saveArticleJson[data.url]) {
    if (varProvider.saveArticleJson[data.url]["isTagSaved"]) {
      let saveTagNames = varProvider.saveArticleJson[data.url]["saveTagNames"];
      let saveTagIds = varProvider.saveArticleJson[data.url]["saveTagIds"];
      var analyticsTags = varProvider.saveArticleJson[data.url]["analyticsTags"];
      if (saveTagNames.length != 0 || saveTagIds.length != 0) {
        var tempList = {};
        let randomId = [];
        for (var i = 0; i < saveTagNames.length; i++) {
          randomId.push("");
        }
        tempList["articleId"] = data.id;
        tempList["tagName"] = saveTagNames;
        tempList["tagId"] = saveTagIds;
        tempList["randomId"] = randomId;
        tempList["title"] = articleTitle;
        // console.log(tempList);
        addArticleTags(tempList).subscribe((data) => {
        });
        logTagSaveEvent(analyticsTags, "SaveArticle");
        delete varProvider.saveArticleJson[data.url];
      }
    }
    if (varProvider.saveArticleJson[data.url]["isCollectionSaved"]) {
      let defaultCollectionId = varProvider.saveArticleJson[data.url]["defaultCollectionId"];
      let selectedCollectionId = varProvider.saveArticleJson[data.url]["selectedCollectionId"];
      let selectedCollectionName = varProvider.saveArticleJson[data.url]["selectedCollectionName"];
      var tempList = {};
      tempList["id"] = data.id;
      tempList["currentCollectionId"] = defaultCollectionId;
      tempList["newCollectionId"] = selectedCollectionId;
      tempList["collectionName"] = selectedCollectionName;
      tempList["title"] = articleTitle;
      editArticleCollection(tempList).subscribe((data) => {
      });
      logCollectionChangeEvent(selectedCollectionName, "SaveArticle");
      delete varProvider.saveArticleJson[data.url];
    }
  }
}

function logTagSaveEvent(name, source) {
  let tagSaveJson = {
    "name": name.toString(),
    "source": source
  }
  analyticsProvider.logAnalyticsJson("TagSave", tagSaveJson);
}

function logCollectionChangeEvent(name, source) {
  let collectionChangeJson = {
    "name": name,
    "source": source
  }
  analyticsProvider.logAnalyticsJson("CollectionChange", collectionChangeJson);
}

//function get just article ids from array of article
export function getArticleIds(tempJson) {
  var result = [];
  for (var i = 0; i < tempJson.length; i++) {
    result.push(tempJson[i].id);
  }
  return result;
}

//function get just article urls from array of article
export function getArticleUrls(tempJson) {
  var result = [];
  for (var i = 0; i < tempJson.length; i++) {
    if (tempJson[i].url) {
      result.push(tempJson[i].url);
    }
  }
  return result;
}

export function getHostname(url) {
  var match = url.match(/^(https?\:)\/\/(([^:\/?#]*)(?:\:([0-9]+))?)([\/]{0,1}[^?#]*)(\?[^#]*|)(#.*|)$/);
  if (match)
    return match[3];
  else
    return url;
}

export function getSortedIndex(array, objVal, key) {
  var low = 0,
    high = array.length,
    value = objVal.toLowerCase();

  while (low < high) {
    var mid = (low + high) >>> 1;
    var arVal = array[mid][key].toLowerCase();
    if (value >= arVal) low = mid + 1;
    else high = mid;
  }
  return low;
}

export function isGraphId(id) {
  if (id) {
    if (id.indexOf("-") > -1) {
      return false;
    }
    else {
      return true;
    }
  } else {
    return false;
  }
}

export function isURL(url) {
  var urlRegex = config.urlRegex;
  return urlRegex.test(url);
}

export function findValueOfProperty(obj, propertyName) {
  return Object.keys(obj).reduce((result, key) => {
    if (propertyName == key.toLowerCase()) {
      result.push(obj[key]);
    }
    return result;
  }, []);
}


export function extractHostname(url) {
  var hostname;
  //find & remove protocol (http, ftp, etc.) and get hostname

  if (url.indexOf("://") > -1) {
    hostname = url.split('/')[2];
  }
  else {
    hostname = url.split('/')[0];
  }

  //find & remove port number
  hostname = hostname.split(':')[0];
  //find & remove "?"
  hostname = hostname.split('?')[0];

  return hostname;
}

// To address those who want the "root domain," use this function:
export function extractRootDomain(url) {
  var domain = extractHostname(url),
    splitArr = domain.split('.'),
    arrLen = splitArr.length;

  //extracting the root domain here
  //if there is a subdomain 
  if (arrLen > 2) {
    domain = splitArr[arrLen - 2] + '.' + splitArr[arrLen - 1];
    //check to see if it's using a Country Code Top Level Domain (ccTLD) (i.e. ".me.uk")
    if (splitArr[arrLen - 2].length == 2 && splitArr[arrLen - 1].length == 2) {
      //this is using a ccTLD
      domain = splitArr[arrLen - 3] + '.' + domain;
    }
  }
  return domain;
}

export function findUrls(text) {
  var source = (text || '').toString();
  var urlArray = [];
  var matchArray;

  // Todo - Correct RegularExp for finding url
  // Regular expression to find FTP, HTTP(S) and email URLs.
  var regexToken = /(((ftp|https?):\/\/)[\-\w@:%_\+.~#?,&\/\/=]+)|((mailto:)?[_.\w-]+@([\w][\w\-]+\.)+[a-zA-Z]{2,3})/g;

  // Iterate through any URLs in the text.
  while ((matchArray = regexToken.exec(source)) !== null) {
    var token = matchArray[0];
    urlArray.push(token);
  }

  return urlArray;
}

export function getPlaceholderImage() {
  return imageJson.imageRectangleHorizontal1;
}

export function capitalLetters(str) {
  if (str) {
    str = str.split(" ");

    for (var i = 0, x = str.length; i < x; i++) {
      if (str[i]) {
        str[i] = str[i][0].toUpperCase() + str[i].substr(1).toLowerCase();
      }
    }

    return str.join(" ");
  } else {
    return "";
  }
}

export function readableDateFormat(isoDate) {
  let jsDate = new Date(isoDate);
  let monthNames = ["Jan", "Feb", "Mar",
    "Apr", "May", "Jun",
    "Jul", "Aug", "Sep",
    "Oct", "Nov", "Dec"];

  let day = jsDate.getDate();
  let doubleDigitDay = day < 10 ? '0' + day : day;
  let monthIndex = jsDate.getMonth();
  let year = jsDate.getFullYear();

  return "" + doubleDigitDay + " " + monthNames[monthIndex] + ", " + year;
}

export function isInWhitelistedDomain(url, whitelistedDomainArr) {
  var domainName = extractHostname(url).toLowerCase();
  var whiteListedHost = null;
  for (var i = 0; i < whitelistedDomainArr?.length; i++) {
    if (domainName.includes(whitelistedDomainArr[i]) && domainName.endsWith(whitelistedDomainArr[i])) {
      whiteListedHost = whitelistedDomainArr[i];
      break;
    }
  }
  return whiteListedHost;
}

export async function checkIfPDFFileAvailable(item) {
  var urlMD = MD5.MD5(item.url);
  var path = RNFetchBlob.fs.dirs.DocumentDir + "/" + urlMD + ".pdf";
  return RNFetchBlob.fs.exists(path);
}

export function SortByName(a, b) {
  var aName = a.title.toLowerCase();
  var bName = b.title.toLowerCase();
  if (aName < bName)
    return -1;
  if (aName > bName)
    return 1;
  return 0;
}

export function SortByNameArray(a, b) {
  var aName = a.toLowerCase();
  var bName = b.toLowerCase();
  if (aName < bName)
    return -1;
  if (aName > bName)
    return 1;
  return 0;
}

function showToastNotSupportedFile() {
  let props = {
    IsBottomOffset: (varProvider.currentScreen == screenNames.Home || varProvider.currentScreen == screenNames.Collections) ? true : false,
    type1: toastProvider.TOAST_INFO,
    title1: translate("FILE_NO_SUPPORTED_APP", { fileType: "PDF" })
  }
  toastProvider.show(props);
}
//open article with export/open pdf functionality
export function onOpenWithExternalView(navigation, cloneIt) {
  setTimeout(() => {
    const { navigate } = navigation;
    let item = cloneIt;
    if (item.type == "PDF") {
      var urlMD = MD5.MD5(item.url);
      var path = RNFetchBlob.fs.dirs.DocumentDir + "/" + urlMD + ".pdf";
      var fileName = urlMD + ".pdf";
      var mimeType = "application/pdf";
      RNFetchBlob.fs.exists(path).then((exist) => {
        if (exist) {
          analyticsProvider.commonArticleActionsPostHogEvent(item, "Export", true)
          if (Platform.OS == "android") {
            // For android 10 and above, we can access file from download directory using MediaStore api
            if (Platform.Version >= 29) {
              // check if file exist in download directory
              ArticleModule.fileExistInDownloadDir(fileName).then((fileObject) => {
                if (fileObject.fileExist) {
                  // if file exist then open intent to show list of supported app
                  RNFetchBlob.android.actionViewIntent(fileObject.filePath, mimeType).then(() => {

                  }).catch((err) => {
                    showToastNotSupportedFile()
                  });
                } else {
                  // if file doesn't exist then copy file to download directory
                  ArticleModule.copyFileToDownloadDir(path, fileName, mimeType).then((fileData) => {
                    RNFetchBlob.android.actionViewIntent(fileData.destPath, mimeType).then(() => {

                    }).catch((err) => {
                      showToastNotSupportedFile()
                    });
                  });
                }
              });

            } else {
              // for other android version, get storage permission to access file from download directory
              requestFileStoragePermission().then(() => {
                var downloadPath = RNFetchBlob.fs.dirs.DownloadDir + "/" + urlMD + ".pdf";
                RNFetchBlob.fs.exists(downloadPath).then((exist) => {
                  if (exist) {
                    RNFetchBlob.android.actionViewIntent(downloadPath, mimeType).then(() => {

                    }).catch((err) => {
                      showToastNotSupportedFile()
                    });
                  } else {
                    RNFetchBlob.fs.cp(path, downloadPath).then(() => {
                      RNFetchBlob.android.actionViewIntent(downloadPath, mimeType).then(() => {

                      }).catch((err) => {
                        showToastNotSupportedFile()
                      });
                    });
                  }
                });
              });

            }
            //Add log event for export-pdf 
          } else if (Platform.OS == "ios") {
            //check in ios device file exist or not and save to device internally
            NativeReachabilityModule.checkExistFile(path, fileName).then(async (file) => {
              await RNFetchBlob.ios.previewDocument(file).then(() => {
              }).catch((err) => {
                showToastNotSupportedFile()
              });
            });

          }
        }
        else {
          analyticsProvider.commonArticleActionsPostHogEvent(item, "Export", false, translate("PDF_NA"), 'SOMETHING_WENT_WRONG')
          let props = {
            IsBottomOffset: (varProvider.currentScreen == screenNames.Home || varProvider.currentScreen == screenNames.Collections) ? true : false,
            type1: toastProvider.TOAST_ERROR,
            title1: translate("PDF_NA")
          }
          toastProvider.show(props);
        }
      });
    } else {
      if (item.isReadable) {
        navigate('ArticleView', { "article": item, "callbackAddTag": this.callbackAddTag, "callbackDeleteArticle": this.callbackDeleteArticle, "callbackRead": this.callbackRead, "isModal": true, "refScreen": screenNames.Collections });
      }
      else {
        if (connection.isConnectedFun()) {
          navigate("BrowserView", { url: item.url, "refScreen": screenNames.Collections });
          this.updateReadStatus(item);
        }
        else {
          let props = {
            IsBottomOffset: (varProvider.currentScreen == screenNames.Home || varProvider.currentScreen == screenNames.Collections) ? true : false,
            type1: toastProvider.TOAST_ERROR,
            title1: translate("PLEASE_CONNECT")
          }
          toastProvider.show(props);
        }
      }
    }
  }, 200);

}

// open/export pdf permission needed for above function 
export function requestFileStoragePermission() {
  return new Promise(async (resolve, reject) => {
    // for android 10 and above file storage permission is not required
    if (Platform.Version >= 29) {
      resolve();
    } else {
      try {
        const granted = await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE);
        // console.log(granted);
        if (granted === PermissionsAndroid.RESULTS.GRANTED) {
          resolve();
        } else {
          // show some message if never ask again is selected
          Alert.alert(
            translate("PERMISSION_TITLE"),
            translate("PERMISSION_STORAGE_DESCREPTION"),
            [
              {
                text: translate("PERMISSION_LEFT_BUTTON"),
                onPress: () => { reject(); },
                style: 'cancel',
              },
              {
                text: translate("PERMISSION_RIGHT_BUTTON"),
                onPress: () => {
                  AppSettingsModule.openAppSettings();
                  reject();
                },
              },
            ],
          );
        }
      } catch (err) {
        reject();
      }
    }
  });
}

export const formatData = (data, numColumns) => {
  if (data) {
    const numberOfFullRows = Math.floor(data.length / numColumns);
    let numberOfElementsLastRow = data.length - (numberOfFullRows * numColumns);
    while (numberOfElementsLastRow !== numColumns && numberOfElementsLastRow !== 0) {
      data.push({ key: `blank-${numberOfElementsLastRow}`, empty: true });
      numberOfElementsLastRow++;
    }
  }
  return data;
};

//share action sheet for android and iOS both util function
export function ShareAction(onlyURL, title, url) {
  const options = {
    url: url,
    message: title,
    excludedActivityTypes: [env.BUNDLE_ID_IOS]
  };

  const shareCallback = (completed, method) => {
    const text = completed ? `Shared via ${method}` : "You didn't share";
    // console.log(text);
  };

  const openShareIntent = () => {
    if (Platform.OS === "ios") {
      ActionSheetIOS.showShareActionSheetWithOptions(options, (error) => console.log(error), shareCallback);
    } else {
      ShareIntentModule.openShareIntent(onlyURL ? url : title, url, () => { });
    }
  };

  openShareIntent();
}
