import * as homeProvider from "./HomeProvider";

// to get list of search keywords from sqlite
export function getSearchKeywordsOffline() {
    return new Promise((resolve, reject) => {
        homeProvider.getSearchKeywordsSql().then((list) => {
            let keywordList = [];
            for (var i = 0; i < list.length; i++) {
                keywordList.push({
                    id: list[i].id,
                    title: list[i].title,
                    createdAt: list[i].createdAt,
                    updatedAt: list[i].updatedAt
                });
            }
            resolve(keywordList);
            // console.log("keywordList:-->", keywordList?.length)
        });
    });
}

// to get suggested keyword list from google
export function getSuggestedList(str) {
    return new Promise((resolve, reject) => {
        let suggestedList = [];
        var url = "https://suggestqueries.google.com/complete/search?client=chrome&q=" + str;
        fetch(url, { method: 'GET' })
        .then((response) => {
            if (!response.ok) {
                // Check for 400 Bad Request or other HTTP error codes
                reject(new Error(`HTTP error! Status: ${response.status}`));
            }
            return response.json();
        })
            .then((responseJson) => {
                var data = responseJson[1];
                suggestedList = [];
                var len = 10;
                if (data.length < 11) {
                    len = data.length;
                }
                for (var i = 0; i < len; i++) {
                    suggestedList.push(data[i]);
                }
                resolve(suggestedList);
            })
            .catch((error) => {
                reject(error);
            });
    });
}

export function addSearchKeyword(str) {
    var tempJson = [];
    tempJson.push({ keyword: str });
    homeProvider.addKeywordGraph(tempJson).then((resJson) => {
        var tempList = [];
        for (var i = 0; i < resJson.length; i++) {
            if (resJson[i].keyword == str) {
                tempList.push(resJson[i]);
                break;
            }
        }
        // console.log("tempList:-->", tempList?.length)
        homeProvider.insertSearchKeywordsSql(tempList).then(() => {
        });
    });
}