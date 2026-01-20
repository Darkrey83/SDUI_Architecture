import { Platform } from 'react-native';
import config from '../config/config';
import * as sqlProvider from './SqlProvider';
import * as apiProvider from './ApiProvider';
import * as storageProvider from './StorageProvider';
import * as varProvider from './VarProvider';
import * as colProvider from './ColProvider';
import * as analyticsProvider from './AnalyticsProvider';
import { Observable } from 'rxjs'
import imageJson from '../config/imageJson';
import NativeReachabilityModule from '../components/NativeReachabilityModule';
import VPNModule from '../components/VPNModule';
import staticConfig from '../config/staticConfig';
import Base64 from './Base64';
import { translate } from '../locales/i18n';
import AsyncStorage from '@react-native-async-storage/async-storage';
//sql query to get content list
export function getContentSql(tempJson) {
  return new Promise((resolve, reject) => {
    if (tempJson.type == staticConfig.favorite) {
      var sqlQuery = "SELECT * FROM contentList where isFavorite=? and menuItemId=? and (type<>'LINK' and type<>'FILE') LIMIT (?) OFFSET (?)";
      var sqlData = [];
      sqlData.push(1, "fav_item", tempJson.first, tempJson.skip);
    }
    else if (tempJson.type == staticConfig.favoriteLinksFiles) {
      var sqlQuery = "SELECT * FROM contentList where isFavorite=? and menuItemId=? and (type=='LINK' OR type=='FILE') LIMIT (?) OFFSET (?)";
      var sqlData = [];
      sqlData.push(1, "fav_item_02", tempJson.first, tempJson.skip);
    }
    else {
      var sqlQuery
      var sqlData = [];
      if (tempJson.type == staticConfig.filtered) {
        sqlQuery = "SELECT * FROM contentList where menuItemId =? LIMIT (?) OFFSET (?)";
        sqlData.push(tempJson.menuItemId, tempJson.first, tempJson.skip);
      }
      else if (tempJson.type == staticConfig.customLink || tempJson.type == staticConfig.customInstituteContent) {
        sqlQuery = "SELECT * FROM contentList where menuItemId =? LIMIT (?) OFFSET (?)";
        sqlData.push(tempJson.menuItemId, tempJson.first, tempJson.skip);
      }
      else {
        sqlQuery = "SELECT * FROM contentList where menuItemId =? and type =? LIMIT (?) OFFSET (?)";
        sqlData.push(tempJson.menuItemId, tempJson.type, tempJson.first, tempJson.skip);

      }

    }

    sqlProvider.getDynamic(sqlQuery, sqlData).then((data) => {
      resolve(data);
    }).catch((error) => {
      reject(error);
    });
  });
}

// to get biblio list from sql table
export function getBiblioSql() {
  return new Promise((resolve, reject) => {
    var sqlQuery = "SELECT * FROM biblioList ORDER BY orderIndex ASC";
    var sqlData = [];
    sqlProvider.getDynamic(sqlQuery, sqlData).then((data) => {
      resolve(data);
    }).catch((error) => {
      reject(error);
    });
  });
}

// to get menu item from sql table
export function getMenuItemSql() {
  return new Promise((resolve, reject) => {
    var sqlQuery = "SELECT * FROM menuItemList";
    var sqlData = [];
    sqlProvider.getDynamic(sqlQuery, sqlData).then((data) => {
      resolve(data);
    }).catch((error) => {
      reject(error);
    });
  });
}

/* tempJson is json that can have following keys:
      type: type of content
      shouldDelete: old entries should be deleted or not
      first: pagination count
      skip: to fetch data after spefic index number or position
      isFilter: whether filter is active or not
      appliedFilter: array of applied filters (for further info about appliedFilter refer to "callbackFun" function in "Content.js")
*/
//graphql query to get content list
export function getContentListGraph(tempJson) {
  return new Promise((resolve, reject) => {
    var topArgument = "", bottomArgument = "", tempBottomArgument = "", graphData = {}, appliedFilter;
    appliedFilter = tempJson.appliedFilter;
    if (tempJson.isFilter) {
      var firstArgument = "";
      for (var i = 0; i < appliedFilter.length; i++) {
        graphData[appliedFilter[i].dataKey] = appliedFilter[i].dataValue;
        topArgument += appliedFilter[i].topKey + ",";
        firstArgument += 'OR: [{libTitle_contains: $searchText},{libUrl_contains: $searchText},{content: {publisher: {name_contains: $searchText}}}],'
      }

      if (tempJson.type == "FILTERED") {
        tempBottomArgument += firstArgument + "}";
        topArgument += "$menuItemId: ID!, $first: Int, $skip: Int, $orderBy: InstituteContentOrderByInput, $publisherName:[String], $subjectName:[String], $type: [DataTypeForFacets]";
      }
      else {
        tempBottomArgument += firstArgument + "}";
        topArgument += "$menuItemId: ID!, $first: Int, $skip: Int, $orderBy: InstituteContentOrderByInput, $publisherName:[String], $subjectName:[String], $type: [DataTypeForFacets]";
      }
      bottomArgument += "where: {" + tempBottomArgument + ", menuItemId: $menuItemId, first: $first, skip: $skip, orderBy: $orderBy, publisherName: $publisherName, subjectName: $subjectName, type: $type";
      graphData["first"] = tempJson.first;
      graphData["skip"] = tempJson.skip;
      graphData["menuItemId"] = tempJson.menuItemId;
      // graphData["type"] = tempJson.type;
      graphData["orderBy"] = tempJson.orderBy;
      graphData["publisherName"] = tempJson.publisherNames;
      graphData["subjectName"] = tempJson.subjectNames;
      graphData["type"] = tempJson.typeArr;
    }
    else {
      graphData = {
        "menuItemId": tempJson.menuItemId,
        "first": tempJson.first,
        "skip": tempJson.skip,
        "orderBy": tempJson.orderBy,
        "publisherName": tempJson.publisherNames,
        "subjectName": tempJson.subjectNames,
        "type": tempJson.typeArr,
        "where": tempJson.where ? tempJson.where : {}
      };

      topArgument = `$where: InstituteContentWhereInput, $menuItemId: ID!, $first: Int, $skip: Int, $orderBy: InstituteContentOrderByInput, $publisherName:[String], $subjectName:[String], $type: [DataTypeForFacets]`;
      bottomArgument = `where: $where, menuItemId: $menuItemId, first: $first, skip: $skip, orderBy: $orderBy, publisherName: $publisherName, subjectName: $subjectName, type: $type`;

    }
    var graphQuery = `query getEResourcesContentofMenuItemForUser(` + topArgument + `){
      getEResourcesContentofMenuItemForUser(`+ bottomArgument + `){
        success
        msg
        msgId
        data{
          id
          libTitle
          libDescription
          libUrl
          expiry
          status
          isFavorite
          isLottieEnabled
          isReprintDeskEnabled
          pubAPICreds{
            id
            type{
              id
            }
          }
          libCoverImage
          content{
            id
            type
            publisher{
              id
              name
            }
            parent{
              notifierSource
            }
            issn
            eissn
            isbn
            eisbn
            updatedAt
            s3ImageVersion
          }
          instituteTag {
          isScoped
          name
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
    }`;
    var graphHeader = {
    };
    // console.log('graphQuery:-->',graphQuery);
    // console.log('graphData:-->',graphData);
    apiProvider.executeQuery(graphQuery, graphHeader, graphData).then((result) => {
      if (tempJson.isFromDeeplink) {
        var resultData = result["data"]['getEResourcesContentofMenuItemForUser']["data"];
        resolve(resultData);
      } else {
        getInstituteContentSuccess("getEResourcesContentofMenuItemForUser", tempJson, result).then((successData) => {
          // console.log('successData:-->',successData?.length);
          resolve(successData);
        }).catch((errData) => {
          // console.log('errData:-->',errData);
          reject(errData);
        });
      }
    }).catch((error) => {
      // console.log('error:-->',error);
      reject(error);
    });
  });
}


//graphql query to get Universal data list
export function getUniversalSearchContentListGraph(tempJson) {
  return new Promise((resolve, reject) => {
    var topArgument = "", bottomArgument = "", graphData = {};
    graphData = {
      "type": tempJson.type,
      "first": tempJson.first,
      "skip": tempJson.skip,
      "keyword": tempJson.searchText,
      "type": tempJson.type,
      "orderBy": tempJson.orderBy,
      "sortOrder": tempJson.sortOrder,
      "subjectName": tempJson.subjectName,
      "publisherName": tempJson.publisherName,

    };

    topArgument += "$keyword: String, $type: [DataTypeForFacets], $subjectName: [String], $publisherName: [String], $orderBy: UniversalSearchOrderBy!, $sortOrder: SortOrder!, $first: Int, $skip: Int";
    bottomArgument += "keyword: $keyword, type: $type, subjectName: $subjectName, publisherName: $publisherName,orderBy: $orderBy,sortOrder: $sortOrder, first: $first, skip: $skip";

    var graphQuery = `query getUniversalSearchData(` + topArgument + `){
      getUniversalSearchData(`+ bottomArgument + `){
        success
        msg
        msgId
        data {
          id
          title
          url
          description
          imageUrl
          content {
              id
              type
              status
              isInBeta
              publisher {
                  id
                  name
              }
              issn
              eissn
              isbn
              eisbn
              parent {
                  id
                  createdAt
                  updatedAt
                  notifierSource
              }
              notifierSource
              createdAt
              updatedAt
              s3ImageVersion
          }
          pubAPICreds {
              id
              type {
                  id
              }
          }
          expiry
          type
          status
          isFavorite
          isLottieEnabled
          isHidden
          createdAt
          updatedAt
          isReprintDeskEnabled
          instituteTag {
          isScoped
          name
          }
          multiUrls {
              id
              instituteContent {
                  id
              }
              resourceGroup {
                  id
                  name
              }
              url
          }
      }
      }
    }`;
    var graphHeader = {
    };
    // console.log("graphQuery:---> ", graphQuery);
    // console.log("graphdata:---> ", graphData);
    apiProvider.executeQuery(graphQuery, graphHeader, graphData).then((result) => {
      getInstituteContentSuccess("getUniversalSearchData", tempJson, result).then((successData) => {
        // console.log("successData:---> ", successData);
        resolve(successData);
      }).catch((errData) => {
        // console.log("errData:---> ", errData);
        reject(errData);
      });
    }).catch((error) => {
      // console.log("error:---> ", error);
      reject(error);
    });
  });

}


//graphql query to get content list
export function getSearchContentListGraph(tempJson) {
  return new Promise((resolve, reject) => {
    var topArgument = "", bottomArgument = "", graphData = {};
    graphData = {
      "type": tempJson.type,
      "first": tempJson.first,
      "skip": tempJson.skip,
      "searchText": tempJson.searchText,
    };
    if (tempJson.type == "eResources") {
      topArgument += "$searchText: String,$first: Int, $skip: Int";
      bottomArgument += "where: { OR: [{libTitle_contains: $searchText},{libUrl_contains: $searchText},{content: {publisher: {name_contains: $searchText}}}]}, first: $first, skip: $skip";
    }
    else {
      topArgument += "$searchText: String,$first: Int, $skip: Int, $type: ContentType";
      bottomArgument += "where: { OR: [{libTitle_contains: $searchText},{libUrl_contains: $searchText},{content: {publisher: {name_contains: $searchText}}}], content: { type:$type }}, first: $first, skip: $skip";
    }

    var graphQuery = `query getInstituteContent(` + topArgument + `){
      getInstituteContent(`+ bottomArgument + `){
        success
        msg
        msgId
        data{
          id
          libTitle
          libDescription
          libUrl
          expiry
          status
          isFavorite
          isLottieEnabled
          pubAPICreds{
            id
            type{
              id
            }
          }
          libCoverImage
          content{
            id
            type
            publisher{
              id
              name
            }
            parent{
              notifierSource
            }
            issn
            eissn
            isbn
            eisbn
            updatedAt
            s3ImageVersion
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
    }`;
    var graphHeader = {
    };
    apiProvider.executeQuery(graphQuery, graphHeader, graphData).then((result) => {
      getInstituteContentSuccess("getInstituteContent", tempJson, result).then((successData) => {
        resolve(successData);
      }).catch((errData) => {
        reject(errData);
      });
    }).catch((error) => {
      reject(error);
    });
  });

}

//graphql query to get content list
export function getCustomLinkListGraph(tempJson) {
  return new Promise((resolve, reject) => {
    var graphData = {};
    graphData = {
      "keyword": tempJson.searchText,
      "first": tempJson.first,
      "skip": tempJson.skip
    };

    var graphQuery = `query getAllContentItemsforUser($keyword: String, $first: Int!, $skip: Int!){
      getAllContentItemsforUser(keyword:$keyword, first: $first, skip: $skip, orderBy:title_ASC){
        msgId
        success
        data{
          id
          url
          type
          title
          description
          isFavorite
        }
      }
    }`;
    var graphHeader = {
    };
    apiProvider.executeQuery(graphQuery, graphHeader, graphData).then((result) => {
      getInstituteContentSuccess("getAllContentItemsforUser", tempJson, result).then((successData) => {
        resolve(successData);
      }).catch((errData) => {
        reject(errData);
      });
    }).catch((error) => {
      reject(error);
    });
  });
}

//get facets of eresources
export function getFacetsForContent(tempJson) {
  return new Promise((resolve, reject) => {
    var graphData = {};
    // appliedFilter = tempJson.appliedFilter;
    graphData = {
      "first": tempJson.first,
      "skip": tempJson.skip,
      "facetsType": tempJson.facetsType,
      "keyword": tempJson.keyword ? tempJson.keyword : "",
      "subjectName": tempJson.subjectName,
      "publisherName": tempJson.publisherName,
      "type": tempJson.type,
    };
    if (tempJson.isFrom != staticConfig.Universal) {
      graphData["menuItemId"] = tempJson.menuItemId
    }

    var graphQuery = `query getFacetsForContent($menuItemId: ID, $keyword: String, $facetsType: [FacetsType!], $type: [DataTypeForFacets], $subjectName: [String], $publisherName: [String], $first: Int, $skip: Int) {
      getFacetsForContent(
       menuItemId : $menuItemId,
       keyword: $keyword,
       type: $type,
       facetsType: $facetsType,
       subjectName: $subjectName,
       publisherName: $publisherName
       first: $first,
        skip: $skip
      ) {
        facets {
            subject {
                subjectName
                count
            }
            publisher {
                publisherName
                count
            }
            type {
                type
                count
            }
        }
        selectedFacets {
          publisher {
            count
            publisherName
          }
          subject {
            subjectName
            count
          }
          type {
            type
            count
          }
        }
        success
        msgId
        msg
      }
    }`;
    var graphHeader = {
    };
    // console.log('graphData:--->', graphData);
    // console.log('graphQuery:--->', graphQuery);
    apiProvider.executeQuery(graphQuery, graphHeader, graphData).then((result) => {
      var resultData = result["data"]["getFacetsForContent"];
      // console.log('successData:--->',resultData);
      resolve(resultData);
    }).catch((error) => {
      // console.log('error:--->',error);
      reject(error);
    });
  });
}

//graphql query to get custom content list
export function getContentItemsofMenuItemforUser(tempJson) {
  return new Promise((resolve, reject) => {
    var topArgument = "", bottomArgument = "", graphData = {}, appliedFilter;
    appliedFilter = tempJson.appliedFilter;
    graphData = {
      "menuItemId": tempJson.menuItemId,
      "first": tempJson.first,
      "skip": tempJson.skip,
      "publisherName": tempJson.publisherNames,
      "subjectName": tempJson.subjectNames,
      "type": tempJson.typeArr,
      "orderBy": tempJson.orderBy,
      "itemId": tempJson.itemId ? tempJson.itemId : ""
    };
    if (tempJson.isFilter) {
      topArgument += "$keyword: String, $menuItemId: ID!, $first: Int!, $skip: Int!, $orderBy: CustomContentOrderByInput!, $publisherName:[String], $subjectName:[String], $type: [DataTypeForFacets]";
      bottomArgument += "keyword: $keyword, menuItemId: $menuItemId, first: $first, skip: $skip, orderBy: $orderBy, publisherName: $publisherName, subjectName: $subjectName, type: $type";
      graphData["keyword"] = appliedFilter[0].dataValue;
    }

    else {
      topArgument = `$menuItemId: ID!, $first: Int!, $skip: Int!, $orderBy: CustomContentOrderByInput!, $publisherName:[String], $subjectName:[String], $type: [DataTypeForFacets], $itemId: ID!`;
      bottomArgument = `menuItemId: $menuItemId, first: $first, skip: $skip , orderBy: $orderBy, publisherName: $publisherName, subjectName: $subjectName, type: $type, itemId: $itemId`;
    }
    var graphQuery = `query getContentItemsofMenuItemforUser(` + topArgument + `){
      getContentItemsofMenuItemforUser(`+ bottomArgument + `){
        success
        msg
        msgId
        data{
            id
            type
            title
            url
            createdAt
            updatedAt
            imageUrl
            description
            isFavorite
            instituteTag {
              isScoped
              name
            }
            instituteContent{
              id
              libTitle
              libDescription
              libUrl
              isFavorite
              isLottieEnabled
              pubAPICreds{
                id
                type{
                  id
                }
              }
              libCoverImage
              content{
                id
                type
                publisher{
                  id
                  name
                }
                parent {
                  notifierSource
                }
                issn
                eissn
                isbn
                eisbn
                updatedAt
                s3ImageVersion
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
      }
    }`;
    var graphHeader = {
    };
    // console.log('graphData:--->',graphData);
    // console.log('graphQuery:--->', graphQuery);
    apiProvider.executeQuery(graphQuery, graphHeader, graphData).then((result) => {
      getInstituteContentSuccess("getContentItemsofMenuItemforUser", tempJson, result).then((successData) => {
        // console.log('successData:--->', successData?.length);
        resolve(successData);
      }).catch((errData) => {
        // console.log('errData:--->', errData);
        reject(errData);
      });
    }).catch((error) => {
      // console.log('error:--->', error);
      reject(error);
    });
  });
}

export function getAPIContentOfMenuItem(tempJson) {
  return new Promise((resolve, reject) => {
    var topArgument = "", bottomArgument = "", graphData = {}, appliedFilter;
    appliedFilter = tempJson.appliedFilter;
    if (tempJson.isPageAvaibale) {
      if (tempJson.isLimit) {
        graphData = {
          "menuItemId": tempJson.menuItemId,
          "instituteId": varProvider.currentInstituteId,
          "page": tempJson.page,
          "first": tempJson.first,
        };
      } else {
        graphData = {
          "menuItemId": tempJson.menuItemId,
          "instituteId": varProvider.currentInstituteId,
          "page": tempJson.page
        };
      }
    } else {
      graphData = {
        "menuItemId": tempJson.menuItemId,
        "instituteId": varProvider.currentInstituteId,
        "first": tempJson.first,
        "skip": tempJson.skip
      };
    }
    if (tempJson.isKeyword) {
      let searchText = appliedFilter[0]?.dataValue;
      graphData = Object.assign({ "keyword": searchText, }, graphData)
    }
    {
      topArgument = `first: $first,keyword: $keyword,instituteId:$instituteId ,menuItemId: $menuItemId,page: $page, skip: $skip`;
    }
    var graphQuery = `query getAPIContentOfMenuItem($first: Int, $instituteId: ID!, $keyword: String, $menuItemId: ID!, $page: Int, $skip: Int){
      getAPIContentOfMenuItem(`+ topArgument + `) {
      success
      msgId
      msg
      data {
        journal_name
        publisher
        title
        url
        }
      }
    }`;
    var graphHeader = {
    };
    apiProvider.executeQuery(graphQuery, graphHeader, graphData).then((result) => {
      var resultData = result["data"]["getAPIContentOfMenuItem"]["data"];
      // console.log(tempJson.page)
      // if (tempJson.page==4){
      //   resultData=[]
      // }
      convertContentToSqlFormat(resultData, tempJson).then((sqlFormatData) => {
        resolve(sqlFormatData);
      });
    }).catch((error) => {
      reject(error);
    });
  })
}


function getInstituteContentSuccess(opName, tempJson, result) {
  return new Promise((resolve, reject) => {

    if (result["data"][opName]["success"]) {
      var resultData = result["data"][opName]["data"];
      if (tempJson.isFilter) {
        //if filter is applied then convert the graph response to sql format response
        //so that content screen code remains unchanged
        convertContentToSqlFormat(resultData, tempJson).then((sqlFormatData) => {
          resolve(sqlFormatData);
        });
      } else {
        shouldDeleteContentSql(tempJson, resultData).then((needToDelete) => {
          if (needToDelete) {
            deleteContentSql(tempJson).then(() => {
              insertContentWrapper(resultData, tempJson).then((numOfRows) => {
                getContentSql(tempJson).then((resData) => {
                  resolve(resData);
                });
              });
            });
          } else {
            if (tempJson.skip > 0) {
              insertContentWrapper(resultData, tempJson).then((numOfRows) => {
                getContentSql(tempJson).then((resData) => {
                  resolve(resData);
                });
              });
            } else {
              getContentSql(tempJson).then((resData) => {
                resolve(resData);
              });
            }
          }
        });
      }
    }
    else {
      var msgId = result["data"][opName]["msgId"];
      reject(msgId);
    }
  });
}

function shouldDeleteContentSql(tempJson, resultData) {
  return new Promise((resolve) => {
    if (tempJson.shouldDelete == "check") {
      getContentSql(tempJson).then((resData) => {
        var oldIds = getIDSFromArray(resData);
        var newIds = getIDSFromArray(resultData);

        if (oldIds.toString() == newIds.toString()) {
          resolve(false);
        } else {
          resolve(true);
        }

      });
    } else if (tempJson.shouldDelete == "true") {
      resolve(true);
    } else {
      resolve(false);
    }
  });
}

function getIDSFromArray(listArr) {
  var resArr = [];
  for (var i = 0; i < listArr.length; i++) {
    resArr.push(listArr[i].id);
  }
  return resArr;
}

function convertContentToSqlFormat(data, tempJson) {
  return new Promise((resolve) => {
    var responseArr = getSqlFormatData(data, tempJson);
    resolve(responseArr);
  });
}

// to create a json that it is simliar to what we will get from sqlite table
function getSqlFormatData(data, tempJson) {
  var resData = [];
  var pubApiUrl = config.pubApiUrl;
  for (var i = 0; i < data?.length; i++) {
    // Adding constion for LINK and FILE type content
    if (data[i].type == staticConfig.link || data[i].type == staticConfig.file) {
      if (data[i]["updatedAt"]) {
        contentUpdatedAt = new Date(data[i]["updatedAt"]).getTime()
      }
      resData.push({
        "id": data[i]["id"],
        "title": data[i]["title"],
        "type": data[i]["type"],
        "url": data[i].url,
        "libDescription": data[i]["description"],
        "contentId": data[i]["id"],
        "isFavorite": data[i]["isFavorite"],
        "contentUpdatedAt": contentUpdatedAt,
        "libCoverImage": data[i]["imageUrl"],
        "s3ImageVersion": data[i]["s3ImageVersion"],
        "instituteTag": JSON.stringify(data[i]["instituteTag"])
      });
    } else if (tempJson.type == staticConfig.API) {
      resData.push({
        "id": apiProvider.generateUUID(),
        "title": data[i]["title"],
        "type": staticConfig.API,
        "url": data[i].url,
        "publisherName": data[i]["publisher"],
        "instituteTag": null
      });
    }
    else {
      var tempdata = data[i].type == staticConfig.instituteContent ? data[i]["instituteContent"] : data[i]
      if (tempdata["pubAPICreds"]) {
        pubApiUrl = generatePubApiUrl(tempdata.id, tempdata["pubAPICreds"]["type"]["id"]);
      } else {
        pubApiUrl = tempJson.isFrom == staticConfig.Universal ? tempdata["url"] : tempdata["libUrl"];
      }
      var contentUpdatedAt = null;
      if (tempdata?.["content"]?.["updatedAt"]) {
        contentUpdatedAt = new Date(tempdata["content"]["updatedAt"]).getTime()
      }
      resData.push({
        "id": tempdata["id"],
        "title": tempJson.isFrom == staticConfig.Universal ? tempdata["title"] : tempdata["libTitle"],
        "libDescription": tempJson.isFrom == staticConfig.Universal ? tempdata["description"] : tempdata["libDescription"],
        "type": tempdata?.["content"]?.["type"],
        "url": pubApiUrl,
        "publisherId": tempdata["content"]?.["publisher"]["id"],
        "publisherName": tempdata["content"]?.["publisher"]["name"],
        "isFavorite": tempdata["isFavorite"],
        "readStatus": null,
        "issn": tempdata["content"]?.["issn"],
        "eissn": tempdata["content"]?.["eissn"],
        "isbn": tempdata["content"]?.["isbn"],
        "eisbn": tempdata["content"]?.["eisbn"],
        "doi": tempdata["content"]?.["doi"],
        "pdfURL": null,
        "parent": tempdata["content"]?.["parent"],
        "isLottieEnabled": tempdata["isLottieEnabled"],
        "isReprintDeskEnabled": tempdata["isReprintDeskEnabled"],
        "contentId": tempdata["content"]?.["id"],
        "libCoverImage": tempJson.isFrom == staticConfig.Universal ? tempdata["imageUrl"] : tempdata["libCoverImage"],
        "multiUrls": JSON.stringify(tempdata["multiUrls"]),
        "contentUpdatedAt": contentUpdatedAt,
        "s3ImageVersion": tempdata["content"]["s3ImageVersion"],
        "instituteTag": JSON.stringify(tempdata["instituteTag"])
      });
    }
  }

  return resData;
}

function insertContentWrapper(tempJson, menuItemJson) {
  return new Promise((resolve) => {
    var promiseArray = [];
    var arrCount = parseInt(tempJson.length / 50) + 1;
    var start = 0;
    for (var i = 0; i < arrCount; i++) {
      var slicedArr = tempJson.slice(start, start + 50);
      promiseArray.push(insertContentSql(slicedArr, menuItemJson));
      start += 50;
    }

    Promise.all(promiseArray).then(() => {
      resolve();
    })
  });
}

//sql query to insert fav content
export function insertContentSql(tempJson, menuItemJson) {
  return new Promise((resolve) => {
    var sqlQuery = "INSERT OR REPLACE INTO contentList (id, title, type, url, publisherId, publisherName, readStatus, issn, eissn, isbn, eisbn, doi, pdfURL, parent, isFavorite, contentId, libCoverImage, multiUrls, contentUpdatedAt, libDescription, menuItemId, contentType, customInsContentId, isLottieEnabled,isReprintDeskEnabled, s3ImageVersion, instituteTag) VALUES ";
    var sqlParams = "";
    var sqlData = [];
    var pubApiUrl = "";

    if (menuItemJson.type === "CUSTOMINSTITUTECONTENT") {
      for (var i = 0; i < tempJson.length; i++) {
        var contentUpdatedAt = null;
        if (tempJson[i]["instituteContent"]["content"]["updatedAt"]) {
          contentUpdatedAt = new Date(tempJson[i]["instituteContent"]["content"]["updatedAt"]).getTime()
        }
        if (i == tempJson.length - 1) {
          sqlParams += "(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)";
        }
        else {
          sqlParams += "(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?),";
        }
        // create URL using publisher api creds
        if (tempJson[i]["instituteContent"]["pubAPICreds"]) {
          pubApiUrl = generatePubApiUrl(tempJson[i]["instituteContent"].id, tempJson[i]["instituteContent"]["pubAPICreds"]["type"]["id"]);
        } else {
          pubApiUrl = tempJson[i]["instituteContent"]["libUrl"];
        }
        sqlData.push(tempJson[i]["id"], tempJson[i]["instituteContent"]["libTitle"], tempJson[i]["instituteContent"]["content"]["type"], pubApiUrl, tempJson[i]["instituteContent"]["content"]["publisher"]["id"], tempJson[i]["instituteContent"]["content"]["publisher"]["name"], null, tempJson[i]["instituteContent"]["content"]["issn"], tempJson[i]["instituteContent"]["content"]["eissn"], tempJson[i]["instituteContent"]["content"]["isbn"], tempJson[i]["instituteContent"]["content"]["eisbn"], tempJson[i]["instituteContent"]["content"]["doi"], null, JSON.stringify(tempJson[i]["instituteContent"]["content"]["parent"]), tempJson[i]["instituteContent"]["isFavorite"], tempJson[i]["instituteContent"]["content"]["id"], tempJson[i]["instituteContent"]["libCoverImage"], JSON.stringify(tempJson[i]["instituteContent"]["multiUrls"]), contentUpdatedAt, tempJson[i]["instituteContent"]["libDescription"], menuItemJson.menuItemId, menuItemJson.type, tempJson[i]["instituteContent"]["id"], tempJson[i]["instituteContent"]["isLottieEnabled"], tempJson[i]["instituteContent"]["isReprintDeskEnabled"], tempJson[i]["instituteContent"]["content"]["s3ImageVersion"], JSON.stringify(tempJson[i]["instituteTag"]));      }
    }
    else if (menuItemJson.type === "CUSTOMLINK") {
      for (var i = 0; i < tempJson.length; i++) {
        var contentUpdatedAt = null;
        if (tempJson[i]["updatedAt"]) {
          contentUpdatedAt = new Date(tempJson[i]["updatedAt"]).getTime()
        }
        if (i == tempJson.length - 1) {
          // sqlParams += "(?,?,?,?,?,?,?,?,?,?,?,?,?,?)";
          sqlParams += "(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)";
        }
        else {
          sqlParams += "(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?),";
        }
        sqlData.push(tempJson[i]["id"], tempJson[i]["title"], tempJson[i]["type"], tempJson[i]["url"], null, null, null, null, null, null, null, null, null, JSON.stringify(tempJson[i]["parent"]), tempJson[i]["isFavorite"], tempJson[i]["id"], tempJson[i]["imageUrl"], null, contentUpdatedAt, tempJson[i]["description"], menuItemJson.menuItemId, menuItemJson.type, null, null, null, null, JSON.stringify(tempJson[i]["instituteTag"]));
      }
    }
    else if (menuItemJson.type === "FAV_LINK_AND_FILE") {
      for (var i = 0; i < tempJson.length; i++) {
        var contentUpdatedAt = null;
        if (tempJson[i]["updatedAt"]) {
          contentUpdatedAt = new Date(tempJson[i]["updatedAt"]).getTime()
        }
        if (i == tempJson.length - 1) {
          // sqlParams += "(?,?,?,?,?,?,?,?,?,?,?,?,?,?)";
          sqlParams += "(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)";
        }
        else {
          sqlParams += "(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?),";
        }
        sqlData.push(tempJson[i]["id"], tempJson[i]["title"], tempJson[i]["type"], tempJson[i]["url"], null, null, null, null, null, null, null, null, null, JSON.stringify(tempJson[i]["parent"]), tempJson[i]["isFavorite"], tempJson[i]["id"], tempJson[i]["imageUrl"], null, contentUpdatedAt, tempJson[i]["description"], menuItemJson.menuItemId, menuItemJson.type, null, null, null, null, JSON.stringify(tempJson[i]["instituteTag"]));
      }
    } else if (menuItemJson.type === "API") {
      for (var i = 0; i < tempJson.length; i++) {
        var contentUpdatedAt = null;
        if (tempJson[i]["updatedAt"]) {
          contentUpdatedAt = new Date(tempJson[i]["updatedAt"]).getTime()
        }
        if (i == tempJson.length - 1) {
          // sqlParams += "(?,?,?,?,?,?,?,?,?,?,?,?,?,?)";
          sqlParams += "(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)";
        }
        else {
          sqlParams += "(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?),";
        }
        sqlData.push(i, tempJson[i]["title"], "API", tempJson[i]["url"], null, tempJson[i]["publisher"], null, null, null, null, null, null, null, "", null, null, null, null, contentUpdatedAt, null, menuItemJson.menuItemId, menuItemJson.type, null, null, null, null);
      }
    }

    else {
      for (var i = 0; i < tempJson.length; i++) {
        var contentUpdatedAt = null;
        if (tempJson[i]["content"]["updatedAt"]) {
          contentUpdatedAt = new Date(tempJson[i]["content"]["updatedAt"]).getTime()
        }
        if (i == tempJson.length - 1) {
          sqlParams += "(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)";
        }
        else {
          sqlParams += "(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?),";
        }
        // create URL using publisher api creds
        if (tempJson[i]["pubAPICreds"]) {
          pubApiUrl = generatePubApiUrl(tempJson[i].id, tempJson[i]["pubAPICreds"]["type"]["id"]);
        } else {
          pubApiUrl = tempJson[i]["libUrl"];
        }
        sqlData.push(tempJson[i]["id"], tempJson[i]["libTitle"], tempJson[i]["content"]["type"], pubApiUrl, tempJson[i]["content"]["publisher"]["id"], tempJson[i]["content"]["publisher"]["name"], null, tempJson[i]["content"]["issn"], tempJson[i]["content"]["eissn"], tempJson[i]["content"]["isbn"], tempJson[i]["content"]["eisbn"], tempJson[i]["content"]["doi"], null, JSON.stringify(tempJson[i]["content"]["parent"]), tempJson[i]["isFavorite"], tempJson[i]["content"]["id"], tempJson[i]["libCoverImage"], JSON.stringify(tempJson[i]["multiUrls"]), contentUpdatedAt, tempJson[i]["libDescription"], menuItemJson.menuItemId, menuItemJson.type, null, tempJson[i]["isLottieEnabled"], tempJson[i]["isReprintDeskEnabled"], tempJson[i]["content"]["s3ImageVersion"], JSON.stringify(tempJson[i]["instituteTag"]));
      }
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

// to generate URL using publisher api creds
function generatePubApiUrl(id, apiCredId) {
  pubApiUrl = config.pubApiUrl;
  pubApiUrl = pubApiUrl.replace(/:instituteContentId/g, id);
  pubApiUrl = pubApiUrl.replace(/:APIIntegrationTypeId/g, apiCredId);
  let deviceLocale = apiProvider.getLocales();
  pubApiUrl = pubApiUrl.replace(/:lang/g, deviceLocale);
  let deviceOS = (Platform.OS == "ios") ? "IOS" : "ANDROID";
  return pubApiUrl.replace(/:deviceType/g, deviceOS);
}

// sql query to insert biblio list
export function insertBiblioListSql(tempJson) {
  return new Promise((resolve) => {
    var sqlQuery = "INSERT OR REPLACE INTO biblioList (type ,title, count, orderIndex) VALUES ";
    var sqlParams = "";
    var sqlData = [];
    for (var i = 0; i < tempJson.length; i++) {
      if (i == tempJson.length - 1) {
        // sqlParams += "(?,?,?,?,?)";
        sqlParams += "(?,?,?,?)";
      }
      else {
        sqlParams += "(?,?,?,?),";
      }
      sqlData.push(tempJson[i].type, tempJson[i].title, tempJson[i].count, i);
    }

    if (sqlData.length != 0) {
      sqlProvider.insertDynamic(sqlQuery, sqlParams, sqlData).then((sqlData) => {

        resolve();
      });
    }
  });
}

// sql query to insert content menu list
export function insertMenuItemListSql(tempJson) {
  return new Promise((resolve) => {
    var sqlQuery = "INSERT OR REPLACE INTO menuItemList (type ,title, filters, childMenuItems, sortOrder, containsContent, id, pubAPIFilter) VALUES ";
    var sqlParams = "";
    var sqlData = [];
    for (var i = 0; i < tempJson.length; i++) {
      if (i == tempJson.length - 1) {
        // sqlParams += "(?,?,?,?,?)";
        sqlParams += "(?,?,?,?,?,?,?,?)";
      }
      else {
        sqlParams += "(?,?,?,?,?,?,?,?),";
      }
      if (tempJson[i].type == staticConfig.API) {
        sqlData.push(tempJson[i].type, tempJson[i].title, tempJson[i].filters, JSON.stringify(tempJson[i].childMenuItems), tempJson[i].sortOrder, tempJson[i].containsContent, tempJson[i].id, JSON.stringify(tempJson[i].pubAPIFilter));
      } else {
        sqlData.push(tempJson[i].type, tempJson[i].title, tempJson[i].filters, JSON.stringify(tempJson[i].childMenuItems), tempJson[i].sortOrder, tempJson[i].containsContent, tempJson[i].id, null);
      }
    }

    if (sqlData.length != 0) {
      sqlProvider.insertDynamic(sqlQuery, sqlParams, sqlData).then((sqlData) => {
        resolve();
      });
    }
  });
}

//graphql query to get download url from s3 for link type database
export function getDownloadURlFromS3(tempJson, flag) {
  return new Promise((resolve, reject) => {
    var graphQuery = `mutation uploadDownloadFileForContentItemURL($contentItemId: ID!, $requestType: RequestType!, $contentItemMimeType: String){
      uploadDownloadFileForContentItemURL(contentItemId: $contentItemId, requestType: $requestType, contentItemMimeType: $contentItemMimeType){
      success
      msg
      msgId 
      tagging
      data
    }
  }`;
    var graphHeader = {
    };
    var graphData = {
      "contentItemId": tempJson.id,
      "requestType": "DOWNLOAD",
      "contentItemMimeType": "application/pdf"
    };
    var otherData = {
      "id": apiProvider.generateUUID(),
      "tableName": "contentList",
      "actionType": "downloadContent",
      "isSynced": false,
      "data": tempJson,
      "timestamp": new Date().getTime()
    };
    apiProvider.executeMutation(graphQuery, graphHeader, graphData, otherData, flag).then((result) => {
      if (result["data"]["uploadDownloadFileForContentItemURL"]["success"]) {
        let res = result["data"]["uploadDownloadFileForContentItemURL"]["data"];
        resolve(res);
      }
      else {
        reject();
      }
    }).catch((error) => {
      reject(error);
    });
  });
}

//graphql query to get fav content list
export function getFavContentListGraph(tempJson) {
  return new Promise((resolve, reject) => {
    var topArgument = "", bottomArgument = "", tempBottomArgument = "", graphData = {}, appliedFilter;
    appliedFilter = tempJson.appliedFilter;
    if (tempJson.isFilter) {
      var firstArgument = ""; secondArgument = "";
      for (var i = 0; i < appliedFilter.length; i++) {
        graphData[appliedFilter[i].dataKey] = appliedFilter[i].dataValue;
        if (appliedFilter[i].isContent) {
          topArgument += appliedFilter[i].topKey + ",";
          secondArgument += appliedFilter[i].bottomKey + ",";
        } else {
          topArgument += appliedFilter[i].topKey + ",";
          firstArgument += 'OR: [{instituteTag_some: {name_contains: $searchText}} {libTitle_contains: $searchText},{libUrl_contains: $searchText},{content: {OR: [{publisher: {name_contains: $searchText}},{primaryInterests_some:{name_contains: $searchText}}]}}]'
          bottomArgument += "where: {" + firstArgument + "}, orderBy: libTitle_ASC, first: $first, skip: $skip";
        }
      }
      if (secondArgument) {
        secondArgument = secondArgument.substring(0, secondArgument.length - 1);
        tempBottomArgument += "content: {" + secondArgument + "}}";
        bottomArgument += "where: {" + tempBottomArgument + ", orderBy: libTitle_ASC, first: $first, skip: $skip";
      }
      graphData["first"] = tempJson.first;
      graphData["skip"] = tempJson.skip;
      topArgument += "$first: Int, $skip: Int";
    }
    else {
      topArgument = `$first: Int, $skip: Int`;
      bottomArgument = `orderBy: libTitle_ASC, first: $first, skip: $skip`;
      graphData = {
        "first": tempJson.first,
        "skip": tempJson.skip
      };
    }

    var graphQuery = `query getFavInstituteContent(` + topArgument + `){
      getFavInstituteContent(`+ bottomArgument + `){
        success
        msg
        msgId
        data{
          id
          libTitle
          libDescription
          libUrl
          isFavorite
          expiry
          status
          readStatus
          isLottieEnabled
          isReprintDeskEnabled
          pubAPICreds{
            id
            type{
              id
            }
          }
          libCoverImage
          content{
            id
            title
            url
            type
            publisher{
              id
              name
            }
            parent {
              notifierSource
            }
            issn
            eissn
            isbn
            eisbn
            pdfURL
            updatedAt
            s3ImageVersion
          }
          instituteTag {
          isScoped
          name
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
    }`;
    var graphHeader = {
    };

    apiProvider.executeQuery(graphQuery, graphHeader, graphData).then((result) => {
      getInstituteContentSuccess("getFavInstituteContent", tempJson, result).then((successData) => {
        resolve(successData);
      }).catch((errData) => {
        reject(errData);
      });
    }).catch((error) => {
      reject(error);
    });
  });
}

export function getPriceEstimatePPAGraph(tempJson) {
  return new Promise((resolve, reject) => {
    var graphData = {};
    graphData = {
      "ppaConfigId": varProvider.PPAConfig.id,
      "priceEstimateInput": { issn: tempJson.issn, doi: tempJson.doi, year: tempJson.year, totalPages: tempJson.totalPages, priceTypeId: 1 },
    };

    var graphQuery = `query ($ppaConfigId: Int!, $priceEstimateInput: userPpaPriceEstimateInput!) {
      getPriceEstimatePPA(
        ppaConfigId: $ppaConfigId
        priceEstimateInput: $priceEstimateInput
      ) {
        success
        msgId
        msg
        data {
          intendedUseId
          orderState
          ppaOrderId
          overPriceCap
          priceEstimate {
            serviceCharge
            copyrightCharge
          }
          createdAt
          orderId
          formSubmissionStatus
          formSubmissionUpdatedReason
          requestReason
        }
      }
    }`;
    var graphHeader = {
    };
    // console.log('graphData:--->', graphData);
    // console.log('graphQuery:--->', graphQuery);
    apiProvider.executeQuery(graphQuery, graphHeader, graphData).then((result) => {
      var resultData = result["data"]["getPriceEstimatePPA"]["data"];
      if (resultData) {
        resolve(resultData);
      } else {
        reject(result["data"]["getPriceEstimatePPA"])
      }
      // console.log('successData:--->', resultData);
    }).catch((error) => {
      // console.log('error:--->',error);
      reject(error);
    });
  });
}

export function getOrderHistoryPPAGraph(tempJson) {
  return new Promise((resolve, reject) => {
    var graphData = {};
    graphData = {
      "ppaConfigId": varProvider.PPAConfig.id,
      "orderby": tempJson.orderby,
      "skip": tempJson.skip,
      "take": tempJson.take,
    };
    if (tempJson.searchKeyword) {
      graphData["searchKeyword"] = tempJson.searchKeyword
    }
    if (tempJson.byDate) {
      graphData["byDate"] = tempJson.byDate
    }

    var graphQuery = `query ($ppaConfigId: Int!, $ppaOrderId: Int, $searchKeyword: String, $orderby: OrderHistoryPPAOrderBy, $skip: Int, $take: Int,, $byDate: OrderHistoryPpaByData) {
      getOrderHistoryPPA(
        ppaConfigId: $ppaConfigId
        searchKeyword: $searchKeyword
        ppaOrderId: $ppaOrderId
        orderby: $orderby
        skip: $skip
        take: $take,
        byDate: $byDate
      ) {
        data {
          id
          createdAt
          orderState
          orderId
          title
          biblioTitle
          orderDetails
          ppaConfigId
          intendedUseId
          estimatedPrice
          doi
          ServiceFormSubmission{
          status
          requestReason
          submissionData
          statusUpdatedReason
          }
        }
        msg
        msgId
        success
      }
    }`;
    var graphHeader = {
    };
    // console.log('graphData:--->', graphData);
    // console.log('graphQuery:--->', graphQuery);
    apiProvider.executeQuery(graphQuery, graphHeader, graphData).then((result) => {
      var resultData = result["data"]["getOrderHistoryPPA"]["data"];
      // console.log('successData:--->', resultData);
      resolve(resultData);
    }).catch((error) => {
      // console.log('error:--->',error);
      reject(error);
    });
  });
}

export function checkOrderStatusGraph(orderid) {
  return new Promise((resolve, reject) => {
    var graphData = {};
    graphData = {
      "ppaConfigId": varProvider.PPAConfig.id,
      "ppaOrderId": orderid,
    };

    var graphQuery = `query ($ppaConfigId: Int!, $ppaOrderId: Int!) {
      orderDownloadPPA(ppaConfigId: $ppaConfigId, ppaOrderId: $ppaOrderId) {
        data {
          status
          pdfUrl
          ppaOrder {
            ServiceFormSubmission {
              status
              requestReason
              submissionData
              statusUpdatedReason
            }
          }
        }
        msg
        msgId
        success
      }
    }`;
    var graphHeader = {
    };
    // console.log('graphData:--->', graphData);
    // console.log('graphQuery:--->', graphQuery);
    apiProvider.executeQuery(graphQuery, graphHeader, graphData).then((result) => {
      var resultData = result["data"]["orderDownloadPPA"];
      // console.log('successData:--->', resultData);
      resolve(resultData);
    }).catch((error) => {
      // console.log('error:--->',error);
      reject(result);
    });
  });
}

export function placeOrderGraph(placeOrderInput, articleDetails, isRequested) {
  return new Promise((resolve, reject) => {
    var graphData = {};
    graphData = {
      "ppaConfigId": varProvider.PPAConfig.id,
      "placeOrderInput": placeOrderInput,
      "articleDetails": articleDetails,
    };

    var graphQuery = `mutation($ppaConfigId: Int!, $placeOrderInput: userPpaPlaceOrderInput!, $articleDetails: JSON) {
      placeOrderPPA(ppaConfigId: $ppaConfigId, placeOrderInput: $placeOrderInput, articleDetails: $articleDetails) {
          success
          msgId
          msg
          data {
              orderData {
                  createdAt
                  orderState
                  orderId
                  id
                  intendedUseId
              }
              orderResponse {
                  status
                  pdfUrl
              }
          }
      }
      }`;
    // console.log('graphData', graphData);
    // console.log('graphQuery:--->', graphQuery);
    apiProvider.executeMutation(graphQuery, {}, graphData, {}, {}).then((result) => {
      var resultData = result["data"]["placeOrderPPA"];
      if (resultData.success) {
        resolve(resultData);
        analyticsProvider.orderArticlePostHogEvent(true, placeOrderInput, "", "", isRequested);
      } else {
        reject(resultData)
      }
    }).catch((error) => {
      reject(error);
      analyticsProvider.orderArticlePostHogEvent(false, placeOrderInput, result["data"]["placeOrderPPA"]["msg"], result["data"]["placeOrderPPA"]["msgId"], isRequested)

    });
  });
}


//graphql query to get fav content list
export function getFavLinksFilesContentListGraph(tempJson) {
  return new Promise((resolve, reject) => {
    var topArgument = "", bottomArgument = "", keyword = "", graphData = {}, appliedFilter;
    appliedFilter = tempJson.appliedFilter;
    if (tempJson.isFilter) {
      for (var i = 0; i < appliedFilter.length; i++) {
        keyword = appliedFilter[i].dataValue;
      }
      topArgument = `$keyword: String!, $first: Int!, $skip: Int!`;
      bottomArgument = `keyword:$keyword, first: $first, skip: $skip, orderBy: title_ASC`;
      graphData = {
        "keyword": keyword,
        "first": tempJson.first,
        "skip": tempJson.skip
      };
    }
    else {
      topArgument = `$first: Int!, $skip: Int!`;
      bottomArgument = `first: $first, skip: $skip, orderBy: title_ASC`;
      graphData = {
        "first": tempJson.first,
        "skip": tempJson.skip
      };
    }

    var graphQuery = `query getFavContentItems(` + topArgument + `){
      getFavContentItems(`+ bottomArgument + `){
        success
        msg
        msgId
        data {
          createdAt
          description
          id
          imageUrl
          isFavorite
          title
          type
          updatedAt
          url
          menuItem {
            id
          }
          subject {
            createdAt
            id
            name
            updatedAt
          }
          instituteTag {
          isScoped
          name
          }
          instituteContent {
            content {
              createdAt
              eisbn
              eissn
              id
              isbn
              issn
              pdfURL
              title
              type
              updatedAt
              url
            }
            createdAt
            id
            isFavorite
            libCoverImage
            libDescription
            libTitle
            libUrl
            type
            updatedAt
          }
        }
      }
    }`;
    var graphHeader = {};
    // console.log("headers:-->", graphQuery, graphData);
    apiProvider.executeQuery(graphQuery, graphHeader, graphData).then((result) => {
      getInstituteContentSuccess("getFavContentItems", tempJson, result).then((successData) => {
        resolve(successData);
      }).catch((errData) => {
        reject(errData);
      });
    }).catch((error) => {
      reject(error);
    });
  });
}

//sql query to favorite content
export function updateContentSql(queryStr, sqlData) {
  return new Promise((resolve, reject) => {
    var sqlQuery;
    sqlQuery = "UPDATE contentList set " + queryStr;
    sqlProvider.updateDynamic(sqlQuery, sqlData).then((sqlData) => {
      resolve(sqlData);
    });
  });
}

//sql query to update biblio
export function updateBiblioSql(action, type) {
  return new Promise((resolve, reject) => {
    const targetType = (type == staticConfig.link || type == staticConfig.file) ? staticConfig.favoriteLinksFiles : staticConfig.favorite;
    const increment = (action == "FAVORITE") ? 1 : -1;

    const sqlQuery = `UPDATE biblioList SET count = count + ? WHERE type = ?`;
    const sqlData = [increment, targetType];

    sqlProvider.updateDynamic(sqlQuery, sqlData).then((sqlData) => {
      resolve(sqlData);
    }).catch((error) => {
      reject(error);
    });
  });
}


//graphql query to favorite content
export function favoriteContentGraph(tempJson, flag) {
  return new Promise((resolve, reject) => {
    var graphQuery = `mutation favUnfavInstituteContent($contentIds: [String]!, $action: FavAction!){
    favUnfavInstituteContent(contentIds: $contentIds, action: $action){
      success
      msg
      msgId 
    }
  }`;
    var graphHeader = {
    };
    var graphData = {
      "contentIds": tempJson.contentIds,
      "action": tempJson.action,
    };
    var otherData = {
      "id": apiProvider.generateUUID(),
      "tableName": "contentList",
      "actionType": "favoriteContent",
      "isSynced": false,
      "data": tempJson,
      "timestamp": new Date().getTime()
    };

    apiProvider.executeMutation(graphQuery, graphHeader, graphData, otherData, flag).then((result) => {
      if (result["data"]["favUnfavInstituteContent"]["success"]) {
        var queryStr = "isFavorite=? where id=?";
        var sqlData = [tempJson.isFavorite, tempJson["contentIds"][0]];
        updateContentSql(queryStr, sqlData).then((resData) => {
          updateBiblioSql(tempJson["action"], tempJson["type"]).then((resData) => {
          });
        });
        resolve();
        analyticsProvider.favUnFavEResourcePostHogEvent(true, tempJson)
      }
      else {
        reject();
        analyticsProvider.favUnFavEResourcePostHogEvent(false, tempJson, result["data"]["favUnfavInstituteContent"]["msg"], result["data"]["favUnfavInstituteContent"]["msgId"])
      }
    }).catch((error) => {

      reject();
    });
  });
}

//graphql query to favorite content
export function favoriteLiksFilesContentGraph(tempJson, flag) {
  return new Promise((resolve, reject) => {
    var graphQuery = `mutation favUnfavContentItem($contentIds: [String]!, $action: FavAction!){
      favUnfavContentItem(contentIds: $contentIds, action: $action){
      success
      msg
      msgId 
    }
  }`;
    var graphHeader = {
    };
    var graphData = {
      "contentIds": tempJson.contentIds,
      "action": tempJson.action,
    };
    var otherData = {
      "id": apiProvider.generateUUID(),
      "tableName": "contentList",
      "actionType": "favoriteContent",
      "isSynced": false,
      "data": tempJson,
      "timestamp": new Date().getTime()
    };

    apiProvider.executeMutation(graphQuery, graphHeader, graphData, otherData, flag).then((result) => {
      if (result["data"]["favUnfavContentItem"]["success"]) {
        var queryStr = "isFavorite=? where id=?";
        var sqlData = [tempJson.isFavorite, tempJson["contentIds"][0]];
        updateContentSql(queryStr, sqlData).then((resData) => {
          updateBiblioSql(tempJson["action"], tempJson["type"]).then((resData) => {
          });
        });
        resolve();
        analyticsProvider.favUnFavEResourcePostHogEvent(true, tempJson)
      }
      else {
        reject();
        analyticsProvider.favUnFavEResourcePostHogEvent(false, tempJson, result["data"]["favUnfavContentItem"]["msg"], result["data"]["favUnfavContentItem"]["msgId"])
      }
    }).catch((error) => {

      reject();
    });
  });
}

export function acceptUsagePolicy(tempJson, flag) {
  return new Observable((observer) => {

    //graphql query to set accept usage policy date 
    acceptUsagePolicyGraph(tempJson, flag).then((data) => {
      observer.next(data);
      observer.complete();
    }).catch((error) => {
      // observer.error();
    });

  });
}

//graphql query to set accept usage policy date
export function acceptUsagePolicyGraph(tempJson, flag) {
  return new Promise((resolve, reject) => {
    var graphQuery = `mutation editUserProfile($usagePolicyAcceptDate: DateTime){
      editUserProfile(updateInput: {usagePolicyAcceptDate: $usagePolicyAcceptDate}){
        success
        msg
        msgId
      }
    }`;
    var graphHeader = {
    };
    var graphData = {
      "usagePolicyAcceptDate": tempJson.usagePolicyAcceptDate,
    };
    var otherData = {
      "id": apiProvider.generateUUID(),
      "tableName": "userProfile",
      "actionType": "acceptUsagePolicy",
      "isSynced": false,
      "data": tempJson,
      "timestamp": new Date().getTime()
    };

    apiProvider.executeMutation(graphQuery, graphHeader, graphData, otherData, flag).then((result) => {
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

//sql query to add publisher to publisher list
export function insertPublisherSql(tempJson) {
  return new Promise((resolve) => {
    var sqlQuery = "INSERT OR REPLACE INTO publisherList (id, title) VALUES ";
    var sqlParams = "";
    var sqlData = [];
    for (var i = 0; i < tempJson.length; i++) {
      if (i == tempJson.length - 1) {
        sqlParams += "(?,?)";
      }
      else {
        sqlParams += "(?,?),";
      }
      sqlData.push(tempJson[i].id, tempJson[i].name);
    }

    if (sqlData.length != 0) {
      sqlProvider.insertDynamic(sqlQuery, sqlParams, sqlData).then((sqlData) => {

        resolve();
      });
    }
  });
}

//sql query to get publisher list
export function getPublisherSql() {
  return new Promise((resolve, reject) => {
    var sqlQuery = "SELECT * FROM publisherList ORDER BY title COLLATE NOCASE ASC";
    var sqlData = [];
    sqlProvider.getDynamic(sqlQuery, sqlData).then((data) => {
      resolve(data);
    }).catch((error) => {
      reject(error);
    });
  });
}

export function getPublisherList() {
  return new Observable((observer) => {

    //sql query to get publisher list
    getPublisherSql().then((data) => {
      observer.next(data);
    }).catch((error) => {
      // observer.error();
    });

    //graphql query to get publisher list 
    getPublisherListGraph().then((data) => {
      observer.next(data);
      observer.complete();
    }).catch((error) => {
      // observer.error();
    });

  });
}

//graphql query to get publisher list
export function getFavPublisherListGraph() {
  return new Promise((resolve, reject) => {
    var graphQuery = `query{
      getFavInstituteContent{
      success
      msg
      msgId
      publisherFacet{
        id
        name
      }
    }
  }`;
    var graphHeader = {
    };
    var graphData = {
    };

    apiProvider.executeQuery(graphQuery, graphHeader, graphData).then((result) => {
      if (result["data"]["getFavInstituteContent"]["success"]) {
        var resultData = result["data"]["getFavInstituteContent"]["publisherFacet"];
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

//graphql query to get publisher list
export function getPublisherListGraph(contentType) {
  return new Promise((resolve, reject) => {
    var graphQuery = `query{
      getInstituteContent(where: {content: {type: `+ contentType + `}}){
      success
      msg
      msgId
      publisherFacet{
        id
        name
      }
    }
  }`;
    var graphHeader = {
    };
    var graphData = {
    };

    apiProvider.executeQuery(graphQuery, graphHeader, graphData).then((result) => {
      if (result["data"]["getInstituteContent"]["success"]) {
        var resultData = result["data"]["getInstituteContent"]["publisherFacet"];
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

export function getJournalArticles(filterQuery) {
  return new Promise((resolve, reject) => {
    storageProvider.getItem('token').then(async tokenValue => {
      var crapiUrl = config.crapiUrl + filterQuery;
      var header = {
        'Content-Type': 'application/json',
      };
      if (tokenValue) {
        header['X-Authorization'] = tokenValue;
      }
      fetch(crapiUrl, {
        method: 'GET',
        headers: header
      })
        .then((response) => {
          if (response.status == 200) {
            resolve(response.json());
          } else if (response.status == 404) {
            let fakeResponse = { "message": { "items": [] } };
            resolve(fakeResponse);
          } else {
            reject();
          }
        })
        .catch((error) => {
          reject(error);
        });
    })
  });
}

export async function checkIssnForPPA(issnList) {
  return new Promise((resolve, reject) => {
    var graphQuery = `query ($issnList: [String!]!, $isReprintDeskEnabled: Boolean) {
                checkIdentifierForPPA(issnList: $issnList, isReprintDeskEnabled: $isReprintDeskEnabled) {
                  data
                  msg
                  msgId
                  success
                }
              }`;
    var graphHeader = {
    };
    var graphData = {
      "issnList": issnList,
      "isReprintDeskEnabled": false,
    };

    apiProvider.executeQuery(graphQuery, graphHeader, graphData).then((result) => {
      if (result["data"]["checkIdentifierForPPA"]["success"]) {
        var resultData = result["data"]["checkIdentifierForPPA"]["data"];
        resolve(resultData);
      }
      else {
        reject();
      }
    }).catch((error) => {
      reject(error);
    });
  });
}

//graphql query to get whitelisted domain list
export function getWhitelistedDomainList() {
  return new Promise((resolve, reject) => {

    var graphQuery = `query{
      getMyDomainsForUsers{
      success
      msg
      msgId
      data
      instituteData{
        remotexsHostName
        campusIPs
        instituteProxyIP
        instituteProxyPort
        instituteVPNIP
        instituteVPNPort
      }
    }
  }`;
    var graphHeader = {
    };
    var graphData = {
    };

    apiProvider.executeQuery(graphQuery, graphHeader, graphData).then(async (result) => {
      // console.log(result);
      if (result["data"]["getMyDomainsForUsers"]["success"]) {
        var resultData = result["data"]["getMyDomainsForUsers"]["data"];
        resolve(resultData);
        // var domainList = JSON.stringify(resultData);
        var myloftHostName = "";
        var instituteData = result["data"]["getMyDomainsForUsers"]["instituteData"];
        if (instituteData) {
          myloftHostName = instituteData["remotexsHostName"];
          varProvider.instituteProxyHost = myloftHostName;
          //set proxy ip in share preference/user defaults
          var ipValue = "";
          if (instituteData["instituteProxyIP"]) {
            ipValue = instituteData["instituteProxyIP"].toString();
          }
          storageProvider.setItem("instituteProxyIP", ipValue);
          varProvider.instituteProxyIP = ipValue;

          //set proxy port in storage
          var portValue = "0";
          if (instituteData["instituteProxyPort"]) {
            portValue = instituteData["instituteProxyPort"].toString();
          }

          storageProvider.setItem("instituteProxyPort", portValue);
          varProvider.instituteProxyPort = Number(portValue);

          getExceededLimits(varProvider.instituteProxyHost).catch((error) => {
            // console.log("user session doesn't exist error", error);
          });
          const vpnDefaultStatus = await AsyncStorage.getItem("vpnDefaultStatus");
          if (vpnDefaultStatus == null || varProvider.vpnDefaultStatus == null) {
            if (Platform.OS == 'android') {
              androidOnCampusProxy(false)
            } else {
              iosOnCampusProxy(false)
            }
          }
          const shouldCheckVPN = await useShouldCheckVPNFlag();
          if (shouldCheckVPN) {
            if (Platform.OS == "ios") {
              checkIfVPNCreated();
            } else {
              // updateProxyDetailsForAndroid(false);
            }
          }
        } else {
          if (Platform.OS == "ios") {
            NativeReachabilityModule.updateProxyDetailAndToken(null, null, null, true);
          } else {
            // stopProxyVPN();
          }
        }
        storageProvider.setItem("instituteProxyHost", myloftHostName);
        storageProvider.setItem("whitelistedDomain", resultData.toString());

        varProvider.whiteListedDomainList = resultData.toString();
      }
      else {
        reject();
      }
    }).catch((error) => {
      reject();
    });
  });
}

export function getExceededLimits(instituteHostname) {
  return new Promise((resolve, reject) => {
    storageProvider.getItem("token").then(async (tokenValue) => {
      try {
        const url = instituteHostname + "/api/user/exceed";
        const settings = {
          method: 'GET',
          headers: {
            'Accept': 'application/json',
            'Content-Type': 'application/json',
            'X-Authorization': tokenValue
          }
        };
        let responseData = await fetch(url, settings);
        responseData = await responseData.json();
        if (responseData && responseData['success']) {
          if (responseData.overall === 0 && !varProvider.domainExceedStore?.includes('overall')) {
            varProvider.domainExceedStore.push('overall');
          } else if (responseData.domains?.length > 0) {
            varProvider.domainExceedStore?.push(responseData.domains);
            varProvider.domainExceedStore = Array.from(new Set(responseData.domains));
          }
          resolve(varProvider.domainExceedStore)
          // console.log('conprovider responseData', responseData);
        } else {
          // console.log('conprovider responseData reject', responseData);
          reject()
        }
      } catch (error) {
        reject(error)
        // console.log('error', error);
      }
    }).catch((error) => {
      // console.log('token error', error);
    })
  })
}

async function checkIfVPNCreated() {
  var isVpnCreated = await NativeReachabilityModule.checkIfVPNCreated();
  if (isVpnCreated) {
    updateProxyDetailsForIos(false);
  }
}

async function iosOnCampusProxy(isRetried) {
  const shouldCheckVPN = await useShouldCheckVPNFlag();
  getProxyTypeGraph().then((resData) => {
    var isOnCampus = (resData.type == "ON_CAMPUS");
    //if oncampus then disable the proxy
    if (shouldCheckVPN)
      NativeReachabilityModule.updateCampusStatus(varProvider.allowUserstoManageValue ? false : isOnCampus);
  }).catch(() => {
    if (!isRetried) {
      iosOnCampusProxy(true);
    } else {
      if (shouldCheckVPN)
        //query failed two times so as fallback set the proxy
        NativeReachabilityModule.updateCampusStatus(false);
    }
  });
}

async function androidOnCampusProxy(isRetried) {
  const shouldCheckVPN = await useShouldCheckVPNFlag();
  getProxyTypeGraph().then((resData) => {
    var isOnCampus = (resData.type == "ON_CAMPUS");
    //if oncampus then disable the proxy
    if (isOnCampus && !varProvider.allowUserstoManageValue) {
      // VPNModule.stopVPN();
    } else if (shouldCheckVPN) {
      // updateProxyDetailsForAndroid(false);
    }
  }).catch(() => {
    if (!isRetried) {
      androidOnCampusProxy(true);
    } else if (shouldCheckVPN) {
      //query failed two times so as fallback set the proxy
      // updateProxyDetailsForAndroid(false);
    }
  });
}

//graphql query to get proxy type for proxy setting 
export function getProxyTypeGraph() {
  return new Promise((resolve, reject) => {
    var graphQuery = `query {
      getCampusAccessType{
        success
        msg
        msgId
        data{
          ip
          type
          proxyOptions
        }
      }
    }`;
    var graphHeader = {
    };
    var graphData = {

    };

    apiProvider.executeQuery(graphQuery, graphHeader, graphData).then((result) => {
      if (result["data"]["getCampusAccessType"]["success"]) {
        var resultData = result["data"]["getCampusAccessType"]["data"];
        varProvider.enableProxy = (resultData.type == "ON_CAMPUS") ? false : true;
        // console.log('vpnConfig:===>', JSON.stringify(resultData));
        storeVpnConfigData(resultData).then(() => {
          resolve(resultData);
          sendVPNStatus();
        }).catch((err) => {
          // console.log('storeVpnConfigData err', err);
        });
      }
      else {
        reject();
      }
    }).catch((error) => {
      reject(error);
    });
  });
}

const storeVpnConfigData = (resultData) => {
  return new Promise((resolve, reject) => {
    let jsonValue;
    if (resultData && resultData.proxyOptions) {
      jsonValue = resultData.proxyOptions?.MOBILE?.allowUserstoManage;
      varProvider.allowUserstoManageValue = jsonValue?.value ? true : false;
      AsyncStorage.setItem("allowUserstoManageValue", jsonValue?.value == true ? "true" : "false")
      AsyncStorage.getItem("vpnDefaultStatus").then(async (value) => {
        if (value == null || value == undefined) {
          varProvider.vpnDefaultStatus = (jsonValue?.default == "ON") ? "ON" : "OFF";
          AsyncStorage.setItem("vpnDefaultStatus", varProvider.vpnDefaultStatus).catch((error) => {
          });
        } else {
          varProvider.vpnDefaultStatus = value
        }
        if (varProvider.allowUserstoManageValue && varProvider.vpnDefaultStatus != "ON") {
          if (Platform.OS == "ios") {
            NativeReachabilityModule.updateProxyDetailAndToken(null, null, null, true);
          } else {
            // stopProxyVPN();
          }
        }
        resolve()
      }).catch((error) => {
        reject(error);
        // console.log('error', error);
      })
    } else {
      AsyncStorage.setItem("allowUserstoManageValue", "false")
      resolve()
    }
  })
};

async function sendVPNStatus() {
  const shouldCheckVPN = await useShouldCheckVPNFlag();
  var vpnStatus;
  if (shouldCheckVPN) {
    // if (varProvider.enableProxy) {
    let isVPNConfigured;
    if (Platform.OS == "ios") {
      isVPNConfigured = await NativeReachabilityModule.checkIfVPNCreated();
    } else {
      // isVPNConfigured = await VPNModule.isVPNConfigured();
      isVPNConfigured = true;
    }
    varProvider.isVPNConfigured = isVPNConfigured;
    vpnStatus = isVPNConfigured;
  } else {
    vpnStatus = true;
  }
  if (varProvider.vpnObserver) {
    varProvider.vpnObserver.next(vpnStatus);
  }
}

export async function useShouldCheckVPNFlag() {
  try {
    let aOptionalProxy = await storageProvider.getItem("optionalProxy");
    if (aOptionalProxy == "false") {
      varProvider.isVPNOptional = false;
    }
    let shouldCheckVPN = false;
    if (varProvider.allowUserstoManageValue) {
      if (varProvider.vpnDefaultStatus == "ON") {
        shouldCheckVPN = true;
      } else {
        shouldCheckVPN = false;
      }
    } else {
      if (varProvider.isVPNOptional || !varProvider.enableProxy) {
        shouldCheckVPN = false;
      } else {
        shouldCheckVPN = true;
      }
    }
    return shouldCheckVPN;
  } catch (error) {
    return false;
  }
}

//sql query to delete biblio list
export function deleteBiblioListSql() {
  return new Promise((resolve) => {
    var sqlQuery = "DELETE FROM biblioList";
    var sqlData = [];
    sqlProvider.deleteDynamic(sqlQuery, sqlData).then((sqlData) => {
      resolve();
    });
  });
}

export function deleteMenuItemListSql() {
  return new Promise((resolve) => {
    var sqlQuery = "DELETE FROM menuItemList";
    var sqlData = [];
    sqlProvider.deleteDynamic(sqlQuery, sqlData).then((sqlData) => {
      resolve();
    });
  });
}

//sql query to delete content list
export function deleteContentSql(tempJson) {
  return new Promise((resolve) => {
    var sqlQuery;
    var sqlData = [];
    if (tempJson.type == staticConfig.favorite) {
      sqlQuery = "DELETE FROM contentList where isFavorite=? and menuItemId=? and type<>'LINK'";
      sqlData.push(1, "fav_item");
    }
    else if (tempJson.type == staticConfig.favoriteLinksFiles) {
      sqlQuery = "DELETE FROM contentList where isFavorite=? and menuItemId=? and type=='LINK'";
      sqlData.push(1, "fav_item_02");
    }
    else if (tempJson.type == staticConfig.filtered || tempJson.type == staticConfig.customLink || tempJson.type == staticConfig.customInstituteContent) {
      sqlQuery = "DELETE FROM contentList where menuItemId=?";
      sqlData.push(tempJson.menuItemId);
    }
    else {
      sqlQuery = "DELETE FROM contentList where menuItemId=? and type=?";
      sqlData.push(tempJson.menuItemId, tempJson.type);
    }
    sqlProvider.deleteDynamic(sqlQuery, sqlData).then((sqlData) => {
      resolve();
    });
  });
}


//sql query to insert journal article data in sqlite
export function insertJASql(tempJson) {
  return new Promise((resolve) => {
    var sqlQuery = "INSERT OR REPLACE INTO journalArticleList (url, data, createdAt, updatedAt) VALUES ";
    var sqlParams = "(?,?,?,?)";
    var sqlData = [];
    var dateNow = new Date().getTime();
    sqlData.push(tempJson.url, tempJson.data, dateNow, dateNow);

    sqlProvider.insertDynamic(sqlQuery, sqlParams, sqlData).then((sqlData) => {
      resolve();
    });
  });
}

//sql query to get journal article data from sql
export function getJADataSql(urls) {
  return new Promise((resolve, reject) => {
    var sqlQuery = "SELECT * FROM journalArticleList where url IN ";
    var sqlParams = "(";
    for (i = 0; i < urls.length; i++) {
      if (i == urls.length - 1) {
        sqlParams += "?) LIMIT 1";
      }
      else {
        sqlParams += "?,";
      }
    }

    sqlQuery += sqlParams;
    sqlProvider.getDynamic(sqlQuery, urls).then((data) => {
      resolve(data);
    }).catch((error) => {
      reject(error);
    });
  });
}


export function getContentImage(type) {
  var str;
  str = imageJson.imageRectangleVertical1;
  return str;
}

export function getBgContentImage(type, itemURL) {
  var str;
  str = imageJson.imageRectangleVertical1;
  return str;
}

export function getContentImageSmall(type, itemURL) {
  var str = "";
  if (type == staticConfig.database) {
    str = 'icon-collections-line';
  } else if (type == staticConfig.journal) {
    str = 'icon-journals-line';
  } else if (type == staticConfig.ebook) {
    str = 'icon-ebook-line';
  } else if (type == staticConfig.file) {
    str = 'icon-doc-line'
  } else if (type == staticConfig.link) {
    str = 'icon-link-line';
  } else {
    str = 'icon-collections-line';
  }
  return str;
}

export function getConfigObject(url) {
  return new Promise((resolve) => {
    var configObj = {};
    if (Platform.OS == "ios") {
      resolve(configObj);
    } else {
      if (varProvider.instituteProxyIP) {
        var whitelistedDomainArr = varProvider.whiteListedDomainList ? varProvider.whiteListedDomainList.split(",") : [];
        if (colProvider.isInWhitelistedDomain(url, whitelistedDomainArr) && varProvider.enableProxy && !varProvider.isVPNOptional) {
          configObj["shouldProxy"] = true;
          configObj["proxyIp"] = varProvider.instituteProxyIP;
          configObj["proxyPort"] = varProvider.instituteProxyPort;
          storageProvider.getItem("token").then((tokenValue) => {
            var jwtJson = parseJwt(tokenValue);
            configObj["proxyUsername"] = jwtJson.uId + "_android";
            configObj["proxyPassword"] = tokenValue;
            resolve(configObj);
          });
        } else {
          configObj["shouldProxy"] = false;
          resolve(configObj);
        }

      } else {
        configObj["shouldProxy"] = false;
        resolve(configObj);
      }
    }
  });
}

//function to decode a jwt token
export function parseJwt(token) {
  try {
    var base64Url = token.split('.')[1];
    var base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    return JSON.parse(Base64.atob(base64));
  } catch (err) {
    return { uId: "" };
  }
};

export function getBiblioListSql() {
  return new Promise((resolve, reject) => {

    //sql query to get biblio list
    getBiblioSql().then((data) => {
      resolve(data);
    }).catch((error) => {
      reject();
    });
  });
}

// To fetch menu item list data from sql table
export function getMenuItemListSql() {
  return new Promise((resolve, reject) => {
    //sql query to get menu item list list
    getMenuItemSql().then((data) => {
      resolve(data);
    }).catch((error) => {
      reject();
    });
  });
}

// graph query to fetch menu items from API
export function getMenuItemsGraph() {
  return new Promise((resolve, reject) => {

    var graphQuery = `query {
      getMenuItems{
        msgId
        success
        data{
          id
          sortOrder
          containsContent
          type
          title
          filters
          pubAPIFilter
          childMenuItems{
            id
            sortOrder
            containsContent
            type
            title
            filters
            pubAPIFilter
          }
        }
      }
    }`;
    var graphHeader = {
    };
    var graphData = {
    };

    apiProvider.executeQuery(graphQuery, graphHeader, graphData).then((result) => {
      if (result["data"]["getMenuItems"]["success"]) {
        var resultData = result["data"]["getMenuItems"]["data"];
        deleteMenuItemListSql().then(() => {
          insertMenuItemListSql(resultData).then((numOfRows) => {
            getMenuItemListSql().then((resData) => {
              resolve(resData);
            });
          });
        })
      }
      else {
        let error = { success: false, msg: result["data"]["getMenuItems"]["msg"] }
        reject(error);
      }
    }).catch((error) => {
      reject(error);
    });
  });
}

//graphql query to get biblo content list
export function getBiblioListGraph() {
  return new Promise((resolve, reject) => {
    var graphQuery = `query {
      getBiblioList{
        msgId
        success
        data{
          type
          title
          count
        }
      }
    }`;
    var graphHeader = {
    };
    var graphData = {
    };

    apiProvider.executeQuery(graphQuery, graphHeader, graphData).then((result) => {
      if (result["data"]["getBiblioList"]["success"]) {
        var resultData = result["data"]["getBiblioList"]["data"];
        deleteBiblioListSql().then(() => {
          insertBiblioListSql(resultData).then((numOfRows) => {
            getBiblioListSql().then((resData) => {
              resolve(resData);
            });
          });
        })
      }
      else {
        let error = { success: false, msg: result["data"]["getBiblioList"]["msg"] }
        reject(error);
      }
    }).catch((error) => {
      reject(error);
    });
  });
}

// to configure and update proxy details in android vpn
export function updateProxyDetailsForAndroid(shouldConfigure) {
  return new Promise(async (resolve) => {
    const shouldCheckVPN = await useShouldCheckVPNFlag();
    if (shouldCheckVPN) {
      if (shouldConfigure) {
        storageProvider.getItem("token").then(async (tokenValue) => {
          if (tokenValue) {
            var jwtJson = parseJwt(tokenValue);
            var proxyUser = jwtJson.uId + "_android";
            var basicAuth = proxyUser + ":" + tokenValue;
            var base64Auth = Base64.btoa(basicAuth);
            let aShouldUseNetworkDNS = await storageProvider.getItem("networkDNS");
            let shouldUseNetworkDNS = (aShouldUseNetworkDNS == "true");
            let didConfig = await VPNModule.configureVPN(varProvider.instituteProxyIP, varProvider.instituteProxyPort, base64Auth, varProvider.whiteListedDomainList.split(","), shouldUseNetworkDNS);
            resolve(didConfig);
          }
        });
      } 
      // else {
      //   var isVPNConfigured = await VPNModule.isVPNConfigured();
      //   if (isVPNConfigured) {
      //     console.log("=======222222")
      //     let didConfig = await updateProxyDetailsForAndroid(true);
      //     resolve(didConfig);
      //   }
      // }
    }
  });
}

export function stopProxyVPN() {
  // VPNModule.stopVPN();
}

// to configure and update proxy details in ios vpn
export async function updateProxyDetailsForIos(shouldAutomaticallyAdd) {
  const shouldCheckVPN = await useShouldCheckVPNFlag();
  if (shouldCheckVPN) {
    var tokenValue = await storageProvider.getItem("token")
    var jwtJson = parseJwt(tokenValue);
    var proxyUser = jwtJson.uId + "_ios";
    var proxyDetail = {
      "proxyServer": varProvider.instituteProxyIP,
      "proxyPort": varProvider.instituteProxyPort,
      "proxyUser": proxyUser
    };
    return NativeReachabilityModule.updateProxyDetailAndToken(tokenValue, varProvider.whiteListedDomainList.split(","), proxyDetail, false, shouldAutomaticallyAdd);
  } else {
    return new Promise((resolve) => {
      resolve(false);
    });
  }
}

export function getInitialCurrentTypeArr(currentType) {
  let currentTypeArr = [];
  if (currentType == staticConfig.database) {
    currentTypeArr.push(staticConfig.database)
  } else if (currentType == staticConfig.journal) {
    currentTypeArr.push(staticConfig.journal)
  } else if (currentType == staticConfig.ebook) {
    currentTypeArr.push(staticConfig.ebook)
  } else if (currentType == staticConfig.customInstituteContent || currentType == staticConfig.filtered || currentType == staticConfig.customLink) {
  }
  return currentTypeArr;
}

export function getFacetsType(currentType) {
  let facetsType = [];
  if (currentType == staticConfig.database) {
    facetsType.push(staticConfig.Publisher);
  } else if (currentType == staticConfig.journal) {
    facetsType.push(staticConfig.Publisher);
    facetsType.push(staticConfig.Subject);
  } else if (currentType == staticConfig.ebook) {
    facetsType.push(staticConfig.Publisher);
  } else if (currentType == staticConfig.customInstituteContent || currentType == staticConfig.filtered) {
    facetsType.push(staticConfig.Publisher);
    facetsType.push(staticConfig.Subject);
    facetsType.push(staticConfig.Type);
  } else if (currentType == staticConfig.customLink) {
    facetsType.push(staticConfig.Type);
  }
  return facetsType;
}

export const createDataArray = (list, subjectName, publisherName, typeName) => {
  try {
    const removeTypename = (obj) => {
      if (Array.isArray(obj)) {
        return obj.map((item) => removeTypename(item));
      } else if (obj !== null && typeof obj === 'object') {
        const newObj = {};
        for (const key in obj) {
          if (key !== '__typename') {
            newObj[key] = removeTypename(obj[key]);
          }
        }
        return newObj;
      }
      return obj;
    };

    const customOrder = ["type", "publisher", "subject"];

    // Remove __typename from the original facetsList
    const cleanedList = removeTypename(list);

    // Sort the keys based on the custom order
    const sortedKeys = customOrder.filter(key => cleanedList[key]);

    // Create the data array with the cleaned and sorted list
    const dataArray = sortedKeys?.map((key) => {
      const data = Array.isArray(cleanedList[key]) ? cleanedList[key] : [];
      return {
        key: key,
        data: data?.map((item) => ({ ...item, isSelected: checkData(key, item, subjectName, publisherName, typeName) ? true : false })),
      };
    });
    return dataArray;
  } catch (error) {
    // console.log('error', error);
  }
};

function checkData(key, item, subjectName, publisherName, typeName) {
  if (key == "publisher") {
    return publisherName.includes(item.publisherName)
  } else if (key == "subject") {
    return subjectName.includes(item.subjectName)
  } else if (key == 'type') {
    return typeName.includes(item.type)
  }
}

export function renderFacetItemTitle(title) {
  if (title == staticConfig.database) {
    return translate("DATABASES")
  } else if (title == staticConfig.journal) {
    return translate("JOURNALS")
  } else if (title == staticConfig.ebook) {
    return translate("EBOOKS")
  } else if (title == staticConfig.link) {
    return translate("LINKS")
  } else if (title == staticConfig.file) {
    return translate("FILES")
  }
}

export function isValidDOI(doi) {
  const doiRegex = /^10\.\d{4,9}\/[-._;()/:A-Z0-9]+$/i;

  if (typeof doi !== 'string') {
    return false;
  }

  const trimmedDOI = doi.trim().toLowerCase();

  return doiRegex.test(trimmedDOI);
}

export function formattedDates() {
  // Function to get a formatted date in "YYYY-MM-DDTHH:mm:ss" format
  const getFormattedDate = (year, month = 1, day = 1, hours = 0, minutes = 0, seconds = 0) => {
    return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}T${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "00")}`;
  }

  // Get the current date
  const currentDate = new Date();
  const currentYear = currentDate.getFullYear();
  const currentMonth = currentDate.getMonth() + 1; // Months are 0-indexed
  const currentDay = currentDate.getDate(); // Current day of the month

  const lastMonthStart = new Date(currentYear, currentMonth - 2, currentDay);
  const lastMonthEnd = new Date(currentYear, currentMonth - 1, currentDay);

  // Calculate start date for last six months
  const lastSixMonthsStart = new Date(currentYear, currentMonth - 7, currentDay);
  const lastSixMonthsEnd = new Date(currentYear, currentMonth - 1, currentDay);

  // Set the end time to 11:59:59 PM
  lastSixMonthsEnd.setHours(23, 59, 59);

  // Generate time ranges
  const timeRanges = {
    1: {
      start: getFormattedDate(lastMonthStart.getFullYear(), lastMonthStart.getMonth() + 1, lastMonthStart.getDate()),
      end: getFormattedDate(lastMonthEnd.getFullYear(), lastMonthEnd.getMonth() + 1, lastMonthEnd.getDate(), 23, 59, 59)
    },
    2: {
      start: getFormattedDate(lastSixMonthsStart.getFullYear(), lastSixMonthsStart.getMonth() + 1, lastSixMonthsStart.getDate()),
      end: getFormattedDate(lastSixMonthsEnd.getFullYear(), lastSixMonthsEnd.getMonth() + 1, lastSixMonthsEnd.getDate(), 23, 59, 59)
    },
    3: {
      start: getFormattedDate(currentYear, 1, 1),
      end: getFormattedDate(currentYear, 12, 31, 23, 59, 59) // Optional: end of the year
    },
    4: {
      start: getFormattedDate(currentYear - 5, 1, 1),
      end: getFormattedDate(currentYear - 5, 12, 31, 23, 59, 59) // Optional: end of the year
    },
    5: {
      start: getFormattedDate(currentYear - 10, 1, 1),
      end: getFormattedDate(currentYear - 10, 12, 31, 23, 59, 59) // Optional: end of the year
    },
    6: {
      start: getFormattedDate(currentYear - 11, 1, 1),
      end: getFormattedDate(currentYear - 11, 12, 31, 23, 59, 59) // Optional: end of the year
    }
  };
  return timeRanges;
}


export const oaEnablefunc = (oaEnableToggle) => {
  return new Promise(async (resolve, reject) => {
    var graphQuery = `mutation setUserPreferences($isAICurateEnabled: Boolean){
          setUserPreferences(isAICurateEnabled:$isAICurateEnabled){
           data {
                isAICurateEnabled
            }
          success
          msgId
          msg
          }
         }`;

    var graphHeader = {};
    var graphData = { "isAICurateEnabled": oaEnableToggle };
    var otherData = {};
    apiProvider.executeMutation(graphQuery, graphHeader, graphData, otherData, false, true).then(result => {
      varProvider.isAICurateEnabled = result["data"]['setUserPreferences']['data']['isAICurateEnabled'];
      resolve(result)
    }).catch(error => {
      reject(error)
    });
  })
}