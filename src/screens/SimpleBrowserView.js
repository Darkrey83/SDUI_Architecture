import React from 'react';
import { Keyboard, ScrollView, StatusBar, BackHandler, Platform, View, Dimensions, TouchableOpacity } from 'react-native';
import { CommonActions } from '@react-navigation/native';
import headerStyles from '../styles/Header';
import { SafeAreaView } from 'react-native-safe-area-context';
import EStyleSheet from 'react-native-extended-stylesheet';
import CustomIcons from '../components/CustomIcon';
import CustomWebView from '../components/CustomWebView';
import * as Progress from 'react-native-progress';
import * as varProvider from '../utils/VarProvider';
import * as analyticsProvider from '../utils/AnalyticsProvider';
import screenNames from '../config/screenNames';
import { translate } from '../locales/i18n';
import DeviceInfo from 'react-native-device-info';
import IOSWKWebView from '../components/MLWKWebView.ios';
import EmptyScreen from '../components/EmptyScreen';
import Orientation from 'react-native-orientation-locker';
import imageJson from '../config/imageJson';
import * as conProvider from '../utils/ConProvider';
import RNFetchBlob from 'rn-fetch-blob';
import * as MD5 from '../utils/MD5';
import * as colProvider from '../utils/ColProvider';
import config from '../config/config';
import { httpErrors, nonHttpErrors } from '../config/httpErrors';
import HeaderNavigation from '../components/HeaderNavigation';
import LinearGradient from 'react-native-linear-gradient';
import * as colorUtils from '../utils/colorUtils';
import * as connection from '../utils/Connection';

var httpError, nonHttpError, whitelistedDomainArr = [];
var contentUrl, currentUrl, startUrl, errorUrl, refScreen, result, isLoggedIn;
var bridgeMessage = (Platform.OS == "ios") ? config.iosMessage : config.androidMessage;
var newUserAgent = "Mozilla/5.0 (Linux; Android 10; Pixel) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/78.0.3904.108 Mobile Safari/537.36";

export default class SimpleBrowserView extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      refresh: false,
      didMountCalled: false,
      progress: true,
      errorLoading: false,
    };

    const { params } = this.props.route;
    contentUrl = params ? params.url : null;
    startUrl = contentUrl;
    refScreen = params.refScreen;
    isLoggedIn = params.isLoggedIn ? params.isLoggedIn : false;
    result = undefined

    this.loadStart = this.loadStart.bind(this);
    this.load = this.load.bind(this);
    this.buttonCallback = this.buttonCallback.bind(this);
    this.initMaxHeight = this.initMaxHeight.bind(this);
  }

  static navigationOptions = ({ navigation }) => {
    return {
      tabBarVisible: false,
      drawerLockMode: 'locked-closed',
      headerStyle: headerStyles.mainShadow,
      headerTitleStyle: headerStyles.title,
      headerTitleAlign: 'left',
      headerShown: false,
      headerTintColor: EStyleSheet.value("$iconOther"),
      title: null,
      headerLeft: () =>
        <TouchableOpacity activeOpacity={0.5} style={headerStyles.leftButton} onPress={() => { Keyboard.dismiss(); navigation.dispatch(CommonActions.goBack()); }}>
          <CustomIcons style={headerStyles.icon} name="icon_cancel" />
        </TouchableOpacity>
    }
  }

  async componentDidMount() {
    this.initMaxHeight();
    varProvider.currentScreen = screenNames.SimpleBrowserView;
    this.dimensionEventListner = Dimensions.addEventListener("change", this.initMaxHeight);
    //remove 'wv' and 'Version X.x' from default user agent string

    if (varProvider.whiteListedDomainList) {
      whitelistedDomainArr = varProvider.whiteListedDomainList.split(",");
    } else {
      whitelistedDomainArr = [];
    }

    if (Platform.OS == 'android') {
      var existingUserAgent = await DeviceInfo.getUserAgent();
      var midUserAgent = existingUserAgent.replace(/; wv/g, '');
      newUserAgent = midUserAgent.replace(/Version\/[0-9].[0-9] /g, '');
    }
    if (Platform.OS == "android") {

      this.setState({
        didMountCalled: true,
        currentInput: contentUrl
      });

      BackHandler.addEventListener('hardwareBackPress', this.handleBackPress);

    } else {
      this.setState({
        didMountCalled: true,
        currentInput: contentUrl
      });
    }
    connection.orientationLockForMobile();
    varProvider.currentScreen = screenNames.SimpleBrowserView;
    this.logScreenViewEvent(false);
  }

  componentWillUnmount() {
    this.dimensionEventListner?.remove();
    if (Platform.OS == "android") {
      BackHandler.removeEventListener('hardwareBackPress', this.handleBackPress);
    }
    // callbacks to home screen to perform check for verify email
    if (this.props.route.params.callbackResumeHomeCheck) {
      this.props.route.params.callbackResumeHomeCheck();
    }

    if (this.props.route.params.callbackResumeLoginCheck) {
      this.props.route.params.callbackResumeLoginCheck();
    }

  }

  logScreenViewEvent(isNavigatingBack) {
    let screenViewJson = {
      "name": isNavigatingBack ? refScreen : screenNames.SimpleBrowserView,
      "previous": isNavigatingBack ? screenNames.SimpleBrowserView : refScreen
    };
    analyticsProvider.logAnalyticsJson("ScreenView", screenViewJson);
  }


  handleBackPress = () => {
    return false;
  }

  initMaxHeight() {
    var sheight = Dimensions.get('window').height;
    var swidth = Dimensions.get('window').width;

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

    this.setState({
      refresh: !this.state.refresh,
    });
  }

  exit() {
    if (Platform.OS == "ios") {
      this.webview.exit();
    }
  }

  navReload() {
    if (this.webview) {
      this.webview.reload();
      this.setState({
        progress: true
      });
    }
  }

  downloadBase64(blob, url) {
    let dirs = RNFetchBlob.fs.dirs;
    var urlMD = MD5.MD5(url);
    var path = dirs.CacheDir + '/' + urlMD + '.pdf';
    blob = blob.replace("data:application/pdf;base64,", "");
    RNFetchBlob.fs.writeFile(path, blob, 'base64')
      .then((data) => {
        // Preview the downloaded pdf file using PDF js
        this.previewPDFFile(path);
      }).catch((err) => {
        this.setState({ errorLoading: true })
      })
  }

  downloadPDF(url, bodyJSON, urlForFileName) {
    let dirs = RNFetchBlob.fs.dirs;
    // proquest post download has same url for every article so we are using different url for download and saving to graphql
    let aURLForFileName = bodyJSON ? urlForFileName : url;
    var urlMD = MD5.MD5(aURLForFileName);
    conProvider.getConfigObject(url).then(async (configObject) => {
      configObject["fileCache"] = true;
      configObject["path"] = dirs.CacheDir + '/' + urlMD + '.pdf';

      var requestHeader = {
        "User-Agent": newUserAgent
      };
      // Proquest post based download patch fix
      let bodyData = bodyJSON ? bodyJSON : null;
      let reqType = bodyJSON ? "POST" : "GET";
      RNFetchBlob
        .config(configObject)
        .fetch(reqType, url, requestHeader, bodyData)
        .then((res) => {
          if (res["respInfo"] && res["respInfo"]["headers"]) {
            var types = colProvider.findValueOfProperty(res["respInfo"]["headers"], "content-type");
            if (types.length != 0) {
              var ctype = types[0];
              if (ctype.indexOf("pdf") != -1) {
                //Preview the downloaded pdf file using PDF js
                this.previewPDFFile(res.path());

              } else {
                this.setState({ errorLoading: true })
              }
            } else {
              this.setState({ errorLoading: true })

            }
          } else {
            this.setState({ errorLoading: true })
          }
        }).catch((err) => {
          this.setState({ errorLoading: true })
        });
    });
  }

  // to load blank pdf viewer
  openPDFViewerWithNoFile() {
    let pdfJSFilePath = "https://appassets.myloft.xyz/assets/web/PreviewViewer.html#pagemode=none";
    this.setState({
      currentInput: pdfJSFilePath
    });
  }

  // to preview the downloaded pdf file using pdf js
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
      this.injectJavascriptInWebview(fp);
    }
    this.setState({
      progress: false
    });
  }

  injectJavascriptInWebview(fp) {
    if (Platform.OS == "ios") {
      this.webview.evaluateJavaScript(fp);
    } else {
      this.webview.injectJavaScript(fp)
    }
  }

  loadStart(ev) {
    // console.log("load start");
    var temp = ev.nativeEvent;
    startUrl = temp.url;
    let isPDFFound = startUrl.includes("https://appassets.myloft.xyz/assets/web/PreviewViewer.html") ? true : false;
    this.setState({ progress: true, inputViewText: startUrl, isPDFFound: isPDFFound });
  }

  load(ev) {
    // console.log(ev.nativeEvent);
    var temp = ev.nativeEvent;
    var aURL = (Platform.OS == "ios") ? temp.url : ((temp.viewUrl == "blank") ? temp.url : temp.viewUrl);
    currentUrl = aURL;
    let isProgress = (aURL == "https://appassets.myloft.xyz/assets/web/PreviewViewer.html");
    isProgress = this.state.progress ? isProgress : false;
    this.setState({ canGoBack: temp.canGoBack, canGoForward: temp.canGoForward, progress: isProgress, inputViewText: currentUrl });
  }

  onURLUpdate(temp) {
    // console.log(temp);
    currentUrl = (Platform.OS == "ios") ? temp.url : ((temp.viewUrl == "blank") ? temp.url : temp.viewUrl);
    this.setState({ inputViewText: currentUrl });
    if (this.searchInput && this.state.isShareButton) {
      this.searchInput.setNativeProps({
        text: currentUrl
      });
    }
  }

  loadEnd(ev) {
    // console.log("load end");
    // console.log(ev.nativeEvent);
  }

  onError(ev) {
    httpError = undefined;
    nonHttpError = undefined;
    // console.log(ev.nativeEvent)
    if (ev.nativeEvent) {
      nonHttpError = nonHttpErrors.find(element => element.statusCode == ev.nativeEvent.code);
      nonHttpError = nonHttpError ? nonHttpError : true
      errorUrl = ev.nativeEvent.url;
      this.setState({ inputViewText: errorUrl });
      if (this.searchInput && this.state.isShareButton) {
        this.searchInput.setNativeProps({
          text: errorUrl
        });
      }

    }
  }

  onHttpError(ev) {
    httpError = undefined;
    nonHttpError = undefined;
    // console.log(ev.nativeEvent)
    if (ev.nativeEvent) {
      if (ev.nativeEvent.code) {
        httpError = httpErrors.find(element => element.statusCode == ev.nativeEvent.code);
        httpError = httpError ? httpError : true
        errorUrl = ev.nativeEvent.url;
        this.setState({ inputViewText: errorUrl });
        if (this.searchInput && this.state.isShareButton) {
          this.searchInput.setNativeProps({
            text: errorUrl
          });
        }
      }
    }
  }

  onVideoPlayerModeChange(event) {
    var eve = event.nativeEvent
    Orientation.getOrientation((orientation) => {
      if (eve && eve.fullScreenMode == 1) {
        if (orientation === 'PORTRAIT') {
          Orientation.lockToPortrait();
        } else {
          // Orientation.lockToLandscape();
          Orientation.lockToPortrait();
        }
      }
    });
    if (eve && eve.fullScreenMode == 0) {
      //has exited Full screen mode in Browser.
      // Orientation.unlockAllOrientations();
      StatusBar.setHidden(false, "slide");
    }
  }

  closeActionSheetModal() {
    this.setState({ actionSheetModal: false });
  }

  hideActionSheetModal() {

  }

  buttonCallback() {
    // reload the webpage
    this.navReload();
  }

  renderError = () => {
    var whiteListedHost = colProvider.isInWhitelistedDomain(errorUrl, whitelistedDomainArr);
    // console.log(whiteListedHost)
    if (this.state.progress) return null;
    if (httpError) {
      return (
        <View style={{ flex: 1, justifyContent: 'center', backgroundColor: 'white' }}>
          <View>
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
        </View>
      );
    }
    if (nonHttpError) {
      return (
        <View style={{ flex: 1, justifyContent: 'center', backgroundColor: 'white' }}>
          <View>
            <EmptyScreen
              imagePath={imageJson.non_httpError_img}
              Title={nonHttpError.shortDesc ? nonHttpError.shortDesc : translate("BROWSER_EMPTY")}
              Text={nonHttpError.desc ? nonHttpError.desc : translate("BROWSER_EMPTY_DATA1")}
              isButton={true}
              buttonText={translate("BROWSER_EMPTY_BUTTON")}
              buttonCallback={this.buttonCallback}
              navigation={whiteListedHost ? this.props.navigation : false}
            />
          </View>
        </View>
      );
    }
  }

  closeBrowserView() {
    this.logScreenViewEvent(true);
    varProvider.currentScreen = refScreen;
    this.props.navigation.dispatch(CommonActions.goBack())
  }

  onMyLOFTMessage(event) {
    if (event && event.nativeEvent && event.nativeEvent.data) {
      try {
        //parse and store event data in result
        result = JSON.parse(event.nativeEvent.data)
        // Depeding on the type and code field perform certain opreation to close IBA and call callbacks to guide user to certain screen
        if (result.type && (result.type === "reset-password" || result.type === "create-password")) {
          if (result.code === "USER_CANCELLED" || result.code === "USER_CONTINUED_SIGN_IN") {
            Keyboard.dismiss();
            this.closeBrowserView();
            if (this.props.route.params.callbackLoginFromDL) {
              this.props.route.params.callbackLoginFromDL(false, "Login");
            }
          }
          if (result.code === "USER_CONTINUED_FORGOT_PASSWORD") {
            Keyboard.dismiss();
            this.closeBrowserView();
            if (this.props.route.params.callbackLoginFromDL) {
              this.props.route.params.callbackLoginFromDL(false, "FP");
            }
          }
          if (result.success && result.token) {
            Keyboard.dismiss();
            this.closeBrowserView();
            if (this.props.route.params.callbackLoginFromDL) {
              this.props.route.params.callbackLoginFromDL(result, result.type === "reset-password" ? "ResetPasswordAutoLogin" : "CreatePasswordAutoLogin");
            }
          }
        }
        if (result.type && result.type === "verify-email") {
          if (result.success && result.token) {
            Keyboard.dismiss();
            this.closeBrowserView();
            if (this.props.route.params.callbackCheckVerifyEmail) {
              result["isLoggedIn"] = isLoggedIn;
              this.props.route.params.callbackCheckVerifyEmail(result, "VerifyEmailAutoLogin");
            }
          }
          else if (result.code === "USER_CANCELLED" || result.code === "USER_CONTINUED_SIGN_IN") {
            Keyboard.dismiss();
            this.closeBrowserView();
            if (this.props.route.params.callbackCheckVerifyEmail) {
              this.props.route.params.callbackCheckVerifyEmail(false);
            }
          }
        }

        var webJson = JSON.parse(event.nativeEvent.data);
        if (webJson.type == "downloadStart") {
          if (webJson.mimeType) {
            if (webJson.mimeType.toLowerCase().includes("pdf")) {
              // load blank pdf viewer when pdf file gets detected
              this.openPDFViewerWithNoFile();
              lastDownloadUrl = webJson.url;
              setTimeout(() => {
                this.downloadPDF(webJson.url);
              }, 1000);
            }
          }
        } else if (webJson.type == "blobPDF") {
          if (webJson.blob) {
            // load blank pdf viewer when pdf file gets detected
            this.openPDFViewerWithNoFile();
            lastDownloadUrl = currentUrl;
            setTimeout(() => {
              this.downloadBase64(webJson.blob, lastDownloadUrl);
            }, 1000);
          }
        } else if (webJson.type == "PDFLoaded") {
          this.setState({
            progress: false
          });
        }
      } catch (e) {

      }
    }
  }


  render() {
    return (
      <SafeAreaView
        edges={['right', 'left', "bottom"]}
        style={{ backgroundColor: EStyleSheet.value('$white'), flex: 1 }}>
        <StatusBar
          barStyle="dark-content"
        />
        <LinearGradient style={{ flex: 1 }} colors={colorUtils.LinearBg()} useAngle={true} angle={169}>
          <HeaderNavigation
            name={""}
            navigation={() => {
              Keyboard.dismiss();
              this.props.navigation.dispatch(CommonActions.goBack())
            }}
            absolute={false}
          />
          {this.state.progress &&
            <Progress.Bar
              indeterminate={true}
              borderWidth={0}
              height={2}
              width={null}
              useNativeDriver={true}
            />
          }
          {this.state.didMountCalled && !this.state.errorLoading &&
            <View style={{ flex: 1 }}>
              <ScrollView
                onLayout={(ev) => this.setState({ scrollViewHeight: ev.nativeEvent.layout.height })}
              >
                {Platform.OS == "ios" ?
                  <IOSWKWebView
                    style={{ height: this.state.scrollViewHeight }}
                    ref={ref => (this.webview = ref)}
                    source={{ uri: this.state.currentInput }}
                    shouldStartProxy={false}
                    enableHighlightMenu={false}
                    onLoadStart={(event) => { this.loadStart(event) }}
                    onLoad={(event) => { this.load(event) }}
                    onURLUpdate={(event) => { this.onURLUpdate(event) }}
                    onLoadingFinish={(event) => {
                      // console.log("on Loading Finished......"); 
                    }}
                    onError={(event) => { this.onError(event); }}
                    onHttpError={(event) => { this.onHttpError(event); }}
                    onMyLOFTMessage={(event) => { this.onMyLOFTMessage(event); }}
                    renderError={this.renderError}
                    messagingEnabled={true}
                    openNewWindowInWebView={true}
                    allowsPullToRefresh={false}
                    onVideoPlayerModeChange={(event) => { this.onVideoPlayerModeChange(event); }}
                  />
                  :
                  <CustomWebView
                    style={{ height: this.state.scrollViewHeight }}
                    ref={ref => (this.webview = ref)}
                    source={{ uri: this.state.currentInput }}
                    onLoadStart={(event) => { this.loadStart(event) }}
                    onLoad={(event) => { this.load(event); }}
                    onLoadEnd={(event) => { this.loadEnd(event); }}
                    onError={(event) => { this.onError(event); }}
                    onHttpError={(event) => { this.onHttpError(event); }}
                    allowFileAccess={true}
                    allowUniversalAccessFromFileURLs={false}
                    renderError={this.renderError}
                    userAgent={newUserAgent}
                    mixedContentMode="compatibility"
                    onChange={(event) => {
                      this.onMyLOFTMessage(event);
                    }}
                  />
                }
              </ScrollView>
            </View>
          }
          {this.state.errorLoading && (
            <View style={{ flex: 1, justifyContent: 'center', backgroundColor: EStyleSheet.value('$white') }}>
              <View>
                <EmptyScreen
                  imagePath={imageJson.webpage_error}
                  Title={translate("PDF_LOADING_FAILED")}
                  Text={translate("PDF_LOADING_FAILED_DESC")}
                />
              </View>
            </View>
          )}
        </LinearGradient>

      </SafeAreaView>

    );
  }
}

