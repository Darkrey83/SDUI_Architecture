import { Platform } from 'react-native';
import * as sqlProvider from './SqlProvider';
import * as colProvider from './ColProvider';
import * as varProvider from './VarProvider';
import * as connection from './Connection';
import * as MD5 from '../utils/MD5';
import RNFetchBlob from 'rn-fetch-blob';
import AsyncStorage from '@react-native-async-storage/async-storage';

var articleList, accountId, isDownloadInProgress, numberOfRetry = 3, isWifi;

// to get list of all html articles from sqlite which are not downloaded
function getAllArticles() {
  return new Promise((resolve, reject) => {
    var sqlQuery = "SELECT * FROM articleList WHERE isDownloaded=? AND isReadable=? AND type=? AND isDataFailed=? ORDER BY createdAt DESC";
    var sqlData = [];
    sqlData.push(0, 1, "HTML", 0);
    sqlProvider.getDynamic(sqlQuery, sqlData).then((data) => {
      resolve(data);
    }).catch((error) => {
      reject(error);
    });
  });
}

// sequencially loop through all articles one by one and execute provided callback function
// in this case: callback = mainFunction;
function loop(max, callback, i) {
  i = i || 0;
  if (i < max) {
    if (varProvider.isOnlyWifi) {
      if (connection.connectionType == "wifi") {
        return callback(articleList[i]).then(function () {
          return loop(max, callback, ++i);
        });
      } else {
        isDownloadInProgress = false;
        numberOfRetry = 0;
        return promiseFun();
      }
    } else {
      return callback(articleList[i]).then(function () {
        return loop(max, callback, ++i);
      });
    }
  }
}

function promiseFun() {
  return new Promise((resolve) => {
    resolve();
  });
}

// entry point function for starting article downloading process
export function startArticleDownloading(isInternalCall) {

  if (connection.isConnectedFun()) {
    AsyncStorage.multiGet(["accountId", "onlyWifi"]).then((data) => {
      accountId = data[0][1];
      isWifi = (data[1][1] == "true");
      varProvider.isOnlyWifi = isWifi;
      // if onlyWifi flag is true then download article content via wifi network only
      if (isWifi) {
        if (connection.connectionType == "wifi") {
          proceedWithDownload(isInternalCall);
        }
      } else {
        proceedWithDownload(isInternalCall);
      }

    });
  }
}

function proceedWithDownload(isInternalCall) {
  if (!isDownloadInProgress) {
    numberOfRetry = isInternalCall ? numberOfRetry : 3;
    if (numberOfRetry > 0) {
      isDownloadInProgress = true;
      initArticleDownload();
    } else {
      isDownloadInProgress = false;
      // console.log("all article has been downloaded");
    }
  }
}

function initArticleDownload() {
  getAllArticles().then((data) => {
    // console.log(data);
    articleList = data;
    var artLength = data.length;
    if (artLength != 0) {
      loop(artLength, mainFunction).then((data) => {
        // console.log("completed all article downloading once");
        numberOfRetry--;
        isDownloadInProgress = false;
        startArticleDownloading(true);
      });
    } else {
      isDownloadInProgress = false;
      // console.log("all article already downloaded");
    }
  });
}

// for downloading article content in file and updating its status in sqlite table
function mainFunction(articleItem) {
  return new Promise((resolve, reject) => {
    var articleId = articleItem.id;
    var urlMD = MD5.MD5(articleItem.isPushed ? articleItem.contentURL : articleItem.url);

    var filePath = RNFetchBlob.fs.dirs.DocumentDir + "/" + urlMD + ".html";
    // check if file for given article already exist or not
    // if exist then update its isDownloaded status to true
    // else download html content to file and update its status in sqlite table
    RNFetchBlob.fs.exists(filePath).then((exist) => {
      if (exist) {
        updateArticleStatus(articleId, 1);
        resolve();
      } else {
        var path = articleItem.isPushed ? articleItem.contentURL : accountId + "/" + urlMD + "/" + urlMD + ".txt";
        if (varProvider.loginFlag) {
          colProvider.getArticleDataGraph(path, articleItem.isPushed == 1 ? true : false).then((responseJson) => {
            var data = responseJson["data"];
            if (responseJson["success"]) {
              writeFile(data, urlMD).then(() => {
                updateArticleStatus(articleId, 1);
                resolve();
              }).catch((error) => {
                resolve();
              });
            } else {
              //graphql success false
              var queryArg = "isDataFailed = 1";
              var queryData = [articleId];
              colProvider.updateSingleArticleSql(queryArg, queryData);
              resolve();
            }
          }).catch((error) => {
            resolve();
          });
        }
      }
    });
  });
}

function writeFile(data, urlMD) {
  return new Promise((resolve, reject) => {
    var path = RNFetchBlob.fs.dirs.DocumentDir + "/" + urlMD + ".html";
    RNFetchBlob.fs.writeFile(path, data, 'utf8').then(() => {
      resolve();
    }).catch((error) => {
      reject();
    });
  });
}

function updateArticleStatus(id, isDownloaded) {
  var sqlQuery = "UPDATE articleList set isDownloaded=? WHERE id=?";
  var sqlData = [];
  sqlData.push(isDownloaded, id);
  sqlProvider.updateDynamic(sqlQuery, sqlData).then((sqlData) => {
  });
}


