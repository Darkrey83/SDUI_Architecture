import React from 'react';
import { FlatList, Text, View, TouchableOpacity, LayoutAnimation, ScrollView } from 'react-native';
import { translate } from '../locales/i18n';
import * as analyticsProvider from '../utils/AnalyticsProvider';
import * as varProvider from '../utils/VarProvider';
import screenNames from '../config/screenNames';
import styles from '../styles/Help';
import * as setProvider from '../utils/SetProvider';
import * as connection from '../utils/Connection';
import * as toastProvider from '../utils/ToastProvider';
import CustomIcon from '../components/CustomIcon';
import LinearGradient from 'react-native-linear-gradient';
import HeaderNavigation from '../components/HeaderNavigation';
import { CommonFontStyles } from '../fonts';
import * as colorUtils from '../utils/colorUtils';

var helpLinkList, refScreen, fromLogin, randomNunber;

export default class Help extends React.Component {
  constructor(props) {
    super(props);

    this.state = {
      refresh: false,
      errorLoading: false,
      dataLoading: true,
      isConnected: connection.isConnectedFun()
    }

    helpLinkList = [];

    const { params } = this?.props?.route;
    refScreen = params?.refScreen;
    fromLogin = params?.fromLogin;
    if (!params?.isModal) {
      this.props.navigation.setOptions({
        ...TransitionPresets.DefaultTransition,
      });
    }
  }

  componentDidMount() {
    connection.orientationLockForMobile();
    this.getHelpLinkList();
    varProvider.connectionObserver.subscribe(() => {
      if (connection.isConnectedFun() && helpLinkList.length == 0)
        this.getHelpLinkList();

      this.setState({
        errorLoading: false,
        isConnected: connection.isConnectedFun(),
        refresh: !this.state.refresh
      });

    });

    varProvider.currentScreen = screenNames.Help;
    this.logScreenViewEvent(false);
  }

  componentWillUnmount() {
    this.logScreenViewEvent(true);
    varProvider.currentScreen = refScreen;
    varProvider.atHelpFromLogin = false;
  }

  // to get icon based on type of link
  getIcon = (type) => {
    let iconText;
    switch (type) {
      case 'HelpTypeWebPage': iconText = "icon_browser";
        break;

      case 'HelpTypeVideo': iconText = "icon_video";
        break;

      case 'HelpTypePDF': iconText = "icon_pdf";
        break;

      default: iconText = "icon_browser"
    }
    return iconText;
  }

  getHelpLinkList = () => {
    var icon;
    setProvider.getHelpLinkListGraph().then((data) => {
      helpLinkList = [];
      if (data.length != 0) {
        for (var i = 0; i < data.length; i++) {
          icon = this.getIcon(data[i]["type"]);
          helpLinkList.push({ id: data[i]["id"], title: data[i]["title"], type: data[i]["type"], link: data[i]["link"], icon: icon })
        }
        LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
      }
      this.setState({ refresh: !this.state.refresh, dataLoading: false });
    }).catch((error) => {
      // console.log(error)
      this.setState({ refresh: !this.state.refresh, errorLoading: true, dataLoading: true });
    });
  }

  logScreenViewEvent(isNavigatingBack) {
    let screenViewJson = {
      "name": isNavigatingBack ? refScreen : screenNames.Help,
      "previous": isNavigatingBack ? screenNames.Help : refScreen
    };
    analyticsProvider.logAnalyticsJson("ScreenView", screenViewJson);
  }

  buttonCallback = () => {
    this.setState({ refresh: false, errorLoading: false })
    this.getHelpLinkList();
  }

  openLink = (item) => {
    const { navigate } = this.props.navigation;
    if (connection.isConnectedFun()) {
      if (item.type == "HelpTypePDF") {
        if (fromLogin) {
          navigate('SimpleBrowserView', { "url": item.link, "refScreen": varProvider.currentScreen });
        }
        else {
          navigate('BrowserView', { "url": item.link, "refScreen": varProvider.currentScreen });
        }

      } else if (item.link) {
        if (fromLogin) {
          navigate('SimpleBrowserView', { "url": item.link, "refScreen": varProvider.currentScreen });
        } else {
          navigate('BrowserView', { "url": item.link, "refScreen": varProvider.currentScreen });
        }
      } else {
        let props = {
          type1: toastProvider.TOAST_ERROR,
          title1: translate("LINK_NOT_FOUND")
        }
        toastProvider.show(props);
      }

      analyticsProvider.openHelpCenterLinkPostHogEvent(item); //open help center link posthog event 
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
      <LinearGradient style={styles.mainContainer} colors={colorUtils.LinearBg()} useAngle={true} angle={169}>
        <HeaderNavigation
          name={translate("HELP_CENTER")}
          navigation={() => {
            this.props.navigation.goBack()
          }}
          absolute={false}
        />
        <ScrollView style={styles.containerView} nestedScrollEnabled={false} bounces={false}>
          {/* {helpLinkList.length != 0 &&
          <View style={styles.tutorialTextContainer}>
            <Text style={styles.tutorialText}>{translate("HELP_CENTER").toUpperCase()}</Text>
          </View>
        } */}
          <FlatList
            contentContainerStyle={helpLinkList.length == 0 && { justifyContent: 'center', height: "100%" }}
            bounces={false}
            data={helpLinkList}
            extraData={this.state.refresh}
            ListEmptyComponent={this.renderEmpty}
            renderItem={({ item, index }) =>
              <TouchableOpacity
                style={helpLinkList.length - 1 === index ? styles.serviceInnerContainerFBhelp : styles.serviceInnerContainerhelp}
                activeOpacity={0.8}
                onPress={() => {
                  this.openLink(item)
                }}>
                {/* <CustomIcon name={item.icon} /> */}
                <View style={styles.videoContainer}>
                  <Text style={[CommonFontStyles.header2_semiBold, this.state.isConnected ? styles.videoText : styles.videoTextOffline]}>{item.title}</Text>
                </View>
                <View style={styles.arrowContainer}>
                  <CustomIcon style={styles.arrowIcon} name="icon-right-line" />
                </View>
              </TouchableOpacity>
            }
          />
        </ScrollView>

      </LinearGradient>
    );
  }

}