//my list of meta title to check
var metaTitleArray = ["citation_title", "dc.title", "title", "rft_atitle", "rft_jtitle", "bepress_citation_journal_title", "bepress_citation_title", "page-title", "article-title", "og:title", "dcterms.title"]


//well we need the URL obv
var pageURL = location.href;

//get metatags of page
var metaX = document.getElementsByTagName("META");

//function to check doi from metas
function getPDFTitle() {
    //get all meta tags and check if anyone matches from our list of know TITLE array
	console.log("get title from metadata calleddddd");
    var webJson = {"type": "pdfTitle", "title": "", "url": pageURL};
    var i;
    for (i = 0; i < metaX.length; i++) {
        if (metaTitleArray.indexOf(metaX[i].name.toLowerCase().trim()) > -1) {
			console.log("inside if of metatitlearray");
            var localTitle = metaX[i].content;
            webJson["title"] = localTitle;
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
	}
    else {
        webJson["title"] = null;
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
