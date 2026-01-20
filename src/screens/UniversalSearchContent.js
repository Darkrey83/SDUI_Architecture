import React from 'react';
import { Animated, Text, View, Platform, FlatList, BackHandler, ActivityIndicator, TouchableOpacity, Image } from 'react-native';
import styles from '../styles/UniversalSearch'
import { translate } from '../locales/i18n';
import EStyleSheet from 'react-native-extended-stylesheet';
import * as conProvider from '../utils/ConProvider';
import * as varProvider from '../utils/VarProvider';
import * as connection from '../utils/Connection';
import * as apiProvider from '../utils/ApiProvider';
import * as insProvider from '../utils/InsProvider';
import * as analyticsProvider from '../utils/AnalyticsProvider';
import * as chatBotProvider from '../utils/ChatBotProvider';
import * as homeProvider from '../utils/HomeProvider';
import staticConfig from '../config/staticConfig';
import imageJson from '../config/imageJson';
import config from '../config/config';
import screenNames from '../config/screenNames';
import Modal from 'react-native-modal';
import AsyncStorage from '@react-native-async-storage/async-storage';
import EmptyScreen from '../components/EmptyScreen';
import { messageService } from '../utils/MsgService';
import { TabActions } from '@react-navigation/native';
import NativeReachabilityModule from '../components/NativeReachabilityModule';
import VPNModule from '../components/VPNModule';
import ContentList from '../components/ContentList';
import ContentDesc from '../components/ContentDesc';
import MultiUrl from '../components/MultiUrl';
import * as toastProvider from '../utils/ToastProvider';
import ArticleLoader from '../components/ArticleLoader';
import UserStatus from '../components/UserStatus';
import LoadingView from '../utils/Loader';
import moment from 'moment';
import EResourceFilters from '../components/EResourceFilters';
import CustomIcon from '../components/CustomIcon';
import { CommonFontStyles } from '../fonts';
import { moderateScale } from '../utils/Scaling';
import * as colorUtils from '../utils/colorUtils';
import env from 'react-native-config'
import AIChatBotComponent from '../components/AIChatBotComponent';
import { TriggerKeys } from '../utils/defaultTriggers';
import LinearGradient from 'react-native-linear-gradient';
import OpenAccessListUniversalWidget from '../components/OpenAccessListUniversalWidget';
import UsersInterestComponent from '../components/UsersInterestComponent';
import Spinner from 'react-native-spinkit';

var contentList, currentType, noMoreData, isInfiniteOn, isListFromGraph, graphError, filterApply = false,
  shouldShowJournalDetail, pagingCount = config.contentPagingCount, searchResultJson,
  multiUrlsList = [], msg, statusTitle, imagePath, refScreen, clickTime, isSearchActive, facetDataLoadedCount = 0,
  paginationFlagForSearchEvent = true, currentRandomId, cloneIt, conVPNObserver, selectedSortValue = 1,
  subjectNames = [], publisherNames = [], selectedTypeArrName = [], facetsList = [], newFacetsList = [], filterList = [];
var imageIndex = 0, randomNumber, isFromUniversalSearch = false;
class UniversalSearchContent extends React.PureComponent {
  constructor(props) {
    super(props);
    this.state = {
      isCardView: varProvider.isCardViewContent,
      refresh: false,
      searchLoading: false,
      actionSheetHide: true,
      contentLoading: true,
      contentList: [],
      footerLoading: false,
      errorModal: false,
      multiUrlsView: false,
      isVPNConfigAccepted: true,
      isVPNOptional: true,
      contentDescOpen: false,
      multiUrlsView: false,
      isFilterModalHidden: false,
      isLoadingFacet: true,
      scroll: false,
    };
    graphError = "";
    searchResultJson = {
      "text": "",
      "isResult": ""
    };
    isInfiniteOn = false;
    isFromUniversalSearch = false;
    contentList = [];
    this.errorCode = 0;
    this.universalTabObserverEvent = null
    this.buttonCallback = this.buttonCallback.bind(this);
    this.callbackFavorite = this.callbackFavorite.bind(this);
    this.openContent = this.openContent.bind(this);
    this.openVpnInfo = this.openVpnInfo.bind(this);
    this.callbackVpnInfo = this.callbackVpnInfo.bind(this);
    this.viewDetails = this.viewDetails.bind(this);
    this.insertIntoContentList = this.insertIntoContentList.bind(this)
    this.shakeAnimation = new Animated.Value(0)
    varProvider.currentScreen = screenNames.UniversalSearchContent;
    const { params } = this.props.route;
    refScreen = params.refScreen;
    clickTime = params.clickTime;
    isSearchActive = params.isSearchActive;
    randomNumber = Math.floor(Math.random() * 10) + 1;
  }

  startProcess() {
    if (connection.isConnectedFun()) {
      insProvider.getUserProfile().then(() => {
        //checking user status
        this.checkUserStatus();
      }).catch((error) => {
        this.contentError(error, 0);
      });
    }
  }

  componentDidMount() {
    BackHandler.addEventListener('hardwareBackPress', this.handleBackPress);
    if (varProvider.searchUniversalText)
      this.searchAPI();

    this.checkIfVPNCreated();
    this.startProcess();
    AsyncStorage.getItem("shouldShowJournalDetail").then((value) => {
      shouldShowJournalDetail = value;
    })

    connection.orientationLockForMobile();
    this._unsubscribe = this.props.navigation.addListener('focus', () => {
      varProvider.searchUniversalTab = 0;
      isSearchActive = false;
      clickTime = "";
      varProvider.currentScreen = screenNames.UniversalSearchContent;
      if (varProvider.searchUniversalText.length > 0) {
        if (searchResultJson["text"] == varProvider.searchUniversalText && searchResultJson["isResult"] && contentList.length != 0) {
          //same text and result is already fetched
        } else {
          this.searchAPI();
        }
      } else {
        searchResultJson["text"] = "";
        searchResultJson["isResult"] = false;
        varProvider.searchUniversalText = "";
        contentList = [];
        this.setState({ contentLoading: false })
      }
      this.setState({ refresh: !this.state.refresh })
      varProvider.contentClicked = false; //load vpn banner shake animation when user clicked library items and vpn is not connected
    });

    //Receiving continuous msg service 
    this.subscription = messageService.getMessage().subscribe((data) => {
      if (data != undefined) {
        if (data.message && data.tab == 0) {
          isFromUniversalSearch = true;
          filterApply = false;
          this.universalTabObserverEvent = { "currentUniversalTab": staticConfig.eResources, "previousUniversalTab": "", "route": screenNames.UniversalSearchContent }
          this.searchAPI(data.message);
          isSearchActive = true;
          paginationFlagForSearchEvent = true;
          clickTime = moment().format('hh:mm:ss a');
          this.getFacetsForContent(false);
          filterList = [];
        }
      } else if (varProvider.searchUniversalTab == 0) {
        contentList = [];
        this.setState({ refresh: !this.state.refresh, contentLoading: false });
      }
    });

    varProvider.connectionObserver.subscribe(() => {
      let isConnected = connection.isConnectedFun();
      if (!isConnected) {
        this.showNoInternetError();
      }

      if (isConnected && this.state.errorModal && varProvider.searchUniversalText)
        this.searchAPI();
    });

    conVPNObserver = varProvider.vpnObserver.subscribe(async (res) => {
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
      // console.log('vpnObserver Universal:==>', res, shouldCheckVPN);
      if (res) {
        this.getFacetsForContent(false)
      } else {
        //when filter applied or not if vpn gets removed then we'll clear all filter and facets to empty
        filterList = [];
        facetsList = [];
        newFacetsList = [];
      };
    })

    this.filterListener = this.props.navigation.addListener('universalFilterPress', (pressEvent) => {
      if (pressEvent.data.selectedTab == screenNames.UniversalSearchContent) {
        this.openFilterAfterLoadFacet();
      }
    })

    this.prevUniversalTabObserver = varProvider.prevUniversalTabObserver.subscribe((pressEvent) => {
      if (pressEvent.route === screenNames.UniversalSearchContent) {
        this.universalTabObserverEvent = pressEvent
        // console.log('Previous Tab Index universal content:', pressEvent);
      }
    })

  }

  openFilterAfterLoadFacet = () => {
    this.setState({ isLoadingFacet: false });
    this.getFacetsForContent(true).then(() => {
      this.setState({ isFilterModalHidden: true, isLoadingFacet: true });
    });
  }

  gotoOrderList = () => {
    if (connection.isConnectedFun()) {
      const { navigate } = this.props.navigation;
      navigate('MyOrders', { refScreen: screenNames.UniversalSearchContent, isVPNConfigAccepted: this.state.isVPNConfigAccepted });
    } else {
      let props = {
        type1: toastProvider.TOAST_ERROR,
        title1: translate("PLEASE_CONNECT")
      }
      toastProvider.show(props);
    }
  }

  componentWillUnmount() {
    this.dimensionEventListner?.remove();
    this.filterListener();
    this.subscription.unsubscribe();
    conVPNObserver.unsubscribe();
    this._unsubscribe();
    BackHandler.removeEventListener('hardwareBackPress', this.handleBackPress);
    this.clearAllFacetValues();
    if (this.props.route?.params?.closeCallbackForActiveModal) {
      this.props.route?.params?.closeCallbackForActiveModal()
    }
  }

  handleBackPress = () => {
    if (this.state.contentDescOpen || this.state.isFilterModalHidden) {
      this.setState({ contentDescOpen: false, isFilterModalHidden: false });
      return true;
    } else {
      return false;
    }
  }
  //get userstatus and accordingly show appropriate message
  checkUserStatus = () => {
    // console.log("check user status function");
    AsyncStorage.multiGet(["userStatus", "instituteName"]).then((data) => {
      // console.log("asyncstorage multiget");
      // console.log(data);
      var userStatus = data[0][1];
      var instituteName = data[1][1];
      if (userStatus == "BLOCKED") {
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

  callbackVpnInfo = () => {
    this.setState({
      permissionModal: true
    });
  }

  openVpnInfo = () => {
    this.setState({
      permissionModal: false
    });
    const { navigate } = this.props.navigation;
    navigate('VpnInfo', { "isModal": true, "shouldShowDNSSetting": false, "callbackVpnInfo": this.callbackVpnInfo, "refScreen": screenNames.UniversalSearchContent });
  }


  closeEResourceFilter = (value) => {
    this.setState({ isFilterModalHidden: false });
    if (!value && filterList?.length == 0) {
      subjectNames = [];
      publisherNames = [];
      selectedTypeArrName = [];
      const updatedDataArray = newFacetsList?.map((section) => {
        return {
          ...section,
          data: section.data.map((item) => {
            return { ...item, isSelected: false };
          }),
        };
      });
      newFacetsList = updatedDataArray;
      this.getFacetsForContent(true);
    } else {
      this.updateFacetsForContent();
    }
  }

  removeAllFilters() {
    if (connection.isConnected) {
      filterApply = true;
      filterList = [];
      subjectNames = [];
      selectedTypeArrName = [];
      publisherNames = [];
      this.searchAPI();
      this.getFacetsForContent(true);
    } else {
      let props = {
        type1: toastProvider.TOAST_ERROR,
        title1: translate("PLEASE_CONNECT")
      }
      toastProvider.show(props);
    }
  }

  clearAllFacetValues() {
    filterApply = false;
    subjectNames = [];
    selectedTypeArrName = [];
    publisherNames = [];
    filterList = [];
    this.getFacetsForContent(true);
  }

  sortEResource = (type, _subjectNames, _publisherNames, _typeArrName) => {
    filterApply = true;
    selectedSortValue = type;
    subjectNames = _subjectNames;
    publisherNames = _publisherNames;
    selectedTypeArrName = _typeArrName;
    this.updateFacetsForContent();
    this.searchAPI();

    let tempFilterList = [];
    let tempPosthogFilterList = [];
    if (_typeArrName?.length > 0) {
      _typeArrName.forEach(element => {
        tempFilterList.push({ title: element, section: staticConfig.Type });
        tempPosthogFilterList.push({ title: 'Type' });
      });
    }
    if (_publisherNames?.length > 0) {
      _publisherNames.forEach(element => {
        tempFilterList.push({ title: element, section: staticConfig.Publisher });
        tempPosthogFilterList.push({ title: 'Publisher' });
      });
    }
    if (_subjectNames?.length > 0) {
      _subjectNames.forEach(element => {
        tempFilterList.push({ title: element, section: staticConfig.Subject });
        tempPosthogFilterList.push({ title: 'Subject' });
      });
    }
    //remove duplicate entries from sortfilter popup apply 
    const uniqueArray = Array.from(new Set(tempFilterList?.map(JSON.stringify))).map(JSON.parse);
    const sendTempPosthogFilterList = Array.from(new Set(tempPosthogFilterList?.map(JSON.stringify))).map(JSON.parse);
    filterList = uniqueArray;
    //filter posthog anayltics
    filterList?.length > 0 && analyticsProvider.logFilterPosthogEvent("Facet", staticConfig.Universal, sendTempPosthogFilterList, "", "", varProvider.searchUniversalText)
  }

  updateFacetsForContent() {
    if (this.state.isVPNConfigAccepted || this.state.isVPNOptional) {
      let selectedTypeSendParams;
      if (currentType == staticConfig.database || currentType == staticConfig.journal || currentType == staticConfig.ebook) {
        selectedTypeSendParams = conProvider.getInitialCurrentTypeArr(currentType)
      } else {
        selectedTypeSendParams = selectedTypeArrName
      }
      let tempJson = {
        "menuItemId": "",
        "facetsType": conProvider.getFacetsType(staticConfig.customInstituteContent),
        "type": selectedTypeSendParams,
        "subjectName": subjectNames,
        "publisherName": publisherNames,
        "first": config.facetPagingCount,
        "skip": 0,
        "keyword": varProvider.searchUniversalText
      };
      conProvider.getFacetsForContent(tempJson).then((res) => {
        const dataArray = conProvider.createDataArray(res.facets, subjectNames, publisherNames, selectedTypeSendParams);
        const selectedDataArray = conProvider.createDataArray(res.selectedFacets, subjectNames, publisherNames, selectedTypeSendParams);
        const newDataArray = dataArray?.map((dataItem) => {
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
        const latestArray = newDataArray?.map((dataItem) => {
          const matchingSelectedSection = selectedDataArray.find((selectedItem) => selectedItem.key === dataItem.key);

          if (matchingSelectedSection) {
            const updatedData = [...matchingSelectedSection.data, ...dataItem.data];
            return { ...dataItem, data: updatedData };
          }
          return dataItem;
        });
        newFacetsList = latestArray;
      });
    }
  }

  removeAppliedTopFilter(itemToRemove) {
    if (connection.isConnected) {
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
      const sendTempPosthogFilterList = Array.from(new Set(tempPosthogFilterList?.map(JSON.stringify))).map(JSON.parse);
      //filter posthog anayltics
      tempPosthogFilterList?.length > 0 && analyticsProvider.logFilterPosthogEvent("Facet", staticConfig.Universal, sendTempPosthogFilterList, "", "", varProvider.searchUniversalText)
      this.updateFacetsForContent()
      this.searchAPI();
    } else {
      let props = {
        type1: toastProvider.TOAST_ERROR,
        title1: translate("PLEASE_CONNECT")
      }
      toastProvider.show(props);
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
              this.logVPNEvent(true);
              AsyncStorage.setItem("isVPNLogged", "true");
            }
          });
          conProvider.updateProxyDetailsForIos(false);
          this.setState({ isVPNConfigAccepted: true });
        } else {
          // vpn analytics log
          this.logVPNEvent(false);
          this.setState({ isVPNConfigAccepted: false });
        }
      } else {
        // if (varProvider.enableProxy) {
        //   var isVPNConfigured = await VPNModule.isVPNConfigured();
        //   // console.log("check if vpn created: " + isVPNConfigured);
        //   if (isVPNConfigured) {
        //     AsyncStorage.getItem("isVPNLogged").then((isLogged) => {
        //       if (isLogged != "true") {
        //         this.logVPNEvent(true);
        //         AsyncStorage.setItem("isVPNLogged", "true");
        //       }
        //     });
        //     conProvider.updateProxyDetailsForAndroid(false);
            this.setState({ isVPNConfigAccepted: true });
          // } else {
          //   // vpn analytics log
          //   this.logVPNEvent(false);
          //   this.setState({ isVPNConfigAccepted: false });
          // }
        // }
      }
    }
    this.setState({ isVPNOptional: varProvider.isVPNOptional });
  }

  logVPNEvent(isCreated) {
    let vpnJson = {
      "isConfigured": isCreated ? "true" : "false"
    };
    analyticsProvider.logAnalyticsJson("VPN", vpnJson);
  }

  proceedWithVPNPermission(vpnFlag) {
    this.setState({ isVPNConfigAccepted: vpnFlag, permissionModal: false });
  }

  searchAPI(searchText) {
    if (searchText) {
      subjectNames = [];
      publisherNames = [];
      selectedTypeArrName = [];
    }
    let tempJson = {};
    tempJson["isFilter"] = true;
    tempJson["searchText"] = searchText ? searchText : varProvider.searchUniversalText;
    tempJson["first"] = pagingCount;
    tempJson["skip"] = 0;
    tempJson["type"] = selectedTypeArrName;
    tempJson["subjectName"] = subjectNames;
    tempJson["publisherName"] = publisherNames;
    tempJson["isFrom"] = staticConfig.Universal;
    tempJson["orderBy"] = selectedSortValue == 1 ? staticConfig.CREATEDATC : staticConfig.TITLE;
    tempJson["sortOrder"] = selectedSortValue == 1 ? staticConfig.DESC : staticConfig.ASC;
    // currentType = type ? type : "eResources";
    noMoreData = false;
    this.setState({ contentLoading: true });
    if (connection.isConnectedFun()) {
      this.loadContentList(tempJson);
      this.startProcess();
    }
    else {
      this.showNoInternetError();
    }

    if (varProvider.currentUserStatus === "EXPIRED") {
      this.errorCode = TriggerKeys.ContentAccessDenied;
      chatBotProvider.triggerAIChatBot({ errorCode: this.errorCode, screenNames: screenNames.UniversalSearchContent })
    }
  }

  //load institute content
  loadContentList(tempJson) {
    if (varProvider.currentUserStatus == "APPROVED") {
      currentRandomId = apiProvider.generateUUID();
      var localRandomId = currentRandomId;
      this.getContentGraph(tempJson, localRandomId);
    }
  }

  getContentGraph(tempJson, localRandomId) {
    conProvider.getUniversalSearchContentListGraph(tempJson).then((data) => {
      this.insertIntoContentList(data, tempJson, localRandomId, true)
      // console.log("get content list then");
      // console.log(data);
    }).catch((error) => {
      // console.log("get content list catch");
      // console.log(error);
      if (varProvider.activeScreen === screenNames.UniversalSearchContent) {
        (paginationFlagForSearchEvent && !filterApply) && analyticsProvider.logPostHogSearchEvent(varProvider.searchUniversalText, isFromUniversalSearch ? refScreen : staticConfig.Universal, staticConfig.Universal, clickTime, "", false, this.universalTabObserverEvent)
      }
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

  insertIntoContentList(data, tempJson, localRandomId) {
    if (localRandomId == currentRandomId) {
      this.contentSuccessPush(data, tempJson);
    }
    setTimeout(() => {
      isInfiniteOn = false;
    }, 400);
  }

  //process content data
  contentSuccessPush(data, tempJson) {
    if (data.length < pagingCount) {
      noMoreData = true;
    }
    if (tempJson.skip == 0) {
      contentList = [];
    }
    if (data.length != 0) {
      searchResultJson["text"] = tempJson.searchText;
      searchResultJson["isResult"] = true;
    }
    for (var i = 0; i < data.length; i++) {
      var initials = data[i].title.charAt(0).toUpperCase();
      var type = data[i].type;
      var issn = data[i].issn;
      var eissn = data[i].eissn;
      var cid = data[i].contentId;
      var url = data[i].url;
      var isbn = data[i].isbn;
      var eisbn = data[i].eisbn;
      var libCoverImage = data[i].libCoverImage;
      var isLottieEnabled = data[i].isLottieEnabled == 1 ? true : false;
      var isReprintDeskEnabled = data[i].isReprintDeskEnabled == 1 ? true : false;
      var contentUpdatedAt = data[i].contentUpdatedAt;
      var s3ImageVersion = data[i].s3ImageVersion;
      var contentImage = this.loadContentImageFast(issn, eissn, type, cid, isLottieEnabled, libCoverImage, contentUpdatedAt, isbn, eisbn, s3ImageVersion);
      var phImage = conProvider.getBgContentImage(type, url);
      var smallImage = conProvider.getContentImageSmall(type, data);
      var showFavAlert = false;
      const isKeyPresent = data[i].hasOwnProperty('parent');
      // console.log('isKeyPresent',isKeyPresent);
      if (type != staticConfig.API && isKeyPresent) {
        var parentList = data[i].parent;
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
      var multiUrls = data[i].multiUrls ? JSON.parse(data[i].multiUrls) : null
      contentList.push({
        "id": data[i].id,
        "title": data[i].title,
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
        "multiUrls": multiUrls,
        "isLottieEnabled": isLottieEnabled,
        "isReprintDeskEnabled": isReprintDeskEnabled,
        "customInsContentId": data[i].customInsContentId,
        "contentType": data[i].contentType,
        "instituteTag": JSON.parse(data[i].instituteTag) ? JSON.parse(data[i].instituteTag) : []
      });
    }
    graphError = ""

    this.setState({
      searchLoading: false,
      contentLoading: false,
      footerLoading: false,
      errorLoading: false,
      accessDenied: false,
      errorModal: false,
      refresh: !this.state.refresh
    });
    let isDataFound = contentList?.length > 0 ? true : false;

    if (!isDataFound && varProvider.searchUniversalText?.length !== 0) {
      this.errorCode = TriggerKeys.ContentNotFound;
    }
    if (this.errorCode) {
      chatBotProvider.triggerAIChatBot({ errorCode: this.errorCode, screenNames: screenNames.UniversalSearchContent })
    }
    if (varProvider.activeScreen === screenNames.UniversalSearchContent) {
      (paginationFlagForSearchEvent && !filterApply) && analyticsProvider.logPostHogSearchEvent(varProvider.searchUniversalText, isFromUniversalSearch ? refScreen : staticConfig.Universal, staticConfig.Universal, clickTime, "", isDataFound, this.universalTabObserverEvent)
    }
  }

  //error to show when content fetching fails
  contentError(error, skipVal) {
    if (skipVal > pagingCount - 1) {
      //error while fetching next 30 article
      graphError = ""
      this.setState({ contentLoading: false, footerLoading: false, errorLoading: false, searchLoading: false });
    } else {
      connection.getGraphError(error).then((data) => {
        graphError = data
        this.setState({
          errorLoading: true,
          contentLoading: false,
          footerLoading: false,
          accessDenied: false,
          errorModal: false,
          searchLoading: false,
        });
      })
    }
  }

  //root error message on full screen
  showError(msg, imagePath) {
    graphError = ""
    this.setState({
      accessDenied: true,
      deniedMessage: msg,
      contentLoading: false,
      searchLoading: false,
      errorModal: true,
      isButton: false,
      imagePath: imagePath,
      errorLoading: false
    });
  }

  renderFooter = () => {
    if (!this.state.footerLoading) return null;

    return (
      <View style={styles.loaderIndicator}>
        <LoadingView />
      </View>
    );
  };

  handleLoadMore = () => {
    if (contentList.length > pagingCount - 1) {
      if (!noMoreData) {
        if (!isInfiniteOn) {
          this.setState({ footerLoading: true });
          paginationFlagForSearchEvent = false;
          isInfiniteOn = true;
          var skipCount = contentList.length;
          let tempJson = {};
          tempJson["isFilter"] = true;
          tempJson["searchText"] = varProvider.searchUniversalText;
          tempJson["first"] = pagingCount;
          tempJson["skip"] = skipCount;
          tempJson["type"] = selectedTypeArrName;
          tempJson["subjectName"] = subjectNames;
          tempJson["publisherName"] = publisherNames;
          tempJson["isFrom"] = staticConfig.Universal;
          tempJson["orderBy"] = selectedSortValue == 1 ? staticConfig.CREATEDATC : staticConfig.TITLE;
          tempJson["sortOrder"] = selectedSortValue == 1 ? staticConfig.DESC : staticConfig.ASC;
          this.loadContentList(tempJson);
        }
      }
    } else {
      if (isListFromGraph)
        noMoreData = true;
    }
  };

  callbackFavorite = (isFavorite) => {
    cloneIt.isFavorite = isFavorite;
    this.setState({ refresh: !this.state.refresh });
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

  async openContent(item, index, imageIndex) {
    cloneIt = item;
    this.errorCode = TriggerKeys.PublisherSubcriptionExpired;
    const { navigate } = this.props.navigation;
    if (item.type == staticConfig.journal) {
      if (this.state.isVPNConfigAccepted || this.state.isVPNOptional) {
        if ((item.issn || item.eissn) && shouldShowJournalDetail == "true") {
          if (item.parent) {
            navigate('JournalArticles', { "journalItem": item, "callbackFavorite": this.callbackFavorite, "refScreen": varProvider.currentScreen });
          } else {
            this.callBackOpenBrowser(item.url, item, index)
          }
        } else {
          if (connection.isConnectedFun()) {
            if ((varProvider.halfAlertViewShown == null && varProvider.halfAlertViewShown != true) || (varProvider.halfAlertViewShown != true && varProvider.checkIf24HoursPassed)) {
              navigate("BrowserViewAlert", { "refScreen": screenNames.Content, "callBackOpenBrowser": this.callBackOpenBrowser.bind(this, item.url, item, index) });
            } else {
              this.callBackOpenBrowser(item.url, item, index)
            }
          } else {
            let props = {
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
                item.multiUrls?.map((multiUrlsitem) => {
                  multiUrlsList.push({ title: multiUrlsitem.resourceGroup.name, onPressFun: this.openContentUrl.bind(this, multiUrlsitem.url, true, item, index) }) // true represent that there are more then one multiUrl
                })
                cloneIt["randomNumber"] = imageIndex;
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
        varProvider.contentClicked = true; //this flag is for shake animation of VPN banner while clicking lib item

      } else {
        let props = {
          type1: toastProvider.TOAST_ERROR,
          title1: translate("PLEASE_CONNECT")
        }
        toastProvider.show(props);
      }
    }
  }

  openContentUrl = async (url, isMultiUrl, _item, index) => {
    const { navigate } = this.props.navigation;
    if (isMultiUrl) {
      this.setState({ multiUrlsView: false })
      multiUrlsList = []
    }
    if ((varProvider.halfAlertViewShown == null && varProvider.halfAlertViewShown != true) || (varProvider.halfAlertViewShown != true && varProvider.checkIf24HoursPassed)) {
      navigate("BrowserViewAlert", { "refScreen": varProvider.currentScreen, "callBackOpenBrowser": this.callBackOpenBrowser.bind(this, url, _item, index) });
    } else {
      this.callBackOpenBrowser(url, _item, index)

    }
  }
  callBackOpenBrowser = (url, item, index) => {
    var pubApiUrl = url;
    if (pubApiUrl.includes(config.pubApiShort)) {
      pubApiUrl = pubApiUrl.replace(/:token/g, varProvider.lastToken);
    }
    analyticsProvider.logContentOpenEvent(staticConfig.internal, item, screenNames.universalSection);
    analyticsProvider.logOpenEResourcePostHogEvent(staticConfig.Universal, item, index)
    const { navigate } = this.props.navigation;
    navigate("BrowserView", { url: pubApiUrl, "refScreen": varProvider.currentScreen, errorCode: this.errorCode });
  }


  favoriteContent = (item) => {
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

      if (item.type == staticConfig.file || item.type == staticConfig.link) {
        conProvider.favoriteLiksFilesContentGraph(tempJson, secondArg).then((data) => {
        }).catch((error) => {
        });
      } else {
        conProvider.favoriteContentGraph(tempJson, secondArg).then(() => {
          // if (item.type == staticConfig.journal && item.isFavorite) {
          //   jaProvider.cacheJournalArticles();
          // }
        }).catch(() => {
        });
      }
      let resJson = {};
      resJson["updateList"] = true;
      varProvider.linksFilesRefreshListObserver.next(resJson);
      this.setState({ refresh: !this.state.refresh });
    }
    else {
      let props = {
        type1: toastProvider.TOAST_ERROR,
        title1: translate("PLEASE_CONNECT")
      }
      toastProvider.show(props);
    }
  }
  viewDetails(item, randomNumber) {
    this.setState({ contentDescOpen: true });
    cloneIt = item;
    cloneIt["randomNumber"] = randomNumber;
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

  buttonCallback = () => {
    this.searchAPI();
  }

  onUCSuccessCancel = (value) => {
    this.setState({ UCSelectionModal: value });
  }


  renderFooterImg = () => {
    return (
      <View style={styles.mainCardFooterContainer}>
        <LinearGradient
          start={{ x: 0.9, y: 0 }}
          colors={[EStyleSheet.value("$openAccessGradient11"), EStyleSheet.value("$openAccessGradient22")]}
          style={[styles.mainCardFooterSubContainer]}>
          <TouchableOpacity
            activeOpacity={1}
            onPress={() => this.props.navigation.jumpTo(screenNames.UniversalOAArticle)}
            style={styles.footerInstituteMainIconView}>
            <Text style={[CommonFontStyles.header1_bold, styles.foolterTitle]}>
              {translate("EXPORE_OA_ARTICLES")}
            </Text>
            <View style={styles.rowCenter}>
              <View style={styles.viewMoreView}>
                <Text style={[CommonFontStyles.subTitle1_bold, styles.foolterTitle]}>
                  {translate("VIEW_MORE")}
                </Text>
                <CustomIcon style={styles.footerIcon} name={"icon-right-line"} />
              </View>
            </View>
          </TouchableOpacity>
          <View style={styles.footerEndImg}>
            <Image
              style={styles.contentRemoteImage}
              source={imageJson.open_access_articles}
              resizeMode={'cover'}
            />
          </View>
        </LinearGradient>
      </View>
    );
  };


  callbackAddLink = (tempList) => {
    homeProvider.insertBookmarkLink(tempList, 0).then(() => { });
  }

  openDeeplink = (url) => {
    if (url?.includes(env.DEEPLINK_URL)) {
      varProvider.deepLinkUrl = url;
      if (varProvider.modalClosedObserver) {
        let resJson = {
          "home": true,
          "other": false,
          "screen": screenNames.UniversalSearchContent,
        }
        varProvider.modalClosedObserver.next(resJson);
      }
    } else {
      const { navigate } = this.props.navigation;
      navigate("BrowserView", { url: url, "refScreen": screenNames.UniversalSearchContent });
    }
  }

  renderFooterOAList = () => {
    return (
      <OpenAccessListUniversalWidget
        isConnected={connection.isConnectedFun()}
        openDeeplink={this.openDeeplink}
        callbackAddLinks={this.callbackAddLink}
        callbackOpenUCDialog={() => this.onUCSuccessCancel(true)}
      />
    );
  };

  _renderContentCard = ({ item, index }) => {
    if (contentList.length > 0) {
      if (index % 20 == 0) {
        imageIndex = 1;
      } else {
        imageIndex++;
      }
    }

    return (
      <View>
        <ContentList
          type={item.type}
          isVPNConfigAccepted={this.state.isVPNConfigAccepted || this.state.isVPNOptional}
          data={item}
          openContent={(item.type == staticConfig.file || item.type == staticConfig.link)
            ? this.checkS3Url.bind(this, item, index, imageIndex)
            : this.checkExternalAlert.bind(this, item, index, imageIndex)}
          favoriteContent={this.favoriteContent}
          viewDetails={this.viewDetails}
          isCardViewContent={this.state.isCardView}
          randomNumber={imageIndex}
          isFrom={screenNames.UniversalSearchContent}
          searchText={varProvider.searchUniversalText}
        />
        {index === randomNumber && contentList?.length > 10 && this.renderFooterImg()}
        {index === randomNumber + 5 && contentList?.length > 10 && this.renderFooterOAList()}

        {
          index === contentList?.length - 1 && contentList?.length < 5 &&
          <>
            {this.renderFooterOAList()}
          </>
        }

        {
          index === contentList?.length - 1 && contentList?.length >= 5 && contentList?.length < 10 &&
          <>
            {this.renderFooterImg()}
            {this.renderFooterOAList()}
          </>
        }
      </View>
    );
  };

  downloadFromLink = (item, retry, index) => {
    const { navigate } = this.props.navigation;
    this.setState({ isLinkLoading: true });
    conProvider.getDownloadURlFromS3(item).then((url) => {
      this.setState({ isLinkLoading: false });
      navigate('BrowserView', { "url": url, "refScreen": varProvider.currentScreen });
      analyticsProvider.logContentOpenEvent(staticConfig.internal, item, screenNames.universalSection);
      analyticsProvider.logOpenEResourcePostHogEvent(staticConfig.Universal, item, index)
    }).catch((error) => {
      if (retry) {
        this.downloadFromLink(item, false, index)
      }
      else {
        this.setState({ isLinkLoading: false });
        setTimeout(() => {
          let props = {
            type1: toastProvider.TOAST_ERROR,
            title1: translate("ERROR_UNKNOWN_DESC")
          }
          toastProvider.show(props);
        }, 400)
      }
    });
  }
  checkS3Url = (item, index, imageIndex) => {
    if (this.state.isVPNConfigAccepted || this.state.isVPNOptional) {
      if (item.url.includes("s3://")) {
        this.downloadFromLink(item, true, index)
      } else {
        this.checkExternalAlert(item, index, imageIndex)
      }
    }
    else {
      this.setState({ permissionModal: true, isVPNConfigAccepted: false });
    }
  }
  checkExternalAlert = (item, index, imageIndex) => {
    cloneIt = item;
    this.openContent(item, index, imageIndex)
  }

  renderEmpty = () => {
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
          <View>
            <EmptyScreen
              imagePath={imageJson.no_search_result}
              Title={translate("CONTENT_FILTERED_FILTER_EMPTY")}
              Text={translate("CONTENT_FILTERED_FILTER_EMPTY_DATA")}
            />
          </View>
        }
      </View>
    );
  }

  renderFilterItem = ({ item }) => {
    return (
      <TouchableOpacity activeOpacity={0.8}
        onPress={() => this.removeAppliedTopFilter(item)}
        style={styles.chipWrapper}>
        <Text style={[CommonFontStyles.subTitle2_medium, styles.chipText]}>{item.title}</Text>
        <View style={styles.chipIconWrapper} >
          <CustomIcon name={'icon-cross-circle-fill'}
            style={[styles.iconOutlined]}
          />
        </View>
      </TouchableOpacity>
    )
  }

  selectTypeFilter = () => {
    this.setState({ actionSheetModal: true })
  }

  gotoSavedArticle = () => {
    setTimeout(() => {
      this.props.navigation.dispatch(TabActions.jumpTo(translate("SAVED_ARTICLES")));
    }, 0);
  }

  keyExtractor = (item, index) => item.id + String(index);

  scrollHandler = (flag) => {
    this.setState({ scroll: flag })
  }

  showNoInternetError() {
    statusTitle = translate("INTERNET_EMPTY");
    imagePath = imageJson.no_internet;
    msg = translate("INTERNET_EMPTY_DATA1");
    graphError = ""
    this.setState({
      accessDenied: true,
      deniedMessage: msg,
      contentLoading: false,
      searchLoading: false,
      errorModal: true,
      imagePath: imagePath,
      isButton: true,
      errorLoading: false,
      multiUrlsView: false
    });
  }

  getFacetsForContent(defaultTypeArraySend) {
    return new Promise((resolve) => {
      if (this.state.isVPNConfigAccepted || this.state.isVPNOptional) {
        let hasData = 0;
        let typeArraySelected = defaultTypeArraySend ? conProvider.getFacetsType(staticConfig.customInstituteContent) : selectedTypeArrName;
        if (publisherNames?.length > 0) hasData++;
        if (selectedTypeArrName?.length > 0) hasData++;
        if (subjectNames?.length > 0) hasData++;
        let tempJson = {
          "isFrom": staticConfig.Universal,
          "facetsType": conProvider.getFacetsType(staticConfig.customInstituteContent),
          "type": selectedTypeArrName,
          "subjectName": subjectNames,
          "publisherName": publisherNames,
          "first": config.facetPagingCount,
          "skip": 0,
          "keyword": varProvider.searchUniversalText,
        }
        conProvider.getFacetsForContent(tempJson).then((data) => {
          const dataArray = conProvider.createDataArray(data.facets, subjectNames, publisherNames, typeArraySelected);
          facetsList = dataArray;
          newFacetsList = dataArray;
          resolve()
        })
      }
    })
  }

  render() {
    return (
      <View style={styles.mainContainer}>
        {/* to render VPN banner */}
        {!this.state.isVPNConfigAccepted &&
          <UserStatus displayType={"VPN"}
            openVpnInfo={this.openVpnInfo}
            permissionModal={this.state.permissionModal}
            contentClicked={varProvider.contentClicked}
            proceedWithVPNPermission={this.proceedWithVPNPermission.bind(this)}
          />
        }
        {this.state.contentLoading ?
          <ArticleLoader />
          :
          <>
            {
              filterList?.length > 0 &&
              <View style={{ backgroundColor: colorUtils.hexToRgbA(EStyleSheet.value('$text2'), 0.03), padding: moderateScale(1) }}>
                <View style={{ marginVertical: moderateScale(8), flexDirection: 'row', justifyContent: 'space-between', marginHorizontal: moderateScale(16) }}>
                  <Text style={[CommonFontStyles.subTitle1_bold, styles.appliedFilterText]}>{translate('APPLIED_FILTER')}</Text>
                  <TouchableOpacity hitSlop={moderateScale(4)} activeOpacity={0.8} onPress={() => this.removeAllFilters()}>
                    <Text style={[CommonFontStyles.subTitle1_bold, styles.clearAllText]}>{translate('CLEAR_ALL')}</Text>
                  </TouchableOpacity>
                </View>
                <FlatList
                  nestedScrollEnabled={true}
                  horizontal
                  style={styles.chipsContainer}
                  contentContainerStyle={styles.chipsSubContainer}
                  data={filterList}
                  showsHorizontalScrollIndicator={false}
                  renderItem={this.renderFilterItem} />
              </View>
            }
            {!this.state.errorModal &&
              <FlatList
                bounces={contentList.length == 0 ? false : true}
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
                contentContainerStyle={[
                  varProvider.isAiChatbotEnabled && styles.bottomPaddingList,
                  contentList.length == 0 ? styles.contentListEmpty : styles.contentListNonEmpty]}
              />}
          </>
        }
        {
          this.state.errorModal &&
          <EmptyScreen
            shouldCenter={true}
            imagePath={imagePath}
            Title={statusTitle}
            Text={msg}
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
        {
          this.state.isFilterModalHidden &&
          <EResourceFilters
            oldFacetsList={facetsList}
            typeArrName={selectedTypeArrName}
            publisherName={publisherNames}
            subjectName={subjectNames}
            newFacetLst={newFacetsList}
            sortEResource={this.sortEResource}
            selectedSortValue={selectedSortValue}
            isFrom={staticConfig.Universal}
            searchText={varProvider.searchUniversalText}
            closeCallback={this.closeEResourceFilter}
          />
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
        {varProvider.isAiChatbotEnabled &&
          <View style={styles.aichatBotbottom}>
            <AIChatBotComponent scroll={this.state.scroll} />
          </View>
        }
        {
          connection.isConnected && ((contentList?.length != 0 && filterList?.length == 0)
            || (contentList?.length != 0 && filterList?.length != 0)
            || (contentList?.length == 0 && filterList?.length != 0)) &&
          <TouchableOpacity disabled={(this.state.isLoadingFacet && this.state.isVPNConfigAccepted) ? false : true} activeOpacity={0.8} onPress={this.openFilterAfterLoadFacet} style={styles.filterView}>
            <View style={[styles.filterSubView, styles.filterShadow, !this.state.isVPNConfigAccepted && { backgroundColor: EStyleSheet.value('$stroke2') }]}>
              {
                !this.state.isLoadingFacet ?
                  <View style={styles.spinnerfacetView}>
                    <Spinner size={moderateScale(16, .3)} type="Circle" color={EStyleSheet.value("$white")} />
                  </View>
                  :
                  <>
                    <CustomIcon name={'icon-sort-line'} style={[styles.filterIcon]} />
                    <Text style={[CommonFontStyles.subTitle1_bold, styles.filterText]}>{translate('FILTERS')}</Text>
                  </>
              }
            </View>
          </TouchableOpacity>
        }

        {/* to render user interest selection modal from openAccessContent widget */}
        {
          this.state.UCSelectionModal &&
          <UsersInterestComponent
            onUCSuccess={() => this.onUCSuccessCancel(false)}
            onUCCancel={() => this.onUCSuccessCancel(false)}
            skip={false}
            showModal={true}
          />
        }
      </View>
    );
  }

}

export default UniversalSearchContent;
