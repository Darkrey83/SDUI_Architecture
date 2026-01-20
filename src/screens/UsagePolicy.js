import React from 'react';
import { BackHandler, View, Platform } from 'react-native';
import { CommonActions } from '@react-navigation/native';
import styles from '../styles/UsagePolicy';
import { translate } from '../locales/i18n';
import * as analyticsProvider from '../utils/AnalyticsProvider';
import * as varProvider from '../utils/VarProvider';
import screenNames from '../config/screenNames';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { WebView } from 'react-native-webview';
import HeaderNavigation from '../components/HeaderNavigation';
import { SafeAreaView } from 'react-native-safe-area-context';
import { moderateScale } from '../utils/Scaling';
import { getStatusBarHeight } from "../components/IPhoneXHelper";
import DeviceInfo from 'react-native-device-info';
import { TransitionPresets } from '@react-navigation/stack';
import * as connection from '../utils/Connection';

const topPadding = Platform.OS == "ios" ?
  DeviceInfo.hasDynamicIsland() ? getStatusBarHeight() + moderateScale(40) + moderateScale(50) :
    getStatusBarHeight() + moderateScale(20) + moderateScale(50) :
  DeviceInfo.hasNotch() ? getStatusBarHeight() + moderateScale(24) + moderateScale(50) : getStatusBarHeight() + moderateScale(20) + moderateScale(50);


var refScreen;
export default class UsagePolicy extends React.Component {

  constructor(props) {
    super(props);

    this.state = {
      refresh: false
    };

    const { params } = this.props.route;
    refScreen = params.refScreen;

    if (!params.isModal) {
      this.props.navigation.setOptions({
        ...TransitionPresets.DefaultTransition,
      });
    }
  }

  componentDidMount() {
    this.getUsagePolicy();
    connection.orientationLockForMobile();
    BackHandler.addEventListener('hardwareBackPress', this.handleBackPress);

    varProvider.currentScreen = screenNames.UsagePolicy;
    this.logScreenViewEvent(false);
  }

  componentWillUnmount() {
    BackHandler.removeEventListener('hardwareBackPress', this.handleBackPress);
    this.logScreenViewEvent(true);
    varProvider.currentScreen = refScreen;
  }

  logScreenViewEvent(isNavigatingBack) {
    let screenViewJson = {
      "name": isNavigatingBack ? refScreen : screenNames.UsagePolicy,
      "previous": isNavigatingBack ? screenNames.UsagePolicy : refScreen
    };
    analyticsProvider.logAnalyticsJson("ScreenView", screenViewJson);
  }

  handleBackPress = () => {
    this.props.navigation.dispatch(CommonActions.goBack())
    return true;
  }

  // prepare html to load the policy in webview
  getUsagePolicy() {
    AsyncStorage.getItem("insUsagePolicy").then((data) => {
      if (data) {
        var htmlString = "<meta name='viewport' content='width=device-width, initial-scale=1.0, minimum-scale=1.0," +
          "maximum-scale=1.0, user-scalable=no'>" + `<body topmargin=${topPadding}>` +
          data;
        this.setState({
          htmlString: htmlString
        });
      }
    });
  }

  render() {
    return (
      <SafeAreaView style={styles.mainContainer} edges={["bottom"]}>
        <View
          style={styles.webView}
        >
          <WebView
            style={{}}
            source={{ html: this.state.htmlString }}
          />
        </View>
        <HeaderNavigation
          name={translate("USAGE_POLICY_TITLE")}
          navigation={() => {
            this.props.navigation.goBack()
          }}
          absolute={true}
        />
      </SafeAreaView>
    );
  }

}

