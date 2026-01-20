import React from 'react';
import { Animated, FlatList, Platform, Text, View, Image, TouchableOpacity, TouchableWithoutFeedback } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import styles from '../styles/JournalArticles';
import CustomIcons from '../components/CustomIcon';
import { moderateScale } from '../utils/Scaling';
import DrawerLayout from 'react-native-drawer-layout';
import { translate } from '../locales/i18n';
import * as connection from '../utils/Connection';
import * as conProvider from '../utils/ConProvider';
import * as colProvider from '../utils/ColProvider';
import * as apiProvider from '../utils/ApiProvider';
import * as varProvider from '../utils/VarProvider';
import * as toastProvider from '../utils/ToastProvider';
import * as homeProvider from '../utils/HomeProvider';
import * as analyticsProvider from '../utils/AnalyticsProvider';
import screenNames from '../config/screenNames';
import * as storageProvider from '../utils/StorageProvider';
import EmptyScreen from '../components/EmptyScreen';
import DeviceInfo, { isTablet } from 'react-native-device-info';
import imageJson from '../config/imageJson';
import config from '../config/config';
import FastImage from 'react-native-fast-image';
import * as RNLocalize from "react-native-localize";
import LoadingView from '../utils/Loader';
import staticConfig from '../config/staticConfig';
import FavJournalArticleAlert from '../components/FavJournalArticleAlert';
import LinearGradient from 'react-native-linear-gradient';
import * as colorUtils from '../utils/colorUtils';
import EStyleSheet from 'react-native-extended-stylesheet';
import ContentDesc from '../components/ContentDesc';
import { CommonFontStyles } from '../fonts';
import { Fade, Placeholder, PlaceholderMedia } from 'rn-placeholder';
import JournalDetail from '../components/MyOrderComponent/JournalDetail';
import Spinner from 'react-native-spinkit';
import * as MyOrderUtils from '../utils/MyOrderUtils'
import { StackActions } from '@react-navigation/native';
import Orientation from 'react-native-orientation-locker'
import { Menu } from '../components/react-native-material-menu';
import NativeReachabilityModule from '../components/NativeReachabilityModule';
import VPNModule from '../components/VPNModule';
import AsyncStorage from '@react-native-async-storage/async-storage';
import UserStatus from '../components/UserStatus';
import * as navProvider from '../utils/NavProvider';
import { Grayscale } from 'react-native-color-matrix-image-filters';
import env from 'react-native-config'
import { TriggerKeys } from '../utils/defaultTriggers';

var refScreen, journalItem, menuItemId, menuType, menuName, totalPrice, journalDetail;
var filterData = [], cFilterData = [], crContent = [], allBiblioArticles, allBiblioArticlesUrl,
  biblioArticleLength, activeBiblioFilter, offset = 100, totalResult, ppaOrderId,
  currentRandomId, currentIssn, isFetched, whitelistedDomainArr = [], graphError;
var monthNames = ["Month", "January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];


export default class JournalArticles extends React.Component {

  constructor(props) {
    super(props);

    const { params } = this.props.route;
    journalItem = params.journalItem;
    refScreen = params.refScreen;
    menuItemId = params.menuItemId;
    menuType = params.menuType;
    menuName = params.menuName;
    this.deeplinkParams = params.deeplinkParams;
    this.state = {
      jaList: [],
      volumeList: [],
      refresh: false,
      loading: true,
      loadingVolume: true,
      footerLoading: false,
      jaLoading: true,
      menuOpen: false,
      refreshVolume: false,
      journalItem: journalItem,
      favJournalAlertOpen: false,
      contentDescOpen: false,
      showReprintUI: false,
      showPlaceHolder: false,
      visibleEstimatePopup: false,
      openJournalDetail: false,
      orderState: null,
      checkstatus: false,
      dataLoaded: false,
      showDownload: false,
      checkStatusIndex: -1,
      clickedIndex: 0,
      orientation: Orientation.getInitialOrientation(),
      isVPNConfigAccepted: true,
      deepLinkError: false
    };
    biblioArticleLength = 0;
    totalResult = 0;
    offset = 100;
    allBiblioArticles = [];
    allBiblioArticlesUrl = [];
    activeBiblioFilter = "";
    graphError = "";
    this.vpnObserver;
    this.handleLoadMoreVolume = this.handleLoadMoreVolume.bind(this);
    this.favoriteJournal = this.favoriteJournal.bind(this);
    this.downloadPdf = this.downloadPdf.bind(this);
    this.addPDF = this.addPDF.bind(this);
    this.loadJournalArticles = this.loadJournalArticles.bind(this);
    this.crossrefSearchData = this.crossrefSearchData.bind(this);
    this.initMoreArticles = this.initMoreArticles.bind(this);
    this.loadJournalArticlesMore = this.loadJournalArticlesMore.bind(this);
    this.buttonCallback = this.buttonCallback.bind(this);
    varProvider.refScreenForPostHogEvent = screenNames.JournalArticles;
    totalPrice = undefined;
  }

  componentDidMount() {
    this.checkIfVPNCreated();
    if (journalItem) {
      // console.log('journalItem', journalItem);
      this.initJournalArticles();
    } else {
      let journalId = this.deeplinkParams[3]?.split('?')[0];
      // console.log('journalId', journalId, this.deeplinkParams);
      let tempJson = {
        "isFilter": false,
        "appliedFilter": [],
        "first": 1,
        "skip": 0,
        "menuItemId": this.deeplinkParams[1],
        "orderBy": staticConfig.LIBTITLE_ASC,
        "subjectNames": [],
        "publisherNames": [],
        "typeArr": conProvider.getInitialCurrentTypeArr(staticConfig.journal),
        "where": { id: journalId },
        "isFromDeeplink": true
      }
      conProvider.getContentListGraph(tempJson).then((data) => {
        let item = data[0];
        // console.log('getContentListGraph', item);
        journalItem =
        {
          "contentType": staticConfig.journal,
          "customInsContentId": null,
          "eissn": item.content.eissn,
          "id": item.content.id,
          "image": item.libCoverImage ? item.libCoverImage : '1',
          "initials": "1",
          "isFavorite": item.isFavorite,
          "isLottieEnabled": item.isLottieEnabled,
          "isReprintDeskEnabled": item.isReprintDeskEnabled,
          "issn": item.content.issn,
          "libDescription": item.libDescription,
          "multiUrls": [],
          "parent": true,
          "phImage": 66,
          "publisherName": item.content.publisher.name,
          "randomNumber": 2,
          "smallImage": "icon-journals-line",
          "title": item.libTitle,
          "type": staticConfig.journal,
          "url": item.libUrl,
        }
        this.setState({ journalItem: journalItem })
        this.initJournalArticles();
      }).catch((error) => {
        // console.log('error', error);
        this.setState({ deepLinkError: true, jaLoading: false });
      });
    }

    if (varProvider.whiteListedDomainList) {
      whitelistedDomainArr = varProvider.whiteListedDomainList.split(",");
    } else {
      whitelistedDomainArr = [];
    }

    varProvider.currentScreen = screenNames.JournalArticles;
    this.logScreenViewEvent(false);
    connection.orientationLockForMobile();
    Orientation.getDeviceOrientation((orientationState) => {
      isTablet() && this.setState({ orientation: orientationState });
    })

    Orientation.addDeviceOrientationListener(this._onOrientationDidChange);
    this.vpnObserver = varProvider.vpnObserver.subscribe(async (res) => {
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
    })
  }

  componentWillUnmount() {
    currentRandomId = apiProvider.generateUUID();
    this.logScreenViewEvent(true);
    varProvider.currentScreen = refScreen;
    Orientation.removeDeviceOrientationListener(this._onOrientationDidChange);
    this.vpnObserver?.unsubscribe();
    totalPrice = undefined;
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
  }

  logScreenViewEvent(isNavigatingBack) {
    let screenViewJson = {
      "name": isNavigatingBack ? refScreen : screenNames.JournalArticles,
      "previous": isNavigatingBack ? screenNames.JournalArticles : refScreen
    };
    analyticsProvider.logAnalyticsJson("ScreenView", screenViewJson);
  }

  buttonCallback() {
    this.initJournalArticles();
  }

  _onOrientationDidChange = (orientationState) => {
    isTablet() && this.setState({ orientation: orientationState });
  }

  checkReprintDesk() {
    let showReprintDeskUI = MyOrderUtils.showReprintDeskUI();
    if (showReprintDeskUI) {
      if (varProvider.PPAConfig?.configLevel == "LEVEL_INSTITUTE") {
        this.setState({ showReprintUI: true })
      } else if (showReprintDeskUI && varProvider.PPAConfig?.configLevel == "LEVEL_TITLE" && journalItem.isReprintDeskEnabled) {
        this.setState({ showReprintUI: true })
      }
    }
  }
  // to start process of fetch journal articles from crossref api
  initJournalArticles = () => {
    currentRandomId = apiProvider.generateUUID();
    var localRandomId = currentRandomId;

    filterData = [];
    cFilterData = [];
    crContent = [];
    allBiblioArticles = [];
    offset = 100;
    graphError = ""
    this.setState({
      jaLoading: true,
      errorLoading: false,
      noInternet: false,
      footerLoading: false
    });

    if (connection.isConnectedFun()) {
      var filterQuery;

      // create sql query based on availablity of issn or eissn
      var bothQuery = [];
      if (journalItem.issn) {
        bothQuery.push("journals/" + journalItem.issn + "/works?sort=published&rows=100&mailto=support@myloft.xyz");
      }
      if (journalItem.eissn) {
        bothQuery.push("journals/" + journalItem.eissn + "/works?sort=published&rows=100&mailto=support@myloft.xyz");
      }
      if (bothQuery.length != 0) {
        // fetch the journal article list from sqlite
        this.loadJAFromSql(bothQuery, localRandomId);
      }

      // fetch journal article list from crossref api
      if (journalItem.issn) {
        currentIssn = journalItem.issn;
        filterQuery = "journals/" + journalItem.issn + "/works?sort=published&rows=100&mailto=support@myloft.xyz"
        this.loadJournalArticles(filterQuery, localRandomId, true, true);
      } else if (journalItem.eissn) {
        currentIssn = journalItem.eissn;
        filterQuery = "journals/" + journalItem.eissn + "/works?sort=published&rows=100&mailto=support@myloft.xyz"
        this.loadJournalArticles(filterQuery, localRandomId, false, true);
      } else {
        //issn and eissn not available for journal 
        if (localRandomId == currentRandomId) {
          graphError = ""
          this.setState({
            jaLoading: false,
            refresh: !this.state.refresh,
            errorLoading: false,
            noInternet: false,
            footerLoading: false
          });
        }
      }
    }
    else {
      if (localRandomId == currentRandomId) {
        graphError = ""
        this.setState({
          jaLoading: false,
          errorLoading: false,
          noInternet: true,
          footerLoading: false
        });
      }
    }
    this.checkReprintDesk()
  }

  // to fetch journal article list from sqlite
  loadJAFromSql(bothQuery, localRandomId) {
    conProvider.getJADataSql(bothQuery).then((data) => {
      // console.log("journal article data from sql");
      // console.log(data);
      if (data.length != 0) {
        var parsedData = JSON.parse(data[0]["data"]);
        isFetched = true;
        this.crossrefSearchData(parsedData, localRandomId, true);
      }
    });
  }

  // to fetch journal article list from crossref api
  loadJournalArticles(filterQuery, localRandomId, isIssn, isDirect) {
    conProvider.getJournalArticles(filterQuery).then((data) => {
      // console.log("journal article crossref response");
      // console.log(data);
      if (localRandomId == currentRandomId) {
        if (data["message"]["items"]["length"] != 0) {
          isFetched = true;
          this.crossrefSearchData(data, localRandomId);
          // cache data in sqlite
          var jaJson = {
            "url": filterQuery,
            "data": JSON.stringify(data)
          };
          conProvider.insertJASql(jaJson);
        }
        else {
          //no articles found with given issn or eissn
          if (isDirect) {
            let localIssn = isIssn ? journalItem.issn : journalItem.eissn;
            filterQuery = "works?filter=issn:" + localIssn + "&sort=published&rows=100&mailto=support@myloft.xyz";
            this.loadJournalArticles(filterQuery, localRandomId, true, false);
          } else {
            if (isIssn && journalItem.eissn) {
              currentIssn = journalItem.eissn;
              filterQuery = "journals/" + currentIssn + "/works?sort=published&rows=100&mailto=support@myloft.xyz";
              this.loadJournalArticles(filterQuery, localRandomId, false, false);
            } else {
              graphError = ""
              this.setState({ refreshVolume: !this.state.refreshVolume, loadingVolume: false, refresh: !this.state.refresh, jaLoading: false, errorLoading: false, footerLoading: false });
            }
          }
        }
      }

    }).catch((error) => {
      //http or other errors
      // below condition is for considering only latest api call result
      if (localRandomId == currentRandomId) {
        if (isDirect) {
          let localIssn = isIssn ? journalItem.issn : journalItem.eissn;
          filterQuery = "works?filter=issn:" + localIssn + "&sort=published&rows=100&mailto=support@myloft.xyz";
          this.loadJournalArticles(filterQuery, localRandomId, true, false);
        } else {
          if (isIssn && journalItem.eissn) {
            filterQuery = "journals/" + journalItem.eissn + "/works?sort=published&rows=100&mailto=support@myloft.xyz";
            this.loadJournalArticles(filterQuery, localRandomId, false, false);
          } else {
            connection.getGraphError(error).then((data) => {
              graphError = data
              this.setState({
                jaLoading: false,
                errorLoading: true,
                noInternet: false,
                footerLoading: false
              });
            })
          }
        }
      }
    });
  }

  // to fetch more journal article list from crossref api when user clicked on load more button from volume list
  loadJournalArticlesMore(filterQuery, localRandomId, isDirect) {
    conProvider.getJournalArticles(filterQuery).then((data) => {
      // console.log("journal article more crossref response");
      // console.log(data);
      if (localRandomId == currentRandomId) {
        if (data["message"]["items"]["length"] != 0) {
          this.crossrefSearchData(data, localRandomId);
          offset += 100;
          this.setState({ loadingVolume: false });
        }
        else {
          //no articles found with given issn or eissn
          graphError = ""
          this.setState({ refreshVolume: !this.state.refreshVolume, loadingVolume: false, refresh: !this.state.refresh, jaLoading: false, errorLoading: false, footerLoading: false });
        }
      }

    }).catch((error) => {
      //http or other errors
      if (localRandomId == currentRandomId) {
        if (isDirect) {
          filterQuery = "works?filter=issn:" + currentIssn + "/works?sort=published&rows=100&offset=" + offset + "&mailto=support@myloft.xyz"
          this.loadJournalArticlesMore(filterQuery, localRandomId, false);
        } else {
          this.setState({ loadingVolume: false });
        }
      }
    });
  }

  // to parse the response received from crossref api accrding to requirement of app
  crossrefSearchData(data, localRandomId, isFromSqlite) {
    if (data.message.items.length != 0) {
      // now only pushing article which are already not there in array so no need to clear the array first
      // if (!isFirstFetch) {
      //   allBiblioArticles = [];
      // }
      // if (!isFromSqlite) {
      //   isFirstFetch = true;
      // }
      totalResult = data['message']['total-results'];
      for (var i = 0; i < data.message.items.length; i++) {
        var doi = data.message.items[i].DOI;
        var tempTitle = data.message.items[i].title ? data.message.items[i].title : [];
        var title = tempTitle.length != 0 ? tempTitle[0] : "Title not found";
        var url = data.message.items[i].URL;
        var publisher = data.message.items[i].publisher;
        var page = data.message.items[i].page;
        var ISSN = data.message.items[i].ISSN;
        var issued = data.message.items[i]['issued'];

        var author;
        author = '';
        if (data.message.items[i].author != undefined) {
          for (var j = 0; j < data.message.items[i].author.length; j++) {
            if (j == 0) {
              var comma = '';
            }
            else {
              comma = ', ';
            }
            author = author + comma + (data.message.items[i].author[j].given + ' ' + data.message.items[i].author[j].family);
          }
        }
        var containertitle;
        if (data['message']['items'][i]['container-title'] && data['message']['items'][i]['container-title'].length != 0) {
          containertitle = data['message']['items'][i]['container-title'][0];
        }
        else {
          containertitle = '';
        }

        var type = "Journal Article";

        var monthYear = "";
        var year = data['message']['items'][i]['issued']['date-parts'][0];
        var crYear;
        crYear = '';
        if (year != undefined || year != null || year != 'null') {
          for (var k = 0; k < year.length; k++) {
            if (year[k] != null && year[k] != 'null') {
              if (k == 0) {
                var hyphen = '';
              }
              else {
                var hyphen = '-';
              }
              crYear = crYear + hyphen + year[k];
            }
            else {
              crYear = '';
            }
          }
          if (year.length > 1) {
            monthYear = monthNames[year[1]] + " " + year[0];
          }
        }

        var isPdf = false, pdfUrl = "";
        var pdfLinks = data['message']['items'][i]['link'];
        if (pdfLinks && pdfLinks.length != 0) {
          for (var m = 0; m < pdfLinks.length; m++) {
            if (pdfLinks[m]["content-type"] && pdfLinks[m]["content-type"].toLowerCase() == "application/pdf") {
              isPdf = true;
              pdfUrl = pdfLinks[m]["URL"];
              break;
            }
          }
        }

        var issueNumber = data['message']['items'][i]['issue'];
        var volumeNumber = data['message']['items'][i]['volume'];

        if (volumeNumber) {
          var t = "Vol. " + volumeNumber;
          if (issueNumber) {
            t += " Issue " + issueNumber;
          }

          if (cFilterData.indexOf(t) == -1) {
            cFilterData.push(t);
            filterData.push({
              title: t,
              selected: false,
              display: t,
              volumeName: volumeNumber,
              issueName: issueNumber,
              count: 0
            });
          }
        } else {
          var t = "Other";
          if (cFilterData.indexOf(t) == -1) {
            cFilterData.push(t);
            filterData.push({
              title: t,
              selected: false,
              display: t,
              volumeName: "Other",
              issueName: "",
              count: 0
            });
          }
        }

        if (allBiblioArticlesUrl.indexOf(url) == -1) {
          allBiblioArticlesUrl.push(url);

          for (var m = 0; m < filterData.length; m++) {
            if (filterData[m].title == t) {
              filterData[m].count++;
            }
          }

          allBiblioArticles.push({
            title: title,
            url: url,
            publisher: publisher,
            crContent_ct: containertitle,
            crContent_author: author,
            type: type,
            crContent_year: crYear,
            crContent_doi: doi,
            monthYear: monthYear,
            filter: t,
            isPdf: isPdf,
            pdfUrl: pdfUrl,
            page: page,
            ISSN: ISSN,
            issued: issued
          });
        }
      }
      filterData.sort(this.SortByVolumeIssue);

      // console.log("allBiblio article length: " + allBiblioArticles.length);
      if (isFromSqlite) {
        activeBiblioFilter = filterData[0].display;
        this.storeBiblioArticles();
      } else {
        if (allBiblioArticles.length <= 100) {
          if (localRandomId == currentRandomId) {
            if (!activeBiblioFilter) {
              activeBiblioFilter = filterData[0].display;
              this.storeBiblioArticles();
            }
          }
        } else {
          this.storeBiblioArticlesMore();
        }
      }

    }
  }

  storeBiblioArticles() {
    // console.log("store biblio articles");
    crContent = [];
    var counter = 0;

    for (var i = 0; i < allBiblioArticles.length; i++) {
      if (allBiblioArticles[i].filter == activeBiblioFilter) {
        crContent[counter] = allBiblioArticles[i];
        counter++;
      }
    }

    biblioArticleLength = crContent.length;
    graphError = ""
    this.setState({ refreshVolume: !this.state.refreshVolume, loadingVolume: false, refresh: !this.state.refresh, jaLoading: false, errorLoading: false });
  }

  storeBiblioArticlesMore() {
    // console.log("store biblio articles more");
    for (var i = offset; i < allBiblioArticles.length; i++) {
      if (allBiblioArticles[i].filter == activeBiblioFilter) {
        crContent.push(allBiblioArticles[i]);
      }
    }

    biblioArticleLength = crContent.length;

    this.setState({ refreshVolume: !this.state.refreshVolume, refresh: !this.state.refresh, footerLoading: false });
  }

  FlatListItemSeparator = () => {
    return (
      <View
        style={styles.jaBottomBorder}
      />
    );
  }

  openRightMenu = () => {
    varProvider.contentClicked = true;
    if (this.state.isVPNConfigAccepted)
      this.drawer.openDrawer();
  }

  handleLoadMoreVolume = (calledFrom) => {
    // console.log("handle load more volume");
    if (totalResult > offset) {
      // console.log("handle load more volume total result greater than offset");
      if (isFetched) {
        // console.log("handle load more volume inside isfetched");
        if (calledFrom.distanceFromEnd >= 0) {
          if (!this.state.loadingVolume) {
            this.setState({ loadingVolume: true, refreshVolume: !this.state.refreshVolume, footerLoading: true });

            this.initMoreArticles();
          }
        }
      }
    }
  };

  initMoreArticles() {
    currentRandomId = apiProvider.generateUUID();
    var localRandomId = currentRandomId;
    if (connection.isConnectedFun()) {
      var filterQuery;
      filterQuery = "journals/" + currentIssn + "/works?sort=published&rows=100&offset=" + offset + "&mailto=support@myloft.xyz"
      this.loadJournalArticlesMore(filterQuery, localRandomId, true);
    }
    else {
      //no internet while loading more articles
      this.setState({ loadingVolume: false });
    }
  }

  loadList(item) {
    this.drawer.closeDrawer();
    activeBiblioFilter = item.title;
    this.storeBiblioArticles();
  }

  openJournalArticle(item, index) {
    if (connection.isConnectedFun()) {
      varProvider.contentClicked = true;
      if (this.state.isVPNConfigAccepted) {
        if (this.state.showReprintUI) {
          this.openJournalDetail(item, index)
        } else {
          const { navigate } = this.props.navigation;
          if ((varProvider.halfAlertViewShown == null && varProvider.halfAlertViewShown != true) || (varProvider.halfAlertViewShown != true && varProvider.checkIf24HoursPassed)) {
            navigate("BrowserViewAlert", { "refScreen": screenNames.JournalArticles, "callBackOpenBrowser": this.callBackOpenBrowser.bind(this, item, index) });
          } else {
            this.callBackOpenBrowser(item, index)
          }
        }
      }
    } else {
      let props = {
        type1: toastProvider.TOAST_ERROR,
        title1: translate("PLEASE_CONNECT")
      }
      toastProvider.show(props);
    }
  }

  openJournalDetail(item) {
    this.setState({ openJournalDetail: true })
    journalDetail = item;
    this.setState({ visibleEstimatePopup: false })
    this.journalDetailFun(true)
  }

  callBackOpenBrowser = (item, index) => {
    let screen = refScreen == screenNames.Content ? staticConfig.eResources : staticConfig.Universal;
    journalItem.title = item.title;
    let sendSourceAnalytic = journalItem.contentType === staticConfig.favorite ? screenNames.favEResourceSection : screenNames.eresourceSection;
    analyticsProvider.logContentOpenEvent(staticConfig.internal, journalItem, sendSourceAnalytic);
    analyticsProvider.logOpenEResourcePostHogEvent(screen, journalItem, index, menuName, menuType, menuItemId)
    const { navigate } = this.props.navigation;
    navigate("BrowserView", { "url": item.url, "refScreen": screenNames.JournalArticles, errorCode: TriggerKeys.PublisherSubcriptionExpired });
  }

  onTitleOpenBrowser = () => {
    if (this.state.isVPNConfigAccepted) {
      const { navigate } = this.props.navigation;
      if ((varProvider.halfAlertViewShown == null && varProvider.halfAlertViewShown != true) || (varProvider.halfAlertViewShown != true && varProvider.checkIf24HoursPassed)) {
        navigate("BrowserViewAlert", { "refScreen": screenNames.JournalArticles, "callBackOpenBrowser": this.onTitleOpenBrowser });
      } else {
        let sendSourceAnalytic = journalItem.contentType === staticConfig.favorite ? screenNames.favEResourceSection : screenNames.eresourceSection;
        analyticsProvider.logContentOpenEvent(staticConfig.internal, journalItem, sendSourceAnalytic);
        navigate("BrowserView", { "url": this.state.journalItem.url, "refScreen": screenNames.JournalArticles });
      }
    } else varProvider.contentClicked = true
  }

  // to download and save PDF
  async downloadPdf(item) {
    if (this.state.isVPNConfigAccepted) {
      MyOrderUtils.downloadPdf(item.pdfUrl, item.title, item["crContent_doi"], false).then(() => {
        setTimeout(() => {
          this.setState({ visibleEstimatePopup: false })
          this.openAddTag(item.pdfUrl, item.title);
        }, 2000);
        homeProvider.sendSignalToHomeOrCollection(true);
        analyticsProvider.downloadArticlePostHogEvent(true, journalItem.title, item.title)
      }).catch(() => {
        let props = {
          type1: toastProvider.TOAST_ERROR,
          title1: translate("PDF_FAILED")
        }
        toastProvider.show(props);
      });
    }
  }


  addPDF(url, title, doiNumber) {
    this.logArticleSaveEvent(title, url, doiNumber);
    colProvider.isArticleInSql(url).then((resArticle) => {
      if (resArticle.length == 0) {
        var tempList = {
          "title": title,
          "url": url,
          "html": "",
          "contentURL": url,
          "type": "PDF",
          "isReadable": true,
          "imageURL": "",
          "viaTemplate": false,
          "doi": doiNumber,
          "pdfURL": ""
        };
        colProvider.addArticle(tempList).subscribe((data) => {
          let props = {
            type1: toastProvider.TOAST_SUCCESS,
            title1: translate("PDF_DOWNLOADED")
          }
          toastProvider.show(props);
          if (colProvider.isInWhitelistedDomain(url, whitelistedDomainArr)) {
            this.articleReportQuery(tempList, doiNumber);
          }
        });
      } else {
        let props = {
          type1: toastProvider.TOAST_INFO,
          title1: translate("PDF_ALREADY_DOWNLOADED")
        }
        toastProvider.show(props);
      }
    });
  }

  logArticleSaveEvent(name, url, doi) {
    let articleSaveJson = {
      "name": name,
      "url": url,
      "type": "PDF",
      "doi": doi,
      "source": "JournalArticle"
    }
    analyticsProvider.logAnalyticsJson("ArticleSave", articleSaveJson);
  }

  articleReportQuery(article, doiNumber) {
    storageProvider.getItem("token").then(async (tokenValue) => {
      let aDoiNumber = doiNumber ? doiNumber : null;
      var deviceId = await DeviceInfo.getUniqueId();
      var appVersion = DeviceInfo.getVersion().split("-")[0];
      var deviceOS = (Platform.OS == "ios") ? "IOS" : "ANDROID";
      let manufacturer = await DeviceInfo.getManufacturer();
      var deviceName = manufacturer + " " + DeviceInfo.getModel();
      var timezone = RNLocalize.getTimeZone();
      var uniqueId = apiProvider.generateUUIDReport();
      var currentTime = new Date();

      if (varProvider.lastToken && varProvider.articleReportSessionId && varProvider.lastToken == tokenValue) {
        uniqueId = varProvider.articleReportSessionId;
      }

      varProvider.lastToken = tokenValue;
      varProvider.articleReportSessionId = uniqueId;

      var customJSON = {};
      customJSON['timezone'] = timezone;
      customJSON['sessionID'] = deviceOS + "_SESS_" + uniqueId;
      customJSON['domain'] = colProvider.isInWhitelistedDomain(article.url, whitelistedDomainArr);
      customJSON['articleURL'] = article.url;
      customJSON['device'] = deviceName;
      customJSON['platform'] = deviceOS;
      customJSON['doi'] = aDoiNumber;
      customJSON['articleReportType'] = "article_saved";
      customJSON['type'] = article.type;
      customJSON['biblioData'] = article.biblioData ? article.biblioData : {};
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
          if (responseJson[staticConfig.SUCCESS]) {
          }
        })
        .catch((error) => {
          // console.log(error);
        });
    });
  }

  favoriteJournal() {
    varProvider.contentClicked = true;
    if (this.state.isVPNConfigAccepted) {
      var action;
      if (journalItem.isFavorite) {
        journalItem.isFavorite = false;
        action = "UNFAVORITE";
      }
      else {
        journalItem.isFavorite = true;
        action = "FAVORITE";
        let eventObj = {
          event_name: "notifyJournalArticle",
          params: {
            name: screenNames.Content
          }
        }
        varProvider.triggerObserver?.next(eventObj)
      }

      this.setState({
        journalItem: journalItem
      });

      var tempJson = {};
      var contentIds = [];
      contentIds.push(journalItem.id);
      tempJson["contentIds"] = contentIds;
      tempJson["action"] = action;
      tempJson["isFavorite"] = journalItem.isFavorite;
      tempJson["title"] = journalItem.title;
      conProvider.favoriteContentGraph(tempJson).then((data) => {
        this.props.route.params.callbackFavorite(journalItem.isFavorite);
      }).catch((error) => {
      });
    }
  }

  checkEstimation(item, index) {
    if (connection.isConnectedFun()) {
      this.setState({ visibleEstimatePopup: true, clickedIndex: index, showPlaceHolder: true });
      const year = parseInt(item.crContent_year);
      const DOI = item.crContent_doi;
      const totalPage = item.page;
      const ISSN = item.ISSN[0];
      const allRequredFieldExist = year && DOI && ISSN ? true : false;
      if (allRequredFieldExist) {
        const pageDifference = totalPage ? (totalPage?.split('-')[1] - totalPage?.split('-')[0]) + 1 : null;
        let tempJson = {
          issn: ISSN,
          doi: DOI,
          year: year,
          totalPages: pageDifference,
          priceTypeId: 1
        }
        // console.log('tempJson', tempJson);
        conProvider
          .getPriceEstimatePPAGraph(tempJson)
          .then((data) => {
            // console.log('getPriceEstimatePPAGraph', data);
            if (!data.orderState && data.overPriceCap) {
              this.setState({ orderState: staticConfig.REQUEST });
            } else {
              this.setState({ orderState: data.orderState });
            }
            ppaOrderId = data.ppaOrderId;
            if (data && data.priceEstimate) {
              if (data.priceEstimate.copyrightCharge > -1 && data.priceEstimate.serviceCharge > -1) {
                totalPrice = parseFloat(data.priceEstimate.copyrightCharge) + parseFloat(data.priceEstimate.serviceCharge);
              } else if (data.priceEstimate.serviceCharge < 0) {
                this.showError()
              } else if (data.priceEstimate.serviceCharge > -1 && data.priceEstimate.copyrightCharge < 0) {
              }
            } else {
              this.showError()
            }
            this.setState({ showPlaceHolder: false })
          })
          .catch((error) => {
            this.setState({ showPlaceHolder: false, visibleEstimatePopup: false })
            this.showError()
            // console.log('getPriceEstimatePPAGraph error:-->', error);
          });
      } else {
        this.setState({ showPlaceHolder: false, visibleEstimatePopup: false })
        this.showError()
      }
    } else {
      let props = {
        type1: toastProvider.TOAST_ERROR,
        title1: translate("PLEASE_CONNECT")
      }
      toastProvider.show(props);
    }
  }

  showError() {
    this.setState({ visibleEstimatePopup: false })
    let props = {
      type1: toastProvider.TOAST_ERROR,
      title1: translate('ARTICLE_ORDER_ERROR'),
    };
    toastProvider.show(props);
  }
  SortByVolumeIssue(volX, volY) {
    return (((parseInt(volY.volumeName) || 0) - (parseInt(volX.volumeName) || 0)) || ((parseInt(volY.issueName) || 0) - (parseInt(volX.issueName) || 0)));
  }

  SortByName(a, b) {
    var aName = a.toLowerCase();
    var bName = b.toLowerCase();
    if (aName > bName)
      return -1;
    if (aName < bName)
      return 1;
    return 0;
  }

  SortByNumber(a, b) {
    a = Number(a.value);
    b = Number(b.value);
    return b - a;
  }

  errorFetchingImage(contentItem) {
    contentItem["image"] = imageJson.imageRectangleVertical1;
    this.setState({ journalItem: contentItem });
  }

  outerClickDismissPopup = () => {
    this.setState({ visibleEstimatePopup: false })
  }

  renderFooter = () => {
    if (!this.state.footerLoading)
      return (
        <View>
          {totalResult >= offset &&
            <TouchableOpacity style={styles.renderFooterView} onPress={() => this.handleLoadMoreVolume({ distanceFromEnd: 3 })} >
              <Text style={[CommonFontStyles.subTitle1_bold, styles.volumeSelectedArticleCount]}>{translate("GET_MORE")}</Text>
            </TouchableOpacity>
          }
        </View>
      );
    return (
      <View style={styles.loaderIndicator}>
        <LoadingView />
      </View>
    );
  };

  favJournalAlert(flag) {
    this.setState({ favJournalAlertOpen: flag });
  }
  journalDetailFun(flag) {
    this.setState({ openJournalDetail: flag });
  }

  contentDescClose = (url) => { //if content desc contains any url then open browser else dismiss
    this.setState({ contentDescOpen: false });
    if (url) {
      if (!url.includes(env.DEEPLINK_URL)) {
        const { navigate } = this.props.navigation;
        navigate("BrowserView", { "url": url, "refScreen": screenNames.JournalArticles });
      }
    }
  }

  contentDescOpen = () => {
    this.setState({ contentDescOpen: true });
  }

  imagePlaceHolder = () => (
    <Placeholder Animation={Fade}>
      <PlaceholderMedia
        style={styles.placeHolderCard}
        color={EStyleSheet.value("$bg02")}
      />
    </Placeholder>
  )

  renderEmpty = () => {
    return (
      <View>
        {(this.state.errorLoading || this.state.noInternet) ?
          <View>
            {this.state.errorLoading &&
              <View>
                <EmptyScreen
                  imagePath={graphError ? imageJson.httpError_img : imageJson.something_wrong_here}
                  Title={graphError ? graphError.shortDesc : translate("TECHNICAL_EMPTY")}
                  Text={graphError ? graphError.desc : translate("TECHNICAL_EMPTY_DATA1")}
                  isButton={true}
                  buttonText={translate("SU_EMPTY")}
                  buttonCallback={this.buttonCallback}
                />
              </View>
            }
            {
              this.state.noInternet &&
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
          </View>
          :
          <View>
            <EmptyScreen
              imagePath={imageJson.empty_journal_content}
              Title={translate("JA_EMPTY")}
              Text={translate("JA_EMPTY_DATA")}
            />
          </View>
        }
      </View>
    );
  }

  renderStatusButton = () => {
    let str;
    if (this.state.orderState == null) {
      str = translate("ORDER")
    } else {
      if (this.state.orderState == staticConfig.PENDING || this.state.orderState == staticConfig.REQUESTED) {
        str = translate("CHECK_STATUS")
      } else if (this.state.orderState == staticConfig.SUCCESS || this.state.orderState == staticConfig.APPROVED) {
        str = translate("DOWNLOAD_ORDER")
      } else if (this.state.orderState == staticConfig.REQUEST || this.state.orderState == staticConfig.REJECTED) {
        str = translate("REQUESTPPA")
      }
    }
    return str;
  }

  checkOrderStatusFun(item, index) {
    const year = parseInt(item.crContent_year);
    const DOI = item.crContent_doi;
    const totalPage = item.page;
    const ISSN = item.ISSN;
    const allRequredFieldExist = year && DOI && ISSN ? true : false;

    if (allRequredFieldExist) {
      if (connection.isConnectedFun()) {
        if (this.state.orderState == null || this.state.orderState === staticConfig.REQUEST) {
          this.openJournalArticle(item, index)
        } else {
          this.checkOrderStatus(item, index)
        }
      } else {
        let props = {
          type1: toastProvider.TOAST_ERROR,
          title1: translate("PLEASE_CONNECT")
        }
        toastProvider.show(props);
      }
    } else {
      this.showError();
    }
  }

  checkOrderStatus(item, index) {
    this.setState({ checkstatus: true, checkStatusIndex: index })
    conProvider.checkOrderStatusGraph(ppaOrderId).then((response) => {
      // console.log('checkOrderStatusGraph', response);
      this.setState({ checkstatus: false, dataLoaded: true })
      let formSubmissionStatus = response.data.ppaOrder.ServiceFormSubmission[0]?.status;
      if (response.data == null) {
        let props = {
          type1: toastProvider.TOAST_ERROR,
          title1: response.msg,
        };
        toastProvider.show(props);
      } else if (response.data != null && response.data.status == "NOT_READY") {
        let props;
        if (formSubmissionStatus === staticConfig.PENDING) {
          props = {
            type1: toastProvider.TOAST_INFO,
            title1: translate("PENDING_FOR_APPROVAL_TOAST_MSG2"),
          };
        } else if (formSubmissionStatus === staticConfig.REJECTED) {
          props = {
            type1: toastProvider.TOAST_INFO,
            title1: translate("REQUEST_PPA_REJECTEFD"),
          };
          this.setState({ orderState: staticConfig.REQUEST })
        } else if (formSubmissionStatus === staticConfig.APPROVED) {
          props = {
            type1: toastProvider.TOAST_INFO,
            title1: translate("ORDER_PROCESS"),
          };
          this.setState({ orderState: staticConfig.PENDING })
        } else {
          props = {
            type1: toastProvider.TOAST_INFO,
            title1: translate("ORDER_PROCESS"),
          };
        }
        toastProvider.show(props);
      } else if (response.data != null && response.data.status == "READY") {
        this.setState({ showDownload: true })
        if (formSubmissionStatus === staticConfig.APPROVED) {
          this.setState({ orderState: staticConfig.SUCCESS })
        }
        if (this.state.showDownload || this.state.orderState == staticConfig.SUCCESS || this.state.orderState == staticConfig.APPROVED) {
          MyOrderUtils.downloadPdf(response.data.pdfUrl, item.title, item.crContent_doi, false).then(() => {
            setTimeout(() => {
              this.setState({ visibleEstimatePopup: false })
              this.openAddTag(response.data.pdfUrl, item.title);
            }, 2000);
            homeProvider.sendSignalToHomeOrCollection(true);
            analyticsProvider.downloadArticlePostHogEvent(true, journalItem.title, item.title)
          }).catch(() => {
            let props = {
              type1: toastProvider.TOAST_ERROR,
              title1: translate("PDF_FAILED")
            }
            toastProvider.show(props);
          });
        }
      }
    }).catch((result) => {
      this.setState({ dataLoaded: true, checkstatus: false })
      if (this.state.orderState == staticConfig.SUCCESS || this.state.orderState == staticConfig.APPROVED) {
        analyticsProvider.downloadArticlePostHogEvent(false, journalItem.title, item.title, result["data"]["orderDownloadPPA"]["msg"], result["data"]["orderDownloadPPA"]["msgId"])
      }
    })
  }

  openAddTagSaveArticle = (pdfUrl, title) => {
    homeProvider.sendSignalToHomeOrCollection(true);
    this.openAddTag(pdfUrl, title)
  }


  callbackCollection = (colItem) => {
    if (colItem) {
      varProvider.savedInCollectionDetails = {
        "savedInCollectionName": colItem.title,
        "savedInCollectionId": colItem.id
      }
    }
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
  openAddTag(url, title) {
    this.props.navigation.navigate('AddTagMoveToSaveArticle', {
      "displayType": "saveToCol",
      "isSaved": true,
      "collectionText": title,
      "showDefaultCol": true,
      "orientation": isTablet() ? this.state.orientation : "PORTRAIT",
      "url": url,
      'article': { tagList: [] },
      "callbackCollection": this.callbackCollection.bind(this),
      "openMoveToSavedCollection": this.openMoveToSavedCollection.bind(this),
      "refScreen": screenNames.JournalArticles
    });
  }

  renderItem = ({ item, index }) => {
    // Function to render content when showReprintUI is true
    const renderReprintUI = () => (
      <View style={styles.card}>
        {(this.state.showPlaceHolder) ? this.imagePlaceHolder() :
          <>
            {renderCardContent()}
            {
              (this.state.orderState !== staticConfig.FAILED && this.state.orderState !== staticConfig.REJECTED) &&
              <TouchableOpacity
                onPress={() => this.checkOrderStatusFun(item, index)}
                style={styles.orderBtn} hitSlop={10} activeOpacity={0.5}>
                {renderOrderButton(index)}
              </TouchableOpacity>
            }
          </>
        }
      </View>
    );

    // Function to render card content
    const renderCardContent = () => (
      <>
        {((this.state.orderState == null) || (this.state.orderState === staticConfig.REQUEST)) && (
          <View style={styles.row}>
            <Text style={[CommonFontStyles.header1_bold, styles.cardText, styles.fontSmall]}>
              {translate("ARTICLE_FEE") + ": "}
              {
                totalPrice >= 0 ?
                  <Text style={[CommonFontStyles.header1_bold, styles.cardPriceText, styles.fontSmall]}>
                    {'\u0024'}{parseFloat(totalPrice.toFixed(2))}
                  </Text>
                  : <Text style={[CommonFontStyles.header1_bold, styles.cardPriceText, styles.fontSmall]}>
                    {translate("PPA_PRICE_NA")}
                  </Text>
              }
            </Text>
          </View>
        )}
        {(this.state.orderState !== null && this.state.orderState !== staticConfig.REQUEST) && (
          <View style={styles.jaVolumeView}>
            <Text style={[CommonFontStyles.header1_bold, styles.cardText, styles.fontSmall]}>
              {translate("STATUS") + ": "}
              <Text style={[CommonFontStyles.header1_bold, styles.cardText, , styles.fontSmall, {
                color: MyOrderUtils.renderOrderStatusColor(this.state.orderState)
              }]}>
                {MyOrderUtils.renderOrderStatus(this.state.orderState === staticConfig.REQUESTED ? staticConfig.PENDING : this.state.orderState)}
              </Text>
            </Text>
          </View>
        )}
      </>
    );

    // Function to render the order button
    const renderOrderButton = (index) => {
      if (this.state.checkstatus && this.state.checkStatusIndex === index) {
        return <Spinner size={moderateScale(16)} type="Circle" color={EStyleSheet.value("$white")} />;
      }
      const buttonText = ((this.state.showDownload && this.state.checkStatusIndex === index) ||
        (item.orderState == staticConfig.SUCCESS)) ? translate("DOWNLOAD_ORDER") : this.renderStatusButton();
      return <Text style={[CommonFontStyles.subTitle1_bold, styles.orderBtnText]}>{buttonText}</Text>;
    };

    // Function to render content when showReprintUI is false
    const renderContent = () => (
      <>
        {item.isPdf && (
          <TouchableOpacity activeOpacity={0.5} onPress={(e) => this.downloadPdf(item)}>
            <CustomIcons style={this.state.isVPNConfigAccepted ? styles.downloadIcon : styles.downloadDisabledIcon} name="icon-download-line" />
          </TouchableOpacity>
        )}
      </>
    );

    // Main rendering logic
    return (
      <TouchableOpacity activeOpacity={0.8} onPress={() => this.openJournalArticle(item, index)} style={styles.jaItem}>
        <View style={styles.mainContainer}>
          <Text style={[CommonFontStyles.subTitle1_bold, styles.jaTitle, !this.state.isVPNConfigAccepted && styles.disableText]}>{item.title}</Text>
          <Text style={[CommonFontStyles.body1, styles.jaAuthor, !this.state.isVPNConfigAccepted && styles.disableText]}>{item.crContent_author}</Text>
        </View>
        {
          this.state.showReprintUI
            ?
            <Menu
              visible={this.state.visibleEstimatePopup && this.state.clickedIndex === index}
              anchor={
                <TouchableOpacity style={[styles.infoStyle]} activeOpacity={0.5} onPress={() => this.checkEstimation(item, index)}>
                  <CustomIcons size={moderateScale(12)} style={styles.icon} name="icon-order-fill" />
                </TouchableOpacity>
              }
              onRequestClose={() => this.setState({ visibleEstimatePopup: false })} >
              {renderReprintUI()}
            </Menu>
            : renderContent()
        }
      </TouchableOpacity>
    );
  };

  openVpnInfo = () => {
    navProvider.navigate('VpnInfo', { "isModal": true, "shouldShowDNSSetting": false, "refScreen": screenNames.JournalArticles });
  }

  proceedWithVPNPermission = (vpnFlag) => {
    this.setState({ isVPNConfigAccepted: vpnFlag });
  }
  render() {
    var menu =
      <SafeAreaView style={styles.mainContainer}>
        <View style={styles.headerContainer}>
          <View style={styles.header}>
            <Text style={styles.headerText}>{translate("VOLUME_ISSUES")}</Text>
          </View>
        </View>
        <View style={styles.mainContainer} >
          <View>
            <FlatList
              style={styles.flatListContainer}
              data={filterData}
              extraData={this.state.refreshVolume}
              ItemSeparatorComponent={this.FlatListItemSeparator}
              ListFooterComponent={this.renderFooter}
              renderItem={({ item }) =>
                <View key={item.key} style={styles.jaVolumeItem}>
                  <TouchableOpacity activeOpacity={0.5} style={styles.jaVolumeView} onPress={() => { this.loadList(item) }}>
                    <Text style={[styles.volumeTitle, item.title == activeBiblioFilter && styles.volumeTitleSelected]}>{item.title}</Text>
                    <Text style={[styles.volumeArticleCount, item.title == activeBiblioFilter && styles.volumeSelectedArticleCount]}>{item.count} {translate("ARTICLES")}</Text>
                  </TouchableOpacity>
                </View>
              }
            />
          </View>
        </View>
      </SafeAreaView>;

    return (
      <TouchableWithoutFeedback onPress={this.outerClickDismissPopup}>
        <LinearGradient style={styles.mainContainer} colors={colorUtils.LinearBg()} useAngle={true} angle={169}>
          <SafeAreaView style={[styles.drawerMainContainer]} edges={['right', 'bottom', 'left']} >
            {
              journalItem &&
              <DrawerLayout
                drawerWidth={moderateScale(280)}
                drawerBackgroundColor={EStyleSheet.value("$white")}
                ref={(_drawer) => this.drawer = _drawer}
                drawerPosition={DrawerLayout.positions.Right}
                renderNavigationView={() => menu}>
                <Animated.View style={styles.headerContainer}>
                  <View style={styles.header}>
                    <View style={styles.leftButtonContainer}>
                      <TouchableOpacity activeOpacity={0.5} style={styles.leftButton} onPress={() => this.props.navigation.goBack()}>
                        <CustomIcons style={styles.headerButtonIcon} name="icon-left-line" />
                      </TouchableOpacity>
                    </View>
                    {journalItem.libDescription && <TouchableOpacity activeOpacity={0.5} style={styles.rightButton} onPress={() => this.contentDescOpen()}>
                      <CustomIcons size={moderateScale(16, 0.3)} style={styles.articleDisLikeIcon} name={"icon-info-line"} />
                    </TouchableOpacity>}
                    <TouchableOpacity activeOpacity={0.5} style={styles.rightButton} onPress={() => this.favJournalAlert.bind(this, true)()}>
                      <CustomIcons size={moderateScale(16, 0.3)} style={styles.articleDisLikeIcon} name={"icon-article-alert-line"} />
                    </TouchableOpacity>
                    <TouchableOpacity activeOpacity={0.5} style={styles.rightButton} onPress={() => this.favoriteJournal()}>
                      <CustomIcons size={moderateScale(16, 0.3)} style={[!this.state.isVPNConfigAccepted ? styles.disableText : this.state.journalItem.isFavorite ? styles.articleLikeIcon : styles.articleDisLikeIcon]} name={this.state.journalItem.isFavorite ? "icon-heart-fill" : "icon-heart-line"} />
                    </TouchableOpacity>
                  </View>
                </Animated.View>
                {
                  !this.state.isVPNConfigAccepted &&
                  <View style={styles.userStatusView}>
                    <UserStatus displayType={"VPN"}
                      openVpnInfo={this.openVpnInfo}
                      contentClicked={varProvider.contentClicked}
                      proceedWithVPNPermission={this.proceedWithVPNPermission}
                    />
                  </View>
                }
                <View style={styles.mainContainer}>
                  <View style={styles.topContainer}>
                    <View style={styles.jaImageContainer}>
                      <View style={styles.jaImageOuterView}>
                        <View style={[styles.jaImageView, { backgroundColor: this.state.journalItem.bgColor }]}>
                          {(typeof (this.state.journalItem.image) == "string") &&
                            <Grayscale amount={this.state.isVPNConfigAccepted ? 0 : 1}>
                              <FastImage
                                style={styles.jaRemoteImage}
                                source={{
                                  uri: this.state.journalItem.image
                                }}
                                onError={() => { this.errorFetchingImage(this.state.journalItem) }}
                              />
                            </Grayscale>
                          }
                          {(typeof (this.state.journalItem.image) == "number") &&
                            <Grayscale amount={this.state.isVPNConfigAccepted ? 0 : 1}>
                              <Image style={styles.jaRemoteImage} source={this.state.journalItem.image} />
                            </Grayscale>
                          }
                        </View>
                      </View>
                    </View>
                    <View style={styles.rightContainer}>
                      <TouchableOpacity activeOpacity={0.6} onPress={this.onTitleOpenBrowser}>
                        <Text style={[CommonFontStyles.header1_bold, styles.titleText]}>{this.state.journalItem.title} <CustomIcons style={styles.iconLink} name="icon-export-line" /></Text>
                      </TouchableOpacity>
                      <Text style={[CommonFontStyles.subTitle1_bold, styles.publisherText]}>{this.state.journalItem.publisherName}</Text>
                      <View style={styles.bottomContainer}>
                        <View style={styles.numOfArticleContainer}>
                          {!this.state.jaLoading && !this.state.errorLoading && !this.state.noInternet && totalResult != 0 &&
                            <Text style={[CommonFontStyles.body1, styles.numOfArticleText]}>{translate("BIBLIO_ARTICLES_LENGTH", { articleLength: biblioArticleLength })}</Text>
                          }
                        </View>
                        {!this.state.jaLoading && !this.state.errorLoading && !this.state.noInternet && totalResult != 0 &&
                          <TouchableOpacity activeOpacity={0.5} hitSlop={10} onPress={this.openRightMenu} style={[styles.buttonContainer, !this.state.isVPNConfigAccepted && { backgroundColor: EStyleSheet.value('$stroke2') }]}>
                            <Text style={styles.buttonText}>{activeBiblioFilter}</Text>
                            <CustomIcons style={styles.buttonIcon} name="icon-right-line" />
                          </TouchableOpacity>
                        }
                      </View>
                    </View>
                  </View>
                  {!this.state.jaLoading &&
                    <View style={styles.mainContainer}>
                      <FlatList
                        bounces={crContent.length == 0 ? false : true}
                        contentContainerStyle={[{ paddingTop: 12, paddingBottom: 8 }, crContent.length == 0 && { justifyContent: 'center', height: "100%" }]}
                        data={crContent}
                        extraData={this.state.refresh}
                        ListEmptyComponent={this.renderEmpty}
                        renderItem={this.renderItem}
                      />
                    </View>
                  }
                </View>
                <FavJournalArticleAlert
                  isVisible={this.state.favJournalAlertOpen}
                  closeCallback={this.favJournalAlert.bind(this, false)}
                />
                {this.state.openJournalDetail &&
                  <JournalDetail
                    journalItem={journalItem}
                    journalItemDetail={journalDetail}
                    closeCallback={this.journalDetailFun.bind(this, false)}
                    openAddTagSaveArticle={this.openAddTagSaveArticle}
                  />
                }
                {this.state.contentDescOpen ?
                  <ContentDesc
                    articleItem={journalItem}
                    closeCallback={this.contentDescClose}
                  /> : null
                }

              </DrawerLayout>
            }
            {
              this.state.deepLinkError &&
              <>
                <Animated.View style={styles.headerContainer}>
                  <View style={styles.header}>
                    <View style={styles.leftButtonContainer}>
                      <TouchableOpacity activeOpacity={0.5} style={styles.leftButton} onPress={() => this.props.navigation.goBack()}>
                        <CustomIcons style={styles.headerButtonIcon} name="icon-left-line" />
                      </TouchableOpacity>
                    </View>
                  </View>
                </Animated.View>
                <EmptyScreen
                  shouldCenter={true}
                  imagePath={imageJson.something_wrong_here}
                  Title={translate("TECHNICAL_EMPTY")}
                  Text={translate("TECHNICAL_EMPTY_DATA1")}
                  isButton={false}
                />
              </>
            }
            {this.state.jaLoading &&
              <View style={styles.loadingView}>
                <LoadingView />
              </View>
            }
          </SafeAreaView>
        </LinearGradient>
      </TouchableWithoutFeedback>
    );
  }
}


