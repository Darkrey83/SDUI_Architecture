import React from 'react';
import { StatusBar, DeviceEventEmitter, Animated, ScrollView, Platform, Text, View, Dimensions, TouchableOpacity, LayoutAnimation, BackHandler } from 'react-native';
import { CommonActions } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import styles from '../styles/ArticleView';
import CustomIcons from '../components/CustomIcon';
import EStyleSheet from 'react-native-extended-stylesheet';
import Modal from 'react-native-modal';
import Tts from 'react-native-tts';
import { translate } from '../locales/i18n';
import * as colProvider from '../utils/ColProvider';
import * as connection from '../utils/Connection';
import * as apiProvider from '../utils/ApiProvider';
import * as varProvider from '../utils/VarProvider';
import * as toastProvider from '../utils/ToastProvider';
import * as analyticsProvider from '../utils/AnalyticsProvider';
import screenNames from '../config/screenNames';
import CustomWebView from '../components/CustomWebView';
import config from '../config/config';
import humanize from 'tiny-human-time';
import KeepAwake from 'react-native-keep-awake';
import Orientation from 'react-native-orientation-locker';
import ShareIntentModule from '../components/ShareIntentModule';
import { moderateScale } from '../utils/Scaling';
import MusicControl from 'react-native-music-control';
import Clipboard from '@react-native-clipboard/clipboard';
import staticConfig from '../config/staticConfig';
import LinearGradient from 'react-native-linear-gradient';
import { CommonFontStyles } from '../fonts';
import DeviceInfo from 'react-native-device-info';
import { getStatusBarHeight } from '../components/IPhoneXHelper';
import BottomListItemLine from '../components/BottomListItemLine';
import CustomBottomModal from '../components/CustomBottomModal';
import VerticalSlider from '../components/SliderCompoenent';
import LoadingView from '../utils/Loader';
import posthogEvents from '../config/posthogEvents';
import CiteSavedArticle from '../components/CiteSavedArticle';

var tempArticleText, articleText, articleArray, playFinished, finalCounter, sliderVal = 0.75, articleItem;
var closeFlag, isModal, isTTSListener, ttsListenerObject, refScreen;
var bridgeMessage = (Platform.OS == "ios") ? config.iosMessage : config.androidMessage;
var lastColor, newColor, ttsVisible;
var deltaY, tempCounter, stopTTS, sourceString, openPdf;
var openValue = 0.1;
var closeValue = 80;
var closettsTimeOut, modalObserver;

const topPadding = Platform.OS == "ios" ?
  DeviceInfo.hasDynamicIsland() ? moderateScale(60) + moderateScale(32) :
    getStatusBarHeight() + moderateScale(20) + moderateScale(50) :
  DeviceInfo.hasNotch() ? getStatusBarHeight() + moderateScale(24) : getStatusBarHeight() + moderateScale(30);



export default class PdfView extends React.Component {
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
      speechRate: false,
      noInternet: false,
      enableHighlightFlag: true,
      bgColor: EStyleSheet.value("$lightStyleBg"),
      iconColor: EStyleSheet.value("$lightStyleColor"),
      statusBg: EStyleSheet.value("$lightStyleStatusbar"),
      statusColor: "dark-content",
      isConnected: true,
      loadingTTS: true,
      tts: new Animated.Value(closeValue),
      isttsOpen: false,
      isConnected: connection.isConnectedFun(),
      isThemeOpened: false,
      zoomPercentage: 0,
      speedText: 0,
      isHighLightMode: false,
      indicatorValue: 1,
      isPercentageset: false,
      openCloseCitation: false
    };

    lastColor = EStyleSheet.value("$lightStyleBg");
    newColor = lastColor;
    deltaY = new Animated.Value(0)
    tempCounter = 0;
    stopTTS = true;
    isTTSListener = false;
    varProvider.isArticleOpen = true;
    varProvider.currentChildNav = this.props.navigation;
    tempArticleText = "";
    openPdf = true;
    const { params } = this.props.route;
    articleItem = params.article;
    refScreen = params.refScreen;
    isModal = params.isModal;
    // url to open pdf file using file path
    sourceString = "https://appassets.myloft.xyz/" + params.path.split("/").pop(-1) + "#pagemode=none";

    varProvider.currentArticleId = articleItem.id;

    this.animatedValue = new Animated.Value(0);
    this.hideArticleMenu = this.hideArticleMenu.bind(this);
    this.deleteHighlight = this.deleteHighlight.bind(this);
    this.closeDeleteHighlightModal = this.closeDeleteHighlightModal.bind(this);
    this.onDeleteHighlight = this.onDeleteHighlight.bind(this);
    this.callbackAddTag = this.callbackAddTag.bind(this);
    this.deleteArticle = this.deleteArticle.bind(this);
    this.closeDeleteArticleModal = this.closeDeleteArticleModal.bind(this);
    this.callbackRemoveHighlight = this.callbackRemoveHighlight.bind(this);
    this.menuItemSelected = this.menuItemSelected.bind(this);
    this.pauseOrPlay = this.pauseOrPlay.bind(this);
    this.rewindPlay = this.rewindPlay.bind(this);
    this.forwardPlay = this.forwardPlay.bind(this);
    this.getSpeechRate = this.getSpeechRate.bind(this);
    this.onDeleteArticle = this.onDeleteArticle.bind(this);
    this.highlightText = this.highlightText.bind(this);
    this.openLink = this.openLink.bind(this);
    this.copyLink = this.copyLink.bind(this);
    this.shareLink = this.shareLink.bind(this);
    this.getFullPDFText = this.getFullPDFText.bind(this);
    this.openSpeechRate = this.openSpeechRate.bind(this);
    this.initMaxHeight = this.initMaxHeight.bind(this);
  }


  static navigationOptions = ({ navigation, route }) => {
    return {
      tabBarVisible: false,
      drawerLockMode: 'locked-closed',
      headerShown: false
    }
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


  componentDidMount() {
    connection.orientationLockForMobile();
    // Orientation.addDeviceOrientationListener(this._onOrientationDidChange);
    BackHandler.addEventListener('hardwareBackPress', this.handleBackPress);
    varProvider.connectionObserver.subscribe(() => {
      this.setState({
        isConnected: connection.isConnectedFun()
      });
    });
    modalObserver = varProvider.modalClosedObserver.subscribe((data) => {
      if (varProvider.currentScreen === screenNames.PDFView) {
        if (this.state.deleteHighlightModal || this.state.deleteArticleModal || this.state.opened) {
          this.setState({ deleteHighlightModal: false, deleteArticleModal: false, opened: false });
        }
      }
      if (varProvider.modalClosedObserver) {
        let resJson = {
          "home": true,
          "other": false,
          "screen": screenNames.PDFView,
        }
        varProvider.modalClosedObserver.next(resJson);
      }
    })
    setTimeout(() => {
      this.loadHighlight();
    }, 3000)

    this.initMaxHeight();
    this.dimensionEventListner = Dimensions.addEventListener("change", this.initMaxHeight);
    this.subscription = DeviceEventEmitter.addListener('ContextMenu', this.menuItemSelected);
    KeepAwake.activate();
    varProvider.currentScreen = screenNames.PDFView;
    this.logScreenViewEvent(false);

  }

  componentWillUnmount() {
    // Orientation.removeDeviceOrientationListener(this._onOrientationDidChange);
    BackHandler.removeEventListener('hardwareBackPress', this.handleBackPress);
    this.dimensionEventListner?.remove();
    this.subscription.remove();
    this.removeSelection();
    modalObserver.unsubscribe();
    varProvider.isArticleOpen = false;
    KeepAwake.deactivate();
    this.logScreenViewEvent(true);
    varProvider.currentScreen = refScreen;
    this.closeTTSAlert();
  }

  viewSavedPdf = () => {
    var fp = `
      if(PDFViewerApplication) {
        PDFViewerApplication.open("${sourceString}").then(() => {
          var webJson = {"type": "PDFLoaded", "filePath": "${sourceString}"};
          var tempJson = JSON.stringify(webJson);`
      + bridgeMessage +
      `
        });
      }
      void(0);
      `;

    if (this.webview) {
      this.injectJavascriptInWebview(fp);
    }
  }
  handleBackPress = () => {
    this.closeTTSAlert()
    return false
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


  openLink(url) {
    if (connection.isConnectedFun()) {
      const { navigate } = this.props.navigation;
      navigate('BrowserView', { "url": url, "refScreen": screenNames.PDFView });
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
    if (connection.isConnectedFun()) {
      Clipboard.setString(url);
    } else {
      let props = {
        type1: toastProvider.TOAST_ERROR,
        title1: translate("PLEASE_CONNECT")
      }
      toastProvider.show(props);
    }
  }

  shareLink(url) {
    this.setState({ isHighLightMode: false })
    this.setState({ isHighlight: false })
    ShareIntentModule.openShareIntent("Share with", url, () => {
    });
  }

  logScreenViewEvent(isNavigatingBack) {

    let screenViewJson = {
      "name": isNavigatingBack ? refScreen : screenNames.PDFView,
      "previous": isNavigatingBack ? screenNames.PDFView : refScreen
    };
    analyticsProvider.logAnalyticsJson("ScreenView", screenViewJson);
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

  callbackAddTag(tagList) {
    this.props.route.params.callbackAddTag(tagList);
  }

  // to manage play pause when running TTS in background
  addMusicControl() {
    MusicControl.enableControl('play', true)
    MusicControl.enableControl('pause', true)
    MusicControl.enableControl('nextTrack', true)
    MusicControl.enableControl('previousTrack', true)
    MusicControl.enableControl('closeNotification', true, { when: 'paused' })
    MusicControl.enableBackgroundMode(true);

    MusicControl.on('play', () => {
      this.playAgain();
      MusicControl.updatePlayback({
        state: MusicControl.STATE_PLAYING
      });
    })

    MusicControl.on('pause', () => {
      this.pause();
      MusicControl.updatePlayback({
        state: MusicControl.STATE_PAUSED
      });
    })

    MusicControl.on('stop', () => {
      this.closeTTSAlert();
    })

    MusicControl.on('nextTrack', () => {
      this.forwardPlay();
    })

    MusicControl.on('previousTrack', () => {
      this.rewindPlay();
    })

    MusicControl.on('closeNotification', () => {
      this.closeTTSAlert();
    })

    MusicControl.setNowPlaying({
      title: articleItem.title,
      artist: articleItem.hostname,
      notificationIcon: 'myloft' // Android Only (String), Android Drawable resource name for a custom notification icon
    });

    setTimeout(() => {
      MusicControl.updatePlayback({
        state: MusicControl.STATE_PLAYING
      });
    }, 500)
  }

  focusChangeListener = (event) => {
    if (event.lossType == "AUDIOFOCUS_LOSS" || event.lossType == "AUDIOFOCUS_LOSS_TRANSIENT") {
      this.pause();
    }
  }

  textToSpeech(toStop) {
    // console.log(isTTSListener);
    if (stopTTS && toStop) {
    }
    else {
      if (stopTTS) {
        this.addMusicControl();
        tempCounter = 0;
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
                tempCounter++;
                this.textToSpeech(true);
              }
            }
          }

          Tts.addEventListener('tts-finish', ttsListenerObject);
          if (Platform.OS == "android") {
            Tts.addEventListener('focus-change', this.focusChangeListener);
          }
        }
      }

      stopTTS = false;
      this.setState({ pauseFlag: true });

      // get text for single single sentences and play it
      var articletext2 = articleArray[tempCounter];
      if (articletext2 && articletext2.trim()) {
        if (articleArray.length - 1 <= tempCounter) {
          playFinished = true;
        }

        var speechRate;
        // if (Platform.OS == "ios") {
        speechRate = 0.5;
        if (sliderVal == 0.25) {
          speechRate = 0.38;
          this.setState({ speedText: 0.25 })
        }
        if (sliderVal == 0.5) {
          speechRate = 0.4;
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
        // else {
        //   speechRate = 0.6;
        //   if (sliderVal == 0)
        //     speechRate = 0.4;
        //   else if (sliderVal == 1)
        //     speechRate = 0.5;
        //   else if (sliderVal == 2)
        //     speechRate = 0.6;
        //   else if (sliderVal == 3)
        //     speechRate = 0.7;
        //   else if (sliderVal == 4)
        //     speechRate = 0.8;
        // }

        Tts.setDefaultRate(speechRate);
        if (Platform.OS == "android") {
          Tts.setAudioFocusRequestBehavior(true);
        }
        Tts.speak(articletext2);
      }
      else {
        tempCounter++;
        if (articleArray.length - 1 <= tempCounter) {
          this.closeTTSAlert();
        } else {
          this.textToSpeech(true);
        }
      }
    }
  }

  // to stop and close tts player
  closeTTSAlert() {
    this.setState({ speechRate: false, isttsOpen: false });
    if (this.state.tts._value) {
      Animated.timing(this.state.tts, {
        toValue: closeValue,
        duration: 300,
        useNativeDriver: false
      }).start();
    }
    tempCounter = 0;
    stopTTS = true;
    playFinished = false;
    isTTSListener = false;
    Tts.stop();
    try {
      if (ttsListenerObject) (
        Tts.removeEventListener("tts-finish", ttsListenerObject)
      )
    } catch (error) {
      // console.log('error:====>',error);
    }
    MusicControl.stopControl()
  }

  // to rewind play, this will play previous sentence
  rewindPlay() {
    // console.log("previous");
    clearTimeout(closettsTimeOut);
    this.setState({ pauseFlag: true });
    if (tempCounter > 0)
      tempCounter--;
    Tts.stop();
    this.textToSpeech(false);
    MusicControl.updatePlayback({
      state: MusicControl.STATE_PLAYING
    });
  }

  // to forward play, this will play next sentence
  forwardPlay() {
    // console.log("next");
    clearTimeout(closettsTimeOut);
    this.setState({ pauseFlag: true });
    if (tempCounter < finalCounter - 1)
      tempCounter++;
    Tts.stop();
    this.textToSpeech(false);
    MusicControl.updatePlayback({
      state: MusicControl.STATE_PLAYING
    });
  }

  // to pause the play
  pause() {
    // console.log("pause");
    this.setState({ speechRate: false });
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    closettsTimeOut = setTimeout(() => {
      this.closeTTSAlert();
    }, 6000);
    this.setState({ pauseFlag: false });
    Tts.stop();
  }

  // to play again after pausing, this will play from starting of sentence
  playAgain() {
    // console.log("play again");
    clearTimeout(closettsTimeOut);
    this.setState({ pauseFlag: true });
    this.textToSpeech(false);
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

  closeDeleteArticleModal() {
    this.setState({ deleteArticleModal: false });
  }

  onDeleteArticle() {
    this.setState({ deleteArticleModal: false });
    this.props.route.params.callbackDeleteArticle();
    // this.props.navigation.goBack()
    this.props.navigation.dispatch(CommonActions.goBack())
  }

  deleteHighlight() {
    this.setState({ deleteHighlightModal: true });
  }

  closeDeleteHighlightModal() {
    this.setState({ deleteHighlightModal: false });
  }

  openPopover() {
    this.setState({ opened: true });
    this.getFullPDFText();
  }

  // fetching full pdf text because if we do not fetch full text only loaded page text is available for tts.
  getFullPDFText() {
    var fp = `
      async function pdfScript(){
      try {
          var pdfText=[];
          var fullPdfText="";
          let pdf = await PDFViewerApplication.pdfLoadingTask.promise;
          for(var i = 1 ; i <= pdf.numPages; i++){
              let page = await pdf.getPage(i);
              var pageText = "";
              let str = await page.getTextContent();
                  str.items.forEach(function (item){
                  pageText = pageText.concat(item.str);
                  });
                  pdfText[page.pageNumber - 1]={"pageText":pageText,"pageNum":page.pageNumber};
                  fullPdfText = fullPdfText.concat(pdfText[page.pageNumber - 1].pageText+"\n");
          }
          return fullPdfText;
      } catch (err) {
          return 0;
        }
      }
      pdfScript().then(function (text) {
          var highJson = {"type": "tts" ,"data" : text};
          var tempJson = JSON.stringify(highJson);`
      + bridgeMessage +
      `void(0);
      });
      `
    if (this.webview) {
      this.injectJavascriptInWebview(fp);
    }
  }

  highlights() {
    // this.setState({ opened: false });
    // const { navigate } = this.props.navigation;
    // navigate('Highlights', { "highlightData": articleItem.highlightData });
    // closeFlag = "highlightedText";
    this.setState({ isHighLightMode: false })
    this.setState({ opened: false });
    // this.props.navigation.navigate('CustomSlider');
    this.props.navigation.navigate('Highlights', { "highlightData": articleItem.highlightData, "articleId": articleItem.id, "articleType": articleItem.type, "callbackRemoveHighlight": this.callbackRemoveHighlight });

  }

  openTTS() {
    ttsVisible = true;
    this.setState({ opened: false, isttsOpen: true });
    if (Platform.OS == "ios") {
    }
    if (closettsTimeOut)
      clearTimeout(closettsTimeOut);

    Animated.timing(this.state.tts, {
      toValue: moderateScale(openValue, 0.3),
      duration: 300,
      useNativeDriver: false
    }).start();
    closeFlag = "openTTS";
    this.checkTTSLoadingStatus().then((playTTS) => {
      if (playTTS && ttsVisible) {
        Tts.getInitStatus().then(() => {
          sliderVal = 0.75;
          this.textToSpeech(false);
        }, (err) => {
          if (err.code === 'no_engine') {
            Tts.requestInstallEngine();
          } else {
            let props = {
              type1: toastProvider.TOAST_ERROR,
              title1: translate("TTS_NOT_STARTING")
            }
            toastProvider.show(props);
          }
        });
        this.logListenTTSEvent();
      }
    });
    let postHogJson = { "id": articleItem?.id, "articleType": articleItem?.type }
    analyticsProvider.logPosthogAnalyticsJson(posthogEvents.ArticleTTSAction, postHogJson);
  }

  checkTTSLoadingStatus = () => {
    return new Promise((resolve, reject) => {
      if (!this.state.loadingTTS) {
        resolve(true);
      }
      else {
        setTimeout(() => {
          resolve(this.checkTTSLoadingStatus());
        }, 300);
      }
    });
  }

  openSpeechRate() {
    this.setState({ speechRate: !this.state.speechRate })
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
  }

  pauseOrPlay() {
    if (this.state.pauseFlag) {
      this.pause();
    }
    else {
      this.playAgain();
    }
  }

  getSpeechRate(val) {
    sliderVal = val;
    Tts.stop();
    if (this.state.pauseFlag)
      this.textToSpeech(false);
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

  // addTags() {
  //   this.setState({ opened: false });
  //   closeFlag = "addTags";
  // }
  addTags() {
    this.setState({ opened: false });
    const { navigate } = this.props.navigation;
    navigate('AddTagMoveToSaveArticle', { displayType: 'AddTags', article: articleItem, "callbackAddTag": this.callbackAddTag, "isModal": true, "refScreen": screenNames.ArticleView });
  }

  callbackAddTag = (tagList) => {
    tagList.sort(colProvider.SortByNameArray);
    if (articleItem) {
      articleItem.tagList = tagList;
      this.setState({ refresh: !this.state.refresh });
    }
  }

  hideArticleMenu() {
    const { navigate } = this.props.navigation;
    if (closeFlag == "deleteArticle") {
      this.setState({ deleteArticleModal: true });
    }
    else if (closeFlag == "openTTS") {

    } else if (closeFlag == "externalPdfOpen") {
      colProvider.onOpenWithExternalView(this.props.navigation, articleItem);
    }
    else if (closeFlag == "addTags") {
      navigate('AddTagMoveToSaveArticle', { displayType: 'AddTags', article: articleItem, "callbackAddTag": this.callbackAddTag, "refScreen": screenNames.PDFView });
    }
    else if (closeFlag == "highlightedText") {
      navigate('Highlights', { "highlightData": articleItem.highlightData, "articleId": articleItem.id, "callbackRemoveHighlight": this.callbackRemoveHighlight });
    }
    closeFlag = "";
  }

  openInExternalView() {
    closeFlag = "externalPdfOpen";
    this.setState({ opened: false })
  }

  increaseFont() {
    var fp = `
      if(PDFViewerApplication){
        PDFViewerApplication.zoomIn();
         var highJson = {"type": "zoomInzoomOut", "value":PDFViewerApplication.pdfViewer.currentScaleValue};
      var tempJson = JSON.stringify(highJson);`
      + bridgeMessage +
      `void(0);
      }
`;
    if (this.webview) {
      this.webview.injectJavaScript(fp);
      setTimeout(() => {
        this.loadHighlight();
      }, 2000);
    }
  }

  decreaseFont() {
    var fp = `
      if(PDFViewerApplication){
        PDFViewerApplication.zoomOut();
        var highJson = {"type": "zoomInzoomOut", "value":PDFViewerApplication.pdfViewer.currentScaleValue};
      var tempJson = JSON.stringify(highJson);`
      + bridgeMessage +
      `void(0);
      }
      `;
    if (this.webview) {
      this.webview.injectJavaScript(fp);
      setTimeout(() => {
        this.loadHighlight();
      }, 2000);
      if (this.state.zoomPercentage > 1) {
        this.setState({ zoomPercentage: this.state.zoomPercentage - 1 })
      }

    }
  }

  // fetch and load highlights in pdf article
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
        this.runJavascriptToLoadHighlight();
      }
    });
  }

  loadHighlightFromLocal() {
    if (articleItem.highlightData.length != 0) {
      this.runJavascriptToLoadHighlight();
    }
  }

  runJavascriptToLoadHighlight() {
    var hdata = articleItem.highlightData;
    var tempData = "type:textContent";
    for (var i = 0; i < hdata.length; i++) {
      tempData += "|" + hdata[i].start + "$" + hdata[i].end + "$" + hdata[i].rangyId + "$myloft_highlight$" + hdata[i].root;
    }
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
    }, 1500);
  }

  pad(s, width, character) {
    return new Array(width - s.toString().length + 1).join(character) + s;
  }

  addArticleHighlight(highJson) {

    var resArr = highJson.resArr;
    var jsonData = [];
    var randomId = [];
    for (var i = 0; i < resArr.length; i++) {
      var updatedDate = new Date();
      var formatedDate = this.pad(updatedDate.getDate(), 2, '0') + '-' + this.pad(updatedDate.getMonth() + 1, 2, '0') + '-' + updatedDate.getFullYear();
      var currentTimestamp = new Date();
      var itemTimestamp = new Date();
      var timeAgo = humanize(currentTimestamp, itemTimestamp);
      var highId = apiProvider.generateUUID();
      articleItem.highlightData.unshift({
        "id": highId,
        "start": resArr[i].characterRange.start,
        "end": resArr[i].characterRange.end,
        "root": resArr[i].containerElementId,
        "class": "myloft_highlight",
        "rangyId": resArr[i].id,
        "highlightText": resArr[i].selectedText,
        "createdAt": new Date().getTime(),
        "updatedAt": new Date().getTime(),
        "updatedDate": formatedDate,
        "timeAgo": timeAgo.time + translate(staticConfig[timeAgo.timeUnit]),
      });

      jsonData.push({
        "start": resArr[i].characterRange.start,
        "end": resArr[i].characterRange.end,
        "root": resArr[i].containerElementId,
        "text": resArr[i].selectedText,
        "class": "myloft_highlight",
        "rangyid": resArr[i].id,
      });

      randomId.push(highId);
    }

    var tempList = {};
    tempList["articleId"] = articleItem.id;
    tempList["highlightData"] = jsonData;
    tempList["randomId"] = randomId;
    tempList["articleType"] = articleItem?.type;
    tempList["source"] = "Article Data";
    colProvider.addArticleHighlight(tempList).subscribe((data) => {
      var highlightData = articleItem.highlightData;
      var newHighlights = data;

      for (var n = 0; n < highlightData.length; n++) {
        for (var p = 0; p < newHighlights.length; p++) {
          if (highlightData[n].rangyId == newHighlights[p].rangyid) {
            highlightData[n].id = newHighlights[p].id;
            break;
          }
        }
      }
    });
    this.logArticleHighlightEvent();
  }

  logArticleHighlightEvent() {
    let articleHighlightJson = {
      "type": "PDF"
    };
    analyticsProvider.logAnalyticsJson("ArticleHighlight", articleHighlightJson)
  }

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

      var title_id = window.getSelection().anchorNode.parentElement.parentElement.parentElement.getAttribute('id');
      var title_id2 = window.getSelection().focusNode.parentElement.parentElement.parentElement.getAttribute('id');
      var conIds = [];
      var selection = rangy.getSelection().toString();
      if(title_id == 'thumbnailView' || title_id == 'toolbarContainer' || title_id2 == 'thumbnailView' || title_id2 == 'toolbarContainer'){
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
      else {
        var lowEnd = (title_id > title_id2) ? title_id2 : title_id;
        var highEnd = (title_id < title_id2) ? title_id2 : title_id;
        
        if (lowEnd == null){
          lowEnd = highEnd;
        }
        if (highEnd == null){
          highEnd = lowEnd;
        }

        for (var i = Number(lowEnd); i <= Number(highEnd); i++) {
          conIds.push(i.toString());
        }

        var tempHighlights =  JSON.parse(JSON.stringify(window.highlighter.highlights));
        var tempHighlightsClone =  window.highlighter.serialize();

        for(var i = 0; i < conIds.length; i++){
          window.highlighter.highlightSelection("myloft_highlight", { 'containerElementId': conIds[i], isPDFHighlight: true });    
        }

        var currentHighlights =  JSON.parse(JSON.stringify(window.highlighter.highlights));
        var highlights = window.highlighter.serialize();

        var uniqueResult = currentHighlights.filter(function(obj) {
          return !tempHighlights.some(function(obj2) {
            return obj.id == obj2.id;
          });
        });
        var needToRemoveResult = tempHighlights.filter(function(obj) {
          return !currentHighlights.some(function(obj2) {
            return obj.id == obj2.id;
          });
        });

        for(var i = 0; i < uniqueResult.length; i++){
          var start = uniqueResult[i].characterRange.start;
          var end = uniqueResult[i].characterRange.end;
          var selectedText = document.getElementById(uniqueResult[i].containerElementId).textContent.substring(start,end);
          uniqueResult[i].selectedText = selectedText;
        }
          
        if(tempHighlights.length >= currentHighlights.length){
          var highJson = {"type": "highlight" ,"data" : highlights, "resArr" : uniqueResult,  "isOverlap":true, "removeData": needToRemoveResult };
        }
        else{
          var highJson = {"type": "highlight" ,"data" : highlights, "resArr" : uniqueResult };
        }
        var tempJson = JSON.stringify(highJson);`
      + bridgeMessage +
      `void(0);
    }`;
    if (this.webview) {
      this.injectJavascriptInWebview(fp);
    }
  }

  deleteArticleHighlight(highJson) {
    // remove data is present when highlight is merged due to overlap or concatination of text
    if (highJson.removeData) {
      var rData = highJson.removeData;
      var removeId = [];
      for (var i = 0; i < rData.length; i++) {
        removeId.push(rData[i].id);
      }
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
        tempList["highlightId"] = hid;
        tempList["articleType"] = articleItem?.type;
        tempList["source"] = "Article Data";
        articleItem.highlightData.splice(i, 1);
      }
    }
    colProvider.deleteArticleHighlight(tempList).subscribe(() => {
    });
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

  onLoadEnd(event) {
    setTimeout(() => {
      if (openPdf)
        this.viewSavedPdf()
      openPdf = false
    }, 800)
  }

  incrementValue = (value) => {

  }

  decrementValue = (value) => {



  }


  onMyLOFTMessage(event) {
    // console.log("on myloft message");

    if (event && event.nativeEvent && event.nativeEvent.contextMenu) {
      this.highlightText();
    }
    else if (event && event.nativeEvent && event.nativeEvent.data) {
      try {
        var highJson = JSON.parse(event.nativeEvent.data);

        if (highJson.type == "delete") {
          this.deleteHighlight();
        }
        else if (highJson.type == "tts") {
          tempArticleText = highJson.data;
          if (tempArticleText != "" && tempArticleText != "0") {
            this.setState({ loadingTTS: false })
          }
        }
        else if (highJson.type == "isHighlight") {
          if (highJson["data"] > 0) {
            this.setState({ isHighlight: true });
          }
          else {
            this.setState({ isHighlight: false });
          }
        }
        else if (highJson.type == "emptyHighlight") {
          let props = {
            type1: toastProvider.TOAST_INFO,
            title1: translate("NO_EMPTY_TEXT_HIGHLIGHT")
          }
          toastProvider.show(props);
          this.removeSelection();
        }
        else if (highJson.type == "PDFPageRendered") {
          if (!this.state.isPercentageset) {
            if (highJson.currentScale == "auto") {
              this.setState({ zoomPercentage: 0.4 * 10 })
            } else {
              this.setState({ zoomPercentage: highJson.currentScale * 10 })
            }
            this.setState({ isPercentageset: true })
          }
          this.loadHighlightFromLocal();
          this.getFullPDFText()
        }
        else if (highJson.type == "zoomInzoomOut") {
          this.setState({ zoomPercentage: highJson.value * 10 })
        }
        else if (highJson.type == "highlight") {
          if (highJson.isTitle) {
            let props = {
              type1: toastProvider.TOAST_INFO,
              title1: translate("ONLY_CONTENT_HIGHLIGHT")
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
      "type": "PDF"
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
  callbackCollection = (colItem) => {
    if (colItem) {
      articleItem.collectionName = colItem.title;
      articleItem.collectionId = colItem.id;
      articleItem.collectionType = colItem.type;
    }
    this.setState({ refresh: !this.state.refresh });
  }
  moveToCollection() {
    this.setState({ opened: false })
    const { navigate } = this.props.navigation;
    navigate('AddTagMoveToSaveArticle', { displayType: 'moveToCollection', "isModal": true, collectionList: [], article: articleItem, "callbackCollection": this.callbackCollection, "isHome": true, "refScreen": screenNames.ArticleView, "showDefaultCol": true });
    // this.setState({ refresh: !this.state.refresh });
  }

  openCloseCitation = (val) => {
    this.setState({ openCloseCitation: val })
  }

  render() {
    return (
      <SafeAreaView style={[styles.mainContainer]}>
        <StatusBar barStyle={this.state.statusColor} />
        {
          <Animated.View style={[styles.headerContainer, {
            shadowOffset: {
              width: 0, height: deltaY.interpolate({
                inputRange: [0, 1],
                outputRange: [5, 0]
              })
            },
          }, { transform: [{ translateY: this.animatedValue }] }]}>
            <LinearGradient
              style={styles.mainContainer}
              useAngle={true}
              angle={180}
              colors={[newColor, EStyleSheet.value('$headerTop')]}>
              <View style={styles.header}>
                <View style={styles.leftButtonContainer}>
                  <TouchableOpacity activeOpacity={0.5} style={styles.leftButton} onPress={() => {
                    this.closeTTSAlert();
                    this.props.navigation.dispatch(CommonActions.goBack())
                  }}>
                    <CustomIcons style={[styles.backButtonIcon, { color: this.state.iconColor }]} name={isModal ? "icon-cross-line" : "icon-left-line"} />
                  </TouchableOpacity>
                </View>
                {
                  articleItem.doi && <TouchableOpacity activeOpacity={0.5} style={[styles.rightButton, styles.lastRightButton]} onPress={() => this.openCloseCitation(true)}>
                    <CustomIcons style={[styles.buttonIcon, !articleItem.isReadable && { color: EStyleSheet.value("$stroke2") }, { color: this.state.iconColor }]} name="icon-cite-line" />
                  </TouchableOpacity>
                }
                <TouchableOpacity activeOpacity={0.5} style={[styles.rightButton, styles.lastRightButton]} onPress={() => this.highlights()}>
                  <CustomIcons style={[styles.buttonIcon, !articleItem.isReadable && { color: EStyleSheet.value("$stroke2") }, { color: this.state.iconColor }]} name="icon-highlight" />
                </TouchableOpacity>
                <TouchableOpacity activeOpacity={0.5} disabled={!articleItem.isReadable} style={[styles.rightButton, styles.lastRightButton]} onPress={() => {
                  this.setState({ isHighLightMode: false })
                  this.setState({ isThemeOpened: !this.state.isThemeOpened })
                }}>
                  <CustomIcons style={[styles.buttonIcon, !articleItem.isReadable && { color: EStyleSheet.value("$stroke2") }, { color: this.state.iconColor }]} name="icon-zoom-in" />
                </TouchableOpacity>
                <TouchableOpacity activeOpacity={0.5} disabled={!articleItem.isReadable} style={[styles.rightButton, styles.lastRightButton]} onPress={() => this.openPopover()}>
                  <CustomIcons style={[styles.buttonIcon, !articleItem.isReadable && { color: EStyleSheet.value("$stroke2") }, { color: this.state.iconColor }]} name="icon-more-option-line" />
                </TouchableOpacity>
              </View>
            </LinearGradient>
          </Animated.View>
        }
        <View style={styles.webViewContainer}>
          <CustomWebView
            ref={ref => (this.webview = ref)}
            style={{
              backgroundColor: 'transparent',
              marginTop: topPadding,
              marginBottom: this.state.isttsOpen ? moderateScale(56, 0.3) : 0
            }}
            source={{ uri: "https://appassets.myloft.xyz/assets/web/viewer.html" }}
            allowFileAccess={true}
            allowUniversalAccessFromFileURLs={false}
            scalesPageToFit={false}
            onLoad={(event) => {
              // console.log("on load article" + new Date() + new Date().getMilliseconds());
            }}
            onLoadEnd={(event) => {
              this.onLoadEnd(event);
            }}
            onChange={(event) => {
              // console.log("on change: ");
              this.onMyLOFTMessage(event);
            }}
            enableContextMenu={true}
          />
          <Modal
            statusBarTranslucent
            backdropOpacity={0.5}
            deviceHeight={Dimensions.get('screen').height}
            useNativeDriver={true}
            hideModalContentWhileAnimating={true}
            supportedOrientations={['portrait', 'landscape']}
            isVisible={this.state.isThemeOpened}
            style={styles.popupMenuContainer}
            onBackButtonPress={() => { this.setState({ isThemeOpened: false }) }}
            onBackdropPress={() => { this.setState({ isThemeOpened: false }) }}>
            <View style={[styles.popupMenu, { width: this.state.modalWidth }]}>
              <View style={styles.bottomContainer}>
                <View style={{ flexDirection: 'row', }}>
                  <CustomIcons name='icon-zoom-in' size={moderateScale(16)} color={EStyleSheet.value('$primary')} />
                  <Text style={[CommonFontStyles.subTitle1_bold, styles.titleInfo]}>{translate("ZOOM")}</Text>
                </View>
                <View style={{ flexDirection: 'row', justifyContent: "center", marginTop: moderateScale(26), }}>
                  <TouchableOpacity
                    activeOpacity={0.5}
                    style={styles.circleborder}
                    onPress={() => { this.decreaseFont() }}>
                    <CustomIcons name='icon-minus-line' color={EStyleSheet.value('$primary')} size={moderateScale(8)} />
                  </TouchableOpacity>
                  {
                    <Text
                      style={[CommonFontStyles.header2_semiBold, styles.zoomText]}>{this.state.zoomPercentage + "%"}</Text>
                  }
                  <TouchableOpacity
                    activeOpacity={0.5}
                    style={styles.circleborder}
                    onPress={() => { this.increaseFont() }}>
                    <CustomIcons name='icon-add-tag' color={EStyleSheet.value('$primary')} size={moderateScale(8)} />
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </Modal>
          {
            this.state.deleteHighlightModal &&
            <CustomBottomModal
              title={translate("DELETE_HIGHLIGHT")}
              subTitle={translate("DELETE_HIGHLIGHT_DATA")}
              rightButtonCallback={this.onDeleteHighlight}
              closeCallback={this.closeDeleteHighlightModal}
            />
          }

          {
            this.state.deleteArticleModal &&
            <CustomBottomModal
              title={translate("DELETE_ARTICLE")}
              subTitle={translate("DELETE_ARTICLE_DATA")}
              rightButtonCallback={this.onDeleteArticle}
              closeCallback={this.closeDeleteArticleModal}
            />


          }

          {
            this.state.isHighlight &&
            <View style={[styles.highlightView]}>
              <TouchableOpacity style={{ alignSelf: "center", marginVertical: moderateScale(14) }} activeOpacity={0.5} onPress={() => { this.highlightText() }}>
                <CustomIcons style={styles.buttonIcon} name="icon-highlight" />
              </TouchableOpacity>
            </View>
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
            isVisible={this.state.opened}
            style={styles.popupMenuContainer}
            onModalHide={this.hideArticleMenu}
            onBackButtonPress={() => { this.setState({ opened: false }) }}
            onBackdropPress={() => { this.setState({ opened: false }) }}>
            <View style={[styles.popupMenu, { width: this.state.modalWidth }]}>
              <ScrollView bounces={false} style={[{ height: this.state.modalHeight }, styles.bottomContainer]}>
                <View style={[styles.row, { paddingStart: moderateScale(6) }]}>
                  <CustomIcons name='icon-more-option-line' size={moderateScale(16)} color={EStyleSheet.value("$primary")} />
                  <Text style={[CommonFontStyles.subTitle1_bold, styles.optionText]}>{translate("OPTIONS")}</Text>
                </View>
                <View style={styles.itemContainer}>
                  <BottomListItemLine text={translate("ARTICLE_TTS")} icon_name={'icon-tts'} onPress={() => { this.openTTS(true) }} />
                </View>
                <View style={styles.itemContainer}>
                  <BottomListItemLine text={translate("FILE_DOWNLOAD_OPEN")} icon_name={'icon-doc-line'} onPress={() => { this.openInExternalView() }} />
                </View>
                <View style={styles.itemContainer}>
                  <BottomListItemLine text={translate("FAVOURITES_ARTICLE")} icon_name={articleItem.isFavorite ? "icon-heart-fill" : "icon-heart-line"} icon_color={articleItem.isFavorite && EStyleSheet.value("$like")} onPress={() => { this.favoriteArticle(articleItem) }} />
                </View>
                <View style={styles.itemContainer}>
                  <BottomListItemLine text={translate("ADD_TAGS")} icon_name={'icon-tags'} onPress={() => { this.addTags() }} />
                </View>
                <View style={styles.itemContainer}>
                  <BottomListItemLine text={translate("MOVE_TO_COLLECTION")} icon_name={'icon-collections-line'} onPress={() => { this.moveToCollection() }} />
                </View>
                <View style={styles.itemContainer}>
                  <BottomListItemLine text={translate("DELETE")} icon_name={'icon-delete-line'} onPress={() => { this.deleteArticle() }} />
                </View>
              </ScrollView>
            </View>
          </Modal>
          {
            this.state.speechRate && (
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
            )
          }
          <Animated.View style={[styles.ttsContainer, { transform: [{ translateY: this.state.tts }] }]}>
            {this.state.loadingTTS ?
              <LoadingView />
              :
              <>
                <View style={styles.ttsSpeechRateIconContainer}>
                  <TouchableOpacity hitSlop={styles.hitSlop} activeOpacity={0.8} onPress={this.openSpeechRate}>
                    <Text style={[CommonFontStyles.body1, { color: EStyleSheet.value("$text3") }]}>{this.state.speedText + " x"}</Text>
                  </TouchableOpacity>
                </View><View style={styles.ttsButtons}>
                  <TouchableOpacity hitSlop={styles.hitSlop} activeOpacity={0.8} onPress={this.rewindPlay} style={styles.ttsSmallIconContainer}>
                    <CustomIcons style={styles.ttsSmallIconPrev} name="icon-backward" />
                  </TouchableOpacity>
                  <TouchableOpacity hitSlop={styles.hitSlop} activeOpacity={0.8} onPress={this.pauseOrPlay} style={styles.ttsBigIconContainer}>
                    <CustomIcons style={this.state.pauseFlag ? styles.ttsBigIcon : styles.ttsBigIconPlay} name={this.state.pauseFlag ? "icon-playing-circle" : "icon-play-circle"} size={moderateScale(24)} />
                  </TouchableOpacity>
                  <TouchableOpacity hitSlop={styles.hitSlop} activeOpacity={0.8} onPress={this.forwardPlay} style={styles.ttsSmallIconContainer}>
                    <CustomIcons style={styles.ttsSmallIconNext} name="icon-forward" />
                  </TouchableOpacity>
                </View><View style={styles.ttsCloseButton}>
                  <TouchableOpacity hitSlop={styles.hitSlop} activeOpacity={0.8} onPress={() => {
                    this.closeTTSAlert();
                  }}>
                    <CustomIcons style={styles.ttsCrossIcon} name="icon-cross-line" />
                  </TouchableOpacity>
                </View>
              </>
            }
          </Animated.View>
        </View>
      </SafeAreaView>
    );
  }
}