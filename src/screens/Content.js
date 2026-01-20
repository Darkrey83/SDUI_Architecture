import React from 'react';
import { FlatList, Platform, Text, View, TouchableOpacity, Dimensions, ActivityIndicator, Keyboard, BackHandler, StatusBar } from 'react-native';
import styles from '../styles/Content';
import drawerStyles from '../styles/DrawerMenu';
import CustomIcons from '../components/CustomIcon';
import EmptyScreen from '../components/EmptyScreen';
import EStyleSheet from 'react-native-extended-stylesheet';
import DrawerLayout from 'react-native-drawer-layout';
import { translate } from '../locales/i18n';
import config from '../config/config';
import staticConfig from '../config/staticConfig';
import * as conProvider from '../utils/ConProvider';
import * as colProvider from '../utils/ColProvider';
import * as varProvider from '../utils/VarProvider';
import * as homeProvider from '../utils/HomeProvider';
import * as notProvider from '../utils/NotProvider';
import * as  suggestRecentSearchProvider from '../utils/SuggestRecentSearchProvider';
import * as connection from '../utils/Connection';
import * as apiProvider from '../utils/ApiProvider';
import * as analyticsProvider from '../utils/AnalyticsProvider';
import * as setProvider from '../utils/SetProvider';
import screenNames from '../config/screenNames';
import RNFetchBlob from 'rn-fetch-blob';
import NativeReachabilityModule from '../components/NativeReachabilityModule';
import VPNModule from '../components/VPNModule';
import ArticleLoader from '../components/ArticleLoader';
import Modal from 'react-native-modal';
import AsyncStorage from '@react-native-async-storage/async-storage';
import imageJson from '../config/imageJson';
import guideImageJson from '../config/guideImageJson';
import GuideView from '../components/GuideView';
import { CommonFontStyles } from '../fonts';
import * as colorUtils from '../utils/colorUtils';
import LinearGradient from 'react-native-linear-gradient';
import ContentList from '../components/ContentList/index';
import ContentDesc from '../components/ContentDesc';
import LoadingView from '../utils/Loader';
import MultiUrl from '../components/MultiUrl';
import HeaderComponent from '../components/HeaderComponent/HeaderComponent';
import UserStatus from '../components/UserStatus';
import * as toastProvider from '../utils/ToastProvider';
import SuggestRecentSearchComponent from '../components/SuggestRecentSearchComponent';
import { _UniversalSearch } from '../config/router';
import { messageService } from '../utils/MsgService';
import { moderateScale } from '../utils/Scaling';
import env from 'react-native-config'
import moment from 'moment';
import EResourceFilters from '../components/EResourceFilters';
import OnBoardingGuide, { mixColors } from '../components/OnBoardingGuide';
import Tooltip from 'react-native-walkthrough-tooltip';
import * as onboardingprovider from '../utils/OnBoardingProvider.js'
import posthogEvents from '../config/posthogEvents';
import Orientation from 'react-native-orientation-locker';
import { isTablet } from 'react-native-device-info';
import * as MyOrderUtils from '../utils/MyOrderUtils'
import { decodeHex } from '../config/serviceCrypto';
import queryString from 'query-string';
import * as chatBotProvider from '../utils/ChatBotProvider';
import AIChatBotComponent from '../components/AIChatBotComponent';
import { TriggerKeys } from '../utils/defaultTriggers';

var contentList, currentType, noMoreData, isInfiniteOn, currentTitle = "", parentTitle = "", favIndex = 0, fromDidMount, modalObserver, conVPNObserver, deepLinkObserver, linksFilesRefreshListObserver, badgeCountObserver, menuItemId, selectedSortValue = 2, subjectNames = [], publisherNames = [], typeArrName = [], selectedTypeArrName = [], facetsList = [], newFacetLst = [], isFromDeepLink = false, isFilterDeeplink = false;
var typeList = [], filterList = [], facetDataLoadedCount = 0, filterApply = false;
var pagingCount = config.contentPagingCount;
var cloneIt, alreadyLoaded;
var currentRandomId, currentRandomTypeId, isRootCall, isListFromGraph, paginationFlagForSearchEvent = true;
var shouldShowJournalDetail, searchText = "", multiUrlsList = [], graphError;
var msg, statusTitle, imagePath, clickTime, isSearchActive = false, numberOfRetry = 2;
var isKeywordSearchAvailable;
var checkArrayForModal, localScreenState;
var preventGuide = true, modalMappingContent;
var imageindex = 0
var favChildMenuItems = [{
  id: "fav_item",
  title: translate("ERESOURCES_TITLE"),
  type: staticConfig.favorite,
  iconName: null,
  active: false,
  isExpanded: false,
  containsContent: true,
  childMenuItems: null
}, {
  id: "fav_item_02",
  title: translate("LINKS_AND_FILES"),
  type: staticConfig.favoriteLinksFiles,
  iconName: null,
  active: false,
  isExpanded: false,
  containsContent: true,
  childMenuItems: null
}];
var isBlockedBywebHook = false;
var webHookMessage = "";
let tempPubAPIFilter;
var pageCountApi = 1;
var width, showReprintDesk = false;
var uniTabIndex;

export default class Content extends React.Component {

  constructor(props) {
    super(props);

    this.state = {
      isCardView: varProvider.isCardViewContent,
      footerLoading: false,
      contentLoading: true,
      contentLength: 0,
      errorModal: false,
      pubFilters: [],
      refreshTypes: false,
      drawerLockMode: "locked-closed",
      showGuide: false,
      multiUrlsView: false,
      isConnected: connection.isConnectedFun(),
      isVPNConfigAccepted: true,
      isVPNOptional: true,
      drawerOpen: false,
      contentDescOpen: false,
      isMicVisible: true,
      isFocused: false,
      isTyping: false,
      makeSearchInputFocusable: false,
      openUniversalSearch: false,
      isFilterModalHidden: false,
      showNotifierGuide: false,
      showFilterGuide: false,
      showContentGuide: false,
      isMenuItemLoading: true,
      scroll: false
    };
    localScreenState = "active";
    preventGuide = true;
    graphError = "";
    contentList = [];
    isListFromGraph = false;
    currentType = null;
    currentTitle = "";
    menuItemId = "";
    typeList = [];
    alreadyLoaded = true;
    isInfiniteOn = false;
    uniTabIndex = null;
    varProvider.drawerLockMode = "locked-closed";
    modalMappingContent = {
      "showContent": this.showContent,
      "showArticleNotifier": this.showArticleNotifier,
      "showFilter": this.showFilter
    };
    this.isFromDeepLinkSingleId = false;
    this.singleItemId = "";
    this.errorCode = null;

    this.openMenu = this.openMenu.bind(this);
    this.callbackFun = this.callbackFun.bind(this);
    this.buttonCallback = this.buttonCallback.bind(this);
    this.rootButtonCallback = this.rootButtonCallback.bind(this);
    this.callbackFavorite = this.callbackFavorite.bind(this);
    this.removeItem = this.removeItem.bind(this);
    this.openContent = this.openContent.bind(this);
    this.openVpnInfo = this.openVpnInfo.bind(this);
    this.callbackVpnInfo = this.callbackVpnInfo.bind(this);
    this.favoriteContent = this.favoriteContent.bind(this);
    this.viewDetails = this.viewDetails.bind(this);
    this.insertIntoTypeList = this.insertIntoTypeList.bind(this)
    this.insertIntoContentList = this.insertIntoContentList.bind(this)
    width = Dimensions.get('window').width;
  }

  componentDidMount() {
    BackHandler.addEventListener('hardwareBackPress', this.handleBackPress);
    Orientation.addDeviceOrientationListener(this._onOrientationDidChange);
    fromDidMount = true;
    varProvider.currentScreen = screenNames.Content;
    showReprintDesk = MyOrderUtils.showReprintDeskUI(); //check where reprintdesk service is enabled or not
    this.rootButtonCallback();
    this.checkWebHookStatus() // check if user is blocked by insititute 

    AsyncStorage.getItem("shouldShowJournalDetail").then((value) => {
      shouldShowJournalDetail = value;
    })

    AsyncStorage.getItem("SortEResource").then((value) => {
      selectedSortValue = value ? value : 2;
    });

    setProvider.showGuide("iseResourcesGuideShown", screenNames.Content).then((res) => {
      if (res) {
        this.setState({ showGuide: true });
      }
      else {
        this.checkIfVPNCreated();
        preventGuide = false;
        onboardingprovider.modifiedGuideState({ isShown: true, screenName: "Eresources" })
      }
    })
    checkArrayForModal = varProvider.checkArrayForModal?.subscribe((data) => {
      if (data.isBackground) {
        this.forceGuideState(true)
      } else if (data.hideGuide) {
        if (data.fromScreen == "Eresources") {
          // do nothing
        }
        else {
          localScreenState = "background"
          this.forceGuideState(false)
        }
      } else {
        let pri = null
        for (let i = 0; i < varProvider.onBoardingHomeGuideVar.length; i++) {
          const guide = varProvider.onBoardingHomeGuideVar[i];
          if (pri == null || pri == guide.priority) {
            if ((guide.id == "showArticleNotifier" && varProvider.articleNotifierInstituteAccess) || (guide.id == "showFilter" && !this.state.drawerOpen && facetsList?.length > 0 && contentList?.length > 0) || guide.id == "showContent") {
              if (guide.screenName === varProvider.activeScreen && !preventGuide && !this.state.isFocused) {
                if (typeof modalMappingContent[guide.id] !== "undefined") {
                  if (varProvider.activeScreen == "Eresources" && !preventGuide) {
                    modalMappingContent[guide.id](true)
                    varProvider.currentGuideActiveId = guide;
                    preventGuide = true;
                  }
                }
                break;
              }

            } else {
              pri = guide.priority
            }
          } else {
            break
          }
        }
      }
    })
    deepLinkObserver = varProvider.deepLinkObserver.subscribe(async (resJson) => {
      try {
        if (resJson?.params?.screen == screenNames.Content) {
          isFromDeepLink = true;
          if (resJson.params.searchTxt) {
            this.drawer?.closeDrawer();
            uniTabIndex = resJson?.params?.uniTabIndex
            this.openBrowserSearch(resJson.params.searchTxt, "MyLOFT")
          } else {
            const { params } = this.props.route;
            let filterdJson = resJson.params?.filtervalue && decodeHex(resJson.params?.filtervalue)
            if (params) {
              params["contentType"] = resJson.params?.contentType;
              params["menuItemId"] = resJson.params?.menuItemId;
              params["cTitle"] = (resJson?.params?.cTitle === 'Favorites') ? resJson.params?.cTitle : this.findTitleFromDeeplink(resJson.params?.menuItemId);
              params["searchText"] = filterdJson?.searchKeyword;
              params["filtervalue"] = resJson.params?.filtervalue;
            }
            this.singleItemId = resJson.params?.singleItemId ? resJson.params?.singleItemId : "";
            var tempFilters = this.state.pubFilters;
            tempFilters?.map((item) => { item.active = false });
            this.drawer?.closeDrawer();
            if (filterdJson?.searchKeyword) {
              let originalSearchText = filterdJson?.searchKeyword;
              let trimmedSearchText = originalSearchText.trim();
              let filterJson = [
                {
                  "active": true,
                  "chipTitle": 'Search text: "' + originalSearchText + '"',
                  "value": trimmedSearchText,
                  "originalSearchText": originalSearchText
                }
              ];
              searchText = filterdJson?.searchKeyword;
              varProvider.isUniversalSearchActive = false;
              varProvider.isLocalSearchActive = true;
              this.setState({ pubFilters: filterJson, isFocused: false, makeSearchInputFocusable: false, openUniversalSearch: false, isTyping: true });
              // this.callbackFun(filterJson);
              analyticsProvider.logSearchEvent(filterdJson?.searchKeyword, "ContentList");
              clickTime = moment().format('hh:mm:ss a');
              paginationFlagForSearchEvent = true;
            }
            let isMenuItemAvailable = false;
            typeList.map(item => {
              if (item.id == resJson.params.menuItemId) {
                isMenuItemAvailable = true;
                setTimeout(() => {
                  this.menuItemPress(item, true, true);
                  this.sortEResourceFromDeepLink(resJson.params?.filtervalue)
                }, 500);
              }
              if (item.childMenuItems?.length > 0) {
                (item.childMenuItems).map((item) => {
                  if (item.id == resJson.params.menuItemId) {
                    isMenuItemAvailable = true;
                    setTimeout(() => {
                      this.menuItemPress(item, true, true);
                      this.sortEResourceFromDeepLink(resJson.params?.filtervalue)
                    }, 500);

                  }
                })
              }
            })
            if (!isMenuItemAvailable) {
              let activeItem;
              this.drawer?.closeDrawer();
              currentType = resJson.params?.contentType;
              currentTitle = this.findTitleFromDeeplink(resJson.params?.menuItemId);
              menuItemId = resJson.params?.menuItemId;
              activeItem = {
                id: resJson.params?.menuItemId,
                title: currentTitle
              };
              this.updateTempList(typeList, activeItem, true);

              //console.log("menuItemavailable:::::", currentType, currentTitle, menuItemId);
              if (resJson.params?.contentType) {
                let tempFilters = this.state.pubFilters;
                this.callbackFun(tempFilters);
              }
            }
          }
        }
      } catch (error) {
        // console.log("deeplink observer content error:::", error)
      }
    });
    varProvider.connectionObserver.subscribe(() => {
      let isConnected = connection.isConnectedFun();
      if (!isConnected) {
        this.showNoInternetError();
      }
      this.setState({
        isConnected: isConnected,
        refreshTypes: !this.state.refreshTypes
      });
    });

    modalObserver = varProvider.modalClosedObserver.subscribe((data) => {
      let typeArr = [screenNames.Content, staticConfig.customLink, staticConfig.instituteContent, staticConfig.database,
      staticConfig.journal, staticConfig.ebook, staticConfig.customInstituteContent, staticConfig.filtered, staticConfig.favorite, staticConfig.eResources];

      if (typeArr.includes(varProvider.currentScreen) && data.other) {
        if (this.state.permissionModal || this.state.showGuide || this.state.multiUrlsView) {
          this.setState({
            permissionModal: false,
            showGuide: false
          });
          this.closeHideMultiUrlModal();
        }
        if (varProvider.modalClosedObserver) {
          let resJson = {
            "home": true,
            "other": false,
            "screen": screenNames.Content,
          }
          varProvider.modalClosedObserver.next(resJson);
        }
      }
      isFromDeepLink = true;
    })

    conVPNObserver = varProvider.vpnObserver.subscribe(async (res) => {
      const shouldCheckVPN = await conProvider.useShouldCheckVPNFlag();
      if (!shouldCheckVPN || (shouldCheckVPN && varProvider.allowUserstoManageValue)) {
        this.setState({ isVPNConfigAccepted: true })
        if (!res) {
          varProvider.vpnDefaultStatus = "OFF";
          AsyncStorage.setItem("vpnDefaultStatus", "OFF");
        }
      } else {
        this.setState({ isVPNConfigAccepted: res })
      }
      if (res) {
        this.getFacetsForContent(false)
      } else {
        facetsList = [];
        newFacetLst = [];
      };
    })

    this._unsubscribe = this.props.navigation.addListener('focus', () => {
      this.isFocused();
    });
    //this observer is for Links files Favorite section updated list ,fav-unfav from this screen will reflect in Links files Favorite section screen
    linksFilesRefreshListObserver = varProvider.linksFilesRefreshListObserver.subscribe((resJson) => {
      let tempFilters = this.state.pubFilters;
      this.callbackFun(tempFilters);
    });

    badgeCountObserver = varProvider.badgeCountObserver.subscribe((resJson) => {
      if (varProvider.currentScreen == screenNames.Content) {
        this.getNotificationBadge();
      }
    });
    this.checkArticleNotifierAcessAndPrefrence();
    this.expiredAIChatBotTrigger();

  }

  expiredAIChatBotTrigger = () => {
    if (varProvider.currentUserStatus === "EXPIRED") {
      this.errorCode = TriggerKeys.ContentAccessDenied;
      chatBotProvider.triggerAIChatBot({ errorCode: this.errorCode, screenNames: "Eresources" })
    }
  }

  findTitleFromDeeplink = (menuItemId) => {
    let title = "";
    for (const item of typeList) {
      if (item.id == menuItemId) {
        title = item.title;
        break;
      }
      if (item.childMenuItems?.length > 0) {
        for (const childItem of item.childMenuItems) {
          if (childItem.id == menuItemId) {
            title = childItem.title;
            break;
          }
        }
        if (title) break;
      }
    }
    return title;
  }
  sortEResourceFromDeepLink = (filterValue) => {
    if (filterValue) {
      const filterdJson = decodeHex(filterValue)
      const {
        publishers = [],
        sort = "",
        subject = [],
        type = [],
        view = ""
      } = filterdJson;
      let typesort = sort == 'DATE' ? "1" : "2"
      this.setState({ isCardView: view == 'GRID' ? true : false })
      isFilterDeeplink = subject?.length > 0 || publishers?.length > 0 || type?.length > 0
      this.sortEResource(typesort, subject, publishers, type, true)
    }
  }
  showFilter = (val, timer) => {
    if (val) {
      this.setState({
        showFilterGuide: val
      })
    } else {
      this.setState({
        showFilterGuide: val
      })
    }
  }

  showContent = (val, timer) => {
    if (val) {
      this.setState({
        showContentGuide: val
      })
    } else {
      this.setState({
        showContentGuide: val
      })
    }
  }

  showArticleNotifier = (val, timer) => {
    if (val) {
      this.setState({
        showNotifierGuide: val
      })
    } else {
      this.setState({
        showNotifierGuide: val
      })
    }
  }

  forceGuideState = (shouldShowAgain) => {
    switch (true) {
      case this.state.showNotifierGuide:
        this.setState({ showNotifierGuide: false }, () => {
          if (shouldShowAgain) {
            this.setState({ showNotifierGuide: true });
          } else {
            if (varProvider.currentGuideActiveId?.screenName == "Eresources")
              varProvider.currentGuideActiveId = ""
            preventGuide = false
          }
        });
        break;
      case this.state.showFilterGuide:
        this.setState({ showFilterGuide: false }, () => {
          if (shouldShowAgain) {
            this.setState({ showFilterGuide: true });
          } else {
            if (varProvider.currentGuideActiveId?.screenName == "Eresources")
              varProvider.currentGuideActiveId = ""
            preventGuide = false
          }
        });
        break;
      case this.state.showContentGuide:
        this.setState({ showContentGuide: false }, () => {
          if (shouldShowAgain) {
            this.setState({ showContentGuide: true });
          } else {
            if (varProvider.currentGuideActiveId?.screenName == "Eresources")
              varProvider.currentGuideActiveId = ""
            preventGuide = false
          }
        });
        break;
      default:
        break;
    }
  }

  callBacktoDissmiss = (props) => {
    if (varProvider.appState == "active" && localScreenState == "active") {
      preventGuide = false;
      varProvider.currentGuideActiveId = "";
      if (props === "showContent") {
        this.setState({ showContentGuide: false })
      }
      if (props === "showFilter") {
        this.setState({ showFilterGuide: false })
      }
      if (props === "showArticleNotifier") {
        this.setState({ showNotifierGuide: false })
      }
      onboardingprovider.modifiedGuideState({ id: props, isShown: false, popModal: true, isOnBoardingGuide: true, screenName: "Eresources" })

      setProvider.onBoardingGuideShown(props)
      let postHogJson = {
        "id": props,
        "isSeen": true,
        "autoDismiss": false,
        "source": screenNames.Eresources
      };
      analyticsProvider.logPosthogAnalyticsJson(posthogEvents.OnBoardingGuide, postHogJson);
    } else {
      varProvider.appState = "active"
      localScreenState = "active"
    }
  }

  checkArticleNotifierAcessAndPrefrence = async () => {
    try {
      await homeProvider.checkArticleNotifierInstituteAccess();
    } catch (error) {
      numberOfRetry--;
      if (numberOfRetry >= 0) {
        this.checkArticleNotifierAcessAndPrefrence();
      } else {
        AsyncStorage.getItem('articleNotifierInstituteAccess').then((value) => {
          varProvider.articleNotifierInstituteAccess = JSON.parse(value)
        })
      }
    }
  };

  _onOrientationDidChange = () => {
    if (isTablet()) {
      localScreenState = "background"
      this.forceGuideState(true)
    }
  }

  handleBackPress = () => {
    if (this.state.drawerOpen) {
      this.drawer?.closeDrawer();
      return true;
    } else if (this.state.isFocused || varProvider.isLocalSearchActive || varProvider.isUniversalSearchActive) {
      varProvider.isUniversalSearchActive = false;
      varProvider.isLocalSearchActive = false;
      this.removeFilter();
      searchText = ""
      this.setState({ isFocused: false, makeSearchInputFocusable: false, isMicVisible: true, openUniversalSearch: false, contentDescOpen: false });
      return true;
    } else if (this.state.contentDescOpen || this.state.isFilterModalHidden) {
      this.setState({ contentDescOpen: false, isFilterModalHidden: false });
      return true;
    } else {
      return false;
    }
  }

  componentWillUnmount() {
    modalObserver.unsubscribe();
    conVPNObserver.unsubscribe();
    checkArrayForModal?.unsubscribe();
    this._unsubscribe();
    deepLinkObserver.unsubscribe();
    linksFilesRefreshListObserver.unsubscribe();
    badgeCountObserver.unsubscribe();
    BackHandler.removeEventListener('hardwareBackPress', this.handleBackPress);
    Orientation.removeDeviceOrientationListener(this._onOrientationDidChange);
  }

  isFocused() {
    this.errorCode = null;
    showReprintDesk = MyOrderUtils.showReprintDeskUI(); //check where reprintdesk service is enabled or not
    varProvider.contentClicked = false; //load vpn banner shake animation when user clicked library items and vpn is not connected
    this.setState({ isCardView: varProvider.isCardViewContent });
    varProvider.currentScreen = currentType ? currentType : screenNames.Content;
    this.checkWebHookStatus() // check if user is blocked by insititute 
    if (varProvider.isContentTabChanged) {
      if (!this.state.showGuide && !fromDidMount) {
        this.checkIfVPNCreated();
      }
    }
    fromDidMount = false;

    AsyncStorage.getItem("contentUpdate").then((value) => {
      let isTabChanged = varProvider.isContentTabChanged;
      if (value == "true") {
        this.drawer?.closeDrawer();
        AsyncStorage.setItem("contentUpdate", "false");
        if (!alreadyLoaded) {
          this.rootButtonCallback();
          currentType = null;
        }
      } else {
        const { params } = this.props.route;
        if (varProvider.isContentTabChanged || params?.params) {
          varProvider.isContentTabChanged = false;
          if (params?.params?.contentType) {
            this.setState({ contentLoading: true });
            this.bgGetContent();
          }
          //don't call when component will mount called
          if (!alreadyLoaded) {
            this.bgGetContent();
          }
        } else {
          if (isFromDeepLink) {
            this.bgGetContent();
            isFromDeepLink = false;
          }
        }
      }
      alreadyLoaded = false;

      if (isTabChanged) {
        this.logScreenViewEvent(true);
        if (currentType) {
          this.logScreenViewEvent(false);
        }
      }
    });
    this.getNotificationBadge();
    if (!connection.isConnected) {
      this.showNoInternetError();
    }
    if (varProvider.isContentTabChanged && !isFromDeepLink) {
      isFilterDeeplink = false;
      this.removeFilter();
    }
    localScreenState = "active";
    varProvider.activeScreen = "Eresources";
    onboardingprovider.modifiedGuideState({ isShown: true, screenName: "Eresources" });
    this.expiredAIChatBotTrigger();
  }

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

  logScreenViewEvent(isFirstTime) {
    if (varProvider.lastTabName != currentType) {
      var openScreen = isFirstTime ? screenNames.Content : currentType;
      varProvider.currentScreen = openScreen;
      let screenViewJson = {
        "name": openScreen,
        "previous": varProvider.lastTabName
      };
      analyticsProvider.logAnalyticsJson("ScreenView", screenViewJson);
      varProvider.lastTabName = openScreen;
    }
  }

  checkWebHookStatus() {
    if (varProvider.webHookJson.length != 0) {
      varProvider.webHookJson.map((value, index) => {
        if (value.status === "BLOCK" || value.status === "BLOCKED") {
          isBlockedBywebHook = true
          varProvider.isBlockedBywebHook = true
          webHookMessage = value.showCustomMessage
        } else {
          isBlockedBywebHook = false
          varProvider.isBlockedBywebHook = false
        }
      })
    }
  }


  async checkIfVPNCreated() {
    const shouldCheckVPN = await conProvider.useShouldCheckVPNFlag();
    // if vpn is mandatory then only check and configure vpn
    if (shouldCheckVPN) {
      if (Platform.OS == "ios") {
        var isVpnCreated = await NativeReachabilityModule.checkIfVPNCreated();
        if (isVpnCreated) {
          AsyncStorage.getItem("isVPNLogged").then((isLogged) => {
            if (isLogged != "true") {
              analyticsProvider.logVPNEvent(true);
              AsyncStorage.setItem("isVPNLogged", "true");
            }
          });
          conProvider.updateProxyDetailsForIos(false);
          this.setState({ isVPNConfigAccepted: true });
        } else {
          // vpn analytics log
          analyticsProvider.logVPNEvent(false);
          this.setState({ isVPNConfigAccepted: false });
        }
      } else {
        // var isVPNConfigured = await VPNModule.isVPNConfigured();
        // if (isVPNConfigured) {
          // AsyncStorage.getItem("isVPNLogged").then((isLogged) => {
          //   if (isLogged != "true") {
          //     analyticsProvider.logVPNEvent(true);
          //     AsyncStorage.setItem("isVPNLogged", "true");
          //   }
          // });
          // conProvider.updateProxyDetailsForAndroid(false);
          this.setState({ isVPNConfigAccepted: true });
        // } else {
        //   // vpn analytics log
        //   analyticsProvider.logVPNEvent(false);
        //   this.setState({ isVPNConfigAccepted: false });
        // }
      }
    }
    this.setState({ isVPNOptional: varProvider.isVPNOptional });
  }


  rootButtonCallback() {
    graphError = ""
    contentList = [];
    this.setState({
      contentLoading: true,
      contentLength: 0,
      refresh: !this.state.refresh,
      pubFilters: [],
      refreshTypes: false,
      accessDenied: false,
      errorModal: false,
      drawerLockMode: "unlocked",
      isButton: false,
      errorLoading: false
    });
    varProvider.drawerLockMode = "unlocked";
    this.startProcess();
  }

  buttonCallback() {
    if (isRootCall) {
      isRootCall = false;
      this.rootButtonCallback();
    } else {
      graphError = ""
      this.setState({
        contentLoading: true,
        contentLength: 0,
        refreshTypes: false,
        accessDenied: false,
        errorModal: false,
        drawerLockMode: "unlocked",
        isButton: false,
        errorLoading: false
      });
      varProvider.drawerLockMode = "unlocked";
      var tempFilters = this.state.pubFilters;
      this.callbackFun(tempFilters);
    }
  }

  bgGetContent() {
    this.startProcess();
  }

  gotoOrderList = () => {
    if (connection.isConnectedFun()) {
      const { navigate } = this.props.navigation;
      navigate('MyOrders', { refScreen: screenNames.Content, isVPNConfigAccepted: this.state.isVPNConfigAccepted });
    } else {
      let props = {
        IsBottomOffset: true,
        type1: toastProvider.TOAST_ERROR,
        title1: translate("PLEASE_CONNECT")
      }
      toastProvider.show(props);
    }
  }
  //first check if email is verified or not
  startProcess() {
    if (connection.isConnectedFun()) {
      this.checkUserStatus();
    } else {
      //no internet. so, get the value of user status from local storage
      this.offlineChecks(false);
    }
  }

  //get userstatus and accordingly show appropriate message
  checkUserStatus() {
    // console.log("check user status function");
    AsyncStorage.multiGet(["userStatus", "instituteName"]).then((data) => {
      // console.log("asyncstorage multiget");
      // console.log(data);
      var userStatus = data[0][1];
      var instituteName = data[1][1];
      if (userStatus == "APPROVED") {
        this.startLoadingContent();
      }
      else if (userStatus == "BLOCKED") {
        msg = translate("USER_ACCOUNT_BLOCKED_ERROR_TITLE", { instituteName: instituteName }) + " " + translate("USER_ACCOUNT_BLOCKED_E_RESOURCE_ERROR_DESCRIPTION");
        statusTitle = translate("MEMBERSHIP_BLOCKED");
        imagePath = imageJson.mem_blocked;
        this.showError(msg, imagePath);
      }
      else if (userStatus == "ARCHIVED") {
        msg = translate("USER_ACCOUNT_ARCHIVED_E_RESOURCE_ERROR_DESCRIPTION");
        statusTitle = translate("MEMBERSHIP_ARCHIVED");
        imagePath = imageJson.mem_deleted;
        this.showError(msg, imagePath);
      }
      else if (userStatus == "REJECTED") {
        msg = translate("USER_ACCOUNT_REJECTED_ERROR_TITLE", { instituteName: instituteName }) + " " + translate("USER_ACCOUNT_REJECTED_E_RESOURCE_ERROR_DESCRIPTION");
        imagePath = imageJson.mem_rejected;
        statusTitle = translate("MEMBERSHIP_REJECTED");
        this.showError(msg, imagePath);
      }
      else if (userStatus == "PENDING") {
        msg = translate("USER_ACCOUNT_PENDING_ERROR_TITLE", { instituteName: instituteName }) + " " + translate("USER_ACCOUNT_PENDING_E_RESOURCE_ERROR_DESCRIPTION");
        imagePath = imageJson.mem_pending;
        statusTitle = translate("MEMBERSHIP_PENDING");
        this.showError(msg, imagePath);
      }
      else if (userStatus == "EXPIRED") {
        msg = translate("USER_ACCOUNT_EXPIRED_ERROR_TITLE", { instituteName: instituteName }) + " " + translate("USER_ACCOUNT_EXPIRED_E_RESOURCE_ERROR_DESCRIPTION");
        imagePath = imageJson.mem_expired;
        statusTitle = translate("MEMBERSHIP_EXPIRED");
        this.showError(msg, imagePath);
      }
      else if (userStatus == "REVOKED") {
        msg = translate("USER_ACCOUNT_REVOKED_ERROR_TITLE", { instituteName: instituteName }) + " " + translate("USER_ACCOUNT_REVOKED_E_RESOURCE_ERROR_DESCRIPTION");
        imagePath = imageJson.mem_rejected;
        statusTitle = translate("MEMBERSHIP_REVOKED");
        this.showError(msg, imagePath);
      }
    });
  }

  offlineChecks(isError) {
    AsyncStorage.multiGet(["userStatus", "verifyEmail"]).then((data) => {
      var userStatus = data[0][1];
      var verifyEmail = (data[1][1] == "true");

      if (userStatus && verifyEmail) {
        //if email is verified
        this.offlineUserStatusCheck(userStatus);
      } else {
        //if no value found for verified email or value is false
        //and if offline
        //show no internet message on full screen
        if (isError) {
          //this function is called when some error has occured in fetching either userprofile
        } else {
          this.showNoInternetError();
        }
      }
    });
  }

  showNoInternetError() {
    this.drawer?.closeDrawer();
    statusTitle = translate("INTERNET_EMPTY");
    imagePath = imageJson.no_internet;
    msg = translate("INTERNET_EMPTY_DATA1");
    graphError = ""
    this.setState({
      accessDenied: true,
      deniedMessage: msg,
      contentLoading: false,
      contentLength: 0,
      errorModal: true,
      drawerLockMode: "locked-closed",
      imagePath: imagePath,
      isButton: true,
      errorLoading: false,
      multiUrlsView: false
    });
    varProvider.drawerLockMode = "locked-closed";
  }

  //show appropriate message according to user status
  offlineUserStatusCheck(userStatus) {
    var msg, imagePath;
    imagePath = imageJson.mem_pending;
    if (userStatus == "APPROVED") {
      this.startLoadingContent();
    }
    else if (userStatus == "BLOCKED") {
      msg = translate("USER_ACCOUNT_BLOCKED_ERROR_TITLE", { instituteName: varProvider.currentInstituteName }) + " " + translate("USER_ACCOUNT_BLOCKED_E_RESOURCE_ERROR_DESCRIPTION");
      this.showError(msg, imagePath);
    }
    else if (userStatus == "ARCHIVED") {
      msg = translate("USER_ACCOUNT_ARCHIVED_E_RESOURCE_ERROR_DESCRIPTION");
      this.showError(msg, imagePath);
    }
    else if (userStatus == "REJECTED") {
      msg = translate("USER_ACCOUNT_REJECTED_ERROR_TITLE", { instituteName: varProvider.currentInstituteName }) + " " + translate("USER_ACCOUNT_REJECTED_E_RESOURCE_ERROR_DESCRIPTION");
      this.showError(msg, imagePath);
    }
    else if (userStatus == "PENDING") {
      msg = translate("USER_ACCOUNT_PENDING_ERROR_TITLE", { instituteName: varProvider.currentInstituteName }) + " " + translate("USER_ACCOUNT_PENDING_E_RESOURCE_ERROR_DESCRIPTION");
      this.showError(msg, imagePath);
    }
    else if (userStatus == "EXPIRED") {
      msg = translate("USER_ACCOUNT_EXPIRED_ERROR_TITLE", { instituteName: varProvider.currentInstituteName }) + " " + translate("USER_ACCOUNT_EXPIRED_E_RESOURCE_ERROR_DESCRIPTION");
      this.showError(msg, imagePath);
    }
    else if (userStatus == "REVOKED") {
      msg = translate("USER_ACCOUNT_REVOKED_ERROR_TITLE", { instituteName: varProvider.currentInstituteName }) + " " + translate("USER_ACCOUNT_REVOKED_E_RESOURCE_ERROR_DESCRIPTION");
      this.showError(msg, imagePath);
    }
  }

  startLoadingContent() {
    //get menu item list
    this.getMenuItemsList().then((data) => {
    }).catch((error) => {
      if (connection.isConnectedFun()) {
        this.contentError(error, 0);
      } else {
        this.showNoInternetError();
      }
    });
  }

  insertIntoContentList(data, tempJson, localRandomId, isGraph) {
    if (localRandomId == currentRandomId) {
      if (tempJson.type == currentType) {
        this.contentSuccessPush(data, tempJson, isGraph);
      }
    }
    setTimeout(() => {
      isInfiniteOn = false;
    }, 400);
  }

  //load institute content
  loadContentList(tempJson) {
    currentRandomId = apiProvider.generateUUID();
    var localRandomId = currentRandomId;

    if (tempJson.type == staticConfig.favorite) {
      //if filter is applied then directly get the result via graph query
      if (!tempJson.isFilter) {
        this.getContentSql(tempJson, localRandomId).then(() => {
          this.getFavContentGraph(tempJson, localRandomId);
        });
      } else {
        this.getFavContentGraph(tempJson, localRandomId);
      }
    } else if (tempJson.type == staticConfig.favoriteLinksFiles) {
      //if filter is applied then directly get the result via graph query
      if (!tempJson.isFilter) {
        this.getContentSql(tempJson, localRandomId).then(() => {
          this.getFavLinksFilesContentGraph(tempJson, localRandomId);
        });
      } else {
        this.getFavLinksFilesContentGraph(tempJson, localRandomId);
      }
    }
    else if (tempJson.type == staticConfig.customInstituteContent || tempJson.type == staticConfig.customLink) {
      if (!tempJson.isFilter) {
        this.getContentSql(tempJson, localRandomId).then(() => {
          this.getContentItemsofMenuItemforUser(tempJson, localRandomId);
        });
      } else {
        this.getContentItemsofMenuItemforUser(tempJson, localRandomId);
      }
    } else if (tempJson.type == staticConfig.API) {
      this.getAPIContentOfMenuItem(tempJson, localRandomId);
      // 
    }
    else {
      //if filter is applied then directly get the result via graph query
      if (!tempJson.isFilter) {
        this.getContentSql(tempJson, localRandomId).then(() => {
          this.getContentGraph(tempJson, localRandomId);
        });
      } else {
        this.getContentGraph(tempJson, localRandomId);
      }
    }
  }

  getContentSql(tempJson, localRandomId) {
    return new Promise((resolve) => {
      conProvider.getContentSql(tempJson).then((data) => {
        //  console.log(data)
        if (data.length > 0)
          this.insertIntoContentList(data, tempJson, localRandomId, false);
        resolve();
      }).catch(() => {
        resolve();
      });
    });
  }

  getFavContentGraph(tempJson, localRandomId) {
    conProvider.getFavContentListGraph(tempJson).then((data) => {
      // console.log("get fav content list then"); 
      this.insertIntoContentList(data, tempJson, localRandomId, true)
    }).catch((error) => {
      (searchText?.length > 0 && paginationFlagForSearchEvent && !filterApply) && analyticsProvider.logPostHogSearchEvent(searchText, screenNames.Content, "Local", clickTime, currentTitle, false)
      // console.log("get fav content list catch");
      // console.log(error);
      if (localRandomId == currentRandomId) {
        if (tempJson.type == currentType) {
          if (error == "ACCESSDENIED_EXPIRY") {
            var msg = translate("USER_ACCOUNT_EXPIRED_ERROR_TITLE", { instituteName: varProvider.currentInstituteName }) + " " + translate("USER_ACCOUNT_EXPIRED_E_RESOURCE_ERROR_DESCRIPTION");
            var imagePath = imageJson.mem_expired;
            this.showError(msg, imagePath);
          } else {
            this.contentError(error, tempJson.skip);
          }
        }
      }
      isInfiniteOn = false;
    });
  }

  getFavLinksFilesContentGraph(tempJson, localRandomId) {
    conProvider.getFavLinksFilesContentListGraph(tempJson).then((data) => {
      this.insertIntoContentList(data, tempJson, localRandomId, true)

    }).catch((error) => {
      (searchText?.length > 0 && paginationFlagForSearchEvent && !filterApply) && analyticsProvider.logPostHogSearchEvent(searchText, screenNames.Content, "Local", clickTime, currentTitle, false)
      if (localRandomId == currentRandomId) {
        if (tempJson.type == currentType) {
          if (error == "ACCESSDENIED_EXPIRY") {
            var msg = translate("USER_ACCOUNT_EXPIRED_ERROR_TITLE", { instituteName: varProvider.currentInstituteName }) + " " + translate("USER_ACCOUNT_EXPIRED_E_RESOURCE_ERROR_DESCRIPTION");
            var imagePath = imageJson.mem_expired;
            this.showError(msg, imagePath);
          } else {
            this.contentError(error, tempJson.skip);
          }
        }
      }
      isInfiniteOn = false;
    });
  }

  getContentGraph(tempJson, localRandomId) {
    conProvider.getContentListGraph(tempJson).then((data) => {
      this.insertIntoContentList(data, tempJson, localRandomId, true)
    }).catch((error) => {
      (searchText?.length > 0 && paginationFlagForSearchEvent && !filterApply) && analyticsProvider.logPostHogSearchEvent(searchText, screenNames.Content, "Local", clickTime, currentTitle, false)
      if (localRandomId == currentRandomId) {
        if (tempJson.type == currentType) {
          if (error == "ACCESSDENIED_EXPIRY") {
            var msg = translate("USER_ACCOUNT_EXPIRED_ERROR_TITLE", { instituteName: varProvider.currentInstituteName }) + " " + translate("USER_ACCOUNT_EXPIRED_E_RESOURCE_ERROR_DESCRIPTION");
            var imagePath = imageJson.mem_expired;
            this.showError(msg, imagePath);
          } else {
            this.contentError(error, tempJson.skip);
          }
        }
      }
      isInfiniteOn = false;
    });
  }

  getContentItemsofMenuItemforUser(tempJson, localRandomId) {
    conProvider.getContentItemsofMenuItemforUser(tempJson).then((data) => {
      this.insertIntoContentList(data, tempJson, localRandomId, true)
    }).catch((error) => {
      (searchText?.length > 0 && paginationFlagForSearchEvent && !filterApply) && analyticsProvider.logPostHogSearchEvent(searchText, screenNames.Content, "Local", clickTime, currentTitle, false)
      if (localRandomId == currentRandomId) {
        if (tempJson.type == currentType) {
          if (error == "ACCESSDENIED_EXPIRY") {
            var msg = translate("USER_ACCOUNT_EXPIRED_ERROR_TITLE", { instituteName: varProvider.currentInstituteName }) + " " + translate("USER_ACCOUNT_EXPIRED_E_RESOURCE_ERROR_DESCRIPTION");
            var imagePath = imageJson.mem_expired;
            this.showError(msg, imagePath);
          } else {
            this.contentError(error, tempJson.skip);
          }
        }
      }
      isInfiniteOn = false;
    });
  }

  getAPIContentOfMenuItem(tempJson, localRandomId) {
    conProvider.getAPIContentOfMenuItem(tempJson).then((data) => {
      this.insertIntoContentList(data, tempJson, localRandomId, true)
    }).catch((error) => {
      (searchText?.length > 0 && paginationFlagForSearchEvent && !filterApply) && analyticsProvider.logPostHogSearchEvent(searchText, screenNames.Content, "Local", clickTime, currentTitle, true)
      if (localRandomId == currentRandomId) {
        if (tempJson.type == currentType) {
          if (error == "ACCESSDENIED_EXPIRY") {
            var msg = translate("USER_ACCOUNT_EXPIRED_ERROR_TITLE", { instituteName: varProvider.currentInstituteName }) + " " + translate("USER_ACCOUNT_EXPIRED_E_RESOURCE_ERROR_DESCRIPTION");
            var imagePath = imageJson.mem_expired;
            this.showError(msg, imagePath);
          } else {
            this.contentError(error, tempJson.skip);
          }
        }
      }
      isInfiniteOn = false;
    });
  }

  //process content data
  contentSuccessPush(data, tempJson, isGraph) {
    if (tempPubAPIFilter?.page && currentType == staticConfig.API) {
      let itemArrayLength;
      if (pageCountApi == 1) {
        itemArrayLength = data.length;
      }
      if (data.length < itemArrayLength) {
        noMoreData = true;
      }
    } else {
      if (data.length < pagingCount && isGraph) {
        noMoreData = true;
      }
    }

    if (tempJson.skip == 0) {
      contentList = [];
    }
    for (var i = 0; i < data.length; i++) {
      var initials = data[i].title ? data[i].title.charAt(0).toUpperCase() : "";
      var type = data[i].type;
      var issn = data[i].issn;
      var eissn = data[i].eissn;
      var cid = data[i].contentId;
      var url = data[i].url;
      var isbn = data[i].isbn;
      var eisbn = data[i].eisbn;
      var isLottieEnabled = data[i].isLottieEnabled == 1 ? true : false;
      var isReprintDeskEnabled = data[i].isReprintDeskEnabled == 1 ? true : false;
      var libCoverImage = data[i].libCoverImage;
      var contentUpdatedAt = data[i].contentUpdatedAt
      var s3ImageVersion = data[i].s3ImageVersion
      var contentImage = this.loadContentImageFast(issn, eissn, type, cid, isLottieEnabled, libCoverImage, contentUpdatedAt, isbn, eisbn, s3ImageVersion);
      var phImage = conProvider.getBgContentImage(type, url);
      var smallImage = conProvider.getContentImageSmall(type, url);
      var showFavAlert = false;
      if (data[i].parent) {
        var parentList = typeof (data[i].parent) == 'object' ? (data[i].parent) : JSON.parse(data[i].parent);
        parentList?.map(item1 => {
          if (item1 && item1?.notifierSource?.length > 0) {
            item1?.notifierSource.map(item2 => {
              if (item2 === "CROSSREF") {
                showFavAlert = true;
              }
            })
          }
        })
      }

      // var bgColor = conProvider.getContentBg(type);
      var multiUrls = data[i].multiUrls ? JSON.parse(data[i].multiUrls) : null
      contentList.push({
        "id": data[i].id,
        "title": type == staticConfig.API ? data[i].title ? data[i].title : translate("UNAVAILABLE_TITLE") : data[i].title,
        "libDescription": data[i].libDescription,
        "url": url,
        "type": type,
        "publisherName": data[i].publisherName,
        "isFavorite": data[i].isFavorite,
        "image": contentImage,
        "phImage": phImage,
        "smallImage": smallImage,
        "issn": issn,
        "eissn": eissn,
        "initials": initials,
        "parent": showFavAlert, //this flag is used for , if data.parent contains notifierSource and it is "CROSSREF", then will show fav journal alert popup in the contentList component
        "isLottieEnabled": isLottieEnabled,
        "isReprintDeskEnabled": isReprintDeskEnabled,
        "multiUrls": multiUrls,
        "customInsContentId": data[i].customInsContentId,
        "contentType": data[i].contentType,
        "instituteTag": JSON.parse(data[i].instituteTag) ? JSON.parse(data[i].instituteTag) : []
      });

    }
    isListFromGraph = isGraph;
    // console.log(contentList);
    graphError = ""
    this.setState({
      refresh: !this.state.refresh,
      contentLoading: false,
      footerLoading: false,
      errorLoading: false,
      contentLength: contentList.length,
      accessDenied: false,
      errorModal: false,
      drawerLockMode: "unlocked"
    });
    varProvider.drawerLockMode = "unlocked";
    let isDataFound = contentList?.length > 0 ? true : false;
    if (!isDataFound && searchText?.length !== 0) {
      this.errorCode = TriggerKeys.ContentNotFound;
    } else if (!isDataFound && searchText?.length === 0) {
      this.errorCode = TriggerKeys.ContentNotLoading;
    }

    if (!isDataFound && this.errorCode && currentType !== staticConfig.favorite && currentType !== staticConfig.favoriteLinksFiles) {
      chatBotProvider.triggerAIChatBot({ errorCode: this.errorCode, screenNames: "Eresources" })
    } else {
      chatBotProvider.triggerAIChatBot({ reset: true, screenNames: "Eresources" }); //reset trigger if data found so that tooltip dismissed and work as normal flow
    }
    (searchText?.length > 0 && paginationFlagForSearchEvent && !isFromDeepLink && !filterApply) && analyticsProvider.logPostHogSearchEvent(searchText, screenNames.Content, "Local", clickTime, currentTitle, isDataFound)
  }

  //error to show when content fetching fails
  contentError(error, skipVal) {
    if (skipVal > pagingCount - 1) {
      //error while fetching next 30 article
      graphError = ""
      this.setState({ contentLoading: false, footerLoading: false, errorLoading: false, contentLength: contentList.length });
    } else {
      connection.getGraphError(error).then((data) => {
        graphError = data
        this.setState({
          errorLoading: true,
          contentLoading: false,
          footerLoading: false,
          contentLength: contentList.length,
          accessDenied: false,
          errorModal: false,
          drawerLockMode: "unlocked",
          isMenuItemLoading: false
        });
      })
      varProvider.drawerLockMode = "unlocked";
    }
  }


  loadContentImageFast(issn, eissn, contentType, cid, isLottieEnabled, libCoverImage, contentUpdatedAt, isbn, eisbn, s3ImageVersion) {
    var url;
    if (contentType == staticConfig.database) {
      if (libCoverImage === null && !isLottieEnabled) {
        url = config.coverUrl + contentType.toLowerCase() + "/" + cid + (s3ImageVersion ? "_v" + s3ImageVersion : "") + (contentUpdatedAt ? "?v=" + contentUpdatedAt : "");
      } else {
        url = libCoverImage;
      }
    }
    else if (contentType == staticConfig.link || contentType == staticConfig.file) {
      if (libCoverImage) {
        url = libCoverImage;
      } else {
        url = config.s3AppSettingBucket + "institute/" + varProvider.currentInstituteId + "/contentItem/contentitem_" + cid + (s3ImageVersion ? "_v" + s3ImageVersion : "") + (contentUpdatedAt ? "?v=" + contentUpdatedAt : "");
      }
    }
    else if (contentType == staticConfig.journal) {
      if (issn) {
        url = config.coverUrl + contentType.toLowerCase() + "/" + issn + (s3ImageVersion ? "_v" + s3ImageVersion : "") + ".jpg" + (contentUpdatedAt ? "?v=" + contentUpdatedAt : "");
      } else if (eissn) {
        url = config.coverUrl + contentType.toLowerCase() + "/" + eissn + (s3ImageVersion ? "_v" + s3ImageVersion : "") + ".jpg" + (contentUpdatedAt ? "?v=" + contentUpdatedAt : "");
      } else {
        url = conProvider.getContentImage(contentType);
      }
    } else {
      if (isbn) {
        url = config.coverUrl + contentType.toLowerCase() + "/" + isbn + (s3ImageVersion ? "_v" + s3ImageVersion : "") + ".jpg" + (contentUpdatedAt ? "?v=" + contentUpdatedAt : "");
      } else if (eisbn) {
        url = config.coverUrl + contentType.toLowerCase() + "/" + eisbn + (s3ImageVersion ? "_v" + s3ImageVersion : "") + ".jpg" + (contentUpdatedAt ? "?v=" + contentUpdatedAt : "");
      } else {
        url = conProvider.getContentImage(contentType);
      }
    }

    return url;
  }

  loadContentImage(contentItem) {
    // console.log(contentItem);
    var path = RNFetchBlob.fs.dirs.DocumentDir + "/" + contentItem.id + ".jpg";
    RNFetchBlob.fs.exists(path).then((exist) => {
      // console.log("content image exist: " + exist);
      if (exist) {
        for (var i = 0; i < contentList.length; i++) {
          if (contentList[i].id == contentItem.id) {
            contentList[i].image = "file://" + path;
            break;
          }
        }
        this.setState({ refresh: !this.state.refresh });
      } else {
        var issnOrIsbn;
        if (contentItem.issn) {
          issnOrIsbn = contentItem.issn;
          this.writeContentImage(contentItem, issnOrIsbn, true);
        } else if (contentItem.eissn) {
          issnOrIsbn = contentItem.eissn;
          this.writeContentImage(contentItem, issnOrIsbn, false);
        }
      }
    }).catch((error) => {
      // console.log('error', error);
    });
  }

  writeContentImage(contentItem, issnOrIsbn, isIssn) {
    // console.log("write content image");
    // let dirs = RNFetchBlob.fs.dirs;
    var path = RNFetchBlob.fs.dirs.DocumentDir + "/" + contentItem.id + ".jpg";
    var url = config.coverUrl + contentItem.type.toLowerCase() + "/" + issnOrIsbn + ".jpg";
    // console.log(url);
    RNFetchBlob
      .config({
        fileCache: true,
        // by adding this option, the temp files will have a file extension
        path: path
      })
      .fetch('GET', url, {
        //some headers ..
      })
      .then((res) => {
        // the temp file path with file extension `png`
        // console.log(res);
        // console.log('The file saved to ', res.path());

        if (res["respInfo"] && res["respInfo"]["headers"]) {
          var types = colProvider.findValueOfProperty(res["respInfo"]["headers"], "content-type");
          if (types.length != 0) {
            var ctype = types[0];
            if (ctype.indexOf("xml") == -1 && ctype.indexOf("html") == -1) {
              var aPath = "file://" + res.path();
              for (var i = 0; i < contentList.length; i++) {
                if (contentList[i].id == contentItem.id) {
                  contentList[i].image = "file://" + aPath;
                  break;
                }
              }
              this.setState({ refresh: !this.state.refresh });
            }
          }
        }
      }).catch((error) => {
        // console.log('error', error);
      })
  }

  createContentTitleList(data, parentTitle) {
    var tempList = []
    for (var i = 0; i < data.length; i++) {
      tempList.push({
        id: data[i].id,
        title: data[i].title,
        parentTitle: parentTitle ? parentTitle : null,
        type: data[i].type,
        iconName: (data[i].type.toUpperCase() == staticConfig.customLink || data[i].type.toUpperCase() == staticConfig.customInstituteContent || data[i].type.toUpperCase() == staticConfig.filtered || data[i].type.toUpperCase() == staticConfig.API) ? "icon-folder-line" : data[i].type.toUpperCase() == staticConfig.journal ? "icon-journals-line" : "icon-" + data[i].type.toLowerCase() + "-line",
        active: false,
        isExpanded: false,
        containsContent: data[i].containsContent,
        childMenuItems: data[i].childMenuItems ? this.createContentTitleList(JSON.parse(data[i].childMenuItems), data[i].title) : null,
        pubApiFilter: data[i].pubAPIFilter != null ? JSON.parse(data[i].pubAPIFilter) : null
      });
    }
    return tempList;
  }

  maintainTypeListState = (typeList) => {
    for (var m = 0; m < typeList.length; m++) {
      if (typeList[m].active) {
        if (typeList[m].childMenuItems?.length > 0) {
          let res = this.maintainTypeListState(typeList[m].childMenuItems)
          if (res != null) {
            return res
          }
          else {
            return typeList[m]
          }
        }
        else {
          return typeList[m]
        }
      }
    }
    return null
  }

  // inserting the bibilolist data in typeList 
  async insertIntoTypeList(data, localRandomId, shouldFetchContentList) {
    if (localRandomId == currentRandomTypeId) {
      const { params } = this.props.route.params ? this.props.route.params : this.props.route;
      this.singleItemId = params && params.singleItemId ? params.singleItemId : "";
      var activeItem = await this.maintainTypeListState(typeList)
      typeList = [];
      typeList = this.createContentTitleList(data);
      // icon_user_folder
      this.getBiblioContentList().then((data) => {
        for (var i = 0; i < data.length; i++) {
          if (data[i].type == staticConfig.favorite || staticConfig.favoriteLinksFiles) {
            typeList.push({
              id: "fav_item",
              title: translate("FAVOURITES"),
              type: data[i].type,
              iconName: null,
              active: false,
              isExpanded: false,
              containsContent: false,
              childMenuItems: favChildMenuItems,
            });
            if (params?.contentType) {  //[deep link] use case when user have fav and without fav item set to active tab item
              var tempFilters = this.state.pubFilters;
              tempFilters?.map((item) => {
                item.active = false;
              });
              this.drawer?.closeDrawer();
              if (params?.cTitle === 'Favorites') { //if deeplink exist favorite then we will redirect to first fav menu
                typeList[typeList.length - 1].childMenuItems[0].active = true;
                currentType = typeList[typeList.length - 1].childMenuItems[0].type;
                currentTitle = typeList[typeList.length - 1].childMenuItems[0].title;
                menuItemId = typeList[typeList.length - 1].childMenuItems[0].id
                activeItem = typeList[typeList.length - 1].childMenuItems[0];
              } else {
                currentType = params?.contentType;
                currentTitle = this.findTitleFromDeeplink(params?.menuItemId);
                menuItemId = params?.menuItemId;
                activeItem = {
                  id: params?.menuItemId,
                  title: currentTitle
                };
              }

              let filterdJson = params?.filtervalue && decodeHex(params?.filtervalue)
              let originalSearchText = filterdJson?.searchKeyword ? filterdJson?.searchKeyword : "";
              if (currentType == params?.contentType && originalSearchText) { //[deep link] use case with search text
                let trimmedSearchText = originalSearchText.trim();
                let filterJson = [
                  {
                    "active": true,
                    "chipTitle": 'Search text: "' + originalSearchText + '"',
                    "value": trimmedSearchText,
                    "originalSearchText": originalSearchText
                  }
                ];
                searchText = originalSearchText;
                varProvider.isUniversalSearchActive = false;
                varProvider.isLocalSearchActive = true;
                this.setState({ pubFilters: filterJson, isFocused: false, makeSearchInputFocusable: false, openUniversalSearch: false, isTyping: true });
                this.callbackFun(filterJson);
                analyticsProvider.logSearchEvent(originalSearchText, "ContentList");
                clickTime = moment().format('hh:mm:ss a');
                paginationFlagForSearchEvent = true;
              }
              this.sortEResourceFromDeepLink(params.filtervalue)
            }
            // if there is fav content item present and there is not any active item, then make fav section as active and show content
            else if (data[i].count != 0 && activeItem == null && (!params?.contentType && !isFromDeepLink)) {
              favChildMenuItems.map((item) => {
                if (item.type == data[i].type) {
                  typeList[typeList.length - 1].childMenuItems[i].active = true;
                  currentType = item.type;
                  currentTitle = item.title;
                  menuItemId = item.id
                  activeItem = item;
                  return;
                }
              })
            }
            favIndex = typeList.length - 1;
          }
        }
        //if typelist length is less than 2 then there won't be 2nd index in type list array
        if (currentType == "" || currentTitle == "" || currentType == null) {
          for (var m = 0; m < typeList.length; m++) {
            typeList[m].active = false;
          }
          if (typeList[0].containsContent)
            typeList[0].active = true;
          typeList[0].isExpanded = true;
          currentType = typeList[0].type;
          currentTitle = typeList[0].title;
          menuItemId = typeList[0].id
          if (currentType == staticConfig.API) {
            let isSearchable;
            if (typeof typeList[0].pubApiFilter === 'string') {
              isSearchable = JSON.parse(typeList[0].pubApiFilter)
            } else {
              isSearchable = typeList[0].pubApiFilter
            }
            isKeywordSearchAvailable = isSearchable?.keyword
            tempPubAPIFilter = isSearchable;
          } else {
            isKeywordSearchAvailable = true
          }
        }
        else {
          if (params?.contentType || !isFromDeepLink) {
            this.updateTempList(typeList, activeItem, true)
            currentTitle = activeItem == null ? typeList[0].title : activeItem.title;
            menuItemId = activeItem == null ? typeList[0].id : activeItem.id
          }
        }
        this.setState({ isMenuItemLoading: false })
        var tempFilters = this.state.pubFilters;
        if (shouldFetchContentList) {
          if (params?.contentType) {
            analyticsProvider.logPosthogAnalyticsScreenJson(params?.contentType, { "menuName": currentTitle })
            this.callbackFun(tempFilters);
          } else {
            if (currentType && currentTitle) {
              analyticsProvider.logPosthogAnalyticsScreenJson(currentType, { "menuName": currentTitle })
            }
            this.callbackFun(tempFilters, true);
          }
        }
      });
    }
  }

  //get biblio content list 
  getBiblioContentList() {
    return new Promise((resolve, reject) => {
      var shouldFetchContentList = true;
      conProvider.getBiblioSql().then((data) => {
        if (data.length > 0) {
          shouldFetchContentList = false;
          resolve(data);
        }

        conProvider.getBiblioListGraph().then((resJson) => {
          //updating the typeList
          if (resJson.length > 0) {
            resolve(resJson);
          } else {
            if (shouldFetchContentList)
              reject();
          }
        }).catch((error) => {
          if (shouldFetchContentList)
            reject(error);
        });

      }).catch(() => {
        reject();
      });
    });
  }


  //get biblio content list 
  getMenuItemsList() {
    currentRandomTypeId = apiProvider.generateUUID();
    var localRandomId = currentRandomTypeId;
    return new Promise((resolve, reject) => {
      var shouldFetchContentList = true;
      conProvider.getMenuItemSql().then((data) => {
        if (data.length > 0) {
          this.insertIntoTypeList(data, localRandomId, true);
          shouldFetchContentList = false;
          resolve(data);
        }
        conProvider.getMenuItemsGraph().then((resJson) => {
          //updating the typeList
          if (resJson.length > 0) {
            this.insertIntoTypeList(resJson, localRandomId, shouldFetchContentList);
            resolve(resJson);
          } else {
            if (shouldFetchContentList)
              reject();
          }
        }).catch((error) => {
          if (shouldFetchContentList)
            reject(error);
          this.setState({ isMenuItemLoading: false })
        });

      }).catch(() => {
        reject();
      });
    });
  }

  //root error message on full screen
  showError(msg, imagePath) {
    this.drawer?.closeDrawer();
    graphError = ""
    this.setState({
      accessDenied: true,
      deniedMessage: msg,
      contentLoading: false,
      contentLength: 0,
      errorModal: true,
      drawerLockMode: "locked-closed",
      isButton: false,
      imagePath: imagePath,
      errorLoading: false
    });
    varProvider.drawerLockMode = "locked-closed";
  }

  openMenu() {
    this.drawer?.openDrawer();
    let dismissObj = {
      screenName: "Eresources",
      fromAutoDismiss: true,
    }
    setProvider.onBoardingGuideShown("showContent", dismissObj)
  }

  changeView() {
    var viewState = !this.state.isCardView;
    this.setState({ isCardView: viewState });
    AsyncStorage.setItem("isCardViewContent", viewState.toString());
    varProvider.isCardViewContent = viewState;
  }


  openEResourceFilter() {
    let flag = false; // filter onboarding guide checking if true then dismiss guide
    if (facetDataLoadedCount == 0) { //this count is for first time initial load and user clicked very quickly 
      facetDataLoadedCount++;
      this.currentTypeParams().then(() => {
        this.setState({ isFilterModalHidden: true });
        flag = true;
      })
    } else {
      this.setState({ isFilterModalHidden: true });
      flag = true;
    }
    if (flag && facetsList?.length > 0) {
      let dismissObj = {
        screenName: "Eresources",
        fromAutoDismiss: true,
      }
      setProvider.onBoardingGuideShown("showFilter", dismissObj);
    }
  }

  closeEResourceFilter = (value) => {
    this.setState({ isFilterModalHidden: false });
    if (!value && filterList?.length == 0) {
      const updatedDataArray = newFacetLst.map((section) => {
        return {
          ...section,
          data: section.data.map((item) => {
            return { ...item, isSelected: false };
          }),
        };
      });
      newFacetLst = updatedDataArray;
      this.currentTypeParams();
    } else {
      this.updateFacetsForContent();
    }
  }


  sortEResource = (type, _subjectNames, _publisherNames, _typeArrName, isFromDeepLink) => {
    filterApply = true;
    selectedSortValue = type;
    subjectNames = _subjectNames;
    publisherNames = _publisherNames;
    selectedTypeArrName = _typeArrName;
    this.updateFacetsForContent();

    if (!isFromDeepLink) {         // Avoid reloading for deepLink facets filter
      let tempFilters = this.state.pubFilters;
      this.callbackFun(tempFilters);
    }

    let tempFilterList = [];
    let tempPosthogFilterList = [];
    if (_typeArrName?.length > 0) {
      _typeArrName.forEach(element => {
        let translatedTitle = conProvider.renderFacetItemTitle(element);
        tempFilterList.push({ title: translatedTitle, section: staticConfig.Type });
        tempPosthogFilterList.push({ title: 'Type' });
      });
    }
    if (_publisherNames?.length > 0) {
      _publisherNames.forEach(element => {
        tempFilterList.push({ title: element, section: staticConfig.Publisher });
        tempPosthogFilterList.push({ title: "Publisher" });
      });
    }
    if (_subjectNames?.length > 0) {
      _subjectNames.forEach(element => {
        tempFilterList.push({ title: element, section: staticConfig.Subject });
        tempPosthogFilterList.push({ title: 'Subject' });
      });
    }
    //remove duplicate entries from sortfilter popup apply 
    const uniqueArray = Array.from(new Set(tempFilterList.map(JSON.stringify))).map(JSON.parse);
    const sendTempPosthogFilterList = Array.from(new Set(tempPosthogFilterList.map(JSON.stringify))).map(JSON.parse);
    filterList = uniqueArray;
    //filter posthog anayltics
    filterList?.length > 0 && analyticsProvider.logFilterPosthogEvent("Facet", staticConfig.eResources, sendTempPosthogFilterList, currentTitle, menuItemId, searchText)
  };

  updateFacetsForContent() {
    if (this.state.isVPNConfigAccepted || this.state.isVPNOptional) {
      let selectedTypeSendParams;
      if (currentType == staticConfig.database || currentType == staticConfig.journal || currentType == staticConfig.ebook) {
        selectedTypeSendParams = conProvider.getInitialCurrentTypeArr(currentType)
      } else {
        selectedTypeSendParams = selectedTypeArrName
      }
      let tempJson = {
        "menuItemId": menuItemId,
        "facetsType": conProvider.getFacetsType(currentType),
        "type": selectedTypeSendParams,
        "subjectName": subjectNames,
        "publisherName": publisherNames,
        "first": config.facetPagingCount,
        "skip": 0,
        "keyword": searchText
      };
      conProvider.getFacetsForContent(tempJson).then((res) => {
        const dataArray = conProvider.createDataArray(res.facets, subjectNames, publisherNames, selectedTypeSendParams);
        const selectedDataArray = conProvider.createDataArray(res.selectedFacets, subjectNames, publisherNames, selectedTypeSendParams);
        const newDataArray = dataArray.map((dataItem) => {
          const matchingSelectedSection = selectedDataArray.find((selectedItem) => selectedItem.key === dataItem.key);

          if (matchingSelectedSection) {
            const updatedData = dataItem.data.filter((dataEntry) => {
              return (
                !matchingSelectedSection.data.some(
                  (selectedItem) =>
                    selectedItem.type === dataEntry.type &&
                    selectedItem.publisherName === dataEntry.publisherName
                    && selectedItem.subjectName === dataEntry.subjectName)
              );
            });
            return { ...dataItem, data: updatedData };
          }

          return dataItem;
        });
        const latestArray = newDataArray.map((dataItem) => {
          const matchingSelectedSection = selectedDataArray.find((selectedItem) => selectedItem.key === dataItem.key);

          if (matchingSelectedSection) {
            const updatedData = [...matchingSelectedSection.data, ...dataItem.data];
            return { ...dataItem, data: updatedData };
          }
          return dataItem;
        });
        newFacetLst = latestArray;
      }).catch((error) => {
        // console.log("error===>", error)
      });
    }
  }

  removeAllFilters() {
    filterApply = true;
    filterList = [];
    isFilterDeeplink = false; // when we applied deeplink with filter ,so we will false this value andremove all the value of filters
    this.currentTypeParams();
    let tempFilters = this.state.pubFilters;
    this.callbackFun(tempFilters);
  }

  removeAppliedTopFilter(itemToRemove) {
    if (itemToRemove.section == staticConfig.Publisher) {
      const indexToRemove = publisherNames.findIndex(item => item === itemToRemove.title);
      if (indexToRemove !== -1) {
        publisherNames.splice(indexToRemove, 1);
      }
    } else if (itemToRemove.section == staticConfig.Subject) {
      const indexToRemove = subjectNames.findIndex(item => item === itemToRemove.title);
      if (indexToRemove !== -1) {
        subjectNames.splice(indexToRemove, 1);
      }
    } else if (itemToRemove.section == staticConfig.Type) {
      const indexToRemove = selectedTypeArrName.findIndex(item => item === itemToRemove.title);
      if (indexToRemove !== -1) {
        selectedTypeArrName.splice(indexToRemove, 1);
      }
    }
    let tempPosthogFilterList = [];
    const updatedFilterList = filterList?.filter(item => item.title !== itemToRemove.title);
    filterList = updatedFilterList;
    updatedFilterList.forEach(item => {
      if (item.section == staticConfig.Type) {
        tempPosthogFilterList.push({ title: 'Type' });
      }
      if (item.section == staticConfig.Subject) {
        tempPosthogFilterList.push({ title: 'Subject' });
      }
      if (item.section == staticConfig.Publisher) {
        tempPosthogFilterList.push({ title: 'Publisher' });
      }
    })
    let tempFilters = this.state.pubFilters;
    this.callbackFun(tempFilters);
    const sendTempPosthogFilterList = Array.from(new Set(tempPosthogFilterList.map(JSON.stringify))).map(JSON.parse);
    //filter posthog anayltics
    tempPosthogFilterList?.length > 0 && analyticsProvider.logFilterPosthogEvent("Facet", staticConfig.eResources, sendTempPosthogFilterList, currentTitle, menuItemId, searchText)
    this.updateFacetsForContent();
  }

  callbackFun(activeFilters, isBgContent) {
    var isFilter = false;
    var appliedFilter = [];
    var topKey, bottomKey, dataKey, dataValue;
    for (var i = 0; i < activeFilters.length; i++) {
      if (activeFilters[i].active) {
        isFilter = true;
        topKey = "$searchText: String";
        bottomKey = "libTitle_contains: $searchText";
        dataKey = "searchText";
        dataValue = activeFilters[0].value;

        appliedFilter.push({
          "topKey": topKey,
          "bottomKey": bottomKey,
          "dataKey": dataKey,
          "dataValue": dataValue,
        });
      }
    }
    if (appliedFilter.length == 0) {
      this.setState({ "isFilter": false, appliedFilter: appliedFilter });
    } else {
      this.setState({ "isFilter": true, appliedFilter: appliedFilter });
    }
    var tempJson = {}
    if (currentType == staticConfig.API) {
      tempJson = {
        "isFilter": isFilter,
        "appliedFilter": appliedFilter,
        "type": currentType,
        "shouldDelete": "false",
        "menuItemId": menuItemId,
        "page": pageCountApi,
        "isPageAvaibale": tempPubAPIFilter?.page,
        "isLimit": tempPubAPIFilter?.limit,
        "isKeyword": tempPubAPIFilter?.keyword,
        "skip": 0,
      }
    } else {
      tempJson = {
        "isFilter": isFilter,
        "appliedFilter": appliedFilter,
        "skip": 0,
        "menuItemId": menuItemId,
        "orderBy": selectedSortValue == 2 ? (currentType == staticConfig.customInstituteContent || currentType == staticConfig.customLink ? staticConfig.TITLE_ASC : staticConfig.LIBTITLE_ASC) : staticConfig.CREATEDAT_DESC,
        "subjectNames": subjectNames,
        "publisherNames": publisherNames,
        "typeArr": selectedTypeArrName?.length > 0 ? selectedTypeArrName : conProvider.getInitialCurrentTypeArr(currentType),
      }
      // console.log('singleItemId======', this.singleItemId);
      if (this.singleItemId) { //if single item id from deeplink exist then filter single id data from eresource API
        if (currentType === staticConfig.customInstituteContent || currentType === staticConfig.customLink || currentType === staticConfig.filtered) {
          tempJson["itemId"] = this.singleItemId
        } else {
          tempJson["where"] = { id: this.singleItemId }
        }
      }
    }
    // console.log('tempJson', tempJson);
    this.initContentList(tempJson, activeFilters, isBgContent);
  }

  initContentList(tempJson, activeFilters, isBgContent) {
    if (!isBgContent) {
      contentList = [];
      graphError = ""
      this.setState({
        contentLoading: true,
        contentLength: 0,
        pubFilters: activeFilters,
        accessDenied: false,
        errorModal: false,
        drawerLockMode: "unlocked",
        refreshTypes: !this.state.refreshTypes,
        errorLoading: false
      });
      varProvider.drawerLockMode = "unlocked";
      noMoreData = false;
    } else {
      noMoreData = false;
      //fetch content list from sqlite and compare it with new list fetched via graph query
      //if there isn't any change than no need to reset content list
      if (contentList.length != 0 && connection.isConnectedFun()) {
        //return function here so that next lines does not execute
        tempJson["type"] = currentType;
        tempJson["shouldDelete"] = "check";
        tempJson["first"] = contentList.length;
        return this.loadContentList(tempJson);
      }
    }
    tempJson["type"] = currentType;
    tempJson["shouldDelete"] = "true";
    tempJson["first"] = pagingCount;
    if (connection.isConnectedFun())
      this.loadContentList(tempJson);

    if (varProvider.drawerLockMode == "unlocked") {
      this.setState({ drawerLockMode: "locked-closed" });
      varProvider.drawerLockMode = "locked-closed";
    }
  }

  callbackFavorite(isFavorite) {
    if ((currentType == staticConfig.favorite || currentType == staticConfig.favoriteLinksFiles) && !isFavorite) {
      this.removeItem(cloneIt);
    } else {
      cloneIt.isFavorite = isFavorite;
      this.setState({ refresh: !this.state.refresh });
    }
  }

  checkExternalAlert = (item, index, imageindex) => {
    cloneIt = item;
    this.openContent(item, index, imageindex)
  }

  callBackOpenBrowser = (url, item, index) => {
    var pubApiUrl = url;
    if (pubApiUrl.includes(config.pubApiShort)) {
      pubApiUrl = pubApiUrl.replace(/:token/g, varProvider.lastToken);
    }
    const { navigate } = this.props.navigation;
    varProvider.isUniversalSearchActive = false;
    this.setState({ isFocused: false, openUniversalSearch: false });
    let sendSourceAnalytic = currentTitle === translate("FAVOURITES") ? screenNames.favEResourceSection : screenNames.eresourceSection;
    analyticsProvider.logContentOpenEvent(staticConfig.internal, item, sendSourceAnalytic);
    analyticsProvider.logOpenEResourcePostHogEvent(currentTitle == translate("FAVOURITES") ? 'Favourites' : "eResources", item, index, currentTitle, currentType, menuItemId);
    navigate("BrowserView", { url: pubApiUrl, "refScreen": varProvider.currentScreen, errorCode: this.errorCode });
  }

  callBackOpenBrowserFromSearch = (url, str, source, type) => {
    const { navigate } = this.props.navigation;
    if (type === "isURL") {
      searchText = ""
      varProvider.isUniversalSearchActive = false;
      this.setState({ isFocused: false, openUniversalSearch: false })
      navigate("BrowserView", { url: url, "addBookmarkMode": false, callbackAddLink: this.callbackAddLink.bind(this), "refScreen": screenNames.Content })
    } else if (type == "searchUrl") {
      searchText = ""
      varProvider.isUniversalSearchActive = false;
      this.setState({ isFocused: false, openUniversalSearch: false })
      navigate("BrowserView", { url: url, "addBookmarkMode": false, callbackAddLink: this.callbackAddLink.bind(this), "refScreen": screenNames.Content });
      suggestRecentSearchProvider.addSearchKeyword(str);
      homeProvider.getSearchConfigSql().then((configList) => {
        if (configList?.length > 0) {
          analyticsProvider.logSearchKeywordEvent(str, source);
          analyticsProvider.logPostHogSearchEvent(str, screenNames.Content, 'External');
        }
      })
    }
  }

  async openContent(item, index, imageindex) {
    cloneIt = item;
    cloneIt["randomNumber"] = imageindex;
    varProvider.contentClicked = true;
    this.errorCode = TriggerKeys.PublisherSubcriptionExpired;
    if (item.url?.includes(env.DEEPLINK_URL)) {
      this.setState({ contentLoading: true });
      let tempStr = (item.url).split("browse/e-resource/").pop();
      let parsedEResourceURL = queryString.parseUrl(item.url)
      let filtervalue = parsedEResourceURL.query.filters
      let typeFilterArr = tempStr.split("/");
      let contentType = typeFilterArr;
      let cType = contentType[0];
      let menuItemId = contentType[1];
      let singleItemId = contentType[2] ? contentType[2] : "";
      if (contentType?.length >= 3) {
        cType = contentType[1];
        menuItemId = contentType[2];
        singleItemId = contentType[3] ? contentType[3] : "";
      }
      let resJson = {};
      let paramJson = { "contentType": cType };
      paramJson["cTitle"] = "";
      paramJson["screen"] = screenNames.Content;
      paramJson["singleItemId"] = singleItemId;
      if (filtervalue) {
        paramJson["filtervalue"] = filtervalue;
        paramJson["menuItemId"] = menuItemId.split("?")[0];
      } else {
        paramJson["menuItemId"] = menuItemId;
      }
      resJson["params"] = paramJson;
      varProvider.deepLinkObserver.next(resJson);
    } else {
      const { navigate } = this.props.navigation;
      if (item.type == staticConfig.journal) {
        if (this.state.isVPNConfigAccepted || this.state.isVPNOptional) {
          if ((item.issn || item.eissn) && shouldShowJournalDetail == "true") {
            if (item.parent) {
              navigate('JournalArticles', { "journalItem": item, "callbackFavorite": this.callbackFavorite, "refScreen": screenNames.Content, "menuItemId": menuItemId, "menuType": currentType, "menuName": currentTitle });
            } else {
              this.callBackOpenBrowser(item.url, item, index)
            }
          } else {
            if (connection.isConnectedFun()) {
              if ((varProvider.halfAlertViewShown == null && varProvider.halfAlertViewShown != true) || (varProvider.halfAlertViewShown != true && varProvider.checkIf24HoursPassed)) {
                navigate("BrowserViewAlert", { "refScreen": screenNames.Content, "callBackOpenBrowser": this.callBackOpenBrowser.bind(this, item.url, item, index) });
              } else {
                this.callBackOpenBrowser(item.url, item, index);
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
        } else {
          this.setState({ permissionModal: true, isVPNConfigAccepted: false });
        }
      }
      else {
        if (connection.isConnectedFun()) {
          if (this.state.isVPNConfigAccepted || this.state.isVPNOptional) {
            if (item.url) {
              // checking if multiUrl is present for database only
              if (item.multiUrls !== null && item.multiUrls.length > 0 && item.type === staticConfig.database) {
                if (item.multiUrls.length === 1) {
                  this.openContentUrl(item.multiUrls[0].url, false, item, index) // false represent that there are no multi urls OR only one multi url
                }
                else {
                  multiUrlsList = []
                  item.multiUrls.map((multiUrlsitem) => {
                    multiUrlsList.push({ title: multiUrlsitem.resourceGroup.name, onPressFun: this.openContentUrl.bind(this, multiUrlsitem.url, true, item, index) }) // true represent that there are more then one multiUrl
                  })
                  this.setState({ multiUrlsView: true })
                }
              }
              else {
                this.openContentUrl(item.url, false, item, index) // false represent that there are no multi urls OR only one multi url
              }
            }
          } else {
            this.setState({ permissionModal: true, isVPNConfigAccepted: false });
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
    }
  }

  openContentUrl = async (url, isMultiUrl, item, index) => {
    const { navigate } = this.props.navigation;
    if (isMultiUrl) {
      this.setState({ multiUrlsView: false })
      multiUrlsList = []
    }
    if ((varProvider.halfAlertViewShown == null && varProvider.halfAlertViewShown != true) || (varProvider.halfAlertViewShown != true && varProvider.checkIf24HoursPassed)) {
      navigate("BrowserViewAlert", { "refScreen": screenNames.Content, "callBackOpenBrowser": this.callBackOpenBrowser.bind(this, url, item, index) });
    } else {
      this.callBackOpenBrowser(url, item, index)
    }
  }

  callbackAddLink(tempList) {
    homeProvider.insertBookmarkLink(tempList, 0).then(() => { });
  }

  async openBrowserSearch(str, source) {
    Keyboard.dismiss();
    this.drawer?.closeDrawer(); //closed drawer if open from different source item from suggestListComponent
    const { navigate } = this.props.navigation;
    if (source == "MyLOFT" || (varProvider.isUniversalSearchActive && source != varProvider.searchEngine && source != "localSearch")) {
      varProvider.searchUniversalText = str;
      varProvider.isUniversalSearchActive = true
      this.setState({ openUniversalSearch: true })
      this.setState({ isFocused: false })
      messageService.sendMessage(varProvider.searchUniversalTab, str)
      suggestRecentSearchProvider.addSearchKeyword(str);
      analyticsProvider.logUniversalSearchEvent(str);
      analyticsProvider.logSearchKeywordEvent(str, screenNames.Content);
      clickTime = moment().format('hh:mm:ss a');
      isSearchActive = true;
      searchText = str;
      uniTabIndex = null;
    } else if (source == "localSearch" || source == "SuggestedList" || source == "RecentSearch" || source == "VoiceSearch") {
      let filterJson = [
        {
          "active": true,
          "chipTitle": 'Search text: "' + str + '"',
          "value": str,
          "originalSearchText": str
        }
      ];
      filterApply = false;
      searchText = str;
      if (source == "VoiceSearch") {
        varProvider.isLocalSearchActive = true;
      }
      varProvider.isUniversalSearchActive = false;
      this.setState({ isFocused: false, makeSearchInputFocusable: false, openUniversalSearch: false, isTyping: true });
      this.callbackFun(filterJson);
      analyticsProvider.logSearchEvent(str, "ContentList");
      clickTime = moment().format('hh:mm:ss a');
      paginationFlagForSearchEvent = true;
    }
    else {
      if (connection.isConnectedFun() && (this.state.isVPNConfigAccepted || this.state.isVPNOptional)) {
        var isURL = colProvider.isURL(str.toLowerCase());
        if (isURL && varProvider.addressBarEnabled) {
          if ((varProvider.halfAlertViewShown == null && varProvider.halfAlertViewShown != true) || (varProvider.halfAlertViewShown != true && varProvider.checkIf24HoursPassed)) {
            this.onBlur();
            navigate("BrowserViewAlert", { "refScreen": screenNames.Content, "callBackOpenBrowser": this.callBackOpenBrowserFromSearch.bind(this, str, str, source, 'isURL') });
          } else {
            this.callBackOpenBrowserFromSearch(str, str, source, 'isURL');
          }
        } else {
          var url;
          if (varProvider.searchUrl) {
            url = varProvider.searchUrl.replace(/{param}/g, str);
          } else {
            url = config.searchUrl + str;
          }
          if ((varProvider.halfAlertViewShown == null && varProvider.halfAlertViewShown != true) || (varProvider.halfAlertViewShown != true && varProvider.checkIf24HoursPassed)) {
            setTimeout(() => {
              this.onBlur();
              navigate("BrowserViewAlert", { "refScreen": screenNames.Content, "callBackOpenBrowser": this.callBackOpenBrowserFromSearch.bind(this, url, str, source, "searchUrl") });
            }, 500);
          } else {
            this.callBackOpenBrowserFromSearch(url, str, source, 'searchUrl');
          }
        }
      } else {
        varProvider.searchUniversalText = str;
        varProvider.isUniversalSearchActive = true
        this.setState({ openUniversalSearch: true })
        this.setState({ isFocused: false })
        messageService.sendMessage(varProvider.searchUniversalTab, str)
        suggestRecentSearchProvider.addSearchKeyword(str);
        analyticsProvider.logUniversalSearchEvent(str);
        analyticsProvider.logSearchKeywordEvent(str, screenNames.Content);
        clickTime = moment().format('hh:mm:ss a');
        isSearchActive = true;
      }
    }
  }



  logPdfScreenViewEvent(isNavigatingBack) {
    let screenViewJson = {
      "name": isNavigatingBack ? currentType : screenNames.PDFView,
      "previous": isNavigatingBack ? screenNames.PDFView : currentType
    };
    analyticsProvider.logAnalyticsJson("ScreenView", screenViewJson);
  }

  removeFilter() {
    searchText = "";
    var callFun = false;
    var tempFilters = this.state.pubFilters;
    for (var i = 0; i < tempFilters?.length; i++) {
      if (tempFilters[i].active) {
        tempFilters[i].active = false;
        callFun = true;
        break;
      }
    }
    if (callFun)
      this.callbackFun(tempFilters);

    varProvider.isLocalSearchActive = false;
    this.setState({ isFocused: false, makeSearchInputFocusable: false, isMicVisible: true });
  }

  headerOnSubmitEditing() {
    if (searchText)
      if (varProvider.isUniversalSearchActive) {
        this.openBrowserSearch(searchText, "MyLOFT");
        varProvider.isUniversalSearchActive = true;
        varProvider.isLocalSearchActive = false;
      } else {
        this.openBrowserSearch(searchText, "localSearch");
        varProvider.isLocalSearchActive = true;
        varProvider.isUniversalSearchActive = false;
      }
  }

  viewDetails(item, randomNumber) {
    this.setState({ contentDescOpen: true });
    cloneIt = item;
    cloneIt["randomNumber"] = randomNumber;
  }

  favoriteContent(item) {
    if (connection.isConnectedFun()) {
      var action;
      if (item.isFavorite) {
        item.isFavorite = false;
        action = "UNFAVORITE";
      }
      else {
        item.isFavorite = true;
        action = "FAVORITE";
        if (item?.parent && item.type == staticConfig.journal) {
          let eventObj = {
            event_name: "notifyJournalArticle",
            params: {
              name: screenNames.Content
            }
          }
          varProvider.triggerObserver?.next(eventObj)
        }
      }

      var secondArg = false;

      var tempJson = {};
      var contentIds = [];
      var id = item.contentType == staticConfig.customInstituteContent ? item.customInsContentId : item.id
      contentIds.push(id);
      tempJson["contentIds"] = contentIds;
      tempJson["action"] = action;
      tempJson["isFavorite"] = item.isFavorite;
      tempJson["type"] = item.type;
      tempJson["title"] = item.title;
      tempJson["contentType"] = item.contentType;
      tempJson["menuItemId"] = menuItemId;
      tempJson["menuItemType"] = currentType;
      tempJson["menuItemTitle"] = currentTitle;
      if (currentType == staticConfig.favorite || currentType == staticConfig.favoriteLinksFiles && !item.isFavorite) {
        this.removeItem(item);
      }
      if (item.type == staticConfig.file || item.type == staticConfig.link) {
        conProvider.favoriteLiksFilesContentGraph(tempJson, secondArg).then((data) => {
        }).catch((error) => {
        });
      } else {
        conProvider.favoriteContentGraph(tempJson, secondArg).then((data) => {
          // if (item.type == staticConfig.journal && item.isFavorite) {
          //   jaProvider.cacheJournalArticles();
          // }
        }).catch((error) => {
        });
      }
      this.setState({ refresh: !this.state.refresh });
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

  removeItem(item) {
    for (var i = 0; i < contentList.length; i++) {
      if (contentList[i].id == item.id) {
        contentList.splice(i, 1);
        break;
      }
    }
    this.setState({ refresh: !this.state.refresh });
  }

  // to handle scroll pagination to load more content
  handleLoadMore = () => {
    if (contentList.length > pagingCount - 1) {
      if (!noMoreData) {
        if (!isInfiniteOn) {
          this.setState({ footerLoading: true });
          isInfiniteOn = true;
          paginationFlagForSearchEvent = false;
          if (currentType == staticConfig.API) {
            if (tempPubAPIFilter?.page) {
              pageCountApi = pageCountApi + 1
              var tempJsonPage = {
                "isFilter": this.state.isFilter,
                "appliedFilter": this.state.appliedFilter,
                "type": currentType,
                "shouldDelete": "false",
                "menuItemId": menuItemId,
                "page": pageCountApi,
                "isPageAvaibale": tempPubAPIFilter?.page,
                "isLimit": tempPubAPIFilter?.limit,
                "first": pagingCount,
                "isKeyword": tempPubAPIFilter?.keyword
              }
              this.loadContentList(tempJsonPage);
            } else {
              var skipCount = contentList.length;
              var tempJsonOffset = {
                "isFilter": this.state.isFilter,
                "appliedFilter": this.state.appliedFilter,
                "skip": skipCount,
                "first": pagingCount,
                "type": currentType,
                "shouldDelete": "false",
                "menuItemId": menuItemId,
                "isPageAvaibale": false,
                "isKeyword": tempPubAPIFilter?.keyword
              }
              this.loadContentList(tempJsonOffset);
            }

          } else {
            var skipCount = contentList.length;
            var tempJson = {
              "isFilter": this.state.isFilter,
              "appliedFilter": this.state.appliedFilter,
              "skip": skipCount,
              "first": pagingCount,
              "type": currentType,
              "shouldDelete": "false",
              "menuItemId": menuItemId,
              "orderBy": selectedSortValue == 2 ? (currentType == staticConfig.customInstituteContent || currentType == staticConfig.customLink ? staticConfig.TITLE_ASC : staticConfig.LIBTITLE_ASC) : staticConfig.CREATEDAT_DESC,
              "subjectNames": subjectNames,
              "publisherNames": publisherNames,
              "typeArr": selectedTypeArrName?.length > 0 ? selectedTypeArrName : conProvider.getInitialCurrentTypeArr(currentType),
            }
            this.loadContentList(tempJson);
          }
        }
      }
    } else {
      if (isListFromGraph)
        noMoreData = true;
    }
  };

  closeGuide = () => {
    this.setState({ showGuide: false })
    setProvider.closeGuide("iseResourcesGuideShown");
    preventGuide = false;
  }

  hideModalCallback = () => {
    this.checkIfVPNCreated()
    setTimeout(() => {
      onboardingprovider.modifiedGuideState({ isShown: true, screenName: "Eresources" })
    }, 400);
  }

  callbackVpnInfo() {
    this.setState({ permissionModal: true, isVPNConfigAccepted: false });
  }

  openVpnInfo() {
    const { navigate } = this.props.navigation;
    navigate('VpnInfo', { "isModal": true, "shouldShowDNSSetting": false, "callbackVpnInfo": this.callbackVpnInfo, "refScreen": screenNames.Content });
  }

  renderFooter = () => {
    if (!this.state.footerLoading) return null;

    return (
      <View style={styles.loaderIndicator}>
        <LoadingView />
      </View>
    );
  };

  renderFilterItem = ({ item }) => {
    return (
      <TouchableOpacity activeOpacity={0.8}
        onPress={() => this.removeAppliedTopFilter(item)}
        style={styles.chipWrapper}>
        <Text style={[CommonFontStyles.subTitle2_medium, styles.chipText]}>{item.title}</Text>
        <View style={styles.chipIconWrapper} >
          <CustomIcons name={'icon-cross-circle-fill'}
            style={[styles.iconOutlined]}
          />
        </View>
      </TouchableOpacity>)

  }


  renderEmpty = () => {
    var imagePath, isButton, buttonText, buttonFunction, title, text = ""
    if (currentType == staticConfig.favorite) {
      imagePath = imageJson.fav_content_empty;
      title = this.state.isFilter ? translate("FAV_FILTER_EMPTY") : translate("FC_EMPTY");
      text = this.state.isFilter ? translate("FAV_FILTER_EMPTY_DATA") : translate("FC_EMPTY_DATA1");
      isButton = true
      buttonText = translate("VIEW_MORE")
      buttonFunction = this.openMenu;
    } else if (currentType == staticConfig.favoriteLinksFiles) {
      imagePath = imageJson.fav_content_empty;
      title = this.state.isFilter ? translate("FAV_FILTER_EMPTY") : translate("FC_EMPTY");
      text = this.state.isFilter ? translate("FAV_FILTER_EMPTY_DATA") : translate("FC_LINKS_EMPTY_DATA1");
      isButton = true
      buttonText = translate("VIEW_MORE")
      buttonFunction = this.openMenu;
      // we have to change this , so i have not included it in en.json
    } else if (currentType == staticConfig.database) {
      imagePath = imageJson.empty_database_content;
      title = this.state.isFilter ? translate("CONTENT_DATABASE_FILTER_EMPTY") : translate("CONTENT_DATABASE_EMPTY");
      text = this.state.isFilter ? translate("CONTENT_DATABASE_FILTER_EMPTY_DATA") : translate("CONTENT_DATABASE_EMPTY_DATA", { currentTitle: currentTitle });
    }
    else if (currentType == staticConfig.journal) {
      imagePath = imageJson.empty_journal_content;
      title = this.state.isFilter ? translate("CONTENT_JOURNAL_FILTER_EMPTY") : translate("CONTENT_JOURNAL_EMPTY");
      text = this.state.isFilter ? translate("CONTENT_JOURNAL_FILTER_EMPTY_DATA") : translate("CONTENT_JOURNAL_EMPTY_DATA", { currentTitle: currentTitle });
    }
    else if (currentType == staticConfig.ebook) {
      imagePath = imageJson.empty_ebook_content;
      title = this.state.isFilter ? translate("CONTENT_EBOOK_FILTER_EMPTY") : translate("CONTENT_EBOOK_EMPTY");
      text = this.state.isFilter ? translate("CONTENT_EBOOK_FILTER_EMPTY_DATA") : translate("CONTENT_EBOOK_EMPTY_DATA", { currentTitle: currentTitle });
    }
    else if (currentType == staticConfig.customInstituteContent) {
      imagePath = imageJson.empty_content;
      title = this.state.isFilter ? translate("CONTENT_CUSTOMINSCON_FILTER_EMPTY") : translate("CONTENT_CUSTOMINSCON_EMPTY")
      text = this.state.isFilter ? translate("CONTENT_CUSTOMINSCON_FILTER_EMPTY_DATA") : translate("CONTENT_CUSTOMINSCON_EMPTY_DATA", { currentTitle: currentTitle })
    }
    else if (currentType == staticConfig.customLink) {
      imagePath = imageJson.empty_content;
      title = this.state.isFilter ? translate("CONTENT_CUSTOMLINK_FILTER_EMPTY") : translate("CONTENT_CUSTOMLINK_EMPTY")
      text = this.state.isFilter ? translate("CONTENT_CUSTOMLINK_FILTER_EMPTY_DATA") : translate("CONTENT_CUSTOMLINK_EMPTY_DATA", { currentTitle: currentTitle })
    }
    else if (currentType == staticConfig.filtered) {
      imagePath = imageJson.empty_content;
      title = this.state.isFilter ? translate("CONTENT_FILTERED_FILTER_EMPTY") : translate("CONTENT_FILTERED_EMPTY")
      text = this.state.isFilter ? translate("CONTENT_FILTERED_FILTER_EMPTY_DATA") : translate("CONTENT_FILTERED_EMPTY_DATA", { currentTitle: currentTitle })
    }
    else if (currentType == staticConfig.API) {
      imagePath = imageJson.empty_content;
      title = translate("CONTENT_APITYPE_EMPTY")
      text = this.state.isFilter ? translate("CONTENT_APITYPE_EMPTY_DATA") : translate("CONTENT_APITYPE_FILTERED_EMPTY_DATA", { currentTitle: currentTitle })
    }
    return (
      <View>
        {this.state.errorLoading ?
          <EmptyScreen
            imagePath={graphError && graphError === "ACCESSDENIED" ? imageJson.img_mobile_access_denied : graphError && graphError === "ACCESSDENIED_USER_CATEGORY_NOERESOURCES_ALLOWED" ? imageJson.content_access_restrict : graphError && graphError.success == undefined ? imageJson.httpError_img : imageJson.something_wrong_here}
            Title={graphError && graphError === "ACCESSDENIED" ? translate("ACCESS_DENIED") : graphError && graphError === "ACCESSDENIED_USER_CATEGORY_NOERESOURCES_ALLOWED" ? translate("CONTENT_NOT_AVAILABLE") : graphError ? graphError.shortDesc : translate("TECHNICAL_EMPTY")}
            Text={graphError && graphError === "ACCESSDENIED" ? translate("TECHNICAL_EMPTY_DATA1") : graphError && graphError === "ACCESSDENIED_USER_CATEGORY_NOERESOURCES_ALLOWED" ? translate("EXPIPRE_CONTENT") : graphError ? graphError.desc : translate("TECHNICAL_EMPTY_DATA1")}
            subTitle={graphError && graphError === "ACCESSDENIED_USER_CATEGORY_NOERESOURCES_ALLOWED" ? translate("NO_CONTENT_TO_ACCESS") : ""}
            isButton={graphError && (graphError === "ACCESSDENIED" || graphError === "ACCESSDENIED_USER_CATEGORY_NOERESOURCES_ALLOWED") ? false : true}
            buttonText={translate("SU_EMPTY")}
            buttonCallback={this.buttonCallback}
          />
          :
          this.state.isFilter ?
            <View>
              <EmptyScreen
                imagePath={imageJson.no_search_result}
                Title={title}
                Text={text}
              />
            </View>
            :
            <View>
              <EmptyScreen
                imagePath={imagePath}
                Title={title}
                Text={text}
                isButton={isButton}
                buttonText={buttonText}
                buttonCallback={buttonFunction}
              />
            </View>
        }
      </View>
    );
  }

  renderEmptyDrawer = () => {
    return (
      <View>
        {!this.state.errorLoading ?
          <View style={styles.loaderIndicator}>
            <Text style={[CommonFontStyles.header1_bold]}>{translate("BIBLIO_FAILED")}</Text>
          </View>
          :
          <View style={styles.loaderIndicator}>
            <LoadingView />
          </View>
        }
      </View>
    );
  }

  downloadFromLink = (item, retry, index) => {
    const { navigate } = this.props.navigation;
    this.setState({ isLinkLoading: true });
    conProvider.getDownloadURlFromS3(item).then((url) => {
      this.setState({ isLinkLoading: false });
      searchText = "";
      varProvider.isUniversalSearchActive = false;
      this.setState({ isFocused: false, openUniversalSearch: false })
      let sendSourceAnalytic = currentTitle === translate("FAVOURITES") ? screenNames.favEResourceSection : screenNames.eresourceSection;
      analyticsProvider.logContentOpenEvent(staticConfig.internal, item, sendSourceAnalytic);
      analyticsProvider.logOpenEResourcePostHogEvent(currentTitle == translate("FAVOURITES") ? 'Favourites' : "eResources", item, index, currentTitle, currentType, menuItemId)
      navigate('BrowserView', { "url": url, "refScreen": varProvider.currentScreen });
    }).catch((error) => {
      if (retry) {
        this.downloadFromLink(item, false)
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

  checkS3Url = (item, index, imageindex) => {
    varProvider.contentClicked = true;
    if (this.state.isVPNConfigAccepted || this.state.isVPNOptional) {
      if (item.url.includes("s3://")) {
        this.downloadFromLink(item, true, index)
      } else {
        this.checkExternalAlert(item, index, imageindex)
      }
    }
    else {
      this.setState({ permissionModal: true, isVPNConfigAccepted: false });
    }
  }

  _renderContentCard = ({ item, index }) => {
    if (contentList.length > 0) {
      if (index % 20 == 0) {
        imageindex = 1
      } else {
        imageindex++;
      }
    }
    return (
      <ContentList
        type={(item.type == staticConfig.link && item.url?.includes("s3://") || item.type == staticConfig.file) ? staticConfig.file : item.type}
        currentType={currentType}
        isVPNConfigAccepted={this.state.isVPNConfigAccepted || this.state.isVPNOptional}
        data={item}
        openContent={(item.type == staticConfig.file || item.type == staticConfig.link) ? this.checkS3Url.bind(this, item, index, imageindex) : this.checkExternalAlert.bind(this, item, index, imageindex)}
        favoriteContent={this.favoriteContent}
        viewDetails={this.viewDetails}
        isCardViewContent={this.state.isCardView}
        randomNumber={imageindex}
        searchText={searchText}
      />
    )

  }

  closeHideMultiUrlModal = () => {
    multiUrlsList = []
    this.setState({ multiUrlsView: false });
  }

  contentDescClose = (url) => { //if content desc contains any url then open browser else dismiss
    this.setState({ contentDescOpen: false });
    if (url) {
      if (!url.includes(env.DEEPLINK_URL)) {
        const { navigate } = this.props.navigation;
        navigate("BrowserView", { "url": url, "refScreen": varProvider.currentScreen });
      }
    }
  }

  keyExtractor = (item) => item.id + item.title;
  keyExtractorTypeList = (item, index) => item.id + String(index);

  scrollHandler = (flag) => {
    this.setState({ scroll: flag })
  }

  renderMenuItem = ({ item }) => {
    return (
      item.type !== staticConfig.favorite && item.type !== staticConfig.favoriteLinksFiles &&
      <View key={item.id}>
        <TouchableOpacity
          activeOpacity={0.7}
          style={drawerStyles.menuItem}
          onPress={() => this.menuItemPress(item, true)}>
          <View style={drawerStyles.menuLeftIconView}>
            <CustomIcons style={[drawerStyles.menuLeftIcon, item.active && drawerStyles.menuLeftIconActive, { opacity: this.state.isConnected ? 1 : 0.5 }]} name={item.iconName} />
          </View>
          <Text style={[CommonFontStyles.header3_regular, drawerStyles.menuItemText, item.active && drawerStyles.menuItemTextDefault, { opacity: this.state.isConnected ? 1 : 0.5 }]}>
            {item.title}
          </Text>
          {item.childMenuItems.length >= 1 &&
            <TouchableOpacity
              activeOpacity={0.7}
              hitSlop={moderateScale(10)}
              onPress={() => this.expandCollapseMenu(item)}>
              <CustomIcons style={item.active ? drawerStyles.arrowIconActive : drawerStyles.arrowIcon} name={item.isExpanded ? "icon-up-line" : "icon-down-line"} />
            </TouchableOpacity>
          }
        </TouchableOpacity>
        {item.isExpanded && item.childMenuItems.length >= 1 && item.childMenuItems.map((item) =>
          <View key={item.id}>
            <TouchableOpacity
              activeOpacity={0.7}
              style={drawerStyles.menuItem}
              onPress={() => this.menuItemPress(item, true)}
            >
              <Text style={[CommonFontStyles.header3_regular, drawerStyles.childMenuItemText, item.active && drawerStyles.menuItemTextDefault, { opacity: this.state.isConnected ? 1 : 0.5 }]}>
                {item.title}
              </Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    )
  }

  getSearchText(e) {
    if (e) {
      var text = e.trim();
      searchText = text;
      if (text.length != 0) {
        this.setState({ isTyping: true });
      }
    } else {
      searchText = "";
      this.setState({ isTyping: false });
    }
  }
  setSearchInputValue(item) {
    this.getSearchText(item);
  }

  onFocus() {
    this.setState({ isFocused: true, makeSearchInputFocusable: true, isMicVisible: false })
  }

  onBlur() {
    searchText = "";
    this.setState({ isFocused: false, makeSearchInputFocusable: false, isMicVisible: true, openUniversalSearch: false });
    varProvider.isUniversalSearchActive = false;
    varProvider.isLocalSearchActive = false;
    varProvider.isFromUniversalSearch = false;
    this.removeFilter();
  }

  async proceedWithVPNPermission(vpnFlag) {
    this.setState({ isVPNConfigAccepted: vpnFlag });
  }

  clearParams() {
    const { params } = this.props.route;
    if (params != undefined && params?.contentType != "") {
      params.contentType = "";
      params.menuItemId = "";
      params.cTitle = "";
      params.searchText = "";
      params.filtervalue = "";
    }
  }

  closeCallbackForUniversal = () => {
    this.isFocused();
  }

  expandCollapseMenu(item) {
    if (item) {
      item.isExpanded = !item.isExpanded;
      this.setState({ refreshTypes: !this.state.refreshTypes });
    }
  }

  menuItemPress(item, isClicked, fromDeepLink) {
    if (item) {
      isFromDeepLink = false;
      if (!isFromDeepLink) {
        isFilterDeeplink = false;
      }
      paginationFlagForSearchEvent = true;
      pageCountApi = 1;
      imageindex = 0;
      this.clearParams(); //clear params for deeplink when using other menu item press to avoid re render deeplink tab issue
      ((item?.containsContent)) && this.drawer?.closeDrawer();
      if (connection.isConnectedFun()) {
        if (item.containsContent) {
          if (fromDeepLink) {
            this.updateTempList(typeList, item, true)
          } else {
            this.updateTempList(typeList, item)
            this.singleItemId = "" // clear single item id deeplink params when menu itempress click from drawer
          }
          currentTitle = item.title;
          parentTitle = item.parentTitle;
          currentType = item.type;   // changed title to type
          menuItemId = item.id; // added currentTiTle to display correct name on top of the content screen when menuitem is pressed
          if (item.type == staticConfig.API) {
            let isSearchable;
            if (typeof item?.pubApiFilter === 'string') {
              isSearchable = JSON.parse(item?.pubApiFilter)
            } else {
              isSearchable = item?.pubApiFilter
            }
            isKeywordSearchAvailable = isSearchable?.keyword
            tempPubAPIFilter = isSearchable;
          }
          else {
            isKeywordSearchAvailable = true
          }

          if (isClicked) {
            this.logScreenViewEvent(false);
            analyticsProvider.logPosthogAnalyticsScreenJson(currentType, { "menuName": item.title })
          }
          var tempFilters = this.state.pubFilters;
          this.setState({ refreshTypes: !this.state.refreshTypes });
          setTimeout(() => {
            this.currentTypeParams();
            this.callbackFun(tempFilters);
          }, 450)
        } else {
          this.expandCollapseMenu(item);
        }
      } else {
        let props = {
          IsBottomOffset: true,
          type1: toastProvider.TOAST_ERROR,
          title1: translate("PLEASE_CONNECT")
        }
        toastProvider.show(props);
      }
      //observe menu item press event in header search component
      (!fromDeepLink) && this.onBlur();
      filterList = [];
    }
  }

  async currentTypeParams() {
    if (!isFilterDeeplink) {
      subjectNames = [];
      publisherNames = [];
      selectedTypeArrName = [];
      this.getFacetsForContent(true);
    }
  }

  getFacetsForContent(defaultTypeArraySend) {
    if (currentType != staticConfig.favorite && currentType != staticConfig.favoriteLinksFiles && currentType != staticConfig.API) {
      if (this.state.isVPNConfigAccepted || this.state.isVPNOptional) {
        let hasData = 0;
        let typeArraySelected = defaultTypeArraySend ? conProvider.getFacetsType(currentType) : selectedTypeArrName;
        if (publisherNames?.length > 0) hasData++;
        if (selectedTypeArrName?.length > 0) hasData++;
        if (subjectNames?.length > 0) hasData++;
        let tempJson = {
          "isFrom": screenNames.Content,
          "menuItemId": menuItemId,
          "facetsType": conProvider.getFacetsType(currentType),
          "type": conProvider.getInitialCurrentTypeArr(currentType),
          "subjectName": subjectNames,
          "publisherName": publisherNames,
          "first": config.facetPagingCount,
          "skip": 0,
          "keyword": searchText
        }
        conProvider.getFacetsForContent(tempJson).then((data) => {
          const dataArray = conProvider.createDataArray(data.facets, subjectNames, publisherNames, typeArraySelected);
          facetsList = dataArray;
          newFacetLst = dataArray;
          setTimeout(() => {
            onboardingprovider.modifiedGuideState({ isShown: true, screenName: "Eresources" })
          }, 200);
        })
      }
    }
  }

  updateTempList = (typeList, item, expandActiveItem) => {
    if (typeList) {
      var result = false;
      for (var i = 0; i < typeList.length; i++) {
        if (typeList[i].childMenuItems?.length > 0) {
          result = this.updateTempList(typeList[i].childMenuItems, item)
          if (result || typeList[i].id === item.id) {
            typeList[i].active = typeList[i].containsContent || result ? true : false
            if (expandActiveItem)
              typeList[i].isExpanded = expandActiveItem
          }
          else {
            typeList[i].active = false
            typeList[i].isExpanded = false
          }
        }
        else if (typeList[i].id === item.id) {
          typeList[i].active = true
          result = true
          parentTitle = typeList[i].parentTitle;
          if (item.type === staticConfig.API) {
            let isSearchable;
            if (typeof item?.pubApiFilter === 'string') {
              isSearchable = JSON.parse(item?.pubApiFilter)
            } else {
              isSearchable = item?.pubApiFilter
            }
            isKeywordSearchAvailable = isSearchable?.keyword
            tempPubAPIFilter = isSearchable;
          }
          else {
            isKeywordSearchAvailable = true
          }
        }
        else {
          typeList[i].active = false
          typeList[i].isExpanded = false
        }
      }
      return result;
    }
  }

  openCloseDrawer = (value) => { this.setState({ drawerOpen: value }) }

  render() {
    var renderFavFooter = typeList?.length > 0 &&
      <>
        <TouchableOpacity
          activeOpacity={0.7}
          style={drawerStyles.menuItem}
          onPress={() => this.menuItemPress(typeList[favIndex], true)}>
          <View style={drawerStyles.menuLeftIconView}>
            <CustomIcons style={[drawerStyles.menuLeftIcon, typeList[favIndex]?.active && drawerStyles.menuLeftIconActive]} name={typeList[favIndex]?.active ? "icon-heart-fill" : "icon-heart-line"} />
          </View>
          <Text style={[CommonFontStyles.header3_regular, drawerStyles.menuItemText, typeList[favIndex]?.active && drawerStyles.menuItemTextDefault]}>{translate("FAVOURITES")}</Text>
          <CustomIcons style={typeList[favIndex]?.active ? drawerStyles.arrowIconActive : drawerStyles.arrowIcon} name={typeList[favIndex]?.isExpanded ? "icon-up-line" : "icon-down-line"} />
        </TouchableOpacity>
        {
          typeList[favIndex]?.isExpanded && typeList[favIndex]?.childMenuItems.map((item) =>
            <TouchableOpacity
              activeOpacity={0.7}
              style={drawerStyles.menuItem}
              onPress={() => this.menuItemPress(item, true)}>
              <Text style={[CommonFontStyles.header3_regular, drawerStyles.childMenuItemText, item.active && drawerStyles.menuItemTextDefault, { opacity: this.state.isConnected ? 1 : 0.5 }]}>
                {item.title}
              </Text>
            </TouchableOpacity>
          )
        }
      </>;

    var menu =
      <View style={drawerStyles.headerDrawerContainer}>
        <View style={[styles.rowCenter, drawerStyles.drawerTopContainer]}>
          <TouchableOpacity hitSlop={styles.hitSlop} activeOpacity={0.7} style={styles.rowCenter} onPress={() => this.drawer?.closeDrawer()}>
            <View style={styles.newMenuButtonContainer}>
              <CustomIcons style={styles.newMenuButtonIcon} name="icon-eresources-line" />
            </View>
            <CustomIcons style={styles.menuArrowButtonIcon} name="icon-right-line" />
          </TouchableOpacity>
          <View style={styles.newHeaderLeftButtonView}>
            <Text style={[CommonFontStyles.header2_semiBold, styles.newHeaderLeftButtonText]} numberOfLines={1}>{translate("ERESOURCES_TITLE")}</Text>
          </View>
          {
            showReprintDesk &&
            <TouchableOpacity activeOpacity={0.5} disabled={!connection.isConnected} style={styles.newHeaderSecondRightButtonView} onPress={() => this.gotoOrderList()}>
              <CustomIcons style={[styles.newHeaderRightButtonIcon, styles.marginStartTopBtn, (!connection.isConnected) && { color: EStyleSheet.value('$stroke2') }]} name={"icon-order-line"} />
            </TouchableOpacity>
          }
        </View>
        {
          this.state.isMenuItemLoading ?
            <View style={styles.loaderView}>
              <LoadingView />
            </View>
            :
            <FlatList
              bounces={false}
              data={typeList}
              ListHeaderComponent={renderFavFooter}
              extraData={this.state}
              keyExtractor={this.keyExtractorTypeList}
              style={drawerStyles.contentListFooterComponent}
              contentContainerStyle={drawerStyles.collectionMenuListView}
              ListEmptyComponent={this.renderEmptyDrawer}
              renderItem={this.renderMenuItem}
            />
        }
      </View >
    var headerBar =
      <View style={styles.newHeaderContainer}>
        <View style={styles.newTopHeaderContainer}>
          <Tooltip
            topAdjustment={Platform.OS === 'android' ? -StatusBar.currentHeight : 0}
            isVisible={this.state.showContentGuide}
            useReactNativeModal={true}
            animationType
            showChildInTooltip={false}
            disableShadow={true}
            backgroundColor="transparent"
            closeOnBackgroundInteraction={false}
            onDismiss={() => {
              this.callBacktoDissmiss("showContent")
            }}
            // closeOnContentInteraction={true}
            contentStyle={{
              padding: 0, borderRadius: moderateScale(12),
              width: width - 16,
              left: -16,
              backgroundColor: mixColors(EStyleSheet.value("$secondary"), "#00000010", 0.5),
            }}
            childContentSpacing={6}
            arrowSize={{ width: moderateScale(26), height: moderateScale(12) }}

            arrowStyle={{ marginStart: -16 }}
            content={
              <OnBoardingGuide onClick={() => {
                // setshowPopOver(false);
              }}
                title={translate("CONTENT_TITLE_GUIDE")}
                subtitle={translate("CONTENT_DES_GUIDE")}
                iconName={"icon-eresources-line"}
              />
            }
            placement="bottom"
            onClose={() => {
              this.setState({ showContentGuide: false })
              if (Platform.OS == "android") {
                this.callBacktoDissmiss("showContent")
              }
            }}
          >
            <TouchableOpacity hitSlop={styles.hitSlop} activeOpacity={0.7} style={styles.rowCenter} onPress={() => this.openMenu()}>
              <View style={styles.newMenuButtonContainer}>
                <CustomIcons style={styles.newMenuButtonIcon} name="icon-eresources-line" />
              </View>
            </TouchableOpacity>
          </Tooltip>

          <CustomIcons style={styles.menuArrowButtonIcon} name="icon-right-line" />
          <View style={styles.newHeaderLeftButtonView}>
            <Text style={[CommonFontStyles.header2_semiBold, parentTitle?.length > 0 && { maxWidth: "60%" }, styles.newHeaderLeftButtonText]} numberOfLines={1}>{parentTitle ? parentTitle : currentTitle}</Text>
            {parentTitle?.length > 0 &&
              <>
                <CustomIcons style={styles.menuArrowChildButtonIcon} name="icon-right-line" />
                <Text style={[CommonFontStyles.header2_semiBold, { maxWidth: width > 480 ? "35%" : "30%", }, styles.childLeftButtonText]} ellipsizeMode='tail' numberOfLines={1}>{currentTitle}</Text>
              </>
            }
          </View>
          <View style={styles.newHeaderContainer}>
            {
              showReprintDesk &&
              <TouchableOpacity activeOpacity={0.5} disabled={!connection.isConnected} style={styles.newHeaderSecondRightButtonView} onPress={() => this.gotoOrderList()}>
                <CustomIcons style={[styles.newHeaderRightButtonIcon, styles.marginStartTopBtn, (!connection.isConnected) && { color: EStyleSheet.value('$stroke2') }]} name={"icon-order-line"} />
              </TouchableOpacity>
            }
            {
              (currentType && currentType !== staticConfig.favorite && currentType !== staticConfig.favoriteLinksFiles && currentType !== staticConfig.API && this.singleItemId == "") &&
              <Tooltip
                topAdjustment={Platform.OS === 'android' ? -StatusBar.currentHeight : 0}
                isVisible={this.state.showFilterGuide}
                useReactNativeModal={true}
                animationType
                showChildInTooltip={false}
                disableShadow={true}
                backgroundColor="transparent"
                closeOnBackgroundInteraction={false}
                onDismiss={() => { this.callBacktoDissmiss("showFilter") }}
                // closeOnContentInteraction={true}
                contentStyle={{
                  padding: 0, borderRadius: moderateScale(12),
                  width: width - 16,
                  left: -16,
                  backgroundColor: mixColors(EStyleSheet.value("$secondary"), "#00000010", 0.5),
                }}
                childContentSpacing={6}
                arrowSize={{ width: moderateScale(32), height: moderateScale(10) }}
                arrowStyle={{ marginStart: 8 }}
                content={
                  <OnBoardingGuide onClick={() => {
                    // setshowPopOver(false);
                  }}
                    title={translate("FACETS_TITLE_GUIDE")}
                    subtitle={translate("FACETS_DES_GUIDE")}
                    iconName={"icon-sort-line"}
                  />
                }
                placement="bottom"
                onClose={() => {
                  this.setState({ showFilterGuide: false })
                  if (Platform.OS == "android") {
                    this.callBacktoDissmiss("showFilter")
                  }
                }}
              >
                <TouchableOpacity activeOpacity={0.5} disabled={(this.state.contentLength == 0) || !connection.isConnected} style={styles.newHeaderSecondRightButtonView} onPress={() => this.openEResourceFilter()}>
                  <CustomIcons style={[styles.newHeaderRightButtonIcon, styles.marginStartTopBtn, (this.state.contentLength == 0 || !connection.isConnected) && { color: EStyleSheet.value('$stroke2') }]} name={"icon-sort-line"} />
                </TouchableOpacity>
              </Tooltip>

            }
            <TouchableOpacity activeOpacity={0.5} disabled={this.state.contentLength == 0} style={styles.newHeaderRightButtonView} onPress={() => this.changeView()}>
              <CustomIcons style={[styles.newHeaderRightButtonIcon, styles.marginStartTopBtn, this.state.contentLength == 0 && { color: EStyleSheet.value('$stroke2') }]} name={this.state.isCardView ? "icon-list-line" : "icon-thumbnail-line"} />
            </TouchableOpacity>
          </View>
        </View>
      </View>

    return (
      <>
        <LinearGradient style={styles.mainContainer} colors={colorUtils.LinearBg()} useAngle={true} angle={169}>

          <View style={[styles.drawerMainContainer]}>
            <DrawerLayout
              drawerWidth={width}
              drawerBackgroundColor={EStyleSheet.value("$white")}
              ref={(_drawer) => { this.drawer = _drawer; varProvider.conDrawer = _drawer; }}
              onDrawerClose={() => this.openCloseDrawer(false)}
              onDrawerOpen={() => this.openCloseDrawer(true)}
              drawerPosition={DrawerLayout.positions.Left}
              drawerLockMode={this.state.drawerLockMode}
              renderNavigationView={() => menu}>
              <View style={styles.mainContainer}>
                <GuideView slides={guideImageJson.eResources} screen={"eResources"} showGuide={this.state.showGuide} closeGuide={this.closeGuide} hideCallback={this.hideModalCallback} />

                {/* to hide the header bar when there is any error modal on page*/}
                {!this.state.errorModal && headerBar}
                {/* to render VPN banner */}
                {!this.state.isVPNConfigAccepted && !this.state.openUniversalSearch && !this.state.isFocused &&
                  <UserStatus displayType={"VPN"}
                    openVpnInfo={this.openVpnInfo}
                    permissionModal={this.state.permissionModal}
                    contentClicked={varProvider.contentClicked}
                    proceedWithVPNPermission={this.proceedWithVPNPermission.bind(this)}
                  />
                }
                {
                  this.state.contentLoading ?
                    <ArticleLoader isCard={varProvider.isCardViewContent} />
                    :
                    (!this.state.errorModal && !isBlockedBywebHook) &&
                    <>
                      {filterList?.length > 0 &&
                        <View style={{ backgroundColor: colorUtils.hexToRgbA(EStyleSheet.value('$text2'), 0.03), padding: moderateScale(1) }}>
                          <View style={{ marginVertical: moderateScale(8), flexDirection: 'row', justifyContent: 'space-between', marginHorizontal: moderateScale(16) }}>
                            <Text style={[CommonFontStyles.subTitle1_bold, styles.appliedFilterText]}>{translate('APPLIED_FILTER')}</Text>
                            <TouchableOpacity activeOpacity={0.8} onPress={() => this.removeAllFilters()}>
                              <Text style={[CommonFontStyles.subTitle1_bold, styles.clearAllText]}>{translate('CLEAR_ALL')}</Text>
                            </TouchableOpacity>
                          </View>
                          <FlatList
                            horizontal
                            style={styles.chipsContainer}
                            contentContainerStyle={styles.chipsSubContainer}
                            data={filterList}
                            showsHorizontalScrollIndicator={false}
                            renderItem={this.renderFilterItem} />
                        </View>
                      }
                      <View style={[styles.mainContainer, filterList?.length > 0 && styles.filterListStyle]}>
                        <FlatList
                          bounces={contentList.length == 0 ? false : true}
                          contentContainerStyle={[
                            contentList.length == 0 && styles.containerStyle,
                            varProvider.isAiChatbotEnabled && styles.bottomPaddingList
                          ]}
                          data={contentList}
                          extraData={this.state.refresh}
                          ListFooterComponent={this.renderFooter}
                          ListEmptyComponent={this.renderEmpty}
                          onEndReached={this.handleLoadMore}
                          onEndReachedThreshold={0.5}
                          renderItem={this._renderContentCard}
                          keyExtractor={this.keyExtractor}
                          onScrollBeginDrag={() => this.scrollHandler(true)}
                          onMomentumScrollBegin={() => this.scrollHandler(true)}
                          onMomentumScrollEnd={() => this.scrollHandler(false)}
                          onScrollEndDrag={() => this.scrollHandler(false)}
                        />
                      </View>
                    </>
                }

                {
                  (this.state.errorModal || isBlockedBywebHook) &&
                  <EmptyScreen
                    shouldCenter={true}
                    imagePath={isBlockedBywebHook ? imageJson.mem_blocked : imagePath}
                    Title={isBlockedBywebHook ? translate("MEMBERSHIP_BLOCKED") : statusTitle}
                    Text={isBlockedBywebHook ? webHookMessage : msg}
                  />
                }
                {this.state.contentDescOpen ?
                  <ContentDesc
                    articleItem={cloneIt}
                    closeCallback={this.contentDescClose}
                  /> : null
                }
                {this.state.multiUrlsView ?
                  <MultiUrl
                    articleItem={cloneIt}
                    closeCallback={this.closeHideMultiUrlModal}
                    multiUrlsList={multiUrlsList}
                  /> : null
                }
                <Modal
                  animationIn="zoomInUp"
                  animationOut="zoomOut"
                  backdropOpacity={0.5}
                  useNativeDriver={true}
                  hideModalContentWhileAnimating={true}
                  supportedOrientations={['portrait', 'landscape']}
                  isVisible={this.state.isLinkLoading}
                >
                  <View style={styles.switchLoadingView}>
                    <ActivityIndicator size='large' color={Platform.OS === 'android' ? EStyleSheet.value("$skyBlue") : EStyleSheet.value("$text5")} />
                  </View>
                </Modal>
              </View>

            </DrawerLayout>

          </View>
        </LinearGradient>

        {/* to render list of suggested keywords/words for typed keywords */}
        {
          this.state.isFocused &&
          <SuggestRecentSearchComponent
            currentTitle={currentTitle}
            searchText={searchText}
            setSearchInputValue={this.setSearchInputValue.bind(this)}
            isVPNConfigAccepted={this.state.isVPNConfigAccepted}
            isVPNOptional={this.state.isVPNOptional}
            isTyping={this.state.isTyping}
            addBookmarkMode={false}
            openBrowserSearch={(str, source) => this.openBrowserSearch(str, source)}
            isKeywordSearchAvailable={isKeywordSearchAvailable}
            isDefaultSearchActive={varProvider.isDefaultSearchActive}
            fromHome={false}
          />
        }
        {this.state.openUniversalSearch && _UniversalSearch({ clickTime, "isSearchActive": isSearchActive, "searchText": searchText, "isVPNConfigAccepted": this.state.isVPNConfigAccepted, "refScreen": 'eResources', "closeCallbackForActiveModal": this.closeCallbackForUniversal, "tabIndDeepLink": uniTabIndex })}
        <HeaderComponent
          badgeCount={this.state.badgeCount}
          searchText={searchText}
          isMicVisible={this.state.isMicVisible}
          makeSearchInputFocusable={this.state.makeSearchInputFocusable}
          screenName={screenNames.Eresources}
          onPressProfileInstitute={() => {
            this.props.navigation.navigate('ProfileInstitute', { refScreen: screenNames.Content })
          }}
          onPressArticleNotifier={() => {
            this.props.navigation.navigate('ArticleNotifier', { "url": "", "refScreen": screenNames.Content });
          }}
          isVPNConfigAccepted={this.state.isVPNConfigAccepted}
          isVPNOptional={this.state.isVPNOptional}
          onFocus={() => this.onFocus()}
          onBlur={() => this.onBlur()}
          onChangeText={(text) => this.getSearchText(text)}
          onSubmitEditing={() => this.headerOnSubmitEditing()}
          overrideLogoUrl={varProvider.overrideLogoUrl}
          logoUrl={varProvider.logoUrl}
          navigation={this.props.navigation}
          openBrowserSearch={(str, source) => this.openBrowserSearch(str, source)}
          shakeVpnDialogue={() => {
            varProvider.contentClicked = true;
          }}
          isSugestedSearchActive={this.state.isFocused}
          isKeywordSearchAvailable={isKeywordSearchAvailable}
          currentTitle={currentTitle}
          logoWidth={varProvider.logoWidth}
          logoContainerWidth={varProvider.logoContainerWidth}
          islogoContainerTransparent={varProvider.isLogoContainerTransparent}
          showNotifierGuide={this.state.showNotifierGuide}
          callBacktoDissmiss={this.callBacktoDissmiss.bind(this)}
        />

        {
          this.state.isFilterModalHidden &&
          <EResourceFilters
            oldFacetsList={facetsList}
            newFacetLst={newFacetLst}
            typeArrName={selectedTypeArrName}
            publisherName={publisherNames}
            subjectName={subjectNames}
            sortEResource={this.sortEResource}
            selectedSortValue={selectedSortValue}
            menuItemId={menuItemId}
            menuName={currentTitle}
            currentType={currentType}
            isHidden={this.state.isFilterModalHidden}
            isFrom={staticConfig.eResources}
            searchText={searchText}
            closeCallback={this.closeEResourceFilter}
          />
        }
        {(varProvider.isAiChatbotEnabled && !varProvider.isUniversalSearchActive && !this.state.isFocused) &&
          <View>
            <AIChatBotComponent scroll={this.state.scroll} />
          </View>
        }
      </>
    );
  }
}