import React, { useEffect, useState } from 'react';
import { View, TouchableOpacity, Platform, Image, Text, Animated, StyleSheet, useWindowDimensions, Pressable, BackHandler, Linking } from 'react-native';
import styles from '../styles/NotificationData';
import CustomIcons from '../components/CustomIcon';
import * as notProvider from '../utils/NotProvider';
import * as varProvider from '../utils/VarProvider';
import * as toastProvider from '../utils/ToastProvider';
import * as analyticsProvider from '../utils/AnalyticsProvider';
import screenNames from '../config/screenNames';
import * as connection from '../utils/Connection';
import { translate } from '../locales/i18n';
import EmptyScreen from '../components/EmptyScreen';
import CustomWebView from '../components/CustomWebView';
import IOSWKWebView from '../components/MLWKWebView.ios';
import hrefScripts from '../config/hrefScripts';
import imageJson from '../config/imageJson';
import humanize from 'tiny-human-time';
import staticConfig from '../config/staticConfig';
import { CommonFontStyles } from '../fonts';
import { useCardAnimation } from '@react-navigation/stack';
import LoadingView from '../utils/Loader';
import env from 'react-native-config';

var notificationItem, notificationId, graphError;

const NotificationData = (props) => {
  const [dataLoading, setDataLoading] = useState(true);
  const [errorLoading, setErrorLoading] = useState(false);
  const [noInternet, setNoInternet] = useState(false);
  const [noData, setNoData] = useState(false);
  const [notificationData, setNotificationData] = useState('');
  const { height } = useWindowDimensions();
  const { current } = useCardAnimation();
  const { params } = props.route;
  const refScreen = params.refScreen;
  const socialMediaLinks = [
    'whatsapp.com',
    'telegram.org',
    'instagram.com',
    'zoom.us',
    'meet.google.com',
    'facebook.com'
  ];
  useEffect(() => {
    const subscription = varProvider.notificationObserver.subscribe((resJson) => {
      if (resJson && resJson?.notification) {
        notificationItem = resJson?.notification;
        notificationId = Platform.OS == 'android' ? resJson?.notification?.annId : resJson?.notification?.payload?.aps?.annId;
        getAnnouncementData();
      }

    });
    return () => {
      subscription.unsubscribe();
    };
  }, [varProvider.notificationObserver]);

  useEffect(() => {
    notificationItem = params.notificationItem;
    notificationId = params.id;
    connection.orientationLockForMobile();
    getAnnouncementData();
    varProvider.currentScreen = screenNames.AnnouncementsData;
    logScreenViewEvent(true);
    BackHandler.addEventListener('hardwareBackPress', handleBackPress);
    return () => {
      logScreenViewEvent(false);
      BackHandler.removeEventListener('hardwareBackPress', handleBackPress);
    };
  }, [])

  const handleBackPress = () => {
    goBack()
    return true;
  }
  function logScreenViewEvent(isNavigatingBack) {
    let screenViewJson = {
      "name": isNavigatingBack ? refScreen : screenNames.AnnouncementsData,
      "previous": isNavigatingBack ? screenNames.AnnouncementsData : refScreen
    };
    analyticsProvider.logAnalyticsJson("ScreenView", screenViewJson);

  }

  // to get announcement content
  function getAnnouncementData() {
    if (notificationId) {
      var tempJson = { "id": notificationId };
      getData(tempJson, true);
    } else {
      if (notificationItem?.message) {
        var htmlString = "<meta name='viewport' content='width=device-width, initial-scale=1.0, minimum-scale=1.0'>" +
          hrefScripts + notificationItem?.message;
        setNotificationData(htmlString);
        setDataLoading(false);
        setNoData(false);
        setNoInternet(false);
        setErrorLoading(false);
        graphError = ""
        if (!notificationItem?.readStatus)
          updateAnnouncementReadStatus(true);
      } else {
        var tempJson = { "id": notificationItem?.id };
        getData(tempJson, false);
      }
    }
  }

  function getData(tempJson, isPushNotification) {
    if (connection.isConnectedFun()) {
      notProvider.getAnnouncementData(tempJson).then((data) => {
        notificationItem = {};
        var currentTimestamp = new Date();
        var notificationTimestamp = new Date(data[0].announcementDate);
        var timeAgo = humanize(currentTimestamp, notificationTimestamp);
        var notificationExpiryTimestamp = new Date(data[0]["announcement"].expiry);
        var expireDays = humanize(currentTimestamp, notificationExpiryTimestamp);
        notificationItem["id"] = data[0]["id"];
        notificationItem["annId"] = data[0]["announcement"]["id"];
        notificationItem["readStatus"] = data[0]["readStatus"];
        notificationItem["message"] = data[0]["announcement"]["message"];
        notificationItem["isTest"] = data[0]["announcement"]["isTest"];
        notificationItem["expiry"] = expireDays.time + translate(staticConfig[expireDays.timeUnit]);
        notificationItem["senderIcon"] = data[0]["announcement"]["senderIcon"];
        notificationItem["sender"] = data[0]["announcement"]["sender"];
        notificationItem["sharedFrom"] = data[0]["announcement"]["sharedFrom"]?.instituteName;
        notificationItem["timeAgo"] = timeAgo.time + translate(staticConfig[timeAgo.timeUnit]);
        notificationItem["title"] = data[0]["announcement"]["title"];
        notificationItem["callToAction"] = data[0]["announcement"]["callToAction"]
        notificationItem["displayType"] = data[0]["announcement"]["displayType"]
        var msg = data[0]["announcement"]["message"];
        if (msg) {
          var htmlString = "<meta name='viewport' content='width=device-width, initial-scale=1.0, minimum-scale=1.0'>" +
            hrefScripts + msg;
          graphError = "";
          setNotificationData(htmlString);
          setDataLoading(false);
          setNoData(false);
          setNoInternet(false);
          setErrorLoading(false);
          if (!notificationItem?.readStatus)
            updateAnnouncementReadStatus(false);
        } else {
          graphError = "";
          setDataLoading(false);
          setNoData(true);
          setNoInternet(false);
          setErrorLoading(false);
        }
      }).catch((error) => {
        connection.getGraphError(error).then((data) => {
          graphError = data;
          setDataLoading(false);
          setNoData(false);
          setNoInternet(false);
          setErrorLoading(true);
        })
      });
    } else {
      graphError = "";
      setDataLoading(false);
      setNoData(false);
      setNoInternet(false);
      setErrorLoading(false);
    }
  }

  // to update readStatus of opened announcement
  const updateAnnouncementReadStatus = (flag) => {
    var announcementTempJson = {
      "id": notificationItem?.id,
      "readStatus": true
    };
    notProvider.updateAnnouncementGraph(announcementTempJson, flag).then(() => {
      notProvider.updateAnnouncementSql(announcementTempJson).then(() => {
        if (varProvider.badgeCount.announcement) {
          var newCount = varProvider.badgeCount.announcement - 1;
          varProvider.badgeCount["announcement"] = newCount;
          notProvider.setBadgeCount(varProvider.badgeCount);
        }
        if (props.route.params.callbackRead)
          props.route.params.callbackRead();
        if (varProvider.notificationObserver) {
          let resJson = { "type": "annoucement" };
          varProvider.notificationObserver.next(resJson);
        }
        if (varProvider.flashBannerObserver) {
          let tempJson = {
            updateReadStaus: true,
            id: notificationItem?.id,
            readStatus: true,
            displayType: notificationItem?.displayType
          }
          varProvider.flashBannerObserver.next(tempJson);
        }
      });
    });
  }

  const buttonCallback = () => {
    getAnnouncementData();
  }

  function onMyLOFTMessage(event) {
    if (event && event.nativeEvent && event.nativeEvent.data) {
      var highJson = JSON.parse(event.nativeEvent.data);
      if ('object' == typeof highJson && highJson.external_url_open) {
        // proceed with URL open request
        if (connection.isConnectedFun()) {
          proceedNow(highJson.external_url_open);
        }
        else {
          let props = {
            type1: toastProvider.TOAST_ERROR,
            title1: translate("PLEASE_CONNECT")
          }
          toastProvider.show(props);
        }
      }
    }
  }

  // this function used for cta links from notification list component and webview links
  const proceedNow = (callToAction) => {
    const { navigate } = props.navigation;
    // Check if the URL contains any of the specified social media links
    const isSocialMediaLink = socialMediaLinks.some((link) => callToAction.includes(link));
    if (callToAction.includes(env.DEEPLINK_URL)) {
      varProvider.deepLinkUrl = callToAction;
      if (varProvider.modalClosedObserver) {
        let resJson = {
          "home": true,
          "other": false,
          "screen": screenNames.AnnouncementsData,
        }
        varProvider.modalClosedObserver.next(resJson);
      }
    } else if (isSocialMediaLink) {
      Linking.openURL(callToAction)
    } else {
      navigate("BrowserView", { url: callToAction, "refScreen": screenNames.AnnouncementsData })
    }
  }

  const goBack = () => {
    props.navigation.goBack();
  }

  return (
    <View style={styles.topContainer}>
      <Pressable
        style={[StyleSheet.absoluteFill, styles.color]}
        onPress={goBack} />
      <Animated.View
        style={[
          {
            height: height,
            transform: [
              {
                translateY: current.progress.interpolate({
                  inputRange: [0, 1],
                  outputRange: [height, height * 0.2],
                  extrapolate: 'clamp',
                }),
              },
            ],
          },
          styles.viewAnimated,
        ]}>
        <View style={[styles.mainContainer, (errorLoading || noInternet || noData) && { justifyContent: 'center' }]}>
          {dataLoading &&
            <View style={styles.loadingView}>
              <LoadingView />
            </View>
          }
          {errorLoading &&
            <View>
              <EmptyScreen
                imagePath={graphError && graphError.success == undefined ? imageJson.httpError_img : imageJson.something_wrong_here}
                Title={graphError ? graphError.shortDesc : translate("TECHNICAL_EMPTY")}
                Text={graphError ? graphError.desc : translate("TECHNICAL_EMPTY_DATA1")}
                isButton={true}
                buttonText={translate("SU_EMPTY")}
                buttonCallback={buttonCallback}
              />
            </View>
          }
          {
            noInternet &&
            <View>
              <EmptyScreen
                imagePath={imageJson.no_internet}
                Title={translate("INTERNET_EMPTY")}
                Text={translate("INTERNET_EMPTY_DATA1")}
                isButton={true}
                buttonText={translate("SU_EMPTY")}
                buttonCallback={buttonCallback}
              />
            </View>
          }
          {noData &&
            <View>
              <EmptyScreen
                imagePath={imageJson.announcements_empty}
                Title={translate("NA_EMPTY")}
              />
            </View>
          }
          {!noInternet && !noData && !errorLoading && !dataLoading &&
            <View style={styles.mainContainer}>
              {(notificationItem?.senderIcon || (notificationItem?.sender && notificationItem?.sender === "SENDER_SYSTEM") || notificationItem?.sharedFrom) &&
                <View style={styles.notificationHeaderView}>
                  {notificationItem?.senderIcon != null ?
                    <View style={styles.senderIconView}>
                      <Image style={styles.notificationTopLeftIcon} source={{ uri: notificationItem?.senderIcon }} />
                    </View>
                    :
                    notificationItem?.sender != null && notificationItem?.sender == "SENDER_SYSTEM" &&
                    <View style={[styles.senderIconView, { alignSelf: 'flex-end' }]}>
                      <Image style={styles.notificationTopLeftIcon} source={imageJson.placeholder_logo} />
                    </View>
                  }
                  {notificationItem?.sharedFrom != null &&
                    <View style={styles.sharedfromText}>
                      <Text style={[CommonFontStyles.header1_bold, styles.notificationInstituteText]}>{notificationItem?.sharedFrom}</Text>
                    </View>
                  }
                </View>
              }
              <View style={styles.notificationLowerHeaderView}>
                <CustomIcons style={styles.notificationExpiryIcon} name="icon-clock-line" />
                <View style={styles.timeExpireTextView}>
                  <Text style={[CommonFontStyles.subTitle2_medium, styles.notificationTopRightText]}>{notificationItem?.expiry ? translate("TIME_EXPIRE", { time: notificationItem?.expiry }) : null}</Text>
                  {notificationItem?.callToAction &&
                    <TouchableOpacity activeOpacity={0.5} hitSlop={styles.hitSlop} onPress={() => proceedNow(notificationItem?.callToAction)}>
                      <CustomIcons style={styles.iconCheckLink} name="icon-link" />
                    </TouchableOpacity>
                  }
                </View>
              </View>
              <Text style={[CommonFontStyles.subTitle1_bold, styles.notificationTitleDark]}>{notificationItem?.title}</Text>
              {Platform.OS == "ios" ?
                <IOSWKWebView
                  style={[styles.margin, { marginBottom: height / 4.5 }]}
                  source={{ html: notificationData }}
                  enableHighlightMenu={false}
                  allowsPullToRefresh={false}
                  onMyLOFTMessage={(event) => onMyLOFTMessage(event)}
                />
                :
                <CustomWebView
                  style={[styles.margin, { marginBottom: height / 4.5 }]}
                  source={{ html: notificationData }}
                  onChange={(event) => onMyLOFTMessage(event)}
                />
              }
            </View>
          }
        </View>
      </Animated.View>
    </View>
  );
}
export default NotificationData;