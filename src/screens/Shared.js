import React from 'react';
import { Animated, FlatList, Platform, Dimensions, View } from 'react-native';
import { StackActions } from '@react-navigation/native';
import styles from '../styles/Notifications';
import EmptyScreen from '../components/EmptyScreen';
import { translate } from '../locales/i18n';
import MLWKWebView from '../components/MLWKWebView.ios';
import Scraper from '../components/Scraper';
import * as notProvider from '../utils/NotProvider';
import * as varProvider from '../utils/VarProvider';
import * as connection from '../utils/Connection';
import * as serProvider from '../utils/SerProvider';
import humanize from 'tiny-human-time';
import * as colProvider from '../utils/ColProvider';
import * as toastProvider from '../utils/ToastProvider';
import * as analyticsProvider from '../utils/AnalyticsProvider';
import screenNames from '../config/screenNames';
import config from '../config/config';
import AsyncStorage from '@react-native-async-storage/async-storage';
import imageJson from '../config/imageJson';
import * as homeProvider from '../utils/HomeProvider';
import staticConfig from '../config/staticConfig';
import NotificationListComponent from '../components/NotificationListComponent';
import TextBox from '../components/TextBox';
import LoadingView from '../utils/Loader';
import debounce from 'lodash/debounce'
import NotificationMoreEmail from '../components/NotificationMoreEmail';
import Orientation from 'react-native-orientation-locker';
import moment from 'moment';
import AIChatBotComponent from '../components/AIChatBotComponent';

var orientation, notificationList, filterNotificationList = [], noMoreData, isInfiniteOn, isFirstTime, currentUrl, title = "", imagePath = "";
var observableObject, searchNotificationText, searchResultJson, graphError, clickTime, paginationFlagForSearchEvent = true;
var pagingCount = config.notificationPagingCount, modalObserver, moreEmailList = [];
var readSatusTitle, readStatusVal = false;
var refScreen;

export default class Shared extends React.Component {

  constructor(props) {
    super(props);

    this.state = {
      refresh: false,
      notificationList: [],
      notificationLoading: true,
      saveText: translate("SAVING"),
      collectionText: "",
      circleAnimate: new Animated.Value(0),
      isConnected: connection.isConnectedFun(),
      isSaved: false,
      openMoreEmailModal: false,
      noData: false,
      errorLoading: false,
      readStatusVal: false,
      readSatusTitle: "",
    };
    searchResultJson = {
      "text": "",
      "isResult": false
    };
    graphError = "";
    notificationList = [];
    moreEmailList = [];
    isFirstTime = true;
    isInfiniteOn = false;
    self = this;
    const { params } = this.props.route;
    refScreen = params.refScreen;
    this.saveArticle = this.saveArticle.bind(this);
    this.updateReadStatusOfNotification = this.updateReadStatusOfNotification.bind(this);
    this.buttonCallback = this.buttonCallback.bind(this);
  }

  componentDidMount() {
    connection.orientationLockForMobile();
    AsyncStorage.getItem("email").then((value) => {
      this.setState({ email: value });
    });

    this.loadNotifications();
    notProvider.getNotificationBadge();

    if (connection.isConnectedFun()) {
      isFirstTime = true;
    }
    else {
      notificationList = [];
    }
    this.setState({
      isConnected: connection.isConnectedFun()
    });
    modalObserver = varProvider.modalClosedObserver.subscribe((data) => {
      if (varProvider.currentScreen === screenNames.Notifications && data.other) {
        if (varProvider.modalClosedObserver) {
          let resJson = {
            "home": true,
            "other": false,
            "screen": screenNames.Shared,
          }
          varProvider.modalClosedObserver.next(resJson);
        }
      }
    });
    this._unsubscribe = this.props.navigation.addListener('focus', () => {
      this.isFocused();
    });
    this.filterListner = this.props.navigation.addListener('filterPress', (e) => {

      if (searchNotificationText) {
        this.setState({ notificationLoading: true })
        if (e.data.selectedValue === "Read" || e.data.selectedValue === "Unread") {
          readSatusTitle = e.data.selectedValue;
          readStatusVal = true
        } else {
          readStatusVal = false
        }
        this.callbackFun(false)
      } else {
        if (e.data.selectedValue === "Read" || e.data.selectedValue === "Unread") {
          if (varProvider.currentScreen === screenNames.Notifications) {
            analyticsProvider.logFilterPosthogEvent("DataType", screenNames.Shared, e.data.selectedValue)
          }
          this.setState({ notificationLoading: true })
          var tempJson;
          // this.setState({ readStatusVal: true })
          // this.setState({ readSatusTitle: e.data.selectedValue })
          readSatusTitle = e.data.selectedValue;
          readStatusVal = true
          if (e.data.selectedValue === "Read") {
            tempJson = {
              "first": pagingCount,
              "skip": 0,
              "readStatus": true,
              "status": true,
              "isSent": false
            };
          }
          else if (e.data.selectedValue === "Unread") {
            tempJson = {
              "first": pagingCount,
              "skip": 0,
              "readStatus": false,
              "status": true,
              "isSent": false
            };
          }
          this.loadNotifications(tempJson);
        } else {
          // this.setState({ readStatusVal: false })
          readStatusVal = false
          this.loadNotifications()
        }

      }
    });
    this.startNotificationObservable();
    this.checkUserStatus();
  }

  componentWillUnmount() {
    this._unsubscribe();
    modalObserver.unsubscribe();
    this.filterListner()
    searchNotificationText = ""
    if (observableObject) {
      observableObject.unsubscribe();
    }
    this.logScreenViewEvent(true);
    varProvider.badge.route.params.callbackNotification(varProvider.badgeCount);
  }

  buttonCallback() {
    if (connection.isConnectedFun()) {
      isFirstTime = true;
      this.setState({ notificationLoading: true });
      this.loadNotifications();
      this.callbackFun(false);
    }
  }

  isFocused() {
    varProvider.searchTabActiveIndex = 0; //set active top tab index for jump to announcement tab
    varProvider.notiSearchText = "";
    if (screenNames.Notifications != varProvider.currentScreen)
      this.logScreenViewEvent(false);
    varProvider.currentScreen = screenNames.Notifications;
  }

  logScreenViewEvent(isNavigatingBack) {
    let screenViewJson = {
      "name": isNavigatingBack ? refScreen : screenNames.Notifications,
      "previous": isNavigatingBack ? screenNames.Notifications : varProvider.currentScreen
    };
    analyticsProvider.logAnalyticsJson("ScreenView", screenViewJson);
  }

  startNotificationObservable() {
    observableObject = varProvider.notificationObserver.subscribe((resJson) => {
      if (resJson["type"] == "shared") {
        // commented due to multiple items being load and leadto black screen and also user should land on the notification item which user pressed when coming back to this screen.
        // this.loadNotifications();
      }
    });
  }

  checkUserStatus = () => {
    if (varProvider.currentUserStatus === "APPROVED") {
      title = translate("NOTIFICATIONS_EMPTY1");
      imagePath = imageJson.img_mobile_no_shared;
    } else if (varProvider.currentUserStatus === "EXPIRED") {
      title = translate("USER_ACCOUNT_EXPIRED_ERROR_TITLE", { instituteName: varProvider.currentInstituteName }) + " " + translate("USER_ACCOUNT_EXPIRED_ANNOUNCEMENT_ERROR_DESCRIPTION");
      imagePath = imageJson.mem_expired;
    } else if (varProvider.currentUserStatus === "ARCHIVED") {
      title = translate("USER_ACCOUNT_ARCHIVED_E_RESOURCE_ERROR_DESCRIPTION");
      imagePath = imageJson.mem_deleted;
    } else if (varProvider.currentUserStatus === "PENDING") {
      title = translate("USER_ACCOUNT_PENDING_ERROR_TITLE", { instituteName: varProvider.currentInstituteName }) + " " + translate("USER_ACCOUNT_PENDING_ANNOUNCEMENT_ERROR_DESCRIPTION");
      imagePath = imageJson.mem_pending;
    } else if (varProvider.currentUserStatus === "BLOCKED") {
      title = translate("USER_ACCOUNT_BLOCKED_ERROR_TITLE", { instituteName: varProvider.currentInstituteName }) + " " + translate("USER_ACCOUNT_BLOCKED_ANNOUNCEMENT_ERROR_DESCRIPTION");
      imagePath = imageJson.mem_blocked;
    } else if (varProvider.currentUserStatus === "REJECTED") {
      title = translate("USER_ACCOUNT_REJECTED_ERROR_TITLE", { instituteName: varProvider.currentInstituteName }) + " " + translate("USER_ACCOUNT_REJECTED_ANNOUNCEMENT_ERROR_DESCRIPTION");
      imagePath = imageJson.mem_rejected;
    }
  }

  // to fetch list of shared notifications
  loadNotifications(tempFiltersJson) {
    let tempJson;
    if (tempFiltersJson) {
      tempJson = tempFiltersJson
    } else {
      tempJson = {
        "limit": pagingCount,
        "offset": 0
      };
    }
    noMoreData = false;
    let isFirstLoad = true
    notProvider.getNotificationList(tempJson, isFirstLoad).subscribe((resJson) => {
      if (!resJson["error"]) {
        var data = resJson["data"];
        notificationList = [];
        for (var i = 0; i < data.length; i++) {
          var currentTimestamp = new Date();
          var notificationTimestamp = new Date(data[i].createdAt);
          var timeAgo = humanize.short(currentTimestamp, notificationTimestamp);
          notificationList.push({
            "id": data[i].id,
            "title": data[i].title,
            "url": data[i].url,
            "type": data[i].type,
            "description": data[i].description,
            "message": data[i].message,
            "timeAgo": timeAgo.time + translate(staticConfig[timeAgo.timeUnit]),
            "hostname": notProvider.getHostname(data[i].url),
            "sharedFrom": data[i].sharedFrom,
            "sharedTo": data[i].sharedTo,
            "isReadItLater": data[i].isReadItLater == 1 ? true : false,
            "readStatus": data[i].readStatus == 1 ? true : false,
            "createdAt": data[i].createdAt,
            "updatedAt": data[i].updatedAt
          });
        }
        filterNotificationList = notificationList;
        if (notificationList.length == 0) {
          if (isFirstTime) {
            //do nothing
            this.setState({ refresh: !this.state.refresh, notificationLoading: false });
          } else {
            this.setState({ refresh: !this.state.refresh, notificationLoading: false });
          }
          isFirstTime = false;
        } else {
          this.setState({ refresh: !this.state.refresh, notificationLoading: false });
        }
      } else {
        this.setState({ refresh: !this.state.refresh, notificationLoading: false });
      }
    });
  }

  openSearch() {
    const { navigate } = this.props.navigation;
    navigate('SearchNotification', { "rootNav": this.props.navigation, "refScreen": screenNames.Notifications });
  }

  // to handle pagination
  handleLoadMore = () => {
    paginationFlagForSearchEvent = false;
    if (searchNotificationText) {
      if (filterNotificationList.length > pagingCount - 1) {
        if (!noMoreData) {
          if (!isInfiniteOn) {
            this.setState({ footerLoading: true });
            isInfiniteOn = true;
            this.callbackFun(true);
          }
        }
      } else {
        noMoreData = true;
      }
    } else {
      // noMoreData = false;
      if (filterNotificationList.length > pagingCount - 1) {
        var tempOffset = filterNotificationList.length;
        var tempList = {
          "limit": pagingCount,
          "offset": tempOffset
        };
        if (!noMoreData) {
          if (!isInfiniteOn) {
            this.setState({ footerLoading: true });

            isInfiniteOn = true;

            this.getNotificationSql(tempList).then(() => {
              var tempJson = {};
              if (readStatusVal) {
                if (readSatusTitle === "Read") {
                  tempJson = {
                    "first": pagingCount,
                    "skip": tempOffset,
                    "readStatus": true,
                    "status": true,
                    "isSent": false
                  };

                }
                else if (readSatusTitle === "Unread") {
                  tempJson = {
                    "first": pagingCount,
                    "skip": tempOffset,
                    "readStatus": false,
                    "status": true,
                    "isSent": false
                  };
                }
              } else {
                tempJson = {
                  "first": pagingCount,
                  "skip": tempOffset
                };
              }

              this.getNotificationList(tempJson).then(() => {
              });
            })
          }
        }
      } else
        noMoreData = true;

    }
  };

  // prepare array to populate the list on UI
  insertIntoNotiList = (data) => {
    if (data.length < pagingCount) {
      noMoreData = true;

    }

    for (var i = 0; i < data.length; i++) {
      var currentTimestamp = new Date();
      var notificationTimestamp = new Date(data[i].createdAt);
      var timeAgo = humanize.short(currentTimestamp, notificationTimestamp);
      notificationList.push({
        "id": data[i].id,
        "title": data[i].title,
        "url": data[i].url,
        "type": data[i].type,
        "description": data[i].description,
        "message": data[i].message,
        "timeAgo": timeAgo.time + translate(staticConfig[timeAgo.timeUnit]),
        "hostname": notProvider.getHostname(data[i].url),
        "sharedFrom": data[i].sharedFrom,
        "sharedTo": data[i].sharedTo,
        "isReadItLater": data[i].isReadItLater == 1 ? true : false,
        "readStatus": data[i].readStatus == 1 ? true : false,
        "createdAt": data[i].createdAt,
        "updatedAt": data[i].updatedAt
      });

    }
    filterNotificationList = notificationList;
    isInfiniteOn = false;
    this.setState({ refresh: !this.state.refresh, footerLoading: false });

  }

  getNotificationSql(tempList) {
    return new Promise((resolve) => {
      notProvider.getNotificationSql(tempList).then((data) => {
        if (data.length > 0)
          this.insertIntoNotiList(data);
        resolve();
      }).catch(() => {
        resolve();
      });
    });
  }

  getNotificationList(tempJson) {
    return new Promise((resolve) => {
      notProvider.getNotificationListGraph(tempJson).then((data) => {
        if (data.length > 0)
          this.insertIntoNotiList(data);
        resolve();
      }).catch(() => {
        resolve();
      });
    });
  }

  searchFilterFunction = debounce((text) => {
    if (text.length > 0) {
      if (searchResultJson["text"] == text && searchResultJson["isResult"] && filterNotificationList.length != 0) {
        //same text and result is already fetched
      } else {
        noMoreData = false;
        searchNotificationText = text;
        this.callbackFun(false);
      }
      analyticsProvider.logSearchEvent(text, "NotificationList");
    } else {
      noMoreData = false
      searchNotificationText = "";
      if (!readStatusVal) {
        filterNotificationList = notificationList;
        graphError = ""
        this.setState({
          errorLoading: false,
          noData: false,
          refresh: !this.state.refresh,
          footerLoading: false
        });
        searchResultJson["text"] = "";
        searchResultJson["isResult"] = false;
        paginationFlagForSearchEvent = true;
        if (notificationList.length == 0) {
          this.loadNotifications();
        }
      } else {
        var tempJson;
        if (readSatusTitle === "Read") {
          tempJson = {
            "first": pagingCount,
            "skip": 0,
            "readStatus": true,
            "status": true,
            "isSent": false
          };
        }
        else if (readSatusTitle === "Unread") {
          tempJson = {
            "first": pagingCount,
            "skip": 0,
            "readStatus": false,
            "status": true,
            "isSent": false
          };
        }
        this.loadNotifications(tempJson);
      }
    }
  }, 500);

  callbackFun(isLoadMore) {
    if (searchNotificationText) {
      var skip;
      if (isLoadMore) {
        skip = filterNotificationList.length;
        graphError = ""
        this.setState({ notificationLoading: false, noData: false, errorLoading: false, refresh: !this.state.refresh, footerLoading: true });
      } else {
        skip = 0;
        filterNotificationList = [];
        graphError = ""
        this.setState({ notificationLoading: true, noData: false, errorLoading: false, refresh: !this.state.refresh, footerLoading: false });
      }
      var tempJson;
      if (readStatusVal) {
        if (readSatusTitle === "Read") {
          tempJson = {
            "searchText": searchNotificationText,
            "first": pagingCount,
            "skip": skip,
            "readStatus": true,
            "status": true,
            "isSent": false
          };
        }
        else if (readSatusTitle === "Unread") {
          tempJson = {
            "searchText": searchNotificationText,
            "first": pagingCount,
            "skip": skip,
            "readStatus": false,
            "status": true,
            "isSent": false
          };
        };
      } else {
        tempJson = {
          "searchText": searchNotificationText,
          "first": pagingCount,
          "skip": skip
        };
      }

      this.searchNotification(tempJson, isLoadMore);
    }
  }

  // api call to search notification list according to search text
  searchNotification(tempJson, isLoadMore) {
    if (connection.isConnectedFun()) {
      serProvider.getSearchNotification(tempJson).then((data) => {
        if (data.length < pagingCount) {
          noMoreData = true;

        } else {
          noMoreData = false;
        }
        if (data.length != 0) {
          searchResultJson["text"] = tempJson.searchText;
          searchResultJson["isResult"] = true;
          var notiList = data;
          if (tempJson.skip == 0) {
            filterNotificationList = [];
          }

          for (var i = 0; i < notiList.length; i++) {
            var currentTimestamp = new Date();
            var notificationTimestamp = new Date(notiList[i].createdAt);
            var timeAgo = humanize.short(currentTimestamp, notificationTimestamp);
            filterNotificationList.push({
              "id": notiList[i].id,
              "title": notiList[i]["notification"]["title"],
              "url": notiList[i]["notification"]["url"],
              "type": "SHARED",
              "description": notiList[i]["notification"]["description"],
              "message": notiList[i]["notification"]["message"],
              "timeAgo": timeAgo.time + translate(staticConfig[timeAgo.timeUnit]),
              "hostname": notProvider.getHostname(notiList[i]["notification"]["url"]),
              "sharedFrom": notiList[i]["notification"]["sharedFrom"]["email"],
              "sharedTo": notiList[i]["notification"]["sharedTo"].toString(),
              "isReadItLater": notiList[i].isReadItLater,
              "readStatus": notiList[i].readStatus,
              "createdAt": notiList[i].createdAt,
              "updatedAt": notiList[i].updatedAt
            });
          }
          // console.log("filter shared List:---->", notificationList?.length, filterNotificationList?.length)

          graphError = ""
          this.setState({ noData: false, errorLoading: false, refresh: !this.state.refresh, notificationLoading: false, footerLoading: false });

          isInfiniteOn = false;
          (paginationFlagForSearchEvent && searchNotificationText?.length > 0) && analyticsProvider.logPostHogSearchEvent(searchNotificationText, screenNames.Shared, "Local", clickTime, "", true);
        } else {
          if (!isLoadMore)
            filterNotificationList = [];
          graphError = ""
          this.setState({ noData: true, errorLoading: false, refresh: !this.state.refresh, notificationLoading: false, footerLoading: false });

          isInfiniteOn = false;
          (paginationFlagForSearchEvent && searchNotificationText?.length > 0) && analyticsProvider.logPostHogSearchEvent(searchNotificationText, screenNames.Shared, "Local", clickTime, "", false);
        }
      }).catch((error) => {
        if (!isLoadMore)
          filterNotificationList = [];
        connection.getGraphError(error).then((data) => {
          graphError = data
          this.setState({ noData: false, errorLoading: true, refresh: !this.state.refresh, notificationLoading: false, footerLoading: false });

        })
        isInfiniteOn = false;
        (paginationFlagForSearchEvent && searchNotificationText?.length > 0) && analyticsProvider.logPostHogSearchEvent(searchNotificationText, screenNames.Shared, "Local", clickTime, "", false);
      });
    }
    else {
      this.setState({ refresh: !this.state.refresh, notificationLoading: false, footerLoading: false });

    }
  }

  renderFooter = () => {
    if (!this.state.footerLoading) return <View style={styles.footerLoading} />;

    return (
      <View style={styles.loaderIndicator}>
        <LoadingView />
      </View>
    );
  };

  renderEmpty = () => {
    if (!connection.isConnectedFun()) {
      return (
        <EmptyScreen
          imagePath={imageJson.no_internet}
          Title={translate("INTERNET_EMPTY_DATA1")}
          isButton={true}
          buttonText={translate("SU_EMPTY")}
          buttonCallback={this.buttonCallback}
          shouldCenter={true}
        />)
    } else {
      if (this.state.errorLoading) {
        return (
          <EmptyScreen
            imagePath={graphError && graphError.success == undefined ? imageJson.httpError_img : imageJson.something_wrong_here}
            Title={graphError ? graphError.shortDesc : translate("TECHNICAL_EMPTY")}
            Text={graphError ? graphError.desc : translate("TECHNICAL_EMPTY_DATA1")}
            isButton={true}
            buttonText={translate("SU_EMPTY")}
            buttonCallback={this.buttonCallback}
            shouldCenter={true}
          />
        )
      } else if (this.state.noData) {
        return (
          <EmptyScreen
            imagePath={imageJson.no_search_result}
            Title={translate("SEARCH_EMPTY")}
            Text={translate("SEARCH_EMPTY_DATA1")}
            shouldCenter={true}
          />)
      } else {
        return (
          <EmptyScreen
            imagePath={imagePath}
            Title={title}
            shouldCenter={true}
          />
        )
      }
    }
  }

  openMoreEmailModal = (list) => { moreEmailList = list; this.setState({ openMoreEmailModal: true }) }
  closeMoreEmailModal = () => { this.setState({ openMoreEmailModal: false }) }
  saveArticle(item) {
    if (connection.isConnectedFun()) {
      this.setState({ isSaved: false })
      currentUrl = item.url;
      varProvider.saveArticleJson[item.url] = {
        "isArticleSaved": false,
        "isTagSaved": false,
        "isCollectionSaved": false
      };
      this.openMenu();
      varProvider.refScreenForPostHogEvent = screenNames.Notifications;
      if (Platform.OS == "ios") {
        //WK Webview does not work without add subviewing.
        MLWKWebView.scrap(item.url, true, (data) => {
          this.addArticleGraph(JSON.parse(data), item);
        });
      }
      else {
        Scraper.show(item.url, (data) => {
          var tempJson = JSON.parse(data);
          this.addArticleGraph(tempJson, item);
        });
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

  sendSaveData(isSaved, props) {
    if (varProvider.saveArticleObserver) {
      let tempJson = { "isSaved": isSaved, "props": props, savedData: varProvider.savedInCollectionDetails }
      varProvider.saveArticleObserver.next(tempJson);
    }
  }

  // api call to save an article
  addArticleGraph(webJson, item) {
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
          varProvider.savedInCollectionDetails = {
            "savedInCollectionName": data.collection[0].title,
            "savedInCollectionId": data.collection[0].id
          }
          if (varProvider.saveArticleJson[webJson.actualUrl]) {
            varProvider.saveArticleJson[webJson.actualUrl]["isArticleSaved"] = true;
            varProvider.saveArticleJson[webJson.actualUrl]["articleId"] = data.id;
            varProvider.saveArticleJson[webJson.actualUrl]["currentColId"] = "";
            varProvider.saveArticleJson[webJson.actualUrl]["articleTitle"] = webJson.title;

          }
          let props = {
            IsBottomOffset: true,
            type1: toastProvider.TOAST_SUCCESS,
            title1: translate("ARTICLE_ADDED")
          }
          this.setState({ isSaved: true })
          this.sendSaveData(true, props);
          homeProvider.sendSignalToHomeOrCollection(true);
          var tempJson = {
            "id": item.id,
            "isReadItLater": true
          };
          notProvider.updateReadItLater(tempJson).subscribe(() => {
            item.isReadItLater = true;
            this.setState({ refresh: !this.state.refresh });
          });

          //update read status of notification if it gets saved from bookmark button
          if (!item.readStatus) {
            this.updateReadStatusOfNotification(item);
          }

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
        let props = {
          IsBottomOffset: true,
          type1: toastProvider.TOAST_INFO,
          title1: translate("ARTICLE_ALREADY_ADDED")
        }
        this.setState({ isSaved: true })
        this.sendSaveData(true, props);
        homeProvider.sendSignalToHomeOrCollection(true);
        var tempJson = {
          "id": item.id,
          "isReadItLater": true
        };
        notProvider.updateReadItLater(tempJson).subscribe(() => {
          item.isReadItLater = true;
          this.setState({ refresh: !this.state.refresh });
        });

        //update read status of notification if it gets saved from bookmark button
        if (!item.readStatus) {
          this.updateReadStatusOfNotification(item);
        }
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
      "source": "Notification"
    }
    analyticsProvider.logAnalyticsJson("ArticleSave", articleSaveJson);
  }

  openNotification(item, index) {
    const { navigate } = this.props.navigation;
    if (connection.isConnectedFun()) {
      navigate('BrowserView', { "url": item.url, "refScreen": screenNames.Notifications });
      analyticsProvider.logOpenArticlePostHogEvent(item, index, screenNames.Shared);
      if (!item.readStatus) {
        this.updateReadStatusOfNotification(item);
      }
    } else {
      let props = {
        type1: toastProvider.TOAST_ERROR,
        title1: translate("PLEASE_CONNECT")
      }
      toastProvider.show(props);
    }
  }

  // to update read status of notification
  updateReadStatusOfNotification(item) {
    var tempJson = {
      "id": item.id,
      "readStatus": true
    };
    notProvider.updateReadStatusGraph(tempJson, false).then(() => {
      if (varProvider.badgeCount.shared) {
        var newCount = varProvider.badgeCount.shared - 1;
        varProvider.badgeCount["shared"] = newCount;
        notProvider.setBadgeCount(varProvider.badgeCount);
      }
      item.readStatus = true;
      this.setState({ refresh: !this.state.refresh });
      if (varProvider.notificationObserver) {
        let resJson = {
          "type": "shared"
        };
        varProvider.notificationObserver.next(resJson);
      }
    });
  }

  openMenu() {
    const { navigate } = this.props.navigation;
    navigate('AddTagMoveToSaveArticle', {
      "displayType": "saveToCol",
      "isSaved": this.state.isSaved,
      "isSaving": this.state.isSaving,
      "collectionText": this.state.collectionText,
      "saveText": this.state.saveText,
      "url": currentUrl,
      'article': { tagList: [] },
      "showDefaultCol": true,
      "orientation": orientation ? orientation : Orientation.getInitialOrientation(),
      "callbackCollection": this.callbackCollection.bind(this),
      "openMoveToSavedCollection": this.openMoveToSavedCollection.bind(this),
      "refScreen": screenNames.Notifications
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
    varProvider.selectedCollectionName = varProvider.savedInCollectionDetails["savedInCollectionName"];
    varProvider.selectedCollectionId = varProvider.savedInCollectionDetails["savedInCollectionId"];
    varProvider.isCollectionTabChanged = true;
    varProvider.fromBroswerView = true;
    this.props.navigation.dispatch(StackActions.popToTop());
    this.props.navigation.navigate('Collections')
    varProvider.activeTabIndex = 2
  }


  // Implemented NotificationListView component for Pure flatlist
  _notificationCard = ({ item, index }) => (
    <NotificationListComponent
      key={item.key}
      title={item.title}
      shared={true}
      timeAgo={item.timeAgo}
      sharedFrom={item.sharedFrom}
      sharedTo={item.sharedTo}
      isReadItLater={item.isReadItLater}
      readStatus={item.readStatus}
      hostname={item.hostname}
      email={this.state.email}
      isConnected={this.state.isConnected}
      data={item}
      openNotification={this.openNotification.bind(this, item, index)}
      saveArticle={this.saveArticle}
      openMoreEmailModal={this.openMoreEmailModal}
    />
  )

  render() {
    return (
      <View style={styles.mainContainer}>
        <View style={styles.textContainer}>
          <TextBox
            searchIcon={true}
            returnKeyType="done"
            placeholder={translate("FILTER_SHARED")}
            onChangeText={(text) => { this.searchFilterFunction(text), clickTime = moment().format('hh:mm:ss a') }}
          />
        </View>
        {this.state.notificationLoading ?
          <View style={styles.loadingView}>
            <LoadingView />
          </View>
          :
          <FlatList
            bounces={filterNotificationList?.length == 0 ? false : true}
            data={filterNotificationList}
            extraData={this.state.refresh}
            ListFooterComponent={this.renderFooter}
            ListEmptyComponent={this.renderEmpty}
            contentContainerStyle={[filterNotificationList?.length == 0 && { justifyContent: 'center', height: "100%" }]}
            onEndReached={this.handleLoadMore}
            onEndReachedThreshold={0.5}
            ItemSeparatorComponent={() => <View style={styles.separator} />}
            renderItem={this._notificationCard}
            keyExtractor={(item) => item.id}
          />
        }
        <NotificationMoreEmail
          moreEmails={moreEmailList}
          isVisible={this.state.openMoreEmailModal}
          hideCallback={this.closeMoreEmailModal}
        />
        {varProvider.isAiChatbotEnabled && <AIChatBotComponent />}
      </View>
    );
  }

}