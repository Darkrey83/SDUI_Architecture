import * as apiProvider from './ApiProvider';

// to search for shared notification list
export function getSearchNotification(tempJson) {
  return new Promise((resolve, reject) => {

    var topArgument = "", bottomArgument = "", graphData = {};
    if (tempJson.status){
      graphData = {
        "searchText": tempJson.searchText ? tempJson.searchText.trim() : tempJson.searchText,
        "first": tempJson.first,
        "skip": tempJson.skip,
        "readStatus": tempJson.readStatus,
        "isSent": tempJson.isSent
      };
      topArgument = `$searchText: String, $first: Int, $skip: Int,$readStatus: Boolean, $isSent: Boolean`;
      bottomArgument = `where: { notification: { title_contains: $searchText},readStatus: $readStatus, isSent: $isSent}, orderBy: createdAt_DESC, first: $first, skip: $skip`;
    }else{
      topArgument = `$searchText: String, $first: Int, $skip: Int`;
      bottomArgument = `where: { notification: { title_contains: $searchText}}, orderBy: createdAt_DESC, first: $first, skip: $skip`;
      graphData = {
        "searchText": tempJson.searchText ? tempJson.searchText.trim() : tempJson.searchText,
        "first": tempJson.first,
        "skip": tempJson.skip
      };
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
        resolve(resultData);
      }
      else {
        let error = { success: false, msg:result["data"]["getNotifications"]["msg"]}
        reject(error);
      }
    }).catch((error) => {
      reject(error);
    });
  });
}

// to search for announcement list
export function getSearchAnnouncement(tempJson) {
  return new Promise((resolve, reject) => {
    var topArgument = "", bottomArgument = "", graphData = {};
    if (tempJson.status) {
       graphData = {
        "searchText": tempJson.searchText ? tempJson.searchText.trim() : tempJson.searchText,
        "first": tempJson.first,
        "skip": tempJson.skip,
        "readStatus": tempJson.readStatus,
      };
      topArgument = `$searchText: String, $first: Int, $skip: Int,$readStatus: Boolean`;
      bottomArgument = `where: { announcement: {title_contains: $searchText},readStatus: $readStatus}, orderBy: announcementDate_DESC, first: $first, skip: $skip`;
    }else{
      topArgument = `$searchText: String, $first: Int, $skip: Int`;
      bottomArgument = `where: { announcement: {title_contains: $searchText}}, orderBy: announcementDate_DESC, first: $first, skip: $skip`;
      graphData = {
        "searchText": tempJson.searchText ? tempJson.searchText.trim() : tempJson.searchText,
        "first": tempJson.first,
        "skip": tempJson.skip
      };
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
        resolve(resultData);
      }
      else {
        let error = { success: false, msg:result["data"]["getAnnouncementsV2"]["msg"]}
        reject(error);
      }
    }).catch((error) => {
      reject(error);
    });
  });
}