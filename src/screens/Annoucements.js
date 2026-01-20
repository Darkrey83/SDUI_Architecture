import React from 'react';
import { FlatList, View } from 'react-native';
import styles from '../styles/Notifications';
import EmptyScreen from '../components/EmptyScreen';
import { translate } from '../locales/i18n';
import * as notProvider from '../utils/NotProvider';
import * as varProvider from '../utils/VarProvider';
import * as serProvider from '../utils/SerProvider';
import * as analyticsProvider from '../utils/AnalyticsProvider';
import screenNames from '../config/screenNames';
import config from '../config/config';
import humanize from 'tiny-human-time';
import * as connection from '../utils/Connection';
import imageJson from '../config/imageJson';
import staticConfig from '../config/staticConfig';
import TextBox from '../components/TextBox';
import HideKeyboard from '../utils/HideKeyboard';
import NotificationListComponent from '../components/NotificationListComponent';
import LoadingView from '../utils/Loader';
import debounce from 'lodash/debounce';
import moment from 'moment';
import env from 'react-native-config';
import AIChatBotComponent from '../components/AIChatBotComponent';

var self, notificationList, filterNotificationList = [], noMoreData, isInfiniteOn, observableObject, searchNotificationText, searchResultJson, graphError;
var pagingCount = config.notificationPagingCount, clickTime, paginationFlagForSearchEvent = true;
var readStatusVal = false, readSatusTitle = "", isFirstTime = true, title = "", imagePath = "";
export default class Annoucements extends React.Component {

  constructor(props) {
    super(props);

    this.state = {
      notificationList: notificationList,
      notificationLoading: true,
      isConnected: connection.isConnectedFun(),
      readStatusVal: false,
      readSatusTitle: ""
    };

    notificationList = [];
    isInfiniteOn = false;
    self = this;
    searchResultJson = {
      "text": "",
      "isResult": false
    };
    graphError = "";
    this.openNotificationData = this.openNotificationData.bind(this)
    this.openCTA = this.openCTA.bind(this)
    this.buttonCallback = this.buttonCallback.bind(this);
  }

  componentDidMount() {
    connection.orientationLockForMobile();
    if (connection.isConnectedFun()) {
      this.setState({ notificationLoading: true });
      this.loadAnnouncements();
    }
    notificationList = [];
    this.setState({
      isConnected: connection.isConnectedFun(),
      notificationLoading: false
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
        var tempJson;
        this.setState({ notificationLoading: true })
        if (e.data.selectedValue === "Read" || e.data.selectedValue === "Unread") {
          if (varProvider.currentScreen === screenNames.Announcements) {
            analyticsProvider.logFilterPosthogEvent("DataType", screenNames.Announcements, e.data.selectedValue)
          }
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
          this.loadAnnouncements(tempJson);
        } else {
          isFirstTime = true
          this.loadAnnouncements()
        }

      }

    });
    this.startNotificationObservable();
    this.checkUserStatus();
  }

  componentWillUnmount() {
    this._unsubscribe();
    searchNotificationText = ""
    if (observableObject) {
      observableObject.unsubscribe();
    }
  }

  isFocused() {
    varProvider.searchTabActiveIndex = 1; //set active top tab index for jump to announcement tab
    if (notificationList.length == 0 && connection.isConnectedFun()) {
      if (!readStatusVal) {
        this.setState({ notificationLoading: true });
        this.loadAnnouncements();
      }

    }
    else {
      this.setState({
        isConnected: connection.isConnectedFun(),
        notificationLoading: false
      });
    }
    if (screenNames.Announcements != varProvider.currentScreen)
      this.logScreenViewEvent(false);
    varProvider.currentScreen = screenNames.Announcements;
  }

  logScreenViewEvent(isNavigatingBack) {
    let screenViewJson = {
      "name": isNavigatingBack ? varProvider.currentScreen : screenNames.Announcements,
      "previous": isNavigatingBack ? screenNames.Announcements : varProvider.currentScreen
    };
    analyticsProvider.logAnalyticsJson("ScreenView", screenViewJson);
  }

  startNotificationObservable() {
    observableObject = varProvider.notificationObserver.subscribe((resJson) => {
      if (resJson["type"] == "announcement") {
        this.loadAnnouncements();
      }
    });
  }

  checkUserStatus = () => {
    if (varProvider.currentUserStatus === "APPROVED") {
      title = translate("NOTIFICATIONS_EMPTY2");
      imagePath = imageJson.announcements_empty;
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

  loadAnnouncements(tempFiltersJson) {
    if (varProvider.currentUserStatus == "APPROVED") {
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
      notProvider.getAnnouncementList(tempJson, isFirstLoad).subscribe((resJson) => {
        if (!resJson["error"]) {
          var data = resJson["data"];
          notificationList = [];
          for (var i = 0; i < data.length; i++) {
            var currentTimestamp = new Date();
            var notificationTimestamp = new Date(data[i].createdAt);
            var timeAgo = humanize(currentTimestamp, notificationTimestamp);
            var notificationExpiryTimestamp = new Date(data[i].expiry);
            var expireDays = humanize(currentTimestamp, notificationExpiryTimestamp);
            // To calculate the no. of days between two dates
            var daysToExpire = Math.floor((notificationExpiryTimestamp - currentTimestamp) / (1000 * 3600 * 24));
            notificationList.push({
              "id": data[i].id,
              "annId": data[i].annId,
              "title": data[i].title,
              "url": data[i].url,
              "type": data[i].type,
              "description": data[i].description,
              "message": data[i].announcementData,
              "isTest": data[i].isTest,
              "expiry": expireDays.time + translate(staticConfig[expireDays.timeUnit]),
              "expiryDays": daysToExpire,
              "senderIcon": data[i].senderIcon,
              "timeAgo": timeAgo.time + translate(staticConfig[timeAgo.timeUnit]),
              "sender": data[i].sender,
              "sharedFrom": data[i].sharedFrom,
              "isReadItLater": data[i].isReadItLater == 1 ? true : false,
              "readStatus": data[i].readStatus == 1 ? true : false,
              "createdAt": data[i].createdAt,
              "updatedAt": data[i].updatedAt,
              "callToAction": data[i].callToAction,
              "displayType": data[i].displayType
            });
          }
          filterNotificationList = notificationList;
          if (isFirstTime && notificationList.length == 0) {
            setTimeout(() => {
              this.setState({ refresh: !this.state.refresh, notificationLoading: false });
            }, 2000)
          } else {
            this.setState({ refresh: !this.state.refresh, notificationLoading: false });
            isFirstTime = false
          }
        } else {
          this.setState({ refresh: !this.state.refresh, notificationLoading: false });
        }
      });
    } else {
      notificationList = [];
      this.setState({ refresh: !this.state.refresh, notificationLoading: false });
    }
  }

  openSearch() {
    const { navigate } = this.props.navigation;
    navigate('SearchNotification', { "refScreen": screenNames.Announcements });
  }

  // to handle scroll pagination to load more items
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
      } else
        noMoreData = true;
    } else {
      if (notificationList.length > pagingCount - 1) {
        var tempOffset = notificationList.length;
        var tempList = {
          "limit": pagingCount,
          "offset": tempOffset
        };

        if (!noMoreData) {
          if (!isInfiniteOn) {
            this.setState({ footerLoading: true });
            isInfiniteOn = true;
            this.getAnnouncementSql(tempList).then(() => {
              var tempJson = {};
              if (readStatusVal) {
                if (readSatusTitle === "Read") {
                  tempJson = {
                    "first": pagingCount,
                    "skip": tempOffset,
                    "readStatus": true,
                    "status": true,
                  };

                }
                else if (readSatusTitle === "Unread") {
                  tempJson = {
                    "first": pagingCount,
                    "skip": tempOffset,
                    "readStatus": false,
                    "status": true,
                  };
                }
              } else {
                tempJson = {
                  "first": pagingCount,
                  "skip": tempOffset
                };
              }
              this.getAnnouncementList(tempJson).then(() => {
              });
              this.callbackFun(true);
            })
          }
        } else
          noMoreData = true;
      };
    }
  }

  getAnnouncementSql(tempList) {
    return new Promise((resolve) => {
      notProvider.getAnnouncementSql(tempList).then((data) => {
        if (data.length > 0)
          this.insertIntoAnnList(data);
        resolve();
      }).catch(() => {
        resolve();
      });
    });
  }

  getAnnouncementList(tempJson) {
    return new Promise((resolve) => {
      notProvider.getAnnouncementListGraph(tempJson).then((data) => {
        if (data.length > 0)
          this.insertIntoAnnList(data);
        resolve();
      }).catch(() => {
        resolve();
      });
    });
  }

  insertIntoAnnList = (data) => {
    if (data.length < pagingCount) {
      noMoreData = true;
    }
    for (var i = 0; i < data.length; i++) {
      var currentTimestamp = new Date();
      var notificationTimestamp = new Date(data[i].createdAt);
      var timeAgo = humanize(currentTimestamp, notificationTimestamp);
      var notificationExpiryTimestamp = new Date(data[i].expiry);
      var expireDays = humanize(currentTimestamp, notificationExpiryTimestamp);
      // To calculate the no. of days between two dates
      var daysToExpire = Math.floor((notificationExpiryTimestamp - currentTimestamp) / (1000 * 3600 * 24));
      notificationList.push({
        "id": data[i].id,
        "annId": data[i].annId,
        "title": data[i].title,
        "url": data[i].url,
        "type": data[i].type,
        "description": data[i].description,
        "message": data[i].announcementData,
        "isTest": data[i].isTest,
        "expiry": expireDays.time + translate(staticConfig[expireDays.timeUnit]),
        "expiryDays": daysToExpire,
        "sender": data[i].sender,
        "senderIcon": data[i].senderIcon,
        "timeAgo": timeAgo.time + translate(staticConfig[timeAgo.timeUnit]),
        "sharedFrom": data[i].sharedFrom,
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

  renderFooter = () => {
    if (!this.state.footerLoading) return <View style={styles.footerLoading} />;

    return (
      <View style={styles.loaderIndicator}>
        <LoadingView />
      </View>
    );
  };

  buttonCallback() {
    if (connection.isConnectedFun()) {
      this.setState({ notificationLoading: true });
      this.loadAnnouncements();
      this.callbackFun(false);
    }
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
      analyticsProvider.logSearchEvent(text, "AnnouncementList");
    } else {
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
          this.loadAnnouncements();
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
        this.loadAnnouncements(tempJson);

      }

    }
  }
    , 500);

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
          };
        }
        else if (readSatusTitle === "Unread") {
          tempJson = {
            "searchText": searchNotificationText,
            "first": pagingCount,
            "skip": skip,
            "readStatus": false,
            "status": true,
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

  // api call to search announcement list according to search text
  searchNotification(tempJson, isLoadMore) {
    if (connection.isConnectedFun()) {
      serProvider.getSearchAnnouncement(tempJson).then((data) => {
        if (data.length < pagingCount) {
          noMoreData = true;
        } else {
          noMoreData = false;
        }
        if (data.length != 0) {
          searchResultJson["text"] = tempJson.searchText;
          searchResultJson["isResult"] = true;
          var anList = data;
          if (tempJson.skip == 0) {
            filterNotificationList = [];
          }

          for (var j = 0; j < anList.length; j++) {
            var currentTimestamp = new Date();
            var notificationTimestamp = new Date(anList[j].announcementDate);
            var timeAgo = humanize(currentTimestamp, notificationTimestamp);
            var notificationExpiryTimestamp = new Date(anList[j]["announcement"]["expiry"]);
            var expireDays = humanize(currentTimestamp, notificationExpiryTimestamp);
            // To calculate the no. of days between two dates
            var daysToExpire = Math.floor((notificationExpiryTimestamp - currentTimestamp) / (1000 * 3600 * 24));
            filterNotificationList.push({
              "id": anList[j].id,
              "annId": anList[j]["announcement"]["id"],
              "title": anList[j]["announcement"]["title"],
              "url": "",
              "type": "ANNOUNCEMENT",
              "description": anList[j]["announcement"]["description"],
              "message": anList[j]["announcement"]["message"],
              "isTest": anList[j]["announcement"]["isTest"],
              "expiry": expireDays.time + translate(staticConfig[expireDays.timeUnit]),
              "expiryDays": daysToExpire,
              "sender": anList[j]["announcement"]["sender"],
              "senderIcon": anList[j]["announcement"]["senderIcon"],
              "timeAgo": timeAgo.time + translate(staticConfig[timeAgo.timeUnit]),
              "hostname": "",
              "sharedFrom": anList[j]["announcement"]["sharedFrom"]?.["instituteName"],
              "callToAction": anList[j]["announcement"]["callToAction"],
              "sharedTo": "",
              "isReadItLater": false,
              "readStatus": anList[j].readStatus,
              "createdAt": anList[j].announcementDate,
              "updatedAt": anList[j].updatedAt,
              "displayType": anList[j]["announcement"]["displayType"]
            });
          }
          // console.log("filter Announcement List:---->", filterNotificationList?.length)
          graphError = ""
          this.setState({ noData: false, errorLoading: false, refresh: !this.state.refresh, notificationLoading: false, footerLoading: false });
          isInfiniteOn = false;
          (paginationFlagForSearchEvent && searchNotificationText?.length > 0) && analyticsProvider.logPostHogSearchEvent(searchNotificationText, screenNames.Announcements, "Local", clickTime, "", true);
        } else {
          if (!isLoadMore)
            filterNotificationList = [];
          graphError = ""
          this.setState({ noData: true, errorLoading: false, refresh: !this.state.refresh, notificationLoading: false, footerLoading: false });
          isInfiniteOn = false;
          (paginationFlagForSearchEvent && searchNotificationText?.length > 0) && analyticsProvider.logPostHogSearchEvent(searchNotificationText, screenNames.Announcements, "Local", clickTime, "", false);
        }
      }).catch((error) => {
        if (!isLoadMore)
          filterNotificationList = [];
        connection.getGraphError(error).then((data) => {
          graphError = data
          this.setState({ noData: false, errorLoading: true, refresh: !this.state.refresh, notificationLoading: false, footerLoading: false });
        })
        isInfiniteOn = false;
        (paginationFlagForSearchEvent && searchNotificationText?.length > 0) && analyticsProvider.logPostHogSearchEvent(searchNotificationText, screenNames.Announcements, "Local", clickTime, "", false);
      });
    }
    else {
      this.setState({ refresh: !this.state.refresh, notificationLoading: false, footerLoading: false });
    }
  }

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

  openNotificationData(item) {
    const { navigate } = this.props.navigation;
    navigate('NotificationData', { notificationItem: item, "callbackRead": this.callbackRead.bind(this, item), });
    let postHogJson = { id: item.annId };
    analyticsProvider.logOpenAnnPostHogEvent("Announcement Data", postHogJson, "List")
  }

  openCTA(item) {
    if (item.callToAction.includes(env.DEEPLINK_URL)) {
      varProvider.deepLinkUrl = item.callToAction;
      if (varProvider.modalClosedObserver) {
        let resJson = {
          "home": true,
          "other": false,
          "screen": screenNames.Announcements,
        }
        varProvider.modalClosedObserver.next(resJson);
      }
    } else {
      let postHogJson = { id: item.annId, url: item.callToAction };
      analyticsProvider.logOpenAnnPostHogEvent("Direct Url", postHogJson, "List")
      const { navigate } = this.props.navigation;
      navigate("BrowserView", { url: item.callToAction, "refScreen": screenNames.AnnouncementsData })
    }
  }

  callbackRead = (item) => {
    item.readStatus = true;
    this.setState({ refresh: !this.state.refresh })
  }

  // Implemented NotificationListView component for Pure flatlist
  _notificationCard = ({ item }) => (
    <NotificationListComponent
      key={item.key}
      title={item.title}
      timeAgo={item.timeAgo}
      readStatus={item.readStatus}
      isAnnoucement={true}
      sharedFrom={item.sharedFrom}
      data={item}
      openNotificationData={this.openNotificationData}
      openCTA={this.openCTA}
    />
  )

  render() {
    return (
      <HideKeyboard>
        <View style={styles.mainContainer}>
          <View style={styles.textContainer}>
            <TextBox
              searchIcon={true}
              returnKeyType="done"
              placeholder={translate("FILTER_ALERTS")}
              onChangeText={(text) => { this.searchFilterFunction(text), clickTime = moment().format('hh:mm:ss a') }}
            />
          </View>
          {this.state.notificationLoading &&
            <View style={styles.loadingView}>
              <LoadingView />
            </View>
          }

          {!this.state.notificationLoading &&
            <FlatList
              contentContainerStyle={[filterNotificationList?.length == 0 && { justifyContent: 'center', height: "100%" }]}
              bounces={filterNotificationList?.length == 0 ? false : true}
              data={filterNotificationList}
              extraData={this.state.refresh}
              ListFooterComponent={this.renderFooter}
              ListEmptyComponent={this.renderEmpty}
              onEndReached={this.handleLoadMore}
              onEndReachedThreshold={0.5}
              renderItem={this._notificationCard}
              ItemSeparatorComponent={() => <View style={styles.separator} />}
              keyExtractor={(item) => item.id}
            />
          }
          {varProvider.isAiChatbotEnabled && <AIChatBotComponent />}
        </View>
      </HideKeyboard>
    );
  }

}