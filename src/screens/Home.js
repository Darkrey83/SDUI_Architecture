import React from 'react';
import { NativeEventEmitter, NativeModules, UIManager, StatusBar, BackHandler, AppState, Linking, Dimensions, View, Text, Platform, LayoutAnimation, Keyboard, ActivityIndicator } from 'react-native';
import { CommonActions, StackActions } from '@react-navigation/native';
import * as connection from '../utils/Connection';
import styles, { libViewHeignt } from '../styles/Home';
import { moderateScale } from '../utils/Scaling';
import SavedArticle from '../components/SavedArticle';
import imageJson from '../config/imageJson';
import * as colProvider from '../utils/ColProvider';
import * as homeProvider from '../utils/HomeProvider';
import * as varProvider from '../utils/VarProvider';
import * as apiProvider from '../utils/ApiProvider';
import * as dataProvider from '../utils/DataProvider';
import * as setProvider from '../utils/SetProvider';
import * as notProvider from '../utils/NotProvider';
import * as conProvider from '../utils/ConProvider';
import * as insProvider from '../utils/InsProvider';
import * as storageProvider from '../utils/StorageProvider';
import * as analyticsProvider from '../utils/AnalyticsProvider';
import * as RefinerProvider from '../utils/RefinerProvider';
import * as toastProvider from '../utils/ToastProvider';
import * as onboardingprovider from '../utils/OnBoardingProvider'
import * as commonFunProvider from '../utils/CommonFunProvider'
import { OverlayContext } from '../components/OverlayContext';
import screenNames from '../config/screenNames';
import * as navProvider from '../utils/NavProvider';
import * as suggestRecentSearchProvider from '../utils/SuggestRecentSearchProvider';
import config from '../config/config';
import MVMyloftPDFViewerNativeModuleIos from '../components/MVMyloftPDFViewerNativeModule.ios';
import { translate } from '../locales/i18n';
import humanize from 'tiny-human-time';
import Modal from 'react-native-modal';
import RNFetchBlob from 'rn-fetch-blob';
import * as MD5 from '../utils/MD5';
import SnackBar from '../components/SnackBar';
import MLWKWebView from '../components/MLWKWebView.ios';
import Scraper from '../components/Scraper';
import SearchIndexManager from '../components/SearchIndexManagerNativeModule';
import { getStatusBarHeight } from '../components/IPhoneXHelper';
import NativeReachabilityModule from '../components/NativeReachabilityModule';
import VPNModule from '../components/VPNModule';
import DeviceInfo, { isTablet } from 'react-native-device-info';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Clipboard from '@react-native-clipboard/clipboard';
import staticConfig from '../config/staticConfig';
import VerifyEmail from '../components/VerifyEmail';
import BannerView from '../components/BannerView';
import SDUIBannerView from '../components/SDUIBannerView';
import env from 'react-native-config'
import TagBottomSheet from '../components/ArticleCard/TagBottomSheet';
import CollectionActionSheet from '../components/CollectionActionSheet';
import HeaderComponent from '../components/HeaderComponent/HeaderComponent';
import LinearGradient from 'react-native-linear-gradient';
import Bookmark from '../components/BookMark/BookMarks';
import UserStatus from '../components/UserStatus';
import EditTitle from '../components/EditTitle';
import SuggestRecentSearchComponent from '../components/SuggestRecentSearchComponent';
import CarouselView from '../components/CarouselView/CarouselView';
import { _UniversalSearch } from '../config/router';
import { messageService } from '../utils/MsgService';
import ForceUpdate from '../components/ForceUpdate.js';
import * as sduiDataProvider from '../utils/SDUIDataProvider';
import EStyleSheet from 'react-native-extended-stylesheet';
import CardGrid from '../components/sduiCardGrid';
import IconGrid from '../components/sduiIconGrid/IconGrid';
import ImageGrid from '../components/SduiImageGrid';
import posthogEvents from '../config/posthogEvents';
import CustomBottomModal from '../components/CustomBottomModal';
import colors from '../config/colors';
import MultiUrl from '../components/MultiUrl';
import * as colorUtils from '../utils/colorUtils';
import { posthogAsync } from '../config/posthog';
import BannerWebHook from '../components/CarouselViewWebHook/BannerWebHook';
import moment from 'moment';
import { ScrollView } from 'react-native-gesture-handler';
import ContentDesc from '../components/ContentDesc/index';
import ReloadSDUI from './ReloadSDUI';
import FlexiCardGrid from '../components/FlexiCardGrid/index';
import Orientation from 'react-native-orientation-locker';
import OrderList from '../components/OrderList';
import MyOrderDetail from '../components/MyOrderComponent/MyOrderDetail';
import queryString from 'query-string';
import RecentlySavedBottomSheet from '../components/RecentlySavedBottomSheet';
import OpenAccessListWidget from '../components/OpenAccessListWidget';
import HomeScreenFlow from '../components/HomeScreenFlow/HomeScreenFlow';
import UsersInterestComponent from '../components/UsersInterestComponent';
import AIChatBotComponent from '../components/AIChatBotComponent';
import * as chatBotProvider from '../utils/ChatBotProvider';
import { defaultTriggers, TriggerKeys } from '../utils/defaultTriggers';
import CiteSavedArticle from '../components/CiteSavedArticle';
import HTMLContentComponent from '../components/HTMLContentComponent/HTMLContentComponent.js';

export const RNRefiner = NativeModules.RNRefiner;
export const RNRefinerEventEmitter = new NativeEventEmitter(RNRefiner);
import ErrorPage from '../components/ErrorPage.js';


var libBookmarkList = [], userBookmarkList = [], cardGridData = {}, cardGridTitleAndSubtitle = {}, cardGridReportingData = {}, universalSuggestedList = [], openFlash = false, dismissedFlashAnn = [], checkIfMaintenanceObserver, sduiObserver, badgeCountObserver, checkArrayForModal, chatBotTriggerObserver, toggleAICurateObserver, IDPValidateObserver;
var asList = [], loadingVPN, multiurlItemData;
var isAllProcessCompleted = false, suggestedList = [], closeFlag, notificationData, skipUpdate, leftButtonReq, currentVer, retry = 0;
var articleList = [], keywordList = [], searchConfigList = [], flashMsgList = [], bannerList = [], searchText = "";
var alreadyLoaded, snackbarUrl, currentAppState = AppState.currentState;
var cloneIt, cloneIndex, cloneAnnouncement = {}, carousel, carouselIndex, observableObject, isNavigatedToBrowser, announcementObserver, bookmarkObserver;
var addBookmarkMode, lastUserStatus, screenWidth, policyAccepted;
var baseUserBookmarkMax = 10, userGridMax = baseUserBookmarkMax;
var baseCoverType = staticConfig.coverTypeImage, baseRecentlySaved = true, modalObserver;
var addVPNPopup = false, homeVPNObserver, initIsVPNConfigured, userStatusInfoText, isRedmiY2Device = false, policyJson;
var scrollYaxisValue = 0, SDUIhomeLayout, SDUIhomeLayoutData, justLaunched, multiUrlsList, isBottomSheetCollapsed;
var isBlockedBywebHook = false, clickTime, isSearchActive = false;
var isModalActive, localScreenState, shouldFocusOnHome;
var bookmarkVisibleTimer, modalMapping, componentMapping, recentOrderItem;
var isBookmarkVisible, existBottomsheet = false, forceVPNExternalUrl = false;


const headerHeight = Platform.OS == "ios" ?
  DeviceInfo.hasDynamicIsland() ? getStatusBarHeight() + moderateScale(40) + moderateScale(44) + moderateScale(36) :
    getStatusBarHeight() + moderateScale(20) + moderateScale(44) + moderateScale(36) :
  DeviceInfo.hasNotch() ?
    getStatusBarHeight() + moderateScale(24) + moderateScale(44) + moderateScale(36) :
    getStatusBarHeight() + moderateScale(20) + moderateScale(44) + moderateScale(36)
const screenHeight = Dimensions.get('screen').height;

const socialMediaLinks = [
  'whatsapp.com',
  'telegram.org',
  'instagram.com',
  'zoom.us',
  'meet.google.com',
  'facebook.com'
];
var uniTabIndex;

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental)
  UIManager.setLayoutAnimationEnabledExperimental(true);

export default class Home extends React.Component {
  static contextType = OverlayContext;
  constructor(props) {
    super(props);
    isAllProcessCompleted = false;
    justLaunched = true;
    multiUrlsList = [];
    multiurlItemData = {};
    localScreenState = "active";
    isModalActive = false;
    isFirstTime = true;
    shouldFocusOnHome = true;
    isBookmarkVisible = false;
    this.recentOrderIdentifier = ''
    this.dealyRefiner = false
    this.checkifUserProfileAPIUpdated
    this.isDeeplinkExecuted = false;
    this.shouldCheckVPN = null;
    this.shouldStartProcess = true;
    this.openAccessAvailable = false;
    this.SAMLLoginFLow = false
    // set navigation object so that it can be used in other class
    setInterval(() => {
      if (varProvider.lastToken) {
        analyticsProvider.logAnalyticsJson('SessionLog', { "token": MD5.MD5(varProvider.lastToken) })
      }
    }, 60000);
    navProvider.setTopLevelNavigator(props.navigation);

    isBottomSheetCollapsed = true;

    this.state = {
      userBookmarkList: [],
      refresh: false,
      reloadSDUI: false,
      isFocused: false,
      suggestRefresh: false,
      searchConfigRefresh: false,
      selectedSearchConfigPath: imageJson.google_icon,
      logoUrl: imageJson.placeholder_logo,
      coverUrl: imageJson.placeholder_cover,
      asList: [],
      articleLoading: true,
      updateAppModal: false,
      brandCoverType: baseCoverType,
      displayRecentlySaved: baseRecentlySaved,
      showGuide: false,
      isConnected: connection.isConnectedFun(),
      sessionTerminateModal: false,
      verificationModal: false,
      verifyingEmail: false,
      isSecondVerification: false,
      shakeAnimation: false,
      isVPNConfigAccepted: true, //default value is being kept as true for not graying out bookmarks before checking actual state of vpn
      isVPNOptional: true, //default value is kept as true for not graying out bookmarks before checking acutal state
      showUserStatusInfo: false, // defalut value is kept as false so that if user status is approved then it wont show the woarning msg
      showFlashMsg: false,
      showReadPopup: false,
      showbanner: true,
      showRefreshBar: false,
      acceptTermsModal: false,
      isScrollable: true,
      isLibraryVisible: false,
      isBookmarksVisible: false,
      deleteBookmarkModal: false,
      moveToCollectionOpen: false,
      makeSearchInputFocusable: false,
      isMicVisible: true,
      openUniversalSearch: false,
      componentYaxis: [],
      scrollYaxis: 0,
      scroll: false,
      isLinkLoading: false,
      contentDescOpen: false,
      isBookmarkLoading: true,
      isLiboading: true,
      showBookmarkOnboarding: false,
      showSavedArticlesOnboarding: false,
      isScrolling: false,
      voiceSearchGuide: false,
      textSearchGuide: false,
      searchEngineGuide: false,
      recentOrderModal: false,
      badgeCount: 0,
      favoriteArticle: false,
      markAsRead: false,
      addTagList: false,
      callbackCollection: false,
      UCSelectionModal: false,
      showOpenAccessContentGuide: false,
      showStartProcessModal: false,
      renderbottomsheet: true,
      sessionTerminatefromPrefix: false,
    }
    flashMsgList = [];
    bannerList = [];
    articleList = [];
    dismissedFlashAnn = [];
    searchConfigList = [];
    addBookmarkMode = false;
    policyAccepted = false;
    let currentVersionName = DeviceInfo.getVersion();
    // get versionName using split if it is "dev" or "rc" build e.g: 1.3.0-dev01 should return 1.3.0
    currentVer = currentVersionName ? currentVersionName.split("-")[0] : currentVersionName;
    alreadyLoaded = true;
    varProvider.isPDFOpen = false;
    varProvider.isArticleOpen = false;
    addVPNPopup = false;
    uniTabIndex = null;
    this.prefixInsitituteID;
    this.autoRedirectEveryTime;
    this.openAccessArticleVisible = false
    this.openAccessArticleTimer;
    this.initialOpenAccessTimer;
    this.keyboardDidShowListener;
    this.keyboardDidHideListener;
    this.isPrefixByPass;
    this.isPrefixContentAvaible;
    this.preventStepperFromClossing;
    this.autoRedirectURL;
    this.isSDUILoaded = false;
    this.initActionSheetList();
    this.membershipExpiryDate = "";
    this.onFocus = this.onFocus.bind(this);
    this.onBlur = this.onBlur.bind(this);
    this.callbackAddTag = this.callbackAddTag.bind(this);
    this.callbackCollection = this.callbackCollection.bind(this);
    this.callbackRead = this.callbackRead.bind(this);
    this.callbackDeleteArticle = this.callbackDeleteArticle.bind(this);
    this.callbackLoadLink = this.callbackLoadLink.bind(this);
    this._handleSpotlight = this._handleSpotlight.bind(this);
    this.openHelp = this.openHelp.bind(this);
    this.openNotification = this.openNotification.bind(this);
    this.favoriteArticle = this.favoriteArticle.bind(this);
    this.openModal = this.openModal.bind(this);
    this.onOpenWithExternalView = this.onOpenWithExternalView.bind(this);
    this.hideBottomSheet = this.hideBottomSheet.bind(this)
    this.changeScrollEvent = this.changeScrollEvent.bind(this)
    this.initMaxHeight = this.initMaxHeight.bind(this);
    this._handleOpenURL = this._handleOpenURL.bind(this);
    this.openVpnInfo = this.openVpnInfo.bind(this);
    this.openVpnInfoBanner = this.openVpnInfoBanner.bind(this);
    this.callbackVpnInfo = this.callbackVpnInfo.bind(this);
    this.openDynamicViewScreen = this.openDynamicViewScreen.bind(this);

    this.bottomSheetRef = React.createRef();
    this.bottomSheetScrollRef = React.createRef();
    this.addTags = this.addTags.bind(this);
    this.closeDeleteBookmarkModal = this.closeDeleteBookmarkModal.bind(this)
    varProvider.currentScreen = screenNames.Home;
    componentMapping = {
      row: () => View,
      col: () => View,
      "flexi-card-grid": this.renderFlexiCardGrid,
      "card-grid": this.renderCardGrid,
      "icon-grid": this.renderIconGrid,
      "image-card-grid": this.renderImgGrid,
      "announcement-banner-list": this.renderBannerView,
      "banner-list": this.renderSDUIBannerView,
      "recently-saved-article-list": this.renderSavedArticle,
      "user-bookmark": this.renderBookMarkView,
      "recently-ordered-article": this.renderOrderHistory,
      "open-access-article-list": this.renderOpenAccessArticle,
      "html-content-card": this.renderHTMLContent,
    };
    modalMapping = {
      "VerifyEmail": this.openVerifyEmail,
      "OnBoardingStepper": this.showStartProcessModal,
      "Force": this.openForce,
      "FlashAnn": this.openFlashAnn,
      "showSavedBookmarkList": this.bookmarkSave,
      "showSavedArticleList": this.showArticleGuide,
      "showTextsearch": this.showTextsearch,
      "showVoiceSearch": this.showVoiceSearch,
      "showSearchEngineChange": this.showSearchEngineChange,
      "showOpenAccessContent": this.showOpenAccessContent
    };
  }


  bookmarkSave = (val) => {
    if (val) {
      this.setState({ showBookmarkOnboarding: true })
    } else {
      this.setState({ showBookmarkOnboarding: false })
    }

  }
  showOpenAccessContent = (val) => {
    if (val) {
      this.setState({ showOpenAccessContentGuide: true })
    } else {
      this.setState({ showOpenAccessContentGuide: false })
    }

  }
  showArticleGuide = (val) => {
    if (val && isBottomSheetCollapsed && (!this.state.isFocused && !varProvider.isUniversalSearchActive && this.state.isScrollable)) {
      this.setState({ showSavedArticlesOnboarding: true })
    } else {
      isModalActive = false;
      varProvider.currentGuideActiveId = "";
      this.setState({ showSavedArticlesOnboarding: false })
    }

  }

  showBookmarkGuide() {
    onboardingprovider.modifiedGuideState({ isShown: true, screenName: screenNames.Home })
  }

  showTextsearch = (val) => {
    if (val) {
      this.setState({ textSearchGuide: true })
      this.setState({ voiceSearchGuide: false })
      this.setState({ searchEngineGuide: false })
    } else {
      this.setState({ textSearchGuide: false })
    }
  }
  showVoiceSearch = (val) => {
    if (val) {
      this.setState({ voiceSearchGuide: true })
      this.setState({ textSearchGuide: false })
      this.setState({ searchEngineGuide: false })
    } else {
      this.setState({ voiceSearchGuide: false })
    }
  }
  showSearchEngineChange = (val) => {
    if (val) {
      this.setState({ searchEngineGuide: true })
      this.setState({ voiceSearchGuide: false })
      this.setState({ textSearchGuide: false })
    } else {
      this.setState({ searchEngineGuide: false })
    }
  }

  callBacktoDissmiss = (props) => {
    if (varProvider.appState == "active" && localScreenState == "active") {
      varProvider.currentGuideActiveId = "";
      setProvider.onBoardingGuideShown(props)

      switch (props) {
        case "showTextsearch":
          this.setState({ textSearchGuide: false });
          break;
        case "showVoiceSearch":
          this.setState({ voiceSearchGuide: false });
          break;
        case "showSearchEngineChange":
          this.setState({ searchEngineGuide: false });
          break;
        case "showSavedArticleList":
          this.setState({ showSavedArticlesOnboarding: false });
          break;
        case "showSavedBookmarkList":
          this.setState({ showBookmarkOnboarding: false });
          break;
        case "showOpenAccessContent":
          this.setState({ showOpenAccessContentGuide: false });
          break;
        default:
          break;
      }

      let postHogJson = {
        "id": props,
        "isSeen": true,
        "autoDismiss": false,
        "source": screenNames.Home
      };
      onboardingprovider.modifiedGuideState({ id: props, isShown: false, popModal: true, isOnBoardingGuide: true, screenName: screenNames.Home })
      analyticsProvider.logPosthogAnalyticsJson(posthogEvents.OnBoardingGuide, postHogJson);
    } else {
      varProvider.appState = "active";
      localScreenState = "active"
    }
  }

  openBrowserSearchBookmark = () => {
    const { navigate } = this.props.navigation;
    navigate("BrowserView", { url: varProvider.currentCountry.toLowerCase() === "china" ? config.chinaDefaultSearch : config.searchUrl, "addBookmarkMode": true, "isHome": true, callbackAddLink: this.callbackAddLink, "refScreen": screenNames.Home });
  }

  openUserCatGuide = (val) => {
    this.setState({ UCSelectionModal: val })
  }
  openForce = (val) => {
    this.setState({ updateAppModal: val })
  }
  openVpn = (val) => {
    this.setState({ permissionModal: val })
  }
  openFlashAnn = (val) => {
    this.setState({ showFlashMsg: val })
  }
  openVerifyEmail = (val) => {
    this.setState({ verificationModal: val })
  }
  showStartProcessModal = (val) => {
    this.setState({ showStartProcessModal: val })
  }

  loadtheme = (theme) => {
    let tempTheme = theme;
    tempTheme["$theme"] = apiProvider.generateUUID();
    const mergedTheme = { ...colors, ...tempTheme };
    EStyleSheet.build(mergedTheme);
    this.setState({ render: false }, () => this.setState({ render: true }));
  }

  showUpdateBarOrLoadSDUI = (data, firstTime, isFromInstituteSwitch, shouldRefresh) => {
    if (firstTime || isFromInstituteSwitch) {
      this.loadSDUIData(data, isFromInstituteSwitch)
    } else if (shouldRefresh && !this.state.showRefreshBar && !firstTime) {
      this.setState({ showRefreshBar: true });
    }
  }

  flattenSDUILayout = (config) => {
    return config.flatMap((item) => {
      if (typeof componentMapping[item.type] !== "undefined") {
        if (item.cols?.length > 1) {
          return this.flattenSDUILayout(item.cols); // Return the result of recursion
        } else if (item.rows?.length > 0) {
          return this.flattenSDUILayout(item.rows); // Return the result of recursion
        } else if (item.cols[0]?.content) {
          if (typeof componentMapping[item.cols[0].content.type] !== "undefined") {
            return [{ "type": item.cols[0].content.type, "props": item.cols[0].content }];
          }
        }
      } else if (item.type == "bottom-sheet" && item?.cols[0]?.content && typeof componentMapping[item?.cols[0]?.content?.type] !== "undefined") {
        return [{ "type": "bottom-sheet", "props": item.cols[0].content }];
      }
      return []; // Handle cases where no components are added
    });
  }

  loadSDUIData = async (data, isFromInstituteSwitch) => {
    if (data) {
      this.loadtheme(data.theme['color-pallete'])
      SDUIhomeLayout = this.flattenSDUILayout(data.layouts.home?.grid.rows)
      this.loadHomeJson(SDUIhomeLayout)
      this.setState({ reloadSDUI: false })
      this.getLibLinksOffline(false);
      if (data.metaData) {
        const overrideLogoUrl = data.metaData?.logo?.logoImageURL;
        const overrideCoverUrl = data.metaData?.cover?.coverImageURL;
        const isLogoContainerTransparent = data.metaData?.logo?.isLogoContainerTransparent;
        const logoContainerWidth = data.metaData?.logo?.logoContainerWidth;
        const logoWidth = data.metaData?.logo?.logoWidth;
        const profileLogoWidth = data.metaData?.logo?.profileLogoWidth;
        const profileLogoContainerWidth = data.metaData?.logo?.profileLogoContainerWidth;
        varProvider.overrideLogoUrl = overrideLogoUrl ? overrideLogoUrl : null
        varProvider.overrideCoverUrl = overrideCoverUrl ? overrideCoverUrl : null
        varProvider.isLogoContainerTransparent = isLogoContainerTransparent ? isLogoContainerTransparent : false
        varProvider.logoContainerWidth = logoContainerWidth && typeof logoContainerWidth == 'number' ? logoContainerWidth : undefined
        varProvider.logoWidth = logoWidth && typeof logoWidth == 'number' ? logoWidth : undefined
        varProvider.profileLogoWidth = profileLogoWidth && typeof profileLogoWidth == 'number' ? profileLogoWidth : undefined
        varProvider.profileLogoContainerWidth = profileLogoContainerWidth && typeof profileLogoContainerWidth == 'number' ? profileLogoContainerWidth : undefined
        this.autoRedirectEveryTime = data.metaData?.landingPageConfig?.autoRedirectEveryTime;
        this.autoRedirectURL = data.metaData?.landingPageConfig?.autoRedirectURL;

        homeProvider.getDefaultTriggerJson().then((defaultTriggersJson) => {
          if (defaultTriggersJson && defaultTriggersJson?.triggers) {
            defaultTriggers.triggers = defaultTriggersJson.triggers;
            // console.log('defaultTriggers home 1:', "=====", defaultTriggers);
          }
          if (data?.metaData?.chatbotconfig?.triggers) {
            if (data?.metaData?.chatbotconfig?.override) {
              defaultTriggers.triggers = data.metaData.chatbotconfig.triggers;
            } else {
              defaultTriggers.triggers = {
                ...defaultTriggers.triggers,
                ...data.metaData.chatbotconfig.triggers,
              };
            }
            // console.log('defaultTriggers home 2:==>', defaultTriggers);
          }
        }).catch((error) => {
          // console.log('defaultTriggers error :==>', error);
        });



        let deeplinkcheckprefix;
        if (varProvider.deepLinkUrl) {
          deeplinkcheckprefix = (commonFunProvider.extractValue(decodeURIComponent(varProvider.deepLinkUrl)).extractedUrl);
        }
        // new code
        if (this.autoRedirectEveryTime && this.autoRedirectURL) {
          if (deeplinkcheckprefix && !deeplinkcheckprefix?.includes(env.DEEPLINK_URL)) {
            varProvider.autoRedirectURL = "";
          } else {
            varProvider.autoRedirectURL = this.autoRedirectURL;
          }
          await AsyncStorage.setItem("isLandingPageAlreadySeen", JSON.stringify(false))
        } else if (!this.autoRedirectEveryTime && varProvider.autoRedirectURL == "" && varProvider.justLoggedIn) {
          varProvider.justLoggedIn = false;
          if (varProvider.deepLinkUrl) {
            varProvider.autoRedirectURL = "";
          } else {
            varProvider.autoRedirectURL = this.autoRedirectURL;
          }
          await AsyncStorage.setItem("isLandingPageAlreadySeen", JSON.stringify(true))
        }
        this.isSDUILoaded = true;
        this.updateCheckedValueForAddedItem()
      }
      if (!varProvider.autoRedirectURL && !varProvider.deepLinkUrl) {
        this._getContent();  //Getting URL from clipboard
      }
    }
    if (isFromInstituteSwitch == true && isAllProcessCompleted) {
      this.bannerFlashAnnouncements()
    }
  }

  executeDeeplink = () => { //fun to check first accept tearms then run 
    if (varProvider.autoRedirectURL) {
      this.getRedirectUrl(varProvider.autoRedirectURL)
    } else {
      this.handleInitAppLink() // handle deeplink when app started with deep link
    }
  }
  refreshSDUILayout = () => {
    this.setState({ showRefreshBar: false, reloadSDUI: true });
    sduiDataProvider.checkSDUIJson(true, true)
  }



  componentDidMount() {
    varProvider.isLoggedOut = false;
    this.setState({ reloadSDUI: true })
    this.checkUserStatus();
    this.fetchUserInterest(); // initially fetch user interest list so that we can check in openAccessContent widget 
    this.getAppSettings(true);
    this.getHomeLayoutSettings();
    onboardingprovider.setIntractiveGuide();
    RNRefinerEventEmitter.addListener('onClose', (event) => {
      isModalActive = false
      setTimeout(() => {
        if (varProvider.homePopups.length > 0 && !isModalActive) {
          onboardingprovider.modifiedGuideState({ isShown: true, screenName: screenNames.Home })
        }
      }, 500);
    });
    RNRefinerEventEmitter.addListener('onBeforeShow', (event) => {
      isModalActive = true
    });
    sduiObserver = varProvider.sduiObserver.subscribe((data) => {
      SDUIhomeLayoutData = data.json;
      let shouldRefresh = data.isNew;
      this.showUpdateBarOrLoadSDUI(SDUIhomeLayoutData, justLaunched, data?.isInstituteSwitch, shouldRefresh);
      justLaunched = false;
      setTimeout(() => {
        posthogAsync.reloadFeatureFlags();
        setProvider.checkMaintenance();
      }, 4500)
    })

    chatBotTriggerObserver = varProvider.chatBotTriggerObserver?.subscribe((data) => {
      if ((data.question && !data.userPrompt && !data.reset) || data.userClicked) {
        const { navigate } = this.props.navigation;
        navigate('AIChatBot', { "data": data, VPNConfigured: this.state.isVPNConfigAccepted });
      }
    });

    checkArrayForModal = varProvider.checkArrayForModal?.subscribe((data) => {
      if (data.isBackground) {
        this.forceGuidestate(true)
      } else if (data.hideGuide) {
        if (data.fromScreen == screenNames.Home) {
          // do nothing 
        }
        else {
          localScreenState = "background"
          this.forceGuidestate(false)
        }
      } else {
        if (!data.isModalActive && data.isModalActive != undefined) {
          isModalActive = false
        }
        if (!isModalActive && varProvider.currentScreen === screenNames.Home) {
          if (varProvider.homePopups.length > 0) {
            for (var i = 0; i < varProvider.guidestates.length; i++) {
              if (varProvider.homePopups.includes(varProvider.guidestates[i].id) && varProvider.guidestates[i].isShown == false) {
                if (typeof modalMapping[varProvider.guidestates[i].id] !== "undefined") {
                  try {
                    modalMapping[varProvider.guidestates[i].id](true)
                    isModalActive = true
                  } catch (error) {
                  }
                  break;
                }

              }
              else if (!(varProvider.homePopups.includes(varProvider.guidestates[i].id)) && varProvider.guidestates[i].isShown == false) {
                break;
              }
            }
          }
          else if (this.areAllShown()) {
            let pri = null
            for (let i = 0; i < varProvider.onBoardingHomeGuideVar?.length; i++) {
              const guide = varProvider.onBoardingHomeGuideVar[i];
              if (pri == null || pri == guide.priority) {

                if ((guide.id == "showSavedBookmarkList" && isBookmarkVisible && !this.state.isFocused)
                  || (guide.id == "showSavedArticleList" && existBottomsheet && !this.state.recentOrderModal && !this.state.isFocused && !varProvider.isUniversalSearchActive && this.state.isScrollable)
                  || (guide.id == "showSearchEngineChange" && searchConfigList?.length > 1 && this.state.isVPNConfigAccepted)
                  || ((guide.id == "showTextsearch" || guide.id == "showVoiceSearch") && this.state.isVPNConfigAccepted)
                  || (guide.id == "showOpenAccessContent" && this.openAccessArticleVisible && !this.state.isFocused)) {
                  if (guide.screenName === screenNames.Home && isBottomSheetCollapsed) {
                    setTimeout(() => {
                      if (typeof modalMapping[guide.id] !== "undefined") {
                        if (varProvider.currentScreen == screenNames.Home && !isModalActive) {
                          try {
                            modalMapping[guide.id](true)
                            varProvider.currentGuideActiveId = guide;
                            isModalActive = true;
                          } catch (error) {
                          }
                        }
                      }
                    }, guide.delayTimer)
                  }
                  break;
                } else {
                  pri = guide.priority
                }
              } else {
                break
              }
            }
          }
        }
      }
    })

    this.checkifUserProfileAPIUpdated = varProvider.checkifUserProfileAPIUpdated?.subscribe((data) => {
      this.bannerFlashAnnouncements()
      this.initStartProcess()
      this.checkifUserProfileAPIUpdated?.unsubscribe();
    })


    varProvider.isHomeTabChanged = false;
    if (Platform.OS === 'ios') {
      NativeReachabilityModule.checkIfVPNConnected();
      connectionListener = NativeReachabilityModule.eventEmitter.addListener('VPNConnectionEvent', (event) => {
        // console.log("received vpn connection event on react native side");
        setTimeout(() => {
          if (!notificationData) this.setLoadingVPN(false)
        }, 1000);
      });
    }
    // else {
    //   const eventEmitter = new NativeEventEmitter(NativeModules.VPNModule);
    //   this.eventListener = eventEmitter.addListener('VPNConnectionEvent', (event) => {
    //     //console.log("received vpn connection event on react native side");
    //     setTimeout(async () => {
    //       let showDNSInScreens = ["DATABASE", "EBOOK", "JOURNAL", "Content", "Home"];
    //       if (!notificationData) this.setLoadingVPN(false);
    //       if (showDNSInScreens.includes(varProvider.currentScreen)) {
    //         let isPrivateDNSModeOn = await VPNModule.isPrivateDNSMode();
    //         // console.log("isPrivateDNSModeOn", isPrivateDNSModeOn)
    //         if (!isRedmiY2Device) {
    //           this.setState({ privateDNSSetting: isPrivateDNSModeOn });

    //         }
    //         if (isPrivateDNSModeOn) {
    //           varProvider.userSteps[4].completed = false;
    //           varProvider.guidestates[2].isShown = false;
    //           this.updateCheckedValueForAddedItem("VPN")
    //         }
    //         if (!isPrivateDNSModeOn) {
    //           varProvider.userSteps[4].completed = true
    //           const areAllStepsChecked = varProvider.userSteps.every(step => step.isChecked === true);
    //           const anyNotCompleted = varProvider.userSteps.some(step => step.completed === false);
    //           if (areAllStepsChecked && !anyNotCompleted) {
    //             this.onCloseStepperModal()
    //           }
    //         }
    //         if (isPrivateDNSModeOn) {
    //           this.logDNSEvent();
    //         }
    //       }
    //     }, 1000);
    //   });
    // }
    varProvider.currentScreen = screenNames.Home;
    if (connection.isConnectedFun()) {
      // this.changeInPPTOS(); // To check wether privacy policy and TOS is updated or not
      this.getAppVersions(false); //updating doiJS and scrapperJS for remote to document Dir
      // jaProvider.cacheJournalArticles(); // Saving journal article list to sqlite
    }
    this.getCoverLogoOffline();
    this.getSearchConfigOffline(); // get search config list from sqlite and display on the home screen

    this.startArticleObservation();
    this.getRecentArticle();
    this.getSelectedDefaultView();
    this.checkAndFetchDisableDomain(); // get list of domains for which bookmark and article save button should be disabled in in-app-browser
    this.initMaxHeight();
    this.dimensionEventListner = Dimensions.addEventListener("change", this.initMaxHeight);
    connection.orientationLockForMobile();
    this.linking = Linking.addEventListener('url', this._handleOpenURL); // handle deeplink url case
    this.appState = AppState.addEventListener('change', this._handleAppStateChange);
    BackHandler.addEventListener('hardwareBackPress', this.handleBackPress);
    Orientation.addDeviceOrientationListener(this._onOrientationDidChange);
    this.checkWebHookStatus() // check if user is blocked by insititute 
    if (Platform.OS == "ios") {
      SearchIndexManager.eventEmitter.addListener('SpotlightActivity', this._handleSpotlight);
    }
    this._unsubscribe = this.props.navigation.addListener('focus', () => {
      if (shouldFocusOnHome) {
        this.isFocused();
      }
      else {
        shouldFocusOnHome = true
      }
    });
    checkIfMaintenanceObserver = varProvider.checkIfMaintenanceEnabled.subscribe((data) => {
      if (data.isMaintenance) {
        this.props.navigation.navigate('Maintenance', { "refScreen": varProvider.currentScreen });
      }
    })

    varProvider.connectionObserver.subscribe(() => {
      asList[2].isGrayedOut = connection.isConnectedFun() ? false : true
      this.setState({ isConnected: connection.isConnectedFun(), asList: asList });
      if (connection.isConnectedFun()) {
        if (!varProvider.isSyncInProgress) {
          dataProvider.initSync();
        }
      }
    });
    // subscribe to modalClosedObserver to take appropriate action for deeplink after closing all modal
    modalObserver = varProvider.modalClosedObserver.subscribe((data) => {
      // Here all deeplinks are handled for case when app is already in active/open but, received deeplink event
      if (data.home || homeProvider.screenNameCheckForDeepLink()) {
        this.deepLinkUrlHandle();
      }
    })
    observableObject = varProvider.notificationObserver.subscribe((resJson) => {
      this.setState({ showFlashMsg: false })
      closeFlag = 'openNotificationData';
      notificationData = resJson?.notification;
      openFlash = true;
      setTimeout(() => {
        if (Platform.OS == 'ios' && notificationData?.payload && resJson.openFrom == 'foreground') {
          this.hideVPNLoadingModal();
        }
      }, 400);
      if (Platform.OS == 'android' && notificationData && resJson.openFrom == 'foreground') {
        setTimeout(() => {
          currentAppState = 'active';
          this.hideVPNLoadingModal();
        }, 800);
      }
    });

    if (Platform.OS == "android") {
      this.redmiY2DNS();
    }


    homeVPNObserver = varProvider.vpnObserver.subscribe(async (res) => {
      const shouldCheckVPN = await conProvider.useShouldCheckVPNFlag();
      if (!shouldCheckVPN || shouldCheckVPN && varProvider.allowUserstoManageValue) {
        this.setState({ permissionModal: false, isVPNConfigAccepted: true })
        if (!res && varProvider.VPNShownFirstTime && !this.dealyRefiner) {
          varProvider.vpnDefaultStatus = "OFF";
          AsyncStorage.setItem("vpnDefaultStatus", "OFF");
          this.stopPrefixFlow();
        }
      } else {
        if (res) {
          this.setState({ permissionModal: false });
        }
        if (!res && varProvider.VPNShownFirstTime && !this.dealyRefiner) {
          this.stopPrefixFlow();
        }
        this.setState({ isVPNConfigAccepted: res });
      }
    });

    let processedIds = new Set();
    announcementObserver = varProvider.flashBannerObserver.subscribe((resJson) => {
      this.getNotificationBadge()
      if (resJson.updateReadStaus) {
        if (resJson.displayType == "DISPLAY_DIALOG") {
          for (var i = 0; i < flashMsgList.length; i++) {
            if (flashMsgList[i].id == resJson.id) {
              const updatedFlashMsgList = flashMsgList.filter((_, index) => index !== i);
              flashMsgList = updatedFlashMsgList
              // flashMsgList.splice(i, 1);
              break;
            }
          }
        }
        else if (resJson.displayType == "DISPLAY_BANNER") {
          for (var i = 0; i < bannerList.length; i++) {
            if (bannerList[i].id == resJson.id) {
              bannerList.splice(i, 1);
              break;
            }
          }
        }
        this.setState({ refresh: !this.state.refresh });
      } else {
        const currentId = Platform.OS === 'android' ? resJson.notification?.annId : resJson.data?.aps?.annId;
        if (processedIds.has(currentId)) {
          return;
        }
        processedIds.add(currentId); //took set variable due to multiple(2 times)fg notification issue in iOS 18 beta
        let tempJson = { "id": currentId };
        let tempArray = {};
        notProvider.getAnnouncementData(tempJson).then((data) => {
          if (data?.length > 0) {
            tempArray["id"] = data[0]["id"];
            tempArray["annId"] = data[0]["announcement"]["id"];
            tempArray["title"] = data[0]["announcement"]["title"];
            tempArray["description"] = data[0]["announcement"]["description"];
            tempArray["callToAction"] = data[0]["announcement"]["callToAction"];
            tempArray["announcementImage"] = data[0]["announcement"]["announcementImage"];
            if (data[0]["announcement"]["displayType"] == "DISPLAY_BANNER") {
              bannerList.push(tempArray);
            } else if (data[0]["announcement"]["displayType"] == "DISPLAY_DIALOG") {
              const updatedFlashMsgList = []
              for (var i = 0; i < flashMsgList.length; i++) {
                updatedFlashMsgList.push(flashMsgList[i])
              }
              updatedFlashMsgList.unshift(tempArray);
              flashMsgList = updatedFlashMsgList;
            }
            if (varProvider.currentScreen === screenNames.Home) {
              this.setState({ refresh: !this.state.refresh });
              // make true guide states for flash message
              const FlasPos = varProvider.guidestates?.findIndex(e => e.id == "FlashAnn");
              varProvider.guidestates[FlasPos].isShown = false;
              onboardingprovider.modifiedGuideState({ id: "FlashAnn", isShown: false, popModal: false, screenName: screenNames.Home })
            }
          }
        })
      }
    })

    // fetch proxy related information
    storageProvider.getItem("instituteProxyIP").then((ipValue) => {
      varProvider.instituteProxyIP = ipValue ? ipValue : "";
    });
    storageProvider.getItem("instituteProxyPort").then((portValue) => {
      varProvider.instituteProxyPort = portValue ? Number(portValue) : 0;
    });
    storageProvider.getItem("instituteProxyHost").then((hostValue) => {
      varProvider.instituteProxyHost = hostValue;
    });
    storageProvider.getItem("whitelistedDomain").then((whiteValues) => {
      if (whiteValues) {
        varProvider.whiteListedDomainList = whiteValues;
      }
    });
    AsyncStorage.getItem("instituteId").then((instituteId) => {
      varProvider.currentInstituteId = instituteId;
    });
    AsyncStorage.getItem("instituteName").then((instituteName) => {
      varProvider.currentInstituteName = instituteName;
    });

    // initialize analytics json
    analyticsProvider.initAnalyticsJson(true).then(() => {
      // fetch all analytics event that has been stored in file from native files and insert it into sqlite for further process
      this.readAnalyticsLogFile().then(() => {
        this.logScreenViewEvent()
      });
    });

    homeProvider.deleteCachedDir();

    badgeCountObserver = varProvider.badgeCountObserver.subscribe((resJson) => {
      if (varProvider.currentScreen == screenNames.Home) {
        this.getNotificationBadge();
      }
    });

    toggleAICurateObserver = varProvider.toggleAICurateObserver?.subscribe((resJson) => {
      if (resJson && resJson.toggleAPIData) {
        cardGridData['OPEN_ACCESS_ARTICLE'] = JSON.parse(resJson.toggleAPIData);
      }
    });

    IDPValidateObserver = varProvider.IDPValidateObserver?.subscribe((resJson) => {
      if (resJson && resJson.url) {
        this.checkingVerfificationSessionIDP(resJson.url);
      }
    });


  }

  areAllShown = () => {
    for (var i = 0; i < varProvider.guidestates.length; i++) {
      if (varProvider.guidestates[i].id != "FlashAnn" && !varProvider.guidestates[i].isShown) {
        return false;
      }
    }
    return true;
  }

  componentWillUnmount() {
    this.dimensionEventListner?.remove();
    this.appState?.remove();
    this.linking?.remove();
    if (this._unsubscribe) {
      this._unsubscribe();
    }
    modalObserver?.unsubscribe();
    homeVPNObserver?.unsubscribe();
    sduiObserver?.unsubscribe();
    checkIfMaintenanceObserver?.unsubscribe();
    this.eventListener?.remove();
    BackHandler.removeEventListener('hardwareBackPress', this.handleBackPress);
    observableObject?.unsubscribe();
    announcementObserver?.unsubscribe();
    bookmarkObserver?.unsubscribe();
    badgeCountObserver?.unsubscribe();
    checkArrayForModal?.unsubscribe();
    chatBotTriggerObserver?.unsubscribe();
    toggleAICurateObserver?.unsubscribe();
    IDPValidateObserver?.unsubscribe();
    Orientation.removeDeviceOrientationListener(this._onOrientationDidChange);
  }



  // checking the user status to display the appropriate msg on the user status warning box.
  checkUserStatus = () => {
    AsyncStorage.multiGet(["userStatus", "instituteName", "expiry"]).then((data) => {
      lastUserStatus = data[0][1];
      let instituteName = data[1][1];
      let membershipExpiryDate = data[2][1];
      varProvider.currentUserStatus = lastUserStatus ? lastUserStatus : varProvider.currentUserStatus;
      switch (varProvider.currentUserStatus) {
        case 'EXPIRED': userStatusInfoText = { "title": translate("USER_ACCOUNT_EXPIRED_ERROR_TITLE", { instituteName: instituteName }), "desc": translate("USER_ACCOUNT_EXPIRED_E_RESOURCE_ERROR_DESCRIPTION") };
          break;

        case 'ARCHIVED': userStatusInfoText = { "title": translate("USER_ACCOUNT_ARCHIVED_ERROR_TITLE", { instituteName: instituteName }), "desc": translate("USER_ACCOUNT_ARCHIVED_E_RESOURCE_ERROR_DESCRIPTION") };
          break;

        case 'BLOCKED': userStatusInfoText = { "title": translate("USER_ACCOUNT_BLOCKED_ERROR_TITLE", { instituteName: instituteName }), "desc": translate("USER_ACCOUNT_BLOCKED_E_RESOURCE_ERROR_DESCRIPTION") };
          break;

        case 'REJECTED': userStatusInfoText = { "title": translate("USER_ACCOUNT_REJECTED_ERROR_TITLE", { instituteName: instituteName }), "desc": translate("USER_ACCOUNT_REJECTED_E_RESOURCE_ERROR_DESCRIPTION") };
          break;

        case 'PENDING': userStatusInfoText = { "title": translate("USER_ACCOUNT_PENDING_ERROR_TITLE", { instituteName: instituteName }), "desc": translate("USER_ACCOUNT_PENDING_E_RESOURCE_ERROR_DESCRIPTION") };
          break;

        case 'REVOKED': userStatusInfoText = { "title": translate("USER_ACCOUNT_REVOKED_ERROR_TITLE", { instituteName: instituteName }), "desc": translate("USER_ACCOUNT_REVOKED_E_RESOURCE_ERROR_DESCRIPTION") };
          break;

        default: userStatusInfoText = "";
      }
      let remainingMembershipHours = membershipExpiryDate ? homeProvider.checkRemainingMembershipHours(membershipExpiryDate) : "";
      let remainingMembershipDays = membershipExpiryDate ? homeProvider.checkRemainingMembershipDays(membershipExpiryDate) : "";
      this.membershipExpiryDate = membershipExpiryDate;
      if (varProvider.currentUserStatus) {
        if (membershipExpiryDate && varProvider.currentUserStatus == "APPROVED" && remainingMembershipDays < 15) {
          if (remainingMembershipHours < 24) {
            userStatusInfoText = { "title": translate("USER_ACCOUNT_EXPIRED_IN_TODAY_ERROR_TITLE", { instituteName: instituteName }) };
          } else {
            userStatusInfoText = {
              "title": translate("USER_ACCOUNT_EXPIRED_IN_SOME_DAYS_ERROR_TITLE",
                {
                  instituteName: instituteName,
                  remainingMembershipDays: remainingMembershipDays,
                  dayCount: remainingMembershipDays == 1 ? translate("DAY") : translate("DAYS")
                })
            };
          }
          this.setState({ showUserStatusInfo: true })
        } else {
          this.setState({ showUserStatusInfo: varProvider.currentUserStatus === "APPROVED" || varProvider.currentUserStatus === "" ? false : true })
        }
      }
    });
  }

  // to fetch analytics event that has been stored in log file from native files and insert it into sqlite for further process
  readAnalyticsLogFile() {
    return new Promise(async (resolve) => {
      var filePath;
      if (Platform.OS == "ios") {
        filePath = await SearchIndexManager.getDocumentPath() + "/logs.log";
      } else {
        filePath = RNFetchBlob.fs.dirs.DocumentDir + "/logs.log";
      }

      RNFetchBlob.fs.readFile(filePath).then((data) => {
        if (data.length > 0) {
          var eventArray = data.trim().split("\n");
          var jsonArray = [];
          var eventJson = {};
          var device = varProvider.analyticsJson["device"];
          var platform = varProvider.analyticsJson["platform"];
          var appVersion = varProvider.analyticsJson["appVersion"];
          var deviceId = varProvider.analyticsJson["deviceId"];
          for (var i = 0; i < eventArray.length; i++) {
            if (eventArray[i] && eventArray[i].trim()) {
              eventJson = JSON.parse(eventArray[i].trim());
              var paramJson = eventJson["params"];
              for (var key in paramJson) {
                if (typeof (paramJson[key]) != "string") {
                  paramJson[key] = "";
                }
              }
              eventJson["params"] = paramJson;
              eventJson["device"] = device;
              eventJson["platform"] = platform;
              eventJson["token"] = varProvider.lastToken;
              eventJson["appVersion"] = appVersion;
              eventJson["deviceId"] = deviceId;
              jsonArray.push(JSON.stringify(eventJson));
            }
          }
          analyticsProvider.insertAnalyticsSql(jsonArray).then(() => {

          });
          //TODO: Uncomment for Production
          RNFetchBlob.fs.writeFile(filePath, "");
        }
        resolve();
      }).catch(() => {
        resolve();
      });
    });
  }

  handleBackPress = () => {
    if (this.state.isFocused || varProvider.isLocalSearchActive || varProvider.isUniversalSearchActive) {
      searchText = "";
      this.onBlur();
      return true;
    } else {
      return false;
    }
  }

  // event when this screen gets focused
  isFocused() {
    if (forceVPNExternalUrl) {
      varProvider.userSteps[4].completed = false;
      varProvider.userSteps[4].isChecked = false;
    }
    varProvider.isLocalSearchActive = false;
    varProvider.contentClicked = false; //load vpn banner shake animation when user clicked library items and vpn is not connected
    if (varProvider.isHomeTabChanged) {
      this.loadHomeJson(SDUIhomeLayout);
    }

    varProvider.currentScreen = screenNames.Home;
    AsyncStorage.getItem("homeUpdate").then((value) => {
      let isTabChanged = varProvider.isHomeTabChanged;
      if (value == "true") {
        AsyncStorage.setItem("homeUpdate", "false");
        libBookmarkList = []
        userBookmarkList = []
        this.setState({
          coverUrl: imageJson.placeholder_cover,
          logoUrl: imageJson.placeholder_logo,
        });
        varProvider.coverUrl = imageJson.placeholder_cover
        varProvider.logoUrl = imageJson.placeholder_logo
        this.getAppSettings(true);
        this.getRecentArticleAgain();
      } else {
        if (varProvider.isHomeTabChanged) {
          varProvider.isHomeTabChanged = false;
          //don't call when component will mount called
          if (!alreadyLoaded) {
            this.getRecentArticleAgain();
            this.getBookmarkLinksAgain();
            this.getAppSettings(false);
            if (lastUserStatus != varProvider.currentUserStatus) {
              this.getCoverLogoOffline();
              lastUserStatus = varProvider.currentUserStatus;
            }
          }
          this.checkUserStatus();
        }
      }
      alreadyLoaded = false;
      if (isTabChanged) {
        this.logScreenViewEvent();
      }
    });
    this.getNotificationBadge();
    this.checkWebHookStatus() // check if user is blocked by insititute 
    if (openFlash) {
      this.showFlashMsg();
    }
    this.setState({ showbanner: true });
    this.getBrowserAlertState();

    isModalActive = false; // we have set false due to when dismiss announcement data from notification,need to run checkarray and flash msg 
    varProvider.activeScreen = screenNames.Home;
    localScreenState = "active";
    if (varProvider.homePopups?.includes("OnBoardingStepper")) {
      let posonBoard = varProvider.homePopups?.findIndex(e => e === "OnBoardingStepper");
      if (posonBoard != -1) {
        varProvider.homePopups.splice(posonBoard, 1);
      }
    }
    if (varProvider.isOAEnabled && (!varProvider.isSubFieldSelected || !varProvider.isProfessionSelected)) {
      this.checkForUserProfiling()
    } else {
      this.updateCheckedValueForAddedItem()
    }
    if (forceVPNExternalUrl && !varProvider.isHomeTabChanged) { //bp case vpn popup not showing
      this.checkIfVPNCreated()
    }
    connection.orientationLockForMobile();
    forceVPNExternalUrl = false;
  }

  async prepareDisableDomain(disableJson) {
    varProvider.saveDisableListArr = disableJson.saveDisableList;
    varProvider.bookmarkDisableListArr = disableJson.bookmarkDisableList;
  }

  // to fetch list of domains from s3 for which bookmark and article saving button should be disabled in in-app-browser
  async checkAndFetchDisableDomain() {
    //get disable domains json from async storage
    var localJsonStr = await AsyncStorage.getItem("disableDomainsJson");
    if (localJsonStr) {
      this.prepareDisableDomain(JSON.parse(localJsonStr));
      //fetch md5 hash of remote file content via head request
      var remoteRes = await homeProvider.makeHeadRequestS3(config.saveDisableDomainUrl);
      var remoteHash = remoteRes["headers"]["map"]["etag"];
      remoteHash = remoteHash.replace(/['"]+/g, '');
      //get md5 hash of local content
      var localHash = MD5.MD5(localJsonStr);
      //if local and remote hash does not match then download the content again and save it in async storage
      if (localHash != remoteHash) {
        this.downloadAndSaveJson();
      }
    } else {
      this.downloadAndSaveJson();
    }
  }

  async downloadAndSaveJson() {
    var remoteJson = await homeProvider.makeGetRequestS3(config.saveDisableDomainUrl);
    AsyncStorage.setItem("disableDomainsJson", JSON.stringify(remoteJson));
    this.prepareDisableDomain(remoteJson);
  }

  // to check and configure vpn
  async checkIfVPNCreated() {
    const shouldCheckVPN = await conProvider.useShouldCheckVPNFlag();
    this.shouldCheckVPN = shouldCheckVPN;
    if (shouldCheckVPN) {
      if (!initIsVPNConfigured) {
        if (Platform.OS == "ios") {
          var isVpnCreated = await NativeReachabilityModule.checkIfVPNCreated();
          varProvider.isVPNConfigured = isVpnCreated;
          if (isVpnCreated) {
            AsyncStorage.getItem("isVPNLogged").then((isLogged) => {
              if (isLogged != "true") {
                analyticsProvider.logVPNEvent(true);
                AsyncStorage.setItem("isVPNLogged", "true");
              }
            });
            conProvider.updateProxyDetailsForIos(false);
            this.setState({ isVPNConfigAccepted: true });
            varProvider.userSteps[4].completed = true;
            this.updateCheckedValueForAddedItem("VPN")
            varProvider.guidestates[2].isShown = false
            varProvider.VPNShownFirstTime = true;
          } else {
            // vpn analytics log
            analyticsProvider.logVPNEvent(false);
            if (varProvider.currentScreen == screenNames.Home) {
              this.setState({ isVPNConfigAccepted: false });
              this.updateCheckedValueForAddedItem("VPN")
            }
          }
        } else {
          // var isVPNConfigured = await VPNModule.isVPNConfigured();
          varProvider.isVPNConfigured = true;
          // if (isVPNConfigured) {
          // AsyncStorage.getItem("isVPNLogged").then((isLogged) => {
          //   if (isLogged != "true") {
          //     analyticsProvider.logVPNEvent(true);
          //     AsyncStorage.setItem("isVPNLogged", "true");
          //   }
          // });
          // conProvider.updateProxyDetailsForAndroid(false);
          this.setState({ isVPNConfigAccepted: true });
          varProvider.userSteps[4].completed = true;
          this.updateCheckedValueForAddedItem("VPN")
          // varProvider.VPNShownFirstTime = true;
          // } else {
          //   // vpn analytics log
          //   varProvider.userSteps[4].isChecked = true;
          //   analyticsProvider.logVPNEvent(false);
          //   if (varProvider.currentScreen === screenNames.Home) {
          //     this.setState({ isVPNConfigAccepted: false });
          //     this.updateCheckedValueForAddedItem("VPN")
          //   }
          // }
        }
      } else {
        this.updateAlreadyShownModal("VPN")
        this.updateCheckedValueForAddedItem("VPN")
      }
    } else {
      varProvider.userSteps[4].completed = true;
      this.updateCheckedValueForAddedItem("VPN")
      varProvider.VPNShownFirstTime = true
      this.setState({
        isVPNOptional: varProvider.isVPNOptional,
        permissionModal: false
      });
      await AsyncStorage.getItem("isFirstLoggedIn").then((isFirstLoggedIn) => {
        if (isFirstLoggedIn === "true") {
          RefinerProvider.TrackScreen("NewOnboard");
          AsyncStorage.setItem("isFirstLoggedIn", "false");
        }
      });
      this.setLoadingVPN(false);
    }
    isAllProcessCompleted = true;
  }

  showFlashMsg = () => {
    if (loadingVPN) {
    } else {
      if (varProvider.currentScreen === screenNames.Home) {
        onboardingprovider.modifiedGuideState({ id: "FlashAnn", isShown: false, popModal: false, screenName: screenNames.Home })
      }
    }
  }

  logDNSEvent() {
    let DNSJson = { "isPrivateDNSOn": "true" };
    analyticsProvider.logAnalyticsJson("VPN", DNSJson);
  }

  /* check if VPN is configured or not
     configured: connect vpn and dismiss loading modal after vpn gets connected or 4 sec
     not configured: dismiss loading modal
  */
  async resumeVPN(shouldCheckVPN) {
    // if vpn is mandatory then only check and configure vpn
    if (shouldCheckVPN) {
      var isVPNConfigured = true;
      if (Platform.OS == "android") {
        // isVPNConfigured = await VPNModule.isVPNConfigured();
        // if (isVPNConfigured) {
        //   conProvider.updateProxyDetailsForAndroid(false);
        // }
      }
      else {
        isVPNConfigured = await NativeReachabilityModule.checkIfVPNCreated();
      }
      if (isVPNConfigured) {
        this.delayLoadingVPN(false);
        this.setState({ permissionModal: false });
        if (isAllProcessCompleted) {
          this.bannerFlashAnnouncements()
        }
      } else {
        this.setLoadingVPN(false);
        if (!varProvider.VPNShownFirstTime) {
          varProvider.userSteps[4].completed = false;
          this.updateCheckedValueForAddedItem()
        } else {
          this.setState({ permissionModal: true })
        }
      }
      varProvider.isVPNConfigured = isVPNConfigured;
      if (varProvider.isVPNConfigured) {
      } else {
        if (varProvider.VPNShownFirstTime) {
          if (this.preventStepperFromClossing) {
            this.preventStepperFromClossing = false;
          } else {
            varProvider.userSteps[4].completed = true;
            this.onCloseStepperModal()
            onboardingprovider.modifiedGuideState({ id: "OnBoardingStepper", isShown: true, screenName: screenNames.Home })
          }
        }

      }
      analyticsProvider.logVPNEvent(isVPNConfigured);
      if (varProvider.vpnObserver) {
        varProvider.vpnObserver.next(isVPNConfigured);
      }
      this.setState({ isVPNConfigAccepted: isVPNConfigured });
    } else {
      this.setLoadingVPN(false);
    }
    if (Platform.OS == 'ios') {
      if (isAllProcessCompleted) {
        this.bannerFlashAnnouncements()
      }
    } else {
      // if (!shouldCheckVPN) {
      //   this.setState({ permissionModal: false })
      // }
    }

  }

  stopPrefixFlow = () => {
    if (!varProvider.isVPNConfigured && varProvider.isPrefixAvailable) {
      varProvider.autoRedirectURL = "";
      varProvider.deepLinkUrl = "";
      varProvider.isPrefixAvailable = false
      this.isPrefixByPass = false
    }
  }

  // to set "Dynamic" DNS option as default for redmi y2 device since it doesn't have an option to modify private dns setting
  redmiY2DNS() {
    let deviceModel = DeviceInfo.getModel();
    if (deviceModel && deviceModel.toLowerCase() == "redmi y2") {
      isRedmiY2Device = true;
      storageProvider.setItem("networkDNS", "true");
    }
  }

  setLoadingVPN(shouldSet) {
    if (shouldSet) {
      Platform.OS == "ios" && this.context.show()
      if (varProvider.homePopups.includes('FlashAnn')) {
        modalMapping['FlashAnn'](false);
        isModalActive = false;
      }
    } else {
      Platform.OS == "ios" && this.context.hide()
      loadingVPN = shouldSet;
      if ((varProvider.userSteps[4].completed == true && Platform.OS == 'ios') || Platform.OS == 'android') {
        this.hideVPNLoadingModal()
      }
    }
  }

  // to dismiss vpn loading modal after 4 seconds
  delayLoadingVPN(processFlag) {
    setTimeout(() => {
      this.setState({
        refresh: !this.state.refresh
        // loadingVPN: false
      });
      loadingVPN = false;
      this.setLoadingVPN(false);

      AsyncStorage.getItem("isFirstLoggedIn").then((isFirstLoggedIn) => {
        if (isFirstLoggedIn === "true") {
          RefinerProvider.TrackScreen("NewOnboard");
          AsyncStorage.setItem("isFirstLoggedIn", "false");
        }
      });

    }, Platform.OS === "ios" ? 4000 : 0);
    if (processFlag && connection.isConnectedFun()) {
      this.changeInPPTOS();
    }
  }

  closePrivateDNSPopup = () => {
    this.setState({ privateDNSSetting: false })
  }
  hideBottomSheet = () => {
    this.bottomSheetRef?.current?.current?.collapse();
  }

  changeScrollEvent = (enable, identifier, enableScroll) => {
    setTimeout(() => {
      if (enableScroll) {
        if (enable) {
          this.scrollListReftop?.scrollTo({ x: 0, y: scrollYaxisValue, animated: true })
        } else {
          scrollYaxisValue = this.state.scrollYaxis
          this.scrollListReftop?.scrollTo({ x: 0, y: this.state.componentYaxis[identifier] - headerHeight, animated: true })
        }
      }
      this.setState({ isScrollable: !enableScroll ? true : enable })
    }, 0)
  }
  changeBookMarkVisiblity(props) {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    this.setState({ isBookmarksVisible: props });
    if (!props) varProvider.contentClicked = false;
  }
  changeLibraryVisiblity(props) {
    this.setState({ isLibraryVisible: props });
    if (!props) varProvider.contentClicked = false;
  }

  // start configuring vpn after user accepts from vpn dialogue
  async proceedWithVPNPermission(vpnFlag) {
    this.setState({ isVPNConfigAccepted: vpnFlag });
    addVPNPopup = false;
  }

  logScreenViewEvent() {
    let screenViewJson = {
      "name": screenNames.Home,
      "previous": varProvider.lastTabName
    };
    analyticsProvider.logAnalyticsJson("ScreenView", screenViewJson);
    varProvider.lastTabName = screenNames.Home;

  }

  getSelectedDefaultView() {
    AsyncStorage.getItem("isCardView").then((value) => {
      if (value == "true") {
        varProvider.isCardView = true;
      }
    })
    AsyncStorage.getItem("isCardViewContent").then((value) => {
      if (value == "true") {
        varProvider.isCardViewContent = true;
      }
    })
  }

  checkWebHookStatus() {
    if (varProvider.webHookJson.length != 0) {
      varProvider.webHookJson.map((value, index) => {
        if (value.status === "BLOCK" || value.status === "BLOCKED") {
          isBlockedBywebHook = true
          varProvider.isBlockedBywebHook = true
        }
      })
    }
  }

  getBrowserAlertState() {
    AsyncStorage.getItem("halfAlertViewShown").then((value) => {
      varProvider.halfAlertViewShown = JSON.parse(value);
    })
  }

  // when user searches article through spotlight and opens it from there, fetch that article details and open article view
  _handleSpotlight(data) {
    var spotlightArticleId = data.articleId;

    //get single article
    var tempJson = {
      id: spotlightArticleId
    };
    colProvider.getSingleArticleSql(tempJson).then((data) => {
      // console.log("get single article sql home");
      // console.log(data);
      if (data.length != 0) {
        cloneIt = {
          "id": data[0].id,
          "title": data[0].title,
          "url": data[0].url,
          // "timeAgo": timeAgo,
          "imageURL": data[0].imageURL,
          // "image": phImage,
          // "cardImage": phImageBig,
          "collectionName": data[0].collectionName,
          "collectionId": data[0].collectionId,
          "collectionType": data[0].collectionType,
          "type": data[0].type,
          "hostname": colProvider.getHostname(data[0].url),
          "highlightData": [],
          // "tagList": tagList,
          "isReadable": data[0].isReadable == 1 ? true : false,
          "viaTemplate": data[0].viaTemplate == 1 ? true : false,
          "isImageAvailable": data[0].isImageAvailable == 1 ? true : false,
          "isFavorite": data[0].isFavorite == 1 ? true : false,
          "readStatus": data[0].readStatus == 1 ? true : false,
          "isImageFailed": data[0].isImageFailed == 1 ? true : false,
          "isDataFailed": data[0].isDataFailed == 1 ? true : false,
          "createdAt": data[0].createdAt,
          "updatedAt": data[0].updatedAt,
          "contentURL": data[0].contentURL,
          "isPushed": data[0].isPushed == 1 ? true : false,
          "pushType": data[0].pushType,
          "doi": data[i].doi,
        };

        if (varProvider.currentArticleId != spotlightArticleId) {
          if (varProvider.isPDFOpen) {
            MVMyloftPDFViewerNativeModuleIos.closeViewer();
          } else if (varProvider.isArticleOpen) {
            if (varProvider.currentChildNav) {
              varProvider.currentChildNav.dispatch(CommonActions.goBack())
            }
          }
          this.openArticleView(cloneIt, cloneIndex, true);
        } else {
          if (!varProvider.isArticleOpen || !varProvider.isPDFOpen) {
            this.openArticleView(cloneIt, cloneIndex, true);
          }
        }
      } else {
        var aMessage = "This article has been deleted";
        let props = {
          IsBottomOffset: true,
          type1: toastProvider.TOAST_INFO,
          title1: aMessage
        }
        toastProvider.show(props);
        iosSearchIndices = [spotlightArticleId];
        if (Platform.OS == 'ios') {
          SearchIndexManager.removeIndices(iosSearchIndices);
        }
      }
    }).catch((err) => {
      //article not found in sqlite, so show appropriate message and delete from spotlight search indices
      var aMessage = "This article has been deleted";
      let props = {
        IsBottomOffset: true,
        type1: toastProvider.TOAST_INFO,
        title1: aMessage
      }
      toastProvider.show(props);
      iosSearchIndices = [spotlightArticleId];
      if (Platform.OS == 'ios') {
        SearchIndexManager.removeIndices(iosSearchIndices);
      }
    });
  }

  _onOrientationDidChange = () => {
    if (isTablet()) {
      localScreenState = "background"
      this.forceGuidestate(true)
    }
  }


  // to handle app's background/foreground event
  _handleAppStateChange = async (nextAppState) => {
    if (nextAppState == "background" || nextAppState == "inactive") {
      this.dealyRefiner = true;
    } else if (nextAppState == "active") {
      this.dealyRefiner = false;
    }
    const shouldCheckVPN = await conProvider.useShouldCheckVPNFlag();
    if (currentAppState.match(/inactive|background/) && nextAppState === 'active') {
      if (Platform.OS === 'ios' && currentAppState === "background" && shouldCheckVPN && isAllProcessCompleted) {
        isModalActive = false;
        this.setLoadingVPN(true);
        if (Platform.OS == "ios" && varProvider.currentGuideActiveId) {
          varProvider.appState = "background";
          onboardingprovider.modifiedGuideState({ isShown: true, screenName: varProvider.activeScreen, isBackground: true, id: varProvider.currentGuideActiveId.id })
        }
      }
      if (Platform.OS === 'android' && shouldCheckVPN && isAllProcessCompleted) {
        this.setLoadingVPN(true);
      }

      if (isAllProcessCompleted)
        this.resumeVPN(shouldCheckVPN);

      this.readAnalyticsLogFile();
      if (Platform.OS == "ios") {
        connection.reInitConnectionListener();
      }

      //added this timeout to allow vpn to resume after app comes to foreground
      setTimeout(() => {
        if (connection.isConnectedFun()) {
          if (!varProvider.isSyncInProgress) {
            dataProvider.initSync();
          }
        }
        this.getNotificationBadge();
        // Accept terms must be accepted first inorder to show vpn modal 
        if (!this.state.updateAppModal && policyAccepted && !this.state.verificationModal)
          this.checkForceUpdateApp(false);
      }, 1000);
      this.logAppStateEvent(false);
      setTimeout(() => {
        posthogAsync.reloadFeatureFlags();
        setProvider.checkMaintenance();
      }, 4500)
    }
    if (nextAppState == "background") {
      this.logAppStateEvent(true);
    }
    currentAppState = nextAppState;
  }

  forceGuidestate = (shouldShowAgain) => {
    switch (true) {
      case this.state.textSearchGuide:
        this.setState({ textSearchGuide: false }, () => {
          if (shouldShowAgain) {
            this.setState({ textSearchGuide: true });
          } else {
            if (varProvider.currentGuideActiveId?.screenName == screenNames.Home)
              varProvider.currentGuideActiveId = ""
            isModalActive = false;
          }
        });
        break;
      case this.state.voiceSearchGuide:
        this.setState({ voiceSearchGuide: false }, () => {
          if (shouldShowAgain) {
            this.setState({ voiceSearchGuide: true });
          } else {
            if (varProvider.currentGuideActiveId?.screenName == screenNames.Home)
              varProvider.currentGuideActiveId = ""
            isModalActive = false;
          }
        });
        break;
      case this.state.searchEngineGuide:
        this.setState({ searchEngineGuide: false }, () => {
          if (shouldShowAgain) {
            this.setState({ searchEngineGuide: true });
          } else {
            if (varProvider.currentGuideActiveId?.screenName == screenNames.Home)
              varProvider.currentGuideActiveId = ""
            isModalActive = false;
          }
        });
        break;
      case this.state.showBookmarkOnboarding:
        this.setState({ showBookmarkOnboarding: false }, () => {
          if (shouldShowAgain) {
            this.setState({ showBookmarkOnboarding: true });
          } else {
            if (varProvider.currentGuideActiveId?.screenName == screenNames.Home)
              varProvider.currentGuideActiveId = ""
            isModalActive = false;
          }
        });
        break;
      case this.state.showOpenAccessContentGuide:
        this.setState({ showOpenAccessContentGuide: false }, () => {
          if (shouldShowAgain) {
            this.setState({ showOpenAccessContentGuide: true });
          } else {
            if (varProvider.currentGuideActiveId?.screenName == screenNames.Home)
              varProvider.currentGuideActiveId = ""
            isModalActive = false;
          }
        });
        break;
      case this.state.showSavedArticlesOnboarding:
        this.setState({ showSavedArticlesOnboarding: false }, () => {
          if (shouldShowAgain) {
            this.setState({ showSavedArticlesOnboarding: true });
          } else {
            if (varProvider.currentGuideActiveId?.screenName == screenNames.Home)
              varProvider.currentGuideActiveId = ""
            isModalActive = false;
          }
        });
        break;
      default:
        break;
    }

  }

  logAppStateEvent(isBackground) {
    if (varProvider.currentScreen != screenNames.PDFView) {
      let screenViewJson = {
        "name": isBackground ? "Background" : varProvider.currentScreen,
        "previous": isBackground ? varProvider.currentScreen : "Background"
      };
      analyticsProvider.logAnalyticsJson("ScreenView", screenViewJson);
    }
  }

  // to handle deeplink case when app is in foreground
  _handleOpenURL(event) {
    varProvider.deepLinkUrl = event.url
    if (this.state.permissionModal || this.state.actionSheetModal || this.state.editTitleModal || this.state.deleteArticleModal || this.state.updateAppModal || this.state.showGuide || this.state.verificationModal || this.state.privateDNSSetting) {
      this.setState({
        privateDNSSetting: false,
        actionSheetModal: false,
        editTitleModal: false,
        deleteArticleModal: false,
        updateAppModal: false,
        showGuide: false,
        verificationModal: false
      });
    }
    if (varProvider.currentScreen === screenNames.Home) {
      if (varProvider.modalClosedObserver) {
        let resJson = {
          "home": true,
          "other": false
        }
        varProvider.modalClosedObserver.next(resJson);
      }
    }
    else {
      if (varProvider.modalClosedObserver) {
        let resJson = {
          "home": false,
          "other": true
        }
        varProvider.modalClosedObserver.next(resJson);
      }
    }

  }

  openSessionTerminatedModal = () => {
    setTimeout(() => {
      this.setState({ sessionTerminateModal: true })
    }, 2000)
  }

  checkingVerfificationSessionIDP = (browserUrl) => {
    let deepLinkUrl = queryString.parseUrl(browserUrl ? browserUrl : varProvider.deepLinkUrl)
    let sessionToken = deepLinkUrl.query.sessionToken;
    let isLogoutDeeplinkUrl = deepLinkUrl.url?.includes("idp/logout/") ? true : false;
    let tempStr = isLogoutDeeplinkUrl ? deepLinkUrl.url?.split("idp/logout/").pop() : deepLinkUrl.url?.split("idp/login/").pop();
    if (tempStr === varProvider.currentInstituteId && !isLogoutDeeplinkUrl) {
      const { navigate } = this.props.navigation;
      navigate('CheckingVerifyIDPModal', { "sessionToken": sessionToken, "callbackValidatedIDP": this.callbackValidatedIDP })
    } else {
      if (!isLogoutDeeplinkUrl) {
        this.SAMLLoginFLow = true;
        this.openSessionTerminatedModal();
        varProvider.deepLinkUrl = browserUrl ? browserUrl : deepLinkUrl.url;
      } else {
        varProvider.deepLinkUrl = "";
        this.logout();
      }
    }
  }
  // callback from IAB to check if user is verified or not.
  callbackCheckVerifyEmail = (result) => {
    if (result) {
      this.onVerificationModal()
    }
    else {
    }
  }

  callbackResumeHomeCheck = () => {
    if (connection.isConnectedFun()) {
      if (varProvider.currentScreen === screenNames.Home) {
        this.changeInPPTOS(); // To check wether privacy policy and TOS is updated or not
      }
      else {
        this.startProcess(); // To check wether the email is verifed or not
      }
    }
  }

  waitForNavigationInit() {
    return new Promise((resolve) => {
      var localRetryCount = 10;
      var localInterval = setInterval(() => {
        if (this.props.navigation) {
          clearInterval(localInterval);
          resolve(true);
        } else {
          if (localRetryCount <= 0) {
            clearInterval(localInterval);
            resolve(false);
          }
          localRetryCount--;
        }
      }, 500);
    });
  }

  callbackValidatedIDP = (data) => {
    const { navigate } = this.props.navigation;
    navigate("BrowserView", { url: data.acsUrl, SAMLData: data, "isHome": true, callbackAddLink: this.callbackAddLink.bind(this), "refScreen": screenNames.Home });
    varProvider.deepLinkUrl = "";
  }
  openDynamicViewScreen() {
    var layoutdata = SDUIhomeLayoutData;
    console.log("qqqqqqqqqqqqqqqqqqqqqqqqqqq", layoutdata);
    const { navigate } = this.props.navigation;
    var url = varProvider.deepLinkUrl;
    const lastSegment = url.trim().split('/').filter(Boolean).pop();

    let targetLayout = layoutdata.layouts?.[lastSegment];
    let rows;

    if (targetLayout?.grid?.rows) {
      rows = targetLayout.grid.rows;
      navigate('DynamicViewScreen', { layout: rows });
    }
    else {
      // console.warn(`No valid layout found for segment: ${lastSegment}`);
      this.setState({ showEmptyScreen: true });
    }
  }

  handleInitAppLink() {
    try {
      // Here all deeplinks are handled for case when app is invoked through deeplink
      if (varProvider.deepLinkUrl) {
        AsyncStorage.getItem("userId").then(async (currentuId) => {
          var splitUrlType = varProvider.deepLinkUrl.split("user/").pop();
          splitUrlType = splitUrlType.split("/", 1).pop();
          if (splitUrlType === "reset-password" || splitUrlType === "create-password" || splitUrlType === "verify") {
            let urlToken = varProvider.deepLinkUrl.split("/", -1).pop();
            var { uId } = conProvider.parseJwt(urlToken);

            if (splitUrlType === "reset-password" || splitUrlType === "create-password") {
              let navPromise = await this.waitForNavigationInit();
              if (navPromise) {
                if (uId === currentuId) {
                  this.openSimpleBrowserView(varProvider.deepLinkUrl, false);
                } else {
                  //Logout the current session
                  if (env.APP === "MyLOFT") {
                    this.openSessionTerminatedModal();
                  }
                }
              }
              varProvider.deepLinkUrl = "";
            }
            else if (splitUrlType === "verify") {
              if (this.state.verificationModal) {
                this.closeVerificationModal()
              }

              let navPromise = await this.waitForNavigationInit();
              if (navPromise) {
                if (uId === currentuId) {
                  this.openSimpleBrowserView(varProvider.deepLinkUrl, true);
                } else {
                  //Logout the current session
                  if (env.APP === "MyLOFT") {
                    this.openSessionTerminatedModal();
                  }
                }
              }
              varProvider.deepLinkUrl = "";
            }
          }
          else if (varProvider.deepLinkUrl.indexOf("idp") != -1) {
            this.checkingVerfificationSessionIDP();
          }
          else if (varProvider.deepLinkUrl.indexOf("?url=") != -1) {
            //prefix redirect url case
            this.getRedirectUrl(varProvider.deepLinkUrl)
          }
          else if (varProvider.deepLinkUrl.includes("browse/article-notifier")) {
            let navPromise = await this.waitForNavigationInit();
            if (navPromise) {
              const { navigate } = this.props.navigation;
              navigate('ArticleNotifier', { "url": varProvider.deepLinkUrl, "refScreen": varProvider.currentScreen, });
            }
            varProvider.deepLinkUrl = "";
          }
          else if (varProvider.deepLinkUrl.includes("browse/profile")) {
            if (varProvider.deepLinkUrl.includes("profile/settings")) {
              // Tags deeplink
              if (varProvider.deepLinkUrl.indexOf("browse/profile/settings/tags") != -1) {
                let navPromise = await this.waitForNavigationInit();
                if (navPromise) {
                  this.openTags();
                }
                varProvider.deepLinkUrl = "";
              }
              // Follow us deeplink
              else if (varProvider.deepLinkUrl.indexOf("browse/profile/settings/follow-us") != -1) {
                let navPromise = await this.waitForNavigationInit();
                if (navPromise) {
                  this.openFollowUs();
                }
                varProvider.deepLinkUrl = "";
              }
              else if (varProvider.deepLinkUrl.includes("profile/settings/help-center")) {
                // Help and Feedback Screen deeplink
                if (varProvider.deepLinkUrl.indexOf("browse/profile/settings/help-center/help-feedback") != -1) {
                  let navPromise = await this.waitForNavigationInit();
                  if (navPromise) {
                    this.openHelp();
                  }
                  varProvider.deepLinkUrl = "";
                }
                // Tutorial guide deeplink
                else if (varProvider.deepLinkUrl.indexOf("browse/profile/settings/help-center/tutorial-guide") != -1) {
                  let navPromise = await this.waitForNavigationInit();
                  if (navPromise) {
                    this.openTutorialGuide();
                  }
                  varProvider.deepLinkUrl = "";
                }
                // Settings help center deeplink
                else if (varProvider.deepLinkUrl.indexOf("browse/profile/settings/help-center") != -1) {
                  let navPromise = await this.waitForNavigationInit();
                  if (navPromise) {
                    this.openHelpCenter();
                  }
                  varProvider.deepLinkUrl = "";
                }
              }
              // Settings tab deeplink
              else if (varProvider.deepLinkUrl.indexOf("browse/profile/settings") != -1) {
                let navPromise = await this.waitForNavigationInit();
                if (navPromise) {
                  this.openSettingsTab();
                }
                varProvider.deepLinkUrl = "";
              }
            }
            // Service request forms deeplink
            else if (varProvider.deepLinkUrl.indexOf("browse/profile/service-request") != -1) {
              let navPromise = await this.waitForNavigationInit();
              if (navPromise) {
                this.openServiceRequest();
              }
              varProvider.deepLinkUrl = "";
            }
          }
          else if (varProvider.deepLinkUrl.includes("browse/notification")) {
            // Shared notification deeplink
            if (varProvider.deepLinkUrl.indexOf("browse/notification/shared") != -1) {
              let navPromise = await this.waitForNavigationInit();
              if (navPromise) {
                this.openNotification();
              }
              varProvider.deepLinkUrl = "";
            }
            // Announcement deeplink
            else if (varProvider.deepLinkUrl.indexOf("browse/notification/announcement") != -1) {
              let navPromise = await this.waitForNavigationInit();
              if (navPromise) {
                this.openAnnouncement();
              }
              varProvider.deepLinkUrl = "";
            }
          } else if (varProvider.deepLinkUrl.indexOf("dynamic-content") != -1) {
            this.openDynamicViewScreen();
            varProvider.deepLinkUrl = "";
          } else if (varProvider.deepLinkUrl.includes("legal/")) {
            // Term and conditions deeplink
            if (varProvider.deepLinkUrl.indexOf("legal/terms-condition") != -1) {
              let navPromise = await this.waitForNavigationInit();
              if (navPromise) {
                this.openTermsOfService();
              }
              varProvider.deepLinkUrl = "";
            }
            // Privacy Policy deeplink
            else if (varProvider.deepLinkUrl.indexOf("legal/privacy-policy") != -1) {
              let navPromise = await this.waitForNavigationInit();
              if (navPromise) {
                this.openPrivacyPolicy();
              }
              varProvider.deepLinkUrl = "";
            }
            // Usage policy deeplink
            else if (varProvider.deepLinkUrl.indexOf("legal/usage-policy") != -1) {
              let navPromise = await this.waitForNavigationInit();
              if (navPromise) {
                this.openUsagePolicy();
              }
              varProvider.deepLinkUrl = "";
            }
          }
          // Articleview deeplink
          else if (varProvider.deepLinkUrl.indexOf("browse/article") != -1) {
            let navPromise = await this.waitForNavigationInit();
            if (navPromise) {
              let articleId = varProvider.deepLinkUrl.split("browse/article/").pop();
              let artJson = { "articleId": articleId }
              this._handleSpotlight(artJson);
            }
            varProvider.deepLinkUrl = "";
          }
          // eResources and filter deeplink
          else if (varProvider.deepLinkUrl.indexOf("browse/e-resource") != -1) {
            let navPromise = await this.waitForNavigationInit();
            if (navPromise) {
              let tempStr = varProvider.deepLinkUrl.split("browse/e-resource/").pop();
              if (varProvider.deepLinkUrl.includes("journal-details")) {
                var deeplinkParams = tempStr.split("/");
                this.openJournalArticleList(deeplinkParams)
              } else {
                let parsedEResourceURL = queryString.parseUrl(varProvider.deepLinkUrl)
                let Filtervalue = parsedEResourceURL.query.filters
                let typeFilterArr = tempStr.split("/");
                var contentType = typeFilterArr;
                var cType = contentType[0];
                var menuId = contentType[1];
                var singleItemId = contentType[2] ? contentType[2] : "";
                if (contentType?.length >= 3) {
                  cType = contentType[1];
                  menuId = contentType[2];
                  singleItemId = contentType[3] ? contentType[3] : "";
                }
                this.openEResources("", cType, menuId, Filtervalue, singleItemId);
              }
            }
            varProvider.deepLinkUrl = "";
          }
          else if (varProvider.deepLinkUrl.indexOf("browse/favourite") != -1) {
            let navPromise = await this.waitForNavigationInit();
            if (navPromise) {
              if (varProvider.deepLinkUrl.includes("saved-articles")) {
                let collectionId = "favoriteArticles";
                this.openColTab(collectionId, "");
              } else {
                this.openEResources("Favorites", "FAV_CONTENT", "fav_item", "");
              }
            }
            varProvider.deepLinkUrl = "";
          }
          // Collection article list and filter deeplink
          else if (varProvider.deepLinkUrl.indexOf("browse/collection") != -1) {
            let navPromise = await this.waitForNavigationInit();
            if (navPromise) {
              let tempStr = varProvider.deepLinkUrl.split("browse/collection/").pop();
              let colArr = tempStr.split("?text=");
              var collectionId = colArr[0].split("/articles")[0];
              var searchText = "";
              if (colArr.length == 2) {
                searchText = colArr[1];
              }
              this.openColTab(collectionId, searchText);
            }
            varProvider.deepLinkUrl = "";
          } else if (varProvider.deepLinkUrl.includes("browse/article-notifier")) {
            let navPromise = await this.waitForNavigationInit();
            if (navPromise) {
              const { navigate } = this.props.navigation;
              navigate('ArticleNotifier', { "url": varProvider.deepLinkUrl, "refScreen": varProvider.currentScreen, });
            }
            varProvider.deepLinkUrl = "";
          } else if (varProvider.deepLinkUrl.indexOf("browse/my-orders") != -1) {
            let navPromise = await this.waitForNavigationInit();
            if (navPromise) {
              this.openRecentOrders()
            }
            varProvider.deepLinkUrl = "";
          } else if (varProvider.deepLinkUrl.indexOf("browse/open-access") != -1) {
            let navPromise = await this.waitForNavigationInit();
            if (navPromise) {
              this.openAccessArticle()
            }
            varProvider.deepLinkUrl = "";
          }
          else if (varProvider.deepLinkUrl.indexOf("browse/search") != -1) {
            const parsedData = queryString.parseUrl(varProvider.deepLinkUrl);
            const searchTxt = parsedData.query['search'];
            const tabNum = parsedData.query['tab'];
            uniTabIndex = tabNum;
            if (varProvider.activeScreen != "Eresources" && varProvider.currentScreen != screenNames.Collections && varProvider.currentScreen != screenNames.Home) {
              const { navigate } = this.props.navigation;
              setTimeout(() => {
                navigate('Home', { screen: "Home" });
                this.openBrowserSearch(searchTxt, "MyLOFT")
              }, 500);
            } else if (varProvider.activeScreen == "Eresources" || varProvider.currentScreen == screenNames.Collections) {
              if (varProvider.deepLinkObserver) {
                let resJson = {};
                let paramJson = {}
                paramJson["screen"] = varProvider.currentScreen == screenNames.Collections ? screenNames.Collections : screenNames.Content;
                paramJson["searchTxt"] = searchTxt;
                paramJson["uniTabIndex"] = uniTabIndex;
                resJson["params"] = paramJson;
                varProvider.deepLinkObserver.next(resJson);
              }
            } else if (varProvider.currentScreen == screenNames.Home) {
              this.openBrowserSearch(searchTxt, "MyLOFT")
            }
            varProvider.deepLinkUrl = "";
          }
          else {
            varProvider.deepLinkUrl = "";
            this.setState({ showEmptyScreen: true });
          }
        })
      }
    } catch (err) {

    }
  }

  // if vpn is already configured then connect it
  initStartProcess = async () => {
    // if vpn is mandatory then only check and configure vpn
    const shouldCheckVPN = await conProvider.useShouldCheckVPNFlag();
    if (shouldCheckVPN) {
      if (Platform.OS == "ios") {
        initIsVPNConfigured = await NativeReachabilityModule.checkIfVPNCreated();
      }
      else {
        // initIsVPNConfigured = await VPNModule.isVPNConfigured();
        initIsVPNConfigured = true
      }
      varProvider.isVPNConfigured = initIsVPNConfigured;
      if (initIsVPNConfigured) {
        this.setLoadingVPN(true)
        this.delayLoadingVPN(true)
        if (Platform.OS === "ios") {
          conProvider.updateProxyDetailsForIos()
        }
        else {
          // conProvider.updateProxyDetailsForAndroid()
        }
      }
      else {
        if (connection.isConnectedFun()) {
          this.changeInPPTOS(); // To check wether privacy policy and TOS is updated or not
        }
      }
    } else {
      if (connection.isConnectedFun()) {
        this.changeInPPTOS(); // To check wether privacy policy and TOS is updated or not
      }
    }
  }

  initMaxHeight() {
    if (varProvider.currentScreen == screenNames.Home) {
      var swidth = Dimensions.get('window').width;
      screenWidth = swidth;
      this.setState({ refresh: !this.state.refresh });
    }
  }

  // to get badge count for shared and announcement notification
  getNotificationBadge() {
    var totalCount;
    //get the all the badgecount from local storage
    AsyncStorage.getItem("badgeCountJson").then((badgeJsonStr) => {
      var badgeCountJson = JSON.parse(badgeJsonStr);
      if (badgeCountJson && (badgeCountJson["shared"] + badgeCountJson["announcement"]) != 0) {
        varProvider.badgeCount["shared"] = badgeCountJson["shared"];
        varProvider.badgeCount["announcement"] = badgeCountJson["announcement"];
        if (varProvider.currentUserStatus == "APPROVED") {
          totalCount = varProvider.badgeCount["shared"] + varProvider.badgeCount["announcement"];
        } else {
          totalCount = varProvider.badgeCount["shared"];
        }
        this.setState({ badgeCount: totalCount });
      }
    });
    notProvider.getNotificationBadge().then((data) => {
      if (varProvider.currentUserStatus == "APPROVED") {
        totalCount = data["notification"] + data["announcement"];
      } else {
        totalCount = data["notification"];
      }
      this.setState({ badgeCount: totalCount });
    });
  }

  fetchUserInterest = () => {
    var tempJson = { "skip": 0, "take": 50, "title_contains": "" }
    insProvider.getSubFieldsForUser(tempJson).then((data) => {
      if (data) {
        if (data?.data?.selectedSubFields.length > 0) {
          const titles = data.data.selectedSubFields.map(item => item.title);
          varProvider.selectedInterestList = titles;
        }
      }
    }).catch((error) => { });
  }
  bannerFlashAnnouncements() {
    // if from home state false push notification from true
    AsyncStorage.getItem("userStatus").then((userStatus) => {
      if (userStatus == "APPROVED") {
        let tempJson = {
          "first": 30,
          "skip": 0
        }
        notProvider.getAnnouncementListGraph(tempJson, false, true, true).then((data) => {
          if (!data["error"]) {
            bannerList = [];
            flashMsgList = [];
            for (var i = 0; i < data.length; i++) {
              if (data[i].displayType == "DISPLAY_BANNER") {
                bannerList.push(data[i])
              } else if (data[i].displayType == "DISPLAY_DIALOG") {
                if ((dismissedFlashAnn.length == 0 || !(dismissedFlashAnn.includes(data[i].id))) && Platform.OS == 'ios') {
                  flashMsgList.push(data[i]);
                } else if (Platform.OS == 'android') {
                  flashMsgList.push(data[i]);
                }
              }
            }
            if (flashMsgList?.length > 0) {
              this.showFlashMsg();
            }
            this.setState({ refresh: !this.state.refresh })
          }
        }).catch((error) => {
          // console.log(error)
        })
      }
    }).catch((error) => {
    });
  }


  callbackNotification = (count, bookmarkLink) => {
    var totalCount;
    if (count != false) {
      if (varProvider.currentUserStatus == "APPROVED") {
        totalCount = count.shared + count.announcement;
      } else {
        totalCount = count.shared;
      }
    }
    else {
      this.callbackAddLink(bookmarkLink);
    }

    this.setState({ badgeCount: totalCount });
  }

  // to fetch and store remote scraper js by comparing remote and local file md5 hash
  getAppVersions(isRetried) {
    setProvider.getAppVersions().then((data) => {
      // console.log(data);
      if (data) {
        var appVersionId = data["id"];
        //get md5 of remote js files
        var remoteScraperJS, scraperJSString;

        scraperJSString = "scraperJS";
        remoteScraperJS = data[scraperJSString];

        if (remoteScraperJS) {
          //check if js files available in document director
          //if not then get the download url
          this.checkJSFile("scraperJS-2.js", remoteScraperJS).then((data) => {
            // console.log(data);
            var scraperStatus = data;
            if (scraperStatus == 1) {
              var jsJson = {};
              if (scraperStatus == 1) {
                jsJson[scraperJSString] = true;
                jsJson["scraperString"] = scraperJSString;
              }
              jsJson["appVersionId"] = appVersionId;
              // console.log("FETCHING DOWNLOAD URL");
              setProvider.getJSDownloadUrl(jsJson).then((jsData) => {
                //got the download url for js file
                if (scraperStatus == 1) {
                  //download scraper js file
                  this.startJSDownload("scraperJS-2.js", jsData[scraperJSString]);
                }
              });
            } else if (scraperStatus == 2) {
              //repeat the process again
              //isRetried flag so that process doesn't go into infinite loop if something goes wrong
              if (!isRetried) {
                this.getAppVersions(true);
              }
            }
          });
        } else {
          this.fallbackJS("scraperJS-2.js");
        }
      }
    }).catch(() => {
      //if get app version query fails and if js files are not in document directory copy files to document directory
      //from assets directory
      this.fallbackJS("scraperJS-2.js");
    });
  }

  // to check and decide if file needs be redownlaoded or not
  checkJSFile(fileName, remoteJSHash) {
    return new Promise((resolve) => {
      var path = RNFetchBlob.fs.dirs.DocumentDir + "/" + fileName;
      // console.log(path);
      RNFetchBlob.fs.exists(path).then((exist) => {
        // console.log("check js file: " + exist);
        if (exist) {
          //get md5 of this local js file
          RNFetchBlob.fs.hash(path, 'md5').then((localJSHash) => {
            // console.log("local hash: " + localJSHash);
            if (localJSHash == remoteJSHash) {
              //do nothing
              resolve(0);
            } else {
              //resolve true to download remote js file
              resolve(1);
            }
          }).catch((err) => {
            // console.log("local hash error");
            // console.log(err);
            resolve(0);
          });
        } else {
          // if scraper file is not available in document directory then copy it from asset directory
          //get assets directory file path
          var assetsFilePath, targetFilePath;
          if (Platform.OS == "ios") {
            assetsFilePath = RNFetchBlob.fs.dirs.MainBundleDir + "/" + fileName;
            targetFilePath = RNFetchBlob.fs.dirs.DocumentDir + "/" + fileName;
          } else {
            assetsFilePath = RNFetchBlob.fs.asset("js/" + fileName);
            targetFilePath = RNFetchBlob.fs.dirs.DocumentDir + "/" + fileName;
          }

          RNFetchBlob.fs.cp(assetsFilePath, targetFilePath).then(() => {
            //file copied successfully
            //repeat all process again
            resolve(2);
          }).catch((err) => {
            resolve(0);
          });
          if (Platform.OS == "ios") {
            SearchIndexManager.getDocumentPath().then((path) => {
              let sharedDocPath = path + "/" + fileName;
              RNFetchBlob.fs.cp(assetsFilePath, sharedDocPath).then((data) => { }).catch((err) => { });
            });
          }

        }
      }).catch(() => {
        resolve(0);
      });
    });
  }

  // to copy scraper file from asset dir to document directory as fallback
  fallbackJS(fileName) {
    var path = RNFetchBlob.fs.dirs.DocumentDir + "/" + fileName;
    RNFetchBlob.fs.exists(path).then((exists) => {
      if (!exists) {
        //get assets directory file path
        var assetsFilePath, targetFilePath;
        if (Platform.OS == "ios") {
          assetsFilePath = RNFetchBlob.fs.dirs.MainBundleDir + "/" + fileName;
          targetFilePath = RNFetchBlob.fs.dirs.DocumentDir + "/" + fileName;
        } else {
          assetsFilePath = RNFetchBlob.fs.asset("js/" + fileName);
          targetFilePath = RNFetchBlob.fs.dirs.DocumentDir + "/" + fileName;
        }

        RNFetchBlob.fs.cp(assetsFilePath, targetFilePath).then(() => {
          //file copied successfully
        }).catch((err) => {
        });
      }
    });
  }

  // to download remote scraper js file
  startJSDownload(fileName, url) {
    let dirs = RNFetchBlob.fs.dirs;
    var temporaryPath = dirs.DocumentDir + '/temp_' + fileName;
    var targetPath = dirs.DocumentDir + '/' + fileName;

    RNFetchBlob
      .config({
        fileCache: true,
        path: temporaryPath
      })
      .fetch('GET', url, {
      })
      .then(async (res) => {
        // console.log('The file saved to ', res.path());
        let isExist = await RNFetchBlob.fs.exists(targetPath).catch((error) => { });
        if (isExist) {
          let aRemoved = await RNFetchBlob.fs.unlink(targetPath).catch((error) => { });
        }

        RNFetchBlob.fs.mv(temporaryPath, targetPath).then((data) => {
          // console.log("file renamed successfully");
        }).catch((err) => {
          // console.log(err);
          RNFetchBlob.fs.unlink(targetPath).catch((error) => { });
        });

        if (Platform.OS == "ios") {
          SearchIndexManager.getDocumentPath().then(async (path) => {
            let sharedDocPath = path + "/" + fileName;
            let isExist = await RNFetchBlob.fs.exists(sharedDocPath);
            if (isExist) {
              let aRemoved = await RNFetchBlob.fs.unlink(sharedDocPath).catch((error) => { });
            }
            RNFetchBlob.fs.cp(targetPath, sharedDocPath).then((data) => {

            }).catch((err) => {
              // console.log(err);
            });
          });
        }

      }).catch((err) => {
        // console.log(err);
      });
  }

  // to open policy page
  openPolicies(url) {
    if (url == "TOS")
      this.openTermsOfService();
    else if (url == "PP")
      this.openPrivacyPolicy();
    else
      this.openUsagePolicy();
  }

  // to check if user needs to accept any of the policies
  changeInPPTOS() {
    AsyncStorage.multiGet(["privacyPolicyAcceptDate", "termsOfServiceAcceptDate", "privacyPolicyDate", "termsOfServiceDate", "usagePolicyAcceptDate", "insUsagePolicyDate"]).then((data) => {
      // console.log("privacy policy and terms of service dates");
      // console.log(data);

      policyJson = {
        "isPPAcceptFlag": "accepted",
        "isTOSAcceptFlag": "accepted",
        "isUPAcceptFlag": "accepted",
      };

      //all 4 dates are in iso format
      var privacyPolicyAcceptDate = data[0][1];
      var termsOfServiceAcceptDate = data[1][1];
      var privacyPolicyDate = data[2][1];
      var termsOfServiceDate = data[3][1];
      var usagePolicyAcceptDate = data[4][1];
      var usagePolicyDate = data[5][1];

      //privacy policy
      if (privacyPolicyAcceptDate) {
        if (privacyPolicyDate) {
          //convert date from iso to timestamp to compare
          var ppAcceptDate = new Date(privacyPolicyAcceptDate).getTime();
          var ppDate = new Date(privacyPolicyDate).getTime();
          if (ppAcceptDate < ppDate) {
            //need to accept privacy policy
            policyJson["isPPAcceptFlag"] = "updated";
          }
        }
      } else {
        //privacy policy accept date is not there
        policyJson["isPPAcceptFlag"] = "not_accepted";
      }

      //terms of service
      if (termsOfServiceAcceptDate) {
        if (termsOfServiceDate) {
          //convert date from iso to timestamp to compare
          var tosAcceptDate = new Date(termsOfServiceAcceptDate).getTime();
          var tosDate = new Date(termsOfServiceDate).getTime();
          if (tosAcceptDate < tosDate) {
            //need to accept terms of service
            policyJson["isTOSAcceptFlag"] = "updated";
          }
        }
      } else {
        //terms of service accept date is not there
        policyJson["isTOSAcceptFlag"] = "not_accepted";
      }

      //usage policy
      if (usagePolicyAcceptDate) {
        if (usagePolicyDate) {
          //convert date from iso to timestamp to compare
          var upAcceptDate = new Date(usagePolicyAcceptDate).getTime();
          var upDate = new Date(usagePolicyDate).getTime();
          if (upAcceptDate < upDate) {
            //need to accept usage policy
            policyJson["isUPAcceptFlag"] = "updated";
          }
        }
      } else {
        //usage policy accept date is not there
        policyJson["isUPAcceptFlag"] = "not_accepted";
      }
      this.startProcess()
      //need to accept all or one of the policy
      if (policyJson["isPPAcceptFlag"] == "not_accepted" || policyJson["isPPAcceptFlag"] == "updated" || policyJson["isTOSAcceptFlag"] == "not_accepted" || policyJson["isTOSAcceptFlag"] == "updated" || policyJson["isUPAcceptFlag"] == "not_accepted" || policyJson["isUPAcceptFlag"] == "updated") {
        // to restrict the update modal to appear when app state (background to foreground) changes
        policyAccepted = false
        AsyncStorage.getItem("isTermsAccepted").then((data) => {
          if (data == null) {
            varProvider.userSteps[0].completed = false;
            varProvider.guidestates[2].isShown = false;
            this.updateCheckedValueForAddedItem("AcceptTerms")
          } else {
            this.updateCheckedValueForAddedItem("AcceptTerms")
            varProvider.userSteps[0].completed = true;
            this.setState({ acceptTermsModal: true });
          }
        })
        this.setLoadingVPN(false);
      }
      else {
        // check if app update available if all the policies are accepted
        this.updateAlreadyShownModal("AcceptTerms")
        this.updateCheckedValueForAddedItem("AcceptTerms")
        policyAccepted = true
        AsyncStorage.setItem("isTermsAccepted", "true").then()
        // After policy is accepted check if the user email is verified, if not then open verification dialog box.
      }
    });
  }

  isPolicyAccepted = () => {
    policyAccepted = true;
    this.setState({ acceptTermsModal: false });
    if (varProvider.userSteps[1].completed) {
      this.executeDeeplink();
    }
  }

  userCategorySaved = () => {
    setTimeout(() => { //timer added due to issue conflict with first time signup user + refiner and prefix deeplink 
      this.executeDeeplink();
    }, 1000);
  }

  acceptTerms = () => {
    var ppAcceptDate = "", tosAcceptDate = "", upAcceptDate = "";
    var isoStringDate = new Date().toISOString();
    if (policyJson["isPPAcceptFlag"]) {
      ppAcceptDate = isoStringDate;
    }
    if (policyJson["isTOSAcceptFlag"]) {
      tosAcceptDate = isoStringDate;
    }
    if (policyJson["isUPAcceptFlag"]) {
      upAcceptDate = isoStringDate;
    }
    var tempJson = {
      "privacyPolicyAcceptDate": ppAcceptDate,
      "tosAcceptDate": tosAcceptDate,
      "upAcceptDate": upAcceptDate
    }
    setProvider.updateUserAccountProfile(tempJson).then((data) => {
      this.setState({ acceptTermsModal: false });
      if (policyJson["isPPAcceptFlag"])
        AsyncStorage.setItem("privacyPolicyAcceptDate", ppAcceptDate);
      if (policyJson["isTOSAcceptFlag"])
        AsyncStorage.setItem("termsOfServiceAcceptDate", tosAcceptDate);
      if (policyJson["isUPAcceptFlag"])
        AsyncStorage.setItem("usagePolicyAcceptDate", upAcceptDate);
    }).catch((err) => {
      let props = {
        IsBottomOffset: true,
        type1: toastProvider.TOAST_ERROR,
        title1: translate("REQUEST_FAILED")
      }
      toastProvider.show(props);
    });
  }

  // to fetch content from clipboard when app starts, also show snackbar to save article if URL is found in content
  async _getContent() {
    var isUrl;
    if (Platform.OS === 'ios') {
      isUrl = await Clipboard.hasURL()
    }
    if (isUrl || Platform.OS === 'android') {
      var content = await Clipboard.getString();
      if (content) {
        var finalUrl = colProvider.findUrls(content);
        if (finalUrl) {
          finalUrl = finalUrl.toString().trim();
          if (finalUrl) {
            if (colProvider.isURL(finalUrl)) {
              AsyncStorage.getItem("existingUrl").then((existingUrl) => {
                if (existingUrl != finalUrl) {
                  snackbarUrl = finalUrl;
                  var str = translate("ADD_COPIED_URL") + " " + finalUrl;
                  this.setState({ snackbarVisible: true, snackbarText: str });

                  setTimeout(() => {
                    this.setState({ snackbarVisible: false });
                  }, 6000);
                  AsyncStorage.setItem("existingUrl", finalUrl);
                }
              });
            }
          }
        }
      }
    }
  }

  // to get the home layout settings from local storage
  getHomeLayoutSettings() {
    AsyncStorage.multiGet(["brandCoverType", "userBookmarkMax", "displayRecentlySaved", "addressBarEnabled"]).then((values) => {
      let brandCoverType = values[0][1] ? values[0][1] : baseCoverType;
      let userBookmarkMaxStr = values[1][1] ? values[1][1] : baseUserBookmarkMax;
      let displayRecentlySavedStr = values[2][1] ? values[2][1] : baseRecentlySaved.toString();
      varProvider.addressBarEnabled = values[3][1] === "false" ? false : true;
      userGridMax = Number(userBookmarkMaxStr);
      let displayRecentlySaved = (displayRecentlySavedStr == "true");
      this.setState({
        brandCoverType: brandCoverType,
        displayRecentlySaved: displayRecentlySaved
      });
    });
  }
  // to initialize array for action sheet
  initActionSheetList() {
    asList = [
      {
        title: translate("FILE_DOWNLOAD_OPEN"),
        icon: "icon-doc-line",
        isVisible: true,
        isGrayedOut: false,
        onPressFun: this.onOpenWithExternalView.bind(this)
      },
      {
        title: translate("EDIT_TITLE"),
        icon: "icon-edit-line",
        isVisible: true,
        isGrayedOut: false,
        onPressFun: this.editTitleArticle.bind(this)
      },
      {
        title: translate("SHARE"),
        icon: "icon-share-line",
        isVisible: true,
        isGrayedOut: false,
        onPressFun: this.shareArticle.bind(this)
      },
      {
        title: translate("MOVE_TO_COLLECTION"),
        icon: "icon-move-folder_line",
        isVisible: true,
        isGrayedOut: false,
        onPressFun: this.moveToCollection.bind(this)
      },
      {
        title: translate("CITE"),
        icon: "icon-cite-line",
        isVisible: true,
        isGrayedOut: false,
        onPressFun: this.openCitationFun.bind(this)
      },
      {
        title: translate("MARK_AS") + translate("UNREAD"),
        icon: "icon-eye-off-line",
        isVisible: true,
        isGrayedOut: false,
        onPressFun: this.markAsRead.bind(this)
      },
      {
        title: translate("DELETE"),
        icon: "icon-delete-line",
        isVisible: true,
        isGrayedOut: false,
        onPressFun: this.deleteArticle.bind(this)
      }
    ]
  }

  // to get cover and logo images from localstorage
  getCoverLogoOffline() {
    AsyncStorage.getItem("coverImageId").then((coverImageId) => {
      if (coverImageId) {
        var logoImageName = "logo_" + coverImageId;

        this.checkImage(logoImageName).then((exist) => {
          if (exist) {
            var logoImage = "file://" + RNFetchBlob.fs.dirs.DocumentDir + "/" + logoImageName + ".jpg";
            this.setState({
              logoUrl: logoImage + homeProvider.addRandomStrToImgPath()
            });
            varProvider.logoUrl = logoImage + homeProvider.addRandomStrToImgPath()
          } else {
            this.setState({
              logoUrl: imageJson.placeholder_logo
            });
            varProvider.logoUrl = imageJson.placeholder_logo
          }
        });

        var coverImageName = "cover_" + coverImageId;
        this.checkImage(coverImageName).then((exist) => {
          if (exist) {
            var coverImage = "file://" + RNFetchBlob.fs.dirs.DocumentDir + "/" + coverImageName + ".jpg";
            this.setState({
              coverUrl: coverImage + homeProvider.addRandomStrToImgPath()
            });
            varProvider.coverUrl = coverImage + homeProvider.addRandomStrToImgPath()
          } else {
            this.setState({
              coverUrl: imageJson.placeholder_cover
            });
            varProvider.coverUrl = imageJson.placeholder_cover
          }
        });
      } else {
        this.setState({
          logoUrl: imageJson.placeholder_logo,
          coverUrl: imageJson.placeholder_cover
        });
        varProvider.coverUrl = imageJson.placeholder_cover
        varProvider.logoUrl = imageJson.placeholder_logo
      }
    });

  }

  // to get list of library recommends link from sqlite
  getLibLinksOffline(isGraph) {
    var libBookmarkLen = libBookmarkList.length;

    var loadedUrls = [];
    for (var k = 0; k < libBookmarkLen; k++) {
      if (libBookmarkList[k].isFetched) {
        loadedUrls.push(libBookmarkList[k].url);
      }
    }

    homeProvider.getLinkSql(true).then((links) => {
      libBookmarkList = [];
      for (var i = 0; i < links.length; i++) {
        var isFetched = false;
        if (loadedUrls.length != 0) {
          if (loadedUrls.indexOf(links[i].url) != -1) {
            isFetched = true;
          }
        }
        var initials = "";
        if (links[i].title) {
          initials = links[i].title.charAt(0).toUpperCase();
        }
        var favPath = "";
        if (isFetched) {
          let md5Url = MD5.MD5(links[i].url);
          let favImageName = "fav_" + md5Url;
          favPath = "file://" + RNFetchBlob.fs.dirs.DocumentDir + "/" + favImageName + ".jpg";
        }
        if (links[i].faviconUrl) {
          favPath = links[i].faviconUrl;
        }
        let domain = links[i].url.replace(/^https?:\/\//, "")
        libBookmarkList.push({
          id: links[i].id,
          title: links[i].title,
          url: links[i].url,
          faviconUrl: links[i].faviconUrl,
          isLibrary: links[i].isLibrary,
          isFetched: isFetched,
          faviconPath: favPath,
          inactive: false,
          initials: initials,
          createdAt: links[i].createdAt,
          updatedAt: links[i].updatedAt,
          imgLoadRetry: 1,
          type: links[i].type,
          eResourceId: links[i].eResourceId,
          multiUrls: JSON.parse(links[i].multiUrl),
          hostName: domain,
          isLottieEnabled: (links[i].isLottieEnabled == 1) ? true : false,
        });
        var favUrl = links[i].faviconUrl;
        if (!isFetched) {
          if (favUrl) {
            this.cacheAndLoadLBImage(favUrl, links[i].id);
          } else {
            this.initLBImage(links[i].url, links[i].id);
          }
        }
      }
      this.loadLibRecDataInSDUI(libBookmarkList);
      if (isGraph)
        this.setState({ isLiboading: false })
    });
  }

  // to get list of user's bookmark from sqlite
  getUserBookMarksOffline(isGraph) {
    var nonLibraryLinkListCount = 0;
    var userBookmarklen = userBookmarkList.length;

    var loadedUrls = [];
    for (var k = 0; k < userBookmarklen; k++) {
      if (userBookmarkList[k].isFetched) {
        loadedUrls.push(userBookmarkList[k].url);
      }
    }

    homeProvider.getLinkSql(false).then((links) => {
      userBookmarkList = [];

      for (var i = 0; i < links.length; i++) {
        var isFetched = false;
        if (loadedUrls.length != 0) {
          if (loadedUrls.indexOf(links[i].url) != -1) {
            isFetched = true;
          }
        }
        var initials = "";
        if (links[i].title) {
          initials = links[i].title.charAt(0).toUpperCase();
        }
        var favPath = "";
        if (isFetched) {
          let md5Url = MD5.MD5(links[i].url);
          let favImageName = "fav_" + md5Url;
          favPath = "file://" + RNFetchBlob.fs.dirs.DocumentDir + "/" + favImageName + ".jpg";
        }
        if (links[i].faviconUrl) {
          favPath = links[i].faviconUrl;
        }
        userBookmarkList.push({
          id: links[i].id,
          title: links[i].title,
          url: links[i].url,
          faviconUrl: links[i].faviconUrl,
          isLibrary: links[i].isLibrary,
          isFetched: isFetched,
          faviconPath: favPath,
          inactive: false,
          initials: initials,
          createdAt: links[i].createdAt,
          updatedAt: links[i].updatedAt
        });
        nonLibraryLinkListCount = nonLibraryLinkListCount + 1;
        var favUrl = links[i].faviconUrl;
        if (!isFetched) {
          if (favUrl) {
            this.cacheAndLoadUBImage(favUrl, links[i].id);
          } else {
            this.initUBImage(links[i].url, links[i].id);
          }
        }
      }

      if (userBookmarkList.length < userGridMax) {
        userBookmarkList.push({
          id: "addId",
          title: translate("ADD"),
          url: "",
          inactive: true,
          faviconUrl: ""
        });
      }

      this.setState({ userBookmarkList: userBookmarkList });
      if (isGraph)
        this.setState({ isBookmarkLoading: false })
    });

  }

  // to get list of search engines from sqlite
  getSearchConfigOffline() {
    homeProvider.getSearchConfigSql().then(async (configList) => {
      searchConfigList = [];
      var id, iconURL, isSelected, selectedIconUrl, shouldSetFirstSE = true;
      for (var i = 0; i < configList.length; i++) {
        id = configList[i].id;
        iconURL = configList[i].iconURL;
        isSelected = configList[i].isSelected;

        if (isSelected) {
          varProvider.searchUrl = configList[i].searchURL;
          varProvider.searchEngine = configList[i].title;
          selectedIconUrl = iconURL;
          shouldSetFirstSE = false;
        }
        searchConfigList.push({
          id: id,
          title: configList[i].title,
          searchURL: configList[i].searchURL,
          iconURL: iconURL,
          orderIndex: configList[i].orderIndex,
          isSelected: isSelected
        });
      }
      if (configList?.length > 0 && shouldSetFirstSE) {
        varProvider.searchUrl = configList[0].searchURL;
        varProvider.searchEngine = configList[0].title;
        selectedIconUrl = configList[0].iconURL;
      }
      const itemWithSearchURL = searchConfigList?.find(item => item.searchURL.includes("browse/search/local?search"));
      if (itemWithSearchURL) {
        const iconURL = itemWithSearchURL.iconURL;
        varProvider.selectedSearchConfigPath = iconURL;
      } else {
        varProvider.selectedSearchConfigPath = ""
      }
      if (selectedIconUrl) {
        if (this.checkIsFromLocalSearch(varProvider.searchUrl)) {
          varProvider.isDefaultSearchActive = true;
        } else {
          varProvider.isDefaultSearchActive = false;
        }
        this.setState({
          searchConfigRefresh: !this.state.searchConfigRefresh,
          selectedSearchConfigPath: selectedIconUrl
        });
      } else {
        this.setState({
          searchConfigRefresh: !this.state.searchConfigRefresh
        });
      }
    });
  }

  // to fetch and update list of library recommends link and user's bookmark
  getBookmarkLinksAgain() {
    homeProvider.getHomeScreenDataGraph().then((data) => {
      var links = data.links;
      var libLinks = data.libLinks;
      //insert library links in sqlite
      homeProvider.insertBookmarkLink(libLinks, 1).then(() => {
        this.processLibBookmarkLinkList(libLinks, libBookmarkList)
      });
      //insert non library links in sqlite
      homeProvider.insertBookmarkLink(links, 0).then(() => {
        this.processUserBookmarkLinkList(links, userBookmarkList);
      });
    });
  }

  // to fetch home screen layout, search engines and other settings from api
  getAppSettings(isInit) {
    homeProvider.getAppSettingsGraph().then((data) => {
      var updatedAtValue = data.updatedAt;
      var shouldShowJournalDetail = data.shouldShowJournalDetail ? "true" : "false";
      var allowFormSubmission = data.allowFormSubmission ? "true" : "false";
      var optionalProxy = data.optionalProxy ? "true" : "false";
      varProvider.allowFormSubmission = data.allowFormSubmission ? true : false;
      varProvider.isAiChatbotEnabled = data.isAiChatbotEnabled;
      varProvider.isVPNOptional = data.optionalProxy;
      varProvider.PPAConfig = data.ppaConfig && data.ppaConfig[0];
      var homeLayout = data.homeLayout;
      var brandCoverType = baseCoverType, userBookmarkMax = baseUserBookmarkMax, recentlySaved = baseRecentlySaved;
      if (homeLayout) {
        brandCoverType = homeLayout.brandCoverType ? homeLayout.brandCoverType : brandCoverType;
        userBookmarkMax = homeLayout.userBookmarkMax ? homeLayout.userBookmarkMax : userBookmarkMax;
        recentlySaved = (typeof (homeLayout.recentlySaved) == "boolean") ? homeLayout.recentlySaved : recentlySaved;
        varProvider.addressBarEnabled = homeLayout.addressBarEnabled === false ? false : true;
        userGridMax = userBookmarkMax
      }
      // store all home layout settings values in local storage
      storageProvider.setItem("optionalProxy", optionalProxy);
      AsyncStorage.multiGet(["allowUserstoManageValue", "vpnDefaultStatus"]).then((data) => {
        if (data[0][1] == null || data[0][1] == "") {
          conProvider.getProxyTypeGraph().then(() => {
            this.checkIfVPNCreated();
          })
        } else {
          varProvider.vpnDefaultStatus = data[1][1] == "ON" ? "ON" : (data[1][1] == "OFF") ? "OFF" : null;
          varProvider.allowUserstoManageValue = (data[0][1] == 'true') ? true : false;
          this.checkIfVPNCreated();
        }
      }).catch((error) => {
      })
      AsyncStorage.multiSet([
        ["brandCoverType", brandCoverType],
        ["userBookmarkMax", userBookmarkMax.toString()],
        ["displayRecentlySaved", recentlySaved.toString()],
        ["addressBarEnabled", varProvider.addressBarEnabled.toString()]
      ]);

      this.setState({
        displayRecentlySaved: recentlySaved,
        brandCoverType: brandCoverType,
        isVPNOptional: data.optionalProxy
      });

      var appSettingId = "";
      if (data.id) {
        appSettingId = data.id;
      }
      AsyncStorage.setItem("coverImageId", appSettingId);
      AsyncStorage.setItem("shouldShowJournalDetail", shouldShowJournalDetail);
      AsyncStorage.setItem("allowFormSubmission", allowFormSubmission);

      if (brandCoverType == staticConfig.coverTypeImage) {
        AsyncStorage.getItem("coverUpdatedAt").then((coverDate) => {
          if (coverDate != updatedAtValue) {
            this.saveImage(data.coverUrl, appSettingId, "cover", true).then((path) => {
              AsyncStorage.setItem("coverUpdatedAt", updatedAtValue);
              this.setState({ coverUrl: path + homeProvider.addRandomStrToImgPath() });
              varProvider.coverUrl = path + homeProvider.addRandomStrToImgPath()
            }).catch(() => {
              this.setState({ coverUrl: imageJson.placeholder_cover });
              varProvider.coverUrl = imageJson.placeholder_cover
            });
          }
        });
      }

      AsyncStorage.getItem("logoUpdatedAt").then((logoDate) => {
        if (logoDate != updatedAtValue) {
          this.saveImage(data.logoUrl, appSettingId, "logo", true).then((path) => {
            AsyncStorage.setItem("logoUpdatedAt", updatedAtValue);
            this.setState({ logoUrl: path + homeProvider.addRandomStrToImgPath() });
            varProvider.logoUrl = path + homeProvider.addRandomStrToImgPath()
          }).catch(() => {
            this.setState({ logoUrl: imageJson.placeholder_logo });
            varProvider.logoUrl = imageJson.placeholder_logo
          });
        }
      });

      this.processSearchConfigList(data.searchConfigs);
      if (isInit) {
        this.getHomeScreenData();
      }

    }).catch(() => {
      if (isInit) {
        this.getHomeScreenData();
      }
    });
  }
  // processing library bookmark list
  processLibBookmarkLinkList(bookmarkList, localList) {
    if (bookmarkList) {
      if (bookmarkList.length != 0) {
        var newlinkId = [];
        for (var i = 0; i < bookmarkList.length; i++) {
          newlinkId.push(bookmarkList[i].id);
        }

        var toDeleteId = [];
        for (var j = 0; j < localList.length; j++) {
          if (newlinkId.indexOf(localList[j].id) == -1) {
            //delete this link
            if (localList[j].id != "addId") {
              toDeleteId.push(localList[j].id);
            }
          }
        }

        if (toDeleteId.length != 0) {
          //delete this id from sqlite
          homeProvider.deleteLinkSql(toDeleteId).then(() => {
            this.getLibLinksOffline(true);
          });
        } else {
          this.getLibLinksOffline(true);
        }
      } else {
        //delete all library bookmark links from sqlite table
        var toDeleteId = [];
        for (var i = 0; i < localList.length; i++) {
          if (localList[i].id != "addId") {
            toDeleteId.push(localList[i].id);
          }
        }
        if (toDeleteId.length != 0) {
          //delete this id from sqlite
          homeProvider.deleteLinkSql(toDeleteId).then(() => {
            this.getLibLinksOffline(true);
          });
        } else {
          this.getLibLinksOffline(true);
        }
      }
    } else {
      this.getLibLinksOffline(true);
    }
  }

  //processing user bookmark list
  processUserBookmarkLinkList(bookmarkList, localList) {
    if (bookmarkList) {
      if (bookmarkList.length != 0) {
        var newlinkId = [];
        for (var i = 0; i < bookmarkList.length; i++) {
          newlinkId.push(bookmarkList[i].id);
        }

        var toDeleteId = [];
        for (var j = 0; j < localList.length; j++) {
          if (newlinkId.indexOf(localList[j].id) == -1) {
            //delete this link
            if (localList[j].id != "addId") {
              toDeleteId.push(localList[j].id);
            }
          }
        }

        if (toDeleteId.length != 0) {
          //delete this id from sqlite
          homeProvider.deleteLinkSql(toDeleteId).then(() => {
            this.getUserBookMarksOffline(true);
          });
        } else {
          this.getUserBookMarksOffline(true);
        }
      } else {
        //delete all library bookmark links from sqlite table
        var toDeleteId = [];
        for (var i = 0; i < localList.length; i++) {
          if (localList[i].id != "addId") {
            toDeleteId.push(localList[i].id);
          }
        }
        if (toDeleteId.length != 0) {
          //delete this id from sqlite
          homeProvider.deleteLinkSql(toDeleteId).then(() => {
            this.getUserBookMarksOffline(true);
          });
        } else {
          this.getUserBookMarksOffline(true);
        }
      }
    } else {
      this.getUserBookMarksOffline(true);
    }
  }
  // configList consist of list of search engine from graph api
  processSearchConfigList(configList) {
    if (configList) {
      if (configList.length != 0) {
        var newConfigId = [];
        var firstSearchConfigId = this.getMinimumOrderIndexId(configList); // getMinimumOrderIndexId gets the first search engine index
        for (var i = 0; i < configList.length; i++) {
          newConfigId.push(configList[i].id);
        }

        var toDeleteId = [];
        for (var j = 0; j < searchConfigList.length; j++) {
          if (newConfigId.indexOf(searchConfigList[j].id) == -1) {
            //delete this searchconfig
            toDeleteId.push(searchConfigList[j].id);
          }
        }

        if (toDeleteId.length != 0) {
          //delete this id from sqlite
          //delete the seach engine from the sqlite if it gets deleted from the graph api.
          homeProvider.deleteSearchConfigSql(toDeleteId).then(() => {
            this.getSearchConfigOffline(); // checks if the selected search engine is deleted
          });
        } else {
          this.getSearchConfigOffline(); // checks if the selected search engine is deleted
        }
      } else {
        //delete all search engines from sqlite table
        var toDeleteId = [];
        for (var i = 0; i < searchConfigList.length; i++) {
          toDeleteId.push(searchConfigList[i].id);
        }
        if (toDeleteId.length != 0) {
          //delete this id from sqlite
          //delete the seach engine from the sqlite if it gets deleted from the graph api.
          homeProvider.deleteSearchConfigSql(toDeleteId).then(() => {
            this.getSearchConfigOffline();
          });
        } else {
          this.getSearchConfigOffline();
        }
      }
    } else {
      this.getSearchConfigOffline();
    }
  }

  getMinimumOrderIndexId(configList) {
    var minOrderIndex = configList[0].orderIndex;
    var index = 0;
    for (var i = 0; i < configList.length; i++) {
      if (minOrderIndex > configList[i].orderIndex) {
        minOrderIndex = configList[i].orderIndex;
        index = i;
      }
    }
    let scId = configList[index].id;
    return scId;
  }

  // to fetch home screen data from api and store in sqlite tables
  getHomeScreenData() {
    homeProvider.getHomeScreenDataGraph().then((data) => {
      var links = data.links;
      var libLinks = data.libLinks;
      var aKeywords = data.searchKeywords;
      var oldKeywordsList = keywordList;
      keywordList = [];
      var newKeywordIds = [];
      for (var n = 0; n < aKeywords.length; n++) {
        newKeywordIds.push(aKeywords[n].id);
      }

      this.getDeletedKeywordIds(newKeywordIds, oldKeywordsList);

      homeProvider.insertBookmarkLink(libLinks, 1).then(() => {
        this.processLibBookmarkLinkList(libLinks, libBookmarkList)
      });
      homeProvider.insertBookmarkLink(links, 0).then(() => {
        this.processUserBookmarkLinkList(links, userBookmarkList);
      });

    }).catch((err) => {
      this.getLibLinksOffline(false)
      this.getUserBookMarksOffline(false);
    });
  }

  getDeletedKeywordIds(newKeywordIds, oldKeywordsList) {
    var deletedIds = [];
    for (var i = 0; i < oldKeywordsList.length; i++) {
      if (newKeywordIds.indexOf(oldKeywordsList[i].id) == -1) {
        deletedIds.push(oldKeywordsList[i].id);
      }
    }

    if (deletedIds.length != 0) {
      homeProvider.deleteSearchKeywordsSql(deletedIds).then(() => {
      });
    }
  }

  getFaviconUrl(url) {
    return new Promise((resolve) => {
      homeProvider.getFaviconUrl(url).then((data) => {
        var iconArray = data["icons"];
        var faviconUrl;
        if (iconArray && iconArray.length != 0) {
          faviconUrl = iconArray[0]["url"];
        }

        resolve(faviconUrl);
      }).catch(() => {
        resolve();
      });
    });
  }

  // loading library bookmark images by faviconUrl
  cacheAndLoadLBImage(favUrl, id) {
    for (var i = 0; i < libBookmarkList.length; i++) {
      if (libBookmarkList[i].id == id) {
        libBookmarkList[i].faviconPath = favUrl;
        libBookmarkList[i].isFetched = true;
      }
    }
  }

  // loading user bookmark images by faviconUrl
  cacheAndLoadUBImage(favUrl, id) {
    for (var i = 0; i < userBookmarkList.length; i++) {
      if (userBookmarkList[i].id == id) {
        userBookmarkList[i].faviconPath = favUrl;
        userBookmarkList[i].isFetched = true;
      }
    }
    this.setState({
      userBookmarkList: userBookmarkList,
    });
  }

  // initialising library bookmark image saving and loading process
  initLBImage(url, id) {
    let md5Url = MD5.MD5(url);
    var favImageName = "fav_" + md5Url;
    this.checkImage(favImageName).then((exist) => {
      if (exist) {
        this.loadLBFavImage(favImageName, id);
      } else {
        this.getFaviconUrl(url).then((favUrl) => {
          if (favUrl) {
            this.saveImage(favUrl, md5Url, "fav", false).then((path) => {
              this.loadLBFavImage(favImageName, id);
            });
          }
        });
      }
    });
  }

  // initialising user bookmark image saving and loading process
  initUBImage(url, id) {
    let md5Url = MD5.MD5(url);
    var favImageName = "fav_" + md5Url;
    this.checkImage(favImageName).then((exist) => {
      if (exist) {
        this.loadUBFavImage(favImageName, id);
      } else {
        this.getFaviconUrl(url).then((favUrl) => {
          if (favUrl) {
            this.saveImage(favUrl, md5Url, "fav", false).then((path) => {
              this.loadUBFavImage(favImageName, id);
            }).catch((error) => {
            });
          }
        }).catch((error) => {
        });
      }
    });
  }

  // loading fetched Library bookmark image
  loadLBFavImage(imageName, id) {
    var path = "file://" + RNFetchBlob.fs.dirs.DocumentDir + "/" + imageName + ".jpg";
    for (var i = 0; i < libBookmarkList.length; i++) {
      if (libBookmarkList[i].id == id) {
        libBookmarkList[i].faviconPath = path;
        libBookmarkList[i].isFetched = true;
      }
    }
  }

  // loading fetched user bookmark image
  loadUBFavImage(imageName, id) {
    var path = "file://" + RNFetchBlob.fs.dirs.DocumentDir + "/" + imageName + ".jpg";
    for (var i = 0; i < userBookmarkList.length; i++) {
      if (userBookmarkList[i].id == id) {
        userBookmarkList[i].faviconPath = path;
        userBookmarkList[i].isFetched = true;
      }
    }
    this.setState({ userBookmarkList: JSON.parse(JSON.stringify(userBookmarkList)) });
  }

  checkImage(id) {
    return new Promise((resolve) => {
      var path = RNFetchBlob.fs.dirs.DocumentDir + "/" + id + ".jpg";
      RNFetchBlob.fs.exists(path).then((exist) => {
        resolve(exist);
      }).catch(() => {
        resolve(false);
      });
    });
  }

  // fetch and save image in file
  saveImage(url, id, imageName, needToCheckIfExist) {
    return new Promise((resolve, reject) => {
      var temporaryPath, targetPath;
      if (imageName) {
        temporaryPath = RNFetchBlob.fs.dirs.DocumentDir + "/temp_" + imageName + "_" + id + ".jpg";
        targetPath = RNFetchBlob.fs.dirs.DocumentDir + "/" + imageName + "_" + id + ".jpg";
      } else {
        temporaryPath = RNFetchBlob.fs.dirs.DocumentDir + "/temp_" + id + ".jpg";
        targetPath = RNFetchBlob.fs.dirs.DocumentDir + "/" + id + ".jpg";
      }

      RNFetchBlob
        .config({
          fileCache: true,
          // by adding this option, the temp files will have a file extension
          path: temporaryPath
        })
        .fetch('GET', url, {
        })
        .then(async (res) => {
          // the temp file path with file extension `png`
          // console.log(res);
          // console.log('The file saved to ', res.path());
          if (res["respInfo"] && res["respInfo"]["headers"]) {
            var types = colProvider.findValueOfProperty(res["respInfo"]["headers"], "content-type");
            if (types.length != 0) {
              var ctype = types[0];
              // check if downloaded file type is image or not. so we've kept two condition that we usually receive download fails
              if (ctype.indexOf("xml") == -1 && ctype.indexOf("html") == -1) {

                if (needToCheckIfExist) {
                  let isExist = await RNFetchBlob.fs.exists(targetPath);
                  if (isExist) {
                    await RNFetchBlob.fs.unlink(targetPath).catch((error) => { });
                  }
                }

                RNFetchBlob.fs.mv(temporaryPath, targetPath).then((data) => {
                  // console.log("file renamed successfully");
                  var resolvedPath = "file://" + targetPath;
                  resolve(resolvedPath);
                }).catch((err) => {
                  reject();
                  RNFetchBlob.fs.unlink(targetPath).catch((error) => { });
                });

              } else {
                reject();
              }
            } else {
              reject();
            }
          } else {
            reject();
          }
        }).catch((err) => {
          reject(err);
        });
    });
  }

  setSearchInputValue(item) {
    this.getSearchText(item);
  }


  onFocus = (isBookmarkMode) => {
    if (isBookmarkMode) {
      addBookmarkMode = true
    }
    keywordList = [];
    this.setState({ isMicVisible: false, isFocused: true, makeSearchInputFocusable: true, renderbottomsheet: false });
    this.hideBottomSheet();
  }
  closeCallbackForActiveModal = () => {
    isModalActive = false;
    shouldFocusOnHome = false;
  }

  closeCallbackForUniversal = () => {
    this.isFocused();
  }

  onBlur = () => {
    addBookmarkMode = false;
    isSearchActive = false;
    this.hideBottomSheet();
    varProvider.isUniversalSearchActive = false;
    varProvider.isLocalSearchActive = false;
    varProvider.isFromUniversalWidget = false;
    varProvider.isFromUniversalSearch = false;
    this.setState({ isFocused: false, makeSearchInputFocusable: false, isMicVisible: true, openUniversalSearch: false })
    setTimeout(() => {
      this.setState({ renderbottomsheet: true })
    }, 100); //recenly saved dragged issue in android
  }

  async openBrowserSearch(str, source) {
    Keyboard.dismiss();
    const { navigate } = this.props.navigation;
    if (source == "MyLOFT" || (varProvider.isUniversalSearchActive && source != varProvider.searchEngine) || (source == "MyLOFT" && varProvider.isDefaultSearchActive)) {
      varProvider.searchUniversalText = str;
      varProvider.isUniversalSearchActive = true
      this.setState({ openUniversalSearch: true })
      this.setState({ isFocused: false })
      messageService.sendMessage(varProvider.searchUniversalTab, str)
      suggestRecentSearchProvider.addSearchKeyword(str);
      analyticsProvider.logUniversalSearchEvent(str);
      analyticsProvider.logSearchKeywordEvent(str, screenNames.Home);
      clickTime = moment().format('hh:mm:ss a');
      isSearchActive = true;
      searchText = str;
      uniTabIndex = null;
    }
    else {
      if (connection.isConnectedFun() && (addBookmarkMode || (this.state.isVPNConfigAccepted || this.state.isVPNOptional))) {
        var isURL = colProvider.isURL(str.toLowerCase());
        var isBookmarkMode = addBookmarkMode ? true : false;
        if (isURL && varProvider.addressBarEnabled) {
          if ((varProvider.halfAlertViewShown == null && varProvider.halfAlertViewShown != true) || (varProvider.halfAlertViewShown != true && varProvider.checkIf24HoursPassed)) {
            isModalActive = true
            this.onBlur();
            searchText = "";
            navigate("BrowserViewAlert", { "refScreen": screenNames.Home, "closeCallbackForActiveModal": this.closeCallbackForActiveModal(), "callBackOpenBrowser": this.callBackOpenBrowserWithBookmarkMode.bind(this, str, str, source, isBookmarkMode, 'isURL') });
          } else {
            this.callBackOpenBrowserWithBookmarkMode(str, str, source, isBookmarkMode, 'isURL')
          }
        } else {
          var url;
          if (varProvider.searchUrl) {
            if (addBookmarkMode) {
              url = config.searchUrl + str;
            } else {
              url = varProvider.searchUrl.replace(/{param}/g, str);
            }
          } else {
            url = config.searchUrl + str;
          }
          if ((varProvider.halfAlertViewShown == null && varProvider.halfAlertViewShown != true) || (varProvider.halfAlertViewShown != true && varProvider.checkIf24HoursPassed)) {
            isModalActive = true
            this.onBlur();
            searchText = "";
            navigate("BrowserViewAlert", { "refScreen": screenNames.Home, "closeCallbackForActiveModal": this.closeCallbackForActiveModal(), "callBackOpenBrowser": this.callBackOpenBrowserWithBookmarkMode.bind(this, url, str, source, isBookmarkMode, 'searchUrl') });
          } else {
            this.callBackOpenBrowserWithBookmarkMode(url, str, source, isBookmarkMode, "searchUrl")
          }
        }
        addBookmarkMode = false;
      } else {
        varProvider.searchUniversalText = str;
        searchText = str;
        varProvider.isUniversalSearchActive = true
        this.setState({ openUniversalSearch: true })
        this.setState({ isFocused: false })
        messageService.sendMessage(varProvider.searchUniversalTab, str);
        suggestRecentSearchProvider.addSearchKeyword(str);
        analyticsProvider.logUniversalSearchEvent(str);
        analyticsProvider.logSearchKeywordEvent(str, screenNames.Home);
        clickTime = moment().format('hh:mm:ss a');
        isSearchActive = true;
      }
    }
    // searchText = "";
  }



  browserSearch(str, source) {
    this.openBrowserSearch(str, source);
    suggestedList = [];
    this.setState({
      isFocused: false,
      isTyping: false,
      suggestRefresh: !this.state.suggestRefresh,
      makeSearchInputFocusable: false
    });
    if (this.searchInput) {
      this.searchInput.clear();
      if (Platform.OS === 'ios') {
        this.searchInput.setNativeProps({ text: ' ' });
        setTimeout(() => {
          this.searchInput.clear();
        }, 5);
      }
    }

    addBookmarkMode = false;
  }

  onSubmitSearch() {
    var text = searchText;
    if (text) {
      var trimmedText = text.trim();
      if (trimmedText) {
        if (varProvider.isDefaultSearchActive) {
          this.browserSearch(trimmedText, "MyLOFT");
        } else {
          this.browserSearch(trimmedText, "Home");
        }
      }
    } else this.onBlur();
  }


  // to delete user bookmark
  deleteGridItem = (item) => {
    if (connection.isConnectedFun()) {
      var tempList = [];
      tempList.push({ id: item.id });
      homeProvider.deleteLinkGraph(tempList, item).then(() => {
        var tempListSql = [];
        tempListSql.push(item.id);
        homeProvider.deleteLinkSql(tempListSql).then(() => {
          const updatedList = this.state.userBookmarkList.filter(bookmark => bookmark.id !== item.id);
          const shouldAddAddId = updatedList.length < userGridMax && updatedList[updatedList.length - 1].id !== "addId";
          const newUserBookmarkList = shouldAddAddId ? [...updatedList, {
            id: "addId",
            title: translate("ADD"),
            url: "",
            inactive: true,
            faviconUrl: ""
          }] : updatedList;

          this.setState({ userBookmarkList: newUserBookmarkList, deleteBookmarkModal: false });
        }).catch((error) => {
          // console.log('error', error);
        });
      }).catch((error) => {
        // console.log('error', error);
      });
    } else {
      const props = {
        IsBottomOffset: true,
        type1: toastProvider.TOAST_ERROR,
        title1: translate("PLEASE_CONNECT")
      }
      toastProvider.show(props);
    }
  }

  map(num, in_min, in_max, out_min, out_max) {
    return (num - in_min) * (out_max - out_min) / (in_max - in_min) + out_min;
  }

  checkIsFromLocalSearch = (url) => {
    if (String(url).includes("browse/search/local?search")) {
      return true;
    } else {
      return false;
    }
  }

  // to change the search engine
  changeSearchEngine = async (item) => {
    if (this.checkIsFromLocalSearch(item.searchURL)) {
      varProvider.isDefaultSearchActive = true;
    } else {
      varProvider.isDefaultSearchActive = false;
    }
    for (var i = 0; i < searchConfigList.length; i++) {
      searchConfigList[i].isSelected = false;
    }
    item.isSelected = true;
    varProvider.searchUrl = item.searchURL;
    varProvider.searchEngine = item.title;

    this.setState({
      selectedSearchConfigPath: item.iconURL,
      searchConfigRefresh: !this.state.searchConfigRefresh
    });
    homeProvider.updateSearchConfig(item.id);

    this.logSearchEngineChangeEvent(item.title);
    let postHogJson = { "name": item.title };
    analyticsProvider.logPosthogAnalyticsJson(posthogEvents.ChangeSearchEngine, postHogJson);
  }

  logSearchEngineChangeEvent(name) {
    let searchEngineChangeJson = {
      "name": name
    };
    analyticsProvider.logAnalyticsJson("SearchEngineChange", searchEngineChangeJson);
  }

  openDescription = (item, networkDriven, randomNumber) => {
    if (this.state.isVPNConfigAccepted || this.state.isVPNOptional || !networkDriven) {
      cloneIt = item;
      cloneIt["randomNumber"] = randomNumber;
      this.setState({ contentDescOpen: true })
      isModalActive = true
    } else {
      addVPNPopup = true;
      if (varProvider.VPNShownFirstTime) {
        this.setState({ permissionModal: true });
      }
      varProvider.contentClicked = true; //this flag is for shake animation of VPN banner while clicking lib item
      this.scrollListReftop?.scrollTo({ x: 0, y: -20000, animated: true });
      this.bottomSheetRef?.current?.current?.collapse();
    }
  }

  openDeeplink = (url, isIndependent) => {
    const bottomSheet = this.bottomSheetRef?.current?.current;
    if (isIndependent && bottomSheet) {
      if (isBottomSheetCollapsed) {
        bottomSheet.expand();
      } else {
        bottomSheet.collapse();
      }
    } else if (url?.includes(env.DEEPLINK_URL)) {
      varProvider.deepLinkUrl = url;
      this.deepLinkUrlHandle();
    } else {
      const { navigate } = this.props.navigation;
      navigate("BrowserView", { url: url, "isHome": true, callbackAddLink: this.callbackAddLink.bind(this), "refScreen": screenNames.Home });

    }
  }

  onTap = async (item, networkDriven, componentType, identifier, index, randomNumber) => {
    multiurlItemData = item;
    if (randomNumber) multiurlItemData["randomNumber"] = randomNumber;
    if (connection.isConnectedFun()) {
      if (this.state.isVPNConfigAccepted || !item.isLibrary || this.state.isVPNOptional || !networkDriven) {
        // Check if the URL contains any of the specified social media links
        const isSocialMediaLink = socialMediaLinks.some((link) => item.url.includes(link));
        if (item.url.includes(env.DEEPLINK_URL)) {
          varProvider.deepLinkUrl = item.url;
          this.deepLinkUrlHandle(); //if mybookmark or lib link is like deeplink url start with app.myloft.xyz then handle like deeplink function
        } else if (isSocialMediaLink) {
          Linking.openURL(item.url)
        } else if (item.multiUrls && item.multiUrls?.length > 1) {
          multiUrlsList = [];
          item.multiUrls.map((multiUrlsitem) => {
            multiUrlsList.push({ title: multiUrlsitem.resourceGroup.name, onPressFun: this.checkAndGotoBrowser.bind(this, multiUrlsitem.url, item, null, null, true, index) }) // true represent that there are more then one multiUrl
          })
          this.setState({ multiUrlsView: true })
        } else if (item.multiUrls?.length === 1) {
          this.checkAndGotoBrowser(item.multiUrls[0].url, item, null, null, true, index);
        } else {
          this.checkAndGotoBrowser(item.url, item, null, null, true, index);
        }
      } else {
        addVPNPopup = true;
        if (varProvider.VPNShownFirstTime) {
          this.setState({ permissionModal: true });
        }
        varProvider.contentClicked = true; //this flag is for shake animation of VPN banner while clicking lib item
        this.scrollListReftop?.scrollTo({ x: 0, y: -20000, animated: true })
      }
    } else {
      let props = {
        IsBottomOffset: true,
        type1: toastProvider.TOAST_ERROR,
        title1: translate("PLEASE_CONNECT")
      }
      toastProvider.show(props);
    }
  }

  checkS3Url = (item, type, identifier, index) => {
    if (item.url.includes("s3://")) {
      this.downloadFromLink(item, true, type, identifier, index)
    } else {
      this.checkAndGotoBrowser(item.url, item, type, identifier, false, index)
    }
  }

  downloadFromLink = (item, retry, type, identifier, index) => {
    this.setState({ isLinkLoading: true });
    conProvider.getDownloadURlFromS3(item).then((url) => {
      this.setState({ isLinkLoading: false });
      setTimeout(() => {
        this.checkAndGotoBrowser(url, item, type, identifier, false, index)
      }, 800)
      // this.logContentOpenEvent(item.type, item.id)
    }).catch((error) => {
      if (retry) {
        this.downloadFromLink(item, false, type, identifier, index)
      }
      else {
        this.setState({ isLinkLoading: false });
        setTimeout(() => {
          let props = {
            IsBottomOffset: true,
            type1: toastProvider.TOAST_ERROR,
            title1: translate("PLEASE_CONERROR_UNKNOWN_DESCNECT")
          }
          toastProvider.show(props);
        }, 400)
      }
    });
  }

  checkAndGotoBrowser = async (url, item, type, identifier, libAndBookmarkflag, index, apiType, internalApiId) => {
    this.setState({ multiUrlsView: false });
    const { navigate } = this.props.navigation;
    if ((varProvider.halfAlertViewShown == null && varProvider.halfAlertViewShown != true) || (varProvider.halfAlertViewShown != true && varProvider.checkIf24HoursPassed)) {
      isModalActive = true
      searchText = "";
      navigate("BrowserViewAlert", { "refScreen": screenNames.Home, "closeCallbackForActiveModal": this.closeCallbackForActiveModal(), "callBackOpenBrowser": libAndBookmarkflag ? this.callBackOpenBrowser.bind(this, url, item) : this.callBackSDUIOpenBrowser.bind(this, url, item, type, identifier, index) });
    } else {
      if (libAndBookmarkflag) {
        this.callBackOpenBrowser(url, item)
      } else {
        this.callBackSDUIOpenBrowser(url, item, type, identifier, index, apiType, internalApiId)
      }
    }
  }

  WidgetActionPosthog(item, identifier, type, index) {
    try {
      let postHogJson;
      if (cardGridReportingData[identifier] && cardGridReportingData[identifier][index]) {
        postHogJson = {
          "type": "Open",
          "id": item.id,
          "url": item.url,
          "module": "Sdui",
          "widgetId": identifier,
          "widgetName": type,
          "itemIndex": index + 1,
          ...cardGridReportingData[identifier][index]
        };
      } else {
        postHogJson = {
          "type": "Open",
          "id": item.id,
          "url": item.url,
          "module": "Sdui",
          "widgetId": identifier,
          "widgetName": type,
          "itemIndex": index + 1,
        };
      }
      analyticsProvider.logPosthogAnalyticsJson(posthogEvents.WidgetAction, postHogJson);
    } catch (error) {
    }
  }

  onSDUIComponentTap = async (item, networkDriven, type, identifier, index, randomNumber, apiType, internalApiId) => {
    try {
      multiurlItemData = item;
      if (randomNumber) multiurlItemData["randomNumber"] = randomNumber;
      if (connection.isConnectedFun()) {
        if (this.state.isVPNConfigAccepted || this.state.isVPNOptional || !networkDriven) {
          // Check if the URL contains any of the specified social media links
          const isSocialMediaLink = socialMediaLinks.some((link) => item.url.includes(link));
          if (item.url.includes(env.DEEPLINK_URL)) {
            varProvider.deepLinkUrl = item.url;
            this.deepLinkUrlHandle(); //if mybookmark or lib link is like deeplink url start with app.myloft.xyz then handle like deeplink function
            this.WidgetActionPosthog(item, identifier, type, index)
          } else if (isSocialMediaLink) {
            Linking.openURL(item.url)
          } else {
            if (item.type == staticConfig.link || item.type == staticConfig.file) {
              this.checkS3Url(item, type, identifier, index)
            } else {
              if (item.multiUrls && item.multiUrls?.length > 1) {
                multiUrlsList = [];
                item.multiUrls.map((multiUrlsitem) => {
                  multiUrlsList.push({ title: multiUrlsitem.resourceGroup.name, onPressFun: this.checkAndGotoBrowser.bind(this, multiUrlsitem.url, item, type, identifier, false, index) }) // true represent that there are more then one multiUrl
                })
                this.setState({ multiUrlsView: true })
              } else if (item.multiUrls?.length === 1) {
                this.checkAndGotoBrowser(item.multiUrls[0].url, item, type, identifier, false, index, apiType, internalApiId);
              } else {
                this.checkAndGotoBrowser(item.url, item, type, identifier, false, index, apiType, internalApiId);
              }
            }
          }
        } else {
          addVPNPopup = true;
          if (varProvider.VPNShownFirstTime) {
            this.setState({ permissionModal: true });
          }
          varProvider.contentClicked = true; //this flag is for shake animation of VPN banner while clicking lib item
          this.scrollListReftop?.scrollTo({ x: 0, y: -20000, animated: true });
          this.bottomSheetRef?.current?.current?.collapse();
        }
      } else {
        let props = {
          IsBottomOffset: true,
          type1: toastProvider.TOAST_ERROR,
          title1: translate("PLEASE_CONNECT")
        }
        toastProvider.show(props);
      }
    } catch (error) {
    }
  }

  onRecentOrderTap = async (item, identifier) => {
    try {
      this.recentOrderIdentifier = identifier;
      if (connection.isConnectedFun()) {
        if (this.state.isVPNConfigAccepted || this.state.isVPNOptional) {
          isModalActive = true;
          this.setState({ recentOrderModal: true });
          recentOrderItem = item;
        } else {
          addVPNPopup = true;
          if (varProvider.VPNShownFirstTime) {
            this.setState({ permissionModal: true });
          }
          varProvider.contentClicked = true; //this flag is for shake animation of VPN banner while clicking lib item
          this.scrollListReftop?.scrollTo({ x: 0, y: -20000, animated: true });
          this.bottomSheetRef?.current?.current?.collapse();
        }
      } else {
        let props = {
          IsBottomOffset: true,
          type1: toastProvider.TOAST_ERROR,
          title1: translate("PLEASE_CONNECT")
        }
        toastProvider.show(props);
      }
    } catch (error) {
    }
  }

  logBookmarkOpenEvent(linkId, url, isLibraryLink, type, id) {
    let bookmarkOpenJson = {
      "linkId": linkId,
      "url": url,
      "isLibraryLink": (isLibraryLink == 1) ? "true" : "false",
    }
    if (isLibraryLink) {
      bookmarkOpenJson["type"] = type === "LinkTypeInstituteContent" ? "eResource" : "directURL"
      if (id)
        bookmarkOpenJson["eResourceId"] = id
    }
    analyticsProvider.logAnalyticsJson("BookmarkOpen", bookmarkOpenJson);
  }

  addLink() {
    if (connection.isConnectedFun()) {
      this.bookmarkMode(true)
    } else {
      let props = {
        IsBottomOffset: true,
        type1: toastProvider.TOAST_ERROR,
        title1: translate("PLEASE_CONNECT")
      }
      toastProvider.show(props);
    }
  }

  callbackLoadLink() {
    this.getUserBookMarksOffline(true);
  }

  callbackAddLink = (tempList) => {
    homeProvider.insertBookmarkLink(tempList, 0).then(() => {
      this.getUserBookMarksOffline(true);
    });
  }

  openSimpleBrowserView(deeplinkUrl, isVerifyCallback) {
    const { navigate } = this.props.navigation;
    let paramJson = { "url": deeplinkUrl, "refScreen": varProvider.currentScreen, "callbackResumeHomeCheck": this.callbackResumeHomeCheck };
    if (isVerifyCallback) {
      paramJson["callbackCheckVerifyEmail"] = this.callbackCheckVerifyEmail;
    }
    navigate('SimpleBrowserView', paramJson);
  }

  openHelp() {
    if (connection.isConnectedFun()) {
      const { navigate } = this.props.navigation;
      navigate('Help', { "fromLogin": false, "isModal": true, "refScreen": screenNames.Home });
    }
    else {
      let props = {
        IsBottomOffset: true,
        type1: toastProvider.TOAST_ERROR,
        title1: translate("PLEASE_CONNECT")
      }
      toastProvider.show(props);
    }
  }

  callbackVpnInfo() {
  }

  openVpnInfo = () => {
    this.setState({ permissionModal: false });
    const { navigate } = this.props.navigation;
    navigate('VpnInfo', { "isModal": true, "shouldShowDNSSetting": false, "callbackVpnInfo": this.callbackVpnInfo, "refScreen": screenNames.Home });
  }

  onCloseStepperModal = async (choice) => {
    const shouldCheckVPN = await conProvider.useShouldCheckVPNFlag();
    this.setState({ showStartProcessModal: false })
    onboardingprovider.modifiedGuideState({ id: "OnBoardingStepper", isShown: false, popModal: true, screenName: screenNames.Home })
    if (!varProvider.isVPNConfigured && shouldCheckVPN) {
      this.setState({ permissionModal: true })
    }
    if (Platform.OS == "android" || choice == undefined) {
      RNRefiner.showForm(config.refiner_survey_id, false)
      RefinerProvider.TrackEvent("OnBordingCompleted")
    } else if (choice == "addConfig") {
      const timer = setInterval(() => {
        if (!this.dealyRefiner) {
          RNRefiner.showForm(config.refiner_survey_id, false)
          RefinerProvider.TrackEvent("OnBordingCompleted")
          clearInterval(timer)
        }
      }, 3000)
    }
    this.triggerAICurateGuide();
    this.checkUpdateContentSQL();

  }

  checkUpdateContentSQL = () => {
    conProvider.getMenuItemSql().then((data) => {
      if (data.length == 0) {
        conProvider.getMenuItemsGraph().then((resJson) => {
        }).catch((error) => {
        });
      }
    }).catch(() => {
    });
  }
  triggerAICurateGuide = () => {
    if (SDUIhomeLayout && this.openAccessAvailable) {
      for (let i = 0; i < SDUIhomeLayout?.length; i++) {
        const props = SDUIhomeLayout[i];
        this.initialOpenAccessTimer = setTimeout(() => {
          if (props?.type === "open-access-article-list") {
            let eventObj = {
              event_name: "openAccessContentList",
              params: { name: screenNames.Home }
            }
            varProvider.triggerObserver?.next(eventObj)
          }
        }, 5000);
      }
    }
  }

  openVpnInfoBanner() {
    const { navigate } = this.props.navigation;
    navigate('VpnInfo', { "isModal": true, "shouldShowDNSSetting": false, "callbackVpnInfo": this.callbackVpnInfo, "refScreen": screenNames.Home });
  }

  openNotification() {
    if (connection.isConnectedFun()) {
      const { navigate } = this.props.navigation;
      let annCount = varProvider.currentUserStatus == "APPROVED" ? varProvider.badgeCount["announcement"] : 0;
      navigate('Notifications', { "refScreen": screenNames.Home, "sharedCount": varProvider.badgeCount["shared"], "announcementCount": annCount, "callbackNotification": this.callbackNotification });
    }
    else {
      let props = {
        IsBottomOffset: true,
        type1: toastProvider.TOAST_ERROR,
        title1: translate("PLEASE_CONNECT")
      }
      toastProvider.show(props);
    }
  }

  openAnnouncement() {
    if (connection.isConnectedFun()) {
      setTimeout(() => {
        const { navigate } = this.props.navigation;
        let annCount = varProvider.currentUserStatus == "APPROVED" ? varProvider.badgeCount["announcement"] : 0;
        navigate('Notifications', { screen: "Alerts", "refScreen": screenNames.Home, "sharedCount": varProvider.badgeCount["shared"], "announcementCount": annCount, "callbackNotification": this.callbackNotification });
      }, 1000);
    }
    else {
      let props = {
        IsBottomOffset: true,
        type1: toastProvider.TOAST_ERROR,
        title1: translate("PLEASE_CONNECT")
      }
      toastProvider.show(props);
    }
  }

  openPrivacyPolicy() {
    if (connection.isConnectedFun()) {
      const { navigate } = this.props.navigation;
      navigate('PrivacyPolicy', { isPrivacyPolicy: true, pageTitle: translate("PRIVACY_POLICY"), isModal: true, "refScreen": screenNames.SettingHelpCenter });
    } else {
      let props = {
        IsBottomOffset: true,
        type1: toastProvider.TOAST_ERROR,
        title1: translate("PLEASE_CONNECT")
      }
      toastProvider.show(props);
    }
  }

  openRecentOrders() {
    if (connection.isConnectedFun()) {
      const { navigate } = this.props.navigation;
      navigate('MyOrders', { refScreen: screenNames.Home, isVPNConfigAccepted: this.state.isVPNConfigAccepted, callbackMyOrders: this.callbackMyOrders });
    } else {
      let props = {
        IsBottomOffset: true,
        type1: toastProvider.TOAST_ERROR,
        title1: translate("PLEASE_CONNECT")
      }
      toastProvider.show(props);
    }
  }
  openAccessArticle() {
    if (connection.isConnectedFun()) {
      const { navigate } = this.props.navigation;
      navigate('AICurate', { refScreen: screenNames.Home, callbackDataUpdate: this.callbackMyOrders });
    } else {
      let props = {
        IsBottomOffset: true,
        type1: toastProvider.TOAST_ERROR,
        title1: translate("PLEASE_CONNECT")
      }
      toastProvider.show(props);
    }
  }

  callbackMyOrders = () => {
    this.loadHomeJson(SDUIhomeLayout);
  }

  openTermsOfService() {
    if (connection.isConnectedFun()) {
      const { navigate } = this.props.navigation;
      navigate('PrivacyPolicy', { isPrivacyPolicy: false, pageTitle: translate("TERMS_SERVICES"), isModal: true, "refScreen": screenNames.SettingHelpCenter });
    } else {
      let props = {
        IsBottomOffset: true,
        type1: toastProvider.TOAST_ERROR,
        title1: translate("PLEASE_CONNECT")
      }
      toastProvider.show(props);
    }
  }

  openUsagePolicy() {
    if (connection.isConnectedFun()) {
      const { navigate } = this.props.navigation;
      navigate('UsagePolicy', { flag: false, isModal: true, "refScreen": screenNames.Settings });
    }
    else {
      let props = {
        IsBottomOffset: true,
        type1: toastProvider.TOAST_ERROR,
        title1: translate("PLEASE_CONNECT")
      }
      toastProvider.show(props);
    }
  }

  onUCSuccess = () => {
    this.loadHomeJson(SDUIhomeLayout);
    this.setState({ UCSelectionModal: false });
  }

  onUCCancel = () => {
    this.setState({ UCSelectionModal: false });
  }

  openEResources = (cTitle, cType, menuItemId, filtervalue, singleItemId) => {
    let typeArr = [screenNames.Content, staticConfig.customLink, staticConfig.instituteContent, staticConfig.database,
    staticConfig.journal, staticConfig.ebook, staticConfig.customInstituteContent, staticConfig.filtered, staticConfig.favorite];

    varProvider.activeTabIndex = 1;
    const { navigate } = this.props.navigation;
    let paramJson = { "contentType": cType };
    if (filtervalue) {
      paramJson["filtervalue"] = filtervalue;
      paramJson["menuItemId"] = menuItemId.split("?")[0];
    } else {
      paramJson["menuItemId"] = menuItemId;
    }
    paramJson["singleItemId"] = singleItemId;
    paramJson["cTitle"] = cTitle;
    // console.log('paramJson', paramJson);
    if (typeArr.includes(varProvider.currentScreen) && varProvider.deepLinkObserver) {
      let resJson = {};
      paramJson["screen"] = screenNames.Content;
      resJson["params"] = paramJson;
      varProvider.deepLinkObserver.next(resJson);
    } else {
      navigate('Eresources', { screen: "Content", params: paramJson });
    }
  }

  openColTab(collectionId, searchText) {
    varProvider.activeTabIndex = 2;
    const { navigate } = this.props.navigation;
    let paramJson = { "collectionId": collectionId };
    if (searchText) {
      paramJson["searchText"] = searchText;
    }
    if (varProvider.currentScreen == screenNames.Collections && varProvider.deepLinkObserver) {
      let resJson = {};
      paramJson["screen"] = screenNames.Collections;
      resJson["params"] = paramJson;
      varProvider.deepLinkObserver.next(resJson);
    } else {
      setTimeout(() => {
        navigate('Collections', { screen: "Collections", params: paramJson });
      }, 500);
    }
  }

  openJournalArticleList(deeplinkParams) {
    if (connection.isConnectedFun()) {
      const { navigate } = this.props.navigation;
      navigate('JournalArticles', { deeplinkParams, "refScreen": screenNames.Home });
    }
    else {
      let props = {
        IsBottomOffset: true,
        type1: toastProvider.TOAST_ERROR,
        title1: translate("PLEASE_CONNECT")
      }
      toastProvider.show(props);
    }
  }

  openSettingsTab() {
    varProvider.isSettingsTabChanged = true;
    const { navigate } = this.props.navigation;
    navigate('SettingNewUI', { screen: screenNames.Settings });
  }

  openTags() {
    const { navigate } = this.props.navigation;
    navigate('Tags', { refScreen: screenNames.Home });
  }

  openServiceRequest() {
    const { navigate } = this.props.navigation;
    navigate('Services', { refScreen: screenNames.Home });
  }

  openFollowUs() {
    const { navigate } = this.props.navigation;
    navigate('FollowUs', { refScreen: screenNames.Home });
  }

  openHelpCenter() {
    const { navigate } = this.props.navigation;
    navigate('Help', { "fromLogin": false, "isModal": true, "refScreen": screenNames.Home });
  }

  openTutorialGuide() {
    const { navigate } = this.props.navigation;
    navigate('TutorialGuide', { refScreen: screenNames.Home });
  }

  openWeb = () => {
    if (connection.isConnectedFun()) {
      this.onFocus()
    }
    else {
      let props = {
        IsBottomOffset: true,
        type1: toastProvider.TOAST_ERROR,
        title1: translate("PLEASE_CONNECT")
      }
      toastProvider.show(props);
    }
  }


  closeDeleteBookmarkModal = () => {
    this.setState({ deleteBookmarkModal: false })
    isModalActive = false
  }

  opendeleteBookmarkModal = (item) => {
    cloneIt = item;
    this.setState({ deleteBookmarkModal: true })
    isModalActive = true
  }

  // This is func called to load image from service when there is a error while loading image from given favicon url
  faviconImageError = (item) => {
    try {
      for (var i = 0; i < libBookmarkList.length; i++) {
        if (libBookmarkList[i].id == item.id) {
          libBookmarkList[i].faviconPath = "";
          if (libBookmarkList[i].imgLoadRetry > 0) {
            libBookmarkList[i].imgLoadRetry = 0;
            this.initLBImage(item.url, item.id);
            this.loadLibRecDataInSDUI(libBookmarkList);
          }
          break;
        }
      }
    } catch (err) {

    }
  }

  logout = () => {
    setProvider.logout();
  }

  openTagModal = (item) => {
    cloneIt = item;
    tagList = [];
    if (item?.tagList?.length > 0)
      tagList = item.tagList;
    this.setState({ openTagModal: true })
    isModalActive = true
  }

  addTagsFromList(item) {
    cloneIt = item;
    this.closeTagBottomSheet();
    const { navigate } = this.props.navigation;
    navigate('AddTagMoveToSaveArticle', { displayType: 'AddTags', article: item, "callbackAddTag": this.callbackAddTag, "isModal": true, "refScreen": screenNames.Home });
  }

  closeTagBottomSheet = () => {
    this.setState({ openTagModal: false });
    isModalActive = false
  }

  // to have a expand and collapse smooth animation LayoutAnimation is used on user status warning box
  showUserStatusInfo = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    this.setState({ expandUserStatusInfo: !this.state.expandUserStatusInfo });
  }

  // to render recently saved article list
  renderSavedArticle = (content) => {

    return (
      <SavedArticle
        props={content.props}
        componentType={content["type"]}
        data={articleList}
        identifier={content["componentIdentifier"]}
        changeScrollEvent={this.changeScrollEvent}
        openDeeplink={this.openDeeplink}
        openArticleView={this.openArticleView}
        favoriteArticle={this.favoriteArticle}
        openModal={this.openModal}
        openTagModal={this.openTagModal}
        openAddTag={this.addTags}
        navigation={this.props.navigation}
        refresh={this.state.refresh}
        articleLoading={this.state.articleLoading}
        openEResources={this.openEResources}
        openWeb={this.openWeb}
        showSavedArticlesOnboarding={this.state.showSavedArticlesOnboarding}
        callBacktoDissmiss={this.callBacktoDissmiss}
      />
    )
  }



  callBackViewDetailBanner = (item, carouselRef, index) => {
    if (connection.isConnectedFun()) {
      cloneAnnouncement = item;
      carousel = carouselRef; //carousel ref created for the swipe left issue when item removed
      carouselIndex = index;
      setTimeout(() => {
        this.markReadPopup();
      }, 500);
      // this.setState({ showbanner: false });
      const { navigate } = this.props.navigation;
      navigate("NotificationData", { "id": item.id, "refScreen": screenNames.Banner });
      let postHogJson = { id: item.annId };
      analyticsProvider.logOpenAnnPostHogEvent("Announcement Data", postHogJson, screenNames.Banner)
    } else {
      let props = {
        IsBottomOffset: true,
        type1: toastProvider.TOAST_ERROR,
        title1: translate("PLEASE_CONNECT")
      }
      toastProvider.show(props);
    }
  }

  onClickBanner = (item, carouselRef, index) => {
    if (item.callToAction) {
      if (connection.isConnectedFun()) {
        cloneAnnouncement = item;
        const { navigate } = this.props.navigation;
        let postHogJson = { id: item.annId, url: item.callToAction };
        analyticsProvider.logOpenAnnPostHogEvent("Direct Url", postHogJson, screenNames.Banner)
        if (item.callToAction.includes(env.DEEPLINK_URL)) {
          varProvider.deepLinkUrl = item.callToAction;
          this.deepLinkUrlHandle();
        } else {
          navigate("BrowserView", { url: item.callToAction, "isHome": true, callbackAddLink: this.callbackAddLink.bind(this), "refScreen": screenNames.Banner });
        }
      } else {
        let props = {
          IsBottomOffset: true,
          type1: toastProvider.TOAST_ERROR,
          title1: translate("PLEASE_CONNECT")
        }
        toastProvider.show(props);
      }
    } else {
      this.callBackViewDetailBanner(item, carouselRef, index);
    }
  }

  callBackViewDetail = (item) => {
    if (connection.isConnectedFun()) {
      this.callBackMarkAsRead(item);
      this.setState({ showFlashMsg: false })
      openFlash = true;
      setTimeout(() => {
        const { navigate } = this.props.navigation;
        navigate("NotificationData", { "id": item.id, "refScreen": screenNames.Home });
      }, 100);
      let postHogJson = { id: item.annId };
      analyticsProvider.logOpenAnnPostHogEvent("Announcement Data", postHogJson, "Dialog")
    } else {
      let props = {
        IsBottomOffset: true,
        type1: toastProvider.TOAST_ERROR,
        title1: translate("PLEASE_CONNECT")
      }
      toastProvider.show(props);
    }
  }

  callBackCta = (item) => {
    if (item.callToAction) {
      if (connection.isConnectedFun()) {
        let postHogJson = { id: item.annId, url: item.callToAction };
        analyticsProvider.logOpenAnnPostHogEvent("Direct Url", postHogJson, "Dialog");
        const { navigate } = this.props.navigation;
        this.setState({ showFlashMsg: false });
        openFlash = true;
        if (item.callToAction.includes(env.DEEPLINK_URL)) {
          varProvider.deepLinkUrl = item.callToAction;
          this.deepLinkUrlHandle();
        } else {
          navigate("BrowserView", { url: item.callToAction, "isHome": true, callbackAddLink: this.callbackAddLink.bind(this), "refScreen": screenNames.Home });
        }

      } else {
        let props = {
          IsBottomOffset: true,
          type1: toastProvider.TOAST_ERROR,
          title1: translate("PLEASE_CONNECT")
        }
        toastProvider.show(props);
      }
    } else {
      this.callBackViewDetail(item)
    }
  }

  callBackMarkAsRead = (item) => {
    if (connection.isConnectedFun()) {
      let tempJson = {
        updateReadStaus: true,
        id: item.id,
        readStatus: true
      }
      this.removeFlash(item.id)
      if (flashMsgList?.length == 0) {
        this.setState({ showFlashMsg: false });
        onboardingprovider.modifiedGuideState({ id: "FlashAnn", isShown: false, popModal: true, screenName: screenNames.Home })
      }
      notProvider.updateAnnouncementSql(tempJson).then(() => {
      });
      notProvider.updateAnnouncementGraph(tempJson, false).then(() => {
        this.getNotificationBadge()
      });
    } else {
      let props = {
        IsBottomOffset: true,
        type1: toastProvider.TOAST_ERROR,
        title1: translate("PLEASE_CONNECT")
      }
      toastProvider.show(props);
    }
  }

  callbackVisibleHideFlash = () => {
    this.setState({ showFlashMsg: false });
    for (let i = 0; i < flashMsgList.length; i++) {
      dismissedFlashAnn.push(flashMsgList[i].id)
    }
    flashMsgList = [];
    onboardingprovider.modifiedGuideState({ id: "FlashAnn", isShown: false, popModal: true, screenName: screenNames.Home })
  }

  callbackReadStatus = (item, carouselRef, index) => {
    if (connection.isConnectedFun()) {
      cloneAnnouncement = item;
      carousel = carouselRef; //carousel ref created for the swipe left issue when item removed
      carouselIndex = index;
      this.setState({ showReadPopup: true });
      isModalActive = true
    } else {
      let props = {
        IsBottomOffset: true,
        type1: toastProvider.TOAST_ERROR,
        title1: translate("PLEASE_CONNECT")
      }
      toastProvider.show(props);
    }
  }
  closeReadPopup = () => {
    this.setState({ showReadPopup: false });
    isModalActive = false
  }

  removeBanner = (id) => {
    for (let i = 0; i < bannerList.length; i++) {
      if (id == bannerList[i].id) {
        if (i > -1) {
          bannerList.splice(i, 1);
        }
        break;
      }
    }
    this.setState({ refresh: !this.state.refresh });
  }


  removeFlash = (id) => {
    for (let i = 0; i < flashMsgList.length; i++) {
      if (id == flashMsgList[i].id) {
        if (i > -1) {
          const updatedFlashMsgList = flashMsgList.filter((_, index) => index !== i);
          flashMsgList = updatedFlashMsgList
        }
        // flashMsgList.splice(i, 1);
        break;
      }
    }
    this.setState({ refresh: !this.state.refresh });
  }

  markReadPopup = () => {
    if (connection.isConnectedFun()) {
      let item = cloneAnnouncement;
      this.setState({ showReadPopup: false });
      let tempJson = {
        id: item.id,
        readStatus: true
      }
      this.removeBanner(item.id);
      if (bannerList?.length == 0) this.setState({ showReadPopup: false });
      notProvider.updateAnnouncementSql(tempJson).then(() => {
      })
      notProvider.updateAnnouncementGraph(tempJson, false).then(() => {
        this.getNotificationBadge()
      });
      if (Platform.OS == 'android' && bannerList?.length > 0 && carouselIndex > 0) {
        carousel.scrollToIndex({
          index: carouselIndex - 1,
          animated: true,
        });
      }
    } else {
      let props = {
        IsBottomOffset: true,
        type1: toastProvider.TOAST_ERROR,
        title1: translate("PLEASE_CONNECT")
      }
      toastProvider.show(props);
    }
  }


  renderBookMarkView = (content) => {
    if (!isModalActive && varProvider.onBoardingHomeGuideVar?.length > 0) {
      var scrollYaxis = this.state.scrollYaxis;
      const additionalVisibleArea = screenHeight - libViewHeignt - moderateScale(200); //200 means bottotabs + recently saved + mybookmark height
      var currentVisibleArea = scrollYaxis + additionalVisibleArea;
      var scrollY = this.state.componentYaxis[content["componentIdentifier"]] - libViewHeignt + moderateScale(20);
      if (scrollY < currentVisibleArea) {
        clearTimeout(bookmarkVisibleTimer)
        if (scrollY > scrollYaxis) {
          isBookmarkVisible = true
          bookmarkVisibleTimer = setTimeout(() => {
            this.showBookmarkGuide()
          }, 1200)
        } else {
          clearTimeout(bookmarkVisibleTimer)
          isBookmarkVisible = false
        }
      } else {
        clearTimeout(bookmarkVisibleTimer)
        isBookmarkVisible = false
      }
    }
    const { userBookmarkList, isConnected, isBookmarkLoading, showBookmarkOnboarding, deleteBookmarkModal } = this.state;
    return (
      <Bookmark
        content={content.props}
        userBookmarkList={userBookmarkList}
        isConnected={isConnected}
        onTap={this.onTap}
        changeScrollEvent={this.changeScrollEvent}
        opendeleteBookmarkModal={this.opendeleteBookmarkModal}
        onFocus={this.onFocus}
        identifier={content["componentIdentifier"]}
        isLoading={isBookmarkLoading}
        showBookmarkOnboarding={showBookmarkOnboarding}
        callBacktoDissmiss={this.callBacktoDissmiss}
        scrollY={this.state.componentYaxis[content["componentIdentifier"]]}
        scrollYaxis={this.state.scrollYaxis}
        deleteBookmarkModal={deleteBookmarkModal}
        openBrowserSearch={this.openBrowserSearchBookmark}
      />
    );
  };

  renderBannerView = (content) => (
    bannerList?.length > 0 && this.state.showbanner &&
    <BannerView
      extraData={this.state.refresh}
      content={content.props}
      notificationList={bannerList}
      callbackReadStatus={this.callbackReadStatus}
      callBackViewDetailBanner={this.callBackViewDetailBanner}
      onClick={this.onClickBanner} />
  )

  callbackExplore = (item) => {
    if (item && item.ctaUrl) {
      if (connection.isConnectedFun()) {
        const { navigate } = this.props.navigation;
        navigate("BrowserView", { url: item.ctaUrl, "refScreen": screenNames.Banner });
      } else {
        let props = {
          IsBottomOffset: true,
          type1: toastProvider.TOAST_ERROR,
          title1: translate("PLEASE_CONNECT")
        }
        toastProvider.show(props);
      }
    }
  }

  callBackBanner = (item) => {
    if (item && item.url) {
      if (connection.isConnectedFun()) {
        const { navigate } = this.props.navigation;
        navigate("BrowserView", { url: item.url, "refScreen": screenNames.Banner });
      } else {
        let props = {
          IsBottomOffset: true,
          type1: toastProvider.TOAST_ERROR,
          title1: translate("PLEASE_CONNECT")
        }
        toastProvider.show(props);
      }
    }
  }

  renderSDUIBannerView = (content) => {
    const isLibrary = content?.dataSource?.internalApiId == "getLibraryRecommends"
    const data = cardGridData[content["componentIdentifier"]]?.length == 0 && isLibrary && this.state.isLiboading ? undefined : cardGridData[content["componentIdentifier"]]
    if (data == undefined || data == "error" || data?.length > 0) {
      return (
        <SDUIBannerView
          isConnected={this.state.isConnected}
          isVPNConfigAccepted={this.state.isVPNConfigAccepted}
          isVPNOptional={this.state.isVPNOptional}
          componentType={content["type"]}
          data={data}
          identifier={content["componentIdentifier"]}
          props={content.props}
          onExplore={this.callbackExplore}
          onClick={content?.dataSource?.internalApiId == "getLibraryRecommends" ? this.onTap : this.onSDUIComponentTap}
          apiType={content.dataSource.type}
          internalApiId={content.dataSource.internalApiId}
        />
      )
    } else {
      return null
    }
  }

  onLayout = (e) => {
    this.setState({ viewHeight: e.nativeEvent.layout.height })
  }

  scrollHandler = (flag) => {
    this.setState({ scroll: flag })
  }
  closeHideMultiUrlModal = () => {
    this.setState({ multiUrlsView: false })
  }

  callbackIsBottomSheetCollapsed = (value) => {
    isBottomSheetCollapsed = value;
  }

  renderBottomSheet = (content) => {
    content.props["isIndependent"] = true;
    existBottomsheet = true;
    const { isFocused, isScrollable, editTitleModal, showSavedArticlesOnboarding, callbackCollection, favoriteArticle, markAsRead, addTagList, openUniversalSearch, articleLoading, renderbottomsheet } = this.state;
    if (renderbottomsheet) {
      return (
        <RecentlySavedBottomSheet
          openUniversalSearch={openUniversalSearch}
          ref={this.bottomSheetRef}
          isFocused={isFocused}
          isScrollable={isScrollable}
          isBottomSheetCollapsed={this.callbackIsBottomSheetCollapsed}
          content={componentMapping[content.type](content)}
          data={articleList}
          showSavedArticlesOnboarding={showSavedArticlesOnboarding}
          editTitleModal={editTitleModal}
          favoriteArticle={favoriteArticle}
          markAsRead={markAsRead}
          addTagList={addTagList}
          articleLoading={articleLoading}
          callbackCollection={callbackCollection}
        />
      )
    }
  }


  render() {
    return (
      <View style={styles.mainContainer}>
        <StatusBar
          backgroundColor="transparent"
          barStyle="dark-content"
          translucent={true}
        />
        {
          this.state.snackbarVisible &&
          <SnackBar
            textMessage={this.state.snackbarText}
            actionHandler={() => { this.addArticle() }}
            actionText={translate("ADD")}
          />
        }

        {
          this.state.showRefreshBar &&
          <SnackBar
            textMessage={translate("SDUI_REFRESH")}
            actionHandler={() => { this.refreshSDUILayout() }}
            actionText={translate("REFRESH")}
          />
        }

        <View
          style={styles.mainContainer}
          onLayout={this.onLayout}>
          {/* to render universal search screen */}
          {this.state.openUniversalSearch && _UniversalSearch({ clickTime, "isSearchActive": isSearchActive, "searchText": searchText, "isVPNConfigAccepted": this.state.isVPNConfigAccepted, "refScreen": screenNames.Home, "closeCallbackForActiveModal": this.closeCallbackForUniversal, "tabIndDeepLink": uniTabIndex })}
          <LinearGradient
            style={styles.mainContainer}
            useAngle={true}
            colors={colorUtils.LinearBg()}
            angle={200}>
            <ScrollView
              ref={(ref) => { this.scrollListReftop = ref; }}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps='handled'
              onScrollEndDrag={event => { this.setState({ scrollYaxis: event?.nativeEvent?.contentOffset?.y }), this.scrollHandler(false) }}
              onScrollBeginDrag={() => this.scrollHandler(true)}
              onMomentumScrollBegin={() => this.scrollHandler(true)}
              onMomentumScrollEnd={event => { this.setState({ scrollYaxis: event?.nativeEvent?.contentOffset?.y }), this.scrollHandler(false) }}
              scrollEventThrottle={16}
              contentContainerStyle={styles.scrollViewMain}
              scrollEnabled={this.state.isScrollable}>
              {/* to render list of suggested keywords/words for typed keywords */}

              {/* to render acceptTerms */}
              {
                varProvider.webHookJson.length != 0 &&
                <BannerWebHook
                  notificationList={varProvider.webHookJson} />
              }
              {
                this.state.acceptTermsModal &&
                <UserStatus
                  displayType={"acceptTerms"}
                  acceptTermsModal={this.state.acceptTermsModal}
                  policyJson={policyJson}
                  logout={() => this.acceptTerms()}
                  openPolicies={(url) => this.openPolicies(url)}
                />
              }
              {/* to render current user status expand and collapsable view to show the warning to user info about the account status and content access */}
              {
                (this.state.showUserStatusInfo && varProvider.currentInstituteName && !this.state.acceptTermsModal) &&
                !isBlockedBywebHook &&
                <UserStatus
                  displayType={"userStatus"}
                  userStatusInfoText={userStatusInfoText}
                  logout={() => this.logout()}
                  membershipExpiryDate={this.membershipExpiryDate}
                />
              }
              {/* to render VPN banner */}
              {
                varProvider.VPNShownFirstTime && (this.state.permissionModal) && (!this.state.isLibraryVisible && !this.state.isBookmarksVisible) && (!this.state.showUserStatusInfo && !this.state.acceptTermsModal) &&
                <UserStatus
                  displayType={"VPN"}
                  openVpnInfo={this.openVpnInfoBanner}
                  contentClicked={varProvider.contentClicked}
                  proceedWithVPNPermission={this.proceedWithVPNPermission.bind(this)}
                />
              }
              {SDUIhomeLayout && this.renderer(SDUIhomeLayout, false)}
            </ScrollView>

          </LinearGradient>
        </View>
        {this.state.multiUrlsView ?
          <MultiUrl
            isSDUI={true}
            articleItem={multiurlItemData}
            closeCallback={this.closeHideMultiUrlModal}
            multiUrlsList={multiUrlsList}
          /> : null
        }
        <ReloadSDUI isVisible={this.state.reloadSDUI} />
        {
          this.state.isFocused &&
          <SuggestRecentSearchComponent
            searchText={searchText}
            setSearchInputValue={this.setSearchInputValue.bind(this)}
            isVPNConfigAccepted={this.state.isVPNConfigAccepted}
            isVPNOptional={this.state.isVPNOptional}
            isTyping={this.state.isTyping}
            addBookmarkMode={addBookmarkMode}
            openBrowserSearch={this.openBrowserSearch.bind(this)}
            fromHome={true}
            isDefaultSearchActive={varProvider.isDefaultSearchActive}
          />
        }
        <HeaderComponent
          badgeCount={this.state.badgeCount}
          isMicVisible={this.state.isMicVisible}
          searchText={searchText}
          makeSearchInputFocusable={this.state.makeSearchInputFocusable}
          screenName={screenNames.Home}
          searchConfigList={searchConfigList}
          changeSearchEngine={this.changeSearchEngine.bind(this)}
          onPressProfileInstitute={() => {
            this.props.navigation.navigate('ProfileInstitute', { refScreen: screenNames.Home })
          }}
          overrideLogoUrl={varProvider.overrideLogoUrl}
          logoUrl={this.state.logoUrl}
          isVPNConfigAccepted={this.state.isVPNConfigAccepted}
          isVPNOptional={this.state.isVPNOptional}
          selectedSearchConfigPath={this.state.selectedSearchConfigPath}
          onFocus={this.onFocus}
          onBlur={this.onBlur}
          onChangeText={(text) => this.getSearchText(text)}
          onSubmitEditing={() => this.onSubmitSearch()}
          addBookmarkMode={addBookmarkMode}
          navigation={this.props.navigation}
          userBookmarkList={userBookmarkList}
          userGridMax={userGridMax}
          shakeVpnDialogue={() => {
            varProvider.contentClicked = true;
          }}
          openBrowserSearch={(str, source) => { this.openBrowserSearch(str, source) }}
          isSugestedSearchActive={this.state.isFocused}
          isKeywordSearchAvailable={true}
          logoWidth={varProvider.logoWidth}
          logoContainerWidth={varProvider.logoContainerWidth}
          islogoContainerTransparent={varProvider.isLogoContainerTransparent}
          textSearchGuide={this.state.textSearchGuide}
          searchEngineGuide={this.state.searchEngineGuide}
          voiceSearchGuide={this.state.voiceSearchGuide}
          callBacktoDissmiss={this.callBacktoDissmiss}
          isDefaultSearchActive={varProvider.isDefaultSearchActive}
        />

        <Modal
          animationIn="zoomInUp"
          animationOut="zoomOut"
          backdropOpacity={0.5}
          useNativeDriver={true}
          hideModalContentWhileAnimating={true}
          supportedOrientations={['portrait', 'landscape']}
          isVisible={this.state.isLinkLoading}>
          <View style={styles.switchLoadingView}>
            <ActivityIndicator size='large' color={Platform.OS === 'android' ? EStyleSheet.value("$skyBlue") : EStyleSheet.value("$text5")} />
          </View>
        </Modal>
        {SDUIhomeLayout && this.renderer(SDUIhomeLayout, true)}
        {/* delete articles from  saved article list*/}

        {this.state.deleteBookmarkModal &&
          <CustomBottomModal
            title={translate("DELETE_BOOKMARK")}
            subTitle={translate("DELETE_BOOKMARK_DATA")}
            closeCallback={this.closeDeleteBookmarkModal}
            rightButtonCallback={this.deleteGridItem}
            item={cloneIt}
          />
        }
        {
          this.state.openCloseCitation && cloneIt &&
          <CiteSavedArticle
            data={cloneIt}
            closeCallback={() => this.openCloseCitation(false)} />
        }
        {this.state.openTagModal ?
          <TagBottomSheet
            navigation={this.props.navigation}
            articleItem={cloneIt}
            tagList={cloneIt.tagList}
            addTagPress={this.addTagsFromList.bind(this)}
            hideCallback={this.closeTagBottomSheet} /> : null}

        {/* show flash-message-announcement when triggers new announcement */}
        {
          this.state.showFlashMsg && (flashMsgList && flashMsgList.length > 0) && !loadingVPN && !this.state.privateDNSSetting &&
          <CarouselView
            flashMsgList={flashMsgList}
            callbackVisibleHideFlash={this.callbackVisibleHideFlash}
            callBackViewDetail={this.callBackViewDetail}
            callBackCta={this.callBackCta}
            callBackMarkAsRead={this.callBackMarkAsRead}
          />
        }


        {this.state.contentDescOpen ?
          <ContentDesc
            articleItem={cloneIt}
            isFrom={screenNames.Home}
            closeCallback={(url) => {
              this.setState({ contentDescOpen: false });
              isModalActive = false
              if (url) {
                if (!url.includes(env.DEEPLINK_URL)) {
                  this.callBackOpenBrowserWithBookmarkMode(url, "", "", false, 'isURL');
                }
              }
            }}
          /> : null
        }

        {/* to render email verification dialogue after sending verification email */}
        <VerifyEmail
          verificationModal={this.state.verificationModal}
          shakeAnimation={this.state.shakeAnimation}
          emailValue={this.state.emailValue}
          isSecondVerification={this.state.isSecondVerification}
          verifyingEmail={this.state.verifyingEmail}
          onVerificationModal={this.onVerificationModal}
          sendVerificationMail={this.sendVerificationMail}
          onDismiss={() => {
            onboardingprovider.modifiedGuideState({ id: "VerifyEmail", isShown: false, popModal: true, screenName: screenNames.Home })
          }}
        />

        {this.state.showStartProcessModal &&
          (
            <HomeScreenFlow
              addVPNPopup={addVPNPopup}
              openVpnInfo={this.openVpnInfo}
              proceedWithVPNPermission={() => { this.setState({ refresh: !this.state.refresh }) }}
              isVisible={this.state.showStartProcessModal}
              policyJson={policyJson}
              isFromHome={true}
              refScreen={screenNames.Home}
              navigation={this.props.navigation}
              closeStepperModal={this.onCloseStepperModal}
              renderDNSPopup={true}
              closePrivateDNSPopup={this.closePrivateDNSPopup}
              isPolicyAccepted={this.isPolicyAccepted}
              privateDNSSetting={this.state.privateDNSSetting}
              permissionModal={this.state.permissionModal}
              userCategorySaved={this.userCategorySaved}
            />)
        }

        {/* to render user interest selection modal from openAccessContent widget */}
        {this.state.UCSelectionModal &&
          <UsersInterestComponent
            onUCSuccess={this.onUCSuccess}
            onUCCancel={this.onUCCancel}
            skip={false}
            showModal={true}
          />
        }

        {/* to render action sheet for showing options for article */}
        {
          this.state.actionSheetModal &&
          <CollectionActionSheet
            closeCallback={this.closeActionSheetModal.bind(this)}
            hideCallback={this.hideActionSheetModal.bind(this)}
            data={this.state.asList} />
        }

        {/* to render alert box for renaming article */}
        {this.state.editTitleModal &&
          <EditTitle
            inputTextCallback={this.getEditTitleText}
            closeCallback={this.closeEditTitleModal}
            hideCallback={this.closeEditTitleModal}
            initialValue={this.state.initialValue}
            rightButtonCallback={this.onSaveEditTitle}
          />
        }
        {/* session terminate modal */}
        {
          this.state.sessionTerminateModal &&
          <CustomBottomModal
            title={translate("INSTITUTE_SWITCH_REQUIRE")}
            customIcon={"icon-logout"}
            subTitle={this.state.sessionTerminatefromPrefix ? translate("SESSION_TERMINATE_PREFIX") : this.SAMLLoginFLow ? translate("SAML_SESSION_TERNIMATE_TITLE") : translate("SESSION_TERMINATE")}
            closeCallback={this.closeSessionTerminateModal}
            rightButtonCallback={this.onSessionTerminate}
            hideIcon={this.state.sessionTerminatefromPrefix ? false : true}
            leftButtonText={this.state.sessionTerminatefromPrefix ? translate("NO") : translate("CANCEL")}
            rightButtonText={this.state.sessionTerminatefromPrefix ? translate("YES") : translate("LOGOUT")}
            isFromPrefix={(this.state.sessionTerminatefromPrefix || this.SAMLLoginFLow)}
          />
        }

        {/* to render alert box for deleting article */}
        {this.state.deleteArticleModal &&
          <CustomBottomModal
            title={translate("DELETE_ARTICLE")}
            subTitle={translate("DELETE_ARTICLE_DATA")}
            item={cloneIt}
            closeCallback={this.closeDeleteArticleModal}
            rightButtonCallback={this.onDeleteArticle}
          />
        }

        {/* to render alert box for mark as read */}
        {this.state.showReadPopup &&
          <CustomBottomModal
            title={translate("MARK_READ")}
            subTitle={translate("MARK_READ_TITLE")}
            item={cloneAnnouncement}
            customIcon={'icon-eye-line'}
            closeCallback={this.closeReadPopup.bind(this)}
            rightButtonCallback={this.markReadPopup.bind(this)}
          />
        }

        {/* to render alert box for showing that app update is available */}
        {
          <ForceUpdate
            isVisible={this.state.updateAppModal && (varProvider.currentCountry.toLowerCase() !== "china" || Platform.OS === 'ios')}
            title={translate("NEW_VERSION_AVAILABLE_DATA")}
            leftButtonText={leftButtonReq && translate("TUTORIAL_SKIP")}
            leftButtonCallback={this.closeUpdateAppModal.bind(this)}
            rightButtonCallback={this.onUpdateApp.bind(this)}
            rightButtonText={skipUpdate ? translate("ALERT_UPDATE") : translate("ALERT_UPDATE_NOW")}
            onDismiss={() => {
              onboardingprovider.modifiedGuideState({ id: "Force", isShown: false, popModal: true, screenName: screenNames.Home })
            }}
          />
        }

        {/* china country app force update modal */}
        {
          <ForceUpdate
            isVisible={this.state.updateAppModal && varProvider.currentCountry.toLowerCase() === "china" && Platform.OS === 'android'}
            title={translate("NEW_VERSION_AVAILABLE")}
            subTitle={translate("NEW_VERSION_AVAILABLE_DATA")}
            leftButtonText={leftButtonReq && translate("TUTORIAL_SKIP")}
            leftButtonCallback={leftButtonReq ? this.closeUpdateAppModal.bind(this) : null}
            isChina={true}
            onDismiss={() => {
              onboardingprovider.modifiedGuideState({ id: "Force", isShown: false, popModal: true, screenName: screenNames.Home })
            }}
          />
        }

        {/* open recent order detail popup */}
        {
          this.state.recentOrderModal &&
          <MyOrderDetail
            openAddTagSaveArticle={this.openAddTagSaveArticle}
            orderDetailItem={recentOrderItem}
            closeCallback={this.closeOrderDetail} />
        }

        {(varProvider.isAiChatbotEnabled && !varProvider.isUniversalSearchActive && !this.state.isFocused) &&
          <AIChatBotComponent scroll={this.state.scroll} />
        }

        {
          this.state.showEmptyScreen &&
          <ErrorPage
            isVisible={true}
            closeCallback={() => this.setState({ showEmptyScreen: false })} />
        }
      </View>
    );
  }

  // open/export pdf function view
  onOpenWithExternalView() {
    closeFlag = "externalPdfOpen";
    this.closeActionSheetModal();
  }


  openArticleView = async (item, index, isSpotLight) => {
    cloneIt = item;
    cloneIndex = index;
    item["randomNumber"] = index + 1;
    const { navigate } = this.props.navigation;
    if (item.type == "PDF") {
      var urlMD = MD5.MD5(item.url);
      var path = RNFetchBlob.fs.dirs.DocumentDir + "/" + urlMD + ".pdf";
      RNFetchBlob.fs.exists(path).then((exist) => {
        if (exist) {
          if (Platform.OS == "android") {
            navigate("PDFView", { "article": item, "path": path, "isModal": true, "callbackAddTag": this.callbackAddTag, "callbackDeleteArticle": this.callbackDeleteArticle, "refScreen": screenNames.Home });
          } else {
            // let aPDFpath = urlMD + ".pdf"
            var colorTheme = {
              "headerGradientColor1": EStyleSheet.value("$headerTop"),
              "headerGradientColor2": EStyleSheet.value("$headerBottom"),
              "primaryBtnColor": EStyleSheet.value("$primary"),
              "primaryBtnDisableColor": EStyleSheet.value("$primary"),
              "primaryTagBGColor": EStyleSheet.value("$primary"),
              "txtFieldBlurBGColor": EStyleSheet.value("$bg05"),
              "txtFieldBlurBorderColor": EStyleSheet.value("$stroke2"),
              "txtFieldErrorBGColor": EStyleSheet.value("$lightPink"),
              "txtFieldErrorBorderColor": EStyleSheet.value("$scarlet"),
              "tagTxtColor": EStyleSheet.value("$text1"),
              "btnTxtColor": EStyleSheet.value("$white"),
              "iconColor": EStyleSheet.value("$iconOther"),
            }
            MVMyloftPDFViewerNativeModuleIos.populateThemeData(colorTheme)
            var pdfObject = MVMyloftPDFViewerNativeModuleIos.openViewer(item.url, item.id, item.title);
            this.iosPdfEvent(pdfObject);
          }
          varProvider.currentScreen = screenNames.PDFView;
          this.logPdfScreenViewEvent(false);
          this.updateReadStatus(item);
          this.logArticleReadEvent(item);
          this.openArticlePostHog(item, index, isSpotLight);
        }
        else {
          let props = {
            IsBottomOffset: true,
            type1: toastProvider.TOAST_ERROR,
            title1: translate("PDF_NA")
          }
          toastProvider.show(props);
        }
      });
    } else {
      if (item.isReadable) {
        if (isSpotLight) {
          navProvider.navigate('ArticleView', {
            "article": item, "callbackAddTag": this.callbackAddTag, "callbackDeleteArticle": this.callbackDeleteArticle, "callbackRead": this.callbackRead, "isModal": true, "refScreen": screenNames.Spotlight
          });
        } else {
          navigate('ArticleView', { "article": item, "callbackAddTag": this.callbackAddTag, "callbackDeleteArticle": this.callbackDeleteArticle, "callbackRead": this.callbackRead, "callbackLoadLink": this.callbackLoadLink, "isModal": true, "refScreen": screenNames.Home });
        }
        this.openArticlePostHog(item, index, isSpotLight);
      }
      else {
        if (connection.isConnectedFun()) {
          if ((varProvider.halfAlertViewShown == null && varProvider.halfAlertViewShown != true) || (varProvider.halfAlertViewShown != true && varProvider.checkIf24HoursPassed)) {
            isModalActive = true
            searchText = "";
            navigate("BrowserViewAlert", { "refScreen": screenNames.Home, "closeCallbackForActiveModal": this.closeCallbackForActiveModal(), "callBackOpenBrowser": this.callBackOpenBrowserFromArticle.bind(this, item, index, isSpotLight) });
          } else {
            this.callBackOpenBrowserFromArticle(item, index, isSpotLight);
          }
        }
        else {
          let props = {
            IsBottomOffset: true,
            type1: toastProvider.TOAST_ERROR,
            title1: translate("PLEASE_CONNECT")
          }
          toastProvider.show(props);
        }
      }
    }
  }

  openArticlePostHog(item, index, isSpotLight) {
    analyticsProvider.logOpenArticlePostHogEvent(item, index, isSpotLight ? screenNames.Spotlight : screenNames.Home);
  }
  callBackOpenBrowserFromArticle = (item, index, isSpotLight) => {
    this.openArticlePostHog(item, index, isSpotLight);
    this.updateReadStatus(item);
    const { navigate } = this.props.navigation;
    navigate("BrowserView", { url: item.url, "isHome": true, callbackAddLink: this.callbackAddLink.bind(this), "refScreen": screenNames.Home });
    shouldFocusOnHome = true;
  }

  callBackOpenBrowser = (url, item) => {
    this.onBlur();
    var pubApiUrl = url;
    if (pubApiUrl.includes(config.pubApiShort)) {
      pubApiUrl = pubApiUrl.replace(/:token/g, varProvider.lastToken);
    }
    if (!isNavigatedToBrowser)
      this.logBookmarkOpenEvent(item.id, pubApiUrl, item.isLibrary, item.type, item.eResourceId);
    isNavigatedToBrowser = true;
    setTimeout(() => {
      isNavigatedToBrowser = false;
    }, 1500)
    let tempJson = { id: item.id, url: pubApiUrl, isLibrary: item.isLibrary, title: item.title, eResourceId: item.eResourceId, type: item.type };
    homeProvider.postHogBookmarkLibraryOpenEvent(tempJson);
    const { navigate } = this.props.navigation;
    navigate("BrowserView", { url: pubApiUrl, "isHome": true, callbackAddLink: this.callbackAddLink.bind(this), "refScreen": screenNames.Home });
    shouldFocusOnHome = true;
  }

  callBackSDUIOpenBrowser = (url, item, componentType, identifier, index, apiType, internalApiId) => {
    this.onBlur();
    var pubApiUrl = url;
    if (pubApiUrl.includes(config.pubApiShort)) {
      pubApiUrl = pubApiUrl.replace(/:token/g, varProvider.lastToken);
    }
    this.WidgetActionPosthog(item, identifier, componentType, index);
    if (internalApiId !== "getMenuItems" && internalApiId !== "getDataFromWebhook") { //do not send analytics when sdui widget API type is webhook or getmenuitem
      analyticsProvider.logContentOpenEvent(apiType, item, screenNames.homeWidget, componentType, identifier);
    }
    const { navigate } = this.props.navigation;
    navigate("BrowserView", { url: pubApiUrl, "refScreen": screenNames.Home });
    shouldFocusOnHome = true;
  }

  callBackOpenBrowserWithBookmarkMode = (url, str, source, isBookmarkMode, type) => {
    const { navigate } = this.props.navigation;
    if (type === "isURL") {
      varProvider.isUniversalSearchActive = false;
      searchText = "";
      this.setState({ isFocused: false, openUniversalSearch: false })
      this.onBlur();
      navigate("BrowserView", { "url": url, "isHome": true, "addBookmarkMode": isBookmarkMode, callbackAddLink: this.callbackAddLink.bind(this), "refScreen": screenNames.Home })
    } else if (type === "searchUrl") {
      searchText = "";
      varProvider.isUniversalSearchActive = false;
      this.setState({ isFocused: false, openUniversalSearch: false })
      this.onBlur();
      navigate("BrowserView", { url: url, "isHome": true, "addBookmarkMode": isBookmarkMode, callbackAddLink: this.callbackAddLink.bind(this), "refScreen": screenNames.Home });
      suggestRecentSearchProvider.addSearchKeyword(str);
      if (searchConfigList?.length > 0) {
        analyticsProvider.logSearchKeywordEvent(str, source);
        analyticsProvider.logPostHogSearchEvent(str, screenNames.Home, 'External');
      }
    }
    shouldFocusOnHome = true;
  }

  logPdfScreenViewEvent(isNavigatingBack) {
    let screenViewJson = {
      "name": isNavigatingBack ? screenNames.Home : screenNames.PDFView,
      "previous": isNavigatingBack ? screenNames.PDFView : screenNames.Home
    };
    analyticsProvider.logAnalyticsJson("ScreenView", screenViewJson);
    if (Platform.OS == "ios") {
      let screen = isNavigatingBack ? screenNames.Home : screenNames.PDFView
      analyticsProvider.logPosthogAnalyticsScreenJson(screen)
    }
  }

  logArticleReadEvent(item) {
    let articleReadJson = {
      "name": item.title,
      "url": item.url,
      "type": item.type,
      "source": "Home"
    };
    analyticsProvider.logAnalyticsJson("ArticleRead", articleReadJson);
  }

  // to receive all the events from native side related to pdf viewer for ios
  iosPdfEvent(pdfObject) {

    const getAllTagSubscription = pdfObject.addListener(
      'GetAllTags',
      (getAllTagObject) => {
        colProvider.getTagList().subscribe((data) => {
          MVMyloftPDFViewerNativeModuleIos.refreshAllTagList(data);
        });
      }
    );

    const getTagSubscription = pdfObject.addListener(
      'GetTags',
      (getTagObject) => {
        MVMyloftPDFViewerNativeModuleIos.refreshTagList(cloneIt.tagList);
      }
    );

    const getHighlightSubscription = pdfObject.addListener(
      'GetHighlights',
      (getHighlightObject) => {
        var tempList = {};
        tempList["articleId"] = cloneIt.id;
        colProvider.getArticleHighlightList(tempList).subscribe((data) => {
          var aNewData = [];
          for (var key in data) {
            let aData = data[key];
            aData.text = aData.highlightText;
            aData.rangyid = aData.rangyId;
            aData.createdAt = new Date(aData.createdAt).toISOString();
            aNewData.push(aData);
          }
          MVMyloftPDFViewerNativeModuleIos.refreshHighlightList(aNewData);
        });
      }
    );

    const addTagSubscription = pdfObject.addListener(
      'AddTags',
      (addTagObject) => {
        this.addTagToPdf(addTagObject);
      }
    );

    const highlightAddSubscription = pdfObject.addListener(
      'HighlightAdded',
      (highlightObject) => {
        this.addHighlightToPdf(highlightObject);
        this.logArticleHighlightEvent();
      }
    );

    const highlightDelSubscription = pdfObject.addListener(
      'HighlightDeleted',
      (highlightObject) => {
        this.deleteHighlightFromPdf(highlightObject);
      }
    );

    const ttsSubscription = pdfObject.addListener(
      'TTSAction',
      (highlightObject) => {
        let postHogJson = { "id": highlightObject?.TTSAction, "articleType": "PDF" }
        analyticsProvider.logPosthogAnalyticsJson(posthogEvents.ArticleTTSAction, postHogJson);
      }
    );
    const viewerDismissedSubscription = pdfObject.addListener(
      'ViewerWillDismiss',
      (highlightObject) => {
        varProvider.isPDFOpen = false;
        getAllTagSubscription.remove();
        getTagSubscription.remove();
        getHighlightSubscription.remove();
        addTagSubscription.remove();
        highlightAddSubscription.remove();
        highlightDelSubscription.remove();
        viewerDismissedSubscription.remove();
        deletePDFSubscription.remove();
        ttsSubscription.remove();
        this.logPdfScreenViewEvent(true);
        varProvider.currentScreen = screenNames.Home;
      }
    );

    const deletePDFSubscription = pdfObject.addListener(
      'DeletePDFArticle',
      (highlightObject) => {
        MVMyloftPDFViewerNativeModuleIos.closeViewer();
        setTimeout(() => {
          this.onDeleteArticle();
        }, 100)
      }
    );
  }

  logArticleHighlightEvent() {
    let articleHighlightJson = {
      "type": "PDF"
    };
    analyticsProvider.logAnalyticsJson("ArticleHighlight", articleHighlightJson)
  }

  addTagToPdf(addTagObject) {
    if (addTagObject && addTagObject["AddTags"]) {
      var tagNames = addTagObject["AddTags"]["tagNames"];
      var tagIds = addTagObject["AddTags"]["tags"];
      var articleTagNames = addTagObject["AddTags"]["articleTags"];

      var analyticsTags = [];
      if (cloneIt && cloneIt.tagList && cloneIt.tagList.length != 0) {
        var existingTags = cloneIt.tagList;
        for (var k = 0; k < articleTagNames.length; k++) {
          if (existingTags.indexOf(articleTagNames[k]) == -1) {
            analyticsTags.push(articleTagNames[k]);
          }
        }
      } else {
        analyticsTags = articleTagNames;
      }

      this.callbackAddTag(articleTagNames);

      if (tagNames.length != 0 || tagIds.length != 0) {
        var randomId = [];
        for (var i = 0; i < tagNames.length; i++) {
          randomId.push("");
        }
        var tempList = {};
        tempList["articleId"] = cloneIt.id;
        tempList["tagName"] = tagNames;
        tempList["tagId"] = tagIds;
        tempList["randomId"] = randomId;
        colProvider.addArticleTags(tempList).subscribe((data) => {
        });
        this.logTagSaveEvent(analyticsTags, "AddTags");
      }
      var deleteIds = addTagObject["AddTags"]["deletedTags"];
      if (deleteIds.length != 0) {
        var tempList1 = {};
        tempList1["articleId"] = cloneIt.id;
        tempList1["tagId"] = deleteIds;
        colProvider.deleteArticleTags(tempList1).subscribe((data) => {
        });
      }
    }
  }

  logTagSaveEvent(name, source) {
    let tagSaveJson = {
      "name": name.toString(),
      "source": source
    }
    analyticsProvider.logAnalyticsJson("TagSave", tagSaveJson);
  }

  addHighlightToPdf(highlightObject) {
    if (highlightObject && highlightObject["HighlightAdded"]) {
      var hjson = highlightObject["HighlightAdded"];
      var jsonData = [];
      jsonData.push({
        "start": 0,
        "end": 0,
        "root": hjson["root"],
        "text": hjson["text"],
        "class": "myloft_highlight",
        "rangyid": hjson["rangyid"]
      });

      var highId = apiProvider.generateUUID();
      var randomId = [];
      randomId.push(highId);
      var tempList = {};
      tempList["articleId"] = cloneIt.id;
      tempList["highlightData"] = jsonData;
      tempList["randomId"] = randomId;
      tempList["articleType"] = cloneIt?.type;
      tempList["source"] = screenNames.PDFView;
      colProvider.addArticleHighlight(tempList).subscribe((data) => {
        MVMyloftPDFViewerNativeModuleIos.refreshHighlightList(data);
      });
    }

  }

  deleteHighlightFromPdf(highlightObject) {
    if (highlightObject && highlightObject["HighlightDeleted"]) {
      var hjson = highlightObject["HighlightDeleted"];
      var tempList = {};
      var hid = [];
      hid.push(hjson.id);
      tempList["articleId"] = cloneIt.id;
      tempList["highlightId"] = hid;
      tempList["articleType"] = cloneIt?.type;
      tempList["source"] = screenNames.PDFView;
      colProvider.deleteArticleHighlight(tempList).subscribe(() => {
      });
    }
  }

  updateReadStatus(articleItem) {
    if (!articleItem.readStatus) {
      articleItem.readStatus = true;
      colProvider.readArticle(articleItem).subscribe((data) => {
      });
      this.setState({ refresh: !this.state.refresh });
    }
  }

  getSearchText(e) {
    if (e) {
      var text = e.trim();
      searchText = text;
      if (text.length != 0) {
        this.setState({ isTyping: true });
      }
      universalSuggestedList.push(text); //this two string added for the static 2 options below:
      // if (text.length > 2) {
      // clearTimeout(delayTime);
      // delayTime = setTimeout(() => {
      //   this.getSuggestedList(text);
      // }, 1000);
      // }
    }
    else {
      // clearTimeout(delayTime);
      // this.props.navigation.setParams({clearSearch: false });
      // if (this.searchInput) {
      //   this.searchInput.clear();
      //   if (Platform.OS === 'ios') {
      //     this.searchInput.setNativeProps({ text: ' ' });
      //     setTimeout(() => {
      //       this.searchInput.clear();
      //     }, 5);
      //   }
      // }
      searchText = "";
      suggestedList = [];
      this.setState({ isTyping: false });
    }
  }

  // to get suggested keyword list from google
  getSuggestedList(str) {
    var url = "https://suggestqueries.google.com/complete/search?client=chrome&q=" + str;
    fetch(url, {
      method: 'GET'
    })
      .then((response) => response.json())
      .then((responseJson) => {
        this.showSuggestedList(responseJson, str);
      })
      .catch((error) => {
        // console.log(error);
        // reject(error);
      });
  }

  // to display suggested keyword list
  showSuggestedList(resJson, str) {
    var data = resJson[1];
    suggestedList = [];
    var len = 10;
    if (data.length < 11) {
      len = data.length;
    }
    for (var i = 0; i < len; i++) {
      suggestedList.push(data[i]);
    }

    this.setState({
      suggestRefresh: !this.state.suggestRefresh
    });
  }

  // to get list of recently saved article
  getRecentArticle() {
    colProvider.getRecentArticleSql().then((data) => {

      if (data.length != 0) {
        articleList = [];
        for (var i = 0; i < data.length; i++) {
          var tagList = [];
          if (data[i]["tagList"]) {
            tagList = data[i]["tagList"].split("*");
          }
          tagList.sort(colProvider.SortByNameArray);
          var currentTimestamp = new Date();
          var articleTimestamp = new Date(data[i].createdAt);
          var timeAgo = humanize(currentTimestamp, articleTimestamp);

          var articleType = data[i].type;
          var phImage = colProvider.getPlaceholderImage(articleType);
          articleList.push({
            "id": data[i].id,
            "title": data[i].title,
            "url": data[i].url,
            "timeAgo": timeAgo.time + translate(staticConfig[timeAgo.timeUnit]),
            "imageURL": data[i].imageURL,
            "image": phImage,
            "collectionName": data[i].collectionName,
            "collectionId": data[i].collectionId,
            "collectionType": data[i].collectionType,
            "type": articleType,
            "hostname": colProvider.getHostname(data[i].url),
            "highlightData": [],
            "tagList": tagList,
            "isReadable": data[i].isReadable == 1 ? true : false,
            "viaTemplate": data[i].viaTemplate == 1 ? true : false,
            "isImageAvailable": data[i].isImageAvailable == 1 ? true : false,
            "isFavorite": data[i].isFavorite == 1 ? true : false,
            "readStatus": data[i].readStatus == 1 ? true : false,
            "isImageFailed": data[i].isImageFailed == 1 ? true : false,
            "isDataFailed": data[i].isDataFailed == 1 ? true : false,
            "createdAt": data[i].createdAt,
            "updatedAt": data[i].updatedAt,
            // "bgColor": bgColor,
            "contentURL": data[i].contentURL,
            "isPushed": data[i].isPushed == 1 ? true : false,
            "pushType": data[i].pushType,
            "doi": data[i].doi,
          });

          if (articleList[i].isImageAvailable && !articleList[i].isImageFailed) {
            this.loadArticleImage(articleList[i]);
          }

          if (articleList[i].type == "PDF") {
            this.loadPDFFileStatus(articleList[i]);
          }

        }
        this.setState({
          refresh: !this.state.refresh,
          articleLoading: false
        });
      } else {
        AsyncStorage.getItem("articleTimestamp").then((value) => {
          if (value) {
            this.setState({
              refresh: !this.state.refresh,
              articleLoading: false
            });
          }
        });
      }
    });
  }

  // to fetch and update recenlty saved article list
  getRecentArticleAgain() {
    colProvider.getRecentArticleSql().then((data) => {

      if (data.length != 0) {
        var loadedId = [], loadedPDFId = [], loadedPDFStatus = [];
        for (var k = 0; k < articleList.length; k++) {
          if (articleList[k].isFetched) {
            loadedId.push(articleList[k].id);
          }
          if (articleList[k].isPDFAvailable) {
            loadedPDFId.push(articleList[k].id);
            loadedPDFStatus.push(articleList[k].isPDFAvailable);
          }
        }

        articleList = [];
        for (var i = 0; i < data.length; i++) {
          var tagList = [];
          if (data[i]["tagList"]) {
            tagList = data[i]["tagList"].split("*");
          }
          tagList.sort(colProvider.SortByNameArray);
          var currentTimestamp = new Date();
          var articleTimestamp = new Date(data[i].createdAt);
          var timeAgo = humanize(currentTimestamp, articleTimestamp);

          var isFetched = false;
          if (data[i].isImageAvailable == 1) {
            if (loadedId.length != 0) {
              if (loadedId.indexOf(data[i].id) != -1) {
                isFetched = true;
              }
            }
          }

          var articleType = data[i].type;

          var isPDFAvailable = null;
          if (articleType == "PDF") {
            if (loadedPDFId.length != 0) {
              var pdfIndex = loadedPDFId.indexOf(data[i].id);
              if (pdfIndex != -1) {
                isPDFAvailable = loadedPDFStatus[pdfIndex];
              }
            }
          }

          var phImage;
          if (data[i].isImageAvailable == 1 && data[i].isImageFailed != 1 && isFetched) {
            var urlMD = MD5.MD5(data[i].url);
            phImage = "file://" + RNFetchBlob.fs.dirs.DocumentDir + "/" + urlMD + ".jpg";
          } else {
            phImage = colProvider.getPlaceholderImage(articleType);
          }
          articleList.push({
            "id": data[i].id,
            "title": data[i].title,
            "url": data[i].url,
            "timeAgo": timeAgo.time + translate(staticConfig[timeAgo.timeUnit]),
            "imageURL": data[i].imageURL,
            "isFetched": isFetched,
            "image": phImage,
            "collectionName": data[i].collectionName,
            "collectionId": data[i].collectionId,
            "collectionType": data[i].collectionType,
            "type": articleType,
            "hostname": colProvider.getHostname(data[i].url),
            "highlightData": [],
            "tagList": tagList,
            "isReadable": data[i].isReadable == 1 ? true : false,
            "viaTemplate": data[i].viaTemplate == 1 ? true : false,
            "isImageAvailable": data[i].isImageAvailable == 1 ? true : false,
            "isFavorite": data[i].isFavorite == 1 ? true : false,
            "readStatus": data[i].readStatus == 1 ? true : false,
            "isImageFailed": data[i].isImageFailed == 1 ? true : false,
            "isDataFailed": data[i].isDataFailed == 1 ? true : false,
            "isPDFAvailable": isPDFAvailable,
            "createdAt": data[i].createdAt,
            "updatedAt": data[i].updatedAt,
            // "bgColor": bgColor,
            "isPushed": data[i].isPushed == 1 ? true : false,
            "contentURL": data[i].contentURL,
            "pushType": data[i].pushType,
            "doi": data[i].doi,
          });

          if (articleList[i].isImageAvailable && !articleList[i].isFetched && !articleList[i].isImageFailed) {
            this.loadArticleImage(articleList[i]);
          }
          if (articleList[i].type == "PDF" && !isPDFAvailable) {
            this.loadPDFFileStatus(articleList[i]);
          }
        }
        this.setState({
          refresh: !this.state.refresh,
          articleLoading: false
        });
      } else {
        articleList = [];
        this.setState({
          refresh: !this.state.refresh,
          articleLoading: false
        });
      }
    });

  }

  startArticleObservation() {
    varProvider.articleObserver.subscribe((resJson) => {
      if (!resJson.error) {
        this.getRecentArticleAgain();
      } else {
        this.setState({ refresh: !this.state.refresh, articleLoading: false });
      }
    },
      (error) => {
        // console.log("article observable error");
        // this.setState({ refresh: !this.state.refresh, articleLoading: false, articleLength: articleList.length });
      }
    );
  }

  async loadPDFFileStatus(articleItem) {
    var isExist = await colProvider.checkIfPDFFileAvailable(articleItem);
    var isExistStr = isExist.toString();
    articleItem.isPDFAvailable = isExistStr;
    this.setState({
      refresh: !this.state.refresh
    });
  }

  // to fetch image for article card
  loadArticleImage(articleItem, failureCount) {
    var urlMD = MD5.MD5(articleItem.url);
    var path = RNFetchBlob.fs.dirs.DocumentDir + "/" + urlMD + ".jpg";
    RNFetchBlob.fs.exists(path).then((exist) => {
      if (exist) {
        for (var i = 0; i < articleList.length; i++) {
          if (articleList[i].id == articleItem.id) {
            articleList[i].image = "file://" + path;
            articleList[i].isFetched = true;
            break;
          }
        }
        this.setState({ refresh: !this.state.refresh });
      }
      else {
        AsyncStorage.getItem("accountId").then((accountId) => {
          var path = accountId + "/" + urlMD + "/" + urlMD + ".jpg";
          if (articleItem.isPushed) {
            if (!failureCount) {
              failureCount = 3;
            }
            this.writeArticleImage(articleItem.imageURL, urlMD, articleItem, failureCount);
          }
          else {
            if (varProvider.loginFlag) {
              colProvider.getArticleImageGraph(path).then((data) => {
                if (!failureCount) {
                  failureCount = 3;
                }
                this.writeArticleImage(data, urlMD, articleItem, failureCount);
              }).catch((error) => { });
            }
          }
        });
      }
    });
  }

  // to save fetched image to file
  writeArticleImage(data, urlMD, articleItem, failureCount) {
    // let dirs = RNFetchBlob.fs.dirs;
    var path = RNFetchBlob.fs.dirs.DocumentDir + "/" + urlMD + ".jpg";
    RNFetchBlob
      .config({
        fileCache: true,
        // by adding this option, the temp files will have a file extension
        path: path
      })
      .fetch('GET', data, {
        //some headers ..
      })
      .then((res) => {
        // the temp file path with file extension `png`
        if (res["respInfo"] && res["respInfo"]["headers"]) {
          var types = colProvider.findValueOfProperty(res["respInfo"]["headers"], "content-type");
          if (types.length != 0) {
            var ctype = types[0];
            if (res["respInfo"]["status"] == 200) {
              if (ctype.indexOf("xml") == -1 && ctype.indexOf("html") == -1) {
                // content type is neither 'xml' nor 'html', so save and set the image
                var aPath = "file://" + res.path();
                for (var i = 0; i < articleList.length; i++) {
                  if (articleList[i].id == articleItem.id) {
                    articleList[i].image = aPath;
                    break;
                  }
                }
                this.setState({ refresh: !this.state.refresh });
              } else {
                // content type is either 'xml' or 'html', so set imageFailed to true and remove the image file
                this.updateImageFailedArticle(articleItem, res.path(), failureCount);
              }
            } else if (res["respInfo"]["status"] == 404) {
              // image file not found on server
              this.updateImageFailedArticle(articleItem, res.path(), failureCount);
            } else {
              // some other status code, so remove the image file(it will be retried on next app launch or sync)
              RNFetchBlob.fs.unlink(res.path()).catch((error) => { });
            }
          } else {
            //content type is application/xml
            this.updateImageFailedArticle(articleItem, res.path(), failureCount);
          }
        }
      })
  }

  async updateImageFailedArticle(articleItem, filePath, failureCount) {
    if (varProvider.loginFlag) {
      let isExist = await RNFetchBlob.fs.exists(filePath).catch((error) => { });
      if (failureCount <= 1) {
        var queryArg = "isImageFailed = 1";
        var queryData = [articleItem.id];
        colProvider.updateSingleArticleSql(queryArg, queryData);
      } else {
        failureCount--;
        setTimeout(() => {
          this.loadArticleImage(articleItem, failureCount);
        }, 3000);
      }
      if (isExist) {
        RNFetchBlob.fs.unlink(filePath).catch((error) => { });
      }
    }
  }

  closeActionSheetModal() {
    this.setState({ actionSheetModal: false });
    isModalActive = false
  }

  // here we get callback that vpn loading modal is closed, now we can perform action according to value of closeFlag
  hideVPNLoadingModal = () => {
    if (closeFlag == 'openNotificationData') {
      if (Platform.OS == 'android') {
        // if annId is available then open the announcement detail screen or else open in in-app-browser
        if (notificationData?.annId) {
          if (varProvider.currentScreen == screenNames.AnnouncementsData) {
            let resJson = {};
            resJson["openFrom"] = 'home';
            resJson["notification"] = notificationData;
            if (varProvider.notificationObserver) {
              varProvider.notificationObserver.next(resJson);
            }
          } else {
            navProvider.navigate("NotificationData", { "id": notificationData.annId });
            let postHogJson = { id: notificationData.annId };
            analyticsProvider.logOpenAnnPostHogEvent("Announcement Data", postHogJson, "Push Notification")
          }
        } else if (notificationData?.url) {
          //if user is already at browserView, then another instance of browser will be created for opening the push notifications
          if (notificationData.type == "ARTICLE_NOTIFIER") {
            navProvider.navigate('ArticleNotifier', { "url": notificationData?.url, "refScreen": varProvider.currentScreen, });
          } else if (varProvider.currentScreen == screenNames.BrowserView) {
            let resJson = {};
            resJson["url"] = notificationData?.url;
            resJson["id"] = notificationData?.notifId;
            if (varProvider.browserViewNotificationDataObserver) {
              varProvider.browserViewNotificationDataObserver.next(resJson);
            }
          }
          else {
            let postHogJson = { id: notificationData.notifId, url: notificationData?.url };
            analyticsProvider.logOpenAnnPostHogEvent("Direct Url", postHogJson, "Push Notification")
            navProvider.navigate("BrowserView", { "url": notificationData.url, "id": notificationData.notifId });
          }
        }
      } else {
        if (notificationData?.payload.aps.annId) {
          if (varProvider.currentScreen == screenNames.AnnouncementsData) {
            let resJson = {};
            resJson["openFrom"] = 'home';
            resJson["notification"] = notificationData;
            if (varProvider.notificationObserver) {
              varProvider.notificationObserver.next(resJson);
            }
          } else {
            navProvider.navigate("NotificationData", { "id": notificationData?.payload?.aps?.annId });
            let postHogJson = { id: notificationData?.payload?.aps?.annId };
            analyticsProvider.logOpenAnnPostHogEvent("Announcement Data", postHogJson, "Push Notification")
          }
        } else if (notificationData?.payload?.aps?.url) {
          //if user is already at browserView, then another instance of browser will be created for opening the push notifications
          if (varProvider.currentScreen == screenNames.BrowserView) {
            let resJson = {};
            resJson["url"] = notificationData?.payload?.aps?.url;
            resJson["id"] = notificationData?.payload?.aps?.notifId;
            if (varProvider.browserViewNotificationDataObserver) {
              varProvider.browserViewNotificationDataObserver.next(resJson);
            }
          }
          else {
            if (notificationData?.payload?.aps?.type == "ARTICLE_NOTIFIER") {
              navProvider.navigate('ArticleNotifier', { "url": notificationData?.payload?.aps?.url, "refScreen": varProvider.currentScreen, });

            } else {
              let postHogJson = { id: notificationData?.payload?.aps?.notifId, url: notificationData?.payload?.aps?.url };
              analyticsProvider.logOpenAnnPostHogEvent("Direct Url", postHogJson, "Push Notification")
              navProvider.navigate("BrowserView", { "url": notificationData?.payload?.aps?.url, "id": notificationData?.payload?.aps?.notifId });
            }
          }
        }
      }
      notificationData = "";
      this.stopPrefixFlow();
      closeFlag = "";
    } else if (closeFlag == 'externalRedirect' && (varProvider.isVPNConfigured && this.state.isVPNConfigAccepted)) {
      if (varProvider.autoRedirectURL) {
        this.redirectBrowser(varProvider.autoRedirectURL);
      }
      closeFlag = "";
    } else {
      if (varProvider.homePopups.length > 0) {
        onboardingprovider.modifiedGuideState({ isShown: true, screenName: screenNames.Home })
      }
    }
  }

  // here we get callback that action sheet/share action sheet is closed, now we can perform action according to value of closeFlag
  hideActionSheetModal() {
    if (closeFlag == "editArticle") {
      this.setState({ editTitleModal: true });
    }
    else if (closeFlag == "deleteArticle") {
      this.setState({ deleteArticleModal: true });
    }
    else if (closeFlag == "actionSheet") {
      this.sendTo();
    }
    else if (closeFlag == "moveToCollection") {
      const { navigate } = this.props.navigation;
      navigate('AddTagMoveToSaveArticle', { displayType: 'moveToCollection', "isModal": true, collectionList: [], article: cloneIt, "callbackCollection": this.callbackCollection.bind(this), "isHome": true, "refScreen": screenNames.Home, "showDefaultCol": true });
    }
    else if (closeFlag == "externalPdfOpen") {
      colProvider.onOpenWithExternalView(this.props.navigation, cloneIt)
    }
    else if (closeFlag == "shareVia") {
      setTimeout(() => {
        colProvider.ShareAction(false, cloneIt.title, cloneIt.url);
      }, 400)
      this.logShareEvent(cloneIt.url, "Other");
    } else if (closeFlag == "citation") {
      this.openCloseCitation(true)
    }
    closeFlag = "";
  }

  // rename article custom alert event
  getEditTitleText = (e) => {
    this.setState({ editTitleText: e });
  }

  // rename article custom alert event
  onSaveEditTitle = () => {
    if (!this.state.editTitleText) {
      this.setState({ editTitleValid: true, editTitleValidationText: translate("ARTICLE_RENAME_VALIDATION") });
    } else {
      var trimmedTitle = this.state.editTitleText.trim();
      if (trimmedTitle) {
        cloneIt.title = trimmedTitle;

        colProvider.editArticle(cloneIt).subscribe(() => {
        });

        this.setState({ editTitleValid: false, refresh: !this.state.refresh });
        this.closeEditTitleModal();
      } else {
        this.setState({ editTitleValid: true, editTitleValidationText: translate("ARTICLE_RENAME_VALIDATION") });
      }
    }
  }

  // rename article custom alert event
  closeEditTitleModal = () => {
    this.setState({ editTitleModal: false })
  }

  // delete article custom alert event
  closeDeleteArticleModal = () => {
    this.setState({ deleteArticleModal: false })
    isModalActive = false
  }

  // session terminate custom alert event
  closeSessionTerminateModal = () => {
    isModalActive = false;
    this.setState({ sessionTerminateModal: false })
    if (this.shouldStartProcess) {
      this.startProcess()
    }
    this.shouldStartProcess = true;
    this.SAMLLoginFLow = false;
  }

  // app update custom alert event
  closeUpdateAppModal() {
    this.setState({ updateAppModal: false });
    AsyncStorage.setItem("skippedAppVersion", currentVer);
    this.updateCheckedValueForAddedItem();
  }

  openAddTag(url, title) {
    const { navigate } = this.props.navigation;
    navigate('AddTagMoveToSaveArticle', {
      "displayType": "saveToCol",
      "isSaved": true,
      "collectionText": title,
      "showDefaultCol": true,
      "orientation": "PORTRAIT",
      "url": url,
      'article': { tagList: [] },
      "callbackCollection": this.addTagcallbackCollection.bind(this),
      "openMoveToSavedCollection": this.openMoveToSavedCollection.bind(this),
      "refScreen": screenNames.Home
    });
  }

  openMoveToSavedCollection = () => {
    varProvider.selectedCollectionName = varProvider.savedInCollectionDetails["savedInCollectionName"];
    varProvider.selectedCollectionId = varProvider.savedInCollectionDetails["savedInCollectionId"];
    varProvider.isCollectionTabChanged = true;
    varProvider.fromBroswerView = false;
    varProvider.activeScreen = screenNames.Collections;
    this.props.navigation.dispatch(StackActions.popToTop());
    this.props.navigation.navigate('Collections')
    varProvider.activeTabIndex = 2
  }

  openAddTagSaveArticle = (pdfUrl, title) => {
    isModalActive = true;
    homeProvider.sendSignalToHomeOrCollection(true);
    this.openAddTag(pdfUrl, title)
  }
  closeOrderDetail = (item, isSuccess) => {
    this.setState({ recentOrderModal: false });
    try {
      if (isSuccess) {
        for (let i = 0; i < cardGridData[this.recentOrderIdentifier]?.length; i++) {
          if (item.id == cardGridData[this.recentOrderIdentifier][i]?.id) {
            let tempItem = JSON.parse(JSON.stringify(cardGridData[this.recentOrderIdentifier]))
            tempItem[i].orderState = "SUCCESS";
            cardGridData[this.recentOrderIdentifier] = tempItem;
            this.setState({ refresh: !this.state.refresh });
            break;
          }
        }
      }
    } catch (error) {

    }
  }

  // app update custom alert event
  onUpdateApp = () => {
    this.setState({ updateAppModal: false })

    var appUpdatelink = Platform.OS == 'ios' ? config.appUpdateLinkIos : config.appUpdateLinkAndroid;
    Linking.canOpenURL(appUpdatelink)
      .then((supported) => {
        if (!supported) {
          // console.log("Can't handle url: " + item.link);
          let props = {
            IsBottomOffset: true,
            type1: toastProvider.TOAST_ERROR,
            title1: translate("UNSUPPORTED_LINK")
          }
          toastProvider.show(props);
        } else {
          return Linking.openURL(appUpdatelink);
        }
      })
      .catch((err) => {
        // console.error('An error occurred', err)
      });
  }

  updateGuideState = (name) => {
    varProvider.guidestates.map((item, index) => {
      if (item.id == name) {
        varProvider.guidestates[index].isShown = true
      }
    })
  }

  updateAlreadyShownModal = (name) => {
    switch (name) {
      case "AcceptTerms":
        // Handle AcceptTerms step
        varProvider.userSteps[0].completed = true
        break;
      case "UserCategorySelection":
        // Handle UserCategorySelection step
        varProvider.userSteps[1].completed = true
        break;
      case "SelectProfession":
        // Handle SelectProfession step
        varProvider.userSteps[2].completed = true
        break;
      case "SelectSubject":
        // Handle SelectSubject step
        varProvider.userSteps[3].completed = true
        break;
      case "VPN":
        // Handle VPN step
        varProvider.userSteps[4].completed = true
        break;
      default:
        // Handle unknown step
        break;
    }
  }


  updateCheckedValueForAddedItem = async (name) => {
    try {
      varProvider.userSteps.map((item, index) => {
        if (item.id == name) {
          varProvider.userSteps[index].isChecked = true;
        }
      })
      const areAllStepsChecked = varProvider.userSteps.every(step => step.isChecked === true);
      const anyNotCompleted = varProvider.userSteps.some(step => step.completed === false);
      if (areAllStepsChecked) {
        if (anyNotCompleted) {
          if (!isModalActive) {
            if (this.isSDUILoaded && !this.isDeeplinkExecuted && (varProvider.autoRedirectURL || varProvider.deepLinkUrl)) {
              varProvider.userSteps[2].isChecked = true;
              varProvider.userSteps[3].isChecked = true;
              this.updateAlreadyShownModal('SelectSubject');
              this.updateAlreadyShownModal('SelectProfession');
              const byPassValue = commonFunProvider.extractValue(varProvider.autoRedirectURL ? varProvider.autoRedirectURL : varProvider.deepLinkUrl).includesBp;
              const redirectUrl = (commonFunProvider.extractValue(decodeURIComponent(varProvider.autoRedirectURL ? varProvider.autoRedirectURL : varProvider.deepLinkUrl)).extractedUrl);
              varProvider.isPrefixAvailable = !redirectUrl?.includes(env.DEEPLINK_URL);
              if (byPassValue || redirectUrl?.includes(env.DEEPLINK_URL)) {
                varProvider.userSteps[4].isChecked = true;
                this.updateAlreadyShownModal('VPN');
                forceVPNExternalUrl = true;
              }
              if (varProvider.userSteps[0].completed && varProvider.userSteps[1].completed) {
                this.isDeeplinkExecuted = true
                this.executeDeeplink();
              }
              const notCompleted = varProvider.userSteps?.some(step => step.completed === false);
              if (notCompleted) {
                onboardingprovider.modifiedGuideState({ id: "OnBoardingStepper", isShown: false, popModal: false, screenName: screenNames.Home })
              }
            } else if (this.isSDUILoaded) {
              onboardingprovider.modifiedGuideState({ id: "OnBoardingStepper", isShown: false, popModal: false, screenName: screenNames.Home })
            }
          }
        } else {
          varProvider.guidestates[2].isShown = true;
          onboardingprovider.modifiedGuideState({ id: "OnBoardingStepper", isShown: true, screenName: screenNames.Home });
          this.triggerAICurateGuide()
          this.checkUpdateContentSQL()
          this.isDeeplinkExecuted = true
          this.executeDeeplink();
        }
      }
    } catch (error) {
      // console.log('error:==>', error);
    }
  }

  // to check whether app needs to provide force update or skippable update based on versions defined on admin panel
  checkForceUpdateApp = (showGuideFlag) => {
    homeProvider.getForceUpdateDataGraph(currentVer).then((res) => {
      if (res["status"] == "VERSION_FORCED_UPDATE") {
        leftButtonReq = false;
        skipUpdate = false;
        if (loadingVPN) {
          this.setLoadingVPN(false);
        }
        else {
          varProvider.guidestates[1].isShown = false;
          onboardingprovider.modifiedGuideState({ id: "Force", isShown: false, popModal: false, screenName: screenNames.Home })
        }
      }
      else if (res["status"] == "VERSION_UPDATE") {
        AsyncStorage.getItem("skippedAppVersion").then((skippedVersion) => {
          if (skippedVersion == null || skippedVersion != currentVer) {
            leftButtonReq = true;
            skipUpdate = true;
            if (loadingVPN) {
              this.setLoadingVPN(false);
            }
            else {
              varProvider.guidestates[1].isShown = false;
              onboardingprovider.modifiedGuideState({ id: "Force", isShown: false, popModal: false, screenName: screenNames.Home })
            }
          } else {
            this.updateGuideState("Force")
            onboardingprovider.modifiedGuideState({ id: "Force", isShown: true, screenName: screenNames.Home })
          }
        });
      } else {
        this.updateGuideState("Force")
        onboardingprovider.modifiedGuideState({ id: "Force", isShown: true, screenName: screenNames.Home })
      }
    }).catch((error) => {
      if (retry == 0) {
        this.checkForceUpdateApp(showGuideFlag)
        retry = 1;
      }
      else {
        // show guide if there is update available check fails after retry
        // if (showGuideFlag)
        //   this.showGuide(false)
      }
    });
  }

  showforceUpdateViewChina = () => (
    <>
      <Text style={styles.forceUpdatesubTitleStyle}>{translate("NEW_VERSION_AVAILABLE_DATA_CHINA")}{'\n'}</Text>
      <Text style={styles.storeLink} onPress={() => { Linking.openURL(config.MIUIStoreUrl) }}>{'\n'}MIUI app store{'\n'}</Text>
      <Text style={styles.storeLink} onPress={() => { Linking.openURL(config.BiaduStoreUrl) }}>{'\n'}Baidu Mobile Assistant</Text>
    </>
  )

  // delete article custom alert event
  onDeleteArticle = () => {
    this.closeDeleteArticleModal();
    //added timeout to remove lag in UI
    setTimeout(() => {
      for (var i = 0; i < articleList.length; i++) {
        if (articleList[i].id == cloneIt.id) {
          articleList.splice(i, 1);
          setTimeout(() => {
            this.getRecentArticleAgain();
          }, 1000);
          break;
        }
      }
      let props = {
        IsBottomOffset: true,
        type1: toastProvider.TOAST_SUCCESS,
        title1: translate("ARTICLE_DELETED")
      }
      toastProvider.show(props);
      var tempList = [];
      tempList.push(cloneIt);
      colProvider.deleteArticle(tempList).subscribe((data) => {
      });
      this.setState({ refresh: !this.state.refresh });
    }, 500);
  }

  // session terminate custom alert event
  onSessionTerminate = () => {
    this.shouldStartProcess = false;
    // To logout the current user session
    if (this.state.sessionTerminatefromPrefix) {
      varProvider.currentInstituteId = this.prefixInsitituteID;
    }
    setTimeout(() => {
      setProvider.logout()
    }, 0)
  }

  favoriteArticle = (item) => {
    if (item.isFavorite) {
      item.isFavorite = false;
    }
    else {
      item.isFavorite = true;
    }
    colProvider.favoriteArticle(item).subscribe((data) => {
    });
    this.setState({ favoriteArticle: !this.state.favoriteArticle, refresh: !this.state.refresh });

  }

  // to open action sheet modal
  openModal = (item, index) => {
    if (item?.isPDFAvailable == 'false') {
      asList[0].isGrayedOut = true;
    } else {
      asList[0].isGrayedOut = false;
    }

    if (item.readStatus) {
      asList[5].title = translate("MARK_AS") + translate("UNREAD")
      asList[5].icon = "icon-eye-off-line";
    }
    else {
      asList[5].title = translate("MARK_AS") + translate("READ");
      asList[5].icon = "icon-eye-line";
    }

    if (item.type === "PDF") {
      asList[2].isVisible = false;
      asList[0].isVisible = true; //check type is pdf then we will show open with option
    } else {
      asList[2].isVisible = true;
      asList[0].isVisible = false;
    }
    asList[4].isVisible = item.doi ? true : false;
    this.setState({ asList: asList, actionSheetModal: true });
    isModalActive = true;
    cloneIt = item;
    cloneIt["randomNumber"] = index;
  }

  shareArticle() {
    if (connection.isConnectedFun()) {
      this.closeActionSheetModal();
      closeFlag = "actionSheet"
    } else {
      let props = {
        IsBottomOffset: true,
        type1: toastProvider.TOAST_ERROR,
        title1: translate("PLEASE_CONNECT")
      }
      toastProvider.show(props);
    }
  }

  sendTo() {
    const { navigate } = this.props.navigation;
    if (connection.isConnectedFun()) {
      navigate('ShareArticle', { "article": cloneIt, "isModal": true, "refScreen": screenNames.Home, "shareNativeArticle": this.shareNativeArticle });
    } else {
      let props = {
        IsBottomOffset: true,
        type1: toastProvider.TOAST_ERROR,
        title1: translate("PLEASE_CONNECT")
      }
      toastProvider.show(props);
    }
  }

  shareNativeArticle = () => {
    if (connection.isConnectedFun()) {
      closeFlag = "shareVia";
      this.hideActionSheetModal();
    }
    else {
      let props = {
        IsBottomOffset: true,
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

  callbackAddTag(tagList) {
    tagList.sort(colProvider.SortByNameArray);
    if (cloneIt) {
      cloneIt.tagList = tagList;
      this.setState({ addTagList: !this.state.addTagList, refresh: !this.state.refresh });
    }
  }

  callbackDeleteArticle() {
    if (cloneIt) {
      this.onDeleteArticle();
    }
  }

  callbackRead = () => {
    if (cloneIt) {
      cloneIt.readStatus = true;
      this.setState({ refresh: !this.state.refresh });
    }
  }

  callbackCollection(colItem) {
    if (colItem) {
      cloneIt.collectionName = colItem.title;
      cloneIt.collectionId = colItem.id;
      cloneIt.collectionType = colItem.type;
    }
    this.setState({ callbackCollection: !this.state.callbackCollection, refresh: !this.state.refresh });
  }

  addTagcallbackCollection = (colItem) => {
    if (colItem) {
      varProvider.savedInCollectionDetails = {
        "savedInCollectionName": colItem.title,
        "savedInCollectionId": colItem.id
      }
      this.setState({ collectionText: colItem.title });
    }
  }
  addTags(item) {
    cloneIt = item;
    const { navigate } = this.props.navigation;
    navigate('AddTagMoveToSaveArticle', { displayType: 'AddTags', article: item, "callbackAddTag": this.callbackAddTag, "isModal": true, "refScreen": screenNames.Home });
  }

  editTitleArticle() {
    this.closeActionSheetModal();
    if (Platform.OS == "ios") {
      this.setState({ initialValue: cloneIt.title, editTitleText: cloneIt.title, editTitleValid: false });
    }
    else {
      this.setState({ editTitleModal: true, initialValue: cloneIt.title, editTitleText: cloneIt.title, editTitleValid: false });

    }
    closeFlag = "editArticle";
  }

  moveToCollection() {
    closeFlag = "moveToCollection";
    this.closeActionSheetModal();
  }

  openCitationFun() {
    closeFlag = "citation";
    this.closeActionSheetModal();
  }
  openCloseCitation = (val) => {
    this.setState({ openCloseCitation: val })
  }

  deleteArticle() {
    this.closeActionSheetModal();
    isModalActive = true
    if (Platform.OS == "ios") {
      //this.setState({ deleteArticleModal: true });
    }
    else {
      this.setState({ deleteArticleModal: true })

    }
    closeFlag = "deleteArticle";
  }

  markAsRead = () => {
    this.closeActionSheetModal();
    cloneIt.readStatus = !cloneIt.readStatus;
    colProvider.readArticle(cloneIt).subscribe(() => { });
    this.setState({ markAsRead: !this.state.markAsRead, refresh: !this.state.refresh });
  }

  addArticle() {
    varProvider.refScreenForPostHogEvent = "Clipboard";
    this.setState({ snackbarVisible: false });
    var urlToSave = snackbarUrl;
    this.saveArticle(urlToSave);
  }

  saveArticle(url) {
    if (connection.isConnectedFun()) {
      if (Platform.OS == "ios") {
        MLWKWebView.scrap(url, true, (data) => {
          this.addArticleGraph(JSON.parse(data));
        });
      }
      else {
        Scraper.show(url, (data) => {
          var tempJson = JSON.parse(data);
          this.addArticleGraph(tempJson);
        });
      }
    }
    else {
      let props = {
        IsBottomOffset: true,
        type1: toastProvider.TOAST_ERROR,
        title1: translate("PLEASE_CONNECT")
      }
      toastProvider.show(props);
    }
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
        colProvider.addArticle(tempList).subscribe((data) => {
          let props = {
            IsBottomOffset: true,
            type1: toastProvider.TOAST_SUCCESS,
            title1: translate("ARTICLE_ADDED")
          }
          toastProvider.show(props);
          this.getRecentArticleAgain();
        });
      } else {
        let props = {
          IsBottomOffset: true,
          type1: toastProvider.TOAST_INFO,
          title1: translate("ARTICLE_ALREADY_ADDED")
        }
        toastProvider.show(props);
        this.getRecentArticleAgain();
      }
    });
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
      "pdf": json.pdf,
      "source": "Clipboard"
    }
    analyticsProvider.logAnalyticsJson("ArticleSave", articleSaveJson);
  }

  SortByName(a, b) {
    var aName = a.title.toLowerCase();
    var bName = b.title.toLowerCase();
    if (a.isLibrary == 1) return -1;
    else if (b.isLibrary == 1) return 1;
    if (aName < bName)
      return -1;
    if (aName > bName)
      return 1;
    return 0;
  }

  closeVerificationModal = () => {
    this.setState({ verificationModal: false, verifyingEmail: false });
    // this.checkUserCategory();
  }

  //when continue button clicked on verification modal
  onVerificationModal = () => {
    this.setState({ verifyingEmail: true })
    if (connection.isConnectedFun()) {
      insProvider.getUserProfile().then(() => {
        // console.log("get user profile success");
        AsyncStorage.getItem("verifyEmail").then((isVerified) => {
          if (isVerified === "true") {
            this.closeVerificationModal();
          }
          else {
            //email is not verified but verification mail is already sent
            this.setState({ shakeAnimation: true, isSecondVerification: true, verifyingEmail: false });
          }
        });
      }).catch((error) => {
      });
    } else {
      //no internet. so, display message that interent is not connected
    }
  }

  startProcess = () => {
    if (connection.isConnectedFun()) {
      // To check user status and display the warning box w.r.t to the status received
      this.checkUserStatus();
      this.checkUserCategory()
      this.checkForUserProfiling()
      this.checkForceUpdateApp(true)
      AsyncStorage.getItem("verifyEmail").then((isVerified) => {
        AsyncStorage.getItem("email").then((email) => {
          this.setState({ emailValue: email })
          if (isVerified === "true") {
            this.updateGuideState("VerifyEmail")
          }
          else {
            //email is not verified so send the verification mail and display appropriate screen
            if (varProvider.currentScreen !== screenNames.SimpleBrowserView && !varProvider.deepLinkUrl)
              this.startVerificationMailProcess();
          }
        }).catch(() => { });
      }).catch(() => { });
    }
  }

  checkForUserProfiling = async () => {
    let showDialogue = true;
    if (varProvider.isOAEnabled) {
      if (varProvider.isProfessionSelected && varProvider.isSubFieldSelected) {
        showDialogue = false
      } else {
        await AsyncStorage.getItem("userId").then(async (userId) => {
          await AsyncStorage.getItem('profilingTimeStamp').then((data) => {
            if (data !== null) {
              const storedData = JSON.parse(data);
              if (storedData.userId === userId) {
                const timeStampToShow = storedData.timestamp;
                if (timeStampToShow >= Date.now()) {
                  showDialogue = false;
                } else {
                  showDialogue = true;
                }
              }
            } else {
              showDialogue = true;
            }
          })
        })
      }
    } else {
      showDialogue = false;
    }
    if ((varProvider.isOAEnabled && showDialogue && (!varProvider.isProfessionSelected || !varProvider.isSubFieldSelected))) {
      if (varProvider.isProfessionSelected) {
        this.updateAlreadyShownModal("SelectProfession")
        this.updateCheckedValueForAddedItem("SelectProfession")
      }
      if (varProvider.isSubFieldSelected) {
        this.updateAlreadyShownModal("SelectSubject")
        this.updateCheckedValueForAddedItem("SelectSubject")
      }
      if (!varProvider.isProfessionSelected) {
        varProvider.guidestates[2].isShown = false;
        varProvider.userSteps[2].completed = false
        this.updateCheckedValueForAddedItem("SelectProfession")
      }
      if (!varProvider.isSubFieldSelected) {
        varProvider.guidestates[2].isShown = false;
        varProvider.userSteps[3].completed = false
        this.updateCheckedValueForAddedItem("SelectSubject")
      }

    }
    else {
      this.updateAlreadyShownModal("SelectProfession")
      this.updateAlreadyShownModal("SelectSubject")
      this.updateCheckedValueForAddedItem("SelectSubject")
      this.updateCheckedValueForAddedItem("SelectProfession")
    }
  }

  //send the verification mail and display appropriate screen
  startVerificationMailProcess = () => {
    if (loadingVPN) {
      this.setLoadingVPN(false)
    }
    else {
      onboardingprovider.modifiedGuideState({ id: "VerifyEmail", isShown: false, popModal: false, screenName: screenNames.Home })
    }
    this.sendVerificationMail();
  }

  sendVerificationMail = () => {
    insProvider.sendVerificationMail().then((data) => {
      let props = {
        IsBottomOffset: true,
        type1: toastProvider.TOAST_SUCCESS,
        title1: translate("VERIFICATION_MAIL_SENT")
      }
      toastProvider.show(props);
    }).catch((err) => {
      let props = {
        IsBottomOffset: true,
        type1: toastProvider.TOAST_ERROR,
        title1: translate("REQUEST_FAILED")
      }
      toastProvider.show(props);
    });
  }


  async checkUserCategory() {
    AsyncStorage.getItem("promptUserCategorySelection").then((promptUCSelection) => {
      if (promptUCSelection == "true") {
        varProvider.userSteps[1].completed = false;
        this.updateCheckedValueForAddedItem("UserCategorySelection")
      } else {
        this.updateAlreadyShownModal("UserCategorySelection")
        this.updateCheckedValueForAddedItem("UserCategorySelection")

      }
    });
  }

  redirectBrowser = (redirectUrl) => {
    varProvider.autoRedirectURL = "";
    varProvider.deepLinkUrl = "";
    varProvider.isPrefixAvailable = false
    const { navigate } = this.props.navigation;
    navigate("BrowserView", { url: redirectUrl, "isHome": true, callbackAddLink: this.callbackAddLink, "refScreen": screenNames.Home });
  }

  getRedirectUrl = async (fullUrl) => {
    let redirectUrl = "";
    redirectUrl = (commonFunProvider.extractValue(decodeURIComponent(fullUrl)).extractedUrl);
    const iId = commonFunProvider.extractValue(fullUrl).instituteId;
    const byPassInstiuteValue = commonFunProvider.extractValue(fullUrl).includesBs;
    this.isPrefixContentAvaible = byPassInstiuteValue;
    const byPassValue = commonFunProvider.extractValue(fullUrl).includesBp;
    this.isPrefixByPass = byPassValue;
    if (iId == varProvider.currentInstituteId || this.isPrefixContentAvaible || iId == null) {
      if (redirectUrl?.includes(env.DEEPLINK_URL)) {
        varProvider.deepLinkUrl = redirectUrl;
        varProvider.autoRedirectURL = "";
        isModalActive = true;
        this.handleInitAppLink()
      } else {
        if (!this.isPrefixByPass) {
          if (!this.shouldCheckVPN || varProvider.isVPNOptional || (varProvider.userSteps[4].isChecked == true && varProvider.isVPNConfigured)) {
            if (varProvider.vpnDefaultStatus === "OFF") {
              setTimeout(() => {
                this.redirectBrowser(redirectUrl)
              }, 1000);
            } else {
              varProvider.autoRedirectURL = redirectUrl;
              varProvider.isPrefixAvailable = true;
              closeFlag = "externalRedirect";
            }
          } else {
            varProvider.autoRedirectURL = redirectUrl
            varProvider.isPrefixAvailable = true;
            closeFlag = "externalRedirect";
            varProvider.userSteps[2].isChecked = true;
            varProvider.userSteps[3].isChecked = true;
            this.updateAlreadyShownModal('SelectSubject');
            this.updateAlreadyShownModal('SelectProfession');
            if (varProvider.userSteps[4].isChecked) {
              varProvider.VPNShownFirstTime = false;
              varProvider.guidestates[2].isShown = false;
              varProvider.userSteps[4].completed = false;
            }
            this.updateCheckedValueForAddedItem()
          }
        } else {
          varProvider.autoRedirectURL = "";
          varProvider.deepLinkUrl = "";
          varProvider.isPrefixAvailable = false
          this.isPrefixByPass = false;
          if (!varProvider.userSteps[0].completed || !varProvider.userSteps[1].completed) {
            varProvider.userSteps[4].completed = true;
            forceVPNExternalUrl = true;
          }
          const { navigate } = this.props.navigation;
          navigate("BrowserView", { url: redirectUrl, "isHome": true, callbackAddLink: this.callbackAddLink, "refScreen": screenNames.Home });
        }
      }
    } else if (env.APP === "MyLOFT") {
      this.showLogoutDailogue(iId, fullUrl)
    }

    if (!this.autoRedirectEveryTime && varProvider.isFromLoginScreen) {
      AsyncStorage.setItem("isLandingPageAlreadySeen", JSON.stringify(true)).then(() => { })
    }
  }

  showLogoutDailogue = (id, redirectUrl) => {
    varProvider.autoRedirectURL = redirectUrl;
    this.prefixInsitituteID = id;
    isModalActive = true
    this.setState({ sessionTerminatefromPrefix: true, sessionTerminateModal: true })
  }

  deepLinkUrlHandle = () => {
    // get the current user id
    AsyncStorage.getItem("userId").then(async (currentuId) => {
      var splitUrlType = varProvider.deepLinkUrl.split("user/").pop();          // get the url string after "user/"
      splitUrlType = splitUrlType.split("/", 1).pop();            // get the type of url string from "splitUrlType"
      if (splitUrlType === "reset-password" || splitUrlType === "create-password" || splitUrlType === "verify") {
        let urlToken = varProvider.deepLinkUrl.split("/", -1).pop();            // get the token of url string from url
        var { uId } = conProvider.parseJwt(urlToken);

        if (splitUrlType === "reset-password" || splitUrlType === "create-password") {
          // check active logged in user is equal to current deeplink user
          if (uId === currentuId) {
            this.props.navigation.navigate('SimpleBrowserView', { "url": varProvider.deepLinkUrl, "refScreen": varProvider.currentScreen, "callbackResumeHomeCheck": this.callbackResumeHomeCheck });
            varProvider.deepLinkUrl = ""
          }
          else {
            //Give user choice to terminate current session via custom alert
            if (env.APP === "MyLOFT") {
              varProvider.deepLinkUrl = varProvider.deepLinkUrl
              this.openSessionTerminatedModal();
            }
          }
        }
        else if (splitUrlType === "verify") {
          if (this.state.verificationModal) {
            this.closeVerificationModal()
          }
          if (uId === currentuId) {
            this.props.navigation.navigate('SimpleBrowserView', { "url": varProvider.deepLinkUrl, "refScreen": varProvider.currentScreen, "callbackCheckVerifyEmail": this.callbackCheckVerifyEmail, "callbackResumeHomeCheck": this.callbackResumeHomeCheck });
            varProvider.deepLinkUrl = ""
          }
          else {
            //Give user choice to terminate current session via custom alert
            if (env.APP === "MyLOFT") {
              varProvider.deepLinkUrl = varProvider.deepLinkUrl
              this.openSessionTerminatedModal()
            }
          }
        }
      } else if (varProvider.deepLinkUrl.indexOf("idp") != -1) {
        this.checkingVerfificationSessionIDP();
      } else if (varProvider.deepLinkUrl.indexOf("?url=") != -1) { //prefix redirect url case
        this.getRedirectUrl(varProvider.deepLinkUrl)
      } else if (varProvider.deepLinkUrl.includes("browse/article-notifier")) {
        if (varProvider.currentScreen === screenNames.ArticleNotifier && varProvider.deepLinkObserver) {
          varProvider.deepLinkObserver.next({ "url": varProvider.deepLinkUrl, "refScreen": varProvider.currentScreen });
        } else {
          this.props.navigation.navigate('ArticleNotifier', { "url": varProvider.deepLinkUrl, "refScreen": varProvider.currentScreen, });
          varProvider.deepLinkUrl = ""
        }
      }
      else if (varProvider.deepLinkUrl.includes("browse/profile")) {
        if (varProvider.deepLinkUrl.includes("profile/settings")) {
          // Tags deeplink
          if (varProvider.deepLinkUrl.indexOf("browse/profile/settings/tags") != -1) {
            this.openTags();
            varProvider.deepLinkUrl = "";
          }
          // Follow us deeplink
          else if (varProvider.deepLinkUrl.indexOf("browse/profile/settings/follow-us") != -1) {
            this.openFollowUs();
            varProvider.deepLinkUrl = "";
          }
          // Help and Feedback Screen deeplink
          else if (varProvider.deepLinkUrl.includes("profile/settings/help-center")) {
            if (varProvider.deepLinkUrl.indexOf("browse/profile/settings/help-center/help-feedback") != -1) {
              this.openHelp();
              varProvider.deepLinkUrl = "";
            }
            // Tutorial guide deeplink
            else if (varProvider.deepLinkUrl.indexOf("browse/profile/settings/help-center/tutorial-guide") != -1) {
              this.openTutorialGuide();
              varProvider.deepLinkUrl = "";
            }
            // Settings help center deeplink
            else if (varProvider.deepLinkUrl.indexOf("browse/profile/settings/help-center") != -1) {
              this.openHelpCenter();
              varProvider.deepLinkUrl = "";
            }
          }
          // Settings tab deeplink
          else if (varProvider.deepLinkUrl.indexOf("browse/profile/settings") != -1) {
            this.openSettingsTab();
            varProvider.deepLinkUrl = "";
          }
        }
        // Service request forms deeplink
        else if (varProvider.deepLinkUrl.indexOf("browse/profile/service-request") != -1) {
          this.openServiceRequest();
          varProvider.deepLinkUrl = "";
        }
      }
      else if (varProvider.deepLinkUrl.includes("browse/notification")) {
        // Shared notification deeplink
        if (varProvider.deepLinkUrl.indexOf("browse/notification/shared") != -1) {
          this.openNotification();
          varProvider.deepLinkUrl = "";
        }
        // Announcement deeplink
        else if (varProvider.deepLinkUrl.indexOf("browse/notification/announcement") != -1) {
          this.openAnnouncement();
          varProvider.deepLinkUrl = "";
        }
      } else if (varProvider.deepLinkUrl.indexOf("dynamic-content") != -1) {
        this.openDynamicViewScreen();
        varProvider.deepLinkUrl = '';
      } else if (varProvider.deepLinkUrl.includes("legal/")) {
        // Term and conditions deeplink
        if (varProvider.deepLinkUrl.indexOf("legal/terms-condition") != -1) {
          this.openTermsOfService();
          varProvider.deepLinkUrl = "";
        }
        // Privacy Policy deeplink
        else if (varProvider.deepLinkUrl.indexOf("legal/privacy-policy") != -1) {
          this.openPrivacyPolicy();
          varProvider.deepLinkUrl = "";
        }
        // Usage policy deeplink
        else if (varProvider.deepLinkUrl.indexOf("legal/usage-policy") != -1) {
          this.openUsagePolicy();
          varProvider.deepLinkUrl = "";
        }
      }
      // Articleview deeplink
      else if (varProvider.deepLinkUrl.indexOf("browse/article") != -1) {
        let articleId = varProvider.deepLinkUrl.split("browse/article/").pop();
        let artJson = { "articleId": articleId }
        this._handleSpotlight(artJson);
        varProvider.deepLinkUrl = "";
      }
      // eResources and filter deeplink
      else if (varProvider.deepLinkUrl.indexOf("browse/e-resource") != -1) {
        let tempStr = varProvider.deepLinkUrl.split("browse/e-resource/").pop();
        if (varProvider.deepLinkUrl.includes("journal-details")) {
          var deeplinkParams = tempStr.split("/");
          this.openJournalArticleList(deeplinkParams)
        } else {
          let parsedEResourceURL = queryString.parseUrl(varProvider.deepLinkUrl)
          var Filtervalue = parsedEResourceURL.query.filters
          let typeFilterArr = tempStr.split("/");
          var contentType = typeFilterArr;
          var cType = contentType[0];
          var menuId = contentType[1];
          var singleItemId = contentType[2] ? contentType[2] : "";
          if (contentType?.length >= 3) {
            cType = contentType[1];
            menuId = contentType[2];
            singleItemId = contentType[3] ? contentType[3] : "";
          }
          this.openEResources("", cType, menuId, Filtervalue, singleItemId);
        }
        varProvider.deepLinkUrl = "";
      }
      else if (varProvider.deepLinkUrl.indexOf("browse/favourite") != -1) {
        if (varProvider.deepLinkUrl.includes("saved-articles")) {
          let collectionId = "favoriteArticles";
          this.openColTab(collectionId, "");
        } else {
          this.openEResources("Favorites", "FAV_CONTENT", "fav_item", "");
        }
        varProvider.deepLinkUrl = "";
      }
      // Collection article list and filter deeplink
      else if (varProvider.deepLinkUrl.indexOf("browse/collection") != -1) {
        let tempStr = varProvider.deepLinkUrl.split("browse/collection/").pop();
        let colArr = tempStr.split("?text=");
        var collectionId = colArr[0].split("/articles")[0];
        var searchText = "";
        if (colArr.length == 2) {
          searchText = colArr[1];
        }
        this.openColTab(collectionId, searchText);
        varProvider.deepLinkUrl = "";
      }
      else if (varProvider.deepLinkUrl.indexOf("browse/my-orders") != -1) {
        this.openRecentOrders()
        varProvider.deepLinkUrl = "";
      }
      else if (varProvider.deepLinkUrl.indexOf("browse/open-access") != -1) {
        this.openAccessArticle()
        varProvider.deepLinkUrl = "";
      }
      else if (varProvider.deepLinkUrl.indexOf("browse/search") != -1) {
        const parsedData = queryString.parseUrl(varProvider.deepLinkUrl);
        const searchTxt = parsedData.query['search'];
        const tabNum = parsedData.query['tab'];
        uniTabIndex = tabNum;
        if (varProvider.activeScreen != "Eresources" && varProvider.currentScreen != screenNames.Collections && varProvider.currentScreen != screenNames.Home) {
          const { navigate } = this.props.navigation;
          setTimeout(() => {
            navigate('Home', { screen: "Home" });
            this.openBrowserSearch(searchTxt, "MyLOFT")
          }, 500);
        } else if (varProvider.activeScreen == "Eresources" || varProvider.currentScreen == screenNames.Collections) {
          if (varProvider.deepLinkObserver) {
            let resJson = {};
            let paramJson = {}
            paramJson["screen"] = varProvider.currentScreen == screenNames.Collections ? screenNames.Collections : screenNames.Content;
            paramJson["searchTxt"] = searchTxt;
            paramJson["uniTabIndex"] = uniTabIndex;
            resJson["params"] = paramJson;
            varProvider.deepLinkObserver.next(resJson);
          }
        } else if (varProvider.currentScreen == screenNames.Home) {
          this.openBrowserSearch(searchTxt, "MyLOFT")
        }
        varProvider.deepLinkUrl = "";
      }
      else {
        varProvider.deepLinkUrl = ""
        this.setState({ showEmptyScreen: true });
      }
    })

  }

  renderHTMLContent = content => {

    const { HTMLString, HTMLUrl, height } = content?.props || {};
    const componentIdentifier = content?.componentIdentifier;
    const headerTitle = content?.props?.headerTitle.en;

    const isLibrary =
      content?.dataSource?.internalApiId == 'getLibraryRecommends';
    const data =
      cardGridData[componentIdentifier]?.length === 0 && isLibrary && this.state.isLiboading ? undefined : cardGridData[componentIdentifier];

    return (
      <View style={{ flex: 1 }}>
        <HTMLContentComponent
          htmlString={HTMLString}
          htmlUrl={HTMLUrl}
          componentIdentifier={componentIdentifier}
          height={height}
          headerTitle={headerTitle}
          content={content}
          data={data}
        />
      </View>
    );
  };

  renderCardGrid = (content) => {
    const isLibrary = content?.dataSource?.internalApiId == "getLibraryRecommends"
    const data = cardGridData[content["componentIdentifier"]]?.length == 0 && isLibrary && this.state.isLiboading ? undefined : cardGridData[content["componentIdentifier"]]
    const isCardGrid = content.props.layout === 'CARD';
    const componetId = content?.componentIdentifier;
    if (data == undefined || data == "error" || data?.length > 0) {
      const titleAvailable = isCardGrid && cardGridTitleAndSubtitle[componetId]?.titleAvailable;
      const subTitleAvailable = isCardGrid && cardGridTitleAndSubtitle[componetId]?.subTitleAvailable;
      const cardGridProps = {
        props: content.props,
        componentType: content.type,
        data: data,
        identifier: content.componentIdentifier,
        changeScrollEvent: this.changeScrollEvent,
        isConnected: this.state.isConnected,
        isVPNConfigAccepted: this.state.isVPNConfigAccepted,
        isVPNOptional: this.state.isVPNOptional,
        apiType: content.dataSource.type,
        internalApiId: content.dataSource.internalApiId,
        onTap: isLibrary ? this.onTap : this.onSDUIComponentTap,
        openDeeplink: this.openDeeplink,
        openDesc: this.openDescription,
        ...(titleAvailable && { titleAvailable }),
        ...(subTitleAvailable && { subTitleAvailable }),
      };
      return <CardGrid {...cardGridProps} />;
    }
    else {
      return null
    }
  }

  renderFlexiCardGrid = (content) => {
    const isLibrary = content?.dataSource?.internalApiId == "getLibraryRecommends"
    const data = cardGridData[content["componentIdentifier"]]?.length == 0 && isLibrary && this.state.isLiboading ? undefined : cardGridData[content["componentIdentifier"]]
    const componetId = content?.componentIdentifier;
    if (data == undefined || data == "error" || data?.length > 0) {
      const titleAvailable = cardGridTitleAndSubtitle[componetId]?.titleAvailable;
      const subTitleAvailable = cardGridTitleAndSubtitle[componetId]?.subTitleAvailable;
      const cardGridProps = {
        props: content.props,
        componentType: content.type,
        data: data,
        identifier: content.componentIdentifier,
        changeScrollEvent: this.changeScrollEvent,
        isConnected: this.state.isConnected,
        isVPNConfigAccepted: this.state.isVPNConfigAccepted,
        isVPNOptional: this.state.isVPNOptional,
        apiType: content.dataSource.type,
        internalApiId: content.dataSource.internalApiId,
        onTap: isLibrary ? this.onTap : this.onSDUIComponentTap,
        openDeeplink: this.openDeeplink,
        openDesc: this.openDescription,
        ...(titleAvailable && { titleAvailable }),
        ...(subTitleAvailable && { subTitleAvailable }),
      };
      return <FlexiCardGrid {...cardGridProps} />;
    }
    else {
      return null
    }
  }

  renderIconGrid = (content) => {
    const isLibrary = content?.dataSource?.internalApiId == "getLibraryRecommends"
    const data = cardGridData[content["componentIdentifier"]]?.length == 0 && isLibrary && this.state.isLiboading ? undefined : cardGridData[content["componentIdentifier"]]
    if (data == undefined || data == "error" || data?.length > 0) {
      return (
        <IconGrid
          props={content.props}
          componentType={content["type"]}
          data={data}
          apiType={content.dataSource.type}
          internalApiId={content.dataSource.internalApiId}
          changeScrollEvent={this.changeScrollEvent}
          identifier={content["componentIdentifier"]}
          faviconImageError={this.faviconImageError}
          isConnected={this.state.isConnected}
          isVPNConfigAccepted={this.state.isVPNConfigAccepted}
          isVPNOptional={this.state.isVPNOptional}
          onTap={isLibrary ? this.onTap : this.onSDUIComponentTap}
          openDeeplink={this.openDeeplink}
        />
      )
    }
    else {
      return null
    }
  }

  renderOpenAccessArticle = (content) => {
    const data = cardGridData[content["componentIdentifier"]]
    if ((data == undefined || data == "error" || data != "USERPROFILE101") && (varProvider.isOAEnabled || varProvider.isAICurateEnabled)) {
      this.openAccessAvailable = data !== "error" || (typeof data !== 'string' && data?.length > 0) ? true : false; //check if open access content available then we can show guide
      if (!isModalActive && varProvider.onBoardingHomeGuideVar?.length > 0 && data?.length > 0) {
        var scrollYaxis = this.state.scrollYaxis;
        const additionalVisibleArea = screenHeight - libViewHeignt - moderateScale(200); //200 means bottotabs + recently saved + mybookmark height
        var currentVisibleArea = scrollYaxis + additionalVisibleArea;
        var scrollY = this.state.componentYaxis[content["componentIdentifier"]] - libViewHeignt + moderateScale(20);
        if (scrollY < currentVisibleArea) {
          clearTimeout(this.openAccessArticleTimer)
          if (scrollY > scrollYaxis) {
            this.openAccessArticleVisible = true
            this.openAccessArticleTimer = setTimeout(() => {
              this.showBookmarkGuide()
            }, 1200)
          } else {
            clearTimeout(this.openAccessArticleTimer)
            this.openAccessArticleVisible = false
          }
        } else {
          clearTimeout(this.openAccessArticleTimer)
          this.openAccessArticleVisible = false
        }
      }
      return (
        <OpenAccessListWidget
          props={content.props}
          componentType={content["type"]}
          data={data}
          identifier={content["componentIdentifier"]}
          isConnected={this.state.isConnected}
          openDeeplink={this.openDeeplink}
          callbackAddLinks={this.callbackAddLink}
          callbackOpenUCDialog={this.callbackOpenUCDialog}
          showOpenAccessContentGuide={this.state.showOpenAccessContentGuide}
          callBacktoDissmiss={this.callBacktoDissmiss}
          scrollY={this.state.componentYaxis[content["componentIdentifier"]]}
          scrollYaxis={this.state.scrollYaxis}
          callbackHomeOpenDetail={this.isOpenedAcceesssDetail}
          focusHeaderSearch={this.focusHeaderSearch}
        />
      )
    } else {
      return null
    }
  }

  isOpenedAcceesssDetail = (isOpened) => {
    isModalActive = isOpened;
  }

  focusHeaderSearch = () => {
    this.onFocus();
    varProvider.isFromUniversalWidget = true
  }
  callbackOpenUCDialog = () => {
    isModalActive = true;
    this.setState({ UCSelectionModal: true })
  }
  renderOrderHistory = (content) => {
    const data = cardGridData[content["componentIdentifier"]]
    if ((data == undefined || data == "error" || data?.length > 0) && varProvider.PPAConfig != undefined) {
      return (
        <OrderList
          props={content.props}
          componentType={content["type"]}
          data={data}
          identifier={content["componentIdentifier"]}
          isConnected={this.state.isConnected}
          isVPNConfigAccepted={this.state.isVPNConfigAccepted}
          isVPNOptional={this.state.isVPNOptional}
          onTap={this.onRecentOrderTap}
          openDeeplink={this.openDeeplink}
        />
      )
    }
    else {
      return null
    }
  }

  renderImgGrid = (content) => {
    const isLibrary = content?.dataSource?.internalApiId == "getLibraryRecommends"
    const data = cardGridData[content["componentIdentifier"]]?.length == 0 && isLibrary && this.state.isLiboading ? undefined : cardGridData[content["componentIdentifier"]]
    const isImageCardGrid = content.props.layout === 'IMAGE_WITH_TITLE';
    const componetId = content?.componentIdentifier;
    if (data == undefined || data == "error" || data?.length > 0) {
      const titleAvailable = isImageCardGrid && cardGridTitleAndSubtitle[componetId]?.titleAvailable;
      const subTitleAvailable = isImageCardGrid && cardGridTitleAndSubtitle[componetId]?.subTitleAvailable;

      const imgGridProps = {
        props: content.props,
        componentType: content.type,
        data: data,
        changeScrollEvent: this.changeScrollEvent,
        identifier: content.componentIdentifier,
        isConnected: this.state.isConnected,
        isVPNConfigAccepted: this.state.isVPNConfigAccepted,
        isVPNOptional: this.state.isVPNOptional,
        apiType: content.dataSource.type,
        internalApiId: content.dataSource.internalApiId,
        onTap: isLibrary ? this.onTap : this.onSDUIComponentTap,
        openDeeplink: this.openDeeplink,
        openDesc: this.openDescription,
        ...(titleAvailable && { titleAvailable }),
        ...(subTitleAvailable && { subTitleAvailable }),
      };

      return (
        <ImageGrid {...imgGridProps} />
      )
    }
    else {
      return null
    }
  }

  loadLibRecDataInSDUI = (libBookmark) => {
    var templibBookmark = JSON.parse(JSON.stringify(libBookmark))
    for (var j = 0; j < SDUIhomeLayout?.length; j++) {
      var apiId = SDUIhomeLayout[j].props?.dataSource?.internalApiId;
      if (apiId == "getLibraryRecommends") {
        const content = SDUIhomeLayout[j].props
        const componetId = content?.componentIdentifier;
        sduiDataProvider.buildDataSource(SDUIhomeLayout[j].props, templibBookmark).then((res) => {
          this.loadIntoSDUIComponent(content, componetId, res);
        })
      }
    }
  }

  loadIntoSDUIComponent = async (content, componetId, res) => {
    try {
      var cloneRes = JSON.parse(JSON.stringify(res))
      if (!cardGridData[componetId]) {
        for (var i = 0; i < cloneRes.length; i++) {
          cloneRes[i]["imageLoading"] = true;
        }
      }
      for (var j = 0; j < cloneRes.length; j++) {
        if (cloneRes[j]["imgURL"]) {
          if (content.props.isLottieAvailable) {
            cloneRes[j]["imgType"] = await sduiDataProvider.gets3ContentType(cloneRes[j]["imgURL"]);
            cloneRes[j]["imageLoading"] = false
          }
        }
      }
      cardGridData[componetId] = cloneRes;
      const reportingPayload = content.dataSource?.reportingPayload
      if (reportingPayload) {
        cardGridReportingData[componetId] = this.getServerDrivenReportingData(cloneRes, reportingPayload);
      }
      let titleAvailable = false, subTitleAvailable = false;
      cloneRes?.forEach(element => {
        if (element.title) titleAvailable = true;
        if (element.subTitle) subTitleAvailable = true;
      });

      cardGridTitleAndSubtitle[componetId] = { titleAvailable: titleAvailable, subTitleAvailable: subTitleAvailable };
      this.setState({ refresh: !this.state.refresh });
    } catch (error) {
    }
  }

  getServerDrivenReportingData(data, reportingPayload) {
    try {
      const reportingKeys = Object.keys(reportingPayload);
      // console.log('reportingKeys', reportingKeys);

      let finalReportData = [];
      for (let index = 0; index < data.length; index++) {
        let tempData = {};
        for (let key of reportingKeys) {
          if (data[index][reportingPayload[key]["key"]]) {
            tempData[key] = data[index][reportingPayload[key]["key"]];
          } else {
            tempData[key] = reportingPayload[key]?.["value"];
          }
        }
        finalReportData[index] = tempData;
      }
      return finalReportData;
    } catch (err) {

    }
  }


  loadHomeJson = async (config) => {
    try {
      for (const item of config) {
        if ((componentMapping[item.type] || item.type == "bottom-sheet") &&
          ["card-grid", "flexi-card-grid", "image-card-grid", "icon-grid", "banner-list", "bottom-sheet", "recently-ordered-article", "open-access-article-list"].includes(item.type) &&
          item.props['dataSource']["internalApiId"] !== "getLibraryRecommends") {
          sduiDataProvider.buildDataSource(item.props).then((res) => {
            this.loadIntoSDUIComponent(item.props, item.props["componentIdentifier"], res);
          }).catch((error) => {
            setTimeout(() => {
              if (varProvider.isOAEnabled && item.type === "open-access-article-list" && varProvider.currentUserStatus == "APPROVED") {
                chatBotProvider.triggerAIChatBot({ errorCode: TriggerKeys.GenericError, screenNames: screenNames.Home })
              } else if (item.type !== "open-access-article-list" && varProvider.currentUserStatus == "APPROVED") {
                chatBotProvider.triggerAIChatBot({ errorCode: TriggerKeys.GenericError, screenNames: screenNames.Home })
              }
            }, 1000);
            cardGridData[item.props["componentIdentifier"]] = "error";
          })
        }
      }
    } catch (err) {
      // console.error("Error in loadHomeJson:", err); // Log top-level errors
    }
  };

  renderer = (config, isIndependent) => {
    try {
      return (
        config.map((item) => {
          if (!isIndependent && typeof componentMapping[item.type] !== "undefined") {
            return (

              <View
                onLayout={e => {
                  this.setState({
                    componentYaxis: {
                      ...this.state.componentYaxis,
                      [item.props["componentIdentifier"]]: e?.nativeEvent?.layout?.y
                    }
                  });
                }}
              >
                {componentMapping[item.type](item.props)}

              </View>
            )
          } else if (isIndependent && item.type == "bottom-sheet") {
            return this.renderBottomSheet(item.props)
          } else {
            return null;
          }
        })
      )
    } catch (err) {
      return null
    }
  }
}