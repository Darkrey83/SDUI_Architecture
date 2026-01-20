import * as apiProvider from './ApiProvider';
import * as varProvider from '../utils/VarProvider';
import AsyncStorage from '@react-native-async-storage/async-storage';
import defaultJson from '../config/defaultJson.json'
import RNFetchBlob from 'rn-fetch-blob';
import config from '../config/config';
import staticConfig from '../config/staticConfig';
import * as conProvider from '../utils/ConProvider';
import * as MyOrderUtils from '../utils/MyOrderUtils';
import * as storageProvider from '../utils/StorageProvider';
import env from 'react-native-config'
import Base64 from './Base64';

function sduiDataMapper(content, res) {
  const mapper = content['dataSource']['dataMapper'];
  let arrayMapper = mapper && mapper['arrayMapper'] ? mapper['arrayMapper'].split('.') : undefined;
  const _ = require('lodash');
  var data = JSON.parse(JSON.stringify(res));

  if (arrayMapper) {
    for (let ele of arrayMapper) {
      data = data[ele];
    }
  }
  let elementMapper = mapper && mapper['elementMapper'] ? mapper['elementMapper'] : undefined;
  for (let index = 0; index < data?.length; index++) {
    let currentData = data[index];
    let finalData = {};
    if (elementMapper) {
      let keys = Object.keys(elementMapper);

      for (let key of keys) {
        if (elementMapper[key]['key']) {
          const nestedKeys = elementMapper[key]['key'].split('.');
          let currentEleData = currentData;
          for (let eleKey of nestedKeys) {
            currentEleData = currentEleData[eleKey];
          }

          finalData[key] = currentEleData;
        } else {
          finalData[key] = elementMapper[key]['defaultValue'] ? elementMapper[key]['defaultValue'] : undefined;
        }
      }
    }
    data[index] = finalData;
    if (!('type' in finalData)) {
      finalData['type'] = currentData.type; // PURPOSE:to send type if not exist in finalData for widget analytics
    }
  }
  return data;
}

export function buildDataSource(content, libLinks) {
  return new Promise(async (resolve, reject) => {
    const dataSourceType = content['dataSource'] && content['dataSource']['type'] ? content['dataSource']['type'] : 'FIXED';
    if (dataSourceType == 'INTERNAL') {
      if (content['dataSource']["internalApiId"] == "getEResourcesContentofMenuItemForUser") {
        getContentListGraph(content).then((res) => {
          resolve(sduiDataMapper(content, res))
        }).catch((error) => {
          reject("error");
        });
      } else if (content['dataSource']["internalApiId"] == "getMenuItems") {
        getMenuItemsGraph(content).then((res) => {
          resolve(sduiDataMapper(content, res))
        }).catch((error) => {
          reject("error");
        });
      } else if (content['dataSource']["internalApiId"] == "getLibraryRecommends") {
        resolve(sduiDataMapper(content, libLinks))
      } else if (content['dataSource']["internalApiId"] == "getContentItemsofMenuItemforUser") {
        getContentItemsofMenuItemforUser(content).then((res) => {
          resolve(sduiDataMapper(content, res))
        }).catch((error) => {
          reject("error");
        });
      } else if (content['dataSource']['internalApiId'] == "getDataFromWebhook") {
        getWebHookDataGraph(content).then((res) => {
          resolve(sduiDataMapper(content, res))
        }).catch((error) => {
          reject("error");
        });
      } else if (content['dataSource']['internalApiId'] == "getInstituteContent") {
        getSearchContentListGraph(content).then((res) => {
          resolve(sduiDataMapper(content, res))
        }).catch((error) => {
          reject("error");
        });
      } else if (content['dataSource']['internalApiId'] == "getOrderHistoryPPA") {
        let showReprintDesk = MyOrderUtils.showReprintDeskUI(); //check where reprintdesk service is enabled or not
        if (showReprintDesk) {
          getOrderHistoryPPAGraph(content).then((res) => {
            resolve(res)
          }).catch((error) => {
            reject("error");
          });
        } else {
          resolve([])
        }
      } else if (content['dataSource']['internalApiId'] == "oacontent") {
        getOAContentList(content).then((res) => {
          resolve(res)
        }).catch((error) => {
          reject(error);
        });
      }
      else {
        reject("error");
      }

    } else if (dataSourceType == 'otherApi') {
      var url = content.dataSource["apiUrl"]
      fetch(url, {
        method: 'GET'
      })
        .then((response) => response.json())
        .then((responseJson) => {
          // console.log("responseJson", responseJson);
          const mapper = content['dataSource']['mapper'];
          let arrayMapper = mapper && mapper['arrayMapper'] ? mapper['arrayMapper'].split('.') : undefined;
          var data = responseJson;
          for (let ele of arrayMapper) {
            data = data[ele];
          }

          for (let index = 0; index < data.length; index++) {
            let currentData = data[index];
            let finalData = {};
            let elementMapper = mapper && mapper['elementMapper'] ? mapper['elementMapper'] : undefined;

            if (elementMapper) {
              let keys = Object.keys(elementMapper);

              for (let key of keys) {
                finalData[key] = elementMapper[key]['key'] ? currentData[elementMapper[key]['key']] ? currentData[elementMapper[key]['key']] : elementMapper[key]['defaultValue'] : elementMapper[key]['defaultValue'] ? elementMapper[key]['defaultValue'] : undefined;
              }
            }
            data[index] = finalData;
            // console.log("finalData")
            // console.log(finalData)
          }
          resolve(data);
        })
        .catch((error) => {
          // console.log(error);
          // reject(error);
        });

    } else if (dataSourceType == 'FIXED') {
      let data = content['dataSource'] && content['dataSource']['fixedData'] ? content['dataSource']['fixedData'] : [];
      resolve(data)
    } else {
      resolve("error")
    }
  })
}

//graphql query to get SDUI Structure JSON 
export function getSDUIStructureJSON(instituteID, flag) {
  return new Promise((resolve, reject) => {
    var graphQuery = `query ($instituteId: ID, $version: String){
      getSDUIStructureJSON (instituteId: $instituteId, version: $version){
      msg
      msgId
      success
      data{
        json
      }
    }
  }`;
    var graphHeader = {
    };
    var graphData = {
      instituteId: instituteID,
      version: "v2"
    };
    var otherData = {};

    apiProvider.executeQuery(graphQuery, graphHeader, graphData, otherData, flag).then(async (result) => {
      if (result["data"]["getSDUIStructureJSON"]["success"]) {
        let resdata = result["data"]["getSDUIStructureJSON"]["data"];
        if (resdata) {
          resolve(resdata.json);
        }
      } else {
        reject("error");
      }
    }).catch((error) => {
      reject("error");
    });
  });
}

export function checkSDUIJson(isInstituteSwitch, flag) {
  var _ = require('lodash');
  var newJson;
  var oldJson;
  AsyncStorage.multiGet(["homeSDUIJson", "isLoggedIn", "instituteId"]).then((values) => {
    const insId = values[2][1] && flag ? values[2][1] : varProvider.instituteId;
    getSDUIStructureJSON(insId, flag).then((data) => {
      newJson = defaultJson
      if (values[1][1]) {
        oldJson = values[0][1] ? JSON.parse(values[0][1]) : defaultJson;
      } else {
        oldJson = defaultJson;
      }
      if (newJson && !(_.isEqual(newJson, oldJson))) {
        if (varProvider.sduiObserver) {
          let data = {
            "isNew": true,
            "json": JSON.parse(JSON.stringify(newJson)),
            "isInstituteSwitch": isInstituteSwitch
          }
          varProvider.sduiObserver.next(data);
        }
      } else {
        if (varProvider.sduiObserver) {
          let data = {
            "isNew": false,
            "json": JSON.parse(JSON.stringify(oldJson)),
            "isInstituteSwitch": isInstituteSwitch
          }
          varProvider.sduiObserver.next(data);
        }
      }
      if (values[1][1]) {
        AsyncStorage.setItem("homeSDUIJson", JSON.stringify(newJson));
      }
    }).catch((error) => {
      if (values[1][1]) {
        oldJson = values[0][1] ? JSON.parse(values[0][1]) : defaultJson;
      } else {
        oldJson = defaultJson;
      }
      if (varProvider.sduiObserver) {
        let data = {
          "isNew": false,
          "json": JSON.parse(JSON.stringify(oldJson)),
          "isInstituteSwitch": isInstituteSwitch
        }
        varProvider.sduiObserver.next(data);
      }
    })
  })
}


export function gets3ContentType(url) {
  return new Promise((resolve, reject) => {
    RNFetchBlob.fetch('GET', url, {
    }).then(async (res) => {
      const content = res["respInfo"]["respType"];
      resolve(content)
    }).catch((errorMessage, statusCode) => {
      // error handling
      resolve("error")
    })
  })
}

export function getContentItemsofMenuItemforUser(content) {
  return new Promise((resolve, reject) => {
    var graphQuery = `query ($menuItemId: ID!, $keyword: String, $contentType: ContentType $orderBy: CustomContentOrderByInput!, $first: Int!, $skip: Int!) {
      getContentItemsofMenuItemforUser(menuItemId: $menuItemId, keyword: $keyword, contentType: $contentType, orderBy: $orderBy, first: $first, skip: $skip){
        success
        msg
        msgId
        data{
            id
            type
            title
            url
            imageUrl
            createdAt
            updatedAt
            description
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
                issn
                eissn
                isbn
                eisbn
                updatedAt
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
    var graphData = content["dataSource"]["apiParams"];
    var graphHeader = {
    };
    apiProvider.executeQuery(graphQuery, graphHeader, graphData).then((result) => {
      if (result["data"]["getContentItemsofMenuItemforUser"]["success"]) {
        var resultData = result["data"]["getContentItemsofMenuItemforUser"]["data"];
        //if filter is applied then convert the graph response to sql format response
        //so that content screen code remains unchanged
        convertContentToSqlFormat(resultData).then((sqlFormatData) => {
          resolve(sqlFormatData);
        });
      }
      else {
        var msgId = result["data"]["getContentItemsofMenuItemforUser"]["msgId"];
        reject("error");
      }
    }).catch((error) => {
      reject("error");
    });
  });
}


//graphql query to get content list
export function getContentListGraph(content) {
  return new Promise((resolve, reject) => {
    var graphQuery = `query ($menuItemId: ID!, $orderBy: InstituteContentOrderByInput, $first: Int, $skip: Int, $where: InstituteContentWhereInput) {
      getEResourcesContentofMenuItemForUser(menuItemId: $menuItemId, orderBy: $orderBy, first: $first, skip: $skip, where: $where) {
          data {
              id
              libTitle
              libUrl
              libDescription
              libCoverImage
              type
              isLottieEnabled
              pubAPICreds {
                  id
                  type {
                      id
                  }
              }
              multiUrls {
                  id
                  url
                  resourceGroup {
                      id
                      name
                  }
              }
              content {
                  id
                  type
                  issn
                  eissn
                  isbn
                  eisbn
                  publisher {
                      id
                      name
                  }
                  updatedAt
                  s3ImageVersion
              }
              createdAt
              updatedAt
          }
          success
          msgId
          msg
      }
  }`;
    var graphData = content["dataSource"]["apiParams"];
    var graphHeader = {
    };
    apiProvider.executeQuery(graphQuery, graphHeader, graphData).then((result) => {

      if (result["data"]["getEResourcesContentofMenuItemForUser"]["success"]) {
        var resultData = result["data"]["getEResourcesContentofMenuItemForUser"]["data"];
        //if filter is applied then convert the graph response to sql format response
        //so that content screen code remains unchanged
        convertContentToSqlFormat(resultData).then((sqlFormatData) => {
          resolve(sqlFormatData);
        });
      }
      else {
        var msgId = result["data"]["getEResourcesContentofMenuItemForUser"]["msgId"];
        reject("error");
      }
    }).catch((error) => {
      reject("error");
    });
  });
}

export function getOAContentList(content) {
  return new Promise((resolve, reject) => {
    storageProvider.getItem('token').then(async tokenValue => {
      let url = config.oaAccessBaseUrl + config.oaAccessList;
      let bodyData = content["dataSource"]["apiParams"];
      var header = {
        'X-Language': apiProvider.getLocales(),
        'Content-Type': 'application/json',
      };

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
          if (responseJson.success == true) {
            if (responseJson.data)
              resolve(responseJson?.data);
          } else {
            if (responseJson.success == false) {
              if (responseJson.msgId === "USERPROFILE101") {
                resolve("USERPROFILE101");
              } else if (responseJson.msgId === "USERPROFILING100") {
                resolve("USERPROFILING100");
              } else {
                reject("error");
              }
            }
          }

        })
        .catch(error => {
          reject("error");
        })
    })
  })
}
//graphql query to get content list
export function getSearchContentListGraph(content) {
  return new Promise((resolve, reject) => {
    var graphQuery = `query($where: InstituteContentWhereInput!, $orderBy: InstituteContentOrderByInput, $first: Int, $skip: Int) {
      getInstituteContent(where: $where, orderBy: $orderBy, first: $first, skip: $skip) {
       data {
       id
       libTitle
       libUrl
       libDescription
       libCoverImage
       isLottieEnabled
      type
      pubAPICreds {
       id
       type {
        id
         }
       }
       multiUrls {
       id
       url
      resourceGroup {
       id
       name
       }
      }
       content {
       id
       type
       issn
       eissn
       isbn
       eisbn
       publisher {
       id
       name
      }
      updatedAt
      s3ImageVersion
      }
      createdAt
      updatedAt
        }
        success
        msgId
        msg
        }
      }`;
    var graphHeader = {
    };
    var graphData = content["dataSource"]["apiParams"];
    apiProvider.executeQuery(graphQuery, graphHeader, graphData).then((result) => {
      if (result["data"]["getInstituteContent"]["success"]) {
        var resultData = result["data"]["getInstituteContent"]["data"];
        //if filter is applied then convert the graph response to sql format response
        //so that content screen code remains unchanged
        convertContentToSqlFormat(resultData).then((sqlFormatData) => {
          resolve(sqlFormatData);
        });
      }
      else {
        var msgId = result["data"]["getInstituteContent"]["msgId"];
        reject("error");
      }
    }).catch((error) => {
      reject("error");
    });
  });
}

//graphql query to get content list
export function getWebHookDataGraph(content) {
  return new Promise((resolve, reject) => {
    var graphQuery = `query getDataFromWebhook($event: String!, $instituteId: ID!, $secret: String, $webhookId: ID!, $data: DataInputForGetDataFromWebhook) {
        getDataFromWebhook(event: $event, instituteId: $instituteId, secret: $secret, webhookId: $webhookId, data: $data) {
          data
          success
          msgId
           msg
         }
    }`;
    var graphHeader = {
    };
    var graphData = content["dataSource"]["apiParams"];
    apiProvider.executeQuery(graphQuery, graphHeader, graphData).then((result) => {
      if (result["data"]["getDataFromWebhook"]["success"]) {
        var resultData = result["data"]["getDataFromWebhook"]["data"];
        let tempData = JSON.parse(JSON.stringify(resultData));
        resolve(tempData);
      }
      else {
        var msgId = result["data"]["getDataFromWebhook"]["msgId"];
        reject("error");
      }
    }).catch((error) => {
      reject("error");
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
          childMenuItems{
            id
            sortOrder
            containsContent
            type
            title
            filters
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

        let finalMenuItems = convertMenuItemResponse(resultData);
        resolve(finalMenuItems)
      }
      else {
        let error = { success: false, msg: result["data"]["getMenuItems"]["msg"] }
        reject("error");
      }
    }).catch((error) => {
      reject("error");
    });
  });
}

export function getOrderHistoryPPAGraph(content) {
  return new Promise((resolve, reject) => {
    var graphData = content["dataSource"]["apiParams"];
    graphData = { "ppaConfigId": varProvider.PPAConfig.id, ...graphData }
    var graphQuery = `query ($ppaConfigId: Int!, $searchKeyword: String, $ppaOrderId: Int, $ppaType: MasterPPAConfigServiceName, $byDate: OrderHistoryPpaByData, $orderby: OrderHistoryPPAOrderBy, $skip: Int, $take: Int) {
      getOrderHistoryPPA(
        ppaConfigId: $ppaConfigId
        searchKeyword: $searchKeyword
        ppaOrderId: $ppaOrderId
        orderby: $orderby
        skip: $skip
        take: $take
        ppaType: $ppaType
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
    apiProvider.executeQuery(graphQuery, graphHeader, graphData).then((result) => {
      var resultData = result["data"]["getOrderHistoryPPA"]["data"];
      resolve(resultData);
    }).catch((error) => {
      reject(error);
    });
  });
}

function convertMenuItemResponse(json) {
  const menuItems = [];
  for (let index = 0; index < json.length; index++) {
    let menuItem = JSON.parse(JSON.stringify(json[index]));
    menuItem.imageUrl = null;
    let titleHash = Base64.btoa(unescape(encodeURIComponent(menuItem.title)));
    titleHash = encodeURIComponent(titleHash);
    menuItem.url = `${env.DEEPLINK_URL}/browse/e-resource/${titleHash}/${menuItem.type}/${menuItem.id}`;
    if (menuItem.containsContent) {
      menuItems.push(menuItem);
    }
    if (menuItem.childMenuItems && menuItem.childMenuItems.length > 0) {
      for (let childIndex = 0; childIndex < menuItem.childMenuItems.length; childIndex++) {
        let childMenuItem = menuItem.childMenuItems[childIndex];
        childMenuItem.imageUrl = null;
        let titleHash = Base64.btoa(unescape(encodeURIComponent(childMenuItem.title)));
        titleHash = encodeURIComponent(titleHash);
        childMenuItem.url = `${env.DEEPLINK_URL}/browse/e-resource/${titleHash}/${childMenuItem.type}/${childMenuItem.id}`;

        if (childMenuItem.containsContent) {
          menuItems.push(childMenuItem);
        }
      }
    }
  }
  return menuItems;
}

function convertContentToSqlFormat(data) {
  return new Promise((resolve) => {
    var responseArr = getSqlFormatData(data);
    resolve(responseArr);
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

// to create a json that it is simliar to what we will get from sqlite table
function getSqlFormatData(data) {
  const _ = require('lodash');
  // Shallow copy
  var tempSDUIData = JSON.parse(JSON.stringify(data));
  var contentUpdatedAt = null;
  var tempData;
  for (var i = 0; i < data.length; i++) {
    // Adding constion for LINK and FILE type content
    if (data[i].type == staticConfig.link || data[i].type == staticConfig.file) {
      type = data[i]["type"];
      cid = data[i]["id"];
      url = data[i].url;
      contentUpdatedAt = new Date(data[i]["updatedAt"]).getTime()
      if (data[i]["imageUrl"]) {
        tempSDUIData[i]["libCoverImage"] = data[i]["imageUrl"];
      } else {
        tempSDUIData[i]["libCoverImage"] = loadContentImageFast(null, null, type, cid, null, contentUpdatedAt, null)
      }
    } else if (data[i].type == staticConfig.instituteContent) {
      tempData = data[i]["instituteContent"];
      if (tempData["pubAPICreds"]) {
        tempSDUIData[i]['instituteContent']['libUrl'] = generatePubApiUrl(tempData["id"], tempData["pubAPICreds"]["type"]["id"]);
      }
      if (tempData["content"]["updatedAt"]) {
        contentUpdatedAt = new Date(tempData["content"]["updatedAt"]).getTime()
      }
      tempSDUIData[i]['instituteContent']['libCoverImage'] = loadContentImageFast(tempData["content"]["issn"], tempData["content"]["eissn"], tempData["content"]["type"], tempData["content"]["id"], tempData["libCoverImage"], contentUpdatedAt, tempData["content"]["isbn"], tempData["content"]["eisbn"], tempData["content"]["s3ImageVersion"]);
    } else {
      tempData = data[i];
      if (tempData["pubAPICreds"]) {
        tempSDUIData[i]['libUrl'] = generatePubApiUrl(tempData["id"], tempData["pubAPICreds"]["type"]["id"]);
      }
      if (tempData["content"]["updatedAt"]) {
        contentUpdatedAt = new Date(tempData["content"]["updatedAt"]).getTime()
      }
      tempSDUIData[i]["libCoverImage"] = loadContentImageFast(tempData["content"]["issn"], tempData["content"]["eissn"], tempData["content"]["type"], tempData["content"]["id"], tempData["libCoverImage"], contentUpdatedAt, tempData["content"]["isbn"], tempData["content"]["eisbn"], tempData["content"]["s3ImageVersion"]);
    }
  }
  return tempSDUIData
}


function loadContentImageFast(issn, eissn, contentType, cid, libCoverImage, contentUpdatedAt, isbn, eisbn, s3ImageVersion) {
  var url;
  if (contentType == staticConfig.database) {
    if (libCoverImage === null) {
      url = config.coverUrl + contentType.toLowerCase() + "/" + cid + (s3ImageVersion ? "_v" + s3ImageVersion : "") + (contentUpdatedAt ? "?v=" + contentUpdatedAt : "");
    } else {
      url = libCoverImage;
    }
  }
  else if (contentType == staticConfig.link || contentType == staticConfig.file) {
    url = config.s3AppSettingBucket + "institute/" + varProvider.currentInstituteId + "/contentItem/contentitem_" + cid + (s3ImageVersion ? "_v" + s3ImageVersion : "") + (contentUpdatedAt ? "?v=" + contentUpdatedAt : "");
  }
  else if (contentType == staticConfig.journal) {
    if (issn) {
      url = config.coverUrl + contentType.toLowerCase() + "/" + issn + (s3ImageVersion ? "_v" + s3ImageVersion : "") + ".jpg" + (contentUpdatedAt ? "?v=" + contentUpdatedAt : "");
    } else if (eissn) {
      url = config.coverUrl + contentType.toLowerCase() + "/" + eissn + (s3ImageVersion ? "_v" + s3ImageVersion : "") + ".jpg" + (contentUpdatedAt ? "?v=" + contentUpdatedAt : "");
    } else {
      url = conProvider.getContentImage(contentType);
    }
  } else {
    if (isbn) {
      url = config.coverUrl + contentType.toLowerCase() + "/" + isbn + (s3ImageVersion ? "_v" + s3ImageVersion : "") + ".jpg" + (contentUpdatedAt ? "?v=" + contentUpdatedAt : "");
    } else if (eisbn) {
      url = config.coverUrl + contentType.toLowerCase() + "/" + eisbn + (s3ImageVersion ? "_v" + s3ImageVersion : "") + ".jpg" + (contentUpdatedAt ? "?v=" + contentUpdatedAt : "");
    } else {
      url = conProvider.getContentImage(contentType);
    }
  }
  return url;
}


