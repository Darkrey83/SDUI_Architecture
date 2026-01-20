import React from 'react';
import { StatusBar, FlatList, Platform, Text, View, TouchableOpacity, ActionSheetIOS } from 'react-native';
import styles from '../styles/Highlights';
import headerStyles from '../styles/Header';
import CustomIcons from '../components/CustomIcon';
import EStyleSheet from 'react-native-extended-stylesheet';
import EmptyScreen from '../components/EmptyScreen';
import { translate } from '../locales/i18n';
import ShareIntentModule from '../components/ShareIntentModule';
import * as varProvider from '../utils/VarProvider';
import * as analyticsProvider from '../utils/AnalyticsProvider';
import screenNames from '../config/screenNames';
import * as colProvider from '../utils/ColProvider';
import imageJson from '../config/imageJson';
import Clipboard from '@react-native-clipboard/clipboard';
import { TransitionPresets } from '@react-navigation/stack';
import * as toastProvider from '../utils/ToastProvider';
import HeaderNavigation from '../components/HeaderNavigation';
import DeviceInfo from 'react-native-device-info';
import { moderateScale } from '../utils/Scaling';
import { getStatusBarHeight } from '../components/IPhoneXHelper';
import LinearGradient from 'react-native-linear-gradient';
import { CommonFontStyles } from '../fonts';
import CustomIcon from '../components/CustomIcon';
import Modal from 'react-native-modal';
import * as colorUtils from '../utils/colorUtils';
import * as connection from '../utils/Connection';
import AIChatBotComponent from '../components/AIChatBotComponent';
import env from 'react-native-config'


var highlightItems, articleId, tempId, articleType;
const topPadding = Platform.OS == "ios" ?
  DeviceInfo.hasDynamicIsland() ? getStatusBarHeight() + moderateScale(40) + moderateScale(50) :
    getStatusBarHeight() + moderateScale(20) + moderateScale(50) :
  DeviceInfo.hasNotch() ? getStatusBarHeight() + moderateScale(24) + moderateScale(50) : getStatusBarHeight() + moderateScale(20) + moderateScale(50);



export default class Highlights extends React.Component {
  constructor(props) {
    super(props);

    this.state = {
      refresh: false,
      isMoreOptionVisible: false,
      itemHighLight: null
    };

    tempId = [];

    const { params } = this.props.route;
    highlightItems = params.highlightData;
    articleId = params.articleId;
    articleType = params.articleType;
    this.copyHighlight = this.copyHighlight.bind(this);
    this.shareHighlight = this.shareHighlight.bind(this);
    this.deleteHighlight = this.deleteHighlight.bind(this);
    highlightItems.sort(this.GetSortOrder("start"));
  }

  static navigationOptions = ({ navigation, route }) => {
    const { params } = route;
    return {
      tabBarVisible: false,
      drawerLockMode: 'locked-closed',
      headerStyle: headerStyles.mainShadow,
      headerTitleAlign: 'left',
      title: translate("HIGHLIGHTED_TEXT"),
      headerShown: false,
      headerTintColor: EStyleSheet.value("$iconOther"),
      ...TransitionPresets.DefaultTransition,
      headerLeft: () =>
        <TouchableOpacity activeOpacity={0.5} style={headerStyles.leftButton} onPress={() => navigation.goBack()}>
          <CustomIcons style={headerStyles.icon} name="icon_back_arrow" />
        </TouchableOpacity>
    }
  }

  GetSortOrder = (prop) => {
    return function (a, b) {
      if (a[prop] > b[prop]) {
        return 1;
      } else if (a[prop] < b[prop]) {
        return -1;
      }
      return 0;
    }
  }

  componentDidMount() {
    connection.orientationLockForMobile();
    varProvider.currentScreen = screenNames.Highlights;
    this.logScreenViewEvent(false);
  }

  componentWillUnmount() {
    // Orientation.unlockAllOrientations();
    this.logScreenViewEvent(true);
    varProvider.currentScreen = screenNames.ArticleView;
    this.props.route.params.callbackRemoveHighlight(tempId); // callback call to article View screen to remove highlights
  }

  logScreenViewEvent(isNavigatingBack) {
    let screenViewJson = {
      "name": isNavigatingBack ? screenNames.ArticleView : screenNames.Highlights,
      "previous": isNavigatingBack ? screenNames.Highlights : screenNames.ArticleView
    };
    analyticsProvider.logAnalyticsJson("ScreenView", screenViewJson);
  }

  shareHighlight(item) {
    if (Platform.OS == "ios") {
      ActionSheetIOS.showShareActionSheetWithOptions({
        message: item.highlightText,
        excludedActivityTypes: [env.BUNDLE_ID_IOS]
      },
        (error) => console.log(error),
        (completed, method) => {
          var text;
          if (completed) {
            text = `Shared via ${method}`;
          } else {
            text = 'You didn\'t share';
          }
          // console.log(text);
        });
    } else {
      ShareIntentModule.openShareIntent("Share with", item.highlightText.substring(0, 2500), () => {

      });
    }
    // this.setState({ isMoreOptionVisible: !this.state.isMoreOptionVisible })
  }

  copyHighlight(item) {
    Clipboard.setString(item.highlightText);
    let props = {
      type1: toastProvider.TOAST_INFO,
      title1: translate("HIGHLIGHT_COPIED")
    }
    toastProvider.show(props);
    this.setState({ isMoreOptionVisible: !this.state.isMoreOptionVisible })
  }

  deleteHighlight(item) {
    var tempList = {};
    var hid = [];
    tempId.push(item.rangyId) // storing rangyId of highlights
    hid.push(item.id);
    tempList["articleId"] = articleId;
    tempList["articleType"] = articleType;
    tempList["source"] = "Highlight List";
    tempList["highlightId"] = hid;
    for (var i = 0; i < highlightItems.length; i++) {
      if (highlightItems[i].id === item.id) {
        highlightItems.splice(i, 1);
        colProvider.deleteArticleHighlight(tempList).subscribe(() => {
        });
        break;
      }

    }
    this.setState({ refresh: !this.state.refresh })
    this.setState({ isMoreOptionVisible: !this.state.isMoreOptionVisible })
  }

  renderEmpty = () => {
    return (
      <View>
        <EmptyScreen
          imagePath={imageJson.highlight_empty}
          Title={translate("HT_EMPTY")}
          Text={translate("HT_EMPTY_DATA1")}
        />
      </View>
    );
  }

  render() {

    return (
      <LinearGradient
        colors={colorUtils.LinearBg()}
        useAngle={true}
        angle={170}
        style={styles.mainContainer}
      >
        <StatusBar
          barStyle="dark-content"
        />
        <View style={styles.subContainer}>
          <FlatList
            bounces={highlightItems.length == 0 ? false : true}
            contentContainerStyle={highlightItems.length == 0 ? { justifyContent: 'center', height: "100%" } : { paddingTop: topPadding }}
            data={highlightItems}
            extraData={this.state.refresh}
            ListEmptyComponent={this.renderEmpty}
            renderItem={({ item }) =>
              <View style={styles.highlightItem}>
                <View style={styles.topContainer}>
                  <Text style={[CommonFontStyles.header2_semiBold, styles.titleText]}>{item.highlightText}</Text>
                  <TouchableOpacity activeOpacity={0.8} hitSlop={styles.hitSlop} onPress={() => {
                    this.setState({ itemHighLight: item })
                    this.setState({ isMoreOptionVisible: !this.state.isMoreOptionVisible })
                  }}>
                    <CustomIcon size={moderateScale(14)} name='icon-more-option-line' style={{ marginTop: moderateScale(4) }} />
                  </TouchableOpacity>
                </View>
                <View style={[styles.bottomContainer]}>
                  <Text style={[CommonFontStyles.body1, styles.bottomLeft]}>{item.timeAgo}</Text>
                </View>
              </View>
            }
          />
          <HeaderNavigation
            name={translate("ALL_HIGHTLIGHT")}
            navigation={() => {
              this.props.navigation.goBack()
            }}
            absolute={true}
          />
        </View>
        <Modal
          backdropOpacity={0.5}
          useNativeDriver={true}
          hideModalContentWhileAnimating={true}
          supportedOrientations={['portrait', 'landscape']}
          isVisible={this.state.isMoreOptionVisible}
          style={styles.popupMenuContainer}
          onBackButtonPress={() => { this.setState({ isMoreOptionVisible: false }) }}
          onBackdropPress={() => { this.setState({ isMoreOptionVisible: false }) }}>
          <View style={[styles.popupMenu]}>
            <View style={styles.bottomContainer}>
              <TouchableOpacity activeOpacity={0.5} style={styles.shareButton} onPress={() => { this.shareHighlight(this.state.itemHighLight) }}>
                <CustomIcons style={styles.buttonIcon} name={"icon-share-line"} />
              </TouchableOpacity>
              <TouchableOpacity activeOpacity={0.5} style={styles.copyButton} onPress={() => { this.copyHighlight(this.state.itemHighLight) }}>
                <CustomIcons style={styles.buttonIcon} name="icon-copy-line" />
              </TouchableOpacity>
              <TouchableOpacity activeOpacity={0.5} onPress={() => { this.deleteHighlight(this.state.itemHighLight) }}>
                <CustomIcons style={styles.buttonIcon} name="icon-delete-line" />
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
        {varProvider.isAiChatbotEnabled &&
          <View style={styles.aichatBotbottom}>
            <AIChatBotComponent />
          </View>
        }
      </LinearGradient>
    );
  }
}


