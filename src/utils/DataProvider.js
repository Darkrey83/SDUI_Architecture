import * as sqlProvider from './SqlProvider';
import * as colProvider from './ColProvider';
import * as conProvider from './ConProvider';
import * as setProvider from './SetProvider';
import * as varProvider from './VarProvider';
import * as connection from "./Connection";
import AsyncStorage from '@react-native-async-storage/async-storage';

var tableData = [], tableDataLength, opsFromTable = [];
// var allOps = ["addCollection", "editCollection", "setDefaultCollection", "deleteCollection",
//   "addArticle", "favoriteArticle", "editArticle", "readArticle", "shareArticle", "editArticleCollection",
//   "addArticleTags", "deleteArticleTags", "addArticleHighlights", "deleteArticleHighlights",
//   "deleteArticle", "editTag", "deleteTag", "favoriteContent", "submitForm"];
var getRetryCount = 3;

// entry point function for starting sync process
export function initSync() {
  // console.log("data provider init sync");
  varProvider.isSyncInProgress = true;
  dynamicSync();
  // fetch records that have been deleted from webapp or other app and delete it from sqlite tables as well
  deletedRecords();

  AsyncStorage.multiGet(["defaultCollectionId", "defaultCollectionName", "defaultCollectionType"]).then((values) => {
    varProvider.defaultCollectionId = values[0][1];
    varProvider.defaultCollectionName = values[1][1];
    varProvider.defaultCollectionType = values[2][1];
  });
}

function loop(max, callback, i) {
  i = i || 0;
  if (i < max) {
    // console.log("loop count: " + i);
    return callback(opsFromTable[i]).then(function () {
      return loop(max, callback, ++i);
    });
  }
}

function secondLoop(max, callback, result, i) {
  i = i || 0;
  if (i < max) {
    // console.log("sloop count: " + i);
    // console.log(result[i]);
    return callback(result[i]).then(() => {
      for (var k = 0; k < tableData.length; k++) {
        if (tableData[k].id == result[i].id) {
          tableData.splice(k, 1);
          // console.log("table data splice");
          // console.log(tableData);
          break;
        }
      }
      return secondLoop(max, callback, result, ++i);
    }).catch(() => {
      return secondLoop(max, callback, result, ++i);
    });
  }
}

// fetch all the records that needs to be synced
export function dynamicSync() {
  var sqlQuery = "SELECT * FROM syncTable ORDER BY timestamp ASC";
  var sqlData = [];
  sqlProvider.getDynamic(sqlQuery, sqlData).then((data) => {
    // console.log(data);
    tableData = data;
    tableDataLength = tableData.length;
    if (tableDataLength != 0) {
      opsFromTable = [];
      for (var i = 0; i < tableData.length; i++) {
        tableData[i]["failureCount"] = 3;
        // push all the unique actions into one array that needs to be executed
        if (opsFromTable.indexOf(tableData[i]["actionType"]) == -1) {
          opsFromTable.push(tableData[i]["actionType"]);
        }
      }

      varProvider.isSyncInProgress = true;
      syncFunctions();
    } else {
      // if table is empty that means there aren't any items left for syncing
      varProvider.isSyncInProgress = false;
      getRetryCount = 3;
      if (connection.isConnectedFun())
        getCollectionTagArticle();
    }
  }).catch((error) => {
    // console.log(error);
  });
}

// to fetch and update collection, article and tag list
function getCollectionTagArticle() {
  // delete entries from table that failed to sync even after 3 retries
  deleteEntriesWhichFailedToSync().then(() => {
    // console.log("delete entreies which failed to sync success");
    AsyncStorage.setItem("syncTimestamp", new Date().getTime().toString());
    //save the timestamp as last synced
    colProvider.getTagListGraph();
    colProvider.getCollectionListGraph().then((data) => {
      colProvider.getSyncArticles(0);
    }).catch(() => {
      getRetryCount--;
      if (getRetryCount >= 0) {
        getCollectionTagArticle();
      }
    });
  }).catch(() => {
    getRetryCount--;
    if (getRetryCount >= 0) {
      getCollectionTagArticle();
    }
  });
}

// sequencially execute all sync actions one by one
function syncFunctions() {
  var opsLen = opsFromTable.length;
  loop(opsLen, mainFunction).then((data) => {
    // console.log("completed all pending ops loop");
    // console.log(tableData);
    nextSync();
  });
}

// to again start sync process if there are still pending actions due to some failure
function nextSync() {
  tableDataLength = tableData.length;
  if (tableDataLength != 0) {
    varProvider.isSyncInProgress = true;
    syncFunctions();
  }
  else {
    // console.log("Finally FIRST sync process finished");
    dynamicSync();
  }
}

function mainFunction(opType) {
  return new Promise((resolve) => {
    // get all sync items for given action type e.g: get all items where we need to add the collection
    var op = filterType(opType);
    var len = op.length;

    if (len == 0) {
      resolve();
    }
    else if (connection.isConnectedFun()) {
      // execute sync operation according to given action
      if (opType == "addCollection") {
        // sequencially execute all operation for addCollection action
        secondLoop(len, addCollection, op).then((data) => {
          // console.log("data provider add collection");
          resolve();
        });
      }
      else if (opType == "editCollection") {
        secondLoop(len, editCollection, op).then((data) => {
          // console.log("data provider edit collection");
          resolve();
        });
      }
      else if (opType == "setDefaultCollection") {
        secondLoop(len, setDefaultCollection, op).then((data) => {
          // console.log("data provider set default collection");
          resolve();
        });
      }
      else if (opType == "deleteCollection") {
        secondLoop(len, deleteCollection, op).then((data) => {
          // console.log("data provider delete collection");
          resolve();
        });
      }
      else if (opType == "addArticle") {
        secondLoop(len, addArticle, op).then((data) => {
          // console.log("data provider add article");
          resolve();
        });
      }
      else if (opType == "favoriteArticle") {
        secondLoop(len, favoriteArticle, op).then((data) => {
          // console.log("data provider favorite article");
          resolve();
        });
      }
      else if (opType == "editArticle") {
        secondLoop(len, editArticle, op).then((data) => {
          // console.log("data provider edit article");
          resolve();
        });
      }
      else if (opType == "readArticle") {
        secondLoop(len, readArticle, op).then((data) => {
          // console.log("data provider read article");
          resolve();
        });
      }
      else if (opType == "shareArticle") {
        secondLoop(len, shareArticle, op).then((data) => {
          // console.log("data provider share article");
          resolve();
        });
      }
      else if (opType == "deleteArticle") {
        secondLoop(len, deleteArticle, op).then((data) => {
          // console.log("data provider delete article");
          resolve();
        });
      }
      else if (opType == "editArticleCollection") {
        secondLoop(len, editArticleCollection, op).then((data) => {
          // console.log("data provider edit article collection");
          resolve();
        });
      }
      else if (opType == "addArticleTags") {
        secondLoop(len, addArticleTags, op).then((data) => {
          // console.log("data provider add article tags");
          resolve();
        });
      }
      else if (opType == "deleteArticleTags") {
        secondLoop(len, deleteArticleTags, op).then((data) => {
          // console.log("data provider delete article tags");
          resolve();
        });
      }
      else if (opType == "addArticleHighlights") {
        secondLoop(len, addArticleHighlights, op).then((data) => {
          // console.log("data provider add article highlights");
          resolve();
        });
      }
      else if (opType == "deleteArticleHighlights") {
        secondLoop(len, deleteArticleHighlights, op).then((data) => {
          // console.log("data provider delete article highlights");
          resolve();
        });
      }
      else if (opType == "editTag") {
        secondLoop(len, editTag, op).then((data) => {
          // console.log("data provider edit tag");
          resolve();
        });
      }
      else if (opType == "deleteTag") {
        secondLoop(len, deleteTag, op).then((data) => {
          // console.log("data provider delete tag");
          resolve();
        });
      }
      else if (opType == "favoriteContent") {
        secondLoop(len, favoriteContent, op).then((data) => {
          // console.log("data provider favorite content");
          resolve();
        });
      }
      else if (opType == "submitForm") {
        secondLoop(len, submitForm, op).then((data) => {
          // console.log("data provider submit Form");
          resolve();
        });
      } else {
        deleteLocalEntry(op);
      }
    }
  });
}

// to delete entries from table that failed to sync after 3 attempts
function deleteEntriesWhichFailedToSync() {
  return new Promise((resolve, reject) => {
    var tableList = ["collectionList", "articleList", "highlightList", "tagList", "articleTagLink"];
    var sqlQuery = [];
    var sqlData = [];
    var temp = [];
    temp.push("%-%");
    for (var i = 0; i < tableList.length; i++) {
      sqlQuery.push("DELETE FROM " + tableList[i] + " WHERE id LIKE ?");
      sqlData.push(temp);
    }
    sqlProvider.deleteMultipleDynamic(sqlQuery, sqlData, false).then((sqlData) => {
      // console.log(sqlData);
      resolve();
    }).catch(() => {
      reject();
    });
  });
}

// to update local variable data
function updateLocalData(oldId, newId) {
  for (var i = 0; i < tableData.length; i++) {
    if (oldId == tableData[i].recordId) {
      tableData[i].recordId = newId;
    }
  }
  updateSyncTableRecordId(oldId, newId);
}

// to update recordId of table
function updateSyncTableRecordId(oldId, newId) {
  return new Promise((resolve) => {
    var sqlQuery = "UPDATE syncTable SET recordId=? WHERE recordId=?";
    var sqlData = [];
    sqlData.push(newId, oldId);

    sqlProvider.updateDynamic(sqlQuery, sqlData).then((sqlData) => {
      resolve();
    });
  });
}

function filterType(type) {
  var result = [];
  for (var i = 0; i < tableData.length; i++) {
    if (type == tableData[i].actionType) {
      result.push(tableData[i]);
    }
  }
  return result;
}

// to check and delete entries after 3 attempts
function deleteLocalEntry(allData) {
  for (var k = 0; k < tableData.length; k++) {
    if (tableData[k].id == allData.id) {
      if (tableData[k].failureCount <= 0) {
        deleteSyncItemSql(tableData[k]).then((data) => {
          //resolve();
        });
        tableData.splice(k, 1);
        return true;
      } else {
        tableData[k].failureCount--;
        break;
      }
    } else {
      deleteSyncItemSql(tableData[k]).then((data) => {
        //resolve();
      });
      tableData.splice(k, 1);
      return true;
    }
  }
}

function invalidateArticleSql() {
  AsyncStorage.setItem("isAllArticle", "false");
}

// fetch records that have been deleted remotely after provided timestamp and delete it from sqlite tables as well
function deletedRecords() {
  colProvider.getDeletedRecordsGraph().then((data) => {
    // console.log("delete records");
    // console.log(data);
    AsyncStorage.setItem("deletedRecordTimestamp", new Date().toISOString());
    if (data.length > 0) {
      var collectionToDelete = filterRecords(data, "COLLECTION");
      if (collectionToDelete.length > 0)
        deleteAllItem("collectionList", collectionToDelete, "id");
      var articleToDelete = filterRecords(data, "ARTICLE");
      if (articleToDelete.length > 0)
        deleteAllItem("articleList", articleToDelete, "id");
      var highlightToDelete = filterRecords(data, "HIGHLIGHT");
      if (highlightToDelete.length > 0)
        deleteAllItem("highlightList", highlightToDelete, "id");
      var tagToDelete = filterRecords(data, "TAG");
      if (tagToDelete.length > 0) {
        deleteAllItem("tagList", tagToDelete, "id");
        deleteAllItem("articleTagLink", tagToDelete, "tagId");
      }
    }
  });
}

// to filter out all entries for given action type
function filterRecords(data, type) {
  var result = [];
  for (var i = 0; i < data.length; i++) {
    if (type == data[i].recordType) {
      result.push(data[i].recordId);
    }
  }
  return result;
}

// common function to delete all items from given table based on param
function deleteAllItem(tableName, itemId, param) {
  var sqlQuery = "DELETE FROM " + tableName + " where " + param + " IN ";
  var sqlParams = "(";
  var sqlData = [];
  for (var i = 0; i < itemId.length; i++) {
    if (i == itemId.length - 1) {
      sqlParams += "?)";
    }
    else {
      sqlParams += "?,";
    }
    sqlData.push(itemId[i]);
  }

  sqlQuery += sqlParams;
  sqlProvider.deleteDynamic(sqlQuery, sqlData).then((sqlData) => {
  });
}

function addCollection(allData) {
  return new Promise((resolve, reject) => {
    var jsonData = JSON.parse(allData.data);
    var tempJson = [];
    tempJson.push(jsonData);
    colProvider.addCollectionGraph(tempJson, false).then((data) => {
      varProvider.newAddedCollection["oldId"] = data["oldId"];
      varProvider.newAddedCollection["newId"] = data["id"];
      updateLocalData(data["oldId"], data["id"]);
      deleteSyncItemSql(allData).then((data) => {
        resolve();
      });
    }).catch((error) => {
      if (deleteLocalEntry(allData)) {
        addCollectionLocal(allData);
      }
      reject();
    });
  });
}

function addCollectionLocal(allData) {
  var tempJson = JSON.parse(allData.data);
  colProvider.deleteCollectionSql(tempJson);
  //remove other pending action which are peformed on same collection
}

function editCollection(allData) {
  return new Promise((resolve, reject) => {
    var tempJson = JSON.parse(allData.data);
    tempJson["id"] = allData.recordId;
    colProvider.editCollectionGraph(tempJson, false).then((data) => {
      deleteSyncItemSql(allData).then((data) => {
        resolve();
      });
    }).catch((error) => {
      deleteLocalEntry(allData);
      reject();
    });
  });
}

function deleteCollection(allData) {
  return new Promise((resolve, reject) => {
    var tempJson = JSON.parse(allData.data);
    tempJson["id"] = allData.recordId;
    colProvider.deleteCollectionGraph(tempJson, false).then((data) => {
      deleteSyncItemSql(allData).then((data) => {
        resolve();
      });
    }).catch((error) => {
      deleteLocalEntry(allData);
      reject();
    });
  });
}

function setDefaultCollection(allData) {
  return new Promise((resolve, reject) => {
    var tempJson = JSON.parse(allData.data);
    tempJson["id"] = allData.recordId;
    colProvider.setDefaultCollectionGraph(tempJson, false).then((data) => {
      deleteSyncItemSql(allData).then((data) => {
        resolve();
      });
    }).catch((error) => {
      deleteLocalEntry(allData);
      reject();
    });
  });
}

function deleteSyncItemSql(allData) {
  return new Promise((resolve) => {
    var sqlQuery = "DELETE FROM syncTable WHERE id IN ";
    var sqlParams = "(?)";
    var sqlData = [];
    sqlData.push(allData.id);

    sqlQuery += sqlParams;
    sqlProvider.deleteDynamic(sqlQuery, sqlData).then((sqlData) => {
      resolve();
    });
  });
}

function addArticle(allData) {
  return new Promise((resolve, reject) => {
    var jsonData = JSON.parse(allData.data);
    var tempJson = [];
    tempJson.push(jsonData);

    colProvider.addArticleGraph(tempJson, false).then((data) => {
      updateLocalData(data["oldId"], data["id"]);
      deleteSyncItemSql(allData).then((data) => {
        resolve();
      });
    }).catch((error) => {
      if (deleteLocalEntry(allData)) {
        addArticleLocal(allData);
      }
      reject();
    });
  });
}

function addArticleLocal(allData) {
  var tempJson = JSON.parse(allData.data);
  var tempList = [];
  tempList.push(tempJson);
  colProvider.deleteArticleSql(tempList);
  //remove other pending action which are peformed on same article
}

function favoriteArticle(allData) {
  return new Promise((resolve, reject) => {
    var tempJson = JSON.parse(allData.data);
    tempJson["id"] = allData.recordId;
    colProvider.favoriteArticleGraph(tempJson, false).then((data) => {
      deleteSyncItemSql(allData).then((data) => {
        resolve();
      });
    }).catch((error) => {
      if (deleteLocalEntry(allData)) {
        invalidateArticleSql();
      }
      reject();
    });
  });
}

function editArticle(allData) {
  return new Promise((resolve, reject) => {
    var tempJson = JSON.parse(allData.data);
    tempJson["id"] = allData.recordId;
    colProvider.editArticleGraph(tempJson, false).then((data) => {
      deleteSyncItemSql(allData).then((data) => {
        resolve();
      });
    }).catch((error) => {
      if (deleteLocalEntry(allData)) {
        invalidateArticleSql();
      }
      reject();
    });
  });
}

function readArticle(allData) {
  return new Promise((resolve, reject) => {
    var tempJson = JSON.parse(allData.data);
    tempJson["id"] = allData.recordId;
    colProvider.readArticleGraph(tempJson, false).then((data) => {
      deleteSyncItemSql(allData).then((data) => {
        resolve();
      });
    }).catch((error) => {
      if (deleteLocalEntry(allData)) {
        invalidateArticleSql();
      }
      reject();
    });
  });
}

function shareArticle(allData) {
  return new Promise((resolve, reject) => {
    var tempJson = JSON.parse(allData.data);
    tempJson["id"] = allData.recordId;
    colProvider.shareArticleGraph(tempJson, false).then((data) => {
      deleteSyncItemSql(allData).then((data) => {
        resolve();
      });
    }).catch((error) => {
      deleteLocalEntry(allData);
      reject();
    });
  });
}

function deleteArticle(allData) {
  return new Promise((resolve, reject) => {
    var tempJson = JSON.parse(allData.data);
    tempJson["id"] = allData.recordId;
    colProvider.deleteArticleGraph(tempJson, false).then((data) => {
      deleteSyncItemSql(allData).then((data) => {
        resolve();
      });
    }).catch((error) => {
      if (deleteLocalEntry(allData)) {
        invalidateArticleSql();
      }
      reject();
    });
  });
}

function editArticleCollection(allData) {
  return new Promise((resolve, reject) => {
    var tempJson = JSON.parse(allData.data);
    tempJson["id"] = allData.recordId;
    colProvider.editArticleCollectionGraph(tempJson, false).then((data) => {
      deleteSyncItemSql(allData).then((data) => {
        resolve();
      });
    }).catch((error) => {
      if (deleteLocalEntry(allData)) {
        invalidateArticleSql();
      }
      reject();
    });
  });
}

function addArticleTags(allData) {
  return new Promise((resolve, reject) => {
    var tempJson = JSON.parse(allData.data);
    tempJson["id"] = allData.recordId;
    colProvider.addArticleTagsGraph(tempJson, false).then((data) => {
      deleteSyncItemSql(allData).then((data) => {
        resolve();
      });
    }).catch((error) => {
      deleteLocalEntry(allData);
      reject();
    });
  });
}

function deleteArticleTags(allData) {
  return new Promise((resolve, reject) => {
    var tempJson = JSON.parse(allData.data);
    tempJson["id"] = allData.recordId;
    colProvider.deleteArticleTagsGraph(tempJson, false).then((data) => {
      deleteSyncItemSql(allData).then((data) => {
        resolve();
      });
    }).catch((error) => {
      deleteLocalEntry(allData);
      reject();
    });
  });
}

function addArticleHighlights(allData) {
  return new Promise((resolve, reject) => {
    var tempJson = JSON.parse(allData.data);
    tempJson["id"] = allData.recordId;
    colProvider.addArticleHighlightGraph(tempJson, false).then((data) => {
      deleteSyncItemSql(allData).then((data) => {
        resolve();
      });
    }).catch((error) => {
      deleteLocalEntry(allData);
      reject();
    });
  });
}

function deleteArticleHighlights(allData) {
  return new Promise((resolve, reject) => {
    var tempJson = JSON.parse(allData.data);
    tempJson["id"] = allData.recordId;
    colProvider.deleteArticleHighlightGraph(tempJson, false).then((data) => {
      deleteSyncItemSql(allData).then((data) => {
        resolve();
      });
    }).catch((error) => {
      deleteLocalEntry(allData);
      reject();
    });
  });
}

function editTag(allData) {
  return new Promise((resolve, reject) => {
    var tempJson = JSON.parse(allData.data);
    tempJson["id"] = allData.recordId;
    colProvider.editTagGraph(tempJson, false).then((data) => {
      deleteSyncItemSql(allData).then((data) => {
        resolve();
      });
    }).catch((error) => {
      deleteLocalEntry(allData);
      reject();
    });
  });
}

function deleteTag(allData) {
  return new Promise((resolve, reject) => {
    var tempJson = JSON.parse(allData.data);
    tempJson["id"] = allData.recordId;
    colProvider.deleteTagGraph(tempJson, false).then((data) => {
      deleteSyncItemSql(allData).then((data) => {
        resolve();
      });
    }).catch((error) => {
      deleteLocalEntry(allData);
      reject();
    });
  });
}

function favoriteContent(allData) {
  return new Promise((resolve, reject) => {
    var tempJson = JSON.parse(allData.data);
    tempJson["id"] = allData.recordId;
    conProvider.favoriteContentGraph(tempJson, false).then((data) => {
      deleteSyncItemSql(allData).then((data) => {
        resolve();
      });
    }).catch((error) => {
      deleteLocalEntry(allData);
      reject();
    });
  });
}

function submitForm(allData) {
  return new Promise((resolve, reject) => {
    var tempJson = JSON.parse(allData.data);
    tempJson["id"] = allData.recordId;
    setProvider.submitFormGraph(tempJson, false).then((data) => {
      deleteSyncItemSql(allData).then((data) => {
        resolve();
      });
    }).catch((error) => {
      deleteLocalEntry(allData);
      reject();
    });
  });
}

export function generateUUID() {
  var d = new Date().getTime();
  var uuid = 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    var r = (d + Math.random() * 16) % 16 | 0;
    d = Math.floor(d / 16);
    return (c == 'x' ? r : (r & 0x3 | 0x8)).toString(16);
  });
  return uuid;
}