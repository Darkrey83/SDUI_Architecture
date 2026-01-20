import * as conProvider from './ConProvider';
import * as varProvider from './VarProvider';
import AsyncStorage from '@react-native-async-storage/async-storage';

var journalList, shouldUpdate, localCachedDate, todayDate, isJournalCachingInProgress, isJournalCachingNeeded;

// entry point function to start process of caching journal articles
export function cacheJournalArticles() {
  AsyncStorage.getItem("journalCachedDate").then((data) => {
    var journalCachedDate = data;

    if (!isJournalCachingInProgress) {
      shouldUpdate = calculateShouldUpdate(journalCachedDate);
      //get favorite journals
      getFavoriteJournal();
      isJournalCachingInProgress = true;
    } else {
      isJournalCachingNeeded = true;
    }
  });
}

/* it should update the journal article list for already cached journal only once everyday so, we should check whether
   today we've already cached the journal articles or not.
*/
function calculateShouldUpdate(journalCachedDate) {
  todayDate = getTodayDate();
  if (journalCachedDate) {
    var parsedJson = JSON.parse(journalCachedDate);
    localCachedDate = parsedJson.date;
    if (todayDate == localCachedDate) {
      return !parsedJson.isUpdated;
    } else {
      return true;
    }
  } else {
    return true;
  }
}

function getTodayDate() {
  var today = new Date();
  var dd = String(today.getDate()).padStart(2, '0');
  var mm = String(today.getMonth() + 1).padStart(2, '0'); //January is 0!
  var yyyy = today.getFullYear();

  return dd + '/' + mm + '/' + yyyy;
}

function getFavoriteJournal() {
  var appliedFilter = [];
  appliedFilter.push({
    "topKey": "$type: ContentType",
    "bottomKey": "type: $type",
    "dataKey": "type",
    "dataValue": "JOURNAL",
    "isContent": true
  });
  var tempJson = {
    "isFilter": true,
    "appliedFilter": appliedFilter
  };
  conProvider.getFavContentListGraph(tempJson).then((data) => {
    // console.log("get favorite content");
    // console.log(data);
    journalList = data;
    if (data.length != 0) {
      loop(data.length, mainFunction).then(() => {
        // console.log("completed all journal article data download");
        shouldUpdate = false;
        var dateJson = { "date": todayDate, "isUpdated": true };
        // update the local storage with date when we cached journals
        AsyncStorage.setItem("journalCachedDate", JSON.stringify(dateJson));
        isJournalCachingInProgress = false;
        if (isJournalCachingNeeded) {
          isJournalCachingNeeded = false;
          cacheJournalArticles();
        }
      });
    } else {
      isJournalCachingInProgress = false;
    }
  }).catch(() => {
    isJournalCachingInProgress = false;
  });
}

function loop(max, callback, i) {
  i = i || 0;
  if (i < max) {
    // console.log("loop count: " + i);
    return callback(journalList[i]).then(function () {
      return loop(max, callback, ++i);
    });
  }
}

// function responsible for caching process of journal articles
function mainFunction(journalItem) {
  return new Promise((resolve) => {
    var bothQuery = [];
    if (journalItem["issn"]) {
      bothQuery.push("journals/" + journalItem["issn"] + "/works?sort=published&rows=100&mailto=support@myloft.xyz");
    }
    if (journalItem["eissn"]) {
      bothQuery.push("journals/" + journalItem["eissn"] + "/works?sort=published&rows=100&mailto=support@myloft.xyz");
    }
    if (bothQuery.length != 0) {
      //check if articles already stored in sqlite
      conProvider.getJADataSql(bothQuery).then((jaItem) => {
        // console.log(jaItem);
        if (jaItem.length == 0) {
          // move ahead with further process of caching if we've not fetched article for this journal before
          issnEissnCondition(journalItem).then(() => {
            resolve();
          });
        } else {
          // for already cached journals, only refetch it if we've not done it today
          if (shouldUpdate) {
            issnEissnCondition(journalItem).then(() => {
              resolve();
            });
          } else {
            resolve();
          }
        }
      });
    } else {
      resolve();
    }
  });
}

function issnEissnCondition(journalItem) {
  return new Promise((resolve) => {
    if (journalItem["issn"]) {
      processJournalArticles(journalItem["issn"], journalItem, true).then(() => {
        resolve();
      });
    } else if (journalItem["eissn"]) {
      processJournalArticles(journalItem["eissn"], journalItem, false).then(() => {
        resolve();
      });
    } else {
      resolve();
    }
  });
}

function processJournalArticles(issnOrEissn, journalItem, isIssn) {
  return new Promise((resolve) => {
    var filterQuery = "journals/" + issnOrEissn + "/works?sort=published&rows=100&mailto=support@myloft.xyz";
    getJournalArticles(filterQuery).then(() => {
      resolve();
    }).catch(() => {
      if (isIssn && journalItem["eissn"]) {
        processJournalArticles(journalItem["eissn"], journalItem, false).then(() => {
          resolve();
        });
      } else {
        resolve();
      }
    });
  });
}

function getJournalArticles(filterQuery) {
  return new Promise((resolve, reject) => {
    conProvider.getJournalArticles(filterQuery).then((data) => {
      try {
        if (data["message"]["items"]["length"] != 0) {
          var jaJson = {
            "url": filterQuery,
            "data": JSON.stringify(data)
          };
          // console.log(jaJson);
          conProvider.insertJASql(jaJson);

          resolve();
        } else {
          reject();
        }
      } catch (err) {
        reject()
      }
    }).catch((err) => {
      reject();
    });
  });
}