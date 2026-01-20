import React from 'react';
import { NativeEventEmitter, NativeModules, Dimensions, FlatList, Text, View, Platform, ScrollView } from 'react-native';
import { translate } from '../locales/i18n';
import * as analyticsProvider from '../utils/AnalyticsProvider';
import * as varProvider from '../utils/VarProvider';
import screenNames from '../config/screenNames';
import styles from '../styles/VpnInfo';
import { TransitionPresets } from '@react-navigation/stack';
import * as storageProvider from '../utils/StorageProvider';
import * as conProvider from '../utils/ConProvider';
import RadioAlert from '../components/RadioAlert';
import staticConfig from '../config/staticConfig';
import CustomLoader from '../components/CustomLoader';
import VPNModule from '../components/VPNModule';
import { CommonFontStyles } from '../fonts';
import { moderateScale } from '../utils/Scaling';
import FastImage from 'react-native-fast-image';
import HeaderNavigation from '../components/HeaderNavigation';
import { SafeAreaView } from 'react-native-safe-area-context';
import imageJson from '../config/imageJson';
import * as connection from '../utils/Connection';
import env from 'react-native-config'

var refScreen;
export default class VpnInfo extends React.Component {
  constructor(props) {
    super(props);

    this.state = {
      refresh: false,
    }

    self = this;

    this.listOfDomains = [];

    this.DNSOptions = [{
      title: staticConfig.staticDNS,
      displayTitle: translate("VPN_DNS_STATIC"),
      selected: true,
      temp: staticConfig.staticDNS
    }, {
      title: staticConfig.dynamicDNS,
      displayTitle: translate("VPN_DNS_DYNAMIC"),
      selected: false,
      temp: ""
    }];

    const { params } = this.props.route;
    refScreen = params.refScreen;
    if (!params.isModal) {
      this.props.navigation.setOptions({
        ...TransitionPresets.DefaultTransition,
      });
    }
  }


  componentDidMount() {
    connection.orientationLockForMobile();
    this.listOfDomains = varProvider.whiteListedDomainList.split(",");
    if (this.listOfDomains.length > 0) {
      this.listOfDomains.sort(this.SortByName);
    }
    this.setState({
      refresh: !this.state.refresh
    });

    // if (Platform.OS == "android") {
    //   var swidth = Dimensions.get('window').width;
    //   this.screenWidth = swidth;

    //   const eventEmitter = new NativeEventEmitter(NativeModules.VPNModule);
    //   this.eventListener = eventEmitter.addListener('VPNConnectionEvent', (event) => {
    //     this.setState({
    //       loadingVPN: false
    //     });
    //   });

    //   storageProvider.getItem("networkDNS").then((aShouldUseNetworkDNS) => {
    //     if (aShouldUseNetworkDNS == "true") {
    //       this.DNSOptions = [{
    //         title: staticConfig.staticDNS,
    //         displayTitle: translate("VPN_DNS_STATIC"),
    //         selected: false,
    //         temp: ""
    //       }, {
    //         title: staticConfig.dynamicDNS,
    //         displayTitle: translate("VPN_DNS_DYNAMIC"),
    //         selected: true,
    //         temp: staticConfig.dynamicDNS
    //       }];
    //     }
    //   });
    // }

    varProvider.currentScreen = screenNames.VpnInfo;
    this.logScreenViewEvent(false);
  }

  componentWillUnmount() {
    this.logScreenViewEvent(true);
    varProvider.currentScreen = refScreen;

    if (this.props.route.params.callbackVpnInfo) {
      this.props.route.params.callbackVpnInfo();
    }

    if (Platform.OS == "android") {
      this.eventListener.remove();
    }
  }

  onPressSetting() {
    this.setState({
      isDNSSettingModal: true
    });
  }

  closeRadioAlertModal() {
    this.setState({
      isDNSSettingModal: false
    });
  }

  async onOkRadioAlert(item) {
    let networkDNS = (item.title == staticConfig.dynamicDNS) ? "true" : "false";
    storageProvider.setItem("networkDNS", networkDNS);
    this.setState({
      isDNSSettingModal: false
    });

    this.logDNSChangeEvent(item.title);

    let isVPNConfigured = await VPNModule.isVPNConfigured();
    if (isVPNConfigured) {
      this.setState({
        loadingVPN: true
      });
      setTimeout(() => {
        this.setState({
          loadingVPN: false
        });
      }, 5000);

      // conProvider.stopProxyVPN();
      // setTimeout(() => {
      //   conProvider.updateProxyDetailsForAndroid(false);
      // }, 2000);
    }
  }

  logDNSChangeEvent(type) {
    let dnsChangeJson = {
      "type": type
    };

    analyticsProvider.logAnalyticsJson("DNSChange", dnsChangeJson);
  }

  logScreenViewEvent(isNavigatingBack) {
    let screenViewJson = {
      "name": isNavigatingBack ? refScreen : screenNames.VpnInfo,
      "previous": isNavigatingBack ? screenNames.VpnInfo : refScreen
    };
    analyticsProvider.logAnalyticsJson("ScreenView", screenViewJson);
  }

  SortByName(a, b) {
    var aName = a.toLowerCase();
    var bName = b.toLowerCase();
    if (aName < bName)
      return -1;
    if (aName > bName)
      return 1;
    return 0;
  }

  render() {
    return (
      <>
        <SafeAreaView
          style={styles.mainContainer}
          edges={["bottom"]}
        >

          <ScrollView style={styles.mainContainer}
            contentContainerStyle={{ paddingTop: moderateScale(120) }}
          >
            <View style={styles.mainView}>
              <View style={{ alignItems: "center" }}>
                <FastImage style={styles.imgStyle} source={imageJson.img_about_vpn} />
              </View>
              <Text style={[styles.infoText2, CommonFontStyles.header1_bold,{fontSize:moderateScale(16)}]}>{translate("VPN_INFO")}</Text>
              <Text style={[styles.infoText, CommonFontStyles.subTitle2_medium, { fontSize: moderateScale(14) }]}>{translate("VPN_INFO_DESCRIPTION", { appname: env.APP })}</Text>
              <Text style={[styles.infoText2, CommonFontStyles.header1_bold, { fontSize: moderateScale(16) }]}>{translate("VPN_INFO_DESCRIPTION2")}</Text>
              <FlatList
                contentInset={{ top: 0, bottom: 20, left: 0, right: 0 }}
                scrollEnabled={false}
                contentInsetAdjustmentBehavior="automatic"
                style={styles.domainListView}
                data={this.listOfDomains}
                ListFooterComponent={<View style={{ margin: 50 }} />}
                extraData={this.state.refresh}
                renderItem={({ item }) => <View style={{ marginVertical: moderateScale(6) }}>
                  <Text style={[styles.domainText, CommonFontStyles.subTitle2_medium,{fontSize:moderateScale(14)}]}>- {item}</Text>
                </View>} />
            </View>

            {this.state.isDNSSettingModal &&
              <RadioAlert
                isVisible={true}
                title={translate("VPN_DNS_SETTING_TITLE")}
                subTitle={translate("VPN_DNS_SETTING_DESC")}
                data={this.DNSOptions}
                leftButtonText={translate("ALERT_CANCEL")}
                rightButtonText={translate("ALERT_SAVE")}
                closeCallback={this.closeRadioAlertModal.bind(this)}
                rightButtonCallback={this.onOkRadioAlert.bind(this)} />}

            <CustomLoader
              isVisible={this.state.loadingVPN}
              title={translate("VPN_LOADING_TITLE")}
              subTitle={translate("VPN_LOADING_SUBTITLE")}
              swidth={this.screenWidth ? this.screenWidth : 400} />

          </ScrollView>
          <HeaderNavigation
            name={translate("VPN_INFO")}
            navigation={() => {
              this.props.navigation.goBack();
            }}
            absolute={true}
          />
        </SafeAreaView>
      </>
    );
  }

}