import React from 'react';
import { Text, View, TouchableOpacity, Platform, Linking } from 'react-native';
import styles from '../styles/Profile';
import CustomIcons from '../components/CustomIcon';
import EStyleSheet from 'react-native-extended-stylesheet';
import { translate } from '../locales/i18n';
import * as connection from '../utils/Connection';
import * as varProvider from '../utils/VarProvider';
import screenNames from '../config/screenNames';
import * as toastProvider from '../utils/ToastProvider';
import { CommonFontStyles } from '../fonts';
import { moderateScale } from '../utils/Scaling';
import config from '../config/config';

// UI component for setting items
export const SettingTabs = ({ icon_name, text, onPress }) => (
  <View style={{ marginBottom: moderateScale(18) }}>
    <TouchableOpacity activeOpacity={0.5} onPress={onPress}>
      <View style={[styles.itemList]}>
        <CustomIcons color={EStyleSheet.value('$iconOther')} name={icon_name} size={moderateScale(17)} />
        <Text style={[CommonFontStyles.header3_regular, styles.containerItemRight]}>{text}</Text>
      </View>
    </TouchableOpacity>
  </View>
);


export default class SettingHelpcenter extends React.Component {

  constructor(props) {
    super(props);
    this.state = {
      refresh: false,
      isConnected: true,
    };
  }

  componentDidMount() {
    this.setState({ isConnected: connection.isConnectedFun() ? true : false });
    varProvider.connectionObserver.subscribe(() => {
      this.setState({ isConnected: connection.isConnectedFun() ? true : false });
    });
  }



  openPrivacyPolicy = () => {
    if (connection.isConnectedFun()) {
      this.props.closeCallback()
      const { navigate } = this.props.navigation;
      navigate('PrivacyPolicy', { isPrivacyPolicy: true, pageTitle: translate("PRIVACY_POLICY"), isModal: false, "refScreen": screenNames.ProfileInstitute });

    } else {
      let props = {
        type1: toastProvider.TOAST_ERROR,
        title1: translate("PLEASE_CONNECT")
      }
      toastProvider.show(props);
    }
  }

  openTermsOfService = () => {
    if (connection.isConnectedFun()) {
      this.props.closeCallback()
      const { navigate } = this.props.navigation;
      navigate('PrivacyPolicy', { isPrivacyPolicy: false, pageTitle: translate("TERMS_SERVICES"), isModal: false, "refScreen": screenNames.ProfileInstitute });
    } else {
      let props = {
        type1: toastProvider.TOAST_ERROR,
        title1: translate("PLEASE_CONNECT")
      }
      toastProvider.show(props);
    }
  }

  openMyLOFTTutorials = () => {
    if (connection.isConnectedFun()) {
      this.props.closeCallback();
      const { navigate } = this.props.navigation;
      const tutorialURL = "https://www.youtube.com/playlist?list=PL4SMGwUqw1X2NFAXiSZSUc7-IINyBIRaM";
      navigate('BrowserView', { "url": tutorialURL, "refScreen": screenNames.ProfileInstitute });
    }
    else {
      let props = {
        IsBottomOffset: true,
        type1: toastProvider.TOAST_ERROR,
        title1: translate("PLEASE_CONNECT")
      }
      toastProvider.show(props);
    }
  }

  openGuides = () => {
    this.props.closeCallback()
    const { navigate } = this.props.navigation;
    navigate('TutorialGuide', { isModal: false, "refScreen": screenNames.ProfileInstitute });
  }

  openVpnInfo = () => {
    if (connection.isConnectedFun()) {
      this.props.closeCallback()
      let shouldShowDNSSetting = (Platform.OS == 'android') && !varProvider.isVPNOptional;
      const { navigate } = this.props.navigation;
      navigate('VpnInfo', { isModal: false, "shouldShowDNSSetting": shouldShowDNSSetting, "refScreen": screenNames.ProfileInstitute });
    } else {
      let props = {
        type1: toastProvider.TOAST_ERROR,
        title1: translate("PLEASE_CONNECT")
      }
      toastProvider.show(props);
    }
  }

  followTwitter() {
    if (connection.isConnectedFun()) {
      Linking.openURL(config.twitter);
    } else {
      let props = {
        type1: toastProvider.TOAST_ERROR,
        title1: translate("PLEASE_CONNECT")
      }
      toastProvider.show(props);
    }
  }

  followYoutube() {
    if (connection.isConnectedFun()) {
      Linking.openURL(config.youtube);
    } else {
      let props = {
        type1: toastProvider.TOAST_ERROR,
        title1: translate("PLEASE_CONNECT")
      }
      toastProvider.show(props);
    }
  }

  followFacebook() {
    if (connection.isConnectedFun()) {
      Linking.openURL(config.facebook);
    } else {
      let props = {
        type1: toastProvider.TOAST_ERROR,
        title1: translate("PLEASE_CONNECT")
      }
      toastProvider.show(props);
    }
  }

  render() {
    return (
      <View style={{ marginBottom: Platform.OS === 'ios' ? moderateScale(18, 0.3) : 0 }}>
        {this.props.isHelp && (
          <View>
            <SettingTabs icon_name="icon-quick-tour" text={translate("QUICK_TOUR")} onPress={this.openGuides} fullBorder={false} border={true} connected={true} />
            <SettingTabs icon_name="icon-video" text={translate("MYLOFT_TUTORIALS")} onPress={this.openMyLOFTTutorials} fullBorder={true} border={true} connected={connection.isConnectedFun()} />
            {varProvider.isVPNOptional != true && Platform.OS === "ios" && 
              <SettingTabs icon_name="icon-doc-line" text={translate("ABOUT_VPN")} onPress={this.openVpnInfo} fullBorder={true} border={true} connected={connection.isConnectedFun()} />
            }
            <SettingTabs icon_name="icon-privacy-line" text={translate("PRIVACY_POLICY")} onPress={this.openPrivacyPolicy} fullBorder={false} border={true} marginTopRequired={false} connected={connection.isConnectedFun()} />
            <SettingTabs icon_name="icon-terms-line" text={translate("TERMS_AND_CONDITION")} onPress={this.openTermsOfService} fullBorder={true} border={true} connected={connection.isConnectedFun()} />
          </View>
        )}
        {this.props.isFollowUs && (
          <View>
            <SettingTabs icon_name="icon-youtube-line" text={translate("YOUTUBE")} onPress={this.followYoutube} fullBorder={false} border={true} marginTopRequired={true} connected={connection.isConnectedFun()} />
            <View />
          </View>
        )}
      </View>
    );
  }
}
