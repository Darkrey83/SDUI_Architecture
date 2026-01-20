import React from 'react';
import { Animated, PermissionsAndroid, Alert, ScrollView, StatusBar, Linking, BackHandler, Platform, Text, View, Dimensions, TouchableOpacity, TextInput, Image, ActionSheetIOS } from 'react-native';
import { CommonActions, StackActions } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import styles from '../styles/BrowserView';
import CustomIcons from '../components/CustomIcon';
import CustomWebView from '../components/CustomWebView';
import RNFetchBlob from 'rn-fetch-blob';
import * as Progress from 'react-native-progress';
import * as colProvider from '../utils/ColProvider';
import * as apiProvider from '../utils/ApiProvider';
import * as homeProvider from '../utils/HomeProvider';
import * as insProvider from '../utils/InsProvider';
import * as storageProvider from '../utils/StorageProvider';
import * as varProvider from '../utils/VarProvider';
import * as notProvider from '../utils/NotProvider';
import * as analyticsProvider from '../utils/AnalyticsProvider';
import * as conProvider from '../utils/ConProvider';
import * as toastProvider from '../utils/ToastProvider';
import * as setProvider from '../utils/SetProvider';
import * as timeCheckProvider from '../utils/TimeCheckProvider';
import * as domainsProvider from '../utils/DomainsProvider.js';
import screenNames from '../config/screenNames';
import { translate } from '../locales/i18n';
import * as MD5 from '../utils/MD5';
import DeviceInfo, { isTablet } from 'react-native-device-info';
import config from '../config/config';
import EStyleSheet from 'react-native-extended-stylesheet';
import IOSWKWebView from '../components/MLWKWebView.ios';
import { moderateScale } from '../utils/Scaling';
import EmptyScreen from '../components/EmptyScreen';
import Orientation from 'react-native-orientation-locker';
import imageJson from '../config/imageJson';
import * as RNLocalize from "react-native-localize";
import DownloadProgress from '../components/DownloadProgress';
import AppSettingsModule from '../components/AppSettingsModule';
import guideImageJson from '../config/guideImageJson';
import GuideView from '../components/GuideView';
import staticConfig from '../config/staticConfig';
import allowedDownloadTypes from '../config/exportFileSupport.json';
import ArticleModule from '../components/ArticleModule';
import { httpErrors, nonHttpErrors } from '../config/httpErrors';
import LinearGradient from 'react-native-linear-gradient';
import { CommonFontStyles } from '../fonts';
import queryString from 'query-string';
import OnBoardingGuide, { mixColors } from '../components/OnBoardingGuide';
import Tooltip from 'react-native-walkthrough-tooltip';
import * as onboardingprovider from '../utils/OnBoardingProvider.js'
import * as connection from '../utils/Connection'
import posthogEvents from '../config/posthogEvents';
import AccessDomainModal from '../components/AccesDomainModal.js';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as chatBotProvider from '../utils/ChatBotProvider';
import AIChatBotComponent from '../components/AIChatBotComponent';
import { TriggerKeys } from '../utils/defaultTriggers';
import OrderReprintBottomSheet from '../components/OrderReprintBottomSheet';
import env from 'react-native-config'

var contentUrl, whitelistedDomainArr = [], currentArticle, pdfJson, whiteListedHost, isFirstTime;
var bridgeMessage = (Platform.OS == "ios") ? config.iosMessage : config.androidMessage;
var currentInputText, isHome, notifId, userScreen, SAMLData;
var hostPortArray = [], currentUrl, startUrl, errorUrl;
var refScreen, currentDOIJson = {}, previousDOIJson = {};
var addBookmarkMode, lastDownloadUrl, isPDFSaved, reloadPdf, orientation;
var iosOpenValue = isTablet() ? moderateScale(75) : moderateScale(85);
var iosCloseValue = 0;
var clearIcon = false, openBrowserPopup = false;
var changedUserAgent, defaultUseragent, newUserAgent = "Mozilla/5.0 (Linux; Android 10; Pixel) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/78.0.3904.108 Mobile Safari/537.36";
var allowedTypeJson, modalObserver, httpError, nonHttpError, downloadingpdf, browserViewNotificationDataObserver;
var downloadedFile = {};
var pdfPatchJson = { "url": null, "title": null };
var previewDownloadPdfJson = []; // All the previewed pdf download path will be stored with timestamp
var checkArrayForModal, modalMappingBrowser, showGuideTimer, startTriggerTimer, showBookmarkGuide, htmlToShow, urlFromAccess;
const ONE_DAY_IN_MS = 24 * 60 * 60 * 1000;

export default class BrowserView extends React.Component {
  constructor(props) {
    super(props);
    hostPortArray = [false, "0.0.0.0", 0, ""];
    this.state = {
      refresh: false,
      isShareButton: true,
      isMsgVisible: false,
      proxyObj: hostPortArray,
      isInputMode: false,
      inputViewText: "",
      collectionText: "",
      saveText: translate("SAVING"),
      didMountCalled: false,
      progress: true,
      isPDFFound: false,
      isBookmarkButtonDisabled: false,
      isSaveButtonDisabled: false,
      showDownloadProgress: false,
      showGuide: false,
      supportMultipleWindows: false,
      shouldAllowPopup: false,
      showShareGuide: false,
      showSaveGuide: false,
      showDownloadGuide: false,
      showAccessIconGuide: false,
      articleSaverViewBottom: new Animated.Value(iosCloseValue),
      browserViewAlertBottom: new Animated.Value(iosCloseValue),
      showAccessIcon: false,
      showAccessView: false,
      loadingPDFError: false,
      isAiChatbotLoaded: false,
      aichatbotClicked: false,
      orderReprint: false
    };
    changedUserAgent = "";
    this.urlLoaded = false;
    this.ppaJournalData = null;
    this.PPASearchConfigItem = null;
    this.htmlSAMLContent = ""
    lastDownloadUrl = "";
    urlFromAccess = "";
    isPDFSaved = false;
    reloadPdf = false;
    showBookmarkGuide = false;
    const { params } = this.props.route;

    contentUrl = params ? params.url : null;
    startUrl = contentUrl;
    isHome = params.isHome;
    refScreen = params.refScreen;
    addBookmarkMode = params.addBookmarkMode;
    currentInputText = contentUrl;
    SAMLData = params.SAMLData;


    notifId = params && params.id ? params.id : null;
    userScreen = params && params.userScreen ? params.userScreen : null;
    isFirstTime = true;
    htmlToShow = [];
    this.loadStart = this.loadStart.bind(this);
    this.load = this.load.bind(this);
    this.onFocus = this.onFocus.bind(this);
    this.onBlur = this.onBlur.bind(this);
    this.buttonCallback = this.buttonCallback.bind(this);
    this.initMaxHeight = this.initMaxHeight.bind(this);
    this.fetchHelpInstructions = this.fetchHelpInstructions.bind(this);
    this.updateReadStatusOfNotification = this.updateReadStatusOfNotification.bind(this);
    this.sendSaveData(false);
    varProvider.refScreenForPostHogEvent = screenNames.BrowserView;
    modalMappingBrowser = {
      "showShareUrl": this.showBrowserShareGuide,
      "showbookmarkUrl": this.showBrowserSaveGuide,
      "showSaveArticle": this.showDownloadSaveGuide,
      "showhAccessBuddyIcon": this.showhAccessBuddyIcon,
    };
  }

  static navigationOptions = ({ navigation, route }) => {
    return {
      headerShown: false
    }
  }

  showBrowserShareGuide = (val, timer) => {
    if (val) {
      showGuideTimer = setTimeout(() => {
        this.setState({
          showShareGuide: val
        })
      }, timer)
    } else {
      this.setState({
        showShareGuide: val
      })
    }
  }
  showBrowserSaveGuide = (val, timer) => {
    if (val) {
      showGuideTimer = setTimeout(() => {
        this.setState({
          showSaveGuide: val
        })
      }, timer)
    } else {
      this.setState({
        showSaveGuide: val
      })
    }

  }
  showDownloadSaveGuide = (val, timer) => {
    if (val) {
      showGuideTimer = setTimeout(() => {
        this.setState({
          showDownloadGuide: val
        })
      }, timer)
    } else {
      this.setState({
        showDownloadGuide: val
      })
    }

  }

  showhAccessBuddyIcon = (val, timer) => {
    if (val) {
      this.setState({
        showAccessIconGuide: val
      })
    } else {
      this.setState({
        showAccessIconGuide: val
      })
    }

  }



  onCloseGuideComplete = (props) => {
    if (varProvider.appState == "active") {
      varProvider.currentGuideActiveId = "";
      if (showGuideTimer) {
        clearTimeout(showGuideTimer)
      }
      onboardingprovider.modifiedGuideState({ id: props, isShown: false, popModal: true, isOnBoardingGuide: true, screenName: "BrowserView" })
      setProvider.onBoardingGuideShown(props)
      let postHogJson = {
        "id": props,
        "isSeen": true,
        "autoDismiss": false,
        "source": screenNames.BrowserView
      };
      analyticsProvider.logPosthogAnalyticsJson(posthogEvents.OnBoardingGuide, postHogJson);
    } else {
      varProvider.appState = "active"
    }
  }

  async componentDidMount() {
    connection.orientationLockForMobile();
    browserViewNotificationDataObserver = varProvider.browserViewNotificationDataObserver.subscribe((data) => {
      // console.log("data", data);
      if (data?.url) {
        contentUrl = data?.url;
        notifId = data?.id;
        startUrl = contentUrl;
        currentInputText = contentUrl;
        this.onSubmitSearch();
        this.updateReadStatusOfNotification(notifId)
      }
    });
    if (notifId !== null) {
      this.updateReadStatusOfNotification(notifId)
    }
    this.initMaxHeight();
    this.dimensions = Dimensions.addEventListener("change", this.initMaxHeight);
    varProvider.connectionObserver.subscribe(() => {
      if (connection.isConnectedFun()) {
        //get oncampus-offcampus status from the api and set the proxy accordingly
        this.androidOnCampusProxy(false);
      }
    });

    modalObserver = varProvider.modalClosedObserver.subscribe((data) => {
      if (varProvider.currentScreen === screenNames.BrowserView && data.other) {
        if (this.state.showDownloadProgress || this.state.showGuide) {
          this.setState({
            showDownloadProgress: false,
            showGuide: false
          });
        }
        if (varProvider.modalClosedObserver) {
          let resJson = {
            "home": true,
            "other": false,
            "screen": screenNames.BrowserView,
          }
          varProvider.modalClosedObserver.next(resJson);
        }
      }
    });
    checkArrayForModal = varProvider.checkArrayForModal?.subscribe((data) => {
      //check if url is fully loaded and has no error then procceed flow of showing guide
      if (this.urlLoaded && currentUrl && !this.state.loadingPDFError && !nonHttpError && !httpError) {
        if (data.isBackground) {
          this.forceGuideState()
        }
        for (let i = 0; i < varProvider.onBoardingHomeGuideVar.length; i++) {
          const guide = varProvider.onBoardingHomeGuideVar[i];
          if (guide.screenName === screenNames.BrowserView) {
            if ((guide.id == "showhAccessBuddyIcon" && this.state.showAccessIcon) || (guide.id == "showbookmarkUrl" && showBookmarkGuide) || (guide.id == "showSaveArticle" && !this.state.isSaveButtonDisabled)) {
              if (typeof modalMappingBrowser[guide.id] !== "undefined") {
                modalMappingBrowser[guide.id](true, guide.delayTimer)
                varProvider.currentGuideActiveId = guide;
              }
              break;
            }
          }
        }
      }
    })


    //remove 'wv' and 'Version X.x' from default user agent string
    var existingUserAgent = await DeviceInfo.getUserAgent();
    if (Platform.OS == 'android') {
      var midUserAgent = existingUserAgent.replace(/; wv/g, '');
      newUserAgent = midUserAgent.replace(/Version\/[0-9].[0-9] /g, '');
      defaultUseragent = newUserAgent;
      if (contentUrl.includes("sciencedirect.com")) {
        if (changedUserAgent == "") {
          newUserAgent = newUserAgent.replace(
            /Chrome\/(\d+)\.\d+\.\d+\.\d+/g, // Corrected pattern
            "Chrome/$1.0.0.0" // Correct replacement
          );
          changedUserAgent = newUserAgent;
        }
      }
    }
    else {
      newUserAgent = existingUserAgent;
    }

    if (varProvider.whiteListedDomainList) {
      whitelistedDomainArr = varProvider.whiteListedDomainList.split(",");
    } else {
      whitelistedDomainArr = [];
    }

    if (Platform.OS == "android") {

      const shouldCheckVPN = await conProvider.useShouldCheckVPNFlag();
      console.log("shouldCheckVPN",shouldCheckVPN)
      if (shouldCheckVPN) {
        this.setProxyEnabledAndroid();
      } else {
        hostPortArray = [false, "0.0.0.0", 0, ""];
      }

      this.setState({
        didMountCalled: true,
        currentInputText: currentInputText,
        inputViewText: currentInputText,
        proxyObj: hostPortArray
      });

      if (this.searchInput && this.state.isShareButton) {
        this.searchInput.setNativeProps({
          text: contentUrl
        });
      }

      BackHandler.addEventListener('hardwareBackPress', this.handleBackPress);
      Orientation.addDeviceOrientationListener(this._onOrientationDidChange);
    }

    this.setState({
      didMountCalled: true,
      currentInputText: currentInputText,
      inputViewText: currentInputText
    });

    varProvider.currentScreen = screenNames.BrowserView;
    this.logScreenViewEvent(false);
    this.openSSOPage()
  }


  componentWillUnmount() {
    Orientation.removeDeviceOrientationListener(this._onOrientationDidChange);
    if (showGuideTimer) {
      clearTimeout(showGuideTimer)
    }
    if (startTriggerTimer) {
      clearTimeout(startTriggerTimer)
    }
    checkArrayForModal?.unsubscribe();
    this.dimensions.remove();

    if (Platform.OS == "android") {
      BackHandler.removeEventListener('hardwareBackPress', this.handleBackPress);
    }
    if (this.props.route.params.browserViewDidClosedCallback) {
      this.props.route.params.browserViewDidClosedCallback();
    } else {
      //if not opened from article view then only again lock to portrait
    }
    modalObserver.unsubscribe();
    this.logScreenViewEvent(true);
    varProvider.currentScreen = refScreen;
    whiteListedHost = "";
    browserViewNotificationDataObserver.unsubscribe();
    nonHttpError = "";
    httpError = "";
    this.urlLoaded = false;
  }

  checkForDomainMessage = async (url) => {
    htmlToShow = [];
    const domainRules = varProvider.instDomainList;
    let domainRulesBlocklist = await AsyncStorage.getItem("blackListedAccessDomain");
    domainRulesBlocklist = domainRulesBlocklist ? JSON.parse(domainRulesBlocklist) : []
    var domainRulesBlocklistArray = domainRulesBlocklist;
    if (domainRules && Array.isArray(domainRules) && domainRules.length > 0) {
      for (let i = 0; i < domainRules.length; i++) {
        const checkBlacklistIndex = domainRulesBlocklistArray.findIndex(({ id }) => id === domainRules[i].id);
        if (checkBlacklistIndex != -1) {
          if (domainRulesBlocklistArray[checkBlacklistIndex].time + ONE_DAY_IN_MS > Date.now()) {
            continue;
          } else {
            domainRulesBlocklistArray.splice(checkBlacklistIndex, 1);
            let newValue = JSON.stringify(domainRulesBlocklistArray)
            await AsyncStorage.setItem("blackListedAccessDomain", newValue)
          }
        }
        const checkURL = domainsProvider.matchUrlForDomainRule(domainRules[i].domains, url)

        if (checkURL.match) {
          const { value, name, id } = domainRules[i];
          htmlToShow.push({ name, value, id });
        }

      }
    }
    if (htmlToShow.length > 0) {
      this.setState({ showAccessIcon: true, isAiChatbotLoaded: true })
      setTimeout(() => {
        let data = { event_name: "showAccessIcon" }
        varProvider.triggerObserver?.next(data)
      }, 200)
    } else {
      this.setState({ showAccessIcon: false, isAiChatbotLoaded: varProvider.isAiChatbotEnabled })
    }
    const { params } = this.props.route;
    if (params.errorCode && varProvider.isAiChatbotEnabled) {
      chatBotProvider.triggerAIChatBot({ errorCode: params.errorCode, screenNames: screenNames.BrowserView });
      params.errorCode = "";
    }
  }


  async androidOnCampusProxy(isRetried) {
    const shouldCheckVPN = await conProvider.useShouldCheckVPNFlag();
    conProvider.getProxyTypeGraph().then((resData) => {
      var isOnCampus = (resData.type == "ON_CAMPUS");
      if (isOnCampus && !varProvider.allowUserstoManageValue) {
        //if oncampus then disable the proxy
        hostPortArray = [false, "0.0.0.0", 0, ""];
        this.setState({
          proxyObj: hostPortArray
        });
      } else if (varProvider.loginFlag && shouldCheckVPN) {
        this.setProxyEnabledAndroid();
      }
    }).catch(() => {
      if (!isRetried) {
        this.androidOnCampusProxy(true);
      } else if (varProvider.loginFlag && shouldCheckVPN) {
        //query failed two times so as fallback set the proxy
        this.setProxyEnabledAndroid();
      }
    });
  }
  _onOrientationDidChange = () => {
    if (isTablet()) {
      this.forceGuideState()
    }
  }

  forceGuideState = () => {
    switch (true) {
      case this.state.showShareGuide:
        this.setState({ showShareGuide: false }, () => {
          this.setState({ showShareGuide: true });
        });
        break;
      case this.state.showSaveGuide:
        this.setState({ showSaveGuide: false }, () => {
          this.setState({ showSaveGuide: true });
        });
        break;
      case this.state.showDownloadGuide:
        this.setState({ showDownloadGuide: false }, () => {
          this.setState({ showDownloadGuide: true });
        });
        break;
      case this.state.showAccessIconGuide:
        this.setState({ showAccessIconGuide: false }, () => {
          this.setState({ showAccessIconGuide: true });
        });
        break;
      default:
        break;
    }

  }

  logScreenViewEvent(isNavigatingBack) {
    let screenViewJson = {
      "name": isNavigatingBack ? refScreen : screenNames.BrowserView,
      "previous": isNavigatingBack ? screenNames.BrowserView : refScreen
    };
    analyticsProvider.logAnalyticsJson("ScreenView", screenViewJson);
  }

  setProxyEnabledAndroid() {
    if (varProvider.instituteProxyIP && whitelistedDomainArr.length != 0) {
      let domains = varProvider.whiteListedDomainList.split(',');
      // Add '*' in front of each domain
      let modifiedDomains = domains.map(domain => `*${domain}`);
      // Join the domains back into a single string
      let whitelistedDomains = modifiedDomains.join(',');
      hostPortArray = [true, varProvider.instituteProxyIP, varProvider.instituteProxyPort, whitelistedDomains];
      this.setState({
        proxyObj: hostPortArray
      });
    }
  }

  handleBackPress = () => {
    var shouldGoBack = false;
    if (this.state.canGoBack) {
      shouldGoBack = true;
      this.navBack();
    }
    return shouldGoBack;
  }

  initMaxHeight() {
    var sheight = Dimensions.get('window').height;
    this.setState({ refresh: !this.state.refresh, downloadProgressHeight: sheight * 0.8 });
  }

  exit() {
    if (Platform.OS == "ios") {
      this.webview.exit();
    }
    hostPortArray = [false, "0.0.0.0", 0, ""];
    this.setState({
      proxyObj: hostPortArray
    });
  }

  navBack() {
    if (this.webview) {
      reloadPdf = true
      this.webview.goBack();
    }
    if (downloadingpdf) {
      downloadingpdf.cancel((err) => { });
      downloadingpdf = null; // so that next time navback it does not call cancel on same request.
    }
  }

  navForward() {
    if (this.webview) {
      reloadPdf = true
      this.webview.goForward();
    }
  }

  navReload() {
    this.setState({
      loadingPDFError: false
    });
    if (this.webview) {
      reloadPdf = true
      this.webview.reload();
      this.setState({
        progress: true
      });
    }
  }

  bookmarkButton() {
    let androidPDFPreviewHTML = "https://appassets.myloft.xyz/assets/web/PreviewViewer.html";
    var fp;
    if (!this.state.progress) {
      if (currentUrl.includes(androidPDFPreviewHTML)) {
        fp = `
        var currentUrl = "${lastDownloadUrl}";
        var title = document.title;
        var webJson = {"type": "bookmark", "url": currentUrl, "title": title};
        var tempJson = JSON.stringify(webJson);`  + bridgeMessage + `void(0);
        `;
      } else {
        fp = `
        var currentUrl = window.location.href;
        var title = document.title;
        var webJson = {"type": "bookmark", "url": currentUrl, "title": title};
        var tempJson = JSON.stringify(webJson);` + bridgeMessage + `void(0);
        `;
      }
      if (this.webview) {
        this.injectJavascriptInWebview(fp);
      }
    }
    else {
      this.bookmarkLink(startUrl)
    }
  }

  bookmarkLink(finalUrl) {
    var rootDomain = colProvider.extractRootDomain(finalUrl);
    var tempJson = {
      "title": rootDomain,
      "url": finalUrl
    };
    homeProvider.addLinkGraph(tempJson).then((responseJson) => {
      if (responseJson["success"]) {
        var resJson = responseJson["data"];
        var resJsonlen = resJson.length; // fetching lenght to insert the latest userbookmark at the end.
        var tempList = [];
        for (var i = 0; i < resJson.length; i++) {
          if (resJson[i].url == finalUrl) {
            resJson[i]["orderIndex"] = resJsonlen - 1 // orderIndex will define the index at which userbookmark will be inserted
            tempList.push(resJson[i]);
          }
        }
        if (isHome) {
          this.props.route.params.callbackAddLink(tempList);
        } else if (refScreen == screenNames.Notifications || refScreen == screenNames.SearchNot) {
          varProvider.badge.route.params.callbackNotification(false, tempList);
        }
        else {
          homeProvider.insertBookmarkLink(tempList, 0);
        }
        let props = {
          IsBottomOffset: true,
          type1: toastProvider.TOAST_SUCCESS,
          title1: translate("BOOKMARK_SUCCESS")
        }
        toastProvider.show(props);
        analyticsProvider.logBookmarkSaveEvent(finalUrl);
      } else {
        var msgToDisplay = responseJson["msg"];
        let props = {
          IsBottomOffset: true,
          type1: toastProvider.TOAST_ERROR,
          title1: msgToDisplay
        }
        toastProvider.show(props);
      }
    });
    let dismissObj = {
      screenName: screenNames.BrowserView,
      fromAutoDismiss: true
    }
    setProvider.onBoardingGuideShown("showbookmarkUrl", dismissObj)
  }

  shareNativeArticle(url, title) {
    colProvider.ShareAction(false, title, url);
  }


  shareArticle() {
    // console.log("share article");
    var fp = `
    var currentUrl = window.location.href;
    var title = document.title;
    var webJson = {"type": "share", "url": currentUrl, "title": title};
    var tempJson = JSON.stringify(webJson);`
      + bridgeMessage +
      `void(0);
    `;
    if (this.webview) {
      this.injectJavascriptInWebview(fp);
    }
  }

  openSSOPage() {
    let fp;
    if (SAMLData) {
      if (SAMLData?.binding === 'post') {
        // Handle POST binding
        fp = `
        <html>
          <body onload="document.forms[0].submit()">
            <form method="POST" action="${contentUrl}">
              <input type="hidden" name="SAMLResponse" value="${SAMLData?.SAMLResponse}" />
            </form>
          </body>
        </html>`;
      } else if (SAMLData?.binding === 'get') {
        // Handle GET binding
        const redirectUrl = `${contentUrl}?SAMLResponse=${encodeURIComponent(SAMLData?.SAMLResponse)}`;
        fp = `
        <html>
          <body onload="window.location.href='${redirectUrl}'">
            <p>Redirecting to ${redirectUrl}...</p>
          </body>
        </html>`;
      } else {
        throw new Error('Unsupported binding method');
      }
      this.htmlSAMLContent = fp;
    }
  }

  injectJavascriptInWebview(fp) {
    if (Platform.OS == "ios") {
      this.webview.evaluateJavaScript(fp);
    } else {
      this.webview.injectJavaScript(fp)
    }
  }

  // SaveArticle popup
  saveArticleFromPopup() {
    // this.closeArticleSaverView();
    // suggested popup can be for bookmark saving suggestion or article saving suggestion
    if (addBookmarkMode) {
      this.bookmarkLink(currentUrl);
    } else {
      this.saveArticleBundle();
    }
  }

  saveArticleBundle() {
    if (this.state.articleSaverViewBottom._value) {
      this.closeArticleSaverView();
    }
    if (Platform.OS === "android" && this.state.isPDFFound) {
      varProvider.saveArticleJson[lastDownloadUrl] = {
        "isArticleSaved": false,
        "isTagSaved": false,
        "isCollectionSaved": false
      };
    } else {
      varProvider.saveArticleJson[currentUrl] = {
        "isArticleSaved": false,
        "isTagSaved": false,
        "isCollectionSaved": false
      };
      let dismissObj = {
        screenName: screenNames.BrowserView,
        fromAutoDismiss: true
      }
      setProvider.onBoardingGuideShown("showSaveArticle", dismissObj)
    }

    //timeout is required for ios to show toast message
    setTimeout(() => {
      if (Platform.OS == "ios") {
        // proceed according to received mimeType, either inject script to scrape article or save pdf file
        this.webview.getCurrentMimeType((mime) => {
          let arrMimes = ["application/pdf", "application/x-pdf"];
          if (arrMimes.indexOf(mime) > -1) {
            this.webview.saveFileFromWebview();
          } else {
            this.webview.evaluateJavaScript(`EntryPoint.myloftScrapArticleFromDOM({'url': window.location.href, 'dom': window.document, 'platform': '${Platform.OS}', 'deviceType': 'mobile', 'type': 'scrapeArticle'})`);
          }
        });
      } else {
        if (this.state.isPDFFound) {
          // save pdf file
          var title = null;
          if (pdfJson && pdfJson.title) {
            title = pdfJson.title;
          }

          var urlMD = MD5.MD5(lastDownloadUrl);
          var path = RNFetchBlob.fs.dirs.CacheDir + "/cachedPdf/" + urlMD + ".pdf";
          var destPath = RNFetchBlob.fs.dirs.DocumentDir + "/" + urlMD + ".pdf";

          RNFetchBlob.fs.exists(path).then((exist) => {
            // check if pdf already exist and then copy it to documentDir from cacheDir
            if (exist) {
              RNFetchBlob.fs.cp(path, destPath)
                .then(() => {
                  this.addPDF(lastDownloadUrl, title);
                })
                .catch(() => {
                  let props = {
                    IsBottomOffset: true,
                    type1: toastProvider.TOAST_ERROR,
                    title1: translate("PDF_FAILED")
                  }
                  toastProvider.show(props);
                })
            }
          });
          pdfJson = "";
        } else {
          // inject scraper js in webview to save html article, scraper will return response via onMyLOFTMessage
          if (this.webview) {
            var ar = [false,
              "scraperJS-2.js",
              `EntryPoint.myloftScrapArticleFromDOM({'url': window.location.href, 'dom': window.document, 'platform': '${Platform.OS}', 'deviceType': 'mobile', 'type': 'scrapeArticle'})`];
            this.webview.addScriptMyLOFT(ar);
          }
        }
      }
    }, 600);
    this.openAddTag();
  }

  openAddTag() {
    const { navigate } = this.props.navigation;
    navigate('AddTagMoveToSaveArticle', {
      "displayType": "saveToCol",
      "collectionText": this.state.collectionText,
      "saveText": this.state.saveText,
      "showDefaultCol": true,
      "orientation": orientation ? orientation : Orientation.getInitialOrientation(),
      "url": Platform.OS === "android" && this.state.isPDFFound ? lastDownloadUrl : currentUrl,
      'article': { tagList: [] },
      "callbackCollection": this.callbackCollection.bind(this),
      "openMoveToSavedCollection": this.openMoveToSavedCollection.bind(this),
      "refScreen": screenNames.BrowserView
    });
  }

  callbackCollection(colItem) {
    if (colItem) {
      varProvider.savedInCollectionDetails = {
        "savedInCollectionName": colItem.title,
        "savedInCollectionId": colItem.id
      }
      this.setState({ collectionText: colItem.title });
    }
  }


  openMoveToSavedCollection() {
    this.exit();
    varProvider.selectedCollectionName = varProvider.savedInCollectionDetails["savedInCollectionName"];
    varProvider.selectedCollectionId = varProvider.savedInCollectionDetails["savedInCollectionId"];
    varProvider.isCollectionTabChanged = true;
    varProvider.fromBroswerView = true;
    this.props.navigation.dispatch(StackActions.popToTop());
    this.props.navigation.navigate('Collections')
    varProvider.activeTabIndex = 2
  }

  saveArticle() {
    // console.log("save article");
    var fp = `
    var currentUrl = window.location.href;
    var webJson = {"type": "readItLater", "url": currentUrl};
    var tempJson = JSON.stringify(webJson);`
      + bridgeMessage +
      `void(0);
    `;
    if (this.webview) {
      this.injectJavascriptInWebview(fp);
    }
  }

  // to check whether given mimeType file should be downloaded or not according to exportFileSupport.json
  shouldDownloadType(mimeType) {
    var aJson = {
      shouldDownload: false
    };
    for (var i = 0; i < allowedDownloadTypes.length; i++) {
      if (mimeType.includes(allowedDownloadTypes[i].mimeType)) {
        aJson = allowedDownloadTypes[i];
        aJson["shouldDownload"] = true;
        break;
      }
    }
    return aJson;
  }

  requestFileStoragePermission() {
    return new Promise(async (resolve, reject) => {
      // for android 10 and above file storage permission is not required
      if (Platform.Version >= 29) {
        resolve();
      } else {
        try {
          const granted = await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE);
          // console.log(granted);
          if (granted === PermissionsAndroid.RESULTS.GRANTED) {
            resolve();
          } else {
            // show some message if never ask again is selected
            Alert.alert(
              translate("PERMISSION_TITLE"),
              translate("PERMISSION_STORAGE_DESCREPTION"),
              [
                {
                  text: translate("PERMISSION_LEFT_BUTTON"),
                  onPress: () => { reject(); },
                  style: 'cancel',
                },
                {
                  text: translate("PERMISSION_RIGHT_BUTTON"),
                  onPress: () => {
                    AppSettingsModule.openAppSettings();
                    reject();
                  },
                },
              ],
            );
          }
        } catch (err) {
          reject();
        }
      }
    });
  }

  // to fetch the body data for proquest post download by injecting javascript
  fetchBodyForProquest(url, urlForFileName) {
    var fp = `
    var inputElem = document.querySelectorAll("#startDownloadHidden form#getFileForm input[name='t:formdata']")[0];
    var webJson = {"type": "proquestPostDownload", "url": "${url}", "urlForFileName": "${urlForFileName}", "key": inputElem.name, "value": inputElem.value};
    var tempJson = JSON.stringify(webJson);`
      + bridgeMessage +
      `void(0);
    `;
    if (this.webview) {
      this.injectJavascriptInWebview(fp);
    }
  }

  // to fetch the body data for indiastatagri and indiastat post download by injecting javascript
  fetchBodyForIndiaStatAgri(url, mimeType) {
    var fp = `
    var inputElem = document.querySelectorAll(".download_text form input[name='__RequestVerificationToken']")[0];
    var webJson = {"type": "indiastatagriPostDownload", "url": "${url}", "mimeType": "${mimeType}", "key": inputElem.name, "value": inputElem.value};
    var tempJson = JSON.stringify(webJson);`
      + bridgeMessage +
      `void(0);
    `;
    if (this.webview) {
      this.injectJavascriptInWebview(fp);
    }
  }

  // to fetch the body data for mhmedical post download by injecting javascript
  fetchBodyForMHMedical(url, urlForFileName, originalMimeType) {
    var fp = `
    var inputs = document.querySelectorAll("form[action='/MGHCustom/DownloadPdf/'] input");
    let arr = [];
    for(let i = 0; i < inputs.length; i++){
      arr.push({
        name: inputs[i].name,
        data: inputs[i].value
      });
    }
    var webJson = {"type": "mhmedicalPostDownload", "url": "${url}", "urlForFileName": "${urlForFileName}", "mimeType": "${originalMimeType}", "bodyJSON": JSON.stringify(arr) };
    var tempJson = JSON.stringify(webJson);`
      + bridgeMessage +
      `void(0);
    `;
    if (this.webview) {
      this.injectJavascriptInWebview(fp);
    }
  }

  // to fetch the body data for dustri post download by injecting javascript
  fetchBodyForDustri(url, originalMimeType, fileName) {
    // querySelector will find input element whose value contains given filename
    var fp = `
    var inputElem = document.querySelector("input[value*='${fileName}']");
    var webJson = {"type": "dustriPostDownload", "url": "${url}", "mimeType": "${originalMimeType}", "filePath": inputElem.value };
    var tempJson = JSON.stringify(webJson);`
      + bridgeMessage +
      `void(0);
    `;
    if (this.webview) {
      this.injectJavascriptInWebview(fp);
    }
  }

  // to fetch the body data for igi-global post download by injecting javascript
  fetchBodyForIGIGlobal(url, originalMimeType) {
    var fp = `
    var inputs = document.querySelectorAll("form input[type='hidden']");
    let arr = [];
    for(let i = 0; i < inputs.length; i++){
      arr.push({
        name: inputs[i].name,
        data: inputs[i].value
      });
    }
    var webJson = {"type": "igiglobalPostDownload", "url": "${url}", "mimeType": "${originalMimeType}", "bodyJSON": JSON.stringify(arr) };
    var tempJson = JSON.stringify(webJson);`
      + bridgeMessage +
      `void(0);
    `;
    if (this.webview) {
      this.injectJavascriptInWebview(fp);
    }
  }

  // to fetch the body data for corporate law advisor post download by injecting javascript
  fetchBodyForCLA(url, originalMimeType) {
    var fp = `
    let inputButton = document.querySelector("form input[name='btnPrintTop']");
    var tempDoc;
    if(inputButton) {
      tempDoc = document;
    } else {
      tempDoc = document.querySelector("iframe#fancybox-frame").contentDocument;
    }
    var inputs = tempDoc.querySelectorAll("form input[type='hidden']");
      let arr = [];
      for(let i = 0; i < inputs.length; i++){
        arr.push({
          name: inputs[i].name,
          data: inputs[i].value
        });
      }
      let inputBtn = tempDoc.querySelector("form input[name='btnPrintTop']");
      arr.push({
        name: inputBtn.name,
        data: inputBtn.value
      });
    var webJson = {"type": "claPostDownload", "url": "${url}", "mimeType": "${originalMimeType}", "bodyJSON": JSON.stringify(arr) };
    var tempJson = JSON.stringify(webJson);`
      + bridgeMessage +
      `void(0);
    `;
    if (this.webview) {
      this.injectJavascriptInWebview(fp);
    }
  }

  // to fetch the body data for gale academic onefile post download by injecting javascript
  fetchBodyForGale(url, urlForFileName, originalMimeType) {
    var fp = `
    var inputs = document.querySelectorAll("form#generatePdfForm input");
    let arr = [];
    for(let i = 0; i < inputs.length; i++){
      arr.push({
        name: inputs[i].name,
        data: inputs[i].value
      });
    }
    let textareaElem = document.querySelector("form#generatePdfForm textarea");
    arr.push({
      name: textareaElem.name,
      data: textareaElem.value
    });

    var webJson = {"type": "galePostDownload", "url": "${url}", "urlForFileName": "${urlForFileName}", "mimeType": "${originalMimeType}", "bodyJSON": JSON.stringify(arr) };
    var tempJson = JSON.stringify(webJson);`
      + bridgeMessage +
      `void(0);
    `;
    if (this.webview) {
      this.injectJavascriptInWebview(fp);
    }
  }

  // to fetch the body data for engineering village post download by injecting javascript
  fetchBodyForEngineeringVillage(url, originalMimeType, fileName, isPDF) {
    var fp = `
    var inputs = document.querySelectorAll("form#download input");
    let arr = [];
    for(let i = 0; i < inputs.length; i++){
      if(inputs[i].type == "hidden") {
        arr.push({
          name: inputs[i].name,
          data: inputs[i].value
        });
      } else if((inputs[i].type == "radio" || inputs[i].type == "checkbox") && inputs[i].checked) {
        arr.push({
          name: inputs[i].name,
          data: inputs[i].value
        });
      }
    }

    var webJson = {"type": "engineeringvillagePostDownload", "url": "${url}", "mimeType": "${originalMimeType}", "filePath": "${fileName}", "isPDF": ${isPDF}, "bodyJSON": JSON.stringify(arr) };
    var tempJson = JSON.stringify(webJson);`
      + bridgeMessage +
      `void(0);
    `;
    if (this.webview) {
      this.injectJavascriptInWebview(fp);
    }
  }

  // to fetch the body data for ebscohost ebooks post download by injecting javascript
  fetchBodyForEbscoEbooks(url, originalMimeType) {
    var fp = `
    var tempDoc = document.querySelector("iframe#printFrame").contentDocument;
    var inputs = tempDoc.querySelectorAll("form#printForm input");
    let arr = [];
    for(let i = 0; i < inputs.length; i++){
      arr.push({
        name: inputs[i].name,
        data: inputs[i].value
      });
    }
    let textareaElem = tempDoc.querySelector("form#printForm textarea");
    arr.push({
      name: textareaElem.name,
      data: textareaElem.value
    });

    var webJson = {"type": "ebscoebooksPostDownload", "url": "${url}", "mimeType": "${originalMimeType}", "bodyJSON": JSON.stringify(arr) };
    var tempJson = JSON.stringify(webJson);`
      + bridgeMessage +
      `void(0);
    `;
    if (this.webview) {
      this.injectJavascriptInWebview(fp);
    }
  }
  // to fetch the body data for concrete ebooks POST download by injecting javascript
  fetchBodyForConcrete(url, originalMimeType, isPDF) {
    var fp = `
      var inputs = document.querySelectorAll('form#Form input');
      let arr = [];
      for(let i = 0; i < inputs.length; i++){
        if(inputs[i].type == 'hidden' || ( inputs[i].type == 'submit' && inputs[i].value && inputs[i].value.includes("Download") )) {
        arr.push({
          name: inputs[i].name,
          data: inputs[i].value
        });
        } 
      }

      var webJson = {"type": "concretePostDownload", "url": "${url}", "mimeType": "${originalMimeType}", "isPDF": ${isPDF}, "bodyJSON": JSON.stringify(arr) };
      var tempJson = JSON.stringify(webJson);`
      + bridgeMessage +
      `void(0);
      `;
    if (this.webview) {
      this.injectJavascriptInWebview(fp);
    }
  }

  processPDFFileType = (webJson, fileName) => {
    if (webJson.url.includes("dustri.com") && webJson.url.includes("index.php") && fileName) {
      // For this dustri post download, every pdf is being downloaded from same url(and we use md5 of url to store filename so it does not allow two pdfs with same url) 
      // to fix this we will generate dynamic url from the body data for each file download
      // fileName is required to identify input element for specific file download(since there are multiple form inputs)
      this.fetchBodyForDustri(webJson.url, webJson.mimeType, fileName);
    } else if (webJson.url.includes("igi-global.com") && (webJson.url.includes("gateway/article") || webJson.url.includes("gateway/issue"))) {
      // igi-global post download patch
      this.fetchBodyForIGIGlobal(webJson.url, webJson.mimeType);
    } else if (webJson.url.includes("claonline.in") && (webJson.url.includes("UserAdmin/DisplayArticle") || webJson.url.includes("UserAdmin/DisplayCaseLaws") || webJson.url.includes("UserAdmin/DisplayNotify") || webJson.url.includes("UserAdmin/DisplayQuery"))) {
      // corporate law advisor post download patch
      this.fetchBodyForCLA(webJson.url, webJson.mimeType);
    } else if (webJson.url.includes("gale.com") && webJson.url.includes("pdfGenerator/html")) {
      // gale academic onefile post download patch
      // For this gale academic onefile post download, every pdf is being downloaded from same url(and we use md5 of url to store filename so it does not allow two pdfs with same url) 
      // to fix this we are storing that article's url in `pdfPatchJson` when that article page gets loaded in webview and at that time we are also storing title as well
      let urlForFileName = pdfPatchJson.url ? pdfPatchJson.url : webJson.url;
      pdfJson = { "title": pdfPatchJson.title ? pdfPatchJson.title : null };

      this.fetchBodyForGale(webJson.url, urlForFileName, webJson.mimeType);
    } else if (webJson.url.includes("engineeringvillage.com") && webJson.url.includes("delivery/download/submit")) {
      // engineering village post download patch
      // For this engineering village post download, every pdf is being downloaded from same url(and we use md5 of url to store filename so it does not allow two pdfs with same url) 
      // to fix this we will generate dynamic url from the file name received from content-disposition header
      this.fetchBodyForEngineeringVillage(webJson.url, webJson.mimeType, fileName, true);
    } else if (webJson.url.includes("ebscohost.com") && webJson.url.includes("ebookdelivery/DeliverPdfPage")) {
      // ebscohost ebooks post download patch
      this.fetchBodyForEbscoEbooks(webJson.url, webJson.mimeType);
    } else if (webJson.url.includes("concrete.org") && webJson.url.includes("DOWNLOAD")) {
      // concrete pdf post download patch
      this.fetchBodyForConcrete(webJson.url, webJson.mimeType, true);
    } else {
      reloadPdf = false // to restor  e thr loadingPdfError state when loadStart new pdf download request is called
      // load blank pdf viewer when pdf file gets detected
      isPDFSaved = false
      let timeNow = Date.now()
      this.openPDFViewerWithNoFile(timeNow);
      lastDownloadUrl = webJson.url;
      this.injectPdfScript();
      // timeout is needed to load the pdf in pdfviewer
      setTimeout(() => {
        if (!reloadPdf) // To cancel the pdf download request before even rnfetchblob request is created otherwise the pdf will be download in background
          this.downloadPDF(webJson.url, null, null, timeNow, webJson.mimeType);
      }, 1000)
      this.setState({ inputViewText: lastDownloadUrl })
    }
  }

  processOtherFileType = (webJson) => {
    // indiastatagri and indiastat post download patch
    if ((webJson.url.includes("indiastatagri.com") || webJson.url.includes("indiastat.com")) && webJson.url.includes("SubSection/DownloadTable")) {
      this.fetchBodyForIndiaStatAgri(webJson.url, webJson.mimeType.toLowerCase());
    } else if (webJson.url.includes("engineeringvillage.com") && webJson.url.includes("delivery/download/submit")) {
      this.fetchBodyForEngineeringVillage(webJson.url, webJson.mimeType.toLowerCase(), "", false);
    } else if (webJson.url.includes("concrete.org") && webJson.url.includes("EXCEL")) {
      // concrete pdf post download patch
      this.fetchBodyForConcrete(webJson.url, webJson.mimeType, false);
    } else {
      this.requestFileStoragePermission().then(() => {
        lastDownloadUrl = webJson.url;
        this.setState({
          showDownloadProgress: true,
          fileDownloadStatus: staticConfig.fileDownloadInProgress,
          showHelp: false,
          fileType: allowedTypeJson.fileType,
          instructionHtml: null
        });
        this.downloadAllowedFileTypes(webJson.url, webJson.mimeType, allowedTypeJson.fileExtension);
      });
    }
  }

  downloadFileUsingMimeType = (webJson) => {
    if (webJson.mimeType) {
      allowedTypeJson = this.shouldDownloadType(webJson.mimeType.toLowerCase());
      if (webJson.mimeType.toLowerCase().includes("pdf")) {
        this.processPDFFileType(webJson, null);
      } else if (allowedTypeJson.shouldDownload) {
        this.processOtherFileType(webJson)
      } else {
        Linking.openURL(webJson.url);
      }
    }
    else {
      Linking.openURL(webJson.url);
    }
  }


  onMyLOFTMessage(event) {
    // console.log("on myloft message");
    if (event && event.nativeEvent && event.nativeEvent.data) {

      try {
        var webJson = JSON.parse(event.nativeEvent.data);
        // console.log(webJson);
        if (webJson.type == "downloadStart") {
          // received this download detection event from native side in android
          //Patch for "Core" database blob pdf download
          if (webJson.url.startsWith("blob")) {
            if (webJson.url.includes("blob:https://core.ac.uk")) {
              pdfPatchJson.url = "https://core.ac.uk/download/" + pdfPatchJson.url.split("/").slice(-1) + ".pdf"
              this.processPDFFileType(pdfPatchJson, null);
            }
            else {
              this.injectPdfScript();
              this.downloadBlob(webJson.url);
            }
          } else if (webJson.url.includes("proquest.com") && webJson.url.includes("saveasdownloadprogress.getfileform")) {
            // Proquest post download patch
            if (webJson.source == "Patch") {
              // above condition is added because in latest version of webview, it detects this download request in download listener also
              // so to avoid two callbacks this has been done specifically for this proquest post download

              // For this proquest post download, every pdf is being downloaded from same url(and we use md5 of url to store filename so it does not allow two pdfs with same url) 
              // to fix this we are storing that article's url in `pdfPatchJson` when that article page gets loaded in webview and at that time we are also storing title as well
              let urlForFileName = pdfPatchJson.url ? pdfPatchJson.url : webJson.url;
              pdfJson = { "title": pdfPatchJson.title ? pdfPatchJson.title : null };
              this.fetchBodyForProquest(webJson.url, urlForFileName);
            }
          } else if (webJson.url.includes("mhmedical.com") && webJson.url.includes("MGHCustom/DownloadPdf")) {
            // For this mhmedical post download, every pdf is being downloaded from same url(and we use md5 of url to store filename so it does not allow two pdfs with same url) 
            // to fix this we are storing that article's url in `pdfPatchJson` when that article page gets loaded in webview and at that time we are also storing title as well
            let urlForFileName = pdfPatchJson.url ? pdfPatchJson.url : webJson.url;
            pdfJson = { "title": pdfPatchJson.title ? pdfPatchJson.title : null };
            this.fetchBodyForMHMedical(webJson.url, urlForFileName, webJson.mimeType);
          } else if (webJson.url.includes("bloomsburyappliedvisualarts.com") && webJson.url.includes("app/downloadpdf")) {
            // For this bloomsburyappliedvisualarts pdf download we are not getting any filetype to identify the type of file to download so using this patch to identify the file as pdf
            this.processPDFFileType(webJson, null);
          } else if (webJson.contentDisposition) {
            // to identify filetype/mimetype based on content Disposition value
            allowedTypeJson = {};
            var fileName = this.getFileNameFromContentDisposition(webJson.contentDisposition);
            if (fileName) {
              var fileExtension = this.getExtensionFromFileName(fileName);
              for (var i = 0; i < allowedDownloadTypes.length; i++) {
                if (fileExtension.toLowerCase().includes(allowedDownloadTypes[i].fileExtension)) {
                  allowedTypeJson = allowedDownloadTypes[i];
                  allowedTypeJson["shouldDownload"] = true;
                  break;
                }
              }
              if (fileExtension && fileExtension.toLocaleLowerCase() == ".pdf") {
                this.processPDFFileType(webJson, fileName);
              }
              else if (allowedTypeJson.shouldDownload) {
                this.processOtherFileType(webJson)
              }
              else if (webJson.mimeType.toLowerCase().includes("application/txt")) {
                if (fileExtension && fileExtension == ".ocdf") {
                  //do nothing. in case of rbdigital audiobooks, no need to download this file
                } else {
                  Linking.openURL(webJson.url);
                }
              }
              else {
                this.downloadFileUsingMimeType(webJson);
              }
            }
            else {
              this.downloadFileUsingMimeType(webJson);
            }
          }
          else if (webJson.mimeType) {
            this.downloadFileUsingMimeType(webJson);
          } else {
            Linking.openURL(webJson.url);
          }
        } else if (webJson.type == "blobPDF") {
          // blob data has been downloaded for pdf in base64 format
          if (webJson.blob) {
            // load blank pdf viewer when pdf file gets detected
            reloadPdf = false
            isPDFSaved = false
            let timeNow = Date.now()
            this.openPDFViewerWithNoFile(timeNow);
            lastDownloadUrl = currentUrl;
            this.setState({ inputViewText: lastDownloadUrl })
            setTimeout(() => {
              // timeout is needed to load the pdf in pdfviewer
              this.downloadBase64(webJson.blob, lastDownloadUrl, timeNow);
            }, 1000)
          }
        } else if (webJson.type == "proquestPostDownload") {
          // proquest post download patch, this gets called by injected javascript from `fetchBodyForProquest` function
          // load blank pdf viewer when pdf file gets detected
          reloadPdf = false // to update the loadingPdfError state when loadStart new pdf download request is called
          isPDFSaved = false
          let timeNow = Date.now()
          this.openPDFViewerWithNoFile(timeNow);
          lastDownloadUrl = webJson.urlForFileName;
          // prepare body data json fetched from injected javascript
          let jsonArr = [{
            "name": webJson.key,
            "data": webJson.value
          }];
          this.setState({ inputViewText: lastDownloadUrl })
          setTimeout(() => {
            // timeout is needed to load the pdf in pdfviewer
            if (!reloadPdf) // To cancel the pdf download request before even rnfetchblob request is created otherwise the pdf will be download in background
              this.downloadPDF(webJson.url, jsonArr, webJson.urlForFileName, timeNow, null);
          }, 1000);
        } else if (webJson.type == "indiastatagriPostDownload") {
          // indiastatagri and indiastat post download patch, this gets called by injected javascript from `fetchBodyForIndiaStatAgri` function
          this.requestFileStoragePermission().then(() => {
            lastDownloadUrl = webJson.url;
            this.setState({
              showDownloadProgress: true,
              fileDownloadStatus: staticConfig.fileDownloadInProgress,
              showHelp: false,
              fileType: allowedTypeJson.fileType,
              instructionHtml: null
            });
            // prepare body data json fetched from injected javascript
            let jsonArr = [{
              "name": webJson.key,
              "data": webJson.value
            }];
            this.downloadAllowedFileTypes(webJson.url, webJson.mimeType, allowedTypeJson.fileExtension, jsonArr);
          });
        } else if (webJson.type == "mhmedicalPostDownload") {
          // mhmedical post download patch, this gets called by injected javascript from `fetchBodyForMHMedical` function
          // load blank pdf viewer when pdf file gets detected
          reloadPdf = false // to update the loadingPdfError state when loadStart new pdf download request is called
          isPDFSaved = false
          let timeNow = Date.now()
          this.openPDFViewerWithNoFile(timeNow);
          // TODO: decide whether here we should use urlForFileName or url (if we keep url saving file won't work)
          lastDownloadUrl = webJson.urlForFileName;
          // prepare body data json fetched from injected javascript
          let jsonArr = JSON.parse(webJson.bodyJSON);
          this.setState({ inputViewText: lastDownloadUrl })
          setTimeout(() => {
            // timeout is needed to load the pdf in pdfviewer
            if (!reloadPdf) // To cancel the pdf download request before even rnfetchblob request is created otherwise the pdf will be download in background
              this.downloadPDF(webJson.url, jsonArr, webJson.urlForFileName, timeNow, webJson.mimeType);
          }, 1000);
        } else if (webJson.type == "dustriPostDownload") {
          // dustri post download patch, this gets called by injected javascript from `fetchBodyForDustri` function
          // load blank pdf viewer when pdf file gets detected
          reloadPdf = false // to update the loadingPdfError state when loadStart new pdf download request is called
          isPDFSaved = false
          let timeNow = Date.now()
          this.openPDFViewerWithNoFile(timeNow);

          // here we are dynamically generating url by which we'll save file in storage
          let urlForFileName = "https://www.dustri.com/" + webJson.filePath;
          lastDownloadUrl = urlForFileName;

          this.setState({ inputViewText: lastDownloadUrl })
          setTimeout(() => {
            // timeout is needed to load the pdf in pdfviewer
            if (!reloadPdf) // To cancel the pdf download request before even rnfetchblob request is created otherwise the pdf will be download in background
              this.downloadPDF(urlForFileName, null, null, timeNow, webJson.mimeType);
          }, 1000);
        } else if (webJson.type == "igiglobalPostDownload") {
          // igi-global post download patch, this gets called by injected javascript from `fetchBodyForIGIGlobal` function
          // load blank pdf viewer when pdf file gets detected
          reloadPdf = false // to update the loadingPdfError state when loadStart new pdf download request is called
          isPDFSaved = false
          let timeNow = Date.now()
          this.openPDFViewerWithNoFile(timeNow);

          lastDownloadUrl = webJson.url;
          // prepare body data json fetched from injected javascript
          let jsonArr = JSON.parse(webJson.bodyJSON);

          this.setState({ inputViewText: lastDownloadUrl })
          setTimeout(() => {
            // timeout is needed to load the pdf in pdfviewer
            if (!reloadPdf) // To cancel the pdf download request before even rnfetchblob request is created otherwise the pdf will be download in background
              this.downloadPDF(webJson.url, jsonArr, webJson.url, timeNow, webJson.mimeType);
          }, 1000);
        } else if (webJson.type == "claPostDownload") {
          // corporate law advisor post download patch, this gets called by injected javascript from `fetchBodyForCLA` function
          // load blank pdf viewer when pdf file gets detected
          reloadPdf = false // to update the loadingPdfError state when loadStart new pdf download request is called
          isPDFSaved = false
          let timeNow = Date.now()
          this.openPDFViewerWithNoFile(timeNow);

          lastDownloadUrl = webJson.url;
          // prepare body data json fetched from injected javascript
          let jsonArr = JSON.parse(webJson.bodyJSON);

          this.setState({ inputViewText: lastDownloadUrl })
          setTimeout(() => {
            // timeout is needed to load the pdf in pdfviewer
            if (!reloadPdf) // To cancel the pdf download request before even rnfetchblob request is created otherwise the pdf will be download in background
              this.downloadPDF(webJson.url, jsonArr, webJson.url, timeNow, webJson.mimeType);
          }, 1000);
        } else if (webJson.type == "galePostDownload") {
          // gale post download patch, this gets called by injected javascript from `fetchBodyForGale` function
          // load blank pdf viewer when pdf file gets detected
          reloadPdf = false // to update the loadingPdfError state when loadStart new pdf download request is called
          isPDFSaved = false
          let timeNow = Date.now()
          this.openPDFViewerWithNoFile(timeNow);

          lastDownloadUrl = webJson.urlForFileName;
          // prepare body data json fetched from injected javascript
          let jsonArr = JSON.parse(webJson.bodyJSON);

          this.setState({ inputViewText: lastDownloadUrl })
          setTimeout(() => {
            // timeout is needed to load the pdf in pdfviewer
            if (!reloadPdf) // To cancel the pdf download request before even rnfetchblob request is created otherwise the pdf will be download in background
              this.downloadPDF(webJson.url, jsonArr, webJson.urlForFileName, timeNow, webJson.mimeType);
          }, 1000);
        } else if (webJson.type == "engineeringvillagePostDownload") {
          if (webJson.isPDF) {
            // engineering village post download patch, this gets called by injected javascript from `fetchBodyForEngineeringVillage` function
            // load blank pdf viewer when pdf file gets detected
            reloadPdf = false // to update the loadingPdfError state when loadStart new pdf download request is called
            isPDFSaved = false
            let timeNow = Date.now()
            this.openPDFViewerWithNoFile(timeNow);

            // here we are dynamically generating url by which we'll save file in storage
            let urlForFileName = "https://www.engineeringvillage.com/" + webJson.filePath;
            lastDownloadUrl = urlForFileName;
            // prepare body data json fetched from injected javascript
            let jsonArr = JSON.parse(webJson.bodyJSON);

            this.setState({ inputViewText: lastDownloadUrl })
            setTimeout(() => {
              // timeout is needed to load the pdf in pdfviewer
              if (!reloadPdf) // To cancel the pdf download request before even rnfetchblob request is created otherwise the pdf will be download in background
                this.downloadPDF(webJson.url, jsonArr, urlForFileName, timeNow, webJson.mimeType);
            }, 1000);
          } else {
            // engineering village post download patch, this gets called by injected javascript from `fetchBodyForEngineeringVillage` function
            this.requestFileStoragePermission().then(() => {
              lastDownloadUrl = webJson.url;
              this.setState({
                showDownloadProgress: true,
                fileDownloadStatus: staticConfig.fileDownloadInProgress,
                showHelp: false,
                fileType: allowedTypeJson.fileType,
                instructionHtml: null
              });
              // prepare body data json fetched from injected javascript
              let jsonArr = JSON.parse(webJson.bodyJSON);

              this.downloadAllowedFileTypes(webJson.url, webJson.mimeType, allowedTypeJson.fileExtension, jsonArr);
            });
          }
        } else if (webJson.type == "ebscoebooksPostDownload") {
          // ebsco ebooks post download patch, this gets called by injected javascript from `fetchBodyForEbscoEbooks` function
          // load blank pdf viewer when pdf file gets detected
          reloadPdf = false // to update the loadingPdfError state when loadStart new pdf download request is called
          isPDFSaved = false
          let timeNow = Date.now()
          this.openPDFViewerWithNoFile(timeNow);

          lastDownloadUrl = webJson.url;
          // prepare body data json fetched from injected javascript
          let jsonArr = JSON.parse(webJson.bodyJSON);

          this.setState({ inputViewText: lastDownloadUrl })
          setTimeout(() => {
            // timeout is needed to load the pdf in pdfviewer
            if (!reloadPdf) // To cancel the pdf download request before even rnfetchblob request is created otherwise the pdf will be download in background
              this.downloadPDF(webJson.url, jsonArr, webJson.url, timeNow, webJson.mimeType);
          }, 1000);
        } else if (webJson.type == 'ppaDOI') {
          this.openCloseOrderDetailBottomsheet(false);
          // console.log('ppaDOI webjson', webJson.doi);
          const ppaInjectionConfig = JSON.parse(this.PPASearchConfigItem?.PPAInjectionConfig);
          if (ppaInjectionConfig && ppaInjectionConfig.mobile && ppaInjectionConfig.mobile.deleteElement) {
            this.deleteElementforPPA(ppaInjectionConfig.mobile.deleteElement);
          }
          if (!webJson.doi || (webJson.doi && !conProvider.isValidDOI(webJson.doi))) {
            this.openCloseOrderDetailBottomsheet(false)
          } else {
            let filterQuery = `works/${webJson.doi}?mailto=support@myloft.xyz`
            // console.log('filterQuery', filterQuery);
            conProvider.getJournalArticles(filterQuery).then((data) => {
              this.ppaJournalData = data.message;
              // console.log('ppaJournalData', this.ppaJournalData);
              // console.log('data:==>', this.ppaJournalData['title'][0]);
              if (this.PPASearchConfigItem?.PPAInstituteConfig) {
                const ALL = JSON.parse(this.PPASearchConfigItem?.PPAInstituteConfig)["ALL"];
                const ALL_WITH_ISSN = JSON.parse(this.PPASearchConfigItem?.PPAInstituteConfig)["ALL_WITH_ISSN"];
                const REQUEST = JSON.parse(this.PPASearchConfigItem?.PPAInstituteConfig)["REQUEST"];
                const REQUEST_WITH_ISSN = JSON.parse(this.PPASearchConfigItem?.PPAInstituteConfig)["REQUEST_WITH_ISSN"];
                if (ALL) {
                  this.openCloseOrderDetailBottomsheet(true)
                } else if (ALL_WITH_ISSN) {
                  conProvider.checkIssnForPPA(data.message['ISSN'][0]).then((res) => {
                    if (res?.length > 0) {
                      this.openCloseOrderDetailBottomsheet(true)
                    }
                  }).catch((error) => {
                    this.openCloseOrderDetailBottomsheet(false)
                    // console.log('PPASearchConfigItem, ALL_WITH_ISSN', error);
                  })
                } else if (REQUEST || REQUEST_WITH_ISSN) {
                  this.checkRequestPPA(ppaInjectionConfig)
                }
              }

            }).catch((error) => {
              this.openCloseOrderDetailBottomsheet(false)
              // console.log('error', error);
            })
          }
        } else if (webJson.type == 'checkRequestPPA') {
          // console.log('checkRequestPPA', webJson);
          if (webJson.requestFound) {
            const REQUEST_WITH_ISSN = JSON.parse(this.PPASearchConfigItem?.PPAInstituteConfig)["REQUEST_WITH_ISSN"];
            if (REQUEST_WITH_ISSN) {
              conProvider.checkIssnForPPA(this.ppaJournalData['ISSN'][0]).then((res) => {
                if (res?.length > 0) {
                  this.openCloseOrderDetailBottomsheet(true)
                }
              }).catch((error) => {
                this.openCloseOrderDetailBottomsheet(false)
                // console.log('PPASearchConfigItem, ALL_WITH_ISSN', error);
              })
            } else {
              this.openCloseOrderDetailBottomsheet(true)
            }
          }
        }
        else if (webJson.type == "concretePostDownload") {
          if (webJson.isPDF) {
            // concrete post download patch, this gets called by injected javascript from `fetchBodyForEngineeringVillage` function
            // load blank pdf viewer when pdf file gets detected
            reloadPdf = false // to update the loadingPdfError state when loadStart new pdf download request is called
            isPDFSaved = false
            let timeNow = Date.now()
            this.openPDFViewerWithNoFile(timeNow);

            // here we are dynamically generating url by which we'll save file in storage
            lastDownloadUrl = webJson.url;
            // prepare body data json fetched from injected javascript
            let jsonArr = JSON.parse(webJson.bodyJSON);
            // console.log(jsonArr)
            this.setState({ inputViewText: lastDownloadUrl })
            setTimeout(() => {
              // timeout is needed to load the pdf in pdfviewer
              if (!reloadPdf) // To cancel the pdf download request before even rnfetchblob request is created otherwise the pdf will be download in background
                this.downloadPDF(webJson.url, jsonArr, webJson.url, timeNow, webJson.mimeType);
            }, 1000);
          } else {
            // engineering village post download patch, this gets called by injected javascript from `fetchBodyForEngineeringVillage` function
            this.requestFileStoragePermission().then(() => {
              lastDownloadUrl = webJson.url;
              this.setState({
                showDownloadProgress: true,
                fileDownloadStatus: staticConfig.fileDownloadInProgress,
                showHelp: false,
                fileType: allowedTypeJson.fileType,
                instructionHtml: null
              });
              // prepare body data json fetched from injected javascript
              let jsonArr = JSON.parse(webJson.bodyJSON);

              this.downloadAllowedFileTypes(webJson.url, webJson.mimeType, allowedTypeJson.fileExtension, jsonArr);
            });
          }
        } else if (webJson.type == "PDFLoaded") {
          // pdf preview has finished
          this.setState({
            progress: false
          });
        } else if (webJson.type == "PDFPageRendered") {
        } else if (webJson.type == "onURLUpdate") {
          this.onURLUpdate(webJson);
        } else if (webJson.type == "pdfTitle") {
          // console.log("pdf title detected");
          pdfJson = webJson;
        } else if (webJson.type == "share") {
          var sharItem = webJson;
          this.shareNativeArticle(sharItem.url, sharItem.title);
        } else if (webJson.type == "bookmark") {
          this.bookmarkLink(webJson.url);
        } else if (webJson.type == "doiAndReadable") {
          // console.log("doi and readable found");
          this.setDOIAndReadable(webJson);
        } else if (webJson.type == "doiAndroid") {
          // console.log("doi android found");
          this.androidPDFDOI(webJson);
        } else if (webJson.type == "scrapeArticle") {
          if (webJson["title"] && webJson["url"]) {
            // console.log("save article");
            this.addArticleGraph(webJson);
          } else {
            let props = {
              IsBottomOffset: true,
              type1: toastProvider.TOAST_ERROR,
              title1: translate("ARTICLE_FAILED")
            }
            toastProvider.show(props);
          }
        }
      } catch (e) {

      }
    }
  }

  getExtensionFromFileName(fileName) {
    try {
      var extensionRegex = /\.[0-9a-z]+$/i;
      var matches = extensionRegex.exec(fileName);
      if (matches != null && matches[0]) {
        return matches[0];
      }
      return null;
    } catch (err) {
      return null;
    }
  }

  getFileNameFromContentDisposition(contentDisposition) {
    try {
      var filenameRegex = /filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/;
      var matches = filenameRegex.exec(contentDisposition);
      if (matches != null && matches[1]) {
        return matches[1].replace(/['"]/g, '');
      }
      return null;
    }
    catch (err) {
      return null;
    }
  }

  setDOIAndReadable(json) {
    currentDOIJson = json;
    if (!this.state.currentInputText.includes("appassets.myloft.xyz")) {
      this.showSaveArticlePopup(json);
    }
  }

  androidPDFDOI(json) {
    var whiteListedHost = colProvider.isInWhitelistedDomain(this.state.isPDFFound ? lastDownloadUrl : json.url, whitelistedDomainArr);

    if (whiteListedHost) {
      let artJson = currentArticle;
      artJson["doi"] = json.doi;
      artJson["biblioData"] = json.biblioData;
      this.articleReportQuery(currentArticle, whiteListedHost);
      this.logPDFSave(artJson, json.doi);
    }
  }

  // SaveArticle popup
  showSaveArticlePopup(json) {
    if (json.readable && !json.isReadabilityContent && currentUrl == json.url) {
      // show popup
      Animated.timing(this.state.articleSaverViewBottom, {
        toValue: iosOpenValue,
        duration: 300,
        useNativeDriver: false
      }).start();
      openBrowserPopup = true;
    }
  }

  // SaveArticle popup
  closeArticleSaverView() {
    addBookmarkMode = false;
    openBrowserPopup = false;
    Animated.timing(this.state.articleSaverViewBottom, {
      toValue: iosCloseValue,
      duration: 300,
      useNativeDriver: false
    }).start();
  }

  showBrowserViewAlertPopup(clicked) {
    let timer = clicked ? 0 : 1000;
    setTimeout(() => {
      let animationToValue;
      if (openBrowserPopup) {
        if (isTablet()) {
          animationToValue = addBookmarkMode ? moderateScale(120) : moderateScale(130);
        } else {
          animationToValue = addBookmarkMode ? moderateScale(145) : moderateScale(155);
        }
      } else {
        if (addBookmarkMode == undefined) {
          if (this.state.articleSaverViewBottom != 0) {
            animationToValue = isTablet() ? moderateScale(75) : moderateScale(85);
          } else
            animationToValue = isTablet() ? moderateScale(135) : moderateScale(155);
        } else {
          animationToValue = (!addBookmarkMode || !openBrowserPopup) ? (isTablet() ? moderateScale(75) : moderateScale(85)) : (isTablet() ? moderateScale(135) : moderateScale(155));
        }
      }
      Animated.timing(this.state.browserViewAlertBottom, {
        toValue: animationToValue,
        duration: 300,
        useNativeDriver: false
      }).start();
      openBrowserPopup = false;
      setTimeout(() => { this.dismissBrowserViewAlertPopup(clicked); }, 4000);
    }, timer);
  }

  dismissBrowserViewAlertPopup(clicked) {
    Animated.timing(this.state.browserViewAlertBottom, {
      toValue: iosCloseValue,
      duration: 300,
      useNativeDriver: false
    }).start();
    if (!clicked) timeCheckProvider.storeTimestampForInsideBrowser();
    if (addBookmarkMode && this.state.articleSaverViewBottom) this.showSaveBookmarkPopup();
  }

  // to make article report query to reporting server when article gets saved
  articleReportQuery(article, whitelistedHost) {
    // console.log("article report query called");
    storageProvider.getItem("token").then(async (tokenValue) => {
      var pdfCaseDOI = previousDOIJson.doi ? previousDOIJson.doi : null;
      var aDoiNumber = article.doi ? article.doi : pdfCaseDOI;
      var pdfCaseBiblioData = previousDOIJson.biblioData ? previousDOIJson.biblioData : {};
      var aBiblioData = article.biblioData ? article.biblioData : pdfCaseBiblioData;
      var deviceId = await DeviceInfo.getUniqueId();
      var appVersion = DeviceInfo.getVersion().split("-")[0];
      var deviceOS = (Platform.OS == "ios") ? "IOS" : "ANDROID";
      let manufacturer = await DeviceInfo.getManufacturer();
      var deviceName = manufacturer + " " + DeviceInfo.getModel();
      var timezone = RNLocalize.getTimeZone();
      var uniqueId = apiProvider.generateUUIDReport();
      var currentTime = new Date();

      // session id should remain same for same token
      if (varProvider.lastToken && varProvider.articleReportSessionId && varProvider.lastToken == tokenValue) {
        uniqueId = varProvider.articleReportSessionId;
      }

      varProvider.lastToken = tokenValue;
      varProvider.articleReportSessionId = uniqueId;

      var customJSON = {};
      customJSON['timezone'] = timezone;
      customJSON['sessionID'] = deviceOS + "_SESS_" + uniqueId;
      customJSON['domain'] = whitelistedHost;
      customJSON['articleURL'] = article.url;
      customJSON['device'] = deviceName;
      customJSON['platform'] = deviceOS;
      customJSON['doi'] = aDoiNumber;
      customJSON['articleReportType'] = "article_saved";
      customJSON['type'] = article.type;
      customJSON['biblioData'] = aBiblioData;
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
          // console.log(responseJson);
          if (responseJson["success"]) {

          }
        })
        .catch((error) => {
          // console.log(error);
        });
    });
  }

  addArticleGraph(webJson) {
    this.logArticleSaveEvent(webJson, "HTML");
    colProvider.isArticleInSql(webJson.url).then((resArticle) => {
      if (resArticle.length == 0) {
        var imageURL = "";
        if (webJson.image) {
          imageURL = webJson.image;
        }
        var tempList = {
          "title": webJson.title,
          "url": webJson.url,
          "html": webJson.html,
          "contentURL": webJson.url,
          "type": "HTML",
          "isReadable": webJson.readable,
          "imageURL": imageURL,
          "viaTemplate": !webJson.isReadabilityContent,
          "doi": webJson.doi,
          "pdfURL": webJson.pdf
        };
        currentArticle = tempList;

        colProvider.addArticle(tempList).subscribe((data) => {
          varProvider.savedInCollectionDetails = {
            "savedInCollectionName": data.collection[0].title,
            "savedInCollectionId": data.collection[0].id
          }
          // set isArticleSaved and articleId values for given url so that other process like adding tag and move to collection knows about it
          if (varProvider.saveArticleJson[webJson.actualUrl]) {
            varProvider.saveArticleJson[webJson.actualUrl]["isArticleSaved"] = true;
            varProvider.saveArticleJson[webJson.actualUrl]["articleId"] = data.id;
            varProvider.saveArticleJson[webJson.actualUrl]["currentColId"] = "";
            varProvider.saveArticleJson[webJson.actualUrl]["articleTitle"] = webJson.title;
            varProvider.saveArticleJson[webJson.actualUrl]["url"] = webJson.url;
          }
          let props = {
            saveArticleOffset: true,
            type1: toastProvider.TOAST_SUCCESS,
            title1: translate("ARTICLE_ADDED")
          }
          this.sendSaveData(true, props);
          homeProvider.sendSignalToHomeOrCollection(isHome);
          var whiteListedHost = colProvider.isInWhitelistedDomain(webJson.url, whitelistedDomainArr);
          if (whiteListedHost) {
            webJson["type"] = "HTML";
            this.articleReportQuery(webJson, whiteListedHost);
          }

          /* if add tags or move to collection process already happend before article was saved then below call will
             execute its api call now with saved details
          */
          colProvider.saveCollectionOrTags(data, webJson.title);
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
        varProvider.saveArticleJson[webJson.actualUrl]["url"] = resArticle[0].url;
        let props = {
          saveArticleOffset: true,
          type1: toastProvider.TOAST_INFO,
          title1: translate("ARTICLE_ALREADY_ADDED")
        }
        this.sendSaveData(true, props);
        homeProvider.sendSignalToHomeOrCollection(isHome);
      }
    });
  }

  sendSaveData(isSaved, props) {
    if (varProvider.saveArticleObserver) {
      let tempJson = { "isSaved": isSaved, "props": props, savedData: varProvider.savedInCollectionDetails }
      varProvider.saveArticleObserver.next(tempJson);
    }
    // console.log("varProvider.saveArticleJson", varProvider.saveArticleJson);
  }

  logPDFSave(articleData, doiNumber) {
    var pdfCaseDOI = previousDOIJson.doi ? previousDOIJson.doi : undefined;
    var aJson = {
      "title": articleData.title,
      "url": articleData.url,
      "doi": doiNumber ? doiNumber : pdfCaseDOI,
    };

    this.logArticleSaveEvent(aJson, "PDF");
  }

  logArticleSaveEvent(json, type) {
    let articleSaveJson = {
      "name": json.title,
      "url": json.url,
      "type": type,
      "isReadable": json.readable != undefined ? json.readable.toString() : undefined,
      "doi": json.doi,
      "viaReadability": json.isReadabilityContent != undefined ? json.isReadabilityContent.toString() : undefined,
      "hasTemplate": json.hasTemplate != undefined ? json.hasTemplate.toString() : undefined,
      "hasFullTextAccess": json.hasFullTextAccess != undefined ? json.hasFullTextAccess.toString() : undefined,
      "pdf": json.pdf != undefined ? json.pdf : undefined,
      "source": "Browser"
    }
    analyticsProvider.logAnalyticsJson("ArticleSave", articleSaveJson);
  }

  injectDoiScript() {
    // console.log("inject doi script");
    if (this.webview) {
      var ar = [false, "doiJS.js", "getDOIFromURL()"];
      this.webview.addScriptMyLOFT(ar);
    }
  }

  injectPdfScript() {
    // console.log("inject pdf script");
    if (this.webview) {
      var ar = [true, "js/pdf-title.js", "getPDFTitle()"];
      this.webview.addScriptMyLOFT(ar);
    }
  }

  downloadBlob(url) {
    var fp = `
        var xhr = new XMLHttpRequest();
        xhr.open('GET', '${url}', true);
        xhr.responseType = 'blob';
        xhr.onload = function(e) {
          let resType = this.response.type;
          if (this.status == 200 && resType.indexOf("pdf") != -1) 
          {
            var blobPdf = this.response;
            var reader = new FileReader();
            reader.readAsDataURL(blobPdf);
            reader.onloadend = function() {
              base64data = reader.result;
              var webJson = {"type": "blobPDF", "blob": base64data};
              var tempJson = JSON.stringify(webJson);`
      + bridgeMessage +
      `
            }
          }
        };
        xhr.send();
        void(0);
        `;
    if (this.webview) {
      this.injectJavascriptInWebview(fp);
    }

  }

  downloadBase64(blob, url, timeNow) {
    let dirs = RNFetchBlob.fs.dirs;
    var urlMD = MD5.MD5(url);
    var path = dirs.CacheDir + '/cachedPdf/' + urlMD + '.pdf'; // To save pdf in cache dir
    blob = blob.replace("data:application/pdf;base64,", "");
    RNFetchBlob.fs.writeFile(path, blob, 'base64')
      .then((data) => {
        // this 
        isPDFSaved = true;
        let tempPdfJson = { "downloadUrlTS": timeNow, "pdfDownloadPath": path, "url": url }
        previewDownloadPdfJson.push(tempPdfJson)
        // Preview the downloaded pdf file using PDF js
        this.previewPDFFile(path);
      })
  }

  setMimeTypeAndPath(filePath, mimeType) {
    this.setState({
      fileDownloadStatus: staticConfig.fileDownloadCompleted
    });
    downloadedFile["path"] = filePath;
    if (mimeType == "application/vnd.adobe.adept") {
      mimeType = "application/vnd.adobe.adept+xml";
    }
    downloadedFile["mimeType"] = mimeType;
  }

  downloadAllowedFileTypes(url, mimeType, fileExtension, bodyJSON) {
    let dirs = RNFetchBlob.fs.dirs;
    var urlMD = MD5.MD5(url);
    conProvider.getConfigObject(url).then(async (configObject) => {
      configObject["fileCache"] = true;
      // for android 10 and above file will get downloaded in app cache directory
      if (Platform.Version < 29) {
        configObject["path"] = dirs.DownloadDir + '/' + urlMD + "." + fileExtension;
      }

      let bodyData = bodyJSON ? bodyJSON : null;
      let reqType = bodyJSON ? "POST" : "GET";

      RNFetchBlob
        .config(configObject)
        .fetch(reqType, url, {
          //some headers ..
          "User-Agent": newUserAgent
        }, bodyData)
        .then((res) => {
          // console.log(res);
          // console.log('The file saved to ', res.path());

          if (res["respInfo"] && res["respInfo"]["headers"]) {
            var types = colProvider.findValueOfProperty(res["respInfo"]["headers"], "content-type");
            if (types.length != 0) {
              var ctype = types[0];
              if (ctype.toLowerCase().indexOf(mimeType) != -1 || this.isExtMimeTypeAllowed(ctype.toLowerCase())) {
                // For Android 10 or above, we need to copy file from app cache dir to downloads directory
                if (Platform.Version >= 29) {
                  let filePath = res.path();
                  let fileName = urlMD + "." + fileExtension;
                  ArticleModule.copyFileToDownloadDir(filePath, fileName, mimeType).then((fileData) => {
                    this.setMimeTypeAndPath(fileData.destPath, mimeType);
                  }).catch((err) => {
                    //failed when copying file from cache directory to download dir using MediaStore API
                    this.setState({
                      fileDownloadStatus: staticConfig.fileDownloadFailed
                    });
                  });
                } else {
                  this.setMimeTypeAndPath(res.path(), mimeType);
                }
              } else {
                //downloded file is not of allowed mime type
                this.setState({
                  fileDownloadStatus: staticConfig.fileDownloadFailed
                });
              }
            } else {
              this.setState({
                fileDownloadStatus: staticConfig.fileDownloadFailed
              });
            }
          } else {
            this.setState({
              fileDownloadStatus: staticConfig.fileDownloadFailed
            });
          }

        }).catch((err) => {
          // console.log(err);
          this.setState({
            fileDownloadStatus: staticConfig.fileDownloadFailed
          });
        });

    });
  }

  isExtMimeTypeAllowed = (ctype) => {
    for (var i = 0; i < allowedDownloadTypes.length; i++) {
      if (ctype.includes(allowedDownloadTypes[i].mimeType)) {
        return true;
      }
    }
    return false;
  }

  downloadPDF(url, bodyJSON, urlForFileName, timeNow, originalMimeType) {
    let dirs = RNFetchBlob.fs.dirs;
    // proquest post download has same url for every article so we are using different url for download and saving to graphql
    let aURLForFileName = bodyJSON ? urlForFileName : url;
    var urlMD = MD5.MD5(aURLForFileName);
    conProvider.getConfigObject(url).then(async (configObject) => {
      configObject["fileCache"] = true;
      configObject["path"] = dirs.CacheDir + '/cachedPdf/' + urlMD + '.pdf';

      var requestHeader = {
        "User-Agent": newUserAgent
      };

      //jstor download patch
      let domainName = colProvider.extractHostname(url);
      if (domainName.includes("jstor.org")) {
        requestHeader[":authority"] = "www.jstor.org";
      }

      if (domainName.includes("sciencedirectassets.com")) {
        // console.log('sciencedirectassets inside');
        requestHeader["Referer"] = "https://www.sciencedirect.com"
      }

      //learnenglishkids download patch
      if (domainName.includes("learnenglishkids.britishcouncil.org")) {
        requestHeader["sec-ch-ua"] = "";
        requestHeader["Accept"] = "application/pdf";
      }

      //shodhganga download patch
      if (domainName.includes("shodhganga.inflibnet.ac.in")) {
        requestHeader["Referer"] = "https://shodhganga.inflibnet.ac.in"
      }

      // Proquest post based download patch fix
      let bodyData = bodyJSON ? bodyJSON : null;
      let reqType = bodyJSON ? "POST" : "GET";
      // pdf download request is stored in downloadingpdf as promise
      downloadingpdf = RNFetchBlob
        .config(configObject)
        .fetch(reqType, url, requestHeader, bodyData);

      downloadingpdf.then((res) => {
        // console.log(res);
        // the temp file path with file extension `png`
        // console.log('The file saved to ', res.path());
        let tempPdfJson = { "downloadUrlTS": timeNow, "pdfDownloadPath": res.path(), "url": url }
        previewDownloadPdfJson.push(tempPdfJson)
        isPDFSaved = true
        if (res["respInfo"] && res["respInfo"]["headers"]) {
          var types = colProvider.findValueOfProperty(res["respInfo"]["headers"], "content-type");
          if (types.length != 0) {
            var ctype = types[0];
            if (ctype.toLowerCase().indexOf("pdf") != -1 || ctype.toLowerCase().includes(originalMimeType)) {
              // Preview the downloaded pdf file using PDF js
              this.previewPDFFile(res.path());
            } else {
              // gale magazine download patch - response content-type is empty string
              if (url.includes("callisto.ggsrv.com")) {
                this.previewPDFFile(res.path());
              } else {
                //downloded file is not pdf or if there is any error during loading pdf
                this.setState({ loadingPDFError: true, progress: false })
                this.logPDFSaveFailureEvent(url, res["respInfo"]);
              }
            }
          } else {
            if (url.includes("articles/downloaded/frontiers") || url.includes("knovel.com/content/pdf")) {
              this.previewPDFFile(res.path());
            } else {
              //downloded file is not pdf or if there is any error during loading pdf
              this.setState({ loadingPDFError: true, progress: false })
              this.logPDFSaveFailureEvent(url, res["respInfo"]);
            }
          }
        } else {
          //downloded file is not pdf or if there is any error during loading pdf
          this.setState({ loadingPDFError: true, progress: false })
          this.logPDFSaveFailureEvent(url, "downloaded file is not pdf");
        }
      }).catch((err) => {
        if (err.message != 'canceled') { // if navback is pressed and pdf download request is cancelled then no need to update the error state
          this.setState({ loadingPDFError: true, progress: false })
        }
        this.logPDFSaveFailureEvent(url, err, true);
      });

    });
  }

  openPDFViewerWithNoFile(timeNow) {
    // timenow timestamp is added to different the source and load preview pdf when pdf is detected
    let pdfJSFilePath = "https://appassets.myloft.xyz/assets/web/PreviewViewer.html?t=" + timeNow + "#pagemode=none";
    this.setState({
      currentInputText: pdfJSFilePath
    });
  }

  // to preview pdf files in in-app-browser
  previewPDFFile(filePath) {
    let pdfFilePath = "https://appassets.myloft.xyz/cachedPdf/" + filePath.split("/").pop(-1);
    var fp = `
    if(PDFViewerApplication) {
      PDFViewerApplication.open("${pdfFilePath}").then(() => {
        var webJson = {"type": "PDFLoaded", "filePath": "${pdfFilePath}"};
        var tempJson = JSON.stringify(webJson);`
      + bridgeMessage +
      `
      });
    }
    void(0);
    `;
    if (this.webview) {
      this.injectJavascriptInWebview(fp); // use to load downloaded pdf
    }
  }

  logPDFSaveFailureEvent(url, info, isSpecialCase) {
    var pdfSaveFailureJson;
    try {
      if (isSpecialCase) {
        pdfSaveFailureJson = {
          "info": info.toString(),
          "error": "PDF download failed, special case",
          "url": url,
        };
      } else {
        var infoJson = {};
        if (info["headers"]) {
          var contentType = colProvider.findValueOfProperty(info["headers"], "content-type");
          var contentDisposition = colProvider.findValueOfProperty(info["headers"], "content-disposition");
          infoJson["content-type"] = (contentType.length != 0) ? contentType[0] : "";
          infoJson["content-disposition"] = (contentDisposition.length != 0) ? contentDisposition[0] : "";
        } else {
          infoJson["content-type"] = "Not PDF";
        }

        pdfSaveFailureJson = {
          "info": JSON.stringify(infoJson),
          "error": "PDF download failed, errorCode: " + info["status"],
          "url": url,
        };
      }
      analyticsProvider.logAnalyticsJson("PDFSaveFailure", pdfSaveFailureJson);
    } catch (err) {
      pdfSaveFailureJson = {
        "info": "logPDFSaveFailureEvent function catch",
        "error": "PDF download failed",
        "url": url,
      };
      analyticsProvider.logAnalyticsJson("PDFSaveFailure", pdfSaveFailureJson);
    }
  }

  addPDF(url, title) {
    var whiteListedHost = colProvider.isInWhitelistedDomain(url, whitelistedDomainArr);
    if (whiteListedHost) {
      insProvider.incrementPdfCount(whiteListedHost);
    }

    colProvider.isArticleInSql(url).then((resArticle) => {
      if (resArticle.length == 0) {
        let aTitle = !title ? "PDF File" : title;
        var tempList = {
          "title": aTitle,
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
        // console.log(tempList);
        currentArticle = tempList;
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
          }
          let props = {
            saveArticleOffset: true,
            type1: toastProvider.TOAST_SUCCESS,
            title1: translate("PDF_DOWNLOADED")
          }
          this.sendSaveData(true, props);
          homeProvider.sendSignalToHomeOrCollection(isHome);
          var whiteListedHost = colProvider.isInWhitelistedDomain(data.url, whitelistedDomainArr);
          if (whiteListedHost) {
            if (Platform.OS == "ios") {
              data["type"] = "PDF";
              this.articleReportQuery(data, whiteListedHost);
              this.logPDFSave(data);
            } else {
              var ar = [false,
                "scraperJS-2.js",
                `EntryPoint.myloftScrapArticleFromDOM({'url': window.location.href, 'dom': window.document, 'platform': '${Platform.OS}', 'deviceType': 'mobile', 'type': 'doiAndroid'}, {'doi': true})`];
              this.webview.addScriptMyLOFT(ar);
            }
          } else {
            this.logPDFSave(data);
          }

          /* if add tags or move to collection process already happend before article was saved then below call will
             execute its api call now with saved details
          */
          colProvider.saveCollectionOrTags(data);
        });
      } else {
        this.logPDFSave(resArticle[0]);
        varProvider.savedInCollectionDetails = {
          "savedInCollectionName": resArticle[0].collectionName,
          "savedInCollectionId": resArticle[0].collectionId
        }
        if (varProvider.saveArticleJson[resArticle[0].url]) {
          varProvider.saveArticleJson[resArticle[0].url]["isArticleSaved"] = true;
          varProvider.saveArticleJson[resArticle[0].url]["articleId"] = resArticle[0].id;
          varProvider.saveArticleJson[resArticle[0].url]["currentColId"] = resArticle[0].collectionId;
          varProvider.saveArticleJson[resArticle[0].url]["articleTitle"] = resArticle[0].title;
        }
        let props = {
          saveArticleOffset: true,
          type1: toastProvider.TOAST_INFO,
          title1: translate("PDF_ALREADY_DOWNLOADED")
        }
        this.sendSaveData(true, props);
      }
    });
  }

  // preview the cached pdf again when moving back and forward in browser history or reloading
  reloadPdf = (startUrl) => {
    reloadPdf = false;
    let timeStamp = startUrl.split("html?t=").pop() // output ex - 165765237#pagemode (so one more split is required)
    timeStamp = timeStamp.split("#", 1)
    for (var i = 0; i < previewDownloadPdfJson.length; i++) {
      // search the download pdf path and url from the previewDownloadPdfJson array and load the pdf w.r.t timestamp
      if (previewDownloadPdfJson[i]["downloadUrlTS"] == timeStamp[0]) {
        let pdfFilePath = previewDownloadPdfJson[i]["pdfDownloadPath"]
        setTimeout(() => {
          this.previewPDFFile(pdfFilePath)
        }, 1000)
        this.setState({ inputViewText: previewDownloadPdfJson[i]["url"], loadingPDFError: false }) // set the download pdf url in address bar
        break;
      }
    }
  }

  loadStart(ev) {
    var temp = ev.nativeEvent;
    startUrl = temp.url;
    if (Platform.OS === "android") {
      if (startUrl.includes("sciencedirect.com") || (changedUserAgent != "" && startUrl.includes("https://appassets.myloft.xyz/assets/web/PreviewViewer.html"))) {
        if (changedUserAgent == "") {
          newUserAgent = newUserAgent.replace(
            /Chrome\/(\d+)\.\d+\.\d+\.\d+/g, // Corrected pattern
            "Chrome/$1.0.0.0" // Correct replacement
          );
          changedUserAgent = newUserAgent;
        }
      } else if (changedUserAgent != "") {
        newUserAgent = defaultUseragent;
        changedUserAgent = "";
      }
    }
    let isPDFFound = startUrl.includes("https://appassets.myloft.xyz/assets/web/PreviewViewer.html") ? true : false;
    // if pdf is not saved in cache and navBack --> navforward operation performed when downloading pdf then update the error state
    if (isPDFFound && reloadPdf && !isPDFSaved) {
      reloadPdf = false
      this.setState({ progress: false, loadingPDFError: true, inputViewText: lastDownloadUrl });
    }
    else if (isPDFFound && isPDFSaved) {
      if (reloadPdf && previewDownloadPdfJson.length > 0) {
        // Reload the pdf again when reload or backward -> forward action are performed
        this.reloadPdf(startUrl)
      }
      else {
        this.setState({ inputViewText: lastDownloadUrl, loadingPDFError: false })
      }
    }
    else if (!isPDFFound) {
      this.setState({ inputViewText: startUrl, loadingPDFError: false })
    }
    this.setState({ progress: true, isPDFFound: isPDFFound });
    if (this.searchInput && this.state.isShareButton) {
      this.searchInput.setNativeProps({
        text: temp.url
      });
    }

    previousDOIJson = currentDOIJson;
    currentDOIJson = {};
    // is needed when we show popup to save article
    if (this.state.articleSaverViewBottom._value != 0) {
      this.closeArticleSaverView();
    }

    let domainName = colProvider.extractHostname(temp.url);
    if (Platform.OS == "android") {
      // enable or disable popup based on domain name
      this.enableDisablePopup(domainName);
      // enable or disable multiple window support based on domain name
      this.enableDisableSupportMultipleWindow(domainName);
    }
    // enable or disable bookmark button based on json or if it is already saved
    this.enableDisableBookmark(temp.url);
    // enable or disable bookmark button based on json
    this.enableDisableSave(domainName)
  }

  searchQuery(val) {
    try {
      let params = queryString.parseUrl(currentUrl);
      let name = params.query[val];
      return name;
    } catch (error) {
      // console.log('error2222', error);
      return null;
    }
  }

  load(ev) {
    if (this.state.showAccessIcon) {
      this.setState({ showAccessIcon: false })
    }
    var temp = ev.nativeEvent;
    if ((Platform.OS === "android" && !temp.loading) || Platform.OS === 'ios') {
      var aURL = (Platform.OS == "ios") ? temp.url : ((temp.viewUrl == "blank") ? temp.url : temp.viewUrl);
      currentUrl = aURL;
      let isProgress = (aURL.includes("https://appassets.myloft.xyz/assets/web/PreviewViewer.html?t="));
      let isPDFFound = currentUrl.includes("https://appassets.myloft.xyz/assets/web/PreviewViewer.html") ? true : false;
      isProgress = this.state.progress ? isProgress : false;
      if (!isPDFFound && isPDFSaved) {
        this.setState({ inputViewText: currentUrl })
      }

      this.setState({ canGoBack: temp.canGoBack, canGoForward: temp.canGoForward, progress: isProgress });
      //TODO: in case of mhmedical is this really required, what if user press on download chapter button even before page loads
      // proquest and mhmedical post download patch to get url and title of article
      if (Platform.OS == "android" && (aURL.includes("proquest.com/docview/") || aURL.includes("mhmedical.com/content.aspx?bookid") || aURL.includes("gale.com/ps/retrieve.do")) || aURL.includes("https://core.ac.uk/reader/")) {
        pdfPatchJson["title"] = temp.title;
        pdfPatchJson["url"] = aURL;
      }
      if (this.searchInput && this.state.isShareButton) {
        this.searchInput.setNativeProps({
          text: currentUrl
        });
      }

      whiteListedHost = colProvider.isInWhitelistedDomain(aURL, whitelistedDomainArr);
      if (whiteListedHost) {
        let browsingJson = {
          "url": aURL,
          "host": whiteListedHost,
          "isSubscribed": "true",
          "userAgent": newUserAgent
        };
        browsingJson["canSetProxy"] = this.state.proxyObj[0] ? "true" : "false";
        analyticsProvider.logAnalyticsJson("Browsing", browsingJson);

        // check if webpage is readable or not by using scraper js and also get doi info
        this.getDOIAndReadable();
        // this.checkForDomainMessage(currentUrl)
      }

      let domainName = colProvider.extractHostname(aURL);
      if (domainName.includes("google") || domainName.includes("xueshu.baidu.com")) {
        // show myloft icon based on whitelisted domains by injecting script
        this.showMyloftIcon();
      }
      let checkIf24HoursPassed = false;
      timeCheckProvider.checkIf24HoursPassedForInsideBrowser().then((res) => {
        if (res == "true" || res == "empty") {
          checkIf24HoursPassed = true
        }
      });
      if (Platform.OS == "android") {
        this.enableDisablePopup(domainName);
        this.enableDisableSupportMultipleWindow(domainName);
      }
      this.enableDisableBookmark(aURL).then((isDisabled) => {
        if (addBookmarkMode && !isDisabled) {
          var domainName = colProvider.extractRootDomain(aURL);
          if (!domainName.includes("google")) {
            // show indication to save bookmark
            if (whiteListedHost && checkIf24HoursPassed)
              this.showBrowserViewAlertPopup(false)
            else
              this.showSaveBookmarkPopup();
          }
        } else {
          if (whiteListedHost && checkIf24HoursPassed)
            this.showBrowserViewAlertPopup(false);
        }
      });
      this.enableDisableSave(domainName);
      if (isFirstTime) {
        isFirstTime = false
      } else {
        homeProvider.getSearchConfigSql().then((searchEngines) => {
          const currentSearchEngine = searchEngines?.map(config => {
            let domainName = colProvider.getHostname(aURL);
            if (config.searchURL.indexOf(domainName) > -1) {
              const parseUrl = queryString.parseUrl(config.searchURL);
              let query;
              for (const property in parseUrl.query) {
                if (parseUrl.query[property] === '{param}' && !query) {
                  query = property;
                }
              }
              return { query: query, title: config.title }
            }
          }).find(config => !!config);
          if (currentSearchEngine && currentSearchEngine.query) {
            const data = this.searchQuery(currentSearchEngine.query);
            if (data) {
              analyticsProvider.logSearchKeywordEvent(data, screenNames.BrowserView);
              analyticsProvider.logPostHogSearchEvent(data, screenNames.BrowserView, 'External')
            }
          }
        }).catch(error => {
          // console.log('error111:-->', error);
        });
      }
    }
    this.checkForDomainMessage(currentUrl)
    let eventObj = {
      event_name: "Browsing",
      params: {
        name: screenNames.BrowserView
      }
    }
    varProvider.triggerObserver?.next(eventObj)
    this.urlLoaded = true; //to check url is loaded successfully then we can process with further task

    homeProvider.getSearchConfigSql().then((searchEngines) => {
      const searchEnginesArray = JSON.parse(JSON.stringify(searchEngines));
      try {
        this.PPASearchConfigItem = searchEnginesArray?.find(element => {
          const urlOrigin = currentUrl.match(/^(https?:\/\/[^/]+)/)?.[1] || '';
          const searchURL = element.searchURL?.match(/^(https?:\/\/[^/]+)/)?.[1] || '';
          return urlOrigin === searchURL;
        });
        if (JSON.parse(this.PPASearchConfigItem?.enablePPA)) {
          const PPAInjectionConfig = JSON.parse(this.PPASearchConfigItem.PPAInjectionConfig);
          // console.log('PPAInjectionConfig findDoi', PPAInjectionConfig.pathToDOI.mobile);
          this.findDoi(PPAInjectionConfig.pathToDOI.mobile)
        }
      } catch (error) {
        // console.log('URL parsing error', error);
      }
    });


  }

  // to inject myloft icon in google or baidu scholar search page for whitelisted domains
  showMyloftIcon = () => {
    let proxy_domains_to_exclude = ['google.com', 'baidu.com']
    let domains = whitelistedDomainArr.filter((data) => { if (proxy_domains_to_exclude.indexOf(data) == -1) { return true } })
    var whitelistedDomainList = JSON.stringify(domains)
    var link = config.coverUrl + "search-engines/ml-icon.svg";
    var fp = `
      Array.from(document.getElementsByClassName('myloft_access')).forEach((data) => { data.remove() });
      var googleArr = [];
      var whitelistedDomainList = ${whitelistedDomainList};
      var domainNameWithDot = "";
      Array.from(document.links).forEach((e) => {
        if (e) {
          domainNameWithDot = "." + e.hostname;
          whitelistedDomainList.forEach((aDomain) => {
            aDomain = "." + aDomain;
            if ((domainNameWithDot.includes(aDomain)) && domainNameWithDot.endsWith(aDomain)) {
              googleArr.push(e);
            }
          });
        }
      });
      googleArr.forEach((data) => {
        var t = document.createElement('div');
        t.className = 'myloft_access';
        t.style.display = 'inline';
        t.style.width = '24px', t.innerHTML = '<img height="24px" src= "${link}">';
        data.appendChild(t);
      });
      void(0);
      `;
    if (this.webview) {
      this.injectJavascriptInWebview(fp);
    }
  }

  onURLUpdate(temp) {
    // console.log(temp);
    currentUrl = (Platform.OS == "ios") ? temp.url : ((temp.viewUrl == "blank") ? temp.url : temp.viewUrl);
    let isPDFFound = currentUrl.includes("https://appassets.myloft.xyz/assets/web/PreviewViewer.html") ? true : false;
    if (!isPDFFound) {
      this.setState({ inputViewText: currentUrl })
    }
    this.setState({ canGoBack: temp.canGoBack, canGoForward: temp.canGoForward });
    if (this.searchInput && this.state.isShareButton) {
      this.searchInput.setNativeProps({
        text: currentUrl
      });
    }
  }

  // to allow popup based on domain name
  enableDisablePopup(domainName) {
    let shouldEnable = domainName.includes("scconline");
    if (this.state.shouldAllowPopup != shouldEnable) {
      this.setState({
        shouldAllowPopup: shouldEnable
      });
    }
  }

  // to enable multiple window support based on domain name
  enableDisableSupportMultipleWindow(domainName) {
    let shouldEnable = domainName.includes("rbdigital") || domainName.includes("gacetajuridica.com") || domainName.includes("pressreader.com") || domainName.includes("dbs.g-search.or.jp") || domainName.includes("top.islib.jp") || domainName.includes("library.jsa.or.jp") || domainName.includes("sfx12.usaco.co.jp");
    if (this.state.supportMultipleWindows != shouldEnable) {
      this.setState({
        supportMultipleWindows: shouldEnable
      });
    }
  }

  // to enable/disable bookmark save button based on json or if that url is already bookmarked
  enableDisableBookmark(url) {
    return new Promise((resolve) => {
      let domainName = colProvider.extractHostname(url);
      let shouldDisable = this.isDomainInDisableList(domainName, varProvider.bookmarkDisableListArr);
      if (shouldDisable) {
        this.setState({ isBookmarkButtonDisabled: true });
        showBookmarkGuide = false;
        resolve(true);
      } else {
        homeProvider.isBookmarkInSql(url).then((bookmarkData) => {
          var isDisabled = bookmarkData.length == 0 ? false : true;
          this.setState({ isBookmarkButtonDisabled: isDisabled });
          showBookmarkGuide = !isDisabled;
          if (!isDisabled) {
            setTimeout(() => {
              onboardingprovider.modifiedGuideState({ isShown: true, screenName: screenNames.BrowserView })
            }, 100);
          }
          resolve(isDisabled);
        });
      }
    });
  }

  // to enable/disable article save button based on json
  enableDisableSave(domainName) {
    let shouldDisable = this.isDomainInDisableList(domainName, varProvider.saveDisableListArr);
    this.setState({ isSaveButtonDisabled: shouldDisable });
    if (!shouldDisable) {
      setTimeout(() => {
        onboardingprovider.modifiedGuideState({ isShown: true, screenName: screenNames.BrowserView })
      }, 100);
    }
  }

  deleteElementforPPA(xpathArray) {
    var fp =
      `
    (function deleteByXPaths(xpathArray) {
      if (!Array.isArray(xpathArray)) {
        throw new Error('Input must be an array of XPath strings');
      }
    
      xpathArray.forEach(xpath => {
        try {
          const matchingElements = document.evaluate(
            xpath,
            document,
            null,
            XPathResult.UNORDERED_NODE_SNAPSHOT_TYPE,
            null
          );
    
          for (let i = 0; i < matchingElements.snapshotLength; i++) {
            const element = matchingElements.snapshotItem(i);
            if (element && element.parentNode) {
              element.parentNode.removeChild(element);
            }
          }
        } catch (error) {
          console.error("Error removing elements with XPath:", xpath, error);
        }
      });
    })(${JSON.stringify(xpathArray)}); // Pass the XPath array directly
    void(0);
    `
    if (this.webview) {
      this.injectJavascriptInWebview(fp);
    }
  }

  findDoi(xpathArray) {
    // Ensure xpathArray is valid
    if (!Array.isArray(xpathArray)) {
      console.error('Invalid input: xpathArray must be an array');
      return;
    }
    const fp = `
      (function() {
        function getFirstMatchFromXPaths(xpathArray) {
          if (!Array.isArray(xpathArray)) {
            throw new Error('Input must be an array of XPaths.');
          }
  
          for (const xpath of xpathArray) {
            try {
              const result = document.evaluate(
                xpath,
                document,
                null,
                XPathResult.FIRST_ORDERED_NODE_TYPE,
                null
              ).singleNodeValue;
  
              if (result && result.textContent) {
                return result.textContent.trim();
              }
            } catch (error) {
              console.error('Error evaluating XPath:', xpath, error);
            }
          }
          return null;
        }
  
        const doi = getFirstMatchFromXPaths(${JSON.stringify(xpathArray)});
        const webJson = { type: "ppaDOI", doi: doi };
        const tempJson = JSON.stringify(webJson);
        ${bridgeMessage ? bridgeMessage : ""}
      })();
    `;
    // console.log('Injected JS:', fp);
    if (this.webview) {
      if (Platform.OS == "ios") {
        this.webview.evaluateJavaScript(fp);
      } else {
        const script = fp.replace(/\n/g, ' ').trim(); // Avoid multiline issues
        this.webview.injectJavaScript(script);
      }
    } else {
      console.error('Webview is not available');
    }
  }

  checkRequestPPA(injectionConfig) {
    if (!injectionConfig) {
      console.error('Invalid injectionConfig');
      return;
    }

    const fp = `
      (function () {
        function checkRequestPPA(config) {
          let ranCheck = false;
          let valid = false;
  
          if (!config?.detect) {
            return false;
          }
  
          const { class: byClass, xPath: byXPath } = config.detect;
  
          if (byClass) {
            ranCheck = true;
            if (document.querySelector(byClass)) {
              valid = true;
            }
          }
  
          if (byXPath) {
            ranCheck = true;
            const result = document.evaluate(
              byXPath,
              document,
              null,
              XPathResult.FIRST_ORDERED_NODE_TYPE,
              null
            );
            if (result?.singleNodeValue) {
              valid = true;
            }
          }
  
          return ranCheck && valid;
        }
  
        const requestFound = checkRequestPPA(${JSON.stringify(injectionConfig)});
        const webJson = { type: "checkRequestPPA", requestFound };
        const tempJson = JSON.stringify(webJson);
        ${bridgeMessage || ''}
      })();
    `;

    if (this.webview) {
      if (Platform.OS === "ios") {
        this.webview.evaluateJavaScript(fp);
      } else {
        const script = fp.replace(/\n/g, ' ').trim(); // Avoid multiline issues
        this.webview.injectJavaScript(script);
      }
    } else {
      console.error('Webview is not available');
    }
  }

  isDomainInDisableList(domainName, domainList) {
    let i, arrLength = domainList.length;
    for (i = 0; i < arrLength; i++) {
      if (domainName == domainList[i]) {
        return true;
      }
    }
    for (i = 0; i < arrLength; i++) {
      //to handle experiments.springernature.com, nature.com, springernature.com kind of case
      //because if don't add dot at start then below if condition will match nature.com for springernature.com
      let testingKey = "." + domainList[i];
      if (domainName.includes(testingKey) && domainName.endsWith(testingKey)) {
        return true;
      }
    }
    for (i = 0; i < arrLength; i++) {
      if (domainName.includes(domainList[i]) && domainName.endsWith(domainList[i])) {
        return true;
      }
    }
    return false;
  }

  showSaveBookmarkPopup() {
    Animated.timing(this.state.articleSaverViewBottom, {
      toValue: iosOpenValue,
      duration: 300,
      useNativeDriver: false
    }).start();
    openBrowserPopup = true;
  }

  getDOIAndReadable() {
    if (Platform.OS == "ios") {
      var fp = `
        var currentUrl = window.location.href;
        var dom = window.document;
        var artJson = {"type": "doiAndReadable", "url": currentUrl, "dom": dom, "platform": "${Platform.OS}", "deviceType": "mobile"};
        var reqData = { "doi": true, "readable": true };
        EntryPoint.myloftScrapArticleFromDOM(artJson, reqData);
        void(0);
      `;
      if (this.webview) {
        this.injectJavascriptInWebview(fp);
      }
    } else {
      var ar = [false,
        "scraperJS-2.js",
        `EntryPoint.myloftScrapArticleFromDOM({'url': window.location.href, 'dom': window.document, 'platform': '${Platform.OS}', 'deviceType': 'mobile', 'type': 'doiAndReadable'}, {'readable': true})`];
      this.webview.addScriptMyLOFT(ar);
    }
  }

  logSearchKeywordEvent(keyword) {
    let searchKeywordJson = {
      "keyword": keyword,
      "source": "Browser",
      "searchEngine": varProvider.searchEngine
    };
    analyticsProvider.logAnalyticsJson("SearchKeyword", searchKeywordJson);
  }

  loadEnd(ev) {
    // console.log("load end");
    // console.log(ev.nativeEvent);
  }

  onErrorSetURL(ev) {
    nonHttpError = nonHttpErrors.find(element => element.statusCode == ev.nativeEvent.code);
    nonHttpError = nonHttpError ? nonHttpError : true
    errorUrl = ev.nativeEvent.url;
    if (nonHttpError) {
      if (ev.nativeEvent.code === 460) {
        this.setState({ isSaveButtonDisabled: false });
      }
      else {
        this.setState({ isSaveButtonDisabled: true });
      }
      analyticsProvider.logBrowsingErrorEvent(nonHttpError, errorUrl);
    }
    this.setState({ inputViewText: errorUrl });
    if (this.searchInput && this.state.isShareButton) {
      this.searchInput.setNativeProps({ text: errorUrl });
    }
    const whiteListedHost = colProvider.isInWhitelistedDomain(errorUrl, whitelistedDomainArr);
    if (whiteListedHost) {
      chatBotProvider.triggerAIChatBot({ errorCode: TriggerKeys.PublisherNotLoading, screenNames: screenNames.BrowserView })
    }
  }

  onError(ev) {
    httpError = undefined;
    nonHttpError = undefined;
    if (ev.nativeEvent) {
      if (ev.nativeEvent.code == -1200 || ev.nativeEvent.code == -6) {
        conProvider.getExceededLimits(varProvider.instituteProxyHost).then((data) => {
          this.onErrorSetURL(ev)
        });
      } else {
        this.onErrorSetURL(ev)
      }
    }
  }

  onHttpError(ev) {
    httpError = undefined;
    nonHttpError = undefined;
    if (ev.nativeEvent) {
      if (ev.nativeEvent.code) {
        httpError = httpErrors.find(element => element.statusCode == ev.nativeEvent.code);
        httpError = httpError ? httpError : true
        errorUrl = ev.nativeEvent.url;
        if (httpError) {
          analyticsProvider.logBrowsingErrorEvent(httpError, errorUrl);
          this.setState({ isSaveButtonDisabled: true });
        }
        this.setState({ inputViewText: errorUrl });
        if (this.searchInput && this.state.isShareButton) {
          this.searchInput.setNativeProps({ text: errorUrl });
        }
        const whiteListedHost = colProvider.isInWhitelistedDomain(errorUrl, whitelistedDomainArr);
        if (whiteListedHost) {
          chatBotProvider.triggerAIChatBot({ errorCode: TriggerKeys.PublisherNotLoading, screenNames: screenNames.BrowserView })
        }
      }
    }
  }

  onVideoPlayerModeChange(event) {
    var eve = event.nativeEvent
    Orientation.getOrientation((orientation) => {
      if (eve && eve.fullScreenMode == 1) {
        if (orientation === 'PORTRAIT') {
          // Orientation.lockToPortrait();
        } else {
          // Orientation.lockToLandscape();
          // Orientation.lockToPortrait();
        }
      }
    });
    if (eve && eve.fullScreenMode == 0) {
      //has exited Full screen mode in Browser.
      // Orientation.unlockAllOrientations();
      StatusBar.setHidden(false, "slide");
    }
  }

  logPDFFailure(params) {
    analyticsProvider.logAnalyticsJson("PDFSaveFailure", params);
  }

  addPDFFromIOS(event) {
    let aData = event.nativeEvent;
    // console.log(JSON.stringify(aData));
    if (aData) {
      if (aData.isFailed) {
        //File downloading failed
        if (aData.mimeInfo.inCollection) {
          //PDF Saving Failed
          let props = {
            IsBottomOffset: true,
            type1: toastProvider.TOAST_ERROR,
            title1: translate("PDF_FAILED")
          }
          toastProvider.show(props);
          if (aData.errorParam) {
            this.logPDFFailure(aData.errorParam);
          }
        } else {
          //Other file download failed
          this.setState({
            fileDownloadStatus: staticConfig.fileDownloadFailed
          });
        }
      } else {
        if (aData.mimeInfo.inCollection) {
          //PDF Saved/detected succcess
          if (aData.pdfFound) {
            //PDF detected
            this.setState({
              isPDFFound: true
            });
          } else {
            //PDF downloaded
            this.addPDF(aData.url, aData.title);
          }
        } else {
          //Other file saved/detected success
          if (aData.pdfFound) {
            //Other file detected
            //Show Bottom View with Open in Option.
            allowedTypeJson = aData.mimeInfo;
            this.setState({
              showDownloadProgress: true,
              fileDownloadStatus: staticConfig.fileDownloadInProgress,
              showHelp: false,
              fileType: aData.mimeInfo.fileType,
              instructionHtml: null
            });
          } else {
            //Other file downloaded
            //Update the state of bottom View panel and Keep the savedAt path somewhere to handle Openin button action
            this.setState({
              fileDownloadStatus: staticConfig.fileDownloadCompleted
            });
            downloadedFile["path"] = aData.savedAt;
            downloadedFile["mimeType"] = aData.mimeInfo.mimeType;
          }
        }
      }
    }
  }

  onFocus() {
    clearIcon = false;
    this.setState({
      isShareButton: false,
      isInputMode: true
    });
  }

  onBlur() {
    this.setState({
      isShareButton: true,
      isInputMode: false
    });
  }

  getSearchText(e) {
    if (e) {
      currentInputText = e;
      clearIcon = false;
      this.setState({ refresh: !this.state.refresh })
    }
  }

  clearSearchInput() {
    if (this.searchInput) {
      this.searchInput.setNativeProps({
        text: ""
      });
    }
    clearIcon = true;
    currentInputText = "";
    this.setState({ refresh: !this.state.refresh })
  }

  onSubmitSearch() {
    if (currentInputText) {
      this.htmlSAMLContent = ""
      var trimmedText = currentInputText.trim();
      if (trimmedText) {
        if (colProvider.isURL(trimmedText.toLowerCase())) {
          urlToLoad = trimmedText;
        } else {
          if (varProvider.isDefaultSearchActive) {
            urlToLoad = (varProvider.currentCountry.toLowerCase() === "china" ? config.chinaDefaultSearch : config.searchUrl) + trimmedText
          } else {
            if (varProvider.searchUrl) {
              urlToLoad = varProvider.searchUrl.replace(/{param}/g, trimmedText);
            } else {
              urlToLoad = config.searchUrl + trimmedText;
            }
          }
          this.logSearchKeywordEvent(trimmedText);
        }
        if (this.searchInput && this.state.isShareButton) {
          this.searchInput.setNativeProps({ text: urlToLoad });
        }
        this.setState({ currentInputText: urlToLoad });
      }
      this.openCloseOrderDetailBottomsheet(false)
    }
  }



  buttonCallback() {
    // reload the webpage
    this.navReload();
  }

  showInputMode() {
    this.setState({
      isInputMode: true
    });
    this.searchInput.setNativeProps({
      text: this.state.inputViewText
    });
    this.searchInput.focus();
  }

  cancelDownload() {
    this.setState({
      showDownloadProgress: false
    });
  }

  openDownloadedFile() {
    this.setState({
      showDownloadProgress: false
    });

    if (Platform.OS == "ios") {
      setTimeout(() => {
        var filePath = `file://${downloadedFile.path}`
        // console.log(filePath);
        ActionSheetIOS.showShareActionSheetWithOptions({
          url: filePath,
          excludedActivityTypes: [env.BUNDLE_ID_IOS]
        },
          (error) => console.log(error),
          (completed, method) => {
            var text;
            if (completed) {
              text = `Shared via ${method}`;
            } else {
              text = 'You didn\'t share';
            }
            // console.log(text);
          });
      }, 1000);
    } else {
      RNFetchBlob.android.actionViewIntent(downloadedFile.path, downloadedFile.mimeType).then(() => {

      }).catch((err) => {
        let props = {
          IsBottomOffset: true,
          type1: toastProvider.TOAST_INFO,
          title1: translate("FILE_NO_SUPPORTED_APP", { fileType: this.state.fileType })
        }
        toastProvider.show(props);
      });
    }
  }

  howToOpenFile() {
    if (!this.state.instructionHtml)
      this.fetchHelpInstructions();
    this.setState({ showHelp: !this.state.showHelp });
  }

  // to fetch learn more instruction on how to open given file
  fetchHelpInstructions() {
    var url = allowedTypeJson.instructionUrl;
    fetch(url, {
      method: 'GET'
    })
      .then((response) => response.json())
      .then((responseJson) => {
        this.setState({ instructionHtml: responseJson.content.rendered });
      })
      .catch((error) => { });
  }

  closeGuide = () => {
    this.setState({ showGuide: false })
    // Orientation.unlockAllOrientations();
    setProvider.closeGuide("isBrowserViewGuideShown");
  }

  updateReadStatusOfNotification(id) {
    var tempJson = {
      "id": id,
      "readStatus": true
    };
    notProvider.updateReadStatusGraph(tempJson, false).then(() => {
      if (varProvider.badgeCount.shared) {
        var newCount = varProvider.badgeCount.shared - 1;
        varProvider.badgeCount["shared"] = newCount;
        notProvider.setBadgeCount(varProvider.badgeCount);
      }
      if (varProvider.notificationObserver) {
        let resJson = {
          "type": "shared"
        };
        varProvider.notificationObserver.next(resJson);
      }
    });
  }

  // to monitor on url change and if it matches with sso auth url then stop loading it and get the cookie
  _onNavigationStateChange = (webViewState) => {
    if (webViewState.url.includes(env.DEEPLINK_URL) && (webViewState.url.includes('idp/login') || webViewState.url.includes('idp/logout'))) {
      // console.log('webViewState.url:-->', webViewState.url);
      let tempUrl = webViewState.url;
      this.props.navigation.dispatch(CommonActions.goBack())
      setTimeout(() => {
        varProvider.IDPValidateObserver?.next({ url: tempUrl });
      }, 100);
    }
  }

  renderError = () => {
    if (errorUrl && (nonHttpError || httpError)) {
      var whiteListedHost = colProvider.isInWhitelistedDomain(errorUrl, whitelistedDomainArr);
      if (this.state.progress || errorUrl == lastDownloadUrl) return null;
      const canAccess = varProvider.domainExceedStore.filter((d) => whiteListedHost.includes(d) && whiteListedHost.endsWith(d));
      var showPdfLimitError = varProvider.domainExceedStore.includes('overall') || canAccess.length > 0;
      let pdfLimitExceedError = false;
      let imagePathNonHttpError = imageJson.non_httpError_img;
      let titleNonHttpError = translate("BROWSER_EMPTY");
      let subTitleNonHttpError = translate("BROWSER_EMPTY_DATA1");
      if (nonHttpError) {
        pdfLimitExceedError = showPdfLimitError && (nonHttpError.statusCode == -1200 || nonHttpError.statusCode == -6);
        imagePathNonHttpError = nonHttpError.statusCode === 460 ? imageJson.no_preview_pdf_img : pdfLimitExceedError ? imageJson.mem_expired : imageJson.non_httpError_img;
        titleNonHttpError = pdfLimitExceedError ? translate("ACCESS_BLOCKED_TITLE") : nonHttpError.shortDesc ? nonHttpError.shortDesc : translate("BROWSER_EMPTY");
        subTitleNonHttpError = pdfLimitExceedError ? translate("ACCESS_BLOCKED_DESC") : nonHttpError.desc ? nonHttpError.desc : translate("BROWSER_EMPTY_DATA1");
      }
      if (httpError) {
        return (
          <View style={{ height: this.state.scrollViewHeight }}>
            <EmptyScreen
              imagePath={imageJson.httpError_img}
              Title={httpError.shortDesc ? httpError.shortDesc : translate("BROWSER_EMPTY")}
              Text={httpError.desc ? httpError.desc : translate("BROWSER_EMPTY_DATA1")}
              isButton={true}
              buttonText={translate("BROWSER_EMPTY_BUTTON")}
              buttonCallback={this.buttonCallback}
              navigation={whiteListedHost ? this.props.navigation : false}
            />
          </View>
        );
      }

      if (nonHttpError) {
        return (
          <View style={{ height: this.state.scrollViewHeight }}>
            <EmptyScreen
              imagePath={imagePathNonHttpError}
              Title={titleNonHttpError}
              Text={subTitleNonHttpError}
              isButton={pdfLimitExceedError ? false : true}
              buttonText={nonHttpError.statusCode === 460 ? translate("SAVE_TO_COL") : translate("BROWSER_EMPTY_BUTTON")}
              buttonCallback={nonHttpError.statusCode === 460 ? this.saveArticleBundle.bind(this) : this.buttonCallback}
              navigation={whiteListedHost ? this.props.navigation : false}
              shouldCenter={true}
            />
          </View>
        );
      }
    }
  }

  closeBrowserView() {
    if (userScreen === screenNames.BrowserView) {
      userScreen = "";
      this.props.navigation.dispatch(StackActions.pop({ n: 1, }))
    }
    else {
      this.props.navigation.dispatch(CommonActions.goBack())
      if (this.props.route.params.callbackOpenDetail) {
        this.props.route.params.callbackOpenDetail()
      }
    }
  }
  onCloseCallBackForAccessDomain = (props, url) => {
    if (url) {
      currentInputText = url;
      if (url == urlFromAccess) {
        this.navForward()
      } else {
        this.onSubmitSearch();
      }
      urlFromAccess = url;
    }
    if (props == "fromDontShow") {
      if (htmlToShow.length == 1) {
        this.setState({ showAccessIcon: false, isAiChatbotLoaded: varProvider.isAiChatbotEnabled })
      }
    }
    this.setState({ showAccessView: false });
  }

  fetchDomainApi = () => {
    AsyncStorage.getItem("domainReaction").then((data) => {
      let arrayTwo = data ? JSON.parse(data) : []
      const arrayTwoIds = new Set(arrayTwo.map(obj => obj.domainRuleId));
      const newArrayOne = htmlToShow.map(obj => ({
        ...obj,
        isSubmited: arrayTwoIds.has(obj.id)
      }));
      htmlToShow = [...newArrayOne]
    });
  }

  revealBlur = (value) => {
    if (value != undefined) {
      this.setState({ aichatbotClicked: value == true ? false : true });
    }
    AsyncStorage.getItem("blackListedAccessDomain").then((data) => {
      if (data != null) {
        const previousValue = JSON.parse(data);
        let idsToRemove = previousValue.map(item => item.id);
        let filteredArray = htmlToShow.filter(item => !idsToRemove.includes(item.id));
        htmlToShow = [...filteredArray]
        AsyncStorage.getItem("domainReaction").then((data) => {
          let arrayTwo = data ? JSON.parse(data) : []
          const arrayTwoIds = new Set(arrayTwo.map(obj => obj.domainRuleId));
          const newArrayOne = htmlToShow.map(obj => ({
            ...obj,
            isSubmited: arrayTwoIds.has(obj.id)
          }));
          htmlToShow = [...newArrayOne]
        });
      } else {
        AsyncStorage.getItem("domainReaction").then((data) => {
          if (data != null) {
            let arrayTwo = data ? JSON.parse(data) : []
            const arrayTwoIds = new Set(arrayTwo.map(obj => obj.domainRuleId));
            const newArrayOne = htmlToShow.map(obj => ({
              ...obj,
              isSubmited: arrayTwoIds.has(obj.id)
            }));
            htmlToShow = [...newArrayOne]
          }
        });
      }
    })
  }
  onClickDomainIcon = async () => {
    AsyncStorage.getItem("blackListedAccessDomain").then((data) => {
      if (data != null) {
        const previousValue = JSON.parse(data);
        let idsToRemove = previousValue.map(item => item.id);
        let filteredArray = htmlToShow.filter(item => !idsToRemove.includes(item.id));
        htmlToShow = [...filteredArray]
        AsyncStorage.getItem("domainReaction").then((data) => {
          let arrayTwo = data ? JSON.parse(data) : []
          const arrayTwoIds = new Set(arrayTwo.map(obj => obj.domainRuleId));
          const newArrayOne = htmlToShow.map(obj => ({
            ...obj,
            isSubmited: arrayTwoIds.has(obj.id)
          }));
          htmlToShow = [...newArrayOne]
          this.setState({ showAccessView: true })
        });
      } else {
        AsyncStorage.getItem("domainReaction").then((data) => {
          if (data != null) {
            let arrayTwo = data ? JSON.parse(data) : []
            const arrayTwoIds = new Set(arrayTwo.map(obj => obj.domainRuleId));
            const newArrayOne = htmlToShow.map(obj => ({
              ...obj,
              isSubmited: arrayTwoIds.has(obj.id)
            }));
            htmlToShow = [...newArrayOne]
            this.setState({ showAccessView: true })
          } else {
            this.setState({ showAccessView: true })
          }
        });
      }
    })
  }

  openCloseOrderDetailBottomsheet = (value) => {
    this.setState({ orderReprint: value })
  }

  render() {
    var headerBar =
      <>
        <LinearGradient
          locations={[0.3, 1]}
          useAngle={true}
          angle={180}
          colors={[EStyleSheet.value('$headerBottom'), EStyleSheet.value('$headerTop')]}
          style={styles.headerTopView}
        >
          <TouchableOpacity hitSlop={12} activeOpacity={0.5} style={styles.backArrow} onPress={() => { this.exit(); this.closeBrowserView(); }}>
            <CustomIcons size={moderateScale(16, 0.3)} name="icon-left-line" color={EStyleSheet.value('$primary')} />
          </TouchableOpacity>
          <View ref={(parent) => { this.parent = parent }}
            style={this.state.isInputMode ? styles.focusedSubContainer : styles.subContainer}>
            <View style={styles.addressBarEnabledStyle}>
              {varProvider.addressBarEnabled &&
                <TextInput style={styles.textInputStyle}
                  ref={(textInput) => this.searchInput = textInput}
                  placeholder=""
                  placeholderTextColor={EStyleSheet.value('$text3')}
                  autoCorrect={false}
                  disableFullscreenUI={true}
                  underlineColorAndroid="transparent"
                  onChangeText={(text) => this.getSearchText(text)}
                  onSubmitEditing={() => this.onSubmitSearch()}
                  onFocus={() => { this.onFocus(); }}
                  onBlur={() => { this.onBlur(); }}
                />
              }
              {!this.state.isInputMode &&
                <View style={[styles.isInputModeTextInputStyle, { left: !whiteListedHost ? moderateScale(4) : 0 }]}>
                  {whiteListedHost && <TouchableOpacity style={{ marginEnd: 0 }} activeOpacity={0.5} onPress={() => { this.showBrowserViewAlertPopup(true); }}>
                    <CustomIcons size={moderateScale(18)} style={styles.whiteListTopIconView} name="icon-institute-line" />
                  </TouchableOpacity>}
                  <TouchableOpacity disabled={!varProvider.addressBarEnabled} activeOpacity={0.1} onPress={() => { this.showInputMode(); }} >
                    <Text numberOfLines={1} ellipsizeMode="tail" style={styles.inputViewText}>{this.state.inputViewText}</Text>
                  </TouchableOpacity>
                </View>
              }
            </View>
            {!this.state.isShareButton && !clearIcon &&
              <TouchableOpacity activeOpacity={0.5} style={{ justifyContent: "center", paddingStart: 4 }} onPress={() => { this.clearSearchInput() }}>
                <CustomIcons style={styles.topIconView} name="icon-cross-circle" size={moderateScale(18)} />
              </TouchableOpacity>
            }
            {
              !this.state.isInputMode &&
              <TouchableOpacity activeOpacity={0.5} style={styles.topIconSubView} onPress={() => this.navReload()}>
                <CustomIcons size={moderateScale(18)} style={styles.topIconView} name="icon-reload-line" />
              </TouchableOpacity>
            }
          </View>
          <TouchableOpacity style={styles.shareIconHeaderStyle} activeOpacity={0.5} onPress={() => { this.shareArticle() }}>
            <CustomIcons style={{ color: EStyleSheet.value('$primary') }} size={moderateScale(18)} name={"icon-share-line"} />
          </TouchableOpacity>
        </LinearGradient>
        <View style={styles.headerBottomLine} />
      </>

    return (
      <>
        <StatusBar barStyle="dark-content" />
        <SafeAreaView
          edges={["top"]}
          style={[styles.topHeader]} />
        <View style={this.state.aichatbotClicked && styles.blurOverlay} />
        <View style={styles.mainContainer}>
          <View style={styles.flex}>
            <GuideView slides={guideImageJson.BrowserView} screen={"BrowserView"} showGuide={this.state.showGuide} closeGuide={this.closeGuide} />
            {headerBar}
            {this.state.progress &&
              <Progress.Bar
                color={EStyleSheet.value('$primary')}
                indeterminate={true}
                borderWidth={0}
                height={moderateScale(2)}
                width={null}
                useNativeDriver={true}
              />
            }
            {this.state.didMountCalled &&
              <>
                <View style={[styles.flex, styles.paddingHeight,]}>
                  <ScrollView onLayout={(ev) => this.setState({ scrollViewHeight: ev.nativeEvent.layout.height })}>
                    {Platform.OS == "ios" ?
                      <IOSWKWebView
                        style={{ height: this.state.scrollViewHeight }}
                        ref={ref => (this.webview = ref)}
                        source={this.htmlSAMLContent && SAMLData.SAMLResponse ? { html: this.htmlSAMLContent } : { uri: this.state.currentInputText }}
                        shouldStartProxy={false}
                        enableHighlightMenu={false}
                        onLoadStart={(event) => { this.loadStart(event) }}
                        onLoad={(event) => {
                          this.load(event)
                        }}
                        onURLUpdate={(event) => { this.onURLUpdate(event) }}
                        onLoadingFinish={(event) => {
                          // console.log("on Loading Finished......"); 
                        }}
                        onError={(event) => { this.onError(event); }}
                        onHttpError={(event) => { this.onHttpError(event); }}
                        renderError={this.renderError}
                        messagingEnabled={true}
                        onMessage={(event) => { }}
                        openNewWindowInWebView={true}
                        whiteListedDomains={whitelistedDomainArr}
                        allowsPullToRefresh={false}
                        onMyLOFTMessage={(event) => { this.onMyLOFTMessage(event); }}
                        onPDFDetected={(event) => { this.addPDFFromIOS(event); }}
                        onVideoPlayerModeChange={(event) => { this.onVideoPlayerModeChange(event); }}
                        onShouldStartLoadWithRequest={this._onNavigationStateChange}
                      />
                      :
                      <CustomWebView
                        style={{ height: this.state.scrollViewHeight }}
                        ref={ref => (this.webview = ref)}
                        source={this.htmlSAMLContent && SAMLData.SAMLResponse ? { html: this.htmlSAMLContent } : { uri: this.state.currentInputText }}
                        onLoadStart={(event) => { this.loadStart(event) }}
                        onLoad={(event) => { this.load(event); }}
                        onLoadEnd={(event) => { this.loadEnd(event); }}
                        onError={(event) => { this.onError(event); }}
                        onHttpError={(event) => { this.onHttpError(event); }}
                        renderError={this.renderError}
                        allowFileAccess={true}
                        enableProxy={hostPortArray}
                        allowUniversalAccessFromFileURLs={false}
                        javaScriptCanOpenWindowsAutomatically={this.state.shouldAllowPopup}
                        supportMultipleWindows={this.state.supportMultipleWindows}
                        userAgent={newUserAgent}
                        mixedContentMode="compatibility"
                        onNavigationStateChange={this._onNavigationStateChange}
                        onChange={(event) => {
                          this.onMyLOFTMessage(event);
                        }}
                      />
                    }
                  </ScrollView>
                </View>
                <View style={this.state.aichatbotClicked && styles.blurOverlay} />
              </>
            }
            {this.state.loadingPDFError && (
              <View style={styles.pdfError}>
                <EmptyScreen
                  shouldCenter={true}
                  imagePath={imageJson.webpage_error}
                  Title={translate("PDF_LOADING_FAILED")}
                  Text={translate("PDF_LOADING_FAILED_DESC")}
                />
              </View>
            )}
            {this.state.didMountCalled &&
              <View style={styles.snackBarExternalAlertMainView}>
                <Animated.View style={[styles.snackBarExternalAlertView, { bottom: this.state.browserViewAlertBottom }]}>
                  <View style={[styles.flexRow, styles.snackBarExternalAlertSubView]}>
                    <View style={styles.rowCenter} >
                      <CustomIcons size={moderateScale(18)} style={styles.otherIcon} name={"icon-info-line"} />
                      <Text style={[CommonFontStyles.subTitle1_bold, styles.browserViewAlertTxt]}>{translate("BROWSER_VIEW_ALERT_DESC")}</Text>
                    </View>
                  </View>
                </Animated.View>
              </View>
            }
            {this.state.didMountCalled &&
              <Animated.View style={[styles.snackBarView, { bottom: this.state.articleSaverViewBottom }]}>
                <View style={styles.flexRow}>
                  <TouchableOpacity style={styles.rowCenter} onPress={() => { this.saveArticleFromPopup(); }}>
                    <CustomIcons size={moderateScale(18)} style={styles.whiteIcon} name={addBookmarkMode ? "icon-bookmark-line" : "icon-download-line"} />
                    <Text style={[CommonFontStyles.subTitle1_bold, styles.snackBarAlertTxt]}>{addBookmarkMode ? translate("SAVE_BOOKMARK_POPUP_TEXT") : translate("SAVE_ARTICLE_POPUP_TEXT_UPDATED")}</Text>
                  </TouchableOpacity>
                  <TouchableOpacity activeOpacity={0.5} style={styles.crossIcon} onPress={() => { this.closeArticleSaverView(); if (addBookmarkMode) { addBookmarkMode = false; } }}>
                    <CustomIcons size={moderateScale(18)} style={styles.whiteIcon} name="icon-cross-circle" />
                  </TouchableOpacity>
                </View>
              </Animated.View>
            }
            {
              this.state.orderReprint &&
              <OrderReprintBottomSheet
                itemDetail={this.ppaJournalData}
                _isError={() => this.openCloseOrderDetailBottomsheet(false)}
                closeCallback={() => this.openCloseOrderDetailBottomsheet(false)} />
            }
            {
              this.state.didMountCalled &&
              <View style={styles.bottomBar}>
                <View style={styles.flexRow}>
                  <View style={styles.bottomBarFirstView}>
                    <TouchableOpacity activeOpacity={0.5} disabled={!this.state.canGoBack} onPress={() => this.navBack()}>
                      <CustomIcons style={{ color: this.state.canGoBack ? EStyleSheet.value('$primary') : EStyleSheet.value('$stroke2'), marginEnd: moderateScale(8), marginVertical: moderateScale(8), padding: moderateScale(4) }} size={moderateScale(18)} name="icon-left-line" />
                    </TouchableOpacity>

                    <TouchableOpacity activeOpacity={0.5} style={styles.margin8} disabled={!this.state.canGoForward} onPress={() => this.navForward()}>
                      <CustomIcons style={{ color: this.state.canGoForward ? EStyleSheet.value('$primary') : EStyleSheet.value('$stroke2'), margin: moderateScale(8), padding: moderateScale(4) }} size={moderateScale(18)} name="icon-right-line" />
                    </TouchableOpacity>
                    {/* <View style={styles.centerEmptyView} /> */}
                    <View style={styles.secondView}>
                      <Tooltip
                        topAdjustment={Platform.OS === 'android' ? -StatusBar.currentHeight : 0}
                        isVisible={this.state.showSaveGuide}
                        useReactNativeModal={true}
                        animationType
                        showChildInTooltip={false}
                        disableShadow={true}
                        backgroundColor="transparent"
                        closeOnBackgroundInteraction={false}
                        onDismiss={() => {
                          this.onCloseGuideComplete("showbookmarkUrl")
                        }}
                        closeOnContentInteraction={true}
                        contentStyle={{
                          padding: 0, borderRadius: moderateScale(12),
                          width: Dimensions.get('window').width - 16,
                          left: -16,
                          backgroundColor: mixColors(EStyleSheet.value("$secondary"), "#00000010", 0.5),
                          shadowColor: EStyleSheet.value("$secondary"),
                          shadowOffset: {
                            width: 0,
                            height: 5,
                          },
                          shadowOpacity: 0.34,
                          shadowRadius: 6.27,
                          elevation: 10,

                        }}
                        childContentSpacing={6}
                        arrowSize={{ width: moderateScale(28), height: moderateScale(12) }}
                        content={
                          <OnBoardingGuide onClick={() => {
                            // setshowPopOver(false);
                          }}
                            title={translate("BROWSE_BOOKMARK_TITLE_GUIDE")}
                            subtitle={translate("BROWSE_BOOKMARK_DES_GUIDE")}
                            iconName={"icon-bookmark-line"}
                          />
                        }
                        placement="top"
                        onClose={() => {
                          this.showBrowserSaveGuide(false)
                          if (Platform.OS == "android") {
                            this.onCloseGuideComplete("showbookmarkUrl")
                          }
                        }}
                      >
                        <TouchableOpacity activeOpacity={0.5} style={styles.iconMargin} disabled={this.state.isBookmarkButtonDisabled} onPress={() => { this.bookmarkButton(); }}>
                          <CustomIcons style={{ color: this.state.isBookmarkButtonDisabled ? EStyleSheet.value('$stroke2') : EStyleSheet.value('$primary'), padding: moderateScale(4, 0.3) }} size={moderateScale(18)} name="icon-add-bookmark-line" />
                        </TouchableOpacity>
                      </Tooltip>
                      <Tooltip
                        topAdjustment={Platform.OS === 'android' ? -StatusBar.currentHeight : 0}
                        isVisible={this.state.showDownloadGuide}
                        useReactNativeModal={true}
                        animationType
                        showChildInTooltip={false}
                        disableShadow={true}
                        backgroundColor="transparent"
                        closeOnBackgroundInteraction={false}
                        onDismiss={() => {
                          this.onCloseGuideComplete("showSaveArticle")
                        }}
                        closeOnContentInteraction={true}
                        contentStyle={{
                          padding: 0, borderRadius: moderateScale(12),
                          width: Dimensions.get('window').width - 16,
                          left: -16,
                          backgroundColor: mixColors(EStyleSheet.value("$secondary"), "#00000010", 0.5),
                          shadowColor: EStyleSheet.value("$secondary"),
                          shadowOffset: {
                            width: 0,
                            height: 5,
                          },
                          shadowOpacity: 0.34,
                          shadowRadius: 6.27,
                          elevation: 10,

                        }}
                        childContentSpacing={6}
                        arrowSize={{ width: moderateScale(28), height: moderateScale(12) }}
                        content={
                          <OnBoardingGuide onClick={() => {
                            // setshowPopOver(false);
                          }}
                            title={translate("BROWSE_SAVE_TITLE_GUIDE")}
                            subtitle={translate("BROWSE_SAVE_DES_GUIDE")}
                            iconName={"icon-download-line"}
                          />
                        }
                        placement="top"
                        onClose={() => {
                          this.showDownloadSaveGuide(false)
                          if (Platform.OS == "android") {
                            this.onCloseGuideComplete("showSaveArticle")
                          }
                        }}
                      >
                        <TouchableOpacity activeOpacity={0.5} style={styles.iconSaveMargin} disabled={this.state.progress || this.state.isSaveButtonDisabled} onPress={() => this.saveArticleBundle()}>
                          <CustomIcons style={{ color: (this.state.progress || this.state.isSaveButtonDisabled) ? EStyleSheet.value('$iconNAV') : EStyleSheet.value('$primary'), padding: moderateScale(4) }} size={moderateScale(18)} name="icon-download-line" />
                          {this.state.isPDFFound &&
                            <View style={styles.pdfPlaceholderBottom}>
                              <Image source={imageJson.pdf_placeholder_browserView} style={styles.pdfIcon} resizeMode='contain' />
                            </View>
                          }
                        </TouchableOpacity>
                      </Tooltip>
                      <View style={styles.iconMarginEnd} />
                    </View>
                  </View>
                </View>
                {this.state.isAiChatbotLoaded &&
                  <>
                    <View style={this.state.aichatbotClicked && styles.blurOverlay} />
                    <AIChatBotComponent
                      htmlToShow={htmlToShow}
                      fetchDomainApi={this.fetchDomainApi}
                      revealBlur={this.revealBlur}
                      screen={screenNames.BrowserView}
                      showAccessIcon={this.state.showAccessIcon}
                      onPress={this.onClickDomainIcon}
                      onCloseCallBack={this.onCloseCallBackForAccessDomain}
                      currentUrl={errorUrl ? errorUrl : currentUrl}
                    />
                  </>
                }
              </View>
            }
            {
              this.state.showAccessView &&
              <AccessDomainModal
                isModal={true}
                onCloseCallBack={this.onCloseCallBackForAccessDomain}
                domainList={htmlToShow}
                fetchDomainApi={this.fetchDomainApi}
              />
            }
            {
              this.state.showDownloadProgress &&
              <DownloadProgress
                cancelDownload={this.cancelDownload.bind(this)}
                openDownloadedFile={this.openDownloadedFile.bind(this)}
                howToOpenFile={this.howToOpenFile.bind(this)}
                instructionHtml={this.state.instructionHtml}
                fileDownloadStatus={this.state.fileDownloadStatus}
                showHelp={this.state.showHelp}
                downloadProgressHeight={this.state.downloadProgressHeight}
                fileType={this.state.fileType}
              />
            }
          </View>
        </View>
      </>
    );
  }
}

