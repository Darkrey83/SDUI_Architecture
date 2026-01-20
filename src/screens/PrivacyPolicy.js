import React from 'react';
import { BackHandler, View, TouchableOpacity } from 'react-native';
import { CommonActions } from '@react-navigation/native';
import styles from '../styles/PrivacyPolicy';
import headerStyles from '../styles/Header';
import CustomIcons from '../components/CustomIcon';
import * as setProvider from '../utils/SetProvider';
import * as analyticsProvider from '../utils/AnalyticsProvider';
import * as varProvider from '../utils/VarProvider';
import EStyleSheet from 'react-native-extended-stylesheet';
import screenNames from '../config/screenNames';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { WebView } from 'react-native-webview';
import { TransitionPresets } from '@react-navigation/stack';
import HeaderNavigation from '../components/HeaderNavigation';
import { SafeAreaView } from 'react-native-safe-area-context';
import { moderateScale } from '../utils/Scaling';
import DeviceInfo from 'react-native-device-info';
import { getStatusBarHeight } from "../components/IPhoneXHelper";
import * as connection from '../utils/Connection';

const topPadding = Platform.OS == "ios" ?
  DeviceInfo.hasDynamicIsland() ? getStatusBarHeight() + moderateScale(40) + moderateScale(50) :
    getStatusBarHeight() + moderateScale(20) + moderateScale(50) :
  DeviceInfo.hasNotch() ? getStatusBarHeight() + moderateScale(24) + moderateScale(50) : getStatusBarHeight() + moderateScale(20) + moderateScale(50);

var isPrivacyPolicy, screenTitle, refScreen;

export default class PrivacyPolicy extends React.Component {

  constructor(props) {
    super(props);

    this.state = {
      refresh: false
    };

    const { params } = this.props.route;
    isPrivacyPolicy = params.isPrivacyPolicy;
    refScreen = params.refScreen;
    screenTitle = isPrivacyPolicy ? screenNames.PrivacyPolicy : screenNames.TermsOfService;
    if (!params.isModal) {
      this.props.navigation.setOptions({
        ...TransitionPresets.DefaultTransition,
      });
    }
  }

  static navigationOptions = ({ navigation, route }) => {
    const { params } = route;
    return {
      drawerLockMode: 'locked-closed',
      headerStyle: headerStyles.mainShadow,
      headerTitleStyle: headerStyles.title,
      headerTitleAlign: 'left',
      title: params.pageTitle,
      headerShown: false,
      headerTintColor: EStyleSheet.value("$iconOther"),
      headerLeft: () =>
        <TouchableOpacity activeOpacity={0.5} style={headerStyles.leftButton} onPress={() => navigation.dispatch(CommonActions.goBack())}>
          <CustomIcons style={headerStyles.icon} name={params.isModal ? "icon_cancel" : "icon_back_arrow"} />
        </TouchableOpacity>
    }
  }

  componentDidMount() {
    this.getPrivacyPolicy();
    connection.orientationLockForMobile();
    BackHandler.addEventListener('hardwareBackPress', this.handleBackPress);
    varProvider.currentScreen = screenTitle;
    this.logScreenViewEvent(false);
  }

  componentWillUnmount() {
    BackHandler.removeEventListener('hardwareBackPress', this.handleBackPress);
    this.logScreenViewEvent(true);
    varProvider.currentScreen = refScreen;
  }

  logScreenViewEvent(isNavigatingBack) {
    let screenViewJson = {
      "name": isNavigatingBack ? refScreen : screenTitle,
      "previous": isNavigatingBack ? screenTitle : refScreen
    };
    analyticsProvider.logAnalyticsJson("ScreenView", screenViewJson);
  }

  handleBackPress = () => {
    this.props.navigation.dispatch(CommonActions.goBack())
    return true;
  }

  getPrivacyPolicy() {
    if (isPrivacyPolicy) {
      AsyncStorage.getItem("privacyPolicy").then((data) => {
        this.loadPolicy(data);
      });
    } else {
      AsyncStorage.getItem("termsOfService").then((data) => {
        this.loadPolicy(data);
      });
    }
  }

  // prepare html to load the policy in webview
  loadPolicy(data) {
    if (data) {
      var htmlString = "<meta name='viewport' content='width=device-width, initial-scale=1.0, minimum-scale=1.0," +
        "maximum-scale=1.0, user-scalable=no'>" + `<body topmargin=${topPadding}>` +
        data;
      this.setState({
        htmlString: htmlString
      });
    } else {
      setProvider.getAppVersions().then(() => {
        this.getPrivacyPolicy();
      });
    }
  }

  render() {
    return (
      <SafeAreaView style={styles.mainContainer} edges={["bottom"]}>

        <View style={styles.webView}>
          <WebView
            style={{}}
            source={{ html: this.state.htmlString }}
          />
        </View>
        <HeaderNavigation
          name={this.props?.route?.params?.pageTitle}
          navigation={() => {
            this.props.navigation.goBack()
          }}
          absolute={true}
        />
      </SafeAreaView>
    );
  }


}

