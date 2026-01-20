//my doi checks below
var findDoi = /\b(10[.][0-9]{3,}(?:[.][0-9]+)*\/(?:(?!["&\'<>])\S)+)\b/ig;
var findDoiURL = /^(?:https?\:\/\/)(?:dx\.)?doi\.org\/(10[.][0-9]{3,}(?:[.][0-9]+)*\/(?:(?!["&\'<>])\S)+)$/ig;

//my list of metas to check
var metaArray = ['citation_doi', 'dc.identifier.doi', 'prism.doi', 'bepress_citation_doi', 'ppl.doi', 'doi', 'digital object identifier, doi', 'dc.source.doi', 'dc.source.volume.doi', 'dc.identifier', 'dc.Identifier', 'wkhealth_doi']

//my list of meta title to check

var metaTitleArray = ["citation_title", "dc.title", "title", "rft_atitle", "rft_jtitle", "bepress_citation_journal_title", "bepress_citation_title", "page-title", "article-title", "og:title", "dcterms.title"]


//well we need the URL obv
var pageURL = location.href;

//get metatags of page

var metaX = document.getElementsByTagName("META");

//function to parse doi from url

function getDOIFromURL() {
    console.log(pageURL)
    if (pageURL) {
        if (pageURL.match(findDoi)) {
            console.log(pageURL.match(findDoi))
            getTitleFromMetadata(pageURL.match(findDoi)[0])
			
		}
        else if (pageURL.match(findDoiURL)) {
            console.log(pageURL.match(findDoiURL)[0])
            getTitleFromMetadata(pageURL.match(findDoiURL)[0])
            // iosDOI(pageURL.match(findDoiURL)[0])
		}
        else {
            getDOIFromMetadata(metaX)
		}
	}
}



//function to check doi from metas

function getDOIFromMetadata(metaData) {
    //get all meta tags and check if anyone matches from our list of know DOI array
	
    var i;
    for (i = 0; i < metaX.length; i++) {
        if (metaArray.indexOf(metaX[i].name.toLowerCase().trim()) > -1) {
            if (metaX[i].content.match(findDoi)) {
                // iosDOI(metaX[i].content.match(findDoi)[0])
                getTitleFromMetadata(metaX[i].content.match(findDoi)[0])
			}
            else if (metaX[i].content.match(findDoiURL)) {
                // iosDOI(metaX[i].content.match(metaX[i].content.match(findDoiURL))[0])
                getTitleFromMetadata(metaX[i].content.match(findDoiURL)[0])
			}
            else {
                getTitleFromMetadata(null);
			}
		}
	}
}



//function to check doi from metas

function getTitleFromMetadata(doiNumber) {
    //get all meta tags and check if anyone matches from our list of know TITLE array
	console.log("get title from metadata calleddddd");
    var webJson = {"type": "doi", "title": "", "doi": "", "url": pageURL};
    var i;
    for (i = 0; i < metaX.length; i++) {
        if (metaTitleArray.indexOf(metaX[i].name.toLowerCase().trim()) > -1) {
			console.log("inside if of metatitlearray");
            var localTitle = metaX[i].content;
            webJson["title"] = localTitle;
            webJson["doi"] = doiNumber;
            var tempJson = JSON.stringify(webJson);
			try{
				MYLOFT_BRIDGE.myloftMessage(tempJson);
			} catch(err){
				console.log("myloft bridge err");
			}
			try {
				Android.myloftMessage(tempJson);
			} catch(err){
				console.log("android bridge err");
			}
            return;
		}
	}
    if (document.title) {
        webJson["title"] = document.title;
        webJson["doi"] = doiNumber;
	}
    else {
        webJson["title"] = null;
        webJson["doi"] = doiNumber;
	}
	console.log("before end of getitlefrommetadata function");
    var tempJson = JSON.stringify(webJson);
    try{
		MYLOFT_BRIDGE.myloftMessage(tempJson);
	} catch(err){
		console.log("myloft bridge err");
	}
	try {
		Android.myloftMessage(tempJson);
	} catch(err){
		console.log("android bridge err");
	}
}
