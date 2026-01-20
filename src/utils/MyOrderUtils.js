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
import moment from 'moment';

function whitelistedDomainArr() {
    var whitelistedDomainArr;
    if (varProvider.whiteListedDomainList) {
        whitelistedDomainArr = varProvider.whiteListedDomainList.split(",");
    }
    return whitelistedDomainArr;
}
export const downloadPdf = (url, title, doiNumber, IsBottomOffset) => {
    return new Promise((resolve, reject) => {
        let props = {
            IsBottomOffset: IsBottomOffset,
            type1: toastProvider.TOAST_INFO,
            title1: translate("DOWNLOAD_STARTED")
        }
        toastProvider.show(props);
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
                            if (ctype.indexOf("pdf") != -1) {
                                addPDF(url, title, doiNumber, IsBottomOffset).then(() => {
                                    resolve()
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
                    "doi": doiNumber,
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
                    let props = {
                        IsBottomOffset: IsBottomOffset,
                        type1: toastProvider.TOAST_SUCCESS,
                        title1: translate("PDF_DOWNLOADED")
                    }
                    toastProvider.show(props);
                    if (colProvider.isInWhitelistedDomain(url, whitelistedDomainArr())) {
                        articleReportQuery(tempList, doiNumber);
                    }
                    resolve()
                });
            } else {
                console.log('resArticle', resArticle);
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
                toastProvider.show(props);
                resolve()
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

export const renderOrderStatusColor = (orderState) => {
    let color;
    switch (orderState) {
        case 'PENDING':
            color = EStyleSheet.value('$membershipstatus2');
            break;
        case 'SUCCESS':
            color = EStyleSheet.value('$membershipstatus1');
            break;
        case 'FAILED':
            color = EStyleSheet.value('$membershipstatus3');
            break;
        case 'REQUESTED':
            color = EStyleSheet.value('$membershipstatus2');
            break;
        case 'REJECTED':
            color = EStyleSheet.value('$membershipstatus3');
            break;
        case 'APPROVED':
            color = EStyleSheet.value('$membershipstatus1');
            break;
        default:
            color = EStyleSheet.value('$membershipstatus3');
            break;
    }
    return color;
};

export const renderOrderStatus = (orderState) => {
    let state;
    switch (orderState) {
        case 'PENDING':
            state = translate("PENDING");
            break;
        case 'SUCCESS':
            state = translate("COMPLETED");
            break;
        case 'FAILED':
            state = translate("FAILED");
            break;
        case 'REQUESTED':
            state = translate("PENDING_APPROVAL");
            break;
        case 'REJECTED':
            state = translate("REJECTED");
            break;
        case 'APPROVED':
            state = translate("COMPLETED");
            break;
        default:
            state = translate("FAILED");
            break;
    }
    return state;
};

export function showReprintDeskUI() {
    let showReprintDeskUI = false;
    if (varProvider.PPAConfig != null) {
        if (varProvider.PPAConfig?.masterPPAConfig?.serviceName == 'REPRINT_DESK') {
            if (varProvider.PPAConfig?.enableForAll == true) {
                showReprintDeskUI = true;
            } else {
                const tokenInfo = conProvider.parseJwt(varProvider.lastToken);
                if (tokenInfo.catId && varProvider.PPAConfig?.allowedUserCat) {
                    const userCatIds = tokenInfo.catId;
                    showReprintDeskUI = varProvider.PPAConfig.allowedUserCat.some(allowedCat =>
                        userCatIds.includes(allowedCat.ucId)
                    );
                }
            }
        }
    }
    return showReprintDeskUI;
}
export function intendedUseIdList() {
    let intendedUseIdArrList = [];
    if (varProvider.PPAConfig != null) {
        intendedUseIdArrList = varProvider.PPAConfig.orderConfig?.intended_use;
    }
    return intendedUseIdArrList;
}
export const formatDate = (isoDateString) => {
    const date = moment(isoDateString);
    return date.format('D MMMM YYYY, h:mm A');
};