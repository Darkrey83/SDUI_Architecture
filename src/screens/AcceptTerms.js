import React from 'react';
import { View, Text, Image, ActivityIndicator, Platform } from 'react-native';
import styles from '../styles/AcceptTerms';
import * as setProvider from '../utils/SetProvider';
import { translate } from '../locales/i18n';
import screenNames from '../config/screenNames';
import * as analyticsProvider from '../utils/AnalyticsProvider';
import * as toastProvider from '../utils/ToastProvider';
import AsyncStorage from '@react-native-async-storage/async-storage';
import HTMLView from 'react-native-htmlview';
import imageJson from '../config/imageJson';
import EStyleSheet from 'react-native-extended-stylesheet';
import { CommonFontStyles } from '../fonts';
import AppButton from '../components/UtilsButton/AppButton';
import { moderateScale } from '../utils/Scaling';
import * as connection from '../utils/Connection';
import env from 'react-native-config'

var isPPAcceptFlag, isTOSAcceptFlag, isUPAcceptFlag, refScreen, text, isFromHome;

export default class AcceptTerms extends React.Component {
  constructor(props) {
    super(props);

    this.state = {
      requestLoading: false
    }
      const params = this.props;
      refScreen = params.refScreen;
      isFromLogin = params.isFromLogin ? params.isFromLogin : false;
      isPPAcceptFlag = params["policyJson"]["isPPAcceptFlag"];
      isTOSAcceptFlag = params["policyJson"]["isTOSAcceptFlag"];
      isUPAcceptFlag = params["policyJson"]["isUPAcceptFlag"];
      isFromHome = params.isFromHome ? params.isFromHome : false



    //this function is here because it just contains if else conditions to prepare text for htmlview
    this.prepareTexts();
  }

  componentDidMount() {
    this.logScreenViewEvent(false);
    analyticsProvider.logPosthogAnalyticsScreenJson(screenNames.AcceptTerms)
    connection.orientationLockForMobile();
  }

  // screenview analytics event
  logScreenViewEvent(isNavigatingBack) {
    let screenViewJson = {
      "name": isNavigatingBack ? refScreen : screenNames.AcceptTerms,
      "previous": isNavigatingBack ? screenNames.AcceptTerms : refScreen
    };
    analyticsProvider.logAnalyticsJson("ScreenView", screenViewJson);
  }

  handleBackPress = () => {
    return true;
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

  // to prepare text according to data whether user has accepted respective policies or not
  prepareTexts() {
    if (isPPAcceptFlag == "not_accepted") {
      if (isUPAcceptFlag == "not_accepted") {
        if (isTOSAcceptFlag == "not_accepted") {
          text = translate("USER_ACCEPTANCE_1", { appname: env.APP })
        }
        else if (isTOSAcceptFlag == "accepted") {
          text = translate("USER_ACCEPTANCE_2", { appname: env.APP })
        }
        else {
          text = translate("USER_ACCEPTANCE_3", { appname: env.APP })
        }
      }
      else if (isUPAcceptFlag == "accepted") {
        if (isTOSAcceptFlag == "not_accepted") {
          text = translate("USER_ACCEPTANCE_4", { appname: env.APP })
        }
        else if (isTOSAcceptFlag == "accepted") {
          text = translate("USER_ACCEPTANCE_5", { appname: env.APP })
        }
        else {
          text = translate("USER_ACCEPTANCE_6", { appname: env.APP })
        }
      }
      else {
        if (isTOSAcceptFlag == "not_accepted") {
          text = translate("USER_ACCEPTANCE_7", { appname: env.APP })
        }
        else if (isTOSAcceptFlag == "accepted") {
          text = translate("USER_ACCEPTANCE_8", { appname: env.APP })
        }
        else {
          text = translate("USER_ACCEPTANCE_9", { appname: env.APP })
        }
      }
    }
    else if (isPPAcceptFlag == "accepted") {
      if (isUPAcceptFlag == "not_accepted") {
        if (isTOSAcceptFlag == "not_accepted") {
          text = translate("USER_ACCEPTANCE_10", { appname: env.APP })
        }
        else if (isTOSAcceptFlag == "accepted") {
          text = translate("USER_ACCEPTANCE_11", { appname: env.APP })
        }
        else {
          text = translate("USER_ACCEPTANCE_12", { appname: env.APP })
        }
      }
      else if (isUPAcceptFlag == "accepted") {
        if (isTOSAcceptFlag == "not_accepted") {
          text = translate("USER_ACCEPTANCE_13", { appname: env.APP })
        }
        else if (isTOSAcceptFlag == "accepted") {
          text = translate("USER_ACCEPTANCE_14")
        }
        else {
          text = translate("USER_ACCEPTANCE_15", { appname: env.APP })
        }
      }
      else {
        if (isTOSAcceptFlag == "not_accepted") {
          text = translate("USER_ACCEPTANCE_16", { appname: env.APP })
        }
        else if (isTOSAcceptFlag == "accepted") {
          text = translate("USER_ACCEPTANCE_17")
        }
        else {
          text = translate("USER_ACCEPTANCE_18", { appname: env.APP })
        }
      }
    }
    else {
      if (isUPAcceptFlag == "not_accepted") {
        if (isTOSAcceptFlag == "not_accepted") {
          text = translate("USER_ACCEPTANCE_19", { appname: env.APP })
        }
        else if (isTOSAcceptFlag == "accepted") {
          text = translate("USER_ACCEPTANCE_20", { appname: env.APP })
        }
        else {
          text = translate("USER_ACCEPTANCE_21", { appname: env.APP })
        }
      }
      else if (isUPAcceptFlag == "accepted") {
        if (isTOSAcceptFlag == "not_accepted") {
          text = translate("USER_ACCEPTANCE_22", { appname: env.APP })
        }
        else if (isTOSAcceptFlag == "accepted") {
          text = translate("USER_ACCEPTANCE_23", { appname: env.APP })
        }
        else {
          text = translate("USER_ACCEPTANCE_24", { appname: env.APP })
        }
      }
      else {
        if (isTOSAcceptFlag == "not_accepted") {
          text = translate("USER_ACCEPTANCE_25", { appname: env.APP })
        }
        else if (isTOSAcceptFlag == "accepted") {
          text = translate("USER_ACCEPTANCE_26", { appname: env.APP })
        }
        else {
          text = translate("USER_ACCEPTANCE_27", { appname: env.APP })
        }
      }
    }
  }

  openPrivacyPolicy() {
    this.props.navigation.navigate('PrivacyPolicy', { isPrivacyPolicy: true, pageTitle: translate("PRIVACY_POLICY"), "isModal": false, "refScreen": screenNames.AcceptTerms })

  }

  openTermsOfService() {
    this.props.navigation.navigate('PrivacyPolicy', { isPrivacyPolicy: false, pageTitle: translate("TERMS_SERVICES"), "isModal": false, "refScreen": screenNames.AcceptTerms })
  }

  openUsagePolicy() {
    this.props.navigation.navigate('UsagePolicy', { "refScreen": screenNames.AcceptTerms })


  }

  // to execute api call when user accepts policies
  acceptTerms() {
    this.setState({ requestLoading: true });
    var ppAcceptDate = "", tosAcceptDate = "", upAcceptDate = "";
    var isoStringDate = new Date().toISOString();
    if (isPPAcceptFlag) {
      ppAcceptDate = isoStringDate;
    }
    if (isTOSAcceptFlag) {
      tosAcceptDate = isoStringDate;
    }
    if (isUPAcceptFlag) {
      upAcceptDate = isoStringDate;
    }
    var tempJson = {
      "privacyPolicyAcceptDate": ppAcceptDate,
      "tosAcceptDate": tosAcceptDate,
      "upAcceptDate": upAcceptDate
    }
    setProvider.updateUserAccountProfile(tempJson).then(async (data) => {
      this.setState({ requestLoading: false });
      //navigate back to home screen
      if (isPPAcceptFlag)
        AsyncStorage.setItem("privacyPolicyAcceptDate", ppAcceptDate);
      if (isTOSAcceptFlag)
        AsyncStorage.setItem("termsOfServiceAcceptDate", tosAcceptDate);
      if (isUPAcceptFlag)
        AsyncStorage.setItem("usagePolicyAcceptDate", upAcceptDate);
      if (this.props.updateStep) {
        this.props.updateStep("AcceptTerms")
        this.props.isPolicyAccepted()
        await AsyncStorage.setItem("isTermsAccepted", "true")
      }

    }).catch((err) => {
      this.setState({ requestLoading: false });
      let props = {
        type1: toastProvider.TOAST_ERROR,
        title1: translate("REQUEST_FAILED")
      }
      toastProvider.show(props);
    });
  }

  render() {
    return (
      <>
        <View style={styles.subContainer}>
          <View style={styles.allCenter}>
            <Image style={styles.logo} source={imageJson.privacy_policy_updated} resizeMode="contain" />
          </View>
          <View>
            <Text style={[CommonFontStyles.header1_bold, styles.mainTitle]}>{translate("ACCEPT_TITLE")}</Text>
            <HTMLView
              value={text}
              stylesheet={styles}
              onLinkPress={(url) => this.openPolicies(url)}
            />
            <View>
            </View>
          </View>
        </View>
        {this.state.requestLoading &&
          <View style={styles.authLoadingView}>
            <View style={styles.authLoading}>
            </View>
            <ActivityIndicator size='large' color={Platform.OS === 'android' ? EStyleSheet.value("$skyBlue") : EStyleSheet.value("$text5")} />
          </View>
        }
        <View style={styles.flexEnd}>
          <AppButton width={moderateScale(143)} onPress={() => this.acceptTerms()} title={translate("ACCEPT_BUTTON")} />
        </View>
      </>
    );
  }
}