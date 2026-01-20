import SQLite from 'react-native-sqlite-storage';
import dbUpgrade from '../config/dbUpgrade.json';

// db for handling offline/caching of records throughout the app
const database_name = "myloftdb.db";
const database_version = "20.0";
const database_displayname = "MyLOFT Database";
const database_size = 200000;

// db for handling analytics related stuff
const analytics_database_name = "mlanalyticsdb.db";
const analytics_database_version = "1.0";
const analytics_database_displayname = "ML Analytics Database";
const analytics_database_size = 200000;
var db, analyticsDb;

// initalize offline database and upgrade if required according to version found
export function initDatabase() {
  db = SQLite.openDatabase(database_name, database_version, database_displayname, database_size,
    (success) => { },
    (error) => { });

  //get last saved database version number from sqlite
  db.executeSql('SELECT MAX(version) as version FROM versionList', [], (results) => {
    if (results["rows"]["length"] != 0) {
      let version = results["rows"]["item"](0)["version"];
      if (!version) {
        //version number is undefined or null, so assume we are upgrading from version 1
        upgradeFrom(db, 1);
      } else if (version < dbUpgrade.version) {
        // if some version number is found then start upgrading from that version
        upgradeFrom(db, version);
      }
    }
  },
    (error) => {
      //error fetching table, so assume we are upgrading from version 1
      upgradeFrom(db, 1);
    }
  );

  // create all the tables in single transaction
  db.transaction((tx) => {

    tx.executeSql("CREATE TABLE IF NOT EXISTS contentList (id text PRIMARY KEY, title text, type text, url text, publisherId text, publisherName text, isFavorite int, readStatus int, isPreloaded int, isDownloaded int, issn text, eissn text, isbn text, eisbn text, doi text, pcId text, pdfURL text, parent text)", [], (tx, results) => {
      // console.log(tx);
      // console.log(results);
    });

    tx.executeSql("CREATE TABLE IF NOT EXISTS linkList (id text PRIMARY KEY, title text, url text, faviconUrl text, isLibrary int, orderIndex int, createdAt int, updatedAt int)", [], (tx, results) => {
      // console.log(tx);
      // console.log(results);
    });

    tx.executeSql("CREATE TABLE IF NOT EXISTS searchConfigList (id text PRIMARY KEY, title text, searchURL text, iconURL text, orderIndex int, isSelected int)", [], (tx, results) => {
      // console.log(tx);
      // console.log(results);
    });

    tx.executeSql("CREATE TABLE IF NOT EXISTS searchKeywordList (id text PRIMARY KEY, title text, createdAt int, updatedAt int)", [], (tx, results) => {
      // console.log(tx);
      // console.log(results);
    });

    tx.executeSql("CREATE TABLE IF NOT EXISTS publisherList (id text PRIMARY KEY, title text)", [], (tx, results) => {
      // console.log(tx);
      // console.log(results);
    });

    tx.executeSql("CREATE TABLE IF NOT EXISTS preloadedCollectionList (id text PRIMARY KEY, title text, type text, createdAt int, updatedAt int)", [], (tx, results) => {
      // console.log(tx);
      // console.log(results);
    });

    tx.executeSql("CREATE TABLE IF NOT EXISTS pcContentList (id text PRIMARY KEY, title text, type text, url text, publisherId text, publisherName text, isFavorite int, readStatus int, isPreloaded int, isDownloaded int, issn text, eissn text, isbn text, eisbn text, doi text, pcId text, pdfURL text, parent text)", [], (tx, results) => {
      // console.log(tx);
      // console.log(results);
    });

    tx.executeSql("CREATE TABLE IF NOT EXISTS collectionList (id text PRIMARY KEY, title text, description text, isDefault int, createdAt int, updatedAt int)", [], (tx, results) => {
      // console.log(tx);
      // console.log(results);
    });

    tx.executeSql("CREATE TABLE IF NOT EXISTS articleList (id text PRIMARY KEY, title text, url text, type text, contentURL text, imageURL text, isReadable int, isFavorite int, isImageAvailable int, readStatus int, collectionName text, collectionId text, isDownloaded int, createdAt int, updatedAt int)", [], (tx, results) => {
      // console.log(tx);
      // console.log(results);
    });

    tx.executeSql("CREATE TABLE IF NOT EXISTS syncTable (id text PRIMARY KEY, tableName text, actionType text, recordId text, data blob, isSynced int, timestamp int)", [], (tx, results) => {
      // console.log(tx);
      // console.log(results);
    });

    tx.executeSql("CREATE TABLE IF NOT EXISTS tagList (id text PRIMARY KEY, title text, createdAt int, updatedAt int)", [], (tx, results) => {
      // console.log(tx);
      // console.log(results);
    });

    tx.executeSql("CREATE TABLE IF NOT EXISTS articleTagLink (id text PRIMARY KEY, articleId text, tagId text)", [], (tx, results) => {
      // console.log(tx);
      // console.log(results);
    });

    tx.executeSql("CREATE TABLE IF NOT EXISTS highlightList (id text PRIMARY KEY, articleId text, start int, end int, root text, highlightText text, class text, rangyId int, createdAt int, updatedAt int)", [], (tx, results) => {
      // console.log(tx);
      // console.log(results);
    });

    tx.executeSql("CREATE TABLE IF NOT EXISTS notificationList (id text PRIMARY KEY, title text, url text, type text, description text, message text, sharedFrom text, sharedTo text, isReadItLater int, readStatus int, createdAt int, updatedAt int)", [], (tx, results) => {
      // console.log(tx);
      // console.log(results);
    });

    tx.executeSql("CREATE TABLE IF NOT EXISTS announcementList (id text PRIMARY KEY, title text, url text, type text, description text, message text, sharedFrom text, announcementData blob, readStatus int, createdAt int, updatedAt int)", [], (tx, results) => {
      // console.log(tx);
      // console.log(results);
    });

    tx.executeSql("CREATE TABLE IF NOT EXISTS universityList (id text PRIMARY KEY, email text, instituteName text, instituteShortName text, appServiceURL text, remotexsHostName text, institutePAC text, allowUserRegistration int, city text, state text, country text, aboutUs text, usagePolicy text, usagePolicyDate int)", [], (tx, results) => {
      // console.log(tx);
      // console.log(results);
    });

    tx.executeSql("CREATE TABLE IF NOT EXISTS serviceList (id text PRIMARY KEY, title text, description text, webform blob, createdAt int)", [], (tx, results) => {
      // console.log(tx);
      // console.log(results);
    });

    tx.executeSql("CREATE TABLE IF NOT EXISTS friendList (email text PRIMARY KEY)", [], (tx, results) => {
      // console.log(tx);
      // console.log(results);
    });

    tx.executeSql("CREATE TABLE IF NOT EXISTS userUniversityList (userId text PRIMARY KEY, id text, instituteName text, userStatus text, email text, isSelected int)", [], (tx, results) => {
      // console.log(tx);
      // console.log(results);
    });

    tx.executeSql("CREATE TABLE IF NOT EXISTS userProfile (emailID text, firstName text, lastName text, instituteName text, instituteID text)", [], (tx, results) => {
      // console.log(tx);
      // console.log(results);
    });

    tx.executeSql("CREATE TABLE IF NOT EXISTS versionList (version int PRIMARY KEY)", [], (tx, results) => {
      // console.log(tx);
      // console.log(results);
    });

    tx.executeSql("CREATE TABLE IF NOT EXISTS journalArticleList (url text PRIMARY KEY, data blob, createdAt int, updatedAt int)", [], (tx, results) => {
      // console.log(tx);
      // console.log(results);
    });
    tx.executeSql("CREATE TABLE IF NOT EXISTS biblioList (type text PRIMARY KEY, title text, count int, orderIndex int)", [], (tx, results) => {
      // console.log(tx);
      // console.log(results);
    });

  });
}

// initialize analytics db
export function initAnalyticsDatabase() {
  analyticsDb = SQLite.openDatabase(analytics_database_name, analytics_database_version, analytics_database_displayname, analytics_database_size,
    (success) => { },
    (error) => { });

  analyticsDb.transaction((tx) => {

    tx.executeSql("CREATE TABLE IF NOT EXISTS analyticsList (id text PRIMARY KEY, analyticsData blob, createdAt int, updatedAt int)", [], (tx, results) => {
      // console.log(tx);
      // console.log(results);
    });
  });
}

// to upgrade offline database from certain version to latest version using "dbUpgrade.json" file
function upgradeFrom(db, previousVersion) {
  let statements = [];
  let version = dbUpgrade.version - (dbUpgrade.version - previousVersion) + 1;

  let length = Object.keys(dbUpgrade.upgrades).length;

  for (let i = 0; i < length; i += 1) {
    let upgrade = dbUpgrade.upgrades[`to_v${version}`];

    if (upgrade) {
      statements = [...statements, ...upgrade];
    } else {
      break;
    }

    version++;
  }

  statements = [...statements, ...[['REPLACE into versionList (version) VALUES (?)', [dbUpgrade.version]]]];

  return db.sqlBatch(statements,
    () => {
      // console.log('Success sqlbatch') 
    },
    (error) => {
      // console.log('Error sqlbatch:', error) 
    }
  );

}

// commmon function to insert records in offline database
export function insertDynamic(query, queryParams, queryData) {
  return new Promise((resolve, reject) => {
    // console.log("sql provider insert dynamic");
    db.transaction((tx) => {
      tx.executeSql(query + queryParams, queryData, (tx, results) => {
        // console.log(results);
        resolve(results.rowsAffected);
      }, (error) => {
        // console.log(error);
        reject(error);
      });
    });
  });
}

// common function to insert records in analytics database
export function insertAnalyticsDynamic(query, queryParams, queryData) {
  return new Promise((resolve, reject) => {
    analyticsDb.transaction((tx) => {
      tx.executeSql(query + queryParams, queryData, (tx, results) => {
        resolve(results.rowsAffected);
      }, (error) => {
        reject(error);
      });
    });
  });
}

// common function to fetch data from offline database
export function getDynamic(query, queryData) {
  return new Promise((resolve, reject) => {
    // console.log("sql provider get dynamic");
    db.transaction((tx) => {
      tx.executeSql(query, queryData, (tx, results) => {
        // console.log(results);
        var tempData = [];
        for (var i = 0; i < results.rows.length; i++) {
          tempData.push(results.rows.item(i));
        }
        resolve(tempData);
      }, (error) => {
        // console.log(error);
        reject(error);
      });
    });
  });
}

// common function to fetch data from analytics database
export function getAnalyticsDynamic(query, queryData) {
  return new Promise((resolve, reject) => {
    analyticsDb.transaction((tx) => {
      tx.executeSql(query, queryData, (tx, results) => {
        var tempData = [];
        for (var i = 0; i < results.rows.length; i++) {
          tempData.push(results.rows.item(i));
        }
        resolve(tempData);
      }, (error) => {
        reject(error);
      });
    });
  });
}

// common function to execute update queries in offline database
export function updateDynamic(query, queryData) {
  return new Promise((resolve, reject) => {
    // console.log("sql provider update dynamic");
    db.transaction((tx) => {
      tx.executeSql(query, queryData, (tx, results) => {
        // console.log(results);
        resolve(results.rowsAffected);
      }, (error) => {
        // console.log(error);
        reject(error);
      });
    });
  });
}

// common function to execute mulitple update queries in offline database
export function updateMultipleDynamic(query, queryData) {
  return new Promise((resolve, reject) => {
    // console.log("sql provider update multiple dynamic");
    db.transaction((tx) => {
      for (var i = 0; i < query.length; i++) {
        tx.executeSql(query[i], queryData[i], (tx, results) => {
          // console.log(results);
        }, (error) => {
          // console.log(error);
        });
      }
    }, (error) => {
      // console.log(error);
      reject();
    }, () => {
      resolve();
    });
  });
}

// common function to delete records from offline database
export function deleteDynamic(query, queryData) {
  return new Promise((resolve, reject) => {
    db.transaction((tx) => {
      tx.executeSql(query, queryData, (tx, results) => {
        // console.log(results);
        resolve(results.rowsAffected);
      }, (error) => {
        // console.log(error);
        reject(error);
      });
    });
  });
}

// common function to delete records from analytics database
export function deleteAnalyticsDynamic(query, queryData) {
  return new Promise((resolve, reject) => {
    analyticsDb.transaction((tx) => {
      tx.executeSql(query, queryData, (tx, results) => {
        resolve(results.rowsAffected);
      }, (error) => {
        reject(error);
      });
    });
  });
}

// common function to execute multiple delete queries in offline database
export function deleteMultipleDynamic(query, queryData, isRetry) {
  return new Promise((resolve, reject) => {
    db.transaction((tx) => {
      for (var i = 0; i < query.length; i++) {
        tx.executeSql(query[i], queryData[i], (tx, results) => {
          // console.log(results);
        }, (error) => {
          // console.log(error);
        });
      }
    }, (error) => {
      // console.log(error);
      reject();
      if (!isRetry) {
        deleteMultipleDynamic(query, queryData, true);
      }
    }, () => {
      resolve();
    });
  });
}