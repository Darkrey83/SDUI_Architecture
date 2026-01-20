
var defaultNullResponse = { 'success': false, 'doi': null, 'data': {} };

//my doi checks below
var findDoi = /\b(10[.][0-9]{3,}(?:[.][0-9]+)*\/(?:(?!["&\'<>])\S)+)\b/ig;
var findDoiURL = /^(?:https?\:\/\/)(?:dx\.)?doi\.org\/(10[.][0-9]{3,}(?:[.][0-9]+)*\/(?:(?!["&\'<>])\S)+)$/ig;

//my isbn checks below

var isbnrw = /(978)?(?:-?\d){10}/gm;

//my list of metas to check
var metaArray = ['citation_doi', 'dc.identifier.doi', 'prism.doi', 'bepress_citation_doi', 'ppl.doi', 'doi', 'digital object identifier, doi', 'dc.source.doi', 'dc.source.volume.doi', 'dc.identifier', 'dc.Identifier', 'wkhealth_doi', 'st.discriminator', 'dcsext.wt_doi', 'rft_id']

//my list of metas for publisher

var metaPubArray = ['dc.publisher', 'citation_publisher', 'st.publisher', 'og:site_name'];

//my list of metas for biblio title

var metabiblioArray = ['citation_journal_title', 'st.title'];

// my list of metas for article title

var metaarticleArray = ['citation_title', 'dc.title'];


// my list to check the data type of article

var metaDataTypeArray = ['st.dataType', 'og:type']


//well we need the URL obv
var pageURL = location.href;

//get metatags of page

var metaX = document.getElementsByTagName("META");

//function to parse doi from url

var metaTitleArray = ["citation_title", "dc.title", "title", "rft_atitle", "rft_jtitle", "bepress_citation_journal_title", "bepress_citation_title", "page-title", "article-title", "og:title", "dcterms.title"]

function getDOIFromURL() {
	console.log(pageURL)
	if (pageURL) {
		if (pageURL.match(findDoi)) {
			console.log(pageURL.match(findDoi))
			let aDoiFound = pageURL.match(findDoi)[0];
			getTitleFromMetadata(aDoiFound, {});
		}
		else if (pageURL.match(findDoiURL)) {
			console.log(pageURL.match(findDoiURL)[0])
			let aDoiFound = pageURL.match(findDoiURL)[0];
			getTitleFromMetadata(aDoiFound, {});
		}
		else {
			getDOIFromMetadata()
		}
	}
}


//function to check doi from metas
function getDOIFromMetadata() {
	//get all meta tags and check if anyone matches from our list of know DOI array
	var i, isDoiFound = false;
	for (i = 0; i < metaX.length; i++) {
		if (metaArray.indexOf(metaX[i].name.toLowerCase().trim()) > -1) {
			if (metaX[i].content.match(findDoi)) {
				let aDoiFound = metaX[i].content.match(findDoi)[0];
				getTitleFromMetadata(aDoiFound, {});
				isDoiFound = true;
				return;
			}
			else if (metaX[i].content.match(findDoiURL)) {
				let aDoiFound = metaX[i].content.match(findDoiURL)[0];
				getTitleFromMetadata(aDoiFound, {});
				isDoiFound = true;
				return;
			}
		}
	}

	if (!isDoiFound) {
		getDOIFromAltmetric();
	}
}

function getDOIFromAltmetric() {
	try {
		var doi = document.querySelectorAll('*[data-doi]')[0].getAttribute("data-doi");// get DOIs from the altmetric.com widget.
		if (doi) {
			getTitleFromMetadata(doi, {});
		} else {
			getDOIFromPlumX();
		}
	} catch (error) {
		getDOIFromPlumX();
	}
}

function getDOIFromPlumX() {
	try {
		var isDoiFound = false;
		var dataLinks = document.links;
		var doi = null;
		var dataArray = Array.from(dataLinks);
		for (var key in dataArray) {
			var data = dataArray[key];
			if (data) {
				if (data.href) {
					if (data.href.indexOf('https://plu.mx') > -1) {
						if (data.href.match(findDoi)[0]) {
							doi = data.href.match(findDoi)[0];
							getTitleFromMetadata(doi, {});
							isDoiFound = true;
							return;
						}
						else if (data.href.match(findDoiURL)[0]) {
							doi = data.href.match(findDoiURL)[0];
							getTitleFromMetadata(doi, {});
							isDoiFound = true;
							return;
						}
					}
				}
			}
		}

		if (!isDoiFound) {
			getDOIFromCustom();
		}

	} catch (error) {
		getDOIFromCustom();
	}
}

function getDOIFromCustom() {
	var customData = customDataGetters(decodeURIComponent(pageURL));
	if (customData.success) {
		getTitleFromMetadata(customData.doi, customData.data);
	}
	else {
		getTitleFromMetadata(null, {})
	}
}

//function to check doi from metas

function getTitleFromMetadata(doiNumber, biblioData) {
	//get all meta tags and check if anyone matches from our list of know TITLE array
	var webJson = { "type": "doi", "title": "", "doi": "", "url": pageURL, "biblioData": biblioData };
	var i, isDoiFound = false;
	for (i = 0; i < metaX.length; i++) {
		if (metaTitleArray.indexOf(metaX[i].name.toLowerCase().trim()) > -1) {
			var localTitle = metaX[i].content;
			webJson["title"] = localTitle;
			webJson["doi"] = doiNumber;
			var tempJson = JSON.stringify(webJson);
			console.log(tempJson);
			try {
				MYLOFT_BRIDGE.myloftMessage(tempJson);
			} catch (err) {
				console.log("myloft bridge err");
			}
			try {
				Android.myloftMessage(tempJson);
			} catch (err) {
				console.log("android bridge err");
			}
			isDoiFound = true;
			return;
		}
	}
	if (!isDoiFound) {
		if (document.title) {
			webJson["title"] = document.title;
			webJson["doi"] = doiNumber;
		}
		else {
			webJson["title"] = null;
			webJson["doi"] = doiNumber;
		}
		var tempJson = JSON.stringify(webJson);
		console.log(tempJson);
		try {
			MYLOFT_BRIDGE.myloftMessage(tempJson);
		} catch (err) {
			console.log("myloft bridge err");
		}
		try {
			Android.myloftMessage(tempJson);
		} catch (err) {
			console.log("android bridge err");
		}
	}
}



//get custom data as per the required domains of the institute content
function customDataGetters(URL) {
	console.log('custom data');
	if (URL.indexOf('search.proquest.com') > -1) {
		try {
			var doi = document.getElementsByClassName('abstract_Text')[0].textContent.match(findDoi)[0];
			return { 'success': true, 'doi': doi, 'data': {} }
		} catch (err) { return defaultNullResponse }
	} else if (URL.indexOf('ebscohost.com') > -1) {
		try {
			var citationData = document.getElementById('citationFields').textContent;
			if (citationData) {
				var checkDOi = citationData.match(findDoi);
				var checkISBN = citationData.match(isbnrw);
				if (checkDOi && checkDOi.length > 0) {
					return { 'success': true, 'doi': checkDOi[0], 'data': {} }
				} else if (checkISBN && checkISBN.length > 0) {
					var tempJSON = {};
					tempJSON['isbn'] = checkISBN[0];
					return { 'success': true, 'data': tempJSON, 'doi': null }
				}
				else {
					return defaultNullResponse
				}
			} else {
				return defaultNullResponse
			}

		} catch (err) { return defaultNullResponse }
	} else if (URL.indexOf('nature.com') > -1) {
		try {
			var arrayData = Array.from(document.getElementById('article-info-content').getElementsByTagName('a'))
			var doi = null;
			for (var i = 0; i < arrayData.length; i++) {
				if (arrayData[i].href && arrayData[i].href.match(findDoi)[0]) {
					var doi = arrayData[i].href.match(findDoi)[0];
					break;
				}
			}
			return { 'success': true, 'doi': doi, 'data': {} }
		} catch (err) { return defaultNullResponse }

	} else if (URL.indexOf('ovidsp.tx.ovid.com') > -1) {
		var data = document.getElementById('fulltext-source-right-top');
		if (data) {
			var ovidText = data.textContent;
			if (ovidText) {
				var doi = ovidText.match(findDoi)[0];
				if (doi) {
					return { 'success': true, 'doi': doi, 'data': {} }
				} else {
					return defaultNullResponse
				}
			} else {
				return defaultNullResponse
			}
		} else {
			try {
				var isbn = document.getElementsByClassName('citation-view')[0].textContent.match(isbnrw)[0];
				var tempJSON = {};
				tempJSON['isbn'] = isbn;
				return { 'success': true, 'data': tempJSON, 'doi': null }
			} catch (err) { return defaultNullResponse }
		}
	}
	else if (URL.indexOf('webofknowledge.com') > -1) {
		try {
			var doi = document.getElementById('fullurl_2').value.match(findDoi)[0];
			return { 'success': true, 'doi': doi, 'data': {} }
		} catch (err) { return defaultNullResponse }

	}
	else if (URL.indexOf('mhmedical.com') > -1) {
		try {
			var isbnData = document.getElementById('pageContent_imgCoverPlaceholder').src.match(isbnrw)[0];
			var tempJSON = {};
			tempJSON['isbn'] = isbnData;
			return { 'success': true, 'data': tempJSON, 'doi': {} }
		} catch (err) { return defaultNullResponse }

	}
	else if (URL.indexOf('eurekaselect.com') > -1 || URL.indexOf('benthamscience.com') > -1) {
		try {
			var doi = document.getElementsByClassName('doi')[0].textContent.match(findDoi)[0];
			return { 'success': true, 'doi': doi, 'data': {} }
		} catch (err) { return defaultNullResponse }
	}
	else if (URL.indexOf('hstalks.com') > -1) {
		var hstalksJSON = {};
		hstalksJSON['article_title'] = getArticleTitle().article_title;
		hstalksJSON['biblio_title'] = getBiblioTitle().biblio_title;
		hstalksJSON['publisher_name'] = getPublisherName().publisher_name;
		hstalksJSON['biblio_type'] = getPublicationType().type;

		return { 'success': true, 'doi': null, 'data': hstalksJSON }
	}
	else if (URL.indexOf('ispub.com') > -1) {
		var ispubJSON = {};
		ispubJSON['article_title'] = getArticleTitle().article_title;
		ispubJSON['biblio_title'] = getBiblioTitle().biblio_title;
		ispubJSON['publisher_name'] = getPublisherName().publisher_name;
		ispubJSON['biblio_type'] = 'Journal';
		return { 'success': true, 'doi': null, 'data': ispubJSON }
	}
	else if (URL.indexOf('thieme.com') > -1) {
		try {
			var doi = document.getElementsByClassName('meta ebook')[0].textContent.match(findDoi)[0];
			return { 'success': true, 'doi': doi, 'data': {} }
		} catch (err) { return defaultNullResponse }
	}
	else if (URL.indexOf('ncbi.nlm.nih.gov') > -1) {
		try {
			var doi = document.getElementsByClassName('cit')[0].textContent.match(findDoi)[0];
			return { 'success': true, 'doi': doi, 'data': {} }
		} catch (err) { return defaultNullResponse }

	}
	else if (URL.indexOf('portal.euromonitor.com') > -1) {
		try {
			var euroData = document.getElementById('lblTitle').childNodes[1].textContent;
			var iseuroJSON = {};
			iseuroJSON['article_title'] = '';
			iseuroJSON['biblio_title'] = euroData;
			iseuroJSON['publisher_name'] = 'Euromonitor';
			iseuroJSON['biblio_type'] = 'Report';
			return { 'success': true, 'doi': null, 'data': iseuroJSON }
		} catch (err) { return defaultNullResponse }
	}
	else if (URL.indexOf('capitaline.com') > -1) {
		try {
			var capitalineData = document.getElementById('LblComp').innerHTML.split('<br>')[0];
			iscapitalJSON['article_title'] = '';
			iscapitalJSON['biblio_title'] = capitalineData;
			iscapitalJSON['publisher_name'] = 'Capitaline';
			iscapitalJSON['biblio_type'] = 'Report';
			return { 'success': true, 'doi': null, 'data': iscapitalJSON }
		} catch (err) { return defaultNullResponse }
	}
	else if (URL.indexOf('acekp.in') > -1) {
		try {
			var acekpData = document.getElementById('ContentPlaceHolder1_navscheme').textContent;
			var isacekpJSON = {};
			isacekpJSON['article_title'] = '';
			isacekpJSON['biblio_title'] = acekpData;
			isacekpJSON['publisher_name'] = 'Accord Fintech Pvt. Ltd';
			isacekpJSON['biblio_type'] = 'Report';
			return { 'success': true, 'doi': null, 'data': isacekpJSON }
		} catch (err) { return defaultNullResponse }
	}
	else if (URL.indexOf('insight.dionglobal.in')) {
		try {
			document.querySelector('[id*="ContentPlaceHolder1_lblCompTitle"]').textContent.trim();
		} catch (err) { return defaultNullResponse }
	}
	else if (URL.indexOf('infraline.com') > -1) {
		try {
			var infralineData = document.getElementsByClassName('dataheading')[0].textContent;
			var isinfraJSON = {};
			isinfraJSON['article_title'] = '';
			isinfraJSON['biblio_title'] = infralineData;
			isinfraJSON['publisher_name'] = 'Infraline';
			isinfraJSON['biblio_type'] = 'Report';
			return { 'success': true, 'doi': null, 'data': isinfraJSON }
		} catch (error) {
			return defaultNullResponse
		}
	}
	else if (URL.indexOf('frost.com') > -1) {
		try {
			var frostData = document.getElementsByTagName("cd-deliverable-title")[0].childNodes[1].childNodes[7].textContent;
			var isfrostJSON = {};
			isfrostJSON['article_title'] = '';
			isfrostJSON['biblio_title'] = frostData;
			isfrostJSON['publisher_name'] = 'Frost & Sullivan';
			isfrostJSON['biblio_type'] = 'Report';
			return { 'success': true, 'doi': null, 'data': isfrostJSON }
		} catch (error) {
			return defaultNullResponse
		}
	}
	else if (URL.indexOf('advantage.marketline.com') > -1) {
		try {
			var marketlineData = document.getElementById('pagetitle').childNodes[0].textContent;
			var ismarketlineJSON = {};
			ismarketlineJSON['article_title'] = '';
			ismarketlineJSON['biblio_title'] = marketlineData;
			ismarketlineJSON['publisher_name'] = 'MarketLine';
			ismarketlineJSON['biblio_type'] = 'Report';
			return { 'success': true, 'doi': null, 'data': ismarketlineJSON }
		} catch (error) {
			return defaultNullResponse
		}
	}
	else if (URL.indexOf('statista.com') > -1) {
		try {
			var i;
			for (i = 0; i < metaX.length; i++) {
				if (metaX[i].getAttribute('property') == "og:title") {
					var titleData = metaX[i].content.split('|')[0].trim()
					var isstatistaJSON = {};
					isstatistaJSON['article_title'] = '';
					isstatistaJSON['biblio_title'] = titleData;
					isstatistaJSON['publisher_name'] = 'Statista';
					isstatistaJSON['biblio_type'] = 'Report';
					return { 'success': true, 'doi': null, 'data': isstatistaJSON }
				}
			}
			return defaultNullResponse
		} catch (error) {
			return defaultNullResponse
		}
	}
	else if (URL.indexOf('warc.com') > -1) {
		try {
			var i;
			for (i = 0; i < metaX.length; i++) {
				if (metaX[i].getAttribute('property') == "og:title") {
					var titleData = metaX[i].content.split('|')[0].trim()
					var iswarcJSON = {};
					iswarcJSON['article_title'] = '';
					iswarcJSON['biblio_title'] = titleData;
					iswarcJSON['publisher_name'] = 'Statista';
					iswarcJSON['biblio_type'] = 'Report';
					return { 'success': true, 'doi': null, 'data': iswarcJSON }
				}
			}
			return defaultNullResponse
		} catch (error) {
			return defaultNullResponse
		}
	}
	else if (URL.indexOf('acm.org') > -1) {
		try {
			var i;
			for (i = 0; i < metaX.length; i++) {
				if (metaX[i].name == "citation_conference_title") {
					var titleData = metaX[i].content.trim()
					var isJSON = {};
					isJSON['article_title'] = '';
					isJSON['biblio_title'] = titleData;
					isJSON['publisher_name'] = 'ACM';
					isJSON['biblio_type'] = 'Conference Proceedings';
					return { 'success': true, 'doi': null, 'data': isJSON }
				}
				else if (metaX[i].name == "citation_title") {
					var titleData = metaX[i].content.trim()
					var isJSON = {};
					isJSON['article_title'] = '';
					isJSON['biblio_title'] = titleData;
					isJSON['publisher_name'] = 'ACM';
					isJSON['biblio_type'] = 'eBook';
					return { 'success': true, 'doi': null, 'data': isJSON }
				}
				else if (metaX[i].name == "title") {
					var doi = document.getElementsByClassName('byline')[0].textContent.match(findDoi)[0];
					return { 'success': true, 'doi': doi, 'data': null }

				}
			}
			return defaultNullResponse
		} catch (error) {
			return defaultNullResponse
		}
	}
	else if (URL.indexOf('kluwerarbitration.com') > -1) {


		var articleLocalTitle = document.getElementsByClassName('documenttitle')[0].textContent;
		var biblioLocalType = "Journal";
		var pub = document.getElementsByClassName('docinfoblock-item');
		for (var key in pub) {
			if (pub[key].textContent) {
				if (pub[key].textContent.includes('Publication')) {
					var biblioLocalTitle = pub[key].textContent.replace(/\n/g, '').split('Publication')[1].trim();
					var local = (/href="(.*)">/gm).exec(pub[key].innerHTML.trim())[1];
					if (local.indexOf('journal') > -1) {
						biblioLocalType = "Journal"
					} else if (local.indexOf('book') > -1) {
						biblioLocalType = "eBook"
					}
					break;
				}
			}
		}
		isJSON['article_title'] = articleLocalTitle;
		isJSON['biblio_title'] = biblioLocalTitle;
		isJSON['publisher_name'] = 'Kluwer Law International by Wolter Kluwers';
		isJSON['biblio_type'] = biblioLocalType;
		return { 'success': true, 'doi': null, 'data': isJSON }
	}
	else if (URL.indexOf('scconline.com') > -1) {
		try {
			var articleLocalTitle = "";
			var biblioLocalTitle = document.getElementsByClassName('SectionheadText')[0].textContent.trim().split('\n')[0];
			var isJSON = {};
			isJSON['article_title'] = articleLocalTitle;
			isJSON['biblio_title'] = biblioLocalTitle;
			isJSON['publisher_name'] = 'SCC Online';
			isJSON['biblio_type'] = 'Journal';
			return { 'success': true, 'doi': null, 'data': isJSON }
		} catch (error) {
			try {
				var articleLocalTitle = "";
				var biblioLocalTitle = document.getElementsByClassName('SectionHeading')[0].textContent.trim().split('\n')[0];
				var isJSON = {};
				isJSON['article_title'] = articleLocalTitle;
				isJSON['biblio_title'] = biblioLocalTitle;
				isJSON['publisher_name'] = 'SCC Online';
				isJSON['biblio_type'] = 'Journal';
				return { 'success': true, 'doi': null, 'data': isJSON }
			}
			catch (err) {
				return defaultNullResponse
			}
		}
	}
	else if (URL.indexOf('southasiaarchive.com') > -1) {

		try {
			var articleLocalTitle = "";
			var biblioLocalTitle = "";
			var publisherName = "";
			var biblioLocalType = "Journal"
			var allData = $('div.metadataWrapper > table > tbody').text().trim().replace(/\s\s+/g, '$').split('$');
			for (var key in allData) {
				if (allData[key] == "Publication Title") {
					biblioLocalTitle = allData[Number(key) + 1];
				}
				else if (allData[key] == "Publisher Name") {
					publisherName = allData[Number(key) + 1];
				} else if (allData[key] == "Document Type") {
					if (allData[Number(key) + 1] == "Book") {
						biblioLocalType = "eBook";
					} else if (allData[Number(key) + 1] == "Report") {
						biblioLocalType = "Report";
					} else if (allData[Number(key) + 1] == "Proceedings") {
						biblioLocalType = "Conference Proceedings"
					}
					else {
						biblioLocalType = allData[Number(key) + 1]
					}
				}
			}

			var isJSON = {};
			isJSON['article_title'] = articleLocalTitle;
			isJSON['biblio_title'] = biblioLocalTitle;
			isJSON['publisher_name'] = publisherName;
			isJSON['biblio_type'] = biblioLocalType;
			return { 'success': true, 'doi': null, 'data': isJSON }
		} catch (error) {

		}

	} else if (URL.indexOf('sciencemag.org') > -1) {
		try {
			var doi = document.getElementsByClassName('meta-line')[0].textContent.match(findDoi)[0];
			return { 'success': true, 'doi': doi, 'data': null }

		} catch (error) {
			return defaultNullResponse
		}
	} else if (URL.indexOf('portal.igpublish.com') > -1) {
		try {
			var isbn = document.getElementById('id13f').textContent.trim().match(isbnrw);
			var tempJSON = {};
			tempJSON['isbn'] = isbn;
			return { 'success': true, 'data': tempJSON, 'doi': null }
		} catch (error) {
			return defaultNullResponse
		}
	} else if (URL.indexOf('www.karger.com') > -1) {
		try {
			var doi = document.getElementsByClassName('articleDetails')[0].textContent.match(findDoi)[0];
			return { 'success': true, 'doi': doi, 'data': null }
		} catch (error) {
			return defaultNullResponse
		}
	}
	else {
		return defaultNullResponse
	}
}


function getBiblioTitle() {
	var i;
	for (i = 0; i < metaX.length; i++) {
		if (metabiblioArray.indexOf(metaX[i].name.toLowerCase().trim()) > -1) {
			return { 'biblio_title': metaX[i].content }
		}
	}
	return { 'biblio_title': null }
}

function getArticleTitle() {
	var i;
	for (i = 0; i < metaX.length; i++) {
		if (metaarticleArray.indexOf(metaX[i].name.toLowerCase().trim()) > -1) {
			return { 'article_title': metaX[i].content }
		}
	}
	return { 'article_title': null };
}


function getPublisherName() {
	var i;
	for (i = 0; i < metaX.length; i++) {
		if (metaarticleArray.indexOf(metaX[i].name.toLowerCase().trim()) > -1) {
			return { 'publisher_name': metaX[i].content }
		}
	}
	return { 'publisher_name': null };
}

function getPublicationType() {
	var possibilities = ['Journal', 'eBook', 'Video', 'Conference Proceedings', 'Standard', 'Dissertation', 'Proceedings'];
	var i;
	for (i = 0; i < metaX.length; i++) {
		var tempName = possibilities.filter((d) => { return metaX[i].content.includes(d) });
		if (tempName && tempName.length > 0) {
			return { 'type': tempName[0] };
		}
	}
	return { 'type': null };
}
