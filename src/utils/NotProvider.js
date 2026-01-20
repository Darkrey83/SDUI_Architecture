import * as sqlProvider from './SqlProvider';
import * as apiProvider from './ApiProvider';
import * as varProvider from './VarProvider';
import { Observable } from 'rxjs'
import config from '../config/config';
import AsyncStorage from '@react-native-async-storage/async-storage';


//sql query to insert notification to notification list
export function insertNotificationSql(tempJson) {
  return new Promise((resolve) => {
    var sqlQuery = "INSERT OR REPLACE INTO notificationList (id, title, url, type, description, message, sharedFrom, sharedTo, isReadItLater, readStatus, createdAt, updatedAt) VALUES ";
    var sqlParams = "";
    var sqlData = [];
    for (var i = 0; i < tempJson.length; i++) {
      if (i == tempJson.length - 1) {
        sqlParams += "(?,?,?,?,?,?,?,?,?,?,?,?)";
      }
      else {
        sqlParams += "(?,?,?,?,?,?,?,?,?,?,?,?),";
      }
      sqlData.push(tempJson[i].id, tempJson[i]["notification"]["title"], tempJson[i]["notification"]["url"], tempJson[i]["notification"]["type"], tempJson[i]["notification"]["description"], tempJson[i]["notification"]["message"], tempJson[i]["notification"]["sharedFrom"]["email"], tempJson[i]["notification"]["sharedTo"].toString(), tempJson[i].isReadItLater, tempJson[i].readStatus, new Date(tempJson[i].createdAt).getTime(), new Date(tempJson[i].updatedAt).getTime());
    }

    if (sqlData.length != 0) {
      AsyncStorage.setItem("notificationInstituteId", varProvider.currentInstituteId);
      sqlProvider.insertDynamic(sqlQuery, sqlParams, sqlData).then((sqlData) => {
        resolve();
      });
    } else {
      resolve();
    }
  });
}

//sql query to update notification/announcement
export function updateNotificationSql(tempJson, flag) {
  var sqlQuery;
  var sqlData = [];
  if (flag == "readStatus") {
    sqlQuery = "UPDATE notificationList set readStatus=? where id=?";
    sqlData.push(tempJson.readStatus, tempJson.id);
  } else if (flag == "isReadItLater") {
    sqlQuery = "UPDATE notificationList set isReadItLater=? where id=?";
    sqlData.push(tempJson.isReadItLater, tempJson.id);
  }

  sqlProvider.updateDynamic(sqlQuery, sqlData).then((sqlData) => {

  });
}

//sql query to clear notification list
export function deleteNotificationList(isFirstLoad) {
  return new Promise((resolve, reject) => {
    if (!isFirstLoad) {
      resolve();
    }
    else {
      var sqlQuery = "DELETE FROM notificationList";
      var sqlData = [];
      sqlProvider.deleteDynamic(sqlQuery, sqlData).then((sqlData) => {
        resolve();
      });
    }
  });
}

//sql query to clear announcement list
export function deleteAnnouncementList(isFirstLoad) {
  return new Promise((resolve, reject) => {
    if (!isFirstLoad) {
      resolve();
    }
    else {
      var sqlQuery = "DELETE FROM announcementList";
      var sqlData = [];
      sqlProvider.deleteDynamic(sqlQuery, sqlData).then((sqlData) => {
        resolve();
      });
    }
  });
}

//sql query to get notification list
export function getNotificationSql(tempJson) {
  return new Promise((resolve, reject) => {
    var sqlQuery = "SELECT * FROM notificationList ORDER BY createdAt DESC LIMIT (?) OFFSET (?)";
    var sqlData = [];
    sqlData.push(tempJson.limit, tempJson.offset);
    sqlProvider.getDynamic(sqlQuery, sqlData).then((data) => {
      resolve(data);
    }).catch((error) => {
      reject(error);
    });
  });
}

export function getNotificationList(tempJson, isFirstLoad) {
  return new Observable((observer) => {

    AsyncStorage.getItem("notificationInstituteId").then((notificationInstituteId) => {
      if (notificationInstituteId == varProvider.currentInstituteId) {
        //if institute id is same as notification list's institute id then proceed
        getNotificationProcess(observer, tempJson, isFirstLoad);
      } else {
        //if institute id is different then notification list's institute id then 
        //first clear notification sqlite table and then proceed with fetching list
        deleteNotificationList().then(() => {
          getNotificationProcess(observer, tempJson, isFirstLoad);
        });
      }
    });
  });
}

function getNotificationProcess(observer, tempJson, isFirstLoad) {
  var graphtempJson = {
    "first": config.notificationPagingCount,
    "skip": 0
  };
  //sql query to get notification list
  getNotificationSql(tempJson).then((data) => {
    var resJson = {
      "data": data,
      "error": false
    };
    observer.next(resJson);
    if (tempJson.status) {
      getNotificationListGraph(tempJson, observer, isFirstLoad).then((data) => {
      });
    } else {
      getNotificationListGraph(graphtempJson, observer, isFirstLoad).then((data) => {
      });
    }

  }).catch((error) => {
    // observer.error();
    if (tempJson.status) {
      getNotificationListGraph(tempJson, observer, isFirstLoad).then((data) => {
      });
    } else {
      getNotificationListGraph(graphtempJson, observer, isFirstLoad).then((data) => {
      });
    }
  });
}

//graphql query to get notification list
export function getNotificationListGraph(tempJson, observer, isFirstLoad) {
  return new Promise((resolve, reject) => {
    var graphData = {};
    var topArgument, bottomArgument;
    if (tempJson.status) {
      graphData = {
        "first": tempJson.first,
        "skip": tempJson.skip,
        "readStatus": tempJson.readStatus,
        "isSent": tempJson.isSent
      }
      topArgument = `$first: Int, $skip: Int, $readStatus: Boolean, $isSent: Boolean`
      bottomArgument = `orderBy: createdAt_DESC, first: $first, skip: $skip, where: { readStatus: $readStatus, isSent: $isSent }`
    } else {
      graphData = {
        "first": tempJson.first,
        "skip": tempJson.skip,
      }
      topArgument = `$first: Int, $skip: Int`
      bottomArgument = `orderBy: createdAt_DESC, first: $first, skip: $skip`
    }

    var graphQuery = `query getNotifications(` + topArgument + `){
    getNotifications(`+ bottomArgument + `){
      success
      msg
      msgId
      data{
        id
        isReadItLater
        readStatus
        createdAt
        updatedAt
        notification{
          id
          title
          url
          type
          description
          message
          sharedFrom{
            email
          }
          sharedTo
          sharedToUser
        }
      }
    }
  }`;
    var graphHeader = {
    };

    apiProvider.executeQuery(graphQuery, graphHeader, graphData).then((result) => {
      if (result["data"]["getNotifications"]["success"]) {
        var resultData = result["data"]["getNotifications"]["data"];
        // delete all the records if loading for the first time to refetch the list and update the local records
        deleteNotificationList(isFirstLoad).then(() => {
          insertNotificationSql(resultData).then(() => {

            var pagJson = {
              "limit": config.notificationPagingCount,
              "offset": tempJson.skip
            };

            getNotificationSql(pagJson).then((resData) => {
              if (tempJson.skip == 0) {
                var resJson = {
                  "data": resData,
                  "error": false
                };
                observer.next(resJson);
              }
              else {
                resolve(resData);
              }
            });
          });
        });
      }
      else {
        reject();
        if (tempJson.skip == 0) {
          var resJson = {
            "data": [],
            "error": true
          };
          observer.next(resJson);
        }
      }
    }).catch((error) => {

      reject();
      if (tempJson.skip == 0) {
        var resJson = {
          "data": [],
          "error": true
        };
        observer.next(resJson);
      }
    });
  });
}


//sql query to insert announcement
export async function insertAnnouncementSql(tempJson) {
  return new Promise((resolve) => {
    var sqlQuery = "INSERT OR REPLACE INTO announcementList (id, title, url, type, description, sharedFrom, announcementData, readStatus, createdAt, updatedAt, isTest, expiry, senderIcon, annId, displayType, callToAction, announcementImage, sender) VALUES ";
    var sqlParams = "";
    var sqlData = [];
    for (var i = 0; i < tempJson.length; i++) {
      if (i == tempJson.length - 1) {
        sqlParams += "(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)";
      }
      else {
        sqlParams += "(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?),";
      }
      sqlData.push(tempJson[i].id, tempJson[i]["announcement"].title, tempJson[i]["announcement"].url, "ANNOUNCEMENT", tempJson[i]["announcement"].description, tempJson[i]["announcement"]["sharedFrom"]?.["instituteName"], tempJson[i]["announcement"].message, tempJson[i].readStatus, new Date(tempJson[i].announcementDate).getTime(), new Date(tempJson[i].updatedAt).getTime(), tempJson[i]["announcement"].isTest, new Date(tempJson[i]["announcement"].expiry).getTime(), tempJson[i]["announcement"].senderIcon, tempJson[i]["announcement"].id, tempJson[i]["announcement"].displayType, tempJson[i]["announcement"].callToAction, tempJson[i]["announcement"].announcementImage, tempJson[i]["announcement"].sender);
    }

    if (sqlData.length != 0) {
      sqlProvider.insertDynamic(sqlQuery, sqlParams, sqlData).then((sqlData) => {
        resolve();
      });
    } else {
      resolve();
    }
  }).catch((err) => {
    // console.log("sqlData err:--> ", err);
  });
}

//sql query to get announcement list
export function getAnnouncementSql(tempJson) {
  return new Promise((resolve, reject) => {
    var currentTimestamp = new Date().getTime();
    var sqlQuery = "SELECT * FROM announcementList where expiry > (?) ORDER BY createdAt DESC LIMIT (?) OFFSET (?)";
    var sqlData = [];
    sqlData.push(currentTimestamp, tempJson.limit, tempJson.offset);
    sqlProvider.getDynamic(sqlQuery, sqlData).then((data) => {
      resolve(data);
    }).catch((error) => {
      reject(error);
    });
  });
}

export function getBannerAndFlashAnnouncementSql(isHome) {
  return new Promise((resolve, reject) => {
    var currentTimestamp = new Date().getTime();
    if (isHome) {
      var sqlQuery = "SELECT * FROM announcementList where expiry > (?) AND readStatus = 0 AND (displayType='DISPLAY_BANNER' OR displayType = 'DISPLAY_DIALOG') ORDER BY createdAt DESC LIMIT 30 OFFSET 0";
    } else {
      var sqlQuery = "SELECT * FROM announcementList where expiry > (?) AND readStatus = 0 AND displayType = 'DISPLAY_DIALOG' ORDER BY createdAt DESC LIMIT 30 OFFSET 0";
    }
    var sqlData = [];
    sqlData.push(currentTimestamp);
    sqlProvider.getDynamic(sqlQuery, sqlData).then((data) => {
      resolve(data);
    }).catch((error) => {
      reject(error);
    });
  });
}
export function updateAnnouncementSql(tempJson) {
  return new Promise((resolve, reject) => {
    var sqlQuery;
    var sqlData = [];
    sqlQuery = "UPDATE announcementList set readStatus=? where id=?";
    sqlData.push(tempJson.readStatus, tempJson.id);
    sqlProvider.updateDynamic(sqlQuery, sqlData).then((sqlData) => {
      resolve(sqlData);
    });
  });
}

export function getAnnouncementList(tempJson, isFirstLoad) {
  return new Observable((observer) => {
    var graphtempJson = {
      "first": config.notificationPagingCount,
      "skip": 0
    };
    //sql query to get announcement list
    getAnnouncementSql(tempJson).then((data) => {
      var resJson = {
        "data": data,
        "error": false
      };
      if (observer)
        observer.next(resJson);
      if (tempJson.status) {
        getAnnouncementListGraph(tempJson, observer, isFirstLoad).then((data) => {

        });
      } else {
        getAnnouncementListGraph(graphtempJson, observer, isFirstLoad).then((data) => {

        });
      }

    }).catch((error) => {
      // observer.error();
      if (tempJson.status) {
        getAnnouncementListGraph(tempJson, observer, isFirstLoad).then((data) => {

        });
      } else {
        getAnnouncementListGraph(graphtempJson, observer, isFirstLoad).then((data) => {

        });
      }

    });
  });
}

//graphql query to get announcement list
export function getAnnouncementListGraph(tempJson, observer, isFirstLoad, fromHome) {
  return new Promise((resolve, reject) => {

    var graphData = {};
    var topArgument, bottomArgument;
    // graphData = {
    //   "first": tempJson.first,
    //   "skip": tempJson.skip
    // };
    if (tempJson.status) {
      graphData = {
        "first": tempJson.first,
        "skip": tempJson.skip,
        "readStatus": tempJson.readStatus,
        "isSent": tempJson.isSent
      }
      topArgument = `$first: Int, $skip: Int, $readStatus: Boolean`
      bottomArgument = `orderBy: createdAt_DESC, first: $first, skip: $skip, where: { readStatus: $readStatus }`
    } else {
      graphData = {
        "first": tempJson.first,
        "skip": tempJson.skip,
      }
      topArgument = `$first: Int, $skip: Int`
      // bottomArgument = `orderBy: createdAt_DESC, first: $first, skip: $skip`
      if (fromHome) {
        bottomArgument = "orderBy: announcementDate_DESC, where:{readStatus:false, announcement: {OR:[{displayType:DISPLAY_DIALOG},{displayType:DISPLAY_BANNER}]}}, first: $first, skip: $skip"
      } else {
        bottomArgument = "orderBy: announcementDate_DESC, first: $first, skip: $skip"
      }
    }

    var graphQuery = `query getAnnouncementsV2(` + topArgument + `){
      getAnnouncementsV2(`+ bottomArgument + `){   
      success
      msg
      msgId
      data{
        id
        announcement{
          id
          title
          url
          description
          message
          isTest
          expiry
          displayType
          callToAction
          announcementImage
          senderIcon
          sender
          sharedFrom{
            id
            instituteName
          }
         }
        announcementDate
        updatedAt
        readStatus
      }
    }
  }`;
    var graphHeader = {
    };

    apiProvider.executeQuery(graphQuery, graphHeader, graphData).then((result) => {

      if (result["data"]["getAnnouncementsV2"]["success"]) {
        var resultData = result["data"]["getAnnouncementsV2"]["data"];
        // delete all the records if loading for the first time to refetch the list and update the local records
        if (fromHome) {
          deleteAnnouncementList(isFirstLoad).then(() => {
            insertAnnouncementSql(resultData).then(() => {
              getBannerAndFlashAnnouncementSql(fromHome).then((resData) => {
                resolve(resData)
              })
            });
          });
        } else {
          deleteAnnouncementList(isFirstLoad).then(() => {
            insertAnnouncementSql(resultData).then(() => {
              var pagJson = {
                "limit": config.notificationPagingCount,
                "offset": tempJson.skip
              };
              getAnnouncementSql(pagJson).then((resData) => {
                if (tempJson.skip == 0) {
                  var resJson = {
                    "data": resData,
                    "error": false
                  };
                  if (observer)
                    observer.next(resJson);
                } else {
                  resolve(resData);
                }
              }).catch((error) => {
              });
            });
          });
        }
      }
      else {
        reject();
        if (tempJson.skip == 0) {
          var resJson = {
            "data": [],
            "error": true
          };
          if (observer)
            observer.next(resJson);
        }
      }
    }).catch((error) => {
      reject();
      if (tempJson.skip == 0) {
        var resJson = {
          "data": [],
          "error": true
        };
        if (observer)
          observer.next(resJson);
      }
    });
  });
}

export function updateReadStatus(tempJson) {
  return new Observable((observer) => {


    //sql query to update read status of notification
    updateNotificationSql(tempJson, "readStatus");

    //graphql query to update read status of notification
    updateReadStatusGraph(tempJson, true).then((data) => {
      observer.next(tempJson);
      observer.complete();
    }).catch((error) => {
      // observer.error();
    });

  });
}

//graphql query to update read status of notification
export function updateReadStatusGraph(tempJson, flag) {
  return new Promise((resolve, reject) => {
    var graphQuery = `mutation updateNotificationStatus($id: ID!, $readStatus: Boolean){
      updateNotificationStatus(notificationId: $id, readStatus: $readStatus){
      success
      msg
      msgId
    }
  }`;
    var graphHeader = {
    };
    var graphData = {
      "id": tempJson.id,
      "readStatus": tempJson.readStatus
    };
    var otherData = {
      "id": apiProvider.generateUUID(),
      "tableName": "notificationList",
      "actionType": "updateNotificationReadStatus",
      "isSynced": false,
      "data": tempJson,
      "timestamp": new Date().getTime()
    };

    apiProvider.executeMutation(graphQuery, graphHeader, graphData, otherData, flag).then((result) => {
      if (result["data"]["updateNotificationStatus"]["success"]) {
        resolve();
        updateNotificationSql(tempJson, "readStatus");
      }
      else {
        reject();
      }
    }).catch((error) => {
      reject();
    });
  });
}

export function updateReadItLater(tempJson) {
  return new Observable((observer) => {


    //sql query to update isReadItLater of notification
    updateNotificationSql(tempJson, "isReadItLater");

    //graphql query to update isReadItLater of notification
    updateReadItLaterGraph(tempJson, true).then((data) => {
      observer.next(tempJson);
      observer.complete();
    }).catch((error) => {
      // observer.error();
    });

  });
}

//graphql query to update isReadItLater of notification
export function updateReadItLaterGraph(tempJson, flag) {
  return new Promise((resolve, reject) => {
    var graphQuery = `mutation updateNotificationStatus($id: ID!, $isReadItLater: Boolean){
      updateNotificationStatus(notificationId: $id, isReadItLater: $isReadItLater){
      success
      msg
      msgId
    }
  }`;
    var graphHeader = {
    };
    var graphData = {
      "id": tempJson.id,
      "isReadItLater": tempJson.isReadItLater,
    };
    var otherData = {
      "id": apiProvider.generateUUID(),
      "tableName": "notificationList",
      "actionType": "updateReadItLater",
      "isSynced": false,
      "data": tempJson,
      "timestamp": new Date().getTime()
    };

    apiProvider.executeMutation(graphQuery, graphHeader, graphData, otherData, flag).then((result) => {
      if (result["data"]["updateNotificationStatus"]["success"]) {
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

//graphql query to update read status of announcement
export function updateAnnouncementGraph(tempJson, flag) {
  return new Promise((resolve, reject) => {
    var graphQuery = `mutation updateUserAnnouncementStatus($userAnnouncementIds: [ID!], $readStatus: Boolean){
      updateUserAnnouncementStatus(userAnnouncementIds: $userAnnouncementIds, readStatus: $readStatus){
      success
      msg
      msgId
    }
  }`;
    var graphHeader = {
    };
    var graphData = {
      "userAnnouncementIds": [tempJson.id],
      "readStatus": tempJson.readStatus,
    };
    var otherData = {
      "id": apiProvider.generateUUID(),
      "tableName": "announcementList",
      "actionType": "updateAnnouncementReadStatus",
      "isSynced": false,
      "data": tempJson,
      "timestamp": new Date().getTime()
    };

    apiProvider.executeMutation(graphQuery, graphHeader, graphData, otherData, flag).then((result) => {
      if (result["data"]["updateUserAnnouncementStatus"]["success"]) {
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

//graphql query to get announcement data
export function getAnnouncementData(tempJson) {
  return new Promise((resolve, reject) => {

    var graphData = {};
    graphData = {
      "id": tempJson.id
    };

    var graphQuery = `query getAnnouncementsV2($id: ID){
      getAnnouncementsV2(where: { id: $id }, orderBy: announcementDate_DESC){
      success
      msg
      msgId
      data{
        id
        announcement{
          id
          title
          url
          description
          message
          isTest
          expiry
          senderIcon
          sender
          displayType
          callToAction
          announcementImage
          sharedFrom{
            id
            instituteName
          }
         }
        announcementDate
        updatedAt
        readStatus
      }
    }
  }`;
    var graphHeader = {
    };

    apiProvider.executeQuery(graphQuery, graphHeader, graphData).then((result) => {
      if (result["data"]["getAnnouncementsV2"]["success"]) {
        var resultData = result["data"]["getAnnouncementsV2"]["data"];
        resolve(resultData);

        insertAnnouncementSql(resultData).then(() => {
        });
      }
      else {
        let error = { success: false, msg: result["data"]["getAnnouncementsV2"]["msg"] }
        reject(error);
      }
    }).catch((error) => {
      reject(error);
    });
  });
}

//graphql query to get notification badge
export function getNotificationBadge() {
  return new Promise((resolve, reject) => {
    var graphQuery = `query{
      getNotificationsBadge{
        success
        msg
        msgId
        data
        info{
          notification
          announcement
        }
      }
    }`;
    var graphHeader = {
    };
    var graphData = {
    };

    apiProvider.executeQuery(graphQuery, graphHeader, graphData).then((result) => {
      if (result["data"]["getNotificationsBadge"]["success"]) {
        var sharedCount = result["data"]["getNotificationsBadge"]["info"]["notification"]
        var annoucementCount = result["data"]["getNotificationsBadge"]["info"]["announcement"]
        var bJson = { shared: sharedCount, announcement: annoucementCount };
        var resultData = result["data"]["getNotificationsBadge"]["info"];
        resolve(resultData);
        setBadgeCount(bJson);
      }
      else {
        reject();
      }
    }).catch((error) => {
      reject();
    });
  });
}

export function setBadgeCount(badgeNumberJson) {
  varProvider.badgeCount = badgeNumberJson;
  if (varProvider.badge && varProvider.badge.navigation && varProvider.badge.navigation.setParams) {
    let annCount = varProvider.currentUserStatus == "APPROVED" ? badgeNumberJson["announcement"] : 0;
    varProvider.badge.navigation.setParams({
      sharedCount: badgeNumberJson["shared"],
      announcementCount: annCount
    });
  }
  AsyncStorage.setItem("badgeCountJson", JSON.stringify(badgeNumberJson));
}

export function getHostname(url) {
  var match = url.match(/^(https?\:)\/\/(([^:\/?#]*)(?:\:([0-9]+))?)([\/]{0,1}[^?#]*)(\?[^#]*|)(#.*|)$/);
  if (match)
    return match[3];
  else
    return url;
}