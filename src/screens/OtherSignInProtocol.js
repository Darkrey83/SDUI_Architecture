import React from 'react';
import { StatusBar, BackHandler, View, TouchableOpacity, Platform, Keyboard } from 'react-native';
import { CommonActions } from '@react-navigation/native';
import styles from '../styles/ArticleView';
import CustomIcons from '../components/CustomIcon';
import config from '../config/config';
import * as Progress from 'react-native-progress';
import IOSWKWebView from '../components/MLWKWebView.ios';
import CustomWebView from '../components/CustomWebView';
import * as analyticsProvider from '../utils/AnalyticsProvider';
import screenNames from '../config/screenNames';
import CookieManager from '@react-native-cookies/cookies';
import { SafeAreaView } from 'react-native-safe-area-context';
import LinearGradient from 'react-native-linear-gradient';
import EStyleSheet from 'react-native-extended-stylesheet';
import HeaderNavigation from '../components/HeaderNavigation';
import * as colorUtils from '../utils/colorUtils';
import DeviceInfo from 'react-native-device-info';

var authId = "", count, ssoAuthUrlRegex, newUserAgent;
export default class OtherSignInProtocols extends React.Component {

  constructor(props) {
    super(props);

    this.state = {
      refresh: false,
      progress: true,
      UserAgentLoaded: false
    };

    const { params } = this.props.route;
    authId = params ? params.authId : null;

    this.exit = this.exit.bind(this);
    this.load = this.load.bind(this);
    this.loadStart = this.loadStart.bind(this);
  }

  async componentDidMount() {
    count = 0;
    ssoAuthUrlRegex = new RegExp(config.ssoAuthUrl);
    var existingUserAgent = await DeviceInfo.getUserAgent();
    if (Platform.OS == 'android') {
      var midUserAgent = existingUserAgent.replace(/; wv/g, '');
      newUserAgent = midUserAgent.replace(/Version\/[0-9].[0-9] /g, '');
    } else {
      newUserAgent = "Mozilla/5.0 (iPhone; CPU iPhone OS 17_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/130.0.6723.37 Mobile/15E148 Safari/604.1";
    }
    this.setState({ UserAgentLoaded: true })
    BackHandler.addEventListener('hardwareBackPress', this.handleBackPress);
  }

  componentWillUnmount() {
    count = 0;
    BackHandler.removeEventListener('hardwareBackPress', this.handleBackPress);
    this.logScreenViewEvent(screenNames.Login, screenNames.OtherSignInProtocol);
    analyticsProvider.logPosthogAnalyticsScreenJson(screenNames.Login)
  }

  logScreenViewEvent(current, previous) {
    let screenViewJson = {
      "name": current,
      "previous": previous
    };
    analyticsProvider.logAnalyticsJson("ScreenView", screenViewJson);
  }

  handleBackPress() {
    return true;
  }

  exit(token) {
    count = count + 1;
    if (count == 1) {
      if (this.props.route.params.callBackLogin) {
        this.props.route.params.callBackLogin(token);
      }
      this.props.navigation.dispatch(CommonActions.goBack());
    }
  }

  // to monitor on url change and if it matches with sso auth url then stop loading it and get the cookie
  _onNavigationStateChange(webViewState) {
    if (ssoAuthUrlRegex.test(webViewState.url)) {
      if (this.webview) {
        this.webview.stopLoading();
      }
      let cleanedUrl = webViewState.url.endsWith("#") ? webViewState.url.slice(0, -1) : webViewState.url;
      const match = (cleanedUrl).match(/[?&]X-SSO-Auth=([^&]+)/);
      const token = match ? decodeURIComponent(match[1]) : null;
      this.exit(token);
    }
  }

  load(ev) {
    this.setState({ progress: false })
  }

  loadStart(ev) {
    this.setState({ progress: true });
  }

  render() {
    return (
      <SafeAreaView
        edges={['right', 'left', "bottom"]}
        style={{ backgroundColor: EStyleSheet.value('$white'), flex: 1 }}>
        <StatusBar
          barStyle="dark-content"
        />

        <LinearGradient style={{ flex: 1 }} colors={colorUtils.LinearBg()} useAngle={true} angle={169}>
          <HeaderNavigation
            name={""}
            navigation={() => {
              Keyboard.dismiss();
              this.props.navigation.dispatch(CommonActions.goBack())
            }}
            absolute={false}
          />
          {this.state.progress &&
            <Progress.Bar
              indeterminate={true}
              borderWidth={0}
              height={2}
              width={null}
              useNativeDriver={true}
            />
          }
          <View style={{ flex: 1 }}>
            {this.state.UserAgentLoaded &&
              <>
                {Platform.OS == 'ios' ?
                  <IOSWKWebView
                    customUserAgent={newUserAgent}
                    ref={ref => (this.webview = ref)}
                    source={{ uri: config.authUrl + authId }}
                    onLoadStart={(event) => { this.loadStart(event) }}
                    onLoad={(event) => { this.load(event) }}
                    onShouldStartLoadWithRequest={this._onNavigationStateChange.bind(this)}
                  />
                  :
                  <CustomWebView
                    ref={ref => (this.webview = ref)}
                    source={{ uri: config.authUrl + authId }}
                    onLoadStart={(event) => { this.loadStart(event) }}
                    onLoad={(event) => { this.load(event); }}
                    userAgent={newUserAgent}
                    onNavigationStateChange={this._onNavigationStateChange.bind(this)}
                  />
                }
              </>
            }
          </View>
        </LinearGradient>
      </SafeAreaView>

    );
  }

}