import React from 'react';
import { StatusBar, DeviceEventEmitter, Animated, ScrollView, Platform, Text, View, Dimensions, TouchableOpacity, Image, LayoutAnimation, BackHandler } from 'react-native';
import { CommonActions } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import styles from '../styles/ArticleView';
import CustomIcons from '../components/CustomIcon';
import EStyleSheet from 'react-native-extended-stylesheet';
import EmptyScreen from '../components/EmptyScreen';
import webviewScript from '../config/webviewScripts';
import Modal from 'react-native-modal';
import RNFetchBlob from 'rn-fetch-blob';
import Tts from 'react-native-tts';
import { translate } from '../locales/i18n';
import IOSWKWebView from '../components/MLWKWebView.ios';
import * as colProvider from '../utils/ColProvider';
import * as connection from '../utils/Connection';
import * as apiProvider from '../utils/ApiProvider';
import * as varProvider from '../utils/VarProvider';
import * as analyticsProvider from '../utils/AnalyticsProvider';
import screenNames from '../config/screenNames';
import * as MD5 from '../utils/MD5';
import Spinner from 'react-native-spinkit';
import * as toastProvider from '../utils/ToastProvider';
import CustomWebView from '../components/CustomWebView';
import config from '../config/config';
import humanize from 'tiny-human-time';
import KeepAwake from 'react-native-keep-awake';
import Orientation from 'react-native-orientation-locker';
import { moderateScale } from '../utils/Scaling';
import AsyncStorage from '@react-native-async-storage/async-storage';
import MusicControl, { Command } from 'react-native-music-control';
import imageJson from '../config/imageJson';
import Clipboard from '@react-native-clipboard/clipboard';
import GuideView from '../components/GuideView';
import guideImageJson from '../config/guideImageJson';
import staticConfig from '../config/staticConfig';
import * as setProvider from '../utils/SetProvider';
import DeviceInfo from 'react-native-device-info';
import LinearGradient from 'react-native-linear-gradient';
import { CommonFontStyles } from '../fonts';
import BottomListItemLine from '../components/BottomListItemLine';
import { getStatusBarHeight } from '../components/IPhoneXHelper';
import CustomIcon from '../components/CustomIcon';
import VerticalSlider from '../components/SliderCompoenent';
import posthogEvents from '../config/posthogEvents';
import CustomBottomModal from '../components/CustomBottomModal';
import AIChatBotComponent from '../components/AIChatBotComponent';
import CiteSavedArticle from '../components/CiteSavedArticle';

var self;
var tempArticleText, articleText, articleArray, playFinished, finalCounter, sliderVal = 0.75, articleItem;
var closeFlag, isModal, isTTSListener, ttsListenerObject, refScreen;
var bridgeMessage = (Platform.OS == "ios") ? config.iosMessage : config.androidMessage;
var animValue = 140;
var iosOpenValue = -1;
var iosCloseValue = -100;
var currentFontSize = 16;
var colorRange, lastColor, newColor;
var deltaY, stopTTS, closettsTimeOut, modalObserver;
const topPadding = Platform.OS == "ios" ?
  DeviceInfo.hasDynamicIsland() ? moderateScale(32) :
    getStatusBarHeight() + moderateScale(20) :
  DeviceInfo.hasNotch() ? getStatusBarHeight() + moderateScale(24) : getStatusBarHeight() + moderateScale(20);



export default class ArticleView extends React.Component {

  constructor(props) {
    super(props);

    this.state = {
      refresh: false,
      popupmenu: false,
      deleteHighlightModal: false,
      pauseFlag: true,
      articleHtml: "",
      articleDataLoading: true,
      isHighlight: false,
      errorLoading: false,
      noInternet: false,
      speechRate: false,
      enableHighlightFlag: true,
      bgColor: EStyleSheet.value("$lightStyleBg"),
      iconColor: EStyleSheet.value("$lightStyleColor"),
      statusBg: EStyleSheet.value("$headerBottom"),
      statusColor: "dark-content",
      isConnected: true,
      showGuide: false,
      tts: new Animated.Value(iosCloseValue),
      isttsOpen: false,
      isConnected: connection.isConnectedFun(),
      isThemeOpened: false,
      zoomPercentage: 0,
      speedText: 0,
      isHighLightMode: false,
      indicatorValue: 1,
      openCloseCitation: false
    };

    lastColor = EStyleSheet.value("$lightStyleBg");
    newColor = lastColor;
    colorRange = new Animated.Value(0)
    deltaY = new Animated.Value(0)
    const { params } = this.props.route;
    articleItem = params.article;
    isModal = params.isModal;
    refScreen = params.refScreen;
    varProvider.isArticleOpen = true;
    varProvider.currentChildNav = this.props.navigation;
    varProvider.currentArticleId = articleItem.id;
    stopTTS = true;
    isTTSListener = false;
    this.animatedValue = new Animated.Value(0);
    self = this;
    this.textToSpeechTimer;
    this.tempCounter = 0;
    this.flagForwardBackward = false
    this.ttsFinish;
    this.ttsFocusChange;
    this.deleteHighlight = this.deleteHighlight.bind(this);
    this.closeDeleteHighlightModal = this.closeDeleteHighlightModal.bind(this);
    this.onDeleteHighlight = this.onDeleteHighlight.bind(this);
    this.deleteArticle = this.deleteArticle.bind(this);
    this.closeDeleteArticleModal = this.closeDeleteArticleModal.bind(this);
    this.closeReportArticleDataModal = this.closeReportArticleDataModal.bind(this);
    this.onDeleteArticle = this.onDeleteArticle.bind(this);
    this.openReportArticleDataModal = this.openReportArticleDataModal.bind(this);
    this.reportArticleData = this.reportArticleData.bind(this);
    this.getSpeechRate = this.getSpeechRate.bind(this);
    this.highlightText = this.highlightText.bind(this);
    this.hideArticleMenu = this.hideArticleMenu.bind(this);
    this.buttonCallback = this.buttonCallback.bind(this);
    this.justifiedText = this.justifiedText.bind(this);
    this.browser = this.browser.bind(this);
    this.exit = this.exit.bind(this);
    this.browserViewDidClosedCallback = this.browserViewDidClosedCallback.bind(this);
    this.reDownloadData = this.reDownloadData.bind(this);
    this.menuItemSelected = this.menuItemSelected.bind(this);
    this.openLink = this.openLink.bind(this);
    this.copyLink = this.copyLink.bind(this);
    this.shareLink = this.shareLink.bind(this);
    this.callbackRemoveHighlight = this.callbackRemoveHighlight.bind(this);
    this.openSpeechRate = this.openSpeechRate.bind(this);
    this.initMaxHeight = this.initMaxHeight.bind(this);
    this.updateZoomPercentage = this.updateZoomPercentage.bind(this)
    this.favoriteArticle = this.favoriteArticle.bind(this);

  }



  _onOrientationDidChange = () => {
    Orientation.getAutoRotateState((autoRotate) => {
      if (autoRotate) {
        Orientation.unlockAllOrientations();
      }
      else {
        Orientation.lockToPortrait();
      }
    });
  }

  async componentDidMount() {
    connection.orientationLockForMobile();
    // Orientation.addDeviceOrientationListener(this._onOrientationDidChange);
    BackHandler.addEventListener('hardwareBackPress', this.handleBackPress);
    varProvider.connectionObserver.subscribe(() => {
      this.setState({ isConnected: connection.isConnectedFun() });
    });
    modalObserver = varProvider.modalClosedObserver.subscribe((data) => {
      if (varProvider.currentScreen === screenNames.ArticleView && data.other) {
        if (this.state.deleteHighlightModal || this.state.deleteArticleModal || this.state.reportArticleDataModal || this.state.opened || this.state.sharedOpened || this.state.showGuide) {
          this.setState({
            deleteHighlightModal: false,
            deleteArticleModal: false,
            reportArticleDataModal: false,
            opened: false,
            sharedOpened: false,
            showGuide: false,
          });
        }
        if (varProvider.modalClosedObserver) {
          let resJson = {
            "home": true,
            "other": false,
            "screen": screenNames.ArticleView,
          }
          varProvider.modalClosedObserver.next(resJson);
        }
      }
    });

    this.initArticleData();
    this.initMaxHeight();
    this.dimensionEventListner = Dimensions.addEventListener("change", this.initMaxHeight);
    this.subscription = DeviceEventEmitter.addListener('ContextMenu', this.menuItemSelected);
    KeepAwake.activate(); // to keep screen awake when reading article
    varProvider.currentScreen = refScreen == screenNames.Spotlight ? screenNames.Spotlight : screenNames.ArticleView
    this.logScreenViewEvent(false);
  }

  componentWillUnmount() {
    BackHandler.removeEventListener('hardwareBackPress', this.handleBackPress);
    this.dimensionEventListner?.remove();
    modalObserver.unsubscribe();
    if (refScreen === screenNames.Home) {
      this.props.route.params.callbackLoadLink();
    }
    this.subscription?.remove();
    this.removeSelection();
    varProvider.isArticleOpen = false;
    KeepAwake.deactivate();
    this.logScreenViewEvent(true);
    varProvider.currentScreen = refScreen;
    if (isTTSListener) {
      this.closeTTSAlert();
    }
    this.ttsFocusChange?.remove();
  }

  menuItemSelected(e) {
    if (e.title == "Open link") {
      this.openLink(e.url);
    } else if (e.title == "Copy") {
      this.copyLink(e.url);
    } else if (e.title == "Share") {
      this.shareLink(e.url);
    }
  }
  handleBackPress = () => {
    this.closeTTSAlert()
    return false
  }

  updateZoomPercentage(val) {
    val == 12 ?
      this.setState({ zoomPercentage: 0 }) :
      val == 14 ?
        this.setState({ zoomPercentage: 25 }) :
        val == 16 ?
          this.setState({ zoomPercentage: 50 }) :
          val == 18 ?
            this.setState({ zoomPercentage: 75 }) :
            val == 20 ?
              this.setState({ zoomPercentage: 100 }) : null
  }

  handleBackPress = () => {
    this.closeTTSAlert()
    return false
  }



  openLink(url) {
    if (connection.isConnectedFun()) {
      const { navigate } = this.props.navigation;
      navigate('BrowserView', { "url": url, browserViewDidClosedCallback: this.browserViewDidClosedCallback, "refScreen": screenNames.ArticleView });
    }
    else {
      let props = {
        type1: toastProvider.TOAST_ERROR,
        title1: translate("PLEASE_CONNECT")
      }
      toastProvider.show(props);
    }
  }

  copyLink(url) {
    Clipboard.setString(url);
    let props = {
      type1: toastProvider.TOAST_INFO,
      title1: translate("LINK_COPIED")
    }
    toastProvider.show(props);
  }

  shareLink(url) {
    colProvider.ShareAction(true, "", url)
  }

  logScreenViewEvent(isNavigatingBack) {
    let screenViewJson = {
      "name": isNavigatingBack ? refScreen : screenNames.ArticleView,
      "previous": isNavigatingBack ? screenNames.ArticleView : refScreen
    };
    analyticsProvider.logAnalyticsJson("ScreenView", screenViewJson);
  }

  logArticleReadEvent() {
    let articleReadJson = {
      "name": articleItem.title,
      "url": articleItem.url,
      "type": articleItem.type,
      "source": refScreen
    };
    analyticsProvider.logAnalyticsJson("ArticleRead", articleReadJson);
  }

  logArticleDataReportEvent() {
    let articleDataReportJson = {
      "articleId": articleItem.id,
      "name": articleItem.title,
      "url": articleItem.url,
      "isReadable": articleItem.isReadable.toString()
    };
    analyticsProvider.logAnalyticsJson("ArticleDataReport", articleDataReportJson);
    analyticsProvider.logPosthogAnalyticsJson(posthogEvents.ArticleDataReport, articleDataReportJson)
  }

  initArticleData() {
    if (articleItem.isReadable && !articleItem.isDataFailed) {
      this.loadArticleData();
    } else {
      // console.log("article item not readable");
      this.setState({
        articleDataLoading: false,
      });
    }
  }

  initMaxHeight() {
    var sheight = Dimensions.get('window').height;
    var swidth = Dimensions.get('window').width;
    var modalHeight, modalWidth;

    if (sheight < 480) {
      modalHeight = 250;
    }
    else {
      modalHeight = null;
    }

    if (swidth < 480) {
      modalWidth = "100%";
    }
    else if (swidth < 920) {
      modalWidth = "70%";
    }
    else {
      modalWidth = "60%";
    }
    this.setState({ modalHeight: modalHeight, modalWidth: modalWidth });
  }

  // fetch and prepare article content html
  async loadArticleData() {
    var urlMD = MD5.MD5(articleItem.url);

    var path = RNFetchBlob.fs.dirs.DocumentDir + "/" + urlMD + ".html";
    RNFetchBlob.fs.exists(path).then((exist) => {
      AsyncStorage.multiGet(["articleFontSize", "articleBgStyle"]).then((values) => {
        currentFontSize = values[0][1] ? Number(values[0][1]) : 16;
        var articleBgStyle = values[1][1] ? values[1][1] : "light";
        this.updateZoomPercentage(currentFontSize)
        var articleTitleString = `<div id="myloft_title"><h2>${articleItem.title}</h2><hr class='myloft_hr'></div>`;
        var marginTopPlatform = topPadding;
        marginTopPlatform += 4;

        // create htmlstring with theme, fontsize, scripts and all the styles
        var htmlString = "<html class='" + articleBgStyle + "' style='font-size: " + currentFontSize + "px; margin-top: " + marginTopPlatform + "'>" +
          "<meta name='viewport' content='width=device-width, initial-scale=1.0, minimum-scale=1.0," +
          "maximum-scale=1.0, user-scalable=no'>" +
          webviewScript + articleTitleString +
          "<div id='mftarticleblob'>";
        // console.log(htmlString)

        if (exist) {
          RNFetchBlob.fs.readFile(path, 'utf8').then((articleData) => {
            // console.log(articleData);
            this.loadInWebview(htmlString, articleData, articleBgStyle);
          }).catch((err) => {
            // console.log(err);
          });
        } else {
          if (connection.isConnectedFun()) {
            AsyncStorage.getItem("accountId").then((accountId) => {
              var path = articleItem.isPushed ? articleItem.contentURL : accountId + "/" + urlMD + "/" + urlMD + ".txt";
              colProvider.getArticleDataGraph(path, articleItem.isPushed).then((responseJson) => {
                // console.log(data);
                var data = responseJson["data"];
                if (responseJson["success"]) {
                  this.loadInWebview(htmlString, data, articleBgStyle);
                  this.writeFile(data, urlMD);
                  if (articleItem.isDataFailed) {
                    articleItem.isDataFailed = false;
                    this.setState({ refresh: !this.state.refresh });
                    var queryArg = "isDataFailed = 0";
                    var queryData = [articleItem.id];
                    colProvider.updateSingleArticleSql(queryArg, queryData);
                  }
                } else {
                  articleItem.isDataFailed = true;
                  this.setState({ articleDataLoading: false, noInternet: false });
                  //graphql success false
                  var queryArg = "isDataFailed = 1";
                  var queryData = [articleItem.id];
                  colProvider.updateSingleArticleSql(queryArg, queryData);
                }
              }).catch((error) => {
                // console.log("get article data graph error");
                // console.log(error);
                this.setState({ articleDataLoading: false, errorLoading: true, noInternet: false });
              });
            });
          } else {
            this.setState({ articleDataLoading: false, errorLoading: false, noInternet: true });
          }
        }
      });
    });

  }

  // to set article content html in webview
  loadInWebview(htmlString, articleData, articleBgStyle) {
    htmlString += articleData + '</div></html>';
    htmlString = htmlString.replace(/<table>/g, "<div class='table-responsive'><table>");
    htmlString = htmlString.replace(/<\/table>/g, "</table></div>");

    let aBgColor = "$" + articleBgStyle + "StyleBg";
    let aIconColor = "$" + articleBgStyle + "StyleColor";
    let aStatusBg = "$" + articleBgStyle + "StyleStatusbar";
    // console.log(aBgColor)
    if (articleBgStyle == "dark") {
      newColor = EStyleSheet.value(aBgColor);
      lastColor = newColor;
    }
    if (articleBgStyle == "sepia") {
      newColor = EStyleSheet.value(aBgColor);
      lastColor = newColor;
    }
    if (articleBgStyle == "darkblue") {
      newColor = EStyleSheet.value(aBgColor);
      lastColor = newColor;
    }
    this.setState({
      articleHtml: htmlString, articleDataLoading: false, noInternet: false,
      bgColor: EStyleSheet.value(aBgColor),
      iconColor: EStyleSheet.value(aIconColor),
      statusBg: EStyleSheet.value(aStatusBg),
      statusColor: (articleBgStyle == "dark" || articleBgStyle == "darkblue") ? "light-content" : "dark-content"
    });
    this.logArticleReadEvent();
    this.loadHighlight();
    this.updateReadStatus();
  }

  writeFile(data, urlMD) {
    var path = RNFetchBlob.fs.dirs.DocumentDir + "/" + urlMD + ".html";
    // console.log(path);
    RNFetchBlob.fs.writeFile(path, data, 'utf8')
      .then(() => {
        // console.log("file written to storage");
      })
  }

  updateReadStatus() {
    if (!articleItem.readStatus) {
      articleItem.readStatus = true;
      colProvider.readArticle(articleItem).subscribe((data) => {
      });
      this.props.route.params.callbackRead();
    }
  }

  exit() {
    if (Platform.OS == "ios") {
      if (this.webview) {
        this.webview.exit();
      }
    }
  }

  static navigationOptions = ({ navigation, route }) => {
    return {
      drawerLockMode: 'locked-closed',
      headerShown: false,
      navigationBarColor: EStyleSheet.value("$white")
    }
  }

  pad(s, width, character) {
    return new Array(width - s.toString().length + 1).join(character) + s;
  }

  // to fetch and show highlights in article
  loadHighlight() {
    var tempList = {};
    tempList["articleId"] = articleItem.id;
    colProvider.getArticleHighlightList(tempList).subscribe((data) => {
      articleItem.highlightData = [];
      for (var i = 0; i < data.length; i++) {
        var updatedDate = new Date(data[i].updatedAt);
        var formatedDate = this.pad(updatedDate.getDate(), 2, '0') + '-' + this.pad(updatedDate.getMonth() + 1, 2, '0') + '-' + updatedDate.getFullYear();

        var currentTimestamp = new Date();
        var itemTimestamp = new Date(data[i].createdAt);
        var timeAgo = humanize(currentTimestamp, itemTimestamp);

        articleItem.highlightData.push({
          id: data[i].id,
          start: data[i].start,
          end: data[i].end,
          root: data[i].root,
          highlightText: data[i].highlightText,
          class: data[i].class,
          rangyId: data[i].rangyId,
          createdAt: data[i].createdAt,
          updatedAt: data[i].updatedAt,
          updatedDate: formatedDate,
          timeAgo: timeAgo.time + translate(staticConfig[timeAgo.timeUnit]),
        });
      }

      if (articleItem.highlightData.length != 0) {
        var hdata = articleItem.highlightData;
        // prepare string that is required by rangy
        var tempData = "type:textContent";
        for (var i = 0; i < hdata.length; i++) {
          tempData += "|" + hdata[i].start + "$" + hdata[i].end + "$" + hdata[i].rangyId + "$myloft_highlight$mftarticleblob";
        }

        // prepare and inject script that initializes rangy and deserialize the string to show highlights
        var fp = `
        if(!window.highlighter){
          window.highlighter = rangy.createHighlighter(document, "textContent");
          var tempHighlighter = window.highlighter;
          window.highlighter.addClassApplier(rangy.createClassApplier("myloft_highlight", {
            ignoreWhiteSpace: true,
            tagNames: ["span"],
            elementProperties: {
              onclick: function () {
                window.tempHighlight = tempHighlighter.getHighlightForElement(this);
                var highJson = {"type": "delete"};
                var tempJson = JSON.stringify(highJson);`
          + bridgeMessage +
          `return false;
              }
            }
          }));
          window.highlighter.deserialize('${tempData}');
        }else{
          window.highlighter.deserialize('${tempData}');
        }
      `;

        setTimeout(() => {
          if (this.webview) {
            this.injectJavascriptInWebview(fp);
          }
        }, 900);
      }
    });
  }

  openPopover() {
    this.setState({ isHighLightMode: false })
    this.setState({ opened: true });
  }

  onBackdropPress() {
    this.setState({ opened: false });
  }

  changeFont(multiplier) {
    var fp = `
      var ab = document.documentElement;
      if (ab) {
        if (!ab.style.fontSize) {
          ab.style.fontSize = "16px";
        }
        var newSize = parseFloat(ab.style.fontSize) + (${multiplier} * 2);
        if (newSize > 11 && newSize < 21) {
          ab.style.fontSize = newSize + "px";
        }
      }
      void(0);
      `;
    if (this.webview) {
      this.injectJavascriptInWebview(fp);
      let tempSize = currentFontSize + (multiplier * 2);
      if (tempSize > 11 && tempSize < 21) {
        currentFontSize = tempSize;
        AsyncStorage.setItem("articleFontSize", currentFontSize.toString());

        tempSize == 12 ?
          this.setState({ zoomPercentage: 0 }) :
          tempSize == 14 ?
            this.setState({ zoomPercentage: 25 }) :
            tempSize == 16 ?
              this.setState({ zoomPercentage: 50 }) :
              tempSize == 18 ?
                this.setState({ zoomPercentage: 75 }) :
                tempSize == 20 ?
                  this.setState({ zoomPercentage: 100 }) : null
      }

    }
  }

  darkStyle() {
    var fp = `
      var d = document.documentElement;
      d.classList.remove("sepia");
      d.classList.remove("dark");
      d.classList.remove("darkblue");
      d.className += " dark";

      void(0);
    `;
    if (this.webview) {
      this.injectJavascriptInWebview(fp);
      this.setState({
        bgColor: EStyleSheet.value("$darkStyleBg"),
        iconColor: EStyleSheet.value("$darkStyleColor"),
        statusBg: EStyleSheet.value("$darkStyleStatusbar"),
        statusColor: "light-content"
      });
      lastColor = newColor;
      newColor = EStyleSheet.value("$darkStyleBg");
      colorRange = new Animated.Value(0);
      Animated.timing(
        colorRange,
        { toValue: 1, duration: 1000, useNativeDriver: false }
      ).start();
      AsyncStorage.setItem("articleBgStyle", "dark");
    }
  }



  lightStyle() {
    var fp = `
    var d = document.documentElement;
    d.classList.remove("sepia");
    d.classList.remove("dark");
    d.classList.remove("darkblue");
    void(0);
    `;
    if (this.webview) {
      this.injectJavascriptInWebview(fp);
      this.setState({
        bgColor: EStyleSheet.value("$lightStyleBg"),
        iconColor: EStyleSheet.value("$lightStyleColor"),
        statusBg: EStyleSheet.value("$lightStyleStatusbar"),
        statusColor: "dark-content"
      });
    }
    lastColor = newColor;
    newColor = EStyleSheet.value("$lightStyleBg");
    colorRange = new Animated.Value(0);
    Animated.timing(
      colorRange,
      { toValue: 1, duration: 1000, useNativeDriver: false }
    ).start();
    AsyncStorage.setItem("articleBgStyle", "light");
  }

  sepiaStyle() {
    var fp = `
    var d = document.documentElement;
    d.classList.remove("sepia");
    d.classList.remove("dark");
    d.classList.remove("darkblue");
    d.className += " sepia";

    void(0);
    `;
    if (this.webview) {
      this.injectJavascriptInWebview(fp);
      this.setState({
        bgColor: EStyleSheet.value("$sepiaStyleBg"),
        iconColor: EStyleSheet.value("$sepiaStyleColor"),
        statusBg: EStyleSheet.value("$sepiaStyleStatusbar"),
        statusColor: "dark-content"
      });
    }
    lastColor = newColor;
    newColor = EStyleSheet.value("$sepiaStyleBg");
    colorRange = new Animated.Value(0);
    Animated.timing(
      colorRange,
      { toValue: 1, duration: 1000, useNativeDriver: false },
    ).start();
    AsyncStorage.setItem("articleBgStyle", "sepia");
  }
  darkBlue() {
    var fp = `
      var d = document.documentElement;
      d.classList.remove("darkblue");
      d.classList.remove("sepia");
      d.classList.remove("dark");
      d.className += " darkblue";

      void(0);
    `;
    if (this.webview) {
      this.injectJavascriptInWebview(fp);
      this.setState({
        bgColor: EStyleSheet.value("$darkblueStyleBg"),
        iconColor: EStyleSheet.value("$darkblueStyleColor"),
        statusBg: EStyleSheet.value("$darkblueStyleStatusbar"),
        statusColor: "light-content"
      });
      lastColor = newColor;
      newColor = EStyleSheet.value("$darkblueStyleBg");
      colorRange = new Animated.Value(0);
      Animated.timing(
        colorRange,
        { toValue: 1, duration: 1000, useNativeDriver: false }
      ).start();
      AsyncStorage.setItem("articleBgStyle", "darkblue");
    }
  }

  justifiedText() {
    var fp = `
          var d = document.documentElement;
          d.className += " justifiedText";
          void(0);
        `;
    if (this.webview) {
      this.injectJavascriptInWebview(fp);
    }
  }

  // highlight the selected text using rangy by injecting the script in webview and get the serialized string in return
  highlightText() {
    var fp = `
    if(!window.highlighter){
      window.highlighter = rangy.createHighlighter(document, "textContent");
      var tempHighlighter = window.highlighter;
      window.highlighter.addClassApplier(rangy.createClassApplier("myloft_highlight", {
        ignoreWhiteSpace: true,
        tagNames: ["span"],
        elementProperties: {
          onclick: function () {
            window.tempHighlight = tempHighlighter.getHighlightForElement(this);
            var highJson = {"type": "delete"};
            var tempJson = JSON.stringify(highJson);`
      + bridgeMessage +
      `return false;
          }
        }
      }));
    }
    var title_id = window.getSelection().anchorNode.parentElement.parentElement.getAttribute('id');
    var title_id2 = window.getSelection().extentNode.parentElement.parentElement.getAttribute('id');
    var selection = rangy.getSelection().toString();
    if(title_id == 'myloft_title' || title_id2 == 'myloft_title'){
      var highJson = {"type": "highlight" , "isTitle": true};
      var tempJson = JSON.stringify(highJson);`
      + bridgeMessage +
      `void(0);
    }
    else if(selection.trim().length == 0) {
      var highJson = {"type": "emptyHighlight"};
      var tempJson = JSON.stringify(highJson);`
      + bridgeMessage +
      `void(0);
    }
    else{
      var tempHighlights =  window.highlighter.highlights;
      var tempHighlightsClone =  window.highlighter.serialize();
      window.highlighter.highlightSelection("myloft_highlight", { 'containerElementId': "mftarticleblob" });
      var currentHighlights =  window.highlighter.highlights;
      var highlights = window.highlighter.serialize();
      var uniqueResult = currentHighlights.filter(function(obj) {
        return !tempHighlights.some(function(obj2) {
            return obj.id == obj2.id;
        });
        });
      var start = uniqueResult[0].characterRange.start;
      var end = uniqueResult[0].characterRange.end;
      var selectedText = document.getElementById("mftarticleblob").textContent.substring(start,end);
      if(tempHighlights.length >= currentHighlights.length){
        var highJson = {"type": "highlight" ,"data" : highlights, "text": selectedText.toString(), "isOverlap":true, "removeData":tempHighlightsClone};
      }
      else{
        var highJson = {"type": "highlight" ,"data" : highlights, "text": selectedText.toString()};
      }
      var tempJson = JSON.stringify(highJson);`
      + bridgeMessage +
      `void(0);
  }`;
    if (this.webview) {
      this.injectJavascriptInWebview(fp);
    }
  }

  injectJavascriptInWebview(fp) {
    if (Platform.OS == "ios") {
      this.webview.evaluateJavaScript(fp);
    } else {
      this.webview.injectJavaScript(fp)
    }
  }

  removeSelection() {
    var fp = `
    if (window.getSelection) {
      if (window.getSelection().empty) {
        window.getSelection().empty();
      } else if (window.getSelection().removeAllRanges) {
        window.getSelection().removeAllRanges();
      }
    } else if (document.selection) {
      document.selection.empty();
    }
    void(0);
    `;
    if (this.webview) {
      this.injectJavascriptInWebview(fp);
    }
  }

  // to receive data from injected javascript
  onMyLOFTMessage(event) {
    // console.log("on myloft message", event.nativeEvent);
    if (event && event.nativeEvent && event.nativeEvent.contextMenu) {
      this.highlightText();
    }
    else if (event && event.nativeEvent && event.nativeEvent.data) {
      try {
        var highJson = JSON.parse(event.nativeEvent.data);
        if ('object' == typeof highJson && highJson.external_url_open) {
          // some link has been clicked in article view content so open it in in-app-browser
          const { navigate } = this.props.navigation;
          if (connection.isConnectedFun()) {
            navigate('BrowserView', { "url": highJson.external_url_open, browserViewDidClosedCallback: this.browserViewDidClosedCallback, "refScreen": screenNames.ArticleView });
          }
          else {
            let props = {
              type1: toastProvider.TOAST_ERROR,
              title1: translate("PLEASE_CONNECT")
            }
            toastProvider.show(props);
          }
        }
        if (highJson.type == "delete") {
          // user has clicked on any highlighted text element
          this.deleteHighlight();
        }
        else if (highJson.type == "tts") {
          // initialize and start TTS for listening to article
          tempArticleText = highJson.data;
          Tts.getInitStatus().then(() => {
            sliderVal = 0.75;
            this.textToSpeech(false);
          }, (err) => {
            if (err.code === 'no_engine') {
              Tts.requestInstallEngine();
            } else {
              let props = {
                type1: toastProvider.TOAST_INFO,
                title1: translate("TTS_NOT_STARTING")
              }
              toastProvider.show(props);
            }
          });
          this.logListenTTSEvent();
        }
        else if (highJson.type == "isHighlight") {
          // when user selects any texts or make changes to selection
          if (highJson["data"] > 0) {
            // this.setState({ isHighlight: true });
            this.setState({ isHighLightMode: true })
          }
          else {
            // this.setState({ isHighlight: false });
            this.setState({ isHighLightMode: false })
          }
        }
        else if (highJson.type == "emptyHighlight") {
          // when user has selected blank space in html(basically whatever doesn't contain any texts)
          let props = {
            type1: toastProvider.TOAST_INFO,
            title1: translate("NO_EMPTY_TEXT_HIGHLIGHT")
          }
          toastProvider.show(props);
          this.removeSelection();
        }
        else if (highJson.type == "highlight") {
          // when user has clicked on highlight button after selecting texts
          if (highJson.isTitle) {
            let props = {
              type1: toastProvider.TOAST_INFO,
              title1: translate("NO_TITLE_HIGHLIGHT")
            }
            toastProvider.show(props);
            this.removeSelection();
          }
          else if (!highJson.isOverlap) {
            this.addArticleHighlight(highJson);
            this.removeSelection();
          }
          else {
            this.addArticleHighlight(highJson);
            this.removeSelection();
            this.deleteArticleHighlight(highJson);
          }
        }
        else if (highJson.type == "deleteHighlight") {
          // call received after removing highlights via rangy from injected javascript, now delete it from our data also
          this.deleteArticleHighlight(highJson);
        }
        else if (highJson.type == "scrollEvent") {
          this.performAnimation(highJson.data);
        }
      } catch (e) {

      }
    }
  }

  logListenTTSEvent() {
    let listenTTSJson = {
      "type": "HTML"
    };
    analyticsProvider.logAnalyticsJson("ListenTTS", listenTTSJson);
  }

  performAnimation(flag) {
    var newValue = flag ? -animValue : 0;

    Animated.timing(
      this.animatedValue,
      {
        toValue: newValue,
        duration: 300,
        useNativeDriver: false
      },
    ).start();
  }

  addArticleHighlight(highJson) {
    var rangyObject = highJson.data;
    var text = highJson.text ? highJson.text.trim() : "";

    //find the maximum number by doing split on rangyObject and use that recent object
    var rangyArray = rangyObject.split("|");
    var justId = [];
    for (var i = 0; i < rangyArray.length; i++) {
      var singleRangy = rangyArray[i].split("$");
      if (i != 0) {
        justId.push(parseInt(singleRangy[2]));
      }
    }

    var largest = 0, largestIndex;

    for (i = 0; i <= largest; i++) {
      if (justId[i] > largest) {
        largest = justId[i];
        largestIndex = i;
      }
    }

    var tempArray = rangyArray[largestIndex + 1].split("$");

    var start = parseInt(tempArray[0]);
    var end = parseInt(tempArray[1]);
    var rangyId = parseInt(tempArray[2]);

    var updatedDate = new Date();
    var formatedDate = this.pad(updatedDate.getDate(), 2, '0') + '-' + this.pad(updatedDate.getMonth() + 1, 2, '0') + '-' + updatedDate.getFullYear();

    var currentTimestamp = new Date();
    var itemTimestamp = new Date();
    var timeAgo = humanize(currentTimestamp, itemTimestamp);

    var highId = apiProvider.generateUUID();
    articleItem.highlightData.unshift({
      "id": highId,
      "start": start,
      "end": end,
      "root": "mftarticleblob",
      "class": "myloft_highlight",
      "rangyId": rangyId,
      "highlightText": text,
      "createdAt": new Date().getTime(),
      "updatedAt": new Date().getTime(),
      "updatedDate": formatedDate,
      "timeAgo": timeAgo.time + translate(staticConfig[timeAgo.timeUnit])
    });

    var jsonData = [];
    jsonData.push({
      "start": start,
      "end": end,
      "root": "mftarticleblob",
      "text": text,
      "class": "myloft_highlight",
      "rangyid": rangyId
    });
    var randomId = [];
    randomId.push(highId);


    var tempList = {};
    tempList["articleId"] = articleItem.id;
    tempList["highlightData"] = jsonData;
    tempList["articleType"] = articleItem?.type;
    tempList["source"] = "Article Data";
    tempList["randomId"] = randomId;
    colProvider.addArticleHighlight(tempList).subscribe((data) => {
      var highlightData = articleItem.highlightData;
      var newHighlights = data;
      var updatedId
      for (var m = 0; m < newHighlights.length; m++) {
        if (rangyId == newHighlights[m].rangyid) {
          updatedId = newHighlights[m].id;
          break;
        }
      }

      for (var n = 0; n < highlightData.length; n++) {
        if (rangyId == highlightData[n].rangyId) {
          highlightData[n].id = updatedId;
          break;
        }
      }
    });
    this.logArticleHighlightEvent();
  }

  logArticleHighlightEvent() {
    let articleHighlightJson = {
      "type": "HTML"
    };
    analyticsProvider.logAnalyticsJson("ArticleHighlight", articleHighlightJson)
  }

  // callback from highlighted text on delete function for removing the highlights when navigating back to article view
  callbackRemoveHighlight(item) {
    var fp = `
    var hid =[];
    var allHighlights = window.highlighter.highlights;
    for(var i= allHighlights.length - 1; i >= 0 ; i--){
      if([${item}].includes(allHighlights[i].id)){
        hid.push(allHighlights[i]); 
      }
    }
    window.highlighter.removeHighlights(hid);
      void(0);
    `
    if (this.webview) {
      this.injectJavascriptInWebview(fp);
    }
  }


  deleteArticleHighlight(highJson) {
    // remove data is present when highlight is merged due to overlap or concatination of text
    if (highJson.removeData) {
      var removeId = [];
      var currentHighLightId = [];
      var currentRangyObject = highJson.data;
      var currentRangyArray = currentRangyObject.split("|");
      for (var i = 0; i < currentRangyArray.length; i++) {
        var currentSingleRangy = currentRangyArray[i].split("$");
        if (i != 0) {
          currentHighLightId.push(parseInt(currentSingleRangy[2])); // contains current hightlight ids
        }
      }
      var rangyObject = highJson.removeData;
      var rangyArray = rangyObject.split("|");
      for (var i = 0; i < rangyArray.length; i++) {
        var singleRangy = rangyArray[i].split("$");
        if (i != 0) {
          removeId.push(parseInt(singleRangy[2])); // contains all previous highlight ids
        }
      }
      removeId = removeId.filter(val => !currentHighLightId.includes(val)); // filter the highlight ids which need to be removed due to overlap or concatination of other text with them
      highJson.highlightId = removeId;
    } else {
      highJson.highlightId = [highJson.highlightId]; // this is done because `includes` is used in code below
    }
    var tempList = {};
    var hid = [];
    for (var i = articleItem.highlightData.length - 1; i >= 0; i--) {
      if (highJson.highlightId.includes(articleItem.highlightData[i].rangyId)) {
        hid.push(articleItem.highlightData[i].id);
        tempList["articleId"] = articleItem.id;
        tempList["articleType"] = articleItem.type;
        tempList["source"] = "Article Data";
        tempList["highlightId"] = hid;
        articleItem.highlightData.splice(i, 1);
      }
    }
    colProvider.deleteArticleHighlight(tempList).subscribe(() => {
    });
  }

  // to manage play pause when running TTS in background
  addMusicControl() {
    Platform.OS == 'ios' && MusicControl.handleAudioInterruptions(true)
    MusicControl.enableControl(Command.play, true)
    MusicControl.enableControl(Command.pause, true)
    MusicControl.enableControl(Command.nextTrack, true)
    MusicControl.enableControl(Command.stop, true)
    MusicControl.enableControl(Command.previousTrack, true)
    MusicControl.enableControl(Command.closeNotification, true, { when: 'paused' })
    MusicControl.enableBackgroundMode(true);

    MusicControl.on(Command.play, () => {
      this.playAgain();
    })

    MusicControl.on(Command.pause, () => {
      this.pause();
    })

    MusicControl.on(Command.stop, () => {
      this.closeTTSAlert();
    })

    MusicControl.on(Command.nextTrack, () => {
      this.forwardPlay();
    })

    MusicControl.on(Command.previousTrack, () => {
      this.rewindPlay();
    })

    MusicControl.on(Command.closeNotification, () => {
      this.closeTTSAlert();
    })

    let artImage = typeof (articleItem.image) == "string" ? articleItem.image : "";
    MusicControl.setNowPlaying({
      title: articleItem.title,
      artwork: artImage,
      artist: articleItem.hostname,
      notificationIcon: 'myloft' // Android Only (String), Android Drawable resource name for a custom notification icon
    });

    setTimeout(() => {
      MusicControl.updatePlayback({
        state: MusicControl.STATE_PLAYING,
        elapsedTime: 100
      });
    }, 500);
  }

  focusChangeListener = (event) => {
    if (event.lossType == "AUDIOFOCUS_LOSS" || event.lossType == "AUDIOFOCUS_LOSS_TRANSIENT") {
      this.pause();
    }
  }

  async textToSpeech(toStop) {
    if (stopTTS && toStop) {
    }
    else {
      if (stopTTS) {
        this.addMusicControl();
        this.tempCounter = 0;
        articleText = tempArticleText;

        // break full article text into array of sentences
        articleArray = articleText.replace(/([.])\s*(?=[A-Z"a-z])|([?!\n])\s*/g, "$1$2|").split("|");
        finalCounter = articleArray.length;

        if (!isTTSListener) {
          ttsListenerObject = (event) => {
            isTTSListener = true;
            if (playFinished) {
              this.closeTTSAlert();
            }
            else {
              if (this.state.pauseFlag) {
                if (!this.flagForwardBackward) {
                  this.tempCounter++;
                  this.textToSpeech(true);
                }
                this.flagForwardBackward = false;
              }
            }
          }

          this.ttsFinish = Tts.addEventListener('tts-finish', ttsListenerObject);
          if (Platform.OS == "android") {
            this.ttsFocusChange = Tts.addEventListener('focus-change', this.focusChangeListener);
          }
        }
      }

      stopTTS = false;
      this.setState({ pauseFlag: true });

      // get text for single single sentences and play it
      var articletext2 = articleArray[this.tempCounter];
      if (articletext2 && articletext2.trim()) {
        if (articleArray.length - 1 < this.tempCounter) {
          playFinished = true;
        }

        var speechRate;
        if (Platform.OS == "ios") {
          speechRate = 0.5;
          if (sliderVal == 0.25) {
            speechRate = 0.34;
            this.setState({ speedText: 0.25 })
          }
          if (sliderVal == 0.5) {
            speechRate = 0.39;
            this.setState({ speedText: 0.5 })
          }
          else if (sliderVal == 0.75) {
            speechRate = 0.46;
            this.setState({ speedText: 0.75 })
          }
          else if (sliderVal == 1.0) {
            speechRate = 0.5;
            this.setState({ speedText: 1.0 })
          }
          else if (sliderVal == 1.25) {
            speechRate = 0.56;
            this.setState({ speedText: 1.25 })
          }
          else if (sliderVal == 1.5) {
            speechRate = 0.6;
            this.setState({ speedText: 1.5 })
          }
        }
        else {
          speechRate = 0.5;
          if (sliderVal == 0.25) {
            speechRate = 0.2;
            this.setState({ speedText: 0.25 })
          }
          if (sliderVal == 0.5) {
            speechRate = 0.3;
            this.setState({ speedText: 0.5 })
          }
          else if (sliderVal == 0.75) {
            speechRate = 0.4;
            this.setState({ speedText: 0.75 })
          }
          else if (sliderVal == 1.0) {
            speechRate = 0.5;
            this.setState({ speedText: 1.0 })
          }
          else if (sliderVal == 1.25) {
            speechRate = 0.6;
            this.setState({ speedText: 1.25 })
          }
          else if (sliderVal == 1.5) {
            speechRate = 0.7;
            this.setState({ speedText: 1.5 })
          }
        }

        await Tts.setDefaultRate(speechRate);
        if (Platform.OS == "android") {
          Tts.setAudioFocusRequestBehavior(true);
        }
        Tts.speak(articletext2);
      }
      else {
        this.tempCounter++;
        if (articleArray.length - 1 <= this.tempCounter) {
          this.closeTTSAlert();
        } else {
          this.textToSpeech(true);
        }
      }
    }
  }

  // to stop and close tts player
  async closeTTSAlert() {
    this.setState({ speechRate: false, isttsOpen: false });
    if (this.state.tts._value) {
      Animated.timing(this.state.tts, {
        toValue: iosCloseValue,
        duration: 300,
        useNativeDriver: false
      }).start();
    }
    this.tempCounter = 0;
    clearTimeout(closettsTimeOut);
    stopTTS = true;
    playFinished = false;
    isTTSListener = false;
    await Tts.stop();
    try {
      if (ttsListenerObject) (
        this.ttsFinish.remove()
      )
    } catch (error) {
      // console.log('error:====>',error);
    }
    MusicControl.stopControl()
  }

  // to rewind play, this will play previous sentence
  rewindPlay = async () => {
    clearTimeout(closettsTimeOut);
    this.setState({ pauseFlag: true });
    if (this.tempCounter > 0)
      this.tempCounter--;

    let deviceversion = DeviceInfo.getSystemVersion().toString().split(".")[0];
    if (deviceversion >= 15 && Platform.OS == 'ios')
      this.flagForwardBackward = true;

    await Tts.stop();
    this.textToSpeech(false);
    MusicControl.updatePlayback({
      state: MusicControl.STATE_PLAYING,
      elapsedTime: 100
    });
  }

  // to forward play, this will play next sentence
  forwardPlay = async () => {
    if (articleArray.length - 1 == this.tempCounter) {
      playFinished = true;
      this.closeTTSAlert();
    } else {
      clearTimeout(closettsTimeOut);
      this.setState({ pauseFlag: true });
      if (this.tempCounter <= finalCounter - 1) {
        this.tempCounter++;
      }
      let deviceversion = DeviceInfo.getSystemVersion().toString().split(".")[0];
      if (deviceversion >= 15 && Platform.OS == 'ios') {
        this.flagForwardBackward = true;
      }

      await Tts.stop();
      this.textToSpeech(false);
      MusicControl.updatePlayback({
        state: MusicControl.STATE_PLAYING,
        elapsedTime: 100
      });
    }
  }

  // to pause the play
  pause = async () => {
    // console.log("pause");
    this.setState({ speechRate: false });
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    closettsTimeOut = setTimeout(() => {
      this.closeTTSAlert();
    }, 6000);
    this.setState({ pauseFlag: false });
    await Tts.stop();
    MusicControl.updatePlayback({
      state: MusicControl.STATE_PAUSED,
      elapsedTime: 100
    });
  }

  // to play again after pausing, this will play from starting of sentence
  playAgain = () => {
    // console.log("play again");
    clearTimeout(closettsTimeOut);
    this.setState({ pauseFlag: true });
    this.textToSpeech(false);
    MusicControl.updatePlayback({
      state: MusicControl.STATE_PLAYING,
      elapsedTime: 100
    });
  }

  deleteArticle() {
    if (Platform.OS == "ios") {
      this.setState({ opened: false });
    }
    else {
      this.setState({ deleteArticleModal: true, opened: false });
    }
    closeFlag = "deleteArticle";
  }

  openReportArticleDataModal() {
    if (Platform.OS == "ios") {
      this.setState({ opened: false });
    }
    else {
      this.setState({ reportArticleDataModal: true, opened: false });
    }
    closeFlag = "reportData";
  }

  closeDeleteArticleModal() {
    this.setState({ deleteArticleModal: false });
  }

  closeReportArticleDataModal() {
    this.setState({ reportArticleDataModal: false });
  }

  onDeleteArticle() {
    this.setState({ deleteArticleModal: false });
    this.props.route.params.callbackDeleteArticle();
    this.exit();
    this.props.navigation.dispatch(CommonActions.goBack())
  }

  deleteHighlight() {
    this.setState({ deleteHighlightModal: true });
  }

  closeDeleteHighlightModal() {
    this.setState({ deleteHighlightModal: false });
  }

  onDeleteHighlight() {
    var fp = `
    window.highlighter.removeHighlights([window.tempHighlight]);
    var highJson = {"type": "deleteHighlight", "highlightId":window.tempHighlight.id};
    var tempJson = JSON.stringify(highJson);`
      + bridgeMessage +
      `void(0);
    `
    if (this.webview) {
      this.injectJavascriptInWebview(fp);
    }

    this.closeDeleteHighlightModal();
  }

  openTTS() {
    var fp = `
    var articleText = document.documentElement.innerText || document.documentElement.textContent;
    var highJson = {"type": "tts" ,"data" : articleText};
    var tempJson = JSON.stringify(highJson);`
      + bridgeMessage +
      `void(0);
    `
    if (this.webview) {
      this.injectJavascriptInWebview(fp);
    }
    this.setState({ opened: false, isttsOpen: true });

    Animated.timing(this.state.tts, {
      toValue: moderateScale(iosOpenValue, 0.3),
      duration: 300,
      useNativeDriver: false
    }).start();
    closeFlag = "openTTS";
    let postHogJson = { "id": articleItem?.id, "articleType": articleItem?.type }
    analyticsProvider.logPosthogAnalyticsJson(posthogEvents.ArticleTTSAction, postHogJson);
  }

  openSpeechRate() {
    this.setState({ speechRate: !this.state.speechRate })
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
  }

  reportArticleData() {
    this.setState({ reportArticleDataModal: false });
    setTimeout(() => {
      let props = {
        type1: toastProvider.TOAST_INFO,
        title1: translate("ARTICLE_DATA_REPORTED")
      }
      toastProvider.show(props);
    }, 400);
    this.logArticleDataReportEvent();
  }

  pauseOrPlay = async () => {
    if (this.state.pauseFlag) {
      this.pause();
    }
    else {
      this.playAgain();
    }
  }

  async getSpeechRate(val) {
    // console.log("getSpeechRate", val)
    sliderVal = val;
    await Tts.stop();
    if (this.state.pauseFlag)
      this.textToSpeech(false);
  }

  shareArticle() {
    this.setState({ isHighLightMode: false })
    if (connection.isConnectedFun()) {
      this.setState({ sharedOpened: true });
    } else {
      let props = {
        type1: toastProvider.TOAST_ERROR,
        title1: translate("PLEASE_CONNECT")
      }
      toastProvider.show(props);
    }
  }


  logShareEvent(url, medium) {
    let shareJson = {
      "medium": medium,
      "url": url
    };
    analyticsProvider.logAnalyticsJson("Share", shareJson);
  }

  shareNativeArticle = () => {
    if (connection.isConnectedFun()) {
      closeFlag = "shareVia"
      this.hideArticleMenu();
    }
    else {
      let props = {
        type1: toastProvider.TOAST_ERROR,
        title1: translate("PLEASE_CONNECT")
      }
      toastProvider.show(props);
    }

  }

  openBrowser() {
    if (connection.isConnectedFun()) {
      this.setState({ opened: false });
    }
    else {
      let props = {
        type1: toastProvider.TOAST_ERROR,
        title1: translate("PLEASE_CONNECT")
      }
      toastProvider.show(props);
    }
    /* here we set closeFlag value instead of directly navigating to browserview because we need to wait 
       for modal to close due to limitation in ios (two modal can't be opened at same time)
    */
    closeFlag = "browserView";
  }

  browserViewDidClosedCallback() {
    if (Platform.OS == "ios" && this.webview) {
      this.setState({ enableHighlightFlag: true });
      this.webview.setEnableHighlight(true);

    }
  }

  browser() {
    const { navigate } = this.props.navigation;
    if (connection.isConnectedFun()) {
      navigate('BrowserView', { "url": articleItem.url, browserViewDidClosedCallback: this.browserViewDidClosedCallback, "refScreen": screenNames.ArticleView });
    }
    else {
      let props = {
        type1: toastProvider.TOAST_ERROR,
        title1: translate("PLEASE_CONNECT")
      }
      toastProvider.show(props);
    }
  }

  // callbackAddTag(tagList) {
  //   this.props.route.params.callbackAddTag(tagList);
  // }

  addTags() {
    this.setState({ opened: false });
    closeFlag = "addTags"
  }

  highlights() {
    this.setState({ isHighLightMode: false })
    this.setState({ opened: false });
    // this.props.navigation.navigate('CustomSlider');
    this.props.navigation.navigate('Highlights', { "highlightData": articleItem.highlightData, "articleId": articleItem.id, "articleType": articleItem.type, "callbackRemoveHighlight": this.callbackRemoveHighlight });
  }

  // here we get callback that modal is closed, now we can perform action according to value of closeFlag 
  hideArticleMenu() {
    // console.log(closeFlag)
    const { navigate } = this.props.navigation;
    if (closeFlag == "deleteArticle") {
      this.setState({ deleteArticleModal: true });
    }
    else if (closeFlag == "openTTS") {

    }
    else if (closeFlag == "addTags") {
      const { navigate } = this.props.navigation;
      navigate('AddTagMoveToSaveArticle', { displayType: 'AddTags', article: articleItem, "callbackAddTag": this.callbackAddTag, "isModal": true, "refScreen": screenNames.ArticleView });
    }
    else if (closeFlag == "moveToCollection") {
      const { navigate } = this.props.navigation;
      navigate('AddTagMoveToSaveArticle', { displayType: 'moveToCollection', "isModal": true, collectionList: [], article: articleItem, "callbackCollection": this.callbackCollection, "isHome": true, "refScreen": screenNames.ArticleView, "showDefaultCol": true });
    }
    else if (closeFlag == "highlightedText") {
      // navigate('Highlights', { "highlightData": articleItem.highlightData, "articleId": articleItem.id, "callbackRemoveHighlight": this.callbackRemoveHighlight });
    }
    else if (closeFlag == "reportData") {
      this.setState({ reportArticleDataModal: true });
    }
    if (closeFlag == "shareVia") {
      setTimeout(() => {
        colProvider.ShareAction(false, articleItem.title, articleItem.url);
      }, 400)
      this.logShareEvent(articleItem.url, "Other");
    }
    else if (closeFlag == "browserView") {
      if (connection.isConnectedFun()) {
        navigate('BrowserView', { "url": articleItem.url, browserViewDidClosedCallback: this.browserViewDidClosedCallback, "refScreen": screenNames.ArticleView });
      }
      else {
        let props = {
          type1: toastProvider.TOAST_ERROR,
          title1: translate("PLEASE_CONNECT")
        }
        toastProvider.show(props);
      }
    }
    closeFlag = "";
  }

  buttonCallback() {
    this.setState({ articleDataLoading: true, errorLoading: false, noInternet: false });
    if (articleItem.isReadable && !articleItem.isDataFailed) {
      this.loadArticleData();
    } else {
      this.setState({
        articleDataLoading: false
      });
    }
  }

  reDownloadData() {
    this.setState({ articleDataLoading: true, errorLoading: false, noInternet: false });
    this.loadArticleData();
  }

  favoriteArticle(item) {
    if (item.isFavorite) {
      item.isFavorite = false;
    }
    else {
      item.isFavorite = true;
    }
    colProvider.favoriteArticle(item).subscribe((data) => {

    });
    this.setState({ opened: !this.state.opened });
  }

  closeGuide = () => {
    this.setState({ showGuide: false })
    // Orientation.unlockAllOrientations();
    setProvider.closeGuide("isArticleViewGuideShown");
  }

  callbackCollection = (colItem) => {
    if (colItem) {
      articleItem.collectionName = colItem.title;
      articleItem.collectionId = colItem.id;
      articleItem.collectionType = colItem.type;
    }
    this.setState({ refresh: !this.state.refresh });
  }

  callbackAddTag = (tagList) => {
    tagList.sort(colProvider.SortByNameArray);
    if (articleItem) {
      articleItem.tagList = tagList;
      this.setState({ refresh: !this.state.refresh });
    }
  }

  moveToCollection() {
    this.setState({ opened: false })
    closeFlag = "moveToCollection";

  }

  sendTo() {
    const { navigate } = this.props.navigation;
    if (connection.isConnectedFun()) {
      navigate('ShareArticle', { "article": articleItem, isCardView: varProvider.isCardView, "isModal": true, "refScreen": screenNames.ArticleView, "shareNativeArticle": this.shareNativeArticle });
    } else {
      let props = {
        type1: toastProvider.TOAST_ERROR,
        title1: translate("PLEASE_CONNECT")
      }
      toastProvider.show(props);
    }
  }

  openCloseCitation = (val) => {
    this.setState({ openCloseCitation: val })
  }

  render() {
    var animBgColor = colorRange.interpolate({
      inputRange: [0, 1],
      outputRange: [lastColor, newColor]
    });

    return (
      <>
        <StatusBar barStyle={this.state.statusColor} />
        <GuideView slides={guideImageJson.ArticleView} screen={"ArticleView"} showGuide={this.state.showGuide} closeGuide={this.closeGuide} />
        <SafeAreaView
          style={[styles.mainContainer, { backgroundColor: newColor }]}>
          <Animated.View style={[styles.headerContainer, {
            backgroundColor: animBgColor,
            shadowOffset: {
              width: 0, height: deltaY.interpolate({
                inputRange: [0, 1],
                outputRange: [5, 0]
              })
            },
          }, { transform: [{ translateY: this.animatedValue }] }]}>
            <LinearGradient
              style={{ flex: 1 }}
              useAngle={true}
              angle={180}
              colors={[this.state.bgColor == EStyleSheet.value("$lightStyleBg") ?
                EStyleSheet.value("$mint") : this.state.statusBg,
              this.state.bgColor == EStyleSheet.value("$lightStyleBg") ?
                EStyleSheet.value("$mint") : this.state.statusBg]}
            >
              <View
                style={styles.header}
              >
                <View style={styles.leftButtonContainer}>
                  <TouchableOpacity activeOpacity={0.5} style={styles.leftButton} onPress={() => {
                    this.closeTTSAlert()
                    self.exit();
                    this.props.navigation.dispatch(CommonActions.goBack())
                  }}>
                    <CustomIcons style={[styles.backButtonIcon, { color: this.state.iconColor }]} name={isModal ? "icon-cross-line" : "icon-left-line"} />
                  </TouchableOpacity>
                </View>
                {articleItem.doi &&
                  <TouchableOpacity activeOpacity={0.5} style={styles.rightButton} onPress={() => this.openCloseCitation(true)}>
                    <CustomIcons style={[styles.buttonIcon, this.state.isConnected ? { color: this.state.iconColor } : { color: this.state.iconColor, opacity: 0.5 }]} name={"icon-cite-line"} />
                  </TouchableOpacity>
                }
                <TouchableOpacity activeOpacity={0.5} style={styles.rightButton} onPress={() => this.sendTo()}>
                  <CustomIcons style={[styles.buttonIcon, this.state.isConnected ? { color: this.state.iconColor } : { color: this.state.iconColor, opacity: 0.5 }]} name={Platform.OS == "ios" ? "icon-share-line" : "icon-share-line"} />
                </TouchableOpacity>
                <TouchableOpacity activeOpacity={0.5} disabled={!articleItem.isReadable} style={[styles.rightButton, styles.lastRightButton]} onPress={() => this.highlights()}>
                  <CustomIcons style={[styles.buttonIcon, !articleItem.isReadable && { color: EStyleSheet.value("$stroke2") }, { color: this.state.iconColor }]} name="icon-highlight" />
                </TouchableOpacity>
                <TouchableOpacity activeOpacity={0.5} disabled={!articleItem.isReadable} style={[styles.rightButton, styles.lastRightButton]} onPress={() => {
                  this.setState({ isHighLightMode: false })
                  this.setState({
                    isThemeOpened: !this.state.isThemeOpened
                  })
                }}>
                  <CustomIcons style={[styles.buttonIcon, !articleItem.isReadable && { color: EStyleSheet.value("$stroke2") }, { color: this.state.iconColor }]} name="icon-theme-article" />
                </TouchableOpacity>
                <TouchableOpacity activeOpacity={0.5} disabled={!articleItem.isReadable} style={[styles.rightButton, styles.lastRightButton]} onPress={() => this.openPopover()}>
                  <CustomIcons size={moderateScale(18, .3)} style={[!articleItem.isReadable && { color: EStyleSheet.value("$stroke2") }, { color: this.state.iconColor }]} name="icon-more-option-line" />
                </TouchableOpacity>
              </View>
            </LinearGradient>
          </Animated.View>
          <View style={[{ flex: 1, backgroundColor: "transparent" }, (this.state.errorLoading || this.state.noInternet || !articleItem.isReadable || articleItem.isDataFailed) && { justifyContent: 'center' }]}>

            {this.state.articleDataLoading &&
              <View style={{ flex: 1, alignItems: "center", marginTop: animValue + 16 }}>
                <Spinner size={22} type="Circle" color="#333" />
              </View>
            }

            {this.state.errorLoading &&
              <View>
                <EmptyScreen
                  imagePath={imageJson.something_wrong_here}
                  Title={translate("TECHNICAL_EMPTY")}
                  Text={translate("TECHNICAL_EMPTY_DATA1")}
                  isButton={true}
                  buttonText={translate("SU_EMPTY")}
                  buttonCallback={this.buttonCallback}
                />
              </View>
            }

            {!this.state.articleDataLoading && !this.state.errorLoading && !this.state.noInternet && articleItem.isDataFailed && articleItem.isReadable &&
              <View>
                <EmptyScreen
                  imagePath={imageJson.no_article_data}
                  Title={translate("ARTICLES_DATA_EMPTY")}
                  Text={translate("ARTICLES_DATA_EMPTY_DATA1")}
                  isButton={true}
                  buttonText={translate("ARTICLES_DATA_EMPTY_BUTTON")}
                  buttonCallback={this.reDownloadData}
                />
              </View>
            }

            {!this.state.articleDataLoading && !articleItem.isReadable &&
              <View style={styles.errorModalFrontView}>
                <Image style={styles.logo} source={imageJson.no_article_data} resizeMode="contain" />
                <Text style={styles.errorTitle}>{translate("ARTICLES_VIEW_EMPTY")}</Text>
                <View>
                  <Text style={styles.errorText}>{translate("ARTICLES_VIEW_EMPTY_DATA1")}</Text>
                  <TouchableOpacity activeOpacity={0.5} onPress={() => this.browser()}><Text style={styles.errorTextButton}>{translate("ARTICLES_VIEW_EMPTY_DATA2")}</Text></TouchableOpacity>
                  <Text style={styles.errorText}>{translate("ARTICLES_VIEW_EMPTY_DATA3")}</Text>
                  <TouchableOpacity activeOpacity={0.5} onPress={() => this.reportArticleData()}><Text style={styles.errorTextButton}>{translate("ARTICLES_VIEW_EMPTY_DATA4")}</Text></TouchableOpacity>
                </View>
              </View>
            }

            {this.state.noInternet &&
              <View>
                <EmptyScreen
                  imagePath={imageJson.no_internet}
                  Title={translate("INTERNET_EMPTY")}
                  Text={translate("INTERNET_EMPTY_DATA1")}
                  isButton={true}
                  buttonText={translate("SU_EMPTY")}
                  buttonCallback={this.buttonCallback}
                />
              </View>
            }

            {(!this.state.errorLoading && !this.state.noInternet && articleItem.isReadable && !articleItem.isDataFailed) &&
              <View style={[styles.webViewContainer, { marginBottom: this.state.isttsOpen ? moderateScale(76, 0.3) : 0 }]}>
                {Platform.OS == "ios" ?
                  <IOSWKWebView
                    ref={ref => (this.webview = ref)}
                    style={styles.webview}
                    source={{ html: this.state.articleHtml, setBundleAsBase: true }}
                    // enableHighlightMenu={this.state.enableHighlightFlag}
                    onLoad={(event) => { }}
                    onLoadingFinish={(event) => {
                      // console.log("on Loading Finished......");
                    }}
                    messagingEnabled={true}
                    onMessage={(event) => { }}
                    allowsPullToRefresh={false}
                    openNewWindowInWebView={true}
                    onMyLOFTMessage={(event) => { this.onMyLOFTMessage(event); }}
                  />
                  :
                  <CustomWebView
                    ref={ref => (this.webview = ref)}
                    style={styles.webview}
                    source={{ html: this.state.articleHtml, baseUrl: "file:///android_asset" }}
                    scalesPageToFit={false}
                    onLoad={(event) => {
                      // console.log("on load article" + new Date() + new Date().getMilliseconds());
                    }}
                    onLoadEnd={(event) => {
                      // console.log("on load end article" + new Date() + new Date().getMilliseconds());
                    }}
                    onChange={(event) => {
                      this.onMyLOFTMessage(event);
                    }}
                    enableContextMenu={true}
                  />
                }
              </View>
            }

            {this.state.deleteHighlightModal &&
              <CustomBottomModal
                title={translate("DELETE_HIGHLIGHT")}
                subTitle={translate("DELETE_HIGHLIGHT_DATA")}
                rightButtonCallback={this.onDeleteHighlight}
                closeCallback={this.closeDeleteHighlightModal}
              />
            }

            {this.state.deleteArticleModal &&
              <CustomBottomModal
                title={translate("DELETE_ARTICLE")}
                subTitle={translate("DELETE_ARTICLE_DATA")}
                rightButtonCallback={this.onDeleteArticle}
                closeCallback={this.closeDeleteArticleModal}
              />
            }

            {this.state.reportArticleDataModal &&
              <CustomBottomModal
                title={translate("REPORT_READ_ISSUE")}
                leftButtonText={translate("ALERT_CANCEL")}
                rightButtonText={translate("REPORT_READ")}
                closeCallback={this.closeReportArticleDataModal}
                leftButtonCallback={this.closeReportArticleDataModal}
                rightButtonCallback={this.reportArticleData}
                customIcon={"icon-report"}
              />
            }

            {
              this.state.openCloseCitation &&
              <CiteSavedArticle
                data={articleItem}
                closeCallback={() => this.openCloseCitation(false)} />
            }

            <Modal
              statusBarTranslucent
              backdropOpacity={0.5}
              useNativeDriver={true}
              hideModalContentWhileAnimating={true}
              supportedOrientations={['portrait', 'landscape']}
              isVisible={this.state.isThemeOpened}
              style={styles.popupMenuContainer}
              onBackButtonPress={() => { this.setState({ isThemeOpened: false }) }}
              onBackdropPress={() => { this.setState({ isThemeOpened: false }) }}>
              <View style={styles.popupMenu}>
                <View style={styles.bottomContainer}>
                  <View style={styles.headlinecontainer}>
                    <CustomIcon name='icon-theme-article' size={moderateScale(18)} color={EStyleSheet.value("$primary")} />
                    <Text style={[CommonFontStyles.subTitle1_bold, styles.themeText]}>{translate("THEME")}</Text>
                  </View>

                  <View style={styles.firstItemGrid}>
                    <CustomIcons name='icon-font-size' size={moderateScale(16)} color={EStyleSheet.value("$iconOther")} />
                    <Text
                      style={[CommonFontStyles.header3_regular, styles.titleInfo]}>{translate("FONT_SIZE_NEW")}</Text>
                    <TouchableOpacity
                      hitSlop={styles.hitSlop}
                      activeOpacity={0.5}
                      disabled={this.state.zoomPercentage == 0 ? true : false}
                      style={[styles.circleborder, { borderColor: this.state.zoomPercentage == 0 ? EStyleSheet.value("$skyBlue") : EStyleSheet.value("$primary") }]}
                      onPress={() => { this.changeFont(-1) }}>
                      <CustomIcons name='icon-minus-line' color={this.state.zoomPercentage == 0 ? EStyleSheet.value("$skyBlue") : EStyleSheet.value("$primary")} size={moderateScale(8)} />
                    </TouchableOpacity>
                    {
                      <Text
                        style={[CommonFontStyles.header2_semiBold, styles.zoomText]}>{this.state.zoomPercentage + "%"}</Text>
                    }
                    <TouchableOpacity
                      activeOpacity={0.5}
                      hitSlop={styles.hitSlop}
                      disabled={this.state.zoomPercentage == 100 ? true : false}
                      style={[styles.circleborder, { borderColor: this.state.zoomPercentage == 100 ? EStyleSheet.value("$skyBlue") : EStyleSheet.value("$primary") }]}
                      onPress={() => { this.changeFont(1) }}>
                      <CustomIcons name='icon-add-tag' color={this.state.zoomPercentage == 100 ? EStyleSheet.value("$skyBlue") : EStyleSheet.value("$primary")} size={moderateScale(8)} />
                    </TouchableOpacity>
                  </View>
                  <View style={styles.secondItemGrid}>
                    <CustomIcons name='icon-color-line' size={moderateScale(16)} color={EStyleSheet.value("$iconOther")} />
                    <Text
                      style={[CommonFontStyles.header3_regular, styles.titleInfo]}>{translate("BACKGROUND_COLOR")}</Text>
                    <TouchableOpacity activeOpacity={0.5} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }} style={[styles.colorItem, styles.colorWhite]} onPress={() => { this.lightStyle() }}>
                    </TouchableOpacity>
                    <TouchableOpacity activeOpacity={0.5} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }} style={[styles.colorItem, styles.colorBlack]} onPress={() => { this.darkStyle() }}>
                    </TouchableOpacity>
                    <TouchableOpacity activeOpacity={0.5} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }} style={[styles.colorItemSepia, styles.colorTan]} onPress={() => { this.sepiaStyle() }}>
                    </TouchableOpacity>
                  </View>
                </View>

              </View>
            </Modal>

            {
              this.state.isHighLightMode &&
              <View style={[styles.highlightView, this.state.isttsOpen && { bottom: moderateScale(56, 0.3) }]}>
                <TouchableOpacity style={{ alignSelf: "center", marginVertical: moderateScale(14) }} activeOpacity={0.5} onPress={() => { this.highlightText() }}>
                  <CustomIcons style={styles.buttonIcon} name="icon-highlight" />
                </TouchableOpacity>
                {/* {/* </View> */}

              </View>
            }

            <Modal
              statusBarTranslucent
              backdropOpacity={0.5}
              useNativeDriver={true}
              hideModalContentWhileAnimating={true}
              supportedOrientations={['portrait', 'landscape']}
              isVisible={this.state.opened}
              style={styles.popupMenuContainer}
              onModalHide={this.hideArticleMenu}
              onBackButtonPress={() => { this.setState({ opened: false }) }}
              onBackdropPress={() => { this.setState({ opened: false }) }}>
              <View style={styles.popupMenu}>
                <ScrollView bounces={false} style={[{ height: this.state.modalHeight }, styles.bottomContainer]}>
                  <View style={[styles.row, { paddingStart: moderateScale(6) }]} >
                    <CustomIcons name='icon-more-option-line' size={moderateScale(17)} color={EStyleSheet.value("$primary")} />
                    <Text style={[CommonFontStyles.subTitle1_bold, styles.optionText]}>{translate("OPTIONS")}</Text>
                  </View>
                  <BottomListItemLine text={translate("ARTICLE_TTS")} icon_name={'icon-tts'} onPress={() => { this.openTTS() }} />
                  <BottomListItemLine text={translate("OPEN_IN_BROWSER")} icon_name={'icon-globe-line'} onPress={() => { this.openBrowser() }} />
                  <BottomListItemLine text={translate("FAVOURITES_ARTICLE")} icon_name={articleItem.isFavorite ? "icon-heart-fill" : "icon-heart-line"} icon_color={articleItem.isFavorite && EStyleSheet.value("$like")} onPress={() => { this.favoriteArticle(articleItem) }} />
                  <BottomListItemLine text={translate("ADD_TAGS")} icon_name={'icon-tags'} onPress={() => { this.addTags() }} />
                  <BottomListItemLine text={translate("MOVE_TO_COLLECTION")} icon_name={'icon-move-folder_line'} onPress={() => { this.moveToCollection() }} />
                  <BottomListItemLine text={translate("ARTICLE_DATA_REPORT")} icon_name={'icon-report'} onPress={() => { this.openReportArticleDataModal() }} />
                  <BottomListItemLine lastItem={true} text={translate("DELETE")} icon_name={'icon-delete-line'} onPress={() => { this.deleteArticle() }} />
                </ScrollView>
              </View>
            </Modal>
            {this.state.speechRate && (
              <View style={styles.sliderSpeedContainer}>
                <Text style={[CommonFontStyles.subTitle1_bold, styles.sliderText]}>{this.state.speedText + " x"}</Text>
                <VerticalSlider
                  containerStyle={styles.sliderContainer}
                  onComplete={(e) => {
                    if (sliderVal != e) {
                      this.getSpeechRate(e);
                      this.setState({ indicatorValue: e })
                    }
                  }}
                  onChange={(e) => {
                    if (sliderVal != e) {
                      this.getSpeechRate(e);
                      this.setState({ indicatorValue: e })
                    }
                  }}
                  min={0.25}
                  max={1.5}
                  step={0.25}
                  value={sliderVal}
                />
              </View>
            )}

            <Animated.View style={[styles.ttsContainer, { bottom: this.state.tts }]}>

              <View style={styles.ttsSpeechRateIconContainer}>
                <TouchableOpacity hitSlop={styles.hitSlop} activeOpacity={0.8} onPress={this.openSpeechRate}>
                  {/* <CustomIcons style={styles.ttsSpeechRateIcon} name="icon_speech_rate" /> */}
                  <Text style={[CommonFontStyles.body1, styles.speedRateText]}>{this.state.speedText + " x"}</Text>
                </TouchableOpacity>
              </View>
              <View style={styles.ttsButtons}>
                <TouchableOpacity hitSlop={styles.hitSlop} activeOpacity={0.8} onPress={this.rewindPlay} style={styles.ttsSmallIconContainer}>
                  <CustomIcons style={styles.ttsSmallIconPrev} name="icon-backward" />
                </TouchableOpacity>

                <TouchableOpacity hitSlop={styles.hitSlop} activeOpacity={0.8} onPress={this.pauseOrPlay} style={styles.ttsBigIconContainer}>
                  <CustomIcons style={this.state.pauseFlag ? styles.ttsBigIcon : styles.ttsBigIconPlay} name={this.state.pauseFlag ? "icon-playing-circle" : "icon-play-circle"} size={moderateScale(24)} />
                </TouchableOpacity>

                <TouchableOpacity hitSlop={styles.hitSlop} activeOpacity={0.8} onPress={this.forwardPlay} style={styles.ttsSmallIconContainer}>
                  <CustomIcons style={styles.ttsSmallIconNext} name="icon-forward" />
                </TouchableOpacity>
              </View>
              <View style={styles.ttsCloseButton}>
                <TouchableOpacity hitSlop={styles.hitSlop} activeOpacity={0.8} onPress={() => {
                  this.closeTTSAlert()
                }}>
                  <CustomIcons style={styles.ttsCrossIcon} name="icon-cross-line" />
                </TouchableOpacity>
              </View>
            </Animated.View>
          </View>
          {varProvider.isAiChatbotEnabled &&
            <View>
              <AIChatBotComponent />
            </View>
          }
        </SafeAreaView >
      </>
    );
  }
}

