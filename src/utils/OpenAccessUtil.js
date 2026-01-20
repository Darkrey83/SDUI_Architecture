import * as MD5 from '../utils/MD5';
import * as toastProvider from "./ToastProvider";
import * as conProvider from "./ConProvider";
import * as colProvider from "./ColProvider";
import * as varProvider from "./VarProvider";
import * as insProvider from "./InsProvider";
import * as analyticsProvider from "./AnalyticsProvider";
import * as storageProvider from "./StorageProvider";
import * as apiProvider from '../utils/ApiProvider';
import RNFetchBlob from "rn-fetch-blob";
import DeviceInfo from "react-native-device-info";
import screenNames from "../config/screenNames";
import config from "../config/config";
import * as RNLocalize from "react-native-localize";
import { Platform } from "react-native";
import { translate } from '../locales/i18n';
import EStyleSheet from 'react-native-extended-stylesheet';
import * as colorUtils from '../utils/colorUtils';


function whitelistedDomainArr() {
    var whitelistedDomainArr;
    if (varProvider.whiteListedDomainList) {
        whitelistedDomainArr = varProvider.whiteListedDomainList.split(",");
    }
    return whitelistedDomainArr;
}
export const downloadPdf = (url, title, doiNumber, IsBottomOffset) => {
    return new Promise((resolve, reject) => {
        let dirs = RNFetchBlob.fs.dirs;
        var urlMD = MD5.MD5(url);

        varProvider.saveArticleJson[url] = {
            "isArticleSaved": false,
            "isTagSaved": false,
            "isCollectionSaved": false
        };
        conProvider.getConfigObject(url).then(async (configObject) => {
            configObject["fileCache"] = true;
            configObject["path"] = dirs.DocumentDir + '/' + urlMD + '.pdf';

            var userAgentStr = await DeviceInfo.getUserAgent();

            RNFetchBlob
                .config(configObject)
                .fetch('GET', url, {
                    //some headers ..
                    "User-Agent": userAgentStr
                })
                .then((res) => {
                    if (res["respInfo"] && res["respInfo"]["headers"]) {
                        var types = colProvider.findValueOfProperty(res["respInfo"]["headers"], "content-type");
                        if (types.length != 0) {
                            var ctype = types[0];
                            if (ctype.indexOf("pdf") != -1 || url.includes(".pdf")) {
                                addPDF(url, title, doiNumber, IsBottomOffset).then((props) => {
                                    resolve(props)
                                });
                                var whiteListedHost = colProvider.isInWhitelistedDomain(url, whitelistedDomainArr());
                                if (whiteListedHost) {
                                    insProvider.incrementPdfCount(whiteListedHost);
                                }
                            } else {
                                reject()
                                //downloded file is not pdf
                                let props = {
                                    IsBottomOffset: IsBottomOffset,
                                    type1: toastProvider.TOAST_ERROR,
                                    title1: translate("PDF_FAILED")
                                }
                                toastProvider.show(props);
                            }
                        } else {
                            reject()
                            let props = {
                                IsBottomOffset: IsBottomOffset,
                                type1: toastProvider.TOAST_ERROR,
                                title1: translate("PDF_FAILED")
                            }
                            toastProvider.show(props);
                        }
                    } else {
                        reject()
                        //downloaded file is not pdf
                        let props = {
                            IsBottomOffset: IsBottomOffset,
                            type1: toastProvider.TOAST_ERROR,
                            title1: translate("PDF_FAILED")
                        }
                        toastProvider.show(props);
                    }
                }).catch((err) => {
                    reject()
                    // console.log("could not download pdf");
                    // console.log(err);
                });
        });
    })
}

function addPDF(url, title, doiNumber, IsBottomOffset) {
    return new Promise((resolve, reject) => {
        logArticleSaveEvent(title, url, doiNumber);
        colProvider.isArticleInSql(url).then((resArticle) => {
            if (resArticle.length == 0) {
                var tempList = {
                    "title": title,
                    "url": url,
                    "html": "",
                    "contentURL": url,
                    "type": "PDF",
                    "isReadable": true,
                    "imageURL": "",
                    "viaTemplate": false,
                    "doi": "",
                    "pdfURL": ""
                };
                colProvider.addArticle(tempList).subscribe((data) => {

                    varProvider.savedInCollectionDetails = {
                        "savedInCollectionName": data.collection[0].title,
                        "savedInCollectionId": data.collection[0].id
                    }
                    // set isArticleSaved and articleId values for given url so that other process like adding tag and move to collection knows about it
                    if (varProvider.saveArticleJson[data.url]) {
                        varProvider.saveArticleJson[data.url]["isArticleSaved"] = true;
                        varProvider.saveArticleJson[data.url]["articleId"] = data.id;
                        varProvider.saveArticleJson[data.url]["currentColId"] = "";
                        varProvider.saveArticleJson[data.url]["articleTitle"] = title;
                    }
                    if (colProvider.isInWhitelistedDomain(url, whitelistedDomainArr())) {
                        articleReportQuery(tempList, doiNumber);
                    }
                    let props = {
                        IsBottomOffset: IsBottomOffset,
                        type1: toastProvider.TOAST_SUCCESS,
                        title1: translate("PDF_DOWNLOADED")
                    }
                    // toastProvider.show(props);
                    resolve(props)


                });
            } else {
                varProvider.savedInCollectionDetails = {
                    "savedInCollectionName": resArticle[0].collectionName,
                    "savedInCollectionId": resArticle[0].collectionId
                }
                varProvider.saveArticleJson[resArticle[0].url]["currentColId"] = resArticle[0].collectionId;
                varProvider.saveArticleJson[resArticle[0].url]["articleTitle"] = resArticle[0].title;
                varProvider.saveArticleJson[resArticle[0].url]["isArticleSaved"] = true;
                varProvider.saveArticleJson[resArticle[0].url]["articleId"] = resArticle[0].id;
                varProvider.saveArticleJson[url]["url"] = resArticle[0].url;
                let props = {
                    IsBottomOffset: IsBottomOffset,
                    type1: toastProvider.TOAST_INFO,
                    title1: translate("PDF_ALREADY_DOWNLOADED")
                }
                // toastProvider.show(props);
                resolve(props)
            }
        });
    })
}

function articleReportQuery(article, doiNumber) {
    storageProvider.getItem("token").then(async (tokenValue) => {
        let aDoiNumber = doiNumber ? doiNumber : null;
        var deviceId = await DeviceInfo.getUniqueId();
        var appVersion = DeviceInfo.getVersion().split("-")[0];
        var deviceOS = (Platform.OS == "ios") ? "IOS" : "ANDROID";
        let manufacturer = await DeviceInfo.getManufacturer();
        var deviceName = manufacturer + " " + DeviceInfo.getModel();
        var timezone = RNLocalize.getTimeZone();
        var uniqueId = apiProvider.generateUUIDReport();
        var currentTime = new Date();

        if (varProvider.lastToken && varProvider.articleReportSessionId && varProvider.lastToken == tokenValue) {
            uniqueId = varProvider.articleReportSessionId;
        }

        varProvider.lastToken = tokenValue;
        varProvider.articleReportSessionId = uniqueId;

        var customJSON = {};
        customJSON['timezone'] = timezone;
        customJSON['sessionID'] = deviceOS + "_SESS_" + uniqueId;
        customJSON['domain'] = colProvider.isInWhitelistedDomain(article.url, whitelistedDomainArr());
        customJSON['articleURL'] = article.url;
        customJSON['device'] = deviceName;
        customJSON['platform'] = deviceOS;
        customJSON['doi'] = aDoiNumber;
        customJSON['articleReportType'] = "article_saved";
        customJSON['type'] = article.type;
        customJSON['biblioData'] = article.biblioData ? article.biblioData : {};
        customJSON['ts'] = currentTime.getTime();
        customJSON['date'] = currentTime.setHours(0, 0, 0, 0);

        fetch(config.reportUrl, {
            method: 'POST',
            headers: {
                'Accept': 'application/json',
                'Content-Type': 'application/json',
                'X-Authorization': tokenValue,
                'X-Device': deviceOS,
                'X-DeviceID': deviceId,
                'X-App-Version': appVersion
            },
            body: JSON.stringify(customJSON),
        })
            .then((response) => response.json())
            .then((responseJson) => {
                if (responseJson["success"]) {
                }
            })
            .catch((error) => {
                // console.log(error);
            });
    });
}

function logArticleSaveEvent(name, url, doi) {
    let articleSaveJson = {
        "name": name,
        "url": url,
        "type": "PDF",
        "doi": doi,
        "source": screenNames.MyOrders
    }
    analyticsProvider.logAnalyticsJson("ArticleSave", articleSaveJson);
}

export const capitalizeFirstLetter = (string) => {
    if (typeof string !== 'string') return '';
    return string.charAt(0).toUpperCase() + string.slice(1);
};

export const getStatusBgColor = (status) => {
    switch (status) {
        case "green":
            return colorUtils.hexToRgbA(EStyleSheet.value('$membershipstatus1'), .1);
        case "gold":
            return colorUtils.hexToRgbA(EStyleSheet.value('$membershipstatus2'), .1);
        case "hybrid":
            return colorUtils.hexToRgbA(EStyleSheet.value('$text9'), .1);
        case "bronze":
            return colorUtils.hexToRgbA(EStyleSheet.value('$membershipstatus4'), .1);
        case "closed":
            return colorUtils.hexToRgbA(EStyleSheet.value('$text5'), .1);
        default:
            return colorUtils.hexToRgbA(EStyleSheet.value('$membershipstatus1'), .1);
    }
};

export const getStatusColor = (status) => {
    switch (status) {
        case "green":
            return EStyleSheet.value('$membershipstatus1');
        case "gold":
            return EStyleSheet.value('$membershipstatus2');
        case "hybrid":
            return EStyleSheet.value('$text9');
        case "bronze":
            return EStyleSheet.value('$membershipstatus4');
        case "closed":
            return EStyleSheet.value('$text5');
        default:
            return EStyleSheet.value('$membershipstatus1');
    }
};


export const getStatusGuideText = (status) => {
    switch (status) {
        case "green":
            return translate("OA_STATUS_GREEN");
        case "gold":
            return translate("OA_STATUS_GOLD");
        case "hybrid":
            return translate("OA_STATUS_HYBRID");
        case "bronze":
            return translate("OA_STATUS_BRONZE");
        case "closed":
            return translate("OA_STATUS_CLOSED");
        default:
            return translate("OA_STATUS_GREEN");;
    }
};


