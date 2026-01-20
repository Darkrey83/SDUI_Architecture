import config from '../config/config';
import * as apiProvider from './ApiProvider';
import * as varProvider from './VarProvider';
import * as setProvider from './SetProvider';
import * as storageProvider from './StorageProvider';
import AsyncStorage from '@react-native-async-storage/async-storage';

export function getUserProfile() {
  return new Promise((resolve, reject) => {
    //graphql query to get user profile
    getUserProfileGraph().then((data) => {
      var instituteId = "", instituteName = "", usagePolicy = "", usagePolicyDate = "", userStatus = "", allowedSwitch = "NONE";
      var firstName = "", lastName = "", privacyPolicyAcceptDate = "", termsOfServiceAcceptDate = "", userCreateDate = "", chatRestoreId = "", accountId = "", expiry = "";
      varProvider.userId = data["id"];
      if (data["institute"]) {
        instituteId = data["institute"]["id"] ? data["institute"]["id"] : "";
        instituteName = data["institute"]["instituteName"] ? data["institute"]["instituteName"] : "";
        usagePolicy = data["institute"]["usagePolicy"] ? data["institute"]["usagePolicy"] : "";
        usagePolicyDate = data["institute"]["usagePolicyDate"] ? data["institute"]["usagePolicyDate"] : "";
        userStatus = data["userStatus"] ? data["userStatus"] : "";
        varProvider.currentInstituteId = instituteId;
        varProvider.currentInstituteName = instituteName;
        varProvider.currentUserStatus = userStatus;
        varProvider.currentCountry = data["institute"]["country"] ? data["institute"]["country"] : "";
      }
      if (data["associatedAccount"]) {
        firstName = data["associatedAccount"]["firstName"] ? data["associatedAccount"]["firstName"] : "";
        lastName = data["associatedAccount"]["lastName"] ? data["associatedAccount"]["lastName"] : "";
        allowedSwitch = data["associatedAccount"]["allowedSwitch"] ? data["associatedAccount"]["allowedSwitch"] : "NONE";
        privacyPolicyAcceptDate = data["associatedAccount"]["privacyPolicyAcceptDate"] ? data["associatedAccount"]["privacyPolicyAcceptDate"] : "";
        termsOfServiceAcceptDate = data["associatedAccount"]["tosAcceptDate"] ? data["associatedAccount"]["tosAcceptDate"] : "";
        userCreateDate = data["associatedAccount"]["createdAt"] ? data["associatedAccount"]["createdAt"] : "";
        chatRestoreId = data["associatedAccount"]["supportRestoreID"] ? data["associatedAccount"]["supportRestoreID"] : "";
        accountId = data["associatedAccount"]["id"] ? data["associatedAccount"]["id"] : "";
      }
      if (data["userProfile"]) {
        varProvider.isProfessionSelected = data["userProfile"]["isProfessionSelected"] ? data["userProfile"]["isProfessionSelected"] : false;
        varProvider.isSubFieldSelected = data["userProfile"]["isSubFieldSelected"] ? data["userProfile"]["isSubFieldSelected"] : false;
        varProvider.isOAEnabled = data["userProfile"]["isOAEnabled"] ? data["userProfile"]["isOAEnabled"] : false;
        varProvider.isAICurateEnabled = data["userProfile"]["isAICurateEnabled"] ? data["userProfile"]["isAICurateEnabled"] : false;
      }
      varProvider.userCategory = data["userCategory"] ? JSON.stringify(data["userCategory"]) : "";
      expiry = data["expiry"] ? data["expiry"] : "";
      // Refiner sdk Identify user traits
      // console.log("getUserProfileGraph===========>", JSON.stringify(data, null, 2))
      AsyncStorage.multiSet([
        ["firstName", firstName],
        ["lastName", lastName],
        ["allowedSwitch", allowedSwitch],
        ["userId", data["id"]],
        ["verifyEmail", data["verifyEmail"] ? data["verifyEmail"].toString() : ""],
        ["promptUserCategorySelection", data["promptUserCategorySelection"] ? data["promptUserCategorySelection"].toString() : ""],
        ["email", data["email"] ? data["email"] : ""],
        ["userStatus", userStatus],
        ["usagePolicyAcceptDate", data["usagePolicyAcceptDate"] ? data["usagePolicyAcceptDate"] : ""],
        ["instituteId", instituteId],
        ["instituteName", instituteName],
        ["insUsagePolicy", usagePolicy],
        ["insUsagePolicyDate", usagePolicyDate],
        ["privacyPolicyAcceptDate", privacyPolicyAcceptDate],
        ["termsOfServiceAcceptDate", termsOfServiceAcceptDate],
        ["userCreateDate", userCreateDate],
        ["accountId", accountId],
        ["chatRestoreId", chatRestoreId],
        ["expiry", expiry],
        ["userCategory", data["userCategory"] ? JSON.stringify(data["userCategory"]) : ""],
        ["refinerId", data["refinerId"]]
      ], (err) => {
        // console.log("multiset error");
        // console.log(err);
      });

      if (data["associatedAccount"] && data["associatedAccount"]["users"] && data["associatedAccount"]["users"].length != 0) {
        var resultData = data["associatedAccount"];
        resultData["currentUserId"] = data["id"];
        resultData["currentUserStatus"] = varProvider.currentUserStatus;
        setProvider.insertUserUniversitySql(resultData).then(() => {
          resolve(resultData["users"]);
        });
      } else {
        resolve();
      }
      varProvider.checkifUserProfileAPIUpdated?.next()
    }).catch((error) => {
      reject(error);
    });
  });
}

//graphql query to get user profile
export function getUserProfileGraph() {
  return new Promise((resolve, reject) => {
    var graphQuery = `query getUserProfile($version: String) {
      getUserProfile(version: $version){
        success
        msg
        msgId
        __typename
        data{
          id
          verifyEmail
          email
          usagePolicyAcceptDate
          userStatus
          promptUserCategorySelection
          refinerId
          userProfile {
              isProfessionSelected
              isSubFieldSelected
              isOAEnabled
              isAICurateEnabled
              }
          userCategory {
            masterCat {
               name
               }
              }
          expiry
          associatedAccount{
            id
            firstName
            lastName
            allowedSwitch
            privacyPolicyAcceptDate
            tosAcceptDate
            supportRestoreID
            createdAt
            users{
              id
              email
              userStatus
              institute{
                id
                instituteName
              }
            }
          }
          institute{
            id
            instituteName
            usagePolicy
            usagePolicyDate
            campusIPs
            country
          }
          createdAt
          updatedAt
        }
      }
    }`;
    var graphHeader = {
    };
    var graphData = { "version": "v2" };

    apiProvider.executeQuery(graphQuery, graphHeader, graphData).then((result) => {
      if (result["data"]["getUserProfile"]["success"]) {
        var resultData = result["data"]["getUserProfile"]["data"];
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


export function getUserAccountProfile() {
  return new Promise((resolve, reject) => {
    //graphql query to get user account profile
    getUserAccountProfileGraph().then((data) => {
      AsyncStorage.setItem("userCreateDate", data["createdAt"]);
      resolve();
    }).catch((error) => {
      reject();
    });
  });
}

//graphql query to get user account profile
export function getUserAccountProfileGraph() {
  return new Promise((resolve, reject) => {
    var graphQuery = `query {
      getUserAccountProfile{
        success
        msg
        msgId
        data{
          privacyPolicyAcceptDate
          tosAcceptDate
          createdAt
        }
      }
    }`;
    var graphHeader = {
    };
    var graphData = {
    };

    apiProvider.executeQuery(graphQuery, graphHeader, graphData).then((result) => {
      if (result["data"]["getUserAccountProfile"]["success"]) {
        var resultData = result["data"]["getUserAccountProfile"]["data"];
        AsyncStorage.multiSet([
          ["privacyPolicyAcceptDate", resultData["privacyPolicyAcceptDate"] ? resultData["privacyPolicyAcceptDate"] : ""],
          ["termsOfServiceAcceptDate", resultData["tosAcceptDate"] ? resultData["tosAcceptDate"] : ""],
        ], (err) => {
        });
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

//graphql query to send verification email
export function sendVerificationMail() {
  return new Promise((resolve, reject) => {
    var graphQuery = `mutation{
      resendVerificationMail{
        msg
        msgId
        success
      }
    }`;
    var graphHeader = {
    };
    var graphData = {
    };
    var otherData = {
    };

    apiProvider.executeMutation(graphQuery, graphHeader, graphData, otherData, false).then((result) => {
      if (result["data"]["resendVerificationMail"]["success"]) {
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


//api call to increment pdf count in proxy
export function incrementPdfCount(domainName) {
  storageProvider.getItem("token").then((tokenValue) => {
    var pdfUrl = varProvider.instituteProxyHost + config.pdfCountUrl;
    // console.log(pdfUrl);
    var reqBody = {};
    reqBody[domainName] = 1;

    fetch(pdfUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        "X-Authorization": tokenValue
      },
      body: JSON.stringify(reqBody),
    })
      .then((response) => response.json())
      .then((responseJson) => {
        // console.log(responseJson);
      })
      .catch((error) => {
        // console.log(error);
      });
  });
}

export function getUserDomainRuleReactions() {
  return new Promise((resolve, reject) => {
    storageProvider.getItem('token').then(async tokenValue => {
      var url = config.reportingUrl + "domainRules/reactions";
      var header = {
        'X-Language': apiProvider.getLocales(),
        'Content-Type': 'application/json',
      };

      if (tokenValue) {
        header['x-authorization'] = tokenValue;
      }
      return await fetch(url, {
        method: 'GET',
        headers: header,
      })
        .then(response => response.json())
        .then(responseJson => {
          resolve(responseJson)
        })
        .catch(error => {
          reject(error);
        });
    });
  });
}

export function getUserProfessions(sortOrder) {
  return new Promise((resolve, reject) => {
    // var sortArgument =`sortOrder: ASC`
    var graphQuery = `query {
      getUserProfessions{
       data {
        professions
        selectedProfession
       }
       msgId
       success
       msg
      }
    }`;
    var graphHeader = {
    };
    var graphData = {
    };

    apiProvider.executeQuery(graphQuery, graphHeader, graphData).then((result) => {
      if (result["data"]["getUserProfessions"]["success"]) {
        var resultData = result["data"]["getUserProfessions"]["data"];
        resolve(resultData);
        // console.log("resultData", result["data"]["getUserProfessions"])
      }
      else {
        reject();
      }
    }).catch((error) => {
      reject();
      console.log("ErrorgetUserProfessions", error)
    });
  });
}

export function getUsetAccesIntData() {
  var graphQuery = `query getDomainRule {
    getDomainRule {
        data {
            id
            name
            value
            domains
            targetType
        }
        msg
        msgId
        success
    }
}`
  var graphHeader = {};

  var graphData = {
  };

  var otherData = {};
  apiProvider.executeQuery(graphQuery, graphHeader, graphData, otherData, true).then((result) => {
    let domainList = [];
    if (result["data"]["getDomainRule"]["data"]) {
      var list = result["data"]["getDomainRule"]["data"]
      domainList.push(...list)
      varProvider.instDomainList = domainList;
    }
  }).catch((error) => {
    // console.log("error=======>", error)
  });
}

export function getSubFieldsForUser(tempJson) {
  return new Promise((resolve, reject) => {
    // var sortArgument =`sortOrder: ASC`
    var topArgument = "", bottomArgument = "", graphData = {};
    graphData = {
      "take": tempJson.take,
      "skip": tempJson.skip,
      "title_contains": tempJson.title_contains,
      "orderBy": "title_ASC"
    };
    topArgument += "$orderBy:FieldSubFieldOrderByInput!, $title_contains: String, $take: Int, $skip: Int";
    bottomArgument += "where: {title_contains: $title_contains}, orderBy:$orderBy , take: $take, skip: $skip";
    var graphQuery = `query getUserPreferences(` + topArgument + `) {
      getUserPreferences(`+ bottomArgument + `){
        count
       data {
         selectedSubFields {
            id
            title
            fieldId
            }
         subFields {
            id
            title
            fieldId
          }
       }
       
       msgId
       success
       msg
      }
    }`;
    var graphHeader = {
    };
    var otherData = {
    };

    apiProvider.executeQuery(graphQuery, graphHeader, graphData, otherData, true, false).then((result) => {
      if (result["data"]["getUserPreferences"]["success"]) {
        var resultData = result["data"]["getUserPreferences"];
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