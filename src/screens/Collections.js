import React from 'react';
import { FlatList, Platform, Text, View, Dimensions, TouchableOpacity, Image, Keyboard, BackHandler, StatusBar } from 'react-native';
import styles from '../styles/Collections';
import drawerStyles from '../styles/DrawerMenu';
import CustomIcons from '../components/CustomIcon';
import EmptyScreen from '../components/EmptyScreen';
import { moderateScale } from '../utils/Scaling';
import EStyleSheet from 'react-native-extended-stylesheet';
import * as colProvider from '../utils/ColProvider';
import * as conProvider from '../utils/ConProvider';
import * as apiProvider from '../utils/ApiProvider';
import * as varProvider from '../utils/VarProvider';
import * as homeProvider from '../utils/HomeProvider';
import * as analyticsProvider from '../utils/AnalyticsProvider';
import * as setProvider from '../utils/SetProvider';
import * as toastProvider from '../utils/ToastProvider';
import * as notProvider from '../utils/NotProvider';
import * as  suggestRecentSearchProvider from '../utils/SuggestRecentSearchProvider';
import VPNModule from '../components/VPNModule';
import screenNames from '../config/screenNames';
import * as connection from '../utils/Connection';
import config from '../config/config';
import DrawerLayout from 'react-native-drawer-layout';
import { translate } from '../locales/i18n';
import RNFetchBlob from 'rn-fetch-blob';
import * as MD5 from '../utils/MD5';
import humanize from 'tiny-human-time';
import MVMyloftPDFViewerNativeModuleIos from '../components/MVMyloftPDFViewerNativeModule.ios';
import ArticleLoader from '../components/ArticleLoader';
import LinearGradient from 'react-native-linear-gradient';
import AsyncStorage from '@react-native-async-storage/async-storage';
import staticConfig from '../config/staticConfig';
import imageJson from '../config/imageJson';
import guideImageJson from '../config/guideImageJson';
import GuideView from '../components/GuideView';
import TagBottomSheet from '../components/ArticleCard/TagBottomSheet';
import EditTitle from '../components/EditTitle/index';
import * as onboardingprovider from '../utils/OnBoardingProvider'
import CollectionActionSheet from '../components/CollectionActionSheet/index';
import { CommonFontStyles } from '../fonts';
import AddEditCollection from '../components/AddEditDeleteCollection/index';
import TextBox from '../components/TextBox';
import AppButton from '../components/UtilsButton/AppButton';
import HideKeyboard from '../utils/HideKeyboard';
import HeaderComponent from '../components/HeaderComponent/HeaderComponent';
import SuggestRecentSearchComponent from '../components/SuggestRecentSearchComponent';
import NativeReachabilityModule from '../components/NativeReachabilityModule';
import { _UniversalSearch } from '../config/router';
import { messageService } from '../utils/MsgService';
import ArticleCardView from '../components/ArticleCardView';
import ArticleList from '../components/ArticleList/index';
import LoadingView from '../utils/Loader';
import CustomBottomModal from '../components/CustomBottomModal';
import * as colorUtils from '../utils/colorUtils';
import moment from 'moment';
import posthogEvents from '../config/posthogEvents';
import Tooltip from 'react-native-walkthrough-tooltip';
import OnBoardingGuide, { mixColors } from '../components/OnBoardingGuide';
import Orientation from 'react-native-orientation-locker';
import { isTablet } from 'react-native-device-info';
import AIChatBotComponent from '../components/AIChatBotComponent';
import CiteSavedArticle from '../components/CiteSavedArticle';

var asList = [], articleList, collectionList, filteredColList, imagePath, title, text, isLink, links, selectedSortValue = 2;
var checkArrayForModal, localScreenState, preventGuide = true, modalMappingCollection;
var cloneIt, cardWidth, numberOfCards, cardLeftWidth, closeFlag, clickTime, isSearchActive = false, paginationFlagForSearchEvent = true;
var noMoreData, isFirstTime, alreadyLoaded, alreadySubscribed, isInfiniteOn, graphError, searchCol;
var pagingCount = config.articlePagingCount, searchText = "", isEditMode, drawerLockMode, startParentResponderTouch = true, startChildResponderTouch, modalObserver, deepLinkObserver, conVPNObserver, badgeCountObserver, manageTagObserver;
var imageindex = 0, width;
var uniTabIndex;

//need for showing favorite articles in side menu
var favoriteArticles = {
  "id": "favoriteArticles",
  "title": translate("FAVOURITES"),
  "description": "",
  "isDefault": false,
  "active": false
};

export default class Collections extends React.Component {

  constructor(props) {
    super(props);

    this.state = {
      isCardView: varProvider.isCardView,
      articleList: [],
      articleLoading: true,
      articleLength: 0,
      footerLoading: false,
      errorLoading: false,
      asList: [],
      activeFilters: [],
      refreshCollection: false,
      loadHint: false,
      articleType: "",
      showGuide: false,
      drawerOpen: false,
      isMicVisible: true,
      isFocused: false,
      isTyping: false,
      makeSearchInputFocusable: false,
      isVPNConfigAccepted: true,
      isVPNOptional: true,
      openUniversalSearch: false,
      showCollectionGuide: false,
      scroll: false,
      openCloseCitation: false
    };
    localScreenState = "active";
    graphError = "";
    preventGuide = true;
    isEditMode = false;
    drawerLockMode = "unlocked";
    collectionList = [];
    filteredColList = [];
    articleList = [];
    alreadyLoaded = true;
    isInfiniteOn = false;
    uniTabIndex = null;
    if (varProvider.selectedCollectionName == undefined) {
      varProvider.selectedCollectionName = "";
    }

    AsyncStorage.getItem("articleTimestamp").then((value) => {
      if (!value) {
        isFirstTime = true;
      }
    });

    modalMappingCollection = {
      "showCollection": this.showCollection
    };

    //this function is here because it just creates array for action sheet
    this.initActionSheetList();

    this.closeEditTitleModal = this.closeEditTitleModal.bind(this);
    this.closeDeleteArticleModal = this.closeDeleteArticleModal.bind(this);
    this.getEditTitleText = this.getEditTitleText.bind(this);
    this.onSaveEditTitle = this.onSaveEditTitle.bind(this);
    this.onDeleteArticle = this.onDeleteArticle.bind(this);
    this.onOpenWithExternalView = this.onOpenWithExternalView.bind(this);
    this.callbackFun = this.callbackFun.bind(this);
    this.callbackAddTag = this.callbackAddTag.bind(this);
    this.callbackDeleteArticle = this.callbackDeleteArticle.bind(this);
    this.callbackRead = this.callbackRead.bind(this);
    this.buttonCallback = this.buttonCallback.bind(this);
    this.setDefaultCollection = this.setDefaultCollection.bind(this);
    this.closeAddCollectionModal = this.closeAddCollectionModal.bind(this);
    this.onSaveAddCollection = this.onSaveAddCollection.bind(this);
    this.getAddCollectionText = this.getAddCollectionText.bind(this);
    this.closeEditTitleCollectionModal = this.closeEditTitleCollectionModal.bind(this);
    this.getEditTitleCollectionText = this.getEditTitleCollectionText.bind(this);
    this.onSaveEditTitleCollection = this.onSaveEditTitleCollection.bind(this);
    this.closeDeleteCollectionModal = this.closeDeleteCollectionModal.bind(this);
    this.onDeleteCollection = this.onDeleteCollection.bind(this);
    this.closeEditMode = this.closeEditMode.bind(this);
    this.selectColAndLoadArticle = this.selectColAndLoadArticle.bind(this);
    this.favoriteArticle = this.favoriteArticle.bind(this);
    this.openModal = this.openModal.bind(this);
    this.initMaxHeight = this.initMaxHeight.bind(this);
    this.addTags = this.addTags.bind(this);
    width = Dimensions.get('window').width;
  }

  componentDidMount() {
    BackHandler.addEventListener('hardwareBackPress', this.handleBackPress);
    Orientation.addDeviceOrientationListener(this._onOrientationDidChange);
    varProvider.currentScreen = screenNames.Collections;
    this.loadCollectionList();

    this.initMaxHeight();
    this.dimensionEventListner = Dimensions.addEventListener("change", this.initMaxHeight);

    setProvider.showGuide("isCollectionsGuideShown", screenNames.Collections).then((res) => {
      if (res) {
        this.setState({ showGuide: true });
      }
      else {
        this.checkIfVPNCreated();
        preventGuide = false;
        onboardingprovider.modifiedGuideState({ isShown: true, screenName: screenNames.Collections })
      }
    })

    //this observer is for manage tag screen , edit -delete tags from manage tag will reflect in collection screen
    manageTagObserver = varProvider.manageTagObserver.subscribe((resJson) => {
      // console.log("manageTagObserver:-->", resJson?.isUpdatedManageTag);
      if (resJson?.isUpdatedManageTag)
        this.loadArticleList();
    });

    varProvider.connectionObserver.subscribe(() => {
      asList[2].isGrayedOut = connection.isConnectedFun() ? false : true
      this.setState({
        isConnected: connection.isConnectedFun(),
        asList: asList,
      });
    });
    deepLinkObserver = varProvider.deepLinkObserver.subscribe((resJson) => {
      try {
        if (resJson?.params?.screen == screenNames.Collections) {
          //console.log("deepLinkObserver", resJson);
          this.drawer?.closeDrawer();
          if (resJson.params.searchTxt) {
            uniTabIndex = resJson?.params?.uniTabIndex
            this.openBrowserSearch(resJson.params.searchTxt, "MyLOFT")
          } else {
            var tempFilters = this.state.activeFilters;
            for (var i = 0; i < tempFilters.length; i++) {
              tempFilters[i].active = false;
            }
            this.isFocused(resJson);
            resJson = "";
          }
        }
      } catch (error) {
        // console.log("deepLinkObserver collection error", error);
      }
    })

    checkArrayForModal = varProvider.checkArrayForModal?.subscribe((data) => {
      if (data.isBackground) {
        this.forceGuideState(true)
      } else if (data.hideGuide) {
        if (data.fromScreen == screenNames.Collections) {
          // do nothing
        }
        else {
          this.forceGuideState(false)
          localScreenState = "background"
        }
      } else {
        let pri = null
        for (let i = 0; i < varProvider.onBoardingHomeGuideVar.length; i++) {
          const guide = varProvider.onBoardingHomeGuideVar[i];
          if (pri == null || pri == guide.priority) {
            if (guide.id == "showCollection") {
              if (guide.screenName === varProvider.activeScreen && !preventGuide && !this.state.isFocused) {
                setTimeout(() => {
                  if (typeof modalMappingCollection[guide.id] !== "undefined") {
                    if (varProvider.activeScreen == screenNames.Collections && !preventGuide) {
                      modalMappingCollection[guide.id](true)
                      varProvider.currentGuideActiveId = guide;
                      preventGuide = true;
                    }
                  }
                }, guide.delayTimer)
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

    modalObserver = varProvider.modalClosedObserver.subscribe((data) => {
      if (varProvider.currentScreen === screenNames.Collections && data.other) {
        if (this.state.actionSheetModal || this.state.editTitleModal || this.state.deleteArticleModal || this.state.addCollectionModal || this.state.deleteCollectionModal || this.state.editTitleCollectionModal || this.state.showGuide) {
          this.setState({
            actionSheetModal: false,
            editTitleModal: false,
            deleteArticleModal: false,
            addCollectionModal: false,
            deleteCollectionModal: false,
            editTitleCollectionModal: false,
            showGuide: false,
          });
        }
        if (varProvider.modalClosedObserver) {
          let resJson = {
            "home": true,
            "other": false,
            "screen": screenNames.Collections,
          }
          varProvider.modalClosedObserver.next(resJson);
        }
      }
    });
    this._unsubscribe = this.props.navigation.addListener('focus', () => {
      this.isFocused();
    });
    //this is used for showing and hiding collection hint
    AsyncStorage.getItem("isFirstTime").then((value) => {
      if (value != "false")
        this.setState({ loadHint: true })
    })

    conVPNObserver = varProvider.vpnObserver.subscribe(async (res) => {
      if (varProvider.currentScreen == screenNames.Collections) {
        const shouldCheckVPN = await conProvider.useShouldCheckVPNFlag();
        if (!shouldCheckVPN || (shouldCheckVPN && varProvider.allowUserstoManageValue)) {
          this.setState({ isVPNConfigAccepted: true })
          if (!res) {
            varProvider.vpnDefaultStatus = "OFF";
            await AsyncStorage.setItem("vpnDefaultStatus", "OFF");
          }
        } else {
          this.setState({ isVPNConfigAccepted: res })
        }
      }
    })

    badgeCountObserver = varProvider.badgeCountObserver.subscribe((resJson) => {
      if (varProvider.currentScreen == screenNames.Collections) {
        this.getNotificationBadge();
      }
    });
    AsyncStorage.getItem("SortEResource").then((value) => {
      selectedSortValue = value ? value : 2;
    });
  }

  _onOrientationDidChange = () => {
    if (isTablet()) {
      localScreenState = "background"
      this.forceGuideState(true)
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
        // // console.log("check if vpn created: " + isVPNConfigured);
        // if (isVPNConfigured) {
        //   AsyncStorage.getItem("isVPNLogged").then((isLogged) => {
        //     if (isLogged != "true") {
        //       analyticsProvider.logVPNEvent(true);
        //       AsyncStorage.setItem("isVPNLogged", "true");
        //     }
        //   });
        //   conProvider.updateProxyDetailsForAndroid(false);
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

  handleBackPress = () => {
    if (this.state.drawerOpen) {
      this.drawer?.closeDrawer();
      return true;
    } else if (this.state.isFocused || varProvider.isLocalSearchActive || varProvider.isUniversalSearchActive) {
      varProvider.isUniversalSearchActive = false;
      varProvider.isLocalSearchActive = false;
      this.removeFilter();
      searchText = ""
      this.setState({ isFocused: false, makeSearchInputFocusable: false, isMicVisible: true, openUniversalSearch: false });
      return true;
    } else if (this.state.actionSheetModal) {
      this.setState({ actionSheetModal: false });
      return true;
    } else {
      return false;
    }
  }


  componentWillUnmount() {
    this.dimensionEventListner?.remove();
    this._unsubscribe();
    modalObserver.unsubscribe();
    checkArrayForModal?.unsubscribe();
    deepLinkObserver.unsubscribe();
    conVPNObserver.unsubscribe();
    manageTagObserver.unsubscribe();
    badgeCountObserver.unsubscribe();
    BackHandler.removeEventListener('hardwareBackPress', this.handleBackPress);
    Orientation.removeDeviceOrientationListener(this._onOrientationDidChange);
  }

  forceGuideState = (shouldShowAgain) => {
    switch (true) {
      case this.state.showCollectionGuide:
        this.setState({ showCollectionGuide: false }, () => {
          if (shouldShowAgain) {
            this.setState({ showCollectionGuide: true });
          } else {
            if (varProvider.currentGuideActiveId?.screenName == screenNames.Collections)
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
      if (props === "showCollection") {
        this.setState({ showCollectionGuide: false })
      }
      onboardingprovider.modifiedGuideState({ id: props, isShown: false, popModal: true, isOnBoardingGuide: true, screenName: screenNames.Collections })

      setProvider.onBoardingGuideShown(props)
      let postHogJson = {
        "id": props,
        "isSeen": true,
        "autoDismiss": false,
        "source": screenNames.Collections
      };
      analyticsProvider.logPosthogAnalyticsJson(posthogEvents.OnBoardingGuide, postHogJson);
    } else {
      varProvider.appState = "active"
      localScreenState = "active"
    }
  }

  showCollection = (val, timer) => {
    if (val) {
      this.setState({
        showCollectionGuide: val
      })
    } else {
      this.setState({
        showCollectionGuide: val
      })
    }
  }

  isFocused(resJson) {
    asList[2].isGrayedOut = connection.isConnectedFun() ? false : true
    this.setState({ isCardView: varProvider.isCardView });

    const { params } = resJson ? resJson : (this.props.route.params ? this.props.route.params : this.props.route);
    // [deep link] if collectionId is received from params, then set it as a selected collection to load articles of that collection
    if (params?.collectionId) {
      varProvider.selectedCollectionId = params.collectionId;
    }
    // [deep link] if collectionId is "favoriteArticles", then load favorite articles
    if (varProvider.selectedCollectionId == "favoriteArticles") {
      varProvider.selectedCollectionName = favoriteArticles.title;
      favoriteArticles.active = true;
    }

    // [deep link] if searchText is received from params, then set it as a active filter and load article list accordingly
    if (params?.searchText) {
      let originalSearchText = params.searchText;
      let trimmedSearchText = originalSearchText.trim();
      var filterJson = [
        {
          "active": false,
          "chipTitle": "",
          "value": "",
          "originalSearchText": ""
        },
        {
          "active": false,
          "chipTitle": "",
          "value": "",
          "originalSearchText": ""
        },
        {
          "active": false,
          "chipTitle": "",
          "value": "",
          "originalSearchText": ""
        },
        {
          "active": false,
          "chipTitle": "",
          "value": "",
          "originalSearchText": ""
        },
        {
          "active": false,
          "chipTitle": "",
          "value": "",
          "originalSearchText": ""
        },
        {
          "active": true,
          "chipTitle": 'Search text: "' + originalSearchText + '"',
          "value": trimmedSearchText,
          "originalSearchText": originalSearchText
        }
      ];
      this.setState({
        isFilter: true,
        activeFilters: filterJson
      });
    }

    varProvider.currentScreen = screenNames.Collections;
    if (varProvider.isCollectionTabChanged || params) {
      varProvider.isCollectionTabChanged = false;
      if (varProvider.fromBroswerView) {
        for (var i = 0; i < collectionList.length; i++) {
          if (varProvider.selectedCollectionId == collectionList[i].id) {
            collectionList[i].active = true;
          }
          else {
            collectionList[i].active = false;
          }
        }
        varProvider.fromBroswerView = false;
        this.setState({ refreshCollection: !this.state.refreshCollection });
      }
      //don't call when component will mount called
      if (!alreadyLoaded || params) {
        // [deep link] get collection item based on received collectionId from params
        let activeCollectionItem;
        if (varProvider.selectedCollectionId == "favoriteArticles") {
          activeCollectionItem = favoriteArticles;
        } else {
          for (var i = 0; i < collectionList.length; i++) {
            if (collectionList[i].id == varProvider.selectedCollectionId) {
              activeCollectionItem = collectionList[i];
              break;
            }
          }
        }
        if (activeCollectionItem) {
          if ((params?.collectionId && !params?.searchText)) {
            // [deep link] if searchText is not received than first disable all active filter
            var tempFilters = this.state.activeFilters;
            for (var i = 0; i < tempFilters.length; i++) {
              tempFilters[i].active = false;
            }
          }
          // [deep link] below method is for loading the article list of specific collection
          this.menuItemPress(activeCollectionItem);
        } else {
          varProvider.selectedCollectionName = "";
          for (var i = 0; i < collectionList.length; i++) {
            if (collectionList[i].active) {
              collectionList[i].active = false;
            }
          }
          if (!this.state.isFilter) {
            //no filters is applied, so reload the article list by updated timestamp from sqlite
            var lastArticleTimestamp;
            var artLength = articleList.length;
            if (artLength != 0) {
              lastArticleTimestamp = articleList[artLength - 1].createdAt;
            }

            var tempJson = {
              "limit": pagingCount,
              "offset": 0
            };
            if (artLength > pagingCount) {
              tempJson["lastTimestamp"] = lastArticleTimestamp;
            }
            this.loadSyncedSql(tempJson);

            //sync article list when switching between tabs
            if (!varProvider.isSyncInProgress) {
              colProvider.getSyncArticles(0);
            }
          } else {
            //TO DO: filter is applied
            if (params?.collectionId)
              this.buttonCallback();
          }
        }
        this.clearParams();
      }

      let screenViewJson = {
        "name": screenNames.Collections,
        "previous": varProvider.lastTabName
      };
      analyticsProvider.logAnalyticsJson("ScreenView", screenViewJson);
      varProvider.lastTabName = screenNames.Collections;
      if (!this.state.showGuide) {
        this.checkIfVPNCreated()
      }
    }

    alreadyLoaded = false;
    this.getNotificationBadge();
    localScreenState = "active";
    varProvider.activeScreen = screenNames.Collections
    onboardingprovider.modifiedGuideState({ isShown: true, screenName: screenNames.Collections })
    connection.orientationLockForMobile();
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

  //initially load the collection list from sqlite
  loadCollectionList() {
    colProvider.getCollectionSql().then((data) => {
      // console.log(data);
      this.processCollectionList(data);
      this.loadArticleList();
    });

    //whenever sync process will finish it will fetch collections from api
    //we will get the fetched data in subscribe section
    varProvider.collectionObservable.subscribe((data) => {
      // console.log("collection observable get data");
      // console.log(data)
      if (data.isSetColId) {
        if (data.data) {
          for (var j = 0; j < collectionList.length; j++) {
            if (collectionList[j].title === data.data.title) {
              collectionList[j].id = data.data.id
              break
            }
          }
        }
      }
      else {
        this.processCollectionList(data.data);
      }
    });
  }

  processCollectionList(data) {
    collectionList = [];
    var isActive;
    for (var i = 0; i < data.length; i++) {
      // [deep link] get collection name of selected collection and set it as active based on params
      if (varProvider.selectedCollectionId == data[i].id) {
        varProvider.selectedCollectionName = data[i].title;
        isActive = true;
      }
      isActive = (varProvider.selectedCollectionName == data[i].title);
      if (data[i].isDefault == 1 && data[i].title == "General Collection")
        isFirstTime = false;
      if (data[i].isDefault == 1) {
        varProvider.defaultCollectionId = data[i].id;
        varProvider.defaultCollectionName = data[i].title;
        varProvider.defaultCollectionType = data[i].type;
        if (!varProvider.selectedCollectionName && !varProvider.selectedCollectionId) {
          varProvider.selectedCollectionId = data[i].id;
          varProvider.selectedCollectionName = data[i].title;
          isActive = true;
        }
        AsyncStorage.multiSet([
          ["defaultCollectionId", varProvider.defaultCollectionId],
          ["defaultCollectionName", varProvider.defaultCollectionName],
          ["defaultCollectionType", varProvider.defaultCollectionType]
        ]);

        //collection marked as default should be on top so used unshift instead of push
        collectionList.unshift({
          "id": data[i].id,
          "title": data[i].title,
          "description": data[i].description,
          "isDefault": data[i].isDefault == 1 ? true : false,
          "type": data[i].type,
          "createdAt": data[i].createdAt,
          "updatedAt": data[i].updatedAt,
          "pressed": false,
          "active": isActive,
        });
      }
      else {
        collectionList.push({
          "id": data[i].id,
          "title": data[i].title,
          "description": data[i].description,
          "isDefault": data[i].isDefault == 1 ? true : false,
          "type": data[i].type,
          "createdAt": data[i].createdAt,
          "updatedAt": data[i].updatedAt,
          "pressed": false,
          "active": isActive,
        });
      }
    }
    // console.log(collectionList);
    collectionList.unshift({
      "id": favoriteArticles.id,
      "title": favoriteArticles.title,
      "description": favoriteArticles.description,
      "isDefault": favoriteArticles.isDefault,
      "active": favoriteArticles.active,
    });
    filteredColList = collectionList;
    this.setState({ refreshCollection: !this.state.refreshCollection });
  }

  loadArticleList() {
    // console.log("load article list init");
    noMoreData = false;
    colProvider.getArticleList().then((data) => {
      // console.log(data);
      articleList = [];
      if (data.length != 0) {
        this.processArticleList(data, 0);
      }
      else {
        //no article in local db
        if (!isFirstTime) {
          this.setState({ refresh: !this.state.refresh, articleLoading: false, articleLength: articleList.length });
        }
      }

      // [deep link] if filter is active then again load the article list
      if (this.state.isFilter) {
        this.callbackFun(this.state.activeFilters);
      }
    });

    //subscribe to article observable if not subscribed
    if (!alreadySubscribed) {
      alreadySubscribed = true;
      //whenever article list gets fetched, here we get the response
      varProvider.articleObserver.subscribe((resJson) => {
        // console.log("article observable get data");
        // console.log(resJson);

        if (!resJson.error) {
          if (!resJson.isForHome) {
            if (resJson.alreadySynced) {
              if (!this.state.isFilter) {

                var lastArticleTimestamp;
                var artLength = articleList.length;
                if (artLength != 0) {
                  lastArticleTimestamp = articleList[artLength - 1].createdAt;
                }

                var tempJson = {
                  "limit": pagingCount,
                  "offset": 0
                };
                if (artLength > pagingCount) {
                  tempJson["lastTimestamp"] = lastArticleTimestamp;
                }
                this.loadSyncedSql(tempJson);
              } else {
                //TO DO: filter is applied
              }
            } else {
              var tempJson = {
                "limit": pagingCount,
                "offset": 0
              };
              articleList = [];
              this.loadSqlArticle(tempJson);
            }
          }
        } else {
          // console.log("article observable error else");
          this.setState({ refresh: !this.state.refresh, articleLoading: false, articleLength: articleList.length });
        }
      },
        () => {
          // console.log("article observable error");
          this.setState({ refresh: !this.state.refresh, articleLoading: false, articleLength: articleList.length });
        }
      );
    }
  }

  processArticleList(data, articleCount) {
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
        "contentURL": data[i].contentURL,
        "isPushed": data[i].isPushed == 1 ? true : false,
        "pushType": data[i].pushType,
        "doi": data[i].doi,
      });

      if (articleList[articleCount].isImageAvailable && !articleList[articleCount].isImageFailed) {
        this.loadArticleImage(articleList[articleCount]);
      }
      if (articleList[articleCount].type == "PDF") {
        this.loadPDFFileStatus(articleList[articleCount]);
      }

      articleCount++;
    }
    // console.log(articleList);
    this.setState({ refresh: !this.state.refresh, articleLoading: false, footerLoading: false, articleLength: articleList.length });
    let isDataFound = articleList?.length > 0 ? true : false;
    this.sendSearchPosthogEvent(isDataFound)
  }

  //to fetch the article list from sqlite
  loadSyncedSql(tempJson) {
    colProvider.getArticleSql(tempJson).then((data) => {
      // console.log(data);

      if (data.length < pagingCount) {
        noMoreData = true;
      }
      if (data.length != 0) {
        var articleCount = 0;
        var tp = [];
        var artLength = articleList.length;
        var firstArticleTimestamp;
        var urlMD, shortPath;

        var loadedPDFId = [], loadedPDFStatus = [];
        for (var k = 0; k < articleList.length; k++) {
          if (articleList[k].isPDFAvailable) {
            loadedPDFId.push(articleList[k].id);
            loadedPDFStatus.push(articleList[k].isPDFAvailable);
          }
        }

        if (artLength != 0) {
          firstArticleTimestamp = articleList[0].createdAt;
        }
        var currentArticleTimestamp, isImagePath;
        for (var i = 0; i < data.length; i++) {
          var tagList = [];
          if (data[i]["tagList"]) {
            tagList = data[i]["tagList"].split("*");
          }
          tagList.sort(colProvider.SortByNameArray);
          var currentTimestamp = new Date();
          var articleTimestamp = new Date(data[i].createdAt);
          var timeAgo = humanize(currentTimestamp, articleTimestamp);
          currentArticleTimestamp = data[i].createdAt;
          isImagePath = false;
          urlMD = MD5.MD5(data[i].url);
          shortPath = RNFetchBlob.fs.dirs.DocumentDir + "/" + urlMD + ".jpg";
          if (currentArticleTimestamp <= firstArticleTimestamp) {
            isImagePath = true;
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
          if (isImagePath && data[i].isImageAvailable == 1 && data[i].isImageFailed != 1) {
            phImage = "file://" + shortPath;
          } else {
            phImage = colProvider.getPlaceholderImage(articleType);
          }
          tp.push({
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
            "isPDFAvailable": isPDFAvailable,
            "createdAt": data[i].createdAt,
            "updatedAt": data[i].updatedAt,
            "contentURL": data[i].contentURL,
            "isPushed": data[i].isPushed == 1 ? true : false,
            "pushType": data[i].pushType,
            "doi": data[i].doi
          });
          if (!isImagePath && tp[articleCount].isImageAvailable && !tp[articleCount].isImageFailed) {
            this.loadArticleImage(tp[articleCount]);
          }
          if (tp[articleCount].type == "PDF" && !isPDFAvailable) {
            this.loadPDFFileStatus(tp[articleCount]);
          }

          articleCount++;
        }
        articleList = tp;
        // console.log(articleList);
        this.setState({ refresh: !this.state.refresh, articleLoading: false, footerLoading: false, articleLength: articleList.length });
      } else {
        articleList = [];
        this.setState({ refresh: !this.state.refresh, articleLoading: false, footerLoading: false, articleLength: articleList.length });
      }
    });
  }

  async loadPDFFileStatus(articleItem) {
    var isExist = await colProvider.checkIfPDFFileAvailable(articleItem);
    var isExistStr = isExist.toString();
    articleItem.isPDFAvailable = isExistStr;
    this.setState({ refresh: !this.state.refresh });
  }

  //load the article image from file storage
  loadArticleImage(articleItem, failureCount) {
    var urlMD = MD5.MD5(articleItem.url);
    var path = RNFetchBlob.fs.dirs.DocumentDir + "/" + urlMD + ".jpg";
    RNFetchBlob.fs.exists(path).then((exist) => {
      if (exist) {
        for (var i = 0; i < articleList.length; i++) {
          if (articleList[i].id == articleItem.id) {
            articleList[i].image = "file://" + path;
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
            colProvider.getArticleImageGraph(path).then((data) => {
              if (!failureCount) {
                failureCount = 3;
              }
              this.writeArticleImage(data, urlMD, articleItem, failureCount);
            });
          }
        });
      }
    });
  }

  //download the article image to file storage
  writeArticleImage(data, urlMD, articleItem, failureCount) {
    var path = RNFetchBlob.fs.dirs.DocumentDir + "/" + urlMD + ".jpg";
    RNFetchBlob
      .config({
        fileCache: true,
        path: path
      })
      .fetch('GET', data, {
      })
      .then((res) => {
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

  openSearch() {
    const { navigate } = this.props.navigation;
    navigate('Search', { screenName: "Collection" });
  }

  //initialize all required values when switched between portrait and landscape
  initMaxHeight() {
    var sheight = Dimensions.get('window').height;
    var swidth = Dimensions.get('window').width;
    if (sheight < 480) {
      this.setState({ isMaxHeight: true });
    }
    else {
      this.setState({ isMaxHeight: false });
    }

    if (swidth < 480) {
      numberOfCards = 1;
      cardWidth = swidth - moderateScale(32);
    }
    else {
      numberOfCards = 2;
      cardWidth = (swidth - moderateScale(48)) / 2;
    }

    var tempCardWidth = cardWidth - moderateScale(94, 0.2);
    cardLeftWidth = tempCardWidth;
    this.setState({ refresh: !this.state.refresh });
  }

  //to switch between listview and cardview
  changeView() {
    var viewState = !this.state.isCardView;
    this.setState({ isCardView: viewState });
    AsyncStorage.setItem("isCardView", viewState.toString());
    varProvider.isCardView = viewState;
    // apiProvider.refreshToken();
  }

  buttonCallback() {
    this.callbackFun(this.state.activeFilters);
  }

  //if filter is applied
  callbackFun(activeFilters) {
    // console.log(activeFilters);
    graphError = "";
    this.setState({ activeFilters: activeFilters, articleLoading: true, errorLoading: false, articleLength: 0 });

    var isFilter = false;
    var appliedFilter = [];
    for (var i = 0; i < activeFilters.length; i++) {
      if (activeFilters[i].active) {
        isFilter = true;
        var topKey, bottomKey, dataKey, dataValue, sqlKey, sqlValue;
        //filter by days
        if (i == 0) {
          let minimumDate = activeFilters[0].value[0];
          let maximumDate = activeFilters[0].value[1];

          topKey = "$createdAt_gte: DateTime, $createdAt_lte: DateTime";
          bottomKey = "createdAt_gte: $createdAt_gte, createdAt_lte: $createdAt_lte";
          dataKey = "dateRange";
          dataValue = [minimumDate, maximumDate];
          sqlKey = "al.createdAt >= ? AND al.createdAt <= ?";
          sqlValue = [new Date(minimumDate).getTime(), new Date(maximumDate).getTime()];
        }
        //filter favorite
        if (i == 3) {
          topKey = "$isFavorite: Boolean";
          bottomKey = "isFavorite: $isFavorite";
          dataKey = "isFavorite";
          dataValue = true;
          sqlKey = "al.isFavorite = ?";
          sqlValue = 1;
        }
        //filter by tag
        if (i == 4) {
          topKey = "$tagName: [String!]";
          bottomKey = "tags_some: { name_in: $tagName }";
          dataKey = "tagName";
          dataValue = activeFilters[4].value;
          sqlKey = "tl.title = ?";
          sqlValue = activeFilters[4].value;
        }
        //filter by search text
        if (i == 5) {
          topKey = "$searchText: String";
          bottomKey = "title_contains: $searchText ";
          dataKey = "searchText";
          dataValue = activeFilters[5].value;
          sqlKey = "al.title LIKE ?";
          sqlValue = "%" + activeFilters[5].value + "%";
        }
        if (i == 1 || i == 2) {
        } else {
          appliedFilter.push({
            "topKey": topKey,
            "bottomKey": bottomKey,
            "dataKey": dataKey,
            "dataValue": dataValue,
            "sqlKey": sqlKey,
            "sqlValue": sqlValue
          });
        }
      }
    }

    var typeFilter;
    if (activeFilters[1]?.active) {
      typeFilter = "HTML";
    }

    if (activeFilters[2]?.active) {
      typeFilter = "PDF";
    }

    if (activeFilters[1]?.active && activeFilters[2]?.active) {
      typeFilter = "";
    }

    if (!activeFilters[1]?.active && !activeFilters[2]?.active) {
      typeFilter = "";
    }

    if (typeFilter) {
      appliedFilter.push({
        "topKey": "$type: ArticleType",
        "bottomKey": "type: $type",
        "dataKey": "type",
        "dataValue": typeFilter,
        "sqlKey": "al.type = ?",
        "sqlValue": typeFilter
      });
    }

    if (appliedFilter.length == 0) {
      this.setState({
        "isFilter": false,
        appliedFilter: appliedFilter
      });
    } else {
      this.setState({
        "isFilter": true,
        appliedFilter: appliedFilter
      });
    }

    //load favorite articles if favorite articles is selected
    //and add search filter if already applied
    if (varProvider.selectedCollectionId == "favoriteArticles") {
      var filLength = appliedFilter.length;
      var searchText = (filLength == 0) ? "" : appliedFilter[0].sqlValue;
      var tempJson = {
        "isFilter": (filLength != 0),
        "offset": 0,
        "searchText": searchText
      };

      articleList = [];
      noMoreData = false;
      //sql query to filter favorite article list      
      this.loadFavoriteArticles(tempJson);
    } else {
      //if internet is connected load article list from api
      //else load article list from sqlite
      if (connection.isConnectedFun()) {
        if (appliedFilter.length != 0) {
          var tempJson = {
            "isFilter": isFilter,
            "appliedFilter": appliedFilter,
            "first": pagingCount,
            "skip": 0,
            "orderBy": selectedSortValue == 2 ? staticConfig.TITLE_ASC : staticConfig.CREATEDAT_DESC
          };

          articleList = [];
          noMoreData = false;
          //graphql query to filter article list
          this.loadGraphArticle(tempJson);

        } else {
          isFirstTime = false;
          this.loadArticleList();
        }
      } else {
        if (appliedFilter.length != 0) {
          var tempJson = {
            "isFilter": isFilter,
            "appliedFilter": appliedFilter,
            "limit": pagingCount,
            "offset": 0
          };

          articleList = [];
          noMoreData = false;
          //sql query to filter article list      
          this.loadSqlArticle(tempJson);
        }
        else {
          isFirstTime = false;
          this.loadArticleList();
        }
      }
    }
  }

  //load article list from api
  loadGraphArticle(tempJson) {
    colProvider.getArticleListGraph(tempJson).then((result) => {
      // console.log("load graph article data");
      // console.log(data);
      const data = result.resultData;

      if (data.length < pagingCount) {
        noMoreData = true;
      }
      if (data.length != 0) {
        var articleCount = articleList.length;
        for (var i = 0; i < data.length; i++) {
          var tagList = [];
          if (data[i]["tags"].length != 0) {
            var arrTag = data[i]["tags"];
            for (var m = 0; m < arrTag.length; m++) {
              tagList.push(arrTag[m].name);
            }
          }
          tagList.sort(colProvider.SortByNameArray);
          var collectionName = "", collectionId = "", collectionType = "";
          if (data[i]["collection"].length != 0) {
            collectionId = data[i]["collection"][0]["id"];
            collectionName = data[i]["collection"][0]["title"];
            collectionType = data[i]["collection"][0]["type"];
          }
          var currentTimestamp = new Date();
          var articleTimestamp = new Date(data[i].createdAt);
          var timeAgo = humanize(currentTimestamp, articleTimestamp);
          var articleType = data[i].isPushed ? data[i].refArticle.type : data[i].type;
          var phImage = colProvider.getPlaceholderImage(articleType);
          articleList.push({
            "id": data[i].id,
            "title": data[i].isPushed ? data[i].refArticle.title : data[i].title,
            "url": data[i].isPushed ? data[i].refArticle.url : data[i].url,
            "timeAgo": timeAgo.time + translate(staticConfig[timeAgo.timeUnit]),
            "imageURL": data[i].isPushed ? data[i].refArticle.imageURL : data[i].imageURL,
            "image": phImage,
            "collectionName": collectionName,
            "collectionId": collectionId,
            "collectionType": collectionType,
            "type": articleType,
            "hostname": colProvider.getHostname(data[i].url),
            "highlightData": [],
            "tagList": tagList,
            "isReadable": data[i].isPushed ? data[i].refArticle.isScraped : data[i].isReadable,
            "viaTemplate": data[i].viaTemplate,
            "isImageAvailable": data[i].isPushed ? data[i].refArticle.isImageAvailable : data[i].isImageAvailable,
            "isFavorite": data[i].isFavorite,
            "readStatus": data[i].readStatus,
            "isImageFailed": false,
            "isDataFailed": false,
            "createdAt": new Date(data[i].createdAt).getTime(),
            "updatedAt": new Date(data[i].updatedAt).getTime(),
            // "bgColor": bgColor,
            "contentURL": data[i].isPushed ? data[i].refArticle.contentURL : data[i].contentURL,
            "isPushed": data[i].isPushed,
            "pushType": data[i].isPushed ? data[i].refArticle.pushType : "",
            "doi": data[i].doi,

          });

          if (articleList[articleCount].isImageAvailable && !articleList[articleCount].isImageFailed) {
            this.loadArticleImage(articleList[articleCount]);
          }

          if (articleList[articleCount].type == "PDF") {
            this.loadPDFFileStatus(articleList[articleCount]);
          }

          articleCount++;
        }
        this.setState({ refresh: !this.state.refresh, articleLoading: false, footerLoading: false, articleLength: articleList.length });
        this.sendSearchPosthogEvent(true)
      } else {
        this.setState({ refresh: !this.state.refresh, articleLoading: false, footerLoading: false, articleLength: articleList.length });
        this.sendSearchPosthogEvent(false)
      }
      setTimeout(() => {
        isInfiniteOn = false;
      }, 400);
    }).catch((error) => {
      // console.log(error);
      connection.getGraphError(error.error).then((data) => {
        graphError = data;
        this.setState({ refresh: !this.state.refresh, articleLoading: false, footerLoading: false, errorLoading: true, articleLength: articleList.length });
      })
      this.sendSearchPosthogEvent(false)
      isInfiniteOn = false;
    });
  }

  //load article list from sqlite
  loadSqlArticle(tempJson) {
    colProvider.getArticleSql(tempJson).then((data) => {
      // console.log(data);

      if (data.length < pagingCount) {
        noMoreData = true;
      }
      if (data.length != 0) {
        var articleCount = articleList.length;
        this.processArticleList(data, articleCount);
      } else {
        this.setState({ refresh: !this.state.refresh, articleLoading: false, footerLoading: false, articleLength: articleList.length });
      }
      isInfiniteOn = false;
    });
  }

  scrollHandler = (flag) => {
    this.setState({ scroll: flag })
  }

  // to handle scroll pagination to load more articles
  handleLoadMore = (calledFrom) => {
    if (articleList.length > pagingCount - 1 || calledFrom.distanceFromEnd == "NeedToFetch") {
      var tempOffset = articleList.length;

      if (!noMoreData) {
        if (!isInfiniteOn) {
          this.setState({ footerLoading: true });
          isInfiniteOn = true;
          paginationFlagForSearchEvent = false;
          //load favorite articles if favorite articles is selected
          //and add search filter if already applied
          if (varProvider.selectedCollectionId == "favoriteArticles") {
            if (this.state.isFilter) {
              var filLength = this.state.appliedFilter.length;
              var searchText = (filLength == 0) ? "" : this.state.appliedFilter[0].sqlValue;
              var tempJson = {
                "isFilter": (filLength != 0),
                "offset": tempOffset,
                "searchText": searchText
              };
            } else {
              var tempJson = {
                "offset": tempOffset
              };
            }
            this.loadFavoriteArticles(tempJson);
          } else {
            if (this.state.isFilter && connection.isConnectedFun()) {
              //filter is applied
              var tempSkip = articleList.length;

              var tempJson = {
                "isFilter": this.state.isFilter,
                "appliedFilter": this.state.appliedFilter,
                "first": pagingCount,
                "skip": tempSkip,
                "orderBy": selectedSortValue == 2 ? staticConfig.TITLE_ASC : staticConfig.CREATEDAT_DESC
              };
              this.loadGraphArticle(tempJson);
            } else {
              //no filter 
              var tempOffset = articleList.length;

              var tempJson = {
                "isFilter": this.state.isFilter,
                "appliedFilter": this.state.appliedFilter,
                "limit": pagingCount,
                "offset": tempOffset
              };
              this.loadSqlArticle(tempJson);
            }
          }
        }
      } else {
        // console.log("no more data else");
      }
    } else {
      noMoreData = true;
    }
  };

  renderFooter = () => {
    if (!this.state.footerLoading) return null;

    return (
      <View style={styles.loaderIndicator}>
        <LoadingView />
      </View>
    );
  };

  gotIt = () => {
    AsyncStorage.setItem("isFirstTime", "false");
    this.setState({ loadHint: false })
  }

  renderEmpty = () => {
    if (imagePath == undefined) {
      imagePath = imageJson.collection_empty_updated;
      title = translate("ARTICLES_EMPTY1")
      text = ""
      links = [{ name: translate("ERESOURCES"), onPressFun: this.openEResources }, { name: translate("WEB"), onPressFun: this.openWeb }];
      isLink = true;
    }
    return (
      <View>
        {this.state.errorLoading ?
          <View>
            <EmptyScreen
              imagePath={graphError && graphError.success == undefined ? imageJson.httpError_img : imageJson.something_wrong_here}
              Title={graphError ? graphError.shortDesc : translate("TECHNICAL_EMPTY")}
              Text={graphError ? graphError.desc : translate("TECHNICAL_EMPTY_DATA1")}
              isButton={true}
              buttonText={translate("SU_EMPTY")}
              buttonCallback={this.buttonCallback}
            />
          </View>
          :
          this.state.isFilter ?
            <View>
              <EmptyScreen
                imagePath={imageJson.no_search_result}
                Title={translate("COL_FILTER_EMPTY")}
                Text={translate("COL_FILTER_EMPTY_DATA")}
              />
            </View>
            :
            <View>
              <EmptyScreen
                imagePath={imagePath}
                Title={title}
                Text={text}
                Links={links}
                isLink={isLink}
              />
            </View>
        }
      </View>
    );
  }

  renderHeader = () => {
    return (
      <View style={styles.headerToolTip}>
        {this.state.loadHint && varProvider.selectedCollectionName == varProvider.defaultCollectionName &&
          <View style={styles.hintContainer}>
            <View style={styles.mainContainer}>
              <Text style={[CommonFontStyles.subTitle1_bold, { color: EStyleSheet.value('$text1') }]}>{translate("PINNED_COLLECTION")}</Text>
              <Text style={[CommonFontStyles.body1, styles.tipPinDesc]}>{translate("COLLECTON_TIP")}</Text>
              <TouchableOpacity onPress={this.gotIt}>
                <Text style={[CommonFontStyles.subTitle1_bold, { color: EStyleSheet.value('$primary') }]}>{translate("GOT_IT")}</Text>
              </TouchableOpacity>
            </View>
            <Image source={imageJson.pinned_collection_placeholder} resizeMode='contain' style={styles.pinnedImg} />
          </View>
        }
      </View>
    )
  }


  // open/export pdf function view
  onOpenWithExternalView() {
    closeFlag = "externalPdfOpen";
    this.closeActionSheetModal();
  }


  openArticleView = (item, index) => {
    cloneIt = item;
    cloneIt["randomNumber"] = index + 1;
    const { navigate } = this.props.navigation;
    if (item.type == "PDF") {
      var urlMD = MD5.MD5(item.url);
      var path = RNFetchBlob.fs.dirs.DocumentDir + "/" + urlMD + ".pdf";
      RNFetchBlob.fs.exists(path).then((exist) => {
        if (exist) {
          if (Platform.OS == "android") {
            navigate("PDFView", { "article": item, "path": path, "isModal": true, "callbackAddTag": this.callbackAddTag, "callbackDeleteArticle": this.callbackDeleteArticle, "refScreen": screenNames.Collections });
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
          this.openArticlePostHog(item, index);
        }
        else {
          let props = {
            IsBottomOffset: true,
            type1: toastProvider.TOAST_INFO,
            title1: translate("PDF_NA")
          }
          toastProvider.show(props);
        }
      });
    } else {
      if (item.isReadable) {
        navigate('ArticleView', { "article": item, "callbackAddTag": this.callbackAddTag, "callbackDeleteArticle": this.callbackDeleteArticle, "callbackRead": this.callbackRead, "isModal": true, "refScreen": screenNames.Collections });
        this.openArticlePostHog(item, index);
      }
      else {
        if (connection.isConnectedFun()) {
          if ((varProvider.halfAlertViewShown == null && varProvider.halfAlertViewShown != true) || (varProvider.halfAlertViewShown != true && varProvider.checkIf24HoursPassed)) {
            navigate("BrowserViewAlert", { "refScreen": screenNames.Collections, "callBackOpenBrowser": this.callBackOpenBrowser.bind(this, item, index) });
          } else {
            this.callBackOpenBrowser(item, index)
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
  openArticlePostHog(item, index) {
    analyticsProvider.logOpenArticlePostHogEvent(item, index, varProvider.selectedCollectionName == translate("FAVOURITES") ? translate("FAVOURITES") : screenNames.Collections, varProvider.selectedCollectionName);
  }
  logPdfScreenViewEvent(isNavigatingBack) {
    let screenViewJson = {
      "name": isNavigatingBack ? screenNames.Collections : screenNames.PDFView,
      "previous": isNavigatingBack ? screenNames.PDFView : screenNames.Collections
    };
    analyticsProvider.logAnalyticsJson("ScreenView", screenViewJson);
    if (Platform.OS == "ios") {
      let screen = isNavigatingBack ? screenNames.Collections : screenNames.PDFView
      analyticsProvider.logPosthogAnalyticsScreenJson(screen)
    }
  }

  logArticleReadEvent(item) {
    let articleReadJson = {
      "name": item.title,
      "url": item.url,
      "type": item.type,
      "source": "Collections"
    };
    analyticsProvider.logAnalyticsJson("ArticleRead", articleReadJson);
  }

  iosPdfEvent(pdfObject) {
    const getAllTagSubscription = pdfObject.addListener(
      'GetAllTags',
      () => {
        colProvider.getTagList().subscribe((data) => {
          MVMyloftPDFViewerNativeModuleIos.refreshAllTagList(data);
        });
      }
    );

    const getTagSubscription = pdfObject.addListener(
      'GetTags',
      () => {
        MVMyloftPDFViewerNativeModuleIos.refreshTagList(cloneIt.tagList);
      }
    );

    const getHighlightSubscription = pdfObject.addListener(
      'GetHighlights',
      () => {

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
      () => {
        // console.log("ViewerWillDismiss Collection screen");
        // console.log(highlightObject);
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
        varProvider.currentScreen = screenNames.Collections;
      }
    );

    const deletePDFSubscription = pdfObject.addListener(
      'DeletePDFArticle',
      () => {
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
        // console.log(tempList);
        colProvider.addArticleTags(tempList).subscribe(() => {
        });
        this.logTagSaveEvent(analyticsTags, "AddTags");
      }
      var deleteIds = addTagObject["AddTags"]["deletedTags"];
      if (deleteIds.length != 0) {
        var tempList1 = {};
        tempList1["articleId"] = cloneIt.id;
        tempList1["tagId"] = deleteIds;
        // console.log(tempList1);
        colProvider.deleteArticleTags(tempList1).subscribe(() => {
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
      colProvider.readArticle(articleItem).subscribe(() => {
      });
      this.setState({ refresh: !this.state.refresh });
    }
  }

  closeGuide = () => {
    this.setState({ showGuide: false })
    setProvider.closeGuide("isCollectionsGuideShown");
  }

  hideModalCallBack = () => {
    preventGuide = false;
    onboardingprovider.modifiedGuideState({ isShown: true, screenName: screenNames.Collections })
  }

  _renderListView = ({ item, index }) => {
    if (articleList.length > 0) {
      if (index % 20 == 0) {
        imageindex = 1
      } else {
        imageindex++;
      }
    }
    return (
      <View style={{ marginHorizontal: moderateScale(16), paddingBottom: moderateScale(8) }}>
        <ArticleList
          data={item}
          openArticleView={this.openArticleView.bind(this, item, index)}
          favoriteArticle={this.favoriteArticle}
          openModal={this.openModal}
          navigation={this.props.navigation}
          openTagModal={this.openTagModal}
          randomNumber={imageindex}
        />
      </View >
    );
  }

  _renderCardView = ({ item, index }) => {
    if (articleList.length > 0) {
      if (index % 20 == 0) {
        imageindex = 1
      } else {
        imageindex++;
      }
    }
    return (
      <ArticleCardView
        shouldDisplayCollection={false}
        cardWidth={cardWidth}
        numberOfCards={numberOfCards}
        data={item}
        openArticleView={this.openArticleView.bind(this, item, index)}
        favoriteArticle={this.favoriteArticle}
        openModal={this.openModal}
        navigation={this.props.navigation}
        openTagModal={this.openTagModal}
        openAddTag={this.addTags}
        randomNumber={imageindex}
      />
    );
  }

  openTagModal = (item) => {
    cloneIt = item;
    this.setState({ openTagModal: true })
  }

  childResponser = () => {
    startParentResponderTouch = false;
    startChildResponderTouch = true;
  }

  parentResponser = () => {
    if (startParentResponderTouch) {
      if (startChildResponderTouch)
        startChildResponderTouch = false;
      else
        this.closeEditMode();
    }
    else {
      startParentResponderTouch = true;
    }
  }
  editTags() {
    const { navigate } = this.props.navigation;
    navigate('Tags', { "refScreen": screenNames.Collections });
  }



  searchFilterFunction = (text) => {
    if (text) {
      const newData = collectionList.filter(function (item) {
        const itemData = item.title
          ? item.title.toUpperCase()
          : ''.toUpperCase();
        const textData = text.trim().toUpperCase();
        return itemData.indexOf(textData) > -1;
      });
      filteredColList = newData;
      searchCol = text;
      this.setState({ refreshCollection: !this.state.refreshCollection });
    } else {
      filteredColList = collectionList;
      searchCol = text;
      this.setState({ refreshCollection: !this.state.refreshCollection });
    }
  };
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

  removeFilter(item, isTag) {
    var callFun = false;
    var tempFilters = this.state.activeFilters;
    if (isTag) {
      var tagList = tempFilters[4].value;
      for (var i = 0; i < tagList.length; i++) {
        if (item == tagList[i]) {
          tempFilters[4].value.splice(i, 1);
          if (tempFilters[4].value.length == 0) {
            tempFilters[4].active = false;
            callFun = true;
          }
          break;
        }
      }
    } else {
      for (var i = 0; i < tempFilters?.length; i++) {
        if (tempFilters[i]?.active) {
          tempFilters[i].active = false;
          callFun = true;
          break;
        }
      }
    }

    if (callFun)
      this.callbackFun(tempFilters);
    varProvider.isLocalSearchActive = false;
    this.setState({ isFocused: false, makeSearchInputFocusable: false, isMicVisible: true });
  }

  closeActionSheetModal() {
    this.setState({ actionSheetModal: false });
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
    else if (closeFlag == "externalPdfOpen") {
      colProvider.onOpenWithExternalView(this.props.navigation, cloneIt)
    }
    else if (closeFlag == "moveToCollection") {
      const { navigate } = this.props.navigation;
      navigate('AddTagMoveToSaveArticle', { displayType: 'moveToCollection', "isModal": true, collectionList: collectionList, article: cloneIt, "callbackCollection": this.callbackCollection.bind(this), "refScreen": screenNames.Collections });
    }
    else if (closeFlag == "shareVia") {
      setTimeout(() => {
        colProvider.ShareAction(false, cloneIt.title, cloneIt.url);
      }, 800)
      this.logShareEvent(cloneIt.url, "Other");
    } else if (closeFlag == "citation") {
      this.openCloseCitation(true)
    }
    closeFlag = "";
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
      navigate('ShareArticle', { "article": cloneIt, isCardView: this.state.isCardView, "isModal": true, "refScreen": screenNames.Collections, "shareNativeArticle": this.shareNativeArticle });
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

  getEditTitleText(e) {
    this.setState({ editTitleText: e });
  }

  onSaveEditTitle() {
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

  closeEditTitleModal() {
    this.setState({ editTitleModal: false })
  }

  closeDeleteArticleModal() {
    this.setState({ deleteArticleModal: false })
  }

  openCitationFun() {
    closeFlag = "citation";
    this.closeActionSheetModal();
  }
  openCloseCitation = (val) => {
    this.setState({ openCloseCitation: val })
  }

  onDeleteArticle() {
    this.closeDeleteArticleModal();
    //added timeout to remove lag in UI
    setTimeout(() => {
      for (var i = 0; i < articleList.length; i++) {
        if (articleList[i].id == cloneIt.id) {
          articleList.splice(i, 1);
          if (articleList.length < pagingCount && !noMoreData) {
            setTimeout(() => {
              this.handleLoadMore({ distanceFromEnd: "NeedToFetch" });
            }, 1000);
          }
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
      colProvider.deleteArticle(tempList).subscribe(() => {
      });
      this.setState({ refresh: !this.state.refresh });
    }, 500);
  }

  favoriteArticle(item) {
    if (item.isFavorite) {
      item.isFavorite = false;
    }
    else {
      item.isFavorite = true;
    }
    //if favorite articles is selected then remove the unfavorited article from list
    if (varProvider.selectedCollectionId == "favoriteArticles")
      this.removeFromFavorite(item);
    colProvider.favoriteArticle(item).subscribe(() => {
    });
    this.setState({ refresh: !this.state.refresh });
  }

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
    cloneIt = item;
    cloneIt["randomNumber"] = index;
  }


  callbackAddTag(tagList) {
    tagList.sort(colProvider.SortByNameArray);
    cloneIt.tagList = tagList;
    this.setState({ refresh: !this.state.refresh });
  }

  callbackDeleteArticle() {
    this.onDeleteArticle();
  }

  callbackRead() {
    cloneIt.readStatus = true;
    this.setState({ refresh: !this.state.refresh });
  }

  callbackCollection() {
    if (varProvider.selectedCollectionName != translate("FAVORITE_ARTICLES")) {
      for (var i = 0; i < articleList.length; i++) {
        if (articleList[i].title == cloneIt.title) {
          articleList.splice(i, 1);
          if (articleList.length < pagingCount && !noMoreData) {
            setTimeout(() => {
              this.handleLoadMore({ distanceFromEnd: "NeedToFetch" });
            }, 1000);
          }
        }
      }
      this.setState({ refresh: !this.state.refresh });
    }
  }

  addTags(item) {
    cloneIt = item;
    const { navigate } = this.props.navigation;
    navigate('AddTagMoveToSaveArticle', { displayType: 'AddTags', article: item, "callbackAddTag": this.callbackAddTag, "isModal": true, "refScreen": screenNames.Collections });
  }
  addTagsFromList(item) {
    cloneIt = item;
    this.closeTagBottomSheet();
    const { navigate } = this.props.navigation;
    navigate('AddTagMoveToSaveArticle', { displayType: 'AddTags', article: item, "callbackAddTag": this.callbackAddTag, "isModal": true, "refScreen": screenNames.Collections });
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

  deleteArticle() {
    this.closeActionSheetModal();
    if (Platform.OS == "ios") {
    }
    else {
      this.setState({ deleteArticleModal: true });
    }
    closeFlag = "deleteArticle";
  }

  markAsRead() {
    this.closeActionSheetModal();
    if (cloneIt.readStatus) {
      cloneIt.readStatus = false;
    }
    else {
      cloneIt.readStatus = true;
    }

    colProvider.readArticle(cloneIt).subscribe(() => {
    });
    this.setState({ refresh: !this.state.refresh });
  }


  //collection side menu functions
  closeEditMode() {
    if (cloneIt) {
      cloneIt.pressed = false;
    }
    setTimeout(() => {
      isEditMode = false;
      drawerLockMode = "unlocked"
    }, 200)
    this.setState({ editMode: false, refreshCollection: !this.state.refreshCollection });
  }

  setDefaultCollection() {
    for (var i = 0; i < collectionList.length; i++) {
      if (collectionList[i].isDefault) {
        collectionList[i].isDefault = false;
      }
    }
    cloneIt.isDefault = true;
    cloneIt.pressed = false;
    var fav_collection = collectionList.splice(0, 1);
    collectionList.sort(colProvider.SortByName);

    //add collection marked as default to front
    for (var j = 0; j < collectionList.length; j++) {
      if (collectionList[j].id == cloneIt.id) {
        collectionList.splice(j, 1);
        collectionList.unshift(cloneIt);
        collectionList.unshift(fav_collection[0]);
        break;
      }
    }

    varProvider.defaultCollectionId = cloneIt.id;
    varProvider.defaultCollectionName = cloneIt.title;
    varProvider.defaultCollectionType = cloneIt.type;
    AsyncStorage.multiSet([
      ["defaultCollectionId", varProvider.defaultCollectionId],
      ["defaultCollectionName", varProvider.defaultCollectionName],
      ["defaultCollectionType", varProvider.defaultCollectionType]
    ]);
    colProvider.setDefaultCollection(cloneIt).subscribe(() => {
    });
    this.logCollectionUpdateEvent(cloneIt.title);
    isEditMode = false;
    drawerLockMode = "unlocked"
    this.setState({ editMode: false, refreshCollection: !this.state.refreshCollection });
  }

  logCollectionUpdateEvent(name) {
    let collectionUpdateJson = {
      "name": name
    };
    analyticsProvider.logAnalyticsJson("CollectionUpdate", collectionUpdateJson)
  }

  addCollection() {
    if (isEditMode) {
      this.closeEditMode();
    }
    else {
      this.setState({ addCollectionModal: true, addCollectionText: searchCol ? searchCol : "", addCollectionValid: false });
    }
  }

  getAddCollectionText(e) {
    this.setState({ addCollectionText: e });
  }

  closeAddCollectionModal() {
    this.setState({ addCollectionModal: false });
  }

  onSaveAddCollection() {
    if (!this.state.addCollectionText) {
      this.setState({ addCollectionValid: true, addCollectionValidationText: translate("NC_EMPTY") });
    }
    else {
      var trimmedTitle = this.state.addCollectionText.trim();
      if (trimmedTitle) {
        if (config.collectionRegex.test(trimmedTitle)) {
          var flagCollection = false;
          for (var i = 0; i < collectionList.length; i++) {
            if (collectionList[i].title.toLowerCase() == trimmedTitle.toLowerCase()) {
              flagCollection = true;
            }
          }
          if (trimmedTitle.toLowerCase() == translate("FAVORITE_ARTICLES").toLowerCase()) {
            flagCollection = true;
          }
          if (flagCollection) {
            this.setState({ addCollectionValid: true, addCollectionValidationText: translate("NC_EXIST") });
          } else {
            var uuid = apiProvider.generateUUID();
            var title = trimmedTitle;
            var updatedAt = new Date().getTime();
            var tempColList = JSON.parse(JSON.stringify(collectionList));
            tempColList.splice(0, 1);
            var toInsertIndex = colProvider.getSortedIndex(tempColList, title, "title");
            collectionList.splice(toInsertIndex + 1, 0, {
              "id": uuid,
              "title": title,
              "description": "",
              "isDefault": false,
              "createdAt": updatedAt,
              "updatedAt": updatedAt,
              "pressed": false,
              "active": false
            });

            colProvider.addCollection(uuid, title, updatedAt).subscribe((data) => {
              varProvider.newAddedCollection["oldId"] = data.oldId;
              varProvider.newAddedCollection["newId"] = data.id;
              var colLen = collectionList.length;
              for (var i = 0; i < colLen; i++) {
                if (collectionList[i].id == data["oldId"]) {
                  collectionList[i]["id"] = data.id;
                  collectionList[i]["updatedAt"] = data.updatedAt;
                  break;
                }
              }
            });
            this.logCollectionSaveEvent(title);
            this.setState({ addCollectionValid: false, refreshCollection: !this.state.refreshCollection });
            this.closeAddCollectionModal();
            let props = {
              IsBottomOffset: true,
              type1: toastProvider.TOAST_SUCCESS,
              title1: translate("NEW_COLLECTION_ADDED")
            }
            toastProvider.show(props);

          }
        } else {
          this.setState({ addCollectionValid: true, addCollectionValidationText: translate("NC_VALIDATION") });
        }
      } else {
        this.setState({ addCollectionValid: true, addCollectionValidationText: translate("NC_EMPTY") });
      }

      if (searchCol && filteredColList?.length == 0) {
        this.searchFilterFunction(searchCol)
      }
    }
  }

  logCollectionSaveEvent(name) {
    let collectionSaveJson = {
      "name": name,
      "source": "Collection"
    }
    analyticsProvider.logAnalyticsJson("CollectionSave", collectionSaveJson);
  }

  editTitle() {
    this.setState({ editTitleCollectionModal: true, initialValue: cloneIt.title, editTitleCollectionText: cloneIt.title, editTitleCollectionValid: false });
  }

  getEditTitleCollectionText(e) {
    this.setState({ editTitleCollectionText: e });
  }

  closeEditTitleCollectionModal() {
    this.setState({ editTitleCollectionModal: false });
  }

  onSaveEditTitleCollection() {
    if (!this.state.editTitleCollectionText) {
      this.setState({ editTitleCollectionValid: true, editTitleCollectionValidationText: translate("NC_EMPTY") });
    }
    else {
      var trimmedTitle = this.state.editTitleCollectionText.trim();
      if (trimmedTitle) {
        if (config.collectionRegex.test(trimmedTitle)) {
          var flagCollection = false;
          for (var i = 0; i < collectionList.length; i++) {
            if (collectionList[i].title.toLowerCase() == trimmedTitle.toLowerCase()) {
              if (collectionList[i].title == cloneIt.title) {
                if (trimmedTitle == cloneIt.title) {
                  flagCollection = true;
                }
              }
              else {
                flagCollection = true;
              }
            }
          }
          if (trimmedTitle.toLowerCase() == translate("FAVORITE_ARTICLES").toLowerCase()) {
            flagCollection = true;
          }
          if (flagCollection) {
            this.setState({ editTitleCollectionValid: true, editTitleCollectionValidationText: translate("NC_EXIST") });
          } else {
            cloneIt.title = trimmedTitle;
            cloneIt.pressed = false;

            //update the title of collection
            for (var j = 0; j < collectionList.length; j++) {
              if (collectionList[j].id == cloneIt.id) {
                collectionList[j].title = cloneIt.title;
                if (collectionList[j].active === true) {
                  varProvider.selectedCollectionName = cloneIt.title;
                }
                collectionList[j].pressed = false;
                break;
              }
            }

            //sort the collection list
            collectionList.sort(colProvider.SortByName);

            //move collection marked as default to front
            for (var j = 0; j < collectionList.length; j++) {
              if (collectionList[j].isDefault) {
                let tempobj = collectionList[j];
                collectionList.splice(j, 1);
                collectionList.unshift(tempobj);
                break;
              }
            }
            for (var j = 0; j < collectionList.length; j++) {
              if (collectionList[j].id == favoriteArticles.id) {
                let tempobj = collectionList[j];
                collectionList.splice(j, 1);
                collectionList.unshift(tempobj);
                break;
              }
            }

            colProvider.editCollection(cloneIt).subscribe(() => {
            });

            isEditMode = false;
            drawerLockMode = "unlocked";
            this.setState({ editTitleCollectionValid: false, editMode: false, refreshCollection: !this.state.refreshCollection });
            this.closeEditTitleCollectionModal();
          }
        } else {
          this.setState({ editTitleCollectionValid: true, editTitleCollectionValidationText: translate("NC_VALIDATION") });
        }
      } else {
        this.setState({ editTitleCollectionValid: true, editTitleCollectionValidationText: translate("NC_EMPTY") });
      }
    }
  }

  deleteCollection() {
    this.setState({ deleteCollectionModal: true });
  }

  closeDeleteCollectionModal() {
    this.setState({ deleteCollectionModal: false });
  }

  onDeleteCollection() {
    var index, colIdToDelete;
    for (var i = 0; i < collectionList.length; i++) {
      if (collectionList[i].title == cloneIt.title) {
        colIdToDelete = collectionList[i].id;
        collectionList.splice(i, 1);
        index = i;
        break;
      }
    }

    colProvider.deleteCollection(cloneIt).subscribe(() => {
      if (varProvider.selectedCollectionId != colIdToDelete || varProvider.selectedCollectionId == varProvider.defaultCollectionId) {
        if (!varProvider.isSyncInProgress) {
          colProvider.getSyncArticles(0);
        }
      }
    });
    isEditMode = false;
    drawerLockMode = "unlocked",
      this.setState({ editMode: false });
    this.closeDeleteCollectionModal();

    if (varProvider.selectedCollectionId == colIdToDelete) {
      if (index == 0) {
        //select collection and load its article
        this.selectColAndLoadArticle(index);
      } else {
        //select collection i-1 and load its articles
        this.selectColAndLoadArticle(index - 1);
      }
    }
  }

  closeTagBottomSheet = () => {
    this.setState({ openTagModal: false });
  }
  menuItemLongPress(item) {
    if (item.isDefault && item.type != staticConfig.collectionType || !item.isDefault && item.id != favoriteArticles.id) {
      for (var i = 0; i < collectionList.length; i++) {
        if (collectionList[i].pressed) {
          collectionList[i].pressed = false;
        }
      }
      item.pressed = true;
      isEditMode = true;
      drawerLockMode = "locked-open",
        this.setState({ editMode: true, cloneItem: item, refreshCollection: !this.state.refreshCollection });
      cloneIt = item;
    }
  }

  clearParams() {
    const { params } = this.props.route;
    if (params) {
      params.searchText = "";
      params.collectionId = "";
      //console.log("clear params");
    }
  }

  menuItemPress(item) {
    // console.log(item)
    this.removeFilter()
    paginationFlagForSearchEvent = true;
    imageindex = 0;
    if (isEditMode) {
      this.closeEditMode();
    }
    else {
      this.drawer?.closeDrawer();
      for (var i = 0; i < collectionList.length; i++) {
        if (collectionList[i].active) {
          collectionList[i].active = false;
        }
      }
      item.active = true;

      if (item.id != "favoriteArticles") {
        favoriteArticles.active = false;
        imagePath = imageJson.collection_empty_updated;
        title = translate("ARTICLES_EMPTY1")
        text = ""
        links = [{ name: translate("ERESOURCES"), onPressFun: this.openEResources }, { name: translate("WEB"), onPressFun: this.openWeb }];
        isLink = true;
      }
      else {
        imagePath = imageJson.fav_article_empty;
        title = translate("ARTICLES_FAV_EMPTY")
        text = translate("ARTICLES_FAV_EMPTY_DATA1")
        isLink = false;
      }

      noMoreData = false;
      articleList = [];
      varProvider.selectedCollectionName = item.title;
      varProvider.selectedCollectionId = item.id;
      graphError = ""
      this.setState({ refreshCollection: !this.state.refreshCollection, articleLoading: true, errorLoading: false, articleLength: 0 });

      setTimeout(() => {
        if (item.id == "favoriteArticles") {
          if (this.state.isFilter) {
            this.callbackFun(this.state.activeFilters);
          } else {
            var tempJson = {
              "offset": 0
            };
            this.loadFavoriteArticles(tempJson);
          }
        } else {
          if (this.state.isFilter) {
            this.callbackFun(this.state.activeFilters);
          } else {
            isFirstTime = false;
            this.loadArticleList();
          }
        }
      }, 450);
    }

    this.onBlur();
  }

  openEResources = () => {
    varProvider.activeTabIndex = 1;
    const { navigate } = this.props.navigation;
    navigate('Eresources');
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

  loadFavoriteArticles(tempJson) {
    if (tempJson.offset == 0)
      articleList = [];

    colProvider.getFavoriteArticleSql(tempJson).then((data) => {
      if (data.length < pagingCount) {
        noMoreData = true;
      }
      if (data.length != 0) {
        var articleCount = articleList.length;
        this.processArticleList(data, articleCount);
      } else {
        this.setState({ refresh: !this.state.refresh, articleLoading: false, footerLoading: false, articleLength: articleList.length });
        this.sendSearchPosthogEvent(false)
      }
      isInfiniteOn = false;
    })
  }

  removeFromFavorite(item) {
    for (var i = 0; i < articleList.length; i++) {
      if (articleList[i].id == item.id) {
        articleList.splice(i, 1);
        break;
      }
    }
    this.setState({ refresh: !this.state.refresh });
  }

  selectColAndLoadArticle(index) {
    for (var i = 0; i < collectionList.length; i++) {
      if (collectionList[i].active) {
        collectionList[i].active = false;
      }
    }
    collectionList[index].active = true;
    graphError = ""
    this.setState({ refreshCollection: !this.state.refreshCollection, articleLoading: true, errorLoading: false, articleLength: 0 });

    noMoreData = false;
    articleList = [];
    varProvider.selectedCollectionName = collectionList[index].title;
    varProvider.selectedCollectionId = collectionList[index].id;

    if (this.state.isFilter) {
      this.callbackFun(this.state.activeFilters);
    } else {
      isFirstTime = false;
      this.loadArticleList();
    }

    cloneIt = collectionList[index];
  }

  onDrawerClose() {
    this.setState({ drawerOpen: false })
    if (cloneIt) {
      cloneIt.pressed = false;
    }
    if (this.refs["searchInput"]) {
      this.refs["searchInput"].blur();
    }
    isEditMode = false;
    drawerLockMode = "unlocked";
    this.setState({ editMode: false, refreshCollection: !this.state.refreshCollection });
  }

  callbackAddLink(tempList) {
    homeProvider.insertBookmarkLink(tempList, 0).then(() => {
      this.getUserBookMarksOffline();
    });
  }
  callBackOpenBrowser = (item, index) => {
    const { navigate } = this.props.navigation;
    varProvider.isUniversalSearchActive = false;
    this.setState({ isFocused: false, openUniversalSearch: false })
    navigate("BrowserView", { "url": item.url, "refScreen": screenNames.Collections });
    this.updateReadStatus(item);
    this.openArticlePostHog(item, index);
  }
  callBackOpenBrowserFromSearch = (url, str, source, type) => {
    const { navigate } = this.props.navigation;
    if (type === 'isURL') {
      searchText = "";
      varProvider.isUniversalSearchActive = false;
      this.setState({ isFocused: false, openUniversalSearch: false })
      navigate("BrowserView", { "url": url, "addBookmarkMode": false, callbackAddLink: this.callbackAddLink.bind(this), "refScreen": screenNames.Collections })
    } else if (type === 'searchUrl') {
      searchText = "";
      varProvider.isUniversalSearchActive = false;
      this.setState({ isFocused: false, openUniversalSearch: false })
      navigate("BrowserView", { "url": url, "addBookmarkMode": false, callbackAddLink: this.callbackAddLink.bind(this), "refScreen": screenNames.Collections });
      suggestRecentSearchProvider.addSearchKeyword(str);
      homeProvider.getSearchConfigSql().then((configList) => {
        if (configList?.length > 0) {
          analyticsProvider.logSearchKeywordEvent(str, source);
          analyticsProvider.logPostHogSearchEvent(str, screenNames.Collections, 'External');
        }
      })
    }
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
      analyticsProvider.logSearchKeywordEvent(str, screenNames.Collections);
      clickTime = moment().format('hh:mm:ss a');
      isSearchActive = true;
      searchText = str;
      uniTabIndex = null;
    } else if (source == "localSearch" || source == "SuggestedList" || source == "RecentSearch" || source == "VoiceSearch") {
      let filterJson = [
        {
          "active": false,
          "chipTitle": "",
          "value": "",
          "originalSearchText": ""
        },
        {
          "active": false,
          "chipTitle": "",
          "value": "",
          "originalSearchText": ""
        },
        {
          "active": false,
          "chipTitle": "",
          "value": "",
          "originalSearchText": ""
        },
        {
          "active": false,
          "chipTitle": "",
          "value": "",
          "originalSearchText": ""
        },
        {
          "active": false,
          "chipTitle": "",
          "value": "",
          "originalSearchText": ""
        },
        {
          "active": str != "" ? true : false,
          "chipTitle": 'Search text: "' + str + '"',
          "value": str,
          "originalSearchText": str
        }
      ];
      if (source == "VoiceSearch") {
        varProvider.isLocalSearchActive = true;
      }
      searchText = str;
      varProvider.isUniversalSearchActive = false;
      this.setState({ isFocused: false, makeSearchInputFocusable: false, openUniversalSearch: false, isTyping: true });
      this.callbackFun(filterJson)
      analyticsProvider.logSearchEvent(str, "ArticleList");
      clickTime = moment().format('hh:mm:ss a');
      paginationFlagForSearchEvent = true;
    }
    else {
      if (connection.isConnectedFun() && (this.state.isVPNConfigAccepted || this.state.isVPNOptional)) {
        var isURL = colProvider.isURL(str.toLowerCase());
        if (isURL && varProvider.addressBarEnabled) {
          if ((varProvider.halfAlertViewShown == null && varProvider.halfAlertViewShown != true) || (varProvider.halfAlertViewShown != true && varProvider.checkIf24HoursPassed)) {
            this.onBlur();
            navigate("BrowserViewAlert", { "refScreen": screenNames.Collections, "callBackOpenBrowser": this.callBackOpenBrowserFromSearch.bind(this, str, str, source, "isURL") });
          } else {
            this.callBackOpenBrowserFromSearch(str, str, source, "isURL")
          }
        } else {
          var url;
          if (varProvider.searchUrl) {
            url = varProvider.searchUrl.replace(/{param}/g, str);
          } else {
            url = config.searchUrl + str;
          }
          if ((varProvider.halfAlertViewShown == null && varProvider.halfAlertViewShown != true) || (varProvider.halfAlertViewShown != true && varProvider.checkIf24HoursPassed)) {
            this.onBlur();
            navigate("BrowserViewAlert", { "refScreen": screenNames.Collections, "callBackOpenBrowser": this.callBackOpenBrowserFromSearch.bind(this, url, str, source, "searchUrl") });
          } else {
            this.callBackOpenBrowserFromSearch(url, str, source, "searchUrl")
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
        analyticsProvider.logSearchKeywordEvent(str, screenNames.Collections);
        clickTime = moment().format('hh:mm:ss a');
        isSearchActive = true;
      }
    }
  }

  onBlur() {
    searchText = "";
    this.setState({ isFocused: false, makeSearchInputFocusable: false, isMicVisible: true, openUniversalSearch: false });
    varProvider.isUniversalSearchActive = false;
    varProvider.isLocalSearchActive = false;
    varProvider.isFromUniversalSearch = false;
    this.removeFilter();
  }

  onFocus() {
    this.setState({ isFocused: true, makeSearchInputFocusable: true, isMicVisible: false })
  }

  sendSearchPosthogEvent(isDataFound) {
    (searchText?.length > 0 && paginationFlagForSearchEvent) && analyticsProvider.logPostHogSearchEvent(searchText, screenNames.Collections, "Local", clickTime, varProvider.selectedCollectionName, isDataFound)
  }

  render() {
    var renderSearchHederText =
      <>
        {
          (searchCol && filteredColList?.length > 0) &&
          <Text style={[CommonFontStyles.subTitle2_medium, drawerStyles.noSearchResultContainer]}>{translate("SEARCH_RESULTS")}</Text>
        }

        {
          (searchCol && filteredColList?.length == 0) &&
          <Text style={[CommonFontStyles.subTitle2_medium, drawerStyles.noSearchResultContainer]}>{translate("NO_SEARCH_RESULTS")}{` "${searchCol}"`}</Text>
        }
      </>
    var menu =
      <>
        <HideKeyboard>
          <View style={drawerStyles.headerDrawerContainer}>
            <View style={[styles.rowCenter, drawerStyles.drawerTopContainer]}>
              <TouchableOpacity hitSlop={styles.hitSlop} style={styles.rowCenter} activeOpacity={0.7} onPress={() => this.drawer?.closeDrawer()} >
                <View style={styles.newMenuButtonContainer} >
                  <CustomIcons style={styles.newMenuButtonIcon} name="icon-collections-line" />
                </View>
                <CustomIcons style={styles.menuArrowButtonIcon} name="icon-right-line" />
              </TouchableOpacity>
              <View style={styles.newHeaderLeftButtonView}>
                <Text style={[CommonFontStyles.header2_semiBold, styles.newHeaderLeftButtonText]} numberOfLines={1}>{translate("COLLECTIONS")}</Text>
              </View>
              {/* <TouchableOpacity activeOpacity={0.5} style={styles.newHeaderRightButtonView} onPress={() => this.drawer?.closeDrawer()}>
                <CustomIcons style={[styles.newHeaderRightButtonIcon, this.state.articleLength == 0 && !this.state.isFilter && { color: EStyleSheet.value('$iconOther }]} name="icon-cross-circle" />
              </TouchableOpacity> */}
            </View>
            <View style={drawerStyles.headerTop}>
              <TouchableOpacity activeOpacity={0.5} style={drawerStyles.headerTopLeftView} onPress={() => this.addCollection()}>
                <CustomIcons style={drawerStyles.headerIcon} name="icon-add-circle-fill" />
                <Text style={[CommonFontStyles.subTitle1_bold, drawerStyles.headerTopLeft]} >{translate("ADD_COLLECTIONS")} </Text>
              </TouchableOpacity>
              <TouchableOpacity style={drawerStyles.headerTopRight} activeOpacity={0.5} onPress={() => this.editTags()}>
                <CustomIcons style={drawerStyles.tagIcon} name="icon-tags" />
                <Text style={[CommonFontStyles.subTitle1_bold, drawerStyles.headerTopLeft]}>{translate("MANAGE_TAGS")}  </Text>
              </TouchableOpacity>
            </View>
            <View style={drawerStyles.textContainer}>
              <TextBox
                searchIcon={true}
                value={searchCol}
                placeholder={translate("SEARCH_COLLECTION")}
                onChangeText={(text) => { this.searchFilterFunction(text) }}
              />
            </View>
            {renderSearchHederText}
            {(searchCol && filteredColList?.length == 0) ?
              <View style={[drawerStyles.emptyColImage, drawerStyles.centerAlign]}>
                <Image style={drawerStyles.colEmptyImage} source={imageJson.collection_menu_empty} resizeMode="contain" />
                <AppButton onPress={() => this.addCollection()} title={translate("ADD_COLLECTION")} textColor={EStyleSheet.value('$white')} backgroundColor={EStyleSheet.value('$primary')} width={moderateScale(125)} />
              </View>
              :
              <FlatList
                bounces={false}
                data={filteredColList}
                extraData={this.state.refreshCollection}
                style={drawerStyles.ListFooterComponent}
                contentContainerStyle={drawerStyles.collectionMenuListView}
                keyExtractor={(item) => item.id}
                renderItem={({ item }) =>
                  <>
                    <TouchableOpacity
                      activeOpacity={0.7}
                      key={item.id}
                      style={[drawerStyles.menuItem, item.pressed && drawerStyles.menuItemPressed]}
                      onLongPress={() => { this.menuItemLongPress(item) }}
                      onPress={() => this.menuItemPress(item)}>
                      <View style={drawerStyles.menuLeftIconView}>
                        {
                          item.title == favoriteArticles.title ?
                            <CustomIcons style={[drawerStyles.menuLeftIcon, item.active && drawerStyles.menuLeftIconActive]} name={item.active ? "icon-heart-fill" : "icon-heart-line"} />
                            : <CustomIcons style={[drawerStyles.menuLeftIcon, item.active && drawerStyles.menuLeftIconActive]} name={item.isDefault ? "icon-pin-line" : "icon-collection-folder-line"} />
                        }
                      </View>
                      <Text
                        style={[
                          CommonFontStyles.header3_regular,
                          drawerStyles.menuItemText,
                          item.active && drawerStyles.menuItemTextDefault,
                          item.pressed && drawerStyles.menuItemPressedHightLight
                        ]}
                        numberOfLines={item.pressed ? 1 : undefined}
                        ellipsizeMode={item.pressed ? 'tail' : undefined}
                      >
                        {item.title}
                      </Text>
                    </TouchableOpacity>
                    {item.pressed &&
                      <View style={drawerStyles.menuItemPressedView}>
                        <View style={drawerStyles.flex}>
                        </View>
                        <View style={[styles.rowCenter, drawerStyles.endIconsContainer]} onTouchStart={() => { this.childResponser() }}>
                          {!this.state.cloneItem.isDefault && <TouchableOpacity hitSlop={styles.hitSlop} activeOpacity={0.5} onPress={() => this.setDefaultCollection()}>
                            <CustomIcons style={drawerStyles.menuIcon} name="icon-pin-line" />
                          </TouchableOpacity>}
                          {this.state.cloneItem.type != staticConfig.collectionType && <TouchableOpacity hitSlop={styles.hitSlop} activeOpacity={0.5} style={drawerStyles.headerIconContainer} onPress={() => this.editTitle()}>
                            <CustomIcons style={drawerStyles.editIcon} name="icon-edit-line" />
                          </TouchableOpacity>}
                          {!this.state.cloneItem.isDefault && this.state.cloneItem.type != staticConfig.collectionType && <TouchableOpacity hitSlop={styles.hitSlop} activeOpacity={0.5} style={drawerStyles.headerIconContainer} onPress={() => this.deleteCollection()}>
                            <CustomIcons style={drawerStyles.editIcon} name="icon-delete-line" />
                          </TouchableOpacity>}
                        </View>
                      </View>
                    }
                  </>

                }
              />
            }

            {this.state.addCollectionModal &&
              <AddEditCollection
                initialValue={searchCol}
                collectionList={collectionList}
                title={translate("NC_TITLE")}
                placeholder={translate("ADD_COLLECTION_DATA")}
                inputTextCallback={this.getAddCollectionText}
                rightButtonCallback={this.onSaveAddCollection}
                closeCallback={this.closeAddCollectionModal}
                hideCallback={this.closeAddCollectionModal}
              />
            }

            {this.state.editTitleCollectionModal &&
              <AddEditCollection
                collectionList={collectionList}
                title={translate("RENAME_COLLECTION")}
                placeholder={translate("RENAME_COLLECTION_DATA")}
                initialValue={this.state.initialValue}
                inputTextCallback={this.getEditTitleCollectionText}
                rightButtonCallback={this.onSaveEditTitleCollection}
                closeCallback={this.closeEditTitleCollectionModal}
                hideCallback={this.closeEditTitleCollectionModal}
              />
            }

            {this.state.deleteCollectionModal &&
              <AddEditCollection
                title={translate("DELETE_COLLECTION")}
                closeCallback={this.closeDeleteCollectionModal}
                hideCallback={this.closeDeleteCollectionModal}
                rightButtonCallback={this.onDeleteCollection}
                collectionName={cloneIt}
              />
            }


            {this.state.openTagModal ?
              <TagBottomSheet
                navigation={this.props.navigation}
                articleItem={cloneIt}
                tagList={cloneIt.tagList}
                addTagPress={this.addTagsFromList.bind(this)}
                hideCallback={this.closeTagBottomSheet} /> : null}

            <GuideView
              slides={guideImageJson.Collections}
              screen={"Collections"}
              showGuide={this.state.showGuide}
              closeGuide={this.closeGuide}
              hideCallback={this.hideModalCallBack}
            />
          </View>
        </HideKeyboard>
      </>

    var headerBar =
      <View style={styles.newHeaderContainer}>
        <View style={styles.newTopHeaderContainer}>
          <Tooltip
            topAdjustment={Platform.OS === 'android' ? -StatusBar.currentHeight : 0}
            isVisible={this.state.showCollectionGuide}
            useReactNativeModal={true}
            animationType
            showChildInTooltip={false}
            disableShadow={true}
            backgroundColor="transparent"
            closeOnBackgroundInteraction={false}
            onDismiss={() => {
              this.callBacktoDissmiss("showCollection")
            }}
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
              }}
                title={translate("COLLECTION_TITLE_GUIDE")}
                subtitle={translate("COLLECTION_DES_GUIDE")}
                iconName={"icon-collections-line"}
              />
            }
            placement="bottom"
            onClose={() => {
              this.setState({ showCollectionGuide: false })
              if (Platform.OS == "android") {
                this.callBacktoDissmiss("showCollection")
              }
            }}
          >
            <TouchableOpacity hitSlop={styles.hitSlop} activeOpacity={0.7} style={styles.rowCenter} onPress={() => {
              this.drawer?.openDrawer();
              let dismissObj = {
                screenName: screenNames.Collections,
                fromAutoDismiss: true,
              }
              setProvider.onBoardingGuideShown("showCollection", dismissObj)
            }}>
              <View style={styles.newMenuButtonContainer}>
                <CustomIcons style={styles.newMenuButtonIcon} name="icon-collections-line" />
              </View>
            </TouchableOpacity>
          </Tooltip>
          <CustomIcons style={styles.menuArrowButtonIcon} name="icon-right-line" />
          <View style={styles.newHeaderLeftButtonView}>
            <Text style={[CommonFontStyles.header2_semiBold, styles.newHeaderLeftButtonText]} numberOfLines={1}>{varProvider.selectedCollectionName}</Text>
          </View>
          <View style={styles.newHeaderContainer}>
            {/* <TouchableOpacity activeOpacity={0.5} disabled={this.state.articleLength == 0} style={[styles.newHeaderRightButtonView, styles.newHeaderSecondRightButtonView]} onPress={() => this.openFilters()}>
              <CustomIcons style={[styles.newHeaderRightButtonIcon, this.state.articleLength == 0 && !this.state.isFilter && { color: EStyleSheet.value('$stroke2 }]} name="icon-sort-line" />
            </TouchableOpacity> */}
            <TouchableOpacity activeOpacity={0.5} disabled={this.state.articleLength == 0 && !this.state.isFilter} style={styles.newHeaderRightButtonView} onPress={() => this.changeView()}>
              <CustomIcons style={[styles.newHeaderRightButtonIcon, styles.marginStartTopBtn, this.state.articleLength == 0 && { color: EStyleSheet.value("$stroke2") }]} name={this.state.isCardView ? "icon-list-line" : "icon-thumbnail-line"} />
            </TouchableOpacity>
          </View>
        </View>
      </View>

    return (
      <>

        {
          this.state.isFocused &&
          <SuggestRecentSearchComponent
            currentTitle={varProvider.selectedCollectionName}
            searchText={searchText}
            setSearchInputValue={this.setSearchInputValue.bind(this)}
            isVPNConfigAccepted={this.state.isVPNConfigAccepted}
            isVPNOptional={this.state.isVPNOptional}
            isTyping={this.state.isTyping}
            addBookmarkMode={false}
            openBrowserSearch={(str, source) => this.openBrowserSearch(str, source)}
            isKeywordSearchAvailable={true}
            isDefaultSearchActive={varProvider.isDefaultSearchActive}
            fromHome={false}
          />
        }
        {this.state.openUniversalSearch && _UniversalSearch({ clickTime, "isSearchActive": isSearchActive, "searchText": searchText, "isVPNConfigAccepted": this.state.isVPNConfigAccepted, "refScreen": screenNames.Collections, "tabIndDeepLink": uniTabIndex })}

        <LinearGradient style={{ flex: 1, }} colors={colorUtils.LinearBg()} useAngle={true} angle={169}>
          <View style={[styles.drawerMainContainer]} onTouchStart={() => { this.parentResponser() }}>
            {/* to render list of suggested keywords/words for typed keywords */}

            <DrawerLayout
              drawerWidth={width}
              drawerBackgroundColor={EStyleSheet.value('$white')}
              ref={(_drawer) => { this.drawer = _drawer; varProvider.colDrawer = _drawer; }}
              onDrawerClose={() => { this.onDrawerClose() }}
              onDrawerOpen={() => this.setState({ drawerOpen: true })}
              drawerPosition={DrawerLayout.positions.Left}
              drawerLockMode={drawerLockMode}
              renderNavigationView={() => menu}>
              <View style={styles.mainContainer}>
                {headerBar}
                {this.state.articleLoading &&
                  <ArticleLoader isCard={varProvider.isCardView} isCollectionTab={true} />
                }
                {!this.state.articleLoading && numberOfCards && this.state.isCardView &&
                  <FlatList
                    columnWrapperStyle={numberOfCards > 1 && styles.articleLoadingList}
                    bounces={articleList.length == 0 ? false : true}
                    contentContainerStyle={[
                      articleList.length == 0 && {
                        justifyContent: this.state.loadHint && varProvider.selectedCollectionName == varProvider.defaultCollectionName ? 'flex-start' : 'center',
                        height: this.state.loadHint && varProvider.selectedCollectionName == varProvider.defaultCollectionName ? "120%" : "100%"
                      }]}
                    data={articleList}
                    extraData={this.state.refresh}
                    numColumns={numberOfCards}
                    key={numberOfCards}
                    ListFooterComponent={this.renderFooter}
                    ListEmptyComponent={this.renderEmpty}
                    ListHeaderComponent={this.renderHeader}
                    onEndReached={this.handleLoadMore}
                    onEndReachedThreshold={0.5}
                    renderItem={this._renderCardView}
                    onScrollBeginDrag={() => this.scrollHandler(true)}
                    onMomentumScrollBegin={() => this.scrollHandler(true)}
                    onMomentumScrollEnd={() => this.scrollHandler(false)}
                    onScrollEndDrag={() => this.scrollHandler(false)}
                  />
                }
                {!this.state.articleLoading && !this.state.isCardView &&
                  <FlatList
                    bounces={articleList.length == 0 ? false : true}
                    contentContainerStyle={[
                      varProvider.isAiChatbotEnabled && styles.bottomPaddingList,
                      articleList.length == 0 && {
                        justifyContent: this.state.loadHint && varProvider.selectedCollectionName == varProvider.defaultCollectionName ? 'flex-start' : 'center',
                        height: this.state.loadHint && varProvider.selectedCollectionName == varProvider.defaultCollectionName ? "120%" : "100%"
                      }]}
                    data={articleList}
                    extraData={this.state.refresh}
                    ListFooterComponent={this.renderFooter}
                    ListEmptyComponent={this.renderEmpty}
                    ListHeaderComponent={this.renderHeader}
                    onEndReached={this.handleLoadMore}
                    onEndReachedThreshold={0.5}
                    renderItem={this._renderListView}
                    onScrollBeginDrag={() => this.scrollHandler(true)}
                    onMomentumScrollBegin={() => this.scrollHandler(true)}
                    onMomentumScrollEnd={() => this.scrollHandler(false)}
                    onScrollEndDrag={() => this.scrollHandler(false)}
                  />
                }
                {
                  this.state.actionSheetModal &&
                  <CollectionActionSheet
                    closeCallback={this.closeActionSheetModal.bind(this)}
                    hideCallback={this.hideActionSheetModal.bind(this)}
                    data={this.state.asList} />
                }
                {this.state.editTitleModal &&
                  <EditTitle
                    inputTextCallback={this.getEditTitleText}
                    closeCallback={this.closeEditTitleModal}
                    hideCallback={this.closeEditTitleModal}
                    initialValue={this.state.initialValue}
                    rightButtonCallback={this.onSaveEditTitle}
                  />
                }
                {this.state.deleteArticleModal &&
                  <CustomBottomModal
                    title={translate("DELETE_ARTICLE")}
                    subTitle={translate("DELETE_ARTICLE_DATA")}
                    item={cloneIt}
                    closeCallback={this.closeDeleteArticleModal}
                    rightButtonCallback={this.onDeleteArticle}
                  />
                }
                {
                  this.state.openCloseCitation && cloneIt &&
                  <CiteSavedArticle
                    data={cloneIt}
                    closeCallback={() => this.openCloseCitation(false)} />
                }
              </View>
            </DrawerLayout>
          </View>
        </LinearGradient>
        <HeaderComponent
          badgeCount={this.state.badgeCount}
          searchText={searchText}
          makeSearchInputFocusable={this.state.makeSearchInputFocusable}
          isMicVisible={this.state.isMicVisible}
          screenName={screenNames.Collections}
          onPressProfileInstitute={() => {
            this.props.navigation.navigate('ProfileInstitute', { refScreen: screenNames.Collections })
          }}
          onPressArticleNotifier={() => {
            this.props.navigation.navigate('ArticleNotifier', { "url": "", "refScreen": screenNames.Collections });
          }}
          isVPNConfigAccepted={this.state.isVPNConfigAccepted}
          isVPNOptional={this.state.isVPNOptional}
          onFocus={() => this.onFocus()}
          onBlur={() => this.onBlur()}
          onChangeText={(text) => { this.getSearchText(text) }}
          onSubmitEditing={(text) => this.headerOnSubmitEditing()}
          overrideLogoUrl={varProvider.overrideLogoUrl}
          logoUrl={varProvider.logoUrl}
          openBrowserSearch={(str, source) => this.openBrowserSearch(str, source)}
          shakeVpnDialogue={() => {
            varProvider.contentClicked = true;
          }}
          navigation={this.props.navigation}
          isSugestedSearchActive={this.state.isFocused}
          isKeywordSearchAvailable={true}
          logoWidth={varProvider.logoWidth}
          logoContainerWidth={varProvider.logoContainerWidth}
          islogoContainerTransparent={varProvider.isLogoContainerTransparent}
        />
        {(varProvider.isAiChatbotEnabled && !varProvider.isUniversalSearchActive && !this.state.isFocused) &&
          <View style={varProvider.isUniversalSearchActive && styles.aichatBotbottom}>
            <AIChatBotComponent scroll={this.state.scroll} />
          </View>
        }
      </>
    );
  }
}