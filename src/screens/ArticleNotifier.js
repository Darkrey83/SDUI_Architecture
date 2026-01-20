import React, { useEffect, useState } from 'react';
import styles from '../styles/ArticleNotifier';
import LinearGradient from 'react-native-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import CustomIcon from '../components/CustomIcon';
import { Text, View, TouchableOpacity, FlatList, Platform, TouchableWithoutFeedback } from 'react-native';
import EStyleSheet from 'react-native-extended-stylesheet';
import { moderateScale } from '../utils/Scaling';
import { CommonFontStyles } from '../fonts';
import { translate } from '../locales/i18n';
import * as storageProvider from '../utils/StorageProvider';
import LoadingView from '../utils/Loader';
import * as connection from '../utils/Connection';
import EmptyScreen from '../components/EmptyScreen';
import imageJson from '../config/imageJson';
import config from '../config/config';
import debounce from 'lodash/debounce';
import TextBox from '../components/TextBox';
import ArticleNotifierComponent from '../components/ArticleNotifierComponent';
import ArticleNotifierFilter from '../components/ArticleNotifierFilter';
import * as apiProvider from '../utils/ApiProvider';
import CalenderDatePicker from '../components/CalenderDatePicker';
import queryString from 'query-string';
import moment from 'moment';
import * as varProvider from '../utils/VarProvider';
import screenNames from '../config/screenNames';
import * as analyticsProvider from '../utils/AnalyticsProvider';
import * as toastProvider from '../utils/ToastProvider';
import NativeReachabilityModule from '../components/NativeReachabilityModule';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as conProvider from '../utils/ConProvider';
import VPNModule from '../components/VPNModule';
import UserStatus from '../components/UserStatus';
import { Keyboard } from 'react-native'
import * as colorUtils from '../utils/colorUtils'
import AIChatBotComponent from '../components/AIChatBotComponent';
import * as MyOrderUtils from '../utils/MyOrderUtils'
import * as chatBotProvider from '../utils/ChatBotProvider';
import { TriggerKeys } from '../utils/defaultTriggers';
var url = '', refScreen = '';
var isCalledFromFilterDeleteBtn = false
var notificationData, clickTime, paginationFlagForSearchEvent = true;
var isNavigatedFromURLLink = true;

const ArticleNotifier = props => {
  const insets = useSafeAreaInsets();
  const [footerLoading, setFooterLoading] = useState(false);
  const [isArticleLoading, setIsArticleLoading] = useState(true);
  const [isFilterModalHidden, setIsFilterModalHidden] = useState(true);
  const [searchArticleTxt, setSearchArticleTxt] = useState('');
  const pagingCount = config.articleNotifierPagingCount;
  const [noMoreData, setNoMoreData] = useState(false);
  const [refresh, setRefresh] = useState(true);
  const [refreshFilter, setRefreshFilter] = useState(false);
  const [filterArticleNotifierList, setFilterArticleNotifierList] = useState([]);
  const [facets, setFacets] = useState([]);
  const [isFilterApplyed, setIsFilterApplyed] = useState(true);
  const [filterSelectedList, setFilterSelectedList] = useState([]);
  const [filterApplyedList, setFilterApplyedList] = useState([]);
  const [showApplyBtn, setShowApplyBtn] = useState(false);
  const [skipCount, setSkipCount] = useState(0);
  const [isDatePickerVisible, setIsDatePickerVisible] = useState(false);
  const [minDate, setMinDate] = useState(new Date(2017, 6, 3));
  const [maxDate, setMaxDate] = useState(moment());
  const [filterStartDate, setFilterStartDate] = useState('');
  const [filterEndDate, setFilterEndDate] = useState('');
  const [isClearBtnEnabled, setIsClearBtnEnabled] = useState(false);
  const [isVPNConfigAccepted, setIsVPNConfigAccepted] = useState(true);
  const [errorModal, setErrorModal] = useState(false);
  const [imagePath, setImagePath] = useState("");
  const [statusTitle, setStatusTitle] = useState("");
  const [msg, setMsg] = useState("");
  const [scroll, setScroll] = useState(false)
  const { params } = props.route;
  refScreen = params.refScreen;
  url = params.url;
  var issn = ""
  var urlInstituteId = ""

  const logScreenViewEvent = (isNavigatingBack) => {
    let screenViewJson = {
      "name": isNavigatingBack ? refScreen : screenNames.ArticleNotifier,
      "previous": isNavigatingBack ? screenNames.ArticleNotifier : refScreen
    };
    analyticsProvider.logAnalyticsJson("ScreenView", screenViewJson);
  }

  useEffect(() => {
    varProvider.currentScreen = screenNames.ArticleNotifier
    logScreenViewEvent(false);
    if (varProvider.currentUserStatus === "EXPIRED") {
      chatBotProvider.triggerAIChatBot({ errorCode: TriggerKeys.ContentAccessDenied, screenNames: "Eresources" })
    }
    return () => {
      varProvider.currentScreen = refScreen;
      logScreenViewEvent(true)
    };
  }, [])

  useEffect(() => {

    const modalObserver = varProvider.modalClosedObserver.subscribe((data) => {
      if (varProvider.currentScreen === screenNames.ArticleNotifier && data.other) {
        if (varProvider.modalClosedObserver) {
          let resJson = {
            "home": true,
            "other": false,
            "screen": screenNames.ArticleNotifier,
          }
          varProvider.modalClosedObserver.next(resJson);
        }
      }
    });
    const deepLinkObserver = varProvider.deepLinkObserver.subscribe(async (resJson) => {
      try {
        url = resJson.url
        refScreen = resJson.refScreen;
        initDeeplinkData(url)
      } catch (error) {
        // console.log("deeplink observer content error:::", error)
      }
    });

    const observableObject = varProvider.notificationObserver.subscribe((resJson) => {
      notificationData = resJson?.notification;
      if (Platform.OS == 'ios' && notificationData?.payload && resJson.openFrom == 'foreground' && resJson.type == "ARTICLE NOTIFIER") {
        url = resJson?.notification?.payload?.aps?.url
        initDeeplinkData(url)
      }
      if (Platform.OS == 'android' && notificationData) {
        initDeeplinkData(resJson?.notification?.url)
      }
    });

    varProvider.contentClicked = false;
    const conVPNObserver = varProvider.vpnObserver.subscribe(async (res) => {
      if (varProvider.currentScreen == screenNames.ArticleNotifier) {
        const shouldCheckVPN = await conProvider.useShouldCheckVPNFlag();
        if (!shouldCheckVPN || (shouldCheckVPN && varProvider.allowUserstoManageValue)) {
          setIsVPNConfigAccepted(true);
          if (!res) {
            varProvider.vpnDefaultStatus = "OFF";
            AsyncStorage.setItem("vpnDefaultStatus", "OFF");
          }
        } else {
          setIsVPNConfigAccepted(res);
        }
        // console.log('vpnObserver articleNotifier:==>', res, shouldCheckVPN);
      }
    });

    return () => {
      modalObserver?.unsubscribe();
      deepLinkObserver?.unsubscribe();
      observableObject?.unsubscribe();
      conVPNObserver?.unsubscribe();
    }
  }, [])

  useEffect(() => {
    if (filterApplyedList && filterApplyedList.length > 0) {
      setIsClearBtnEnabled(true);
    } else {
      setIsClearBtnEnabled(false);
    }
    if (isCalledFromFilterDeleteBtn == true) {
      callAPIWithParams(0);
      isCalledFromFilterDeleteBtn = false;
    }
  }, [filterSelectedList]);

  useEffect(() => {
    connection.orientationLockForMobile();
    checkUserStatus()
    checkIfVPNCreated()

  }, []);

  const initDeeplinkData = (urlData) => {
    // console.log("urlData ", urlData)
    if (isFilterModalHidden == false) {
      Keyboard.dismiss()
      setIsFilterModalHidden(!isFilterModalHidden);
    }
    isNavigatedFromURLLink = true
    const parsed = queryString.parseUrl(urlData);
    urlInstituteId = parsed.query['instituteId']
    if (urlInstituteId && varProvider.currentInstituteId != urlInstituteId) {
      setMsg(translate("YOU_ARE_OPENING_WRONG_URL_DESCRIPTION"))
      setStatusTitle(translate("INVALID_URL_TITLE"))
      setImagePath(imageJson.img_mobile_access_denied)
      setErrorModal(true)
      return
    }
    issn = parsed.query['issn']
    if (parsed.query['from-date'] && parsed.query['until-date']) {
      var filterList = [];
      var dict = {
        title: 'Date',
        values: [parsed.query['from-date'], parsed.query['until-date']],
      };
      if (filterSelectedList.length != 0) {
        filterList = filterSelectedList;
      }
      filterList.push(dict);
      setFilterSelectedList(filterList);
      const newDataValues = filterList.map(item => {
        if (item.title && item.title.length > 0 && item.title != "Date") {
          return { ...item, title: item.title.slice(0, -1) };
        }
        return item;
      });
      filterList?.length > 0 && analyticsProvider.logFilterPosthogEvent("DataType", screenNames.ArticleNotifier, newDataValues)

      setFilterApplyedList(JSON.parse(JSON.stringify(filterList)));
      setFilterStartDate(parsed.query['from-date']);
      setFilterEndDate(parsed.query['until-date']);
      if (issn) {
        initialAPICall(parsed.query['from-date'], parsed.query['until-date'], parsed.query['issn']);
      } else {
        initialAPICall(parsed.query['from-date'], parsed.query['until-date']);
      }
    } else initialAPICall("", "", "");
  }

  const checkIfVPNCreated = async () => {
    const shouldCheckVPN = await conProvider.useShouldCheckVPNFlag();
    // console.log('articleNotifier checkIfVPNCreated', shouldCheckVPN);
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
          setIsVPNConfigAccepted(true)
        } else {
          // vpn analytics log
          analyticsProvider.logVPNEvent(false);
          setIsVPNConfigAccepted(false)
          // console.log('11111');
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
          setIsVPNConfigAccepted(true)
        // } else {
        //   // vpn analytics log
        //   analyticsProvider.logVPNEvent(false);
        //   setIsVPNConfigAccepted(false)
        //   // console.log('2222');
        // }
      }
    }
  }

  const openVpnInfo = () => {
    const { navigate } = props.navigation;
    navigate('VpnInfo', { "isModal": true, "shouldShowDNSSetting": false, "callbackVpnInfo": callbackVpnInfo, "refScreen": screenNames.ArticleNotifier });
  }

  const callbackVpnInfo = () => {
    setIsVPNConfigAccepted(false)
  }

  const proceedWithVPNPermission = (vpnFlag) => {
    setIsVPNConfigAccepted(vpnFlag)
  }

  const checkUserStatus = () => {
    // console.log("check user status function");
    AsyncStorage.multiGet(["userStatus", "instituteName"]).then((data) => {
      var isUserStatusValid = true;
      // console.log("asyncstorage multiget");
      // console.log(data);
      var userStatus = data[0][1];
      var instituteName = data[1][1];
      if (userStatus == "APPROVED") {
        setErrorModal(false)
        isUserStatusValid = true;
      }
      else if (userStatus == "BLOCKED") {
        setMsg(translate("USER_ACCOUNT_BLOCKED_ERROR_TITLE", { instituteName: instituteName }) + " " + translate("USER_ACCOUNT_BLOCKED_E_RESOURCE_ERROR_DESCRIPTION"))
        setStatusTitle(translate("MEMBERSHIP_BLOCKED"))
        setImagePath(imageJson.mem_blocked)
        setErrorModal(true)
        isUserStatusValid = false;
      }
      else if (userStatus == "ARCHIVED") {
        setMsg(translate("USER_ACCOUNT_ARCHIVED_E_RESOURCE_ERROR_DESCRIPTION"));
        setStatusTitle(translate("MEMBERSHIP_ARCHIVED"));
        setImagePath(imageJson.mem_deleted);
        setErrorModal(true)
        isUserStatusValid = false;
      }
      else if (userStatus == "REJECTED") {
        setMsg(translate("USER_ACCOUNT_REJECTED_ERROR_TITLE", { instituteName: instituteName }) + " " + translate("USER_ACCOUNT_REJECTED_E_RESOURCE_ERROR_DESCRIPTION"));
        setStatusTitle(translate("MEMBERSHIP_REJECTED"));
        setImagePath(imageJson.mem_rejected);
        setErrorModal(true)
        isUserStatusValid = false;
      }
      else if (userStatus == "PENDING") {
        setMsg(translate("USER_ACCOUNT_PENDING_ERROR_TITLE", { instituteName: instituteName }) + " " + translate("USER_ACCOUNT_PENDING_E_RESOURCE_ERROR_DESCRIPTION"));
        setStatusTitle(translate("MEMBERSHIP_PENDING"));
        setImagePath(imageJson.mem_pending);
        setErrorModal(true)
        isUserStatusValid = false;
      }
      else if (userStatus == "EXPIRED") {
        setMsg(translate("USER_ACCOUNT_EXPIRED_ERROR_TITLE", { instituteName: instituteName }) + " " + translate("USER_ACCOUNT_EXPIRED_E_RESOURCE_ERROR_DESCRIPTION"));
        setStatusTitle(translate("MEMBERSHIP_EXPIRED"));
        setImagePath(imageJson.mem_expired);
        setErrorModal(true)
        isUserStatusValid = false;
      }
      else if (userStatus == "REVOKED") {
        setMsg(translate("USER_ACCOUNT_REVOKED_ERROR_TITLE", { instituteName: instituteName }) + " " + translate("USER_ACCOUNT_REVOKED_E_RESOURCE_ERROR_DESCRIPTION"));
        setStatusTitle(translate("MEMBERSHIP_REVOKED"));
        setImagePath(imageJson.mem_rejected);
        setErrorModal(true)
        isUserStatusValid = false;
      }
      if (isUserStatusValid) {
        if (url != '') {
          initDeeplinkData(url)
        } else {
          initialAPICall('', '', '');
        }
      }
    });
  }

  const initialAPICall = (fromDate, UntilDate, issn) => {
    storageProvider
      .getItem('ArticleNotifierAPILastDate')
      .then(async ArticleNotifierAPILastDate => {
        if (ArticleNotifierAPILastDate == undefined) {
          var params = `?limit=${pagingCount}&skip=${skipCount}`;
          if (fromDate != '' && UntilDate != '') {
            params = `?from-date=${fromDate}&until-date=${UntilDate}&limit=${pagingCount}&skip=${skipCount}`;
          }
          if (fromDate != '' && UntilDate != '' && issn && issn != '') {
            params = `?issn=${issn}&from-date=${fromDate}&until-date=${UntilDate}&limit=${pagingCount}&skip=${skipCount}`;
          }
          var bodyData = {
            subjects: [],
            publishers: [],
            containerTitles: [],
            keyword: '',
          };
          var isInitialCall = true
          getUserArticleNotifier(params, bodyData, skipCount, isInitialCall);
        }
      })
      .catch(error => {
        // console.log('error\t', error);
      });
  };

  const onClickCheckBoxs = (index, itemIndex) => {
    const updatedCategory = { ...facets[index] };
    const items = updatedCategory[Object.keys(updatedCategory)[0]];
    items[itemIndex].isSelected = !items[itemIndex].isSelected;

    const sectionKey = Object.keys(updatedCategory)[0];
    if (items[itemIndex].isSelected) {
      var filterList = JSON.parse(JSON.stringify(filterSelectedList));
      if (filterList.length == 0 || filterList.length == 1 && filterList[0].title == 'Date') {
        var dict = {
          title: sectionKey,
          values: [items[itemIndex][Object.keys(items[itemIndex])[0]]],
        };
        filterList.push(dict);
        setFilterSelectedList(filterList);
      } else {
        if (sectionKey != 'Date') {
          filterList.map((item, indexdata) => {
            if (item.title == sectionKey) {
              filterList[indexdata].values.push(
                items[itemIndex][Object.keys(items[itemIndex])[0]]
              );
              const filterListData = [];
              const uniqueTitles = [];

              for (const item of filterList) {
                if (uniqueTitles.indexOf(item.title) === -1) {
                  uniqueTitles.push(item.title);
                  filterListData.push(item);
                }
              }
              setFilterSelectedList(filterListData);
            } else if (item.title != 'Date') {
              var dict = {
                title: sectionKey,
                values: [items[itemIndex][Object.keys(items[itemIndex])[0]]],
              };
              filterList.push(dict);

              const filterListData = [];
              const uniqueTitles = [];
              for (const item of filterList) {
                if (uniqueTitles.indexOf(item.title) === -1) {
                  uniqueTitles.push(item.title);
                  filterListData.push(item);
                }
              }
              setFilterSelectedList(filterListData);
            }
          })
        }
      }
    } else if (!items[itemIndex].isSelected) {
      const updatedTemp = filterSelectedList.map(itemTemp => {
        const filteredValuesTemp = itemTemp.values.filter(
          value => value !== items[itemIndex][Object.keys(items[itemIndex])[0]],
        );
        return { ...itemTemp, values: filteredValuesTemp };
      });
      const newDataValues = updatedTemp.filter(item => item.values.length > 0);
      setFilterSelectedList(newDataValues);
    }
    setRefreshFilter(!refreshFilter);
    const updatedCategories = [...facets];
    updatedCategories[index] = updatedCategory;
    setFacets(updatedCategories);

    var FilterDataValue = [];
    storageProvider
      .getItem('FilterData')
      .then(async FilterData => {
        if (FilterData != undefined) {
          FilterDataValue = JSON.parse(FilterData);
        }
      })
      .catch(error => {
        // console.log('error\t', error);
      });
    const arraysAreEqual =
      JSON.stringify(updatedCategories) === JSON.stringify(FilterDataValue);
    if (!arraysAreEqual) {
      setShowApplyBtn(true);
    } else {
      setShowApplyBtn(false);
    }
  };

  useEffect(() => {
    if (filterApplyedList && filterApplyedList.length > 0) {
      setIsFilterApplyed(true);
    } else {
      setIsFilterApplyed(false);
    }
  }, [filterApplyedList]);

  useEffect(() => {
    setRefresh(!refresh);
  }, [facets]);

  useEffect(() => {
    if (isFilterModalHidden) {
      setShowApplyBtn(false);
    }
    else {
      setFilterSelectedList(filterApplyedList);
      // console.log("filterApplyedList = ", JSON.stringify(filterApplyedList))
      var facetsData = JSON.parse(JSON.stringify(facets))
      facetsData.map((itemData, index) => {
        const itemCategory = Object.keys(itemData)[0];
        // console.log("itemCategory ", itemCategory)
        filterApplyedList.map((filerData, filterIndex) => {
          if (itemCategory == filerData.title) {
            // console.log("itemData[itemCategory] => ", itemData[itemCategory])
            itemData[itemCategory].map((categoryItem) => {
              filerData.values.map(valuesData => {
                if (valuesData == categoryItem?.subject) {
                  categoryItem.isSelected = true
                }
                if (valuesData == categoryItem?.publisher) {
                  categoryItem.isSelected = true
                }
                if (valuesData == categoryItem?.containerTitle) {
                  categoryItem.isSelected = true
                }
              })
            })
          }
        })
      })
      // console.log("=> > ", JSON.stringify(facetsData))
      setFacets(facetsData);
      var FilterDataValue = [];
      // storageProvider
      //   .getItem('FilterData')
      //   .then(async FilterData => {
      //     if (FilterData != undefined) {
      //       FilterDataValue = JSON.parse(FilterData);
      //       setFacets(FilterDataValue);
      //     }
      //   })
      //   .catch(error => {
      //     // console.log('error\t', error);
      //   });
    }
  }, [isFilterModalHidden]);

  useEffect(() => {
    setSkipCount(filterArticleNotifierList.length);
  }, [filterArticleNotifierList]);

  useEffect(() => {
    if (searchArticleTxt.length > 2) {
      setNoMoreData(false);
      setFilterArticleNotifierList([]);
      callAPIWithParams(0);
    }
    if (searchArticleTxt.length == 0 && isNavigatedFromURLLink != true) {
      setFilterArticleNotifierList([]);
      setNoMoreData(false);
      callAPIWithParams(0);
    }
    paginationFlagForSearchEvent = true;
    isNavigatedFromURLLink = false
  }, [searchArticleTxt]);

  const openJournalArticle = async (item, index) => {
    const { navigate } = props.navigation;
    var url = ""
    if (item?.resource?.primary?.URL) {
      url = item?.resource?.primary?.URL
    } else {
      url = item?.URL
    }
    if (connection.isConnectedFun()) {
      if ((varProvider.halfAlertViewShown == null && varProvider.halfAlertViewShown != true) || (varProvider.halfAlertViewShown != true && varProvider.checkIf24HoursPassed)) {
        navigate("BrowserViewAlert", { "refScreen": screenNames.ArticleNotifier, "callBackOpenBrowser": callBackOpenBrowser.bind(this, url, item, index) });
      } else {
        callBackOpenBrowser(url, item, index);
      }
    }
    else {
      let props = {
        type1: toastProvider.TOAST_ERROR,
        title1: translate("PLEASE_CONNECT")
      }
      toastProvider.show(props);
    }
  }

  const callBackOpenBrowser = (url, item, index) => {
    const { navigate } = props.navigation;
    navigate("BrowserView", { "url": url, "refScreen": screenNames.ArticleNotifier });
    logContentOpenEvent(item._id);
    analyticsProvider.logOpenArticleNotifierPostHogEvent(item, index);
  }

  const logContentOpenEvent = (eResourceId) => {
    let contentOpenJson = {
      "type": "JOURNAL",
      "eResourceId": eResourceId
    }
    analyticsProvider.logAnalyticsJson("eResourceOpen", contentOpenJson);
  }

  const onPressAppliedFilterBtn = (item) => {
    isCalledFromFilterDeleteBtn = true
    const itemCategory = item[Object.keys(item)[0]];

    const resetData = facets.map((category, categoryIndex) => {
      const categoryName = Object.keys(category)[0];
      if (categoryName == itemCategory && categoryName != "Date") {
        const items = category[categoryName].map(item => ({
          ...item,
          isSelected: false,
        }));

        const updatedTemp = filterSelectedList.map(itemTemp => {
          if (categoryName == itemTemp.title && categoryName != "Date") {
            return { ...itemTemp, values: [] };
          } else {
            return { ...itemTemp, values: itemTemp.values }
          }
        });
        const newDataValues = updatedTemp.filter(item => item.values.length > 0);
        setFilterSelectedList(newDataValues)
        // console.log("filterSelectedList 5 ", JSON.stringify(newDataValues))

        setFilterApplyedList(JSON.parse(JSON.stringify(newDataValues)))
        const sendPosthogValues = JSON.parse(JSON.stringify(newDataValues)).map(item => {
          if (item.title && item.title.length > 0 && item.title != "Date") {
            return { ...item, title: item.title.slice(0, -1) };
          }
          return item;
        });
        sendPosthogValues?.length > 0 && analyticsProvider.logFilterPosthogEvent("DataType", screenNames.ArticleNotifier, sendPosthogValues)
        return { [categoryName]: items };
      } else {
        const items = category[categoryName].map(item => ({
          ...item,
        }));
        return { [categoryName]: items };
      }
    });
    if (itemCategory == "Date") {
      const updatedTemp = filterSelectedList.map(itemTemp => {
        if (itemCategory == itemTemp.title) {
          return { ...itemTemp, values: [] };
        } else {
          return { ...itemTemp, values: itemTemp.values }
        }
      });
      const newDataValues = updatedTemp.filter(item => item.values.length > 0);
      setFilterSelectedList(newDataValues)
      // console.log("filterSelectedList 6 ", JSON.stringify(newDataValues))

      setFilterApplyedList(JSON.parse(JSON.stringify(newDataValues)))


      if (resetData.length != 0) {
        resetData[3]['Date'] = [];
      }
      setFilterStartDate('');
      setFilterEndDate('');
    }

    storageProvider.setItem('FilterData', JSON.stringify(resetData));
    setFacets(resetData);

    setFilterArticleNotifierList([]);
    // // setShowApplyBtn(true);
    setRefreshFilter(!refreshFilter);

  }

  const onClickApply = () => {
    if (filterSelectedList && filterSelectedList.length > 0) {
      setIsFilterApplyed(true);
    } else {
      setIsFilterApplyed(false);
    }
    // console.log("filterSelectedList 1 ", JSON.stringify(filterSelectedList))
    setFilterApplyedList(JSON.parse(JSON.stringify(filterSelectedList)));
    setIsFilterModalHidden(!isFilterModalHidden);
    storageProvider.setItem('FilterData', JSON.stringify(facets));
    setFilterArticleNotifierList([]);
    callAPIWithParams(0);
    const newDataValues = filterSelectedList.map(item => {
      if (item.title && item.title.length > 0 && item.title != "Date") {
        return { ...item, title: item.title.slice(0, -1) };
      }
      return item;
    });
    filterSelectedList?.length > 0 && analyticsProvider.logFilterPosthogEvent("DataType", screenNames.ArticleNotifier, newDataValues)
  };

  const callAPIWithParams = (skip) => {
    if (skip == 0) {
      setIsArticleLoading(true);
    }
    var params = `?limit=${pagingCount}&skip=${skip}`;
    if (filterStartDate != '' && filterEndDate != '') {
      params = `?from-date=${filterStartDate}&until-date=${filterEndDate}&limit=${pagingCount}&skip=${skip}`;
    }
    if (filterStartDate != '' && filterEndDate != '' && issn != '') {
      params = `?issn=${issn}&from-date=${filterStartDate}&until-date=${filterEndDate}&limit=${pagingCount}&skip=${skip}`;
    }
    var bodyData = {
      subjects: [],
      publishers: [],
      containerTitles: [],
      keyword: searchArticleTxt,
    };
    filterSelectedList.map((item, index) => {
      if (item.title == 'Subjects') {
        bodyData.subjects = item.values;
      } else if (item.title == 'Publishers') {
        bodyData.publishers = item.values;
      } else if (item.title == 'Journals') {
        bodyData.containerTitles = item.values;
      }
    });
    var isInitialCall = false
    getUserArticleNotifier(params, bodyData, skip, isInitialCall);
  };

  const callBackHideModal = () => { };

  const openCloseCallbackModal = () => {
    facets.map((category, indexCategory) => {
      const categoryName = Object.keys(category)[0];
      if (categoryName == "Date" && category["Date"].length == 0) {
        openClearDate()
      }
    });
    setIsDatePickerVisible(!isDatePickerVisible);
  };

  const onDateChange = (date, type) => {
    if (date) {
      if (type === 'END_DATE') {
        setFilterEndDate(moment(date.toString()).format('YYYY-MM-DD'));
      } else {
        setFilterStartDate(moment(date.toString()).format('YYYY-MM-DD'));
        var dateFilterList = [];
        var dict = {
          title: 'Date',
          values: [
            moment(date.toString()).format('YYYY-MM-DD'),
            moment(date.toString()).format('YYYY-MM-DD'),
          ],
        };
        if (filterSelectedList.length != 0) {
          dateFilterList = filterSelectedList;
        }
        dateFilterList.push(dict);
        const dateFilterListData = [];
        const dateUniqueTitles = [];
        for (const item of dateFilterList) {
          if (dateUniqueTitles.indexOf(item.title) === -1) {
            dateUniqueTitles.push(item.title);
            dateFilterListData.push(item);
          }
        }
        setFilterSelectedList(dateFilterListData);

        const dateApplyedFilterListData = [];
        const dateApplyedUniqueTitles = [];
        for (const item of filterApplyedList) {
          if (dateApplyedUniqueTitles.indexOf(item.title) === -1) {
            dateApplyedUniqueTitles.push(item.title);
            dateApplyedFilterListData.push(item);
          }
        }
        setFilterApplyedList(JSON.parse(JSON.stringify(dateApplyedFilterListData)));
      }
    }
  };

  const openClearDate = () => {
    if (filterSelectedList.length != 0) {
      var filterList = [];
      filterList = filterSelectedList;
      const updatedTemp = filterSelectedList.map(itemTemp => {
        if (itemTemp.title == "Date") {
          itemTemp.values = []
        }
        return { ...itemTemp };
      });
      const newDataValues = updatedTemp.filter(item => item.values.length > 0);
      setFilterSelectedList(newDataValues);
    }
    const resetData = facets.map(category => {
      const categoryName = Object.keys(category)[0];
      const items = category[categoryName].map(item => ({
        ...item,
      }));
      return { [categoryName]: items };
    });
    resetData[3]['Date'] = [];
    setFilterStartDate('');
    setFilterEndDate('');
    setFacets(resetData);
    setShowApplyBtn(true);
  };

  const onClickSaveDates = () => {
    var dict = {
      startDate: filterStartDate,
      endDate: filterEndDate,
    };

    const resetData = facets.map(category => {
      const categoryName = Object.keys(category)[0];
      const items = category[categoryName].map(item => ({
        ...item,
      }));
      return { [categoryName]: items };
    });
    resetData[3]['Date'] = [];
    resetData[3]['Date'].push(dict);
    setFacets(resetData);
    setShowApplyBtn(true);
  };

  const onClickClearAll = () => {
    const resetData = facets.map(category => {
      const categoryName = Object.keys(category)[0];
      const items = category[categoryName].map(item => ({
        ...item,
        isSelected: false,
      }));
      return { [categoryName]: items };
    });
    if (resetData && resetData[3]) {
      resetData[3]['Date'] = [];
    }
    setFilterStartDate('');
    setFilterEndDate('');
    setFacets(resetData);
    setFilterSelectedList([]);
    setShowApplyBtn(true);
    setRefreshFilter(!refreshFilter);
  };

  const getUserArticleNotifier = (params, bodyData, skip, isInitialCall) => {
    isNavigatedFromURLLink = false
    storageProvider.getItem('token').then(async tokenValue => {
      var url = config.articleNotifierBaseUrl + params;
      var header = {
        'X-Language': apiProvider.getLocales(),
        'Content-Type': 'application/json',
      };

      if (tokenValue) {
        header['x-authorization'] = tokenValue;
      }
      return await fetch(url, {
        method: 'POST',
        headers: header,
        body: JSON.stringify(bodyData),
      })
        .then(response => response.json())
        .then(responseJson => {
          if (responseJson.data) {
            if (responseJson.data.articles.length != 0) {
              setNoMoreData(false);

              if (skip == 0) {
                setFilterArticleNotifierList(responseJson.data.articles);
              } else {
                const combinedArticles = [
                  ...filterArticleNotifierList,
                  ...responseJson.data.articles,
                ];
                const uniqueArticlesValues = new Set(
                  combinedArticles.map(JSON.stringify),
                );
                const uniqueArticlesArray = Array.from(
                  uniqueArticlesValues,
                  JSON.parse,
                );

                setFilterArticleNotifierList(uniqueArticlesArray);
              }
            } else {
              setNoMoreData(true);
            }

            var subjects = facets.length != 0 ? facets[0].Subjects : [];
            var publishers = facets.length != 0 ? facets[1].Publishers : [];
            var containerTitles = facets.length != 0 ? facets[2].Journals : [];

            var updatedSubjects = [];
            var updatedPublishers = [];
            var updatedContainerTitles = [];

            if (
              responseJson.data.facets.subjects &&
              responseJson.data.facets.subjects.length != 0
            ) {
              updatedSubjects = responseJson.data.facets.subjects.map(item => ({
                ...item,
                isSelected: false,
              }));
            }

            if (
              responseJson.data.facets.publishers &&
              responseJson.data.facets.publishers.length != 0
            ) {
              updatedPublishers = responseJson.data.facets.publishers.map(
                item => ({ ...item, isSelected: false }),
              );
            }

            if (
              responseJson.data.facets.containerTitles &&
              responseJson.data.facets.containerTitles.length != 0
            ) {
              updatedContainerTitles =
                responseJson.data.facets.containerTitles.map(item => ({
                  ...item,
                  isSelected: false,
                }));
            }

            var uniqueSubjectsArray = [];
            // if(isInitialCall) {
            updatedSubjects = updatedSubjects;
            // } else {
            //   updatedSubjects = [...subjects, ...updatedSubjects];
            // }

            const subjectsSet = new Set();
            if (subjects.length != 0) {
              updatedSubjects.forEach(item => {
                if (item !== null) {
                  const subject = item.subject;
                  if (!subjectsSet.has(subject)) {
                    subjectsSet.add(subject);
                    uniqueSubjectsArray.push(item);
                  } else if (item.isSelected) {
                    const index = uniqueSubjectsArray.findIndex(
                      existingItem => existingItem.subject === subject,
                    );
                    if (index !== -1) {
                      uniqueSubjectsArray[index] = item;
                    }
                  }
                }
              });
            } else {
              uniqueSubjectsArray = updatedSubjects;
            }

            var uniquePublishersArray = [];
            // if(isInitialCall) {
            updatedPublishers = updatedPublishers;
            // } else {
            //   updatedPublishers = [...publishers, ...updatedPublishers];
            // }
            const publishersSet = new Set();
            if (publishers.length != 0) {
              updatedPublishers.forEach(item => {
                if (item !== null) {
                  const publishers = item.publisher;
                  if (!publishersSet.has(publishers)) {
                    publishersSet.add(publishers);
                    uniquePublishersArray.push(item);
                  } else if (item.isSelected) {
                    const index = uniquePublishersArray.findIndex(
                      existingItem => existingItem.publishers === publishers,
                    );
                    if (index !== -1) {
                      uniquePublishersArray[index] = item;
                    }
                  }
                }
              });
            } else {
              uniquePublishersArray = updatedPublishers;
            }

            var uniqueJournalsArray = [];
            // updatedContainerTitles = [
            //   ...containerTitles,
            //   ...updatedContainerTitles,
            // ];
            // if(isInitialCall) {
            updatedContainerTitles = updatedContainerTitles;
            // } else {
            //   updatedContainerTitles = [...containerTitles,
            //     ...updatedContainerTitles];
            // }
            const containerTitleSet = new Set();
            if (containerTitles.length != 0) {
              updatedContainerTitles.forEach(item => {
                if (item !== null) {
                  const containerTitle = item.containerTitle;
                  if (!containerTitleSet.has(containerTitle)) {
                    containerTitleSet.add(containerTitle);
                    uniqueJournalsArray.push(item);
                  } else if (item.isSelected) {
                    const index = uniqueJournalsArray.findIndex(
                      existingItem =>
                        existingItem.containerTitle === containerTitle,
                    );
                    if (index !== -1) {
                      uniqueJournalsArray[index] = item;
                    }
                  }
                }
              });
            } else {
              uniqueJournalsArray = updatedContainerTitles;
            }
            // console.log("uniqueJournalsArray => ", JSON.stringify(uniqueJournalsArray))
            const updatedData = [
              { Subjects: uniqueSubjectsArray },
              { Publishers: uniquePublishersArray },
              { Journals: uniqueJournalsArray },
              { Date: [] },
            ];

            if (filterStartDate != '' && filterEndDate != '') {
              var dict = {
                startDate: filterStartDate,
                endDate: filterEndDate,
              };
              updatedData[3]['Date'].push(dict);
            }
            if (url != '') {
              const parsedData = queryString.parseUrl(url);
              if (parsedData.query['from-date'] && parsedData.query['until-date']) {
                var dict = {
                  startDate: parsedData.query['from-date'],
                  endDate: parsedData.query['until-date'],
                };
                updatedData[3]['Date'].push(dict);
              }
              if (parsedData.query['issn'] && updatedData[2]['Journals'].length == 1) {
                var filterList = [];
                // console.log("[url] 4", JSON.stringify(parsedData))
                // console.log("[url] 5", JSON.stringify(parsedData.query))

                if (parsedData.query['from-date'] && parsedData.query['until-date']) {
                  var dictData = {
                    title: 'Date',
                    values: [parsedData.query['from-date'], parsedData.query['until-date']],
                  };
                  filterList.push(dictData);
                }
                var dict = {
                  "title": "Journals",
                  "values": [updatedData[2]['Journals'][0].containerTitle]
                }
                filterList.push(dict);
                setFilterSelectedList(filterList);

                setFilterApplyedList(JSON.parse(JSON.stringify(filterList)));
                updatedData[2]['Journals'][0].isSelected = true;
              }
              url = ""
            }
            setErrorModal(false)
            responseJson.data.facets && setFacets(updatedData);
            storageProvider.setItem('FilterData', JSON.stringify(updatedData));
          } else {
            if (responseJson.success == false) {
              renderErrorCode(responseJson)
            }
          }
          setIsArticleLoading(false);
          setFooterLoading(false);
          let isDataFound = responseJson.data.articles?.length > 0 ? true : false;
          (paginationFlagForSearchEvent && searchArticleTxt?.length > 0) && analyticsProvider.logPostHogSearchEvent(searchArticleTxt, screenNames.ArticleNotifier, "Local", clickTime, "", isDataFound);
          return responseJson;
        })
        .catch(error => {
          setIsArticleLoading(false);
          setFooterLoading(false);
          (paginationFlagForSearchEvent && searchArticleTxt?.length > 0) && analyticsProvider.logPostHogSearchEvent(searchArticleTxt, screenNames.ArticleNotifier, "Local", clickTime, "", false);
          return error;
        });
    });
  };

  const renderErrorCode = (responseJson) => {
    if (responseJson.msgId == "ACCESSDENIED") {
      setMsg(responseJson.msg)
      setStatusTitle(translate("ACCESS_DENIED"))
      setImagePath(imageJson.img_mobile_access_denied)
      setErrorModal(true)
    } else if (responseJson.msgId == "ACCESSDENIED_EXPIRY") {
      setMsg(responseJson.msg)
      setStatusTitle(translate("MEMBERSHIP_EXPIRED"));
      setImagePath(imageJson.mem_expired);
      setErrorModal(true)
    } else if (responseJson.msgId == "INTERNALSERVERERROR") {
      setMsg(responseJson.msg)
      setStatusTitle(translate("500_ERROR_TITLE"))
      setImagePath(imageJson.something_wrong_here)
      setErrorModal(true)
    } else if (responseJson.msgId == "INVALIDDATE001") {
      setMsg(responseJson.msg)
      setStatusTitle(translate("INVALID_DATE"))
      setImagePath(imageJson.something_wrong_here)
      setErrorModal(true)
    } else if (responseJson.msgId == "INVALIDDATE002") {
      setMsg(responseJson.msg)
      setStatusTitle(translate("INVALID_DATE"))
      setImagePath(imageJson.something_wrong_here)
      setErrorModal(true)
    } else if (responseJson.msgId == "INVALIDDATE003") {
      setMsg(responseJson.msg)
      setStatusTitle(translate("INVALID_DATE"))
      setImagePath(imageJson.something_wrong_here)
      setErrorModal(true)
    } else if (responseJson.msgId == "INSTITUTE003") {
      setMsg(responseJson.msg)
      setStatusTitle(translate("ACCESS_DENIED"))
      setImagePath(imageJson.img_mobile_access_denied)
      setErrorModal(true)
    } else if (responseJson.msgId == "INVALID_ISSN_REQUEST" || responseJson.msgId == "INVALID_ISSN") {
      setMsg(responseJson.msg)
      setStatusTitle(translate("INVALID_ISSN_REQUEST"))
      setImagePath(imageJson.something_wrong_here)
      setErrorModal(true)
    }
  }

  const searchFilterFunction = debounce(text => {
    setSearchArticleTxt(text);
    clickTime = moment().format('hh:mm:ss a')
  }, 500);

  const buttonCallback = () => {
    if (connection.isConnectedFun()) {
      setIsFirstTime(true);
      setIsArticleLoading(true);
    }
  };

  const renderSeparator = () => {
    return (<View style={styles.separator} />)
  }

  const scrollHandler = (flag) => {
    setScroll(flag)
  }
  const handleLoadMore = () => {
    paginationFlagForSearchEvent = false;
    if (filterArticleNotifierList.length > pagingCount - 1) {
      if (!noMoreData) {
        setFooterLoading(true);
        callAPIWithParams(skipCount);
      }
    } else {
      setNoMoreData(true);
    }
  };

  const renderFooter = () => {
    if (!footerLoading) return <View style={styles.footerLoading} />;

    return (
      <View style={styles.loaderIndicator}>
        <LoadingView />
      </View>
    );
  };

  const renderEmpty = () => {
    return (
      <View style={{ flex: 1, }}>
        {searchArticleTxt.length != 0 && filterApplyedList?.length == 0 &&
          filterArticleNotifierList?.length == 0 &&
          connection.isConnectedFun() && (
            <EmptyScreen
              imagePath={imageJson.no_search_result}
              Title={translate('SEARCH_EMPTY')}
              Text={translate('SEARCH_EMPTY_DATA1')}
              shouldCenter={true}
            />
          )}
        {filterApplyedList?.length != 0 && filterArticleNotifierList?.length == 0 &&
          connection.isConnectedFun() && (
            <EmptyScreen
              imagePath={imageJson.no_search_result}
              Title={translate('SEARCH_EMPTY')}
              Text={translate('SEARCH_EMPTY_DATA1')}
              shouldCenter={true}
            />
          )}
        {searchArticleTxt.length == 0 && filterApplyedList?.length == 0 &&
          filterArticleNotifierList?.length == 0 &&
          connection.isConnectedFun() && (
            <EmptyScreen
              imagePath={imageJson.img_no_journals}
              Title={translate("NO_ARTICLE_YET")}
              shouldCenter={true}
            />
          )}
        {!connection.isConnectedFun() && (
          <EmptyScreen
            imagePath={imageJson.no_internet}
            Title={translate('INTERNET_EMPTY_DATA1')}
            isButton={true}
            buttonText={translate('SU_EMPTY')}
            buttonCallback={() => buttonCallback()}
          />
        )}
      </View>
    );
  };

  const gotoOrderList = () => {
    if (connection.isConnectedFun()) {
      const { navigate } = props.navigation;
      navigate('MyOrders', { refScreen: screenNames.ArticleNotifier, isVPNConfigAccepted: isVPNConfigAccepted });
    } else {
      let props = {
        type1: toastProvider.TOAST_ERROR,
        title1: translate("PLEASE_CONNECT")
      }
      toastProvider.show(props);
    }
  }

  return (
    <View style={[styles.container, { paddingBottom: insets.bottom }]}>
      <LinearGradient
        useAngle={true}
        angle={180}
        colors={colorUtils.HeaderBg()}
        style={styles.linearGradientView}>
        <View style={styles.headerView}>
          <TouchableOpacity
            activeOpacity={0.9}
            hitSlop={styles.headerBtn}
            onPress={() => {
              if (isFilterModalHidden == false) {
                Keyboard.dismiss()
                setIsFilterModalHidden(!isFilterModalHidden);
              } else {
                Keyboard.dismiss()
                props.navigation.goBack()
                isNavigatedFromURLLink = true
              }

            }}>
            <CustomIcon
              name="icon-left-line"
              size={moderateScale(16)}
              style={styles.headerIcon}
            />
          </TouchableOpacity>
          <Text style={[CommonFontStyles.header1_bold, styles.headerTitle]}>
            {translate('NEWLY_PUBLISHED_ARTICLE')}
          </Text>
          {
            MyOrderUtils.showReprintDeskUI() &&
            <TouchableOpacity activeOpacity={0.5} disabled={!connection.isConnected} style={styles.newHeaderSecondRightButtonView} onPress={gotoOrderList}>
              <CustomIcon style={[styles.newHeaderRightButtonIcon, (!connection.isConnected) && { color: EStyleSheet.value('$stroke2') }]} name={"icon-order-line"} />
            </TouchableOpacity>
          }
          <TouchableOpacity
            style={styles.filterBtn}
            activeOpacity={0.9}
            hitSlop={styles.headerIcon}
            onPress={() => {
              if (isVPNConfigAccepted) {
                Keyboard.dismiss()
                setIsFilterModalHidden(!isFilterModalHidden);
              } else {
                varProvider.contentClicked = true;
                setRefresh(!refresh);
              }
            }}>
            <CustomIcon
              name={isFilterModalHidden ? 'icon-sort-line' : 'icon-cross-line'}
              size={moderateScale(16)}
              style={styles.headerIcon}
            />
          </TouchableOpacity>
        </View>
      </LinearGradient>
      <View style={styles.separatorLine} />
      <View style={styles.mainNotifierContainer}>
        <View style={{ marginTop: moderateScale(10) }}>
          {!isVPNConfigAccepted &&
            <UserStatus
              displayType={"VPN"}
              openVpnInfo={() => { openVpnInfo() }}
              contentClicked={varProvider.contentClicked}
              proceedWithVPNPermission={(vpnFlag) => { proceedWithVPNPermission(vpnFlag) }}
            />
          }
        </View>
        <View style={styles.textContainer}>
          <TextBox
            searchIcon={true}
            returnKeyType="done"
            placeholder={translate('SEARCH')}
            onChangeText={text => searchFilterFunction(text)}
            isFromArticleNotifier={true}
            disabled={isVPNConfigAccepted}
          />
        </View>
        {isFilterApplyed && (
          <View
            style={{
              marginHorizontal: moderateScale(16),
              marginBottom: moderateScale(16),
              justifyContent: 'center',
              flexDirection: 'row',
            }}>
            <View style={styles.applyFilterTxtContainer}>
              <Text
                style={[
                  CommonFontStyles.subTitle3_regular,
                  { color: EStyleSheet.value('$text4') },
                ]}>
                {translate('APPLIED_FILTER')}
              </Text>
            </View>
            <FlatList
              data={filterApplyedList}
              horizontal={true}
              extraData={refreshFilter}
              showsHorizontalScrollIndicator={false}
              renderItem={({ item, index }) => {
                return (
                  <TouchableOpacity style={styles.filterTxtContainer} activeOpacity={1} onPress={() => { onPressAppliedFilterBtn(item) }}>
                    <Text
                      style={[
                        CommonFontStyles.subTitle2_medium,
                        styles.filterTxt,
                      ]}>
                      {item.title}
                    </Text>
                    <View style={styles.chipIconWrapper}>
                      <CustomIcon style={styles.iconOutlined} name="icon-cross-circle-fill" />
                    </View>
                  </TouchableOpacity>
                );
              }}
              keyExtractor={item => item.id}
            />
          </View>
        )}
        {!errorModal ? isArticleLoading && (
          <View style={styles.loadingView}>
            <LoadingView />
          </View>
        ) : null}
        {
          !errorModal ? !isArticleLoading && (
            <FlatList
              bounces={filterArticleNotifierList?.length == 0 ? false : true}
              contentContainerStyle={[styles.paddingHorizontal, filterArticleNotifierList?.length == 0 && { flex: 1 }]}
              data={filterArticleNotifierList}
              extraData={refresh}
              showsVerticalScrollIndicator={false}
              ListFooterComponent={renderFooter}
              ListEmptyComponent={renderEmpty}
              onEndReached={handleLoadMore}
              onEndReachedThreshold={0.5}
              ItemSeparatorComponent={renderSeparator}
              onScrollBeginDrag={() => scrollHandler(true)}
              onMomentumScrollBegin={() => scrollHandler(true)}
              onMomentumScrollEnd={() => scrollHandler(false)}
              onScrollEndDrag={() => scrollHandler(false)}
              renderItem={({ item, index }) => {
                return (
                  <ArticleNotifierComponent
                    data={item}
                    isVPNConfigAccepted={isVPNConfigAccepted}
                    onPressCard={(item) => {
                      if (isVPNConfigAccepted) {
                        openJournalArticle(item, index)
                      } else {
                        varProvider.contentClicked = true;
                        setRefresh(!refresh);
                      }
                    }}
                  />
                );
              }}
              keyExtractor={item => item.id}
            />
          ) : null
        }
        {errorModal &&
          <EmptyScreen
            shouldCenter={true}
            imagePath={imagePath}
            Title={statusTitle}
            Text={msg}
          />
        }
        <ArticleNotifierFilter
          isHidden={isFilterModalHidden}
          filterData={facets}
          onClickCheckBoxs={(index, itemIndex) => {
            onClickCheckBoxs(index, itemIndex);
          }}
          onClickClearAll={() => onClickClearAll()}
          openCallbackModal={() => setIsDatePickerVisible(!isDatePickerVisible)}
          showApplyBtn={showApplyBtn}
          onClickApply={() => onClickApply()}
          openClearDate={() => openClearDate()}
          isDatePickerVisible={isDatePickerVisible}
          isClearBtnEnabled={isClearBtnEnabled}
          filterSelectedList={filterSelectedList}
        />

        {
          isDatePickerVisible &&
          <CalenderDatePicker
            isFromOrder={false}
            closeCallback={() => openCloseCallbackModal()}
            onSaveDates={() => {
              onClickSaveDates();
              setIsDatePickerVisible(!isDatePickerVisible);
            }}
            callBackHide={() => callBackHideModal()}
            minDate={minDate}
            maxDate={maxDate}
            onDateChange={(date, type) => onDateChange(date, type)}
            filterStartDate={filterStartDate}
            filterEndDate={filterEndDate}
            filterData={facets}
          />
        }
        {varProvider.isAiChatbotEnabled && isFilterModalHidden &&
          <View>
            <AIChatBotComponent scroll={scroll} />
          </View>
        }
      </View>
    </View>
  );
};

export default ArticleNotifier;
