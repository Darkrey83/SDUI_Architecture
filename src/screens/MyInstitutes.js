import React from 'react';
import { FlatList, Text, View, TouchableOpacity, ActivityIndicator, Platform } from 'react-native';
import Modal from 'react-native-modal';
import styles from '../styles/MyInstitutes';
import CustomIcons from '../components/CustomIcon';
import EStyleSheet from 'react-native-extended-stylesheet';
import { translate } from '../locales/i18n';
import * as setProvider from '../utils/SetProvider';
import * as connection from '../utils/Connection';
import * as varProvider from '../utils/VarProvider';
import * as insProvider from '../utils/InsProvider';
import * as conProvider from '../utils/ConProvider';
import * as apiProvider from '../utils/ApiProvider';
import * as analyticsProvider from '../utils/AnalyticsProvider';
import * as toastProvider from '../utils/ToastProvider';
import AsyncStorage from '@react-native-async-storage/async-storage';
import screenNames from '../config/screenNames';
import VerifyEmail from '../components/VerifyEmail';
import LinearGradient from 'react-native-linear-gradient'
import HeaderNavigation from '../components/HeaderNavigation';
import { posthogAsync } from '../config/posthog';
import * as sduiDataProvider from '../utils/SDUIDataProvider';
import * as MD5 from '../utils/MD5';
import * as colorUtils from '../utils/colorUtils';
import * as  homeProvider from '../utils/HomeProvider';
import DeviceInfo from 'react-native-device-info';
import env from 'react-native-config'
import ReloadSDUI from './ReloadSDUI';
import { Notifications } from 'react-native-notifications';
import * as chatBotProvider from '../utils/ChatBotProvider';
import AIChatBotComponent from '../components/AIChatBotComponent';

var userUniversityList = [];
var switchLoading = false, modalObserver, sduiObserver;

export default class MyInstitutes extends React.Component {

  constructor(props) {
    super(props);
    this.state = {
      refresh: false,
      universityLoading: true,
      isConnected: true,
      verifyingEmail: false,
      verificationModal: false,
      isSecondVerification: false,
      shakeAnimation: false,
      reloadSDUI: false
    };
    const { params } = this.props.route;
    userUniversityList = params.userUniversityList;

    this.addInstitute = this.addInstitute.bind(this);
    this.switchInstitute = this.switchInstitute.bind(this);
    this.callbackSwitch = this.callbackSwitch.bind(this);
  }


  componentDidMount() {
    connection.orientationLockForMobile();
    this.setState({ isConnected: connection.isConnectedFun() ? true : false });

    varProvider.connectionObserver.subscribe(() => {
      this.setState({ isConnected: connection.isConnectedFun() ? true : false });
    });

    modalObserver = varProvider.modalClosedObserver.subscribe((data) => {
      if (varProvider.currentScreen === screenNames.MyInstitutes && data.other) {
        if (this.state.verificationModal || this.state.switchLoading) {
          this.setState({ verificationModal: false, switchLoading: false });
        }
        if (varProvider.modalClosedObserver) {
          let resJson = {
            "home": true,
            "other": false,
            "screen": screenNames.MyInstitutes,
          }
          varProvider.modalClosedObserver.next(resJson);
        }
      }
    });
    varProvider.currentScreen = screenNames.MyInstitutes;
    this.logScreenViewEvent(false);
    this.getLocalUserProfile();
  }

  componentWillUnmount() {
    modalObserver.unsubscribe();
    this.logScreenViewEvent(true);
    varProvider.currentScreen = screenNames.Settings;
  }

  logScreenViewEvent(isNavigatingBack) {
    let screenViewJson = {
      "name": isNavigatingBack ? screenNames.Settings : screenNames.MyInstitutes,
      "previous": isNavigatingBack ? screenNames.MyInstitutes : screenNames.Settings
    };
    analyticsProvider.logAnalyticsJson("ScreenView", screenViewJson);
  }

  getLocalUserProfile() {
    AsyncStorage.multiGet(["firstName", "lastName", "email", "userStatus", "instituteId", "instituteName", "allowedSwitch"]).then((data) => {
      var firstName = data[0][1] ? data[0][1] : "";
      var lastName = data[1][1] ? data[1][1] : "";
      var initials = firstName.charAt(0).toUpperCase() + lastName.charAt(0).toUpperCase();
      var instituteId = data[4][1];
      var instituteName = data[5][1];
      var emailId = data[2][1] ? data[2][1] : "";
      var allowedSwitch = data[6][1] ? data[6][1] : "NONE";
      var canSwitchInstitute = (allowedSwitch == "CAN_SWITCH" || allowedSwitch == "CAN_ADD_N_SWITCH");
      var canAddInstitute = (allowedSwitch == "CAN_ADD_N_SWITCH");
      varProvider.currentInstituteId = instituteId;
      this.setState({
        "firstName": firstName,
        "lastName": lastName,
        "email": emailId,
        "userStatus": data[3][1],
        "instituteId": instituteId,
        "instituteName": instituteName,
        "initials": initials,
        "canSwitchInstitute": canSwitchInstitute,
        "canAddInstitute": canAddInstitute,
        refresh: !this.state.refresh
      });
      this.props.navigation.setParams({ canAddInstitute: this.state.canAddInstitute });
      this.props.route.params.callbackMyInstitute();
    });
  }

  //when user adds and switches to new institute, update university list here
  callbackSwitch(item) {
    for (var i = 0; i < userUniversityList.length; i++) {
      userUniversityList[i].selected = false;
    }

    userUniversityList.push({
      "id": item.id,
      "instituteName": item.instituteName,
      "selected": true,
      "userStatus": item.userStatus,
      "email": item.email,
      "userId": item.userId
    });

    userUniversityList.sort(this.SortByName);

    this.setState({ refresh: !this.state.refresh });

    this.startProcess()
  }

  SortByName(a, b) {
    var aName = a.instituteName.toLowerCase();
    var bName = b.instituteName.toLowerCase();
    if (aName < bName)
      return -1;
    if (aName > bName)
      return 1;
    return 0;
  }


  closeVerificationModal = () => {
    this.getLocalUserProfile();
    this.setState({ verificationModal: false, verifyingEmail: false });
  }

  //when continue button clicked on verification modal  
  onVerificationModal = () => {
    this.setState({ verifyingEmail: true })
    if (connection.isConnectedFun()) {
      insProvider.getUserProfile().then(() => {
        // console.log("get user profile success");
        AsyncStorage.getItem("verifyEmail").then((isVerified) => {
          if (isVerified === "true") {
            this.closeVerificationModal();
          }
          else {
            //email is not verified but verification mail is already sent
            this.setState({ shakeAnimation: true, isSecondVerification: true, verifyingEmail: false });
          }
        });
      }).catch((error) => {
      });
    } else {
      //no internet. so, display message that interent is not connected
    }
  }

  startProcess = () => {
    sduiObserver = varProvider.sduiObserver.subscribe(() => {
      this.setState({ reloadSDUI: false })
      sduiObserver?.unsubscribe();
    })
    if (connection.isConnectedFun()) {
      insProvider.getUserProfile().then(async () => {
        this.setState({ reloadSDUI: true })
        sduiDataProvider.checkSDUIJson(true, true);
        const tokenInfo = conProvider.parseJwt(varProvider.lastToken);
        let userCatDetails = JSON.parse(varProvider.userCategory);
        userCatDetails = userCatDetails.map((ele) => {
          return ele?.masterCat?.name;
        });
        userCatDetails = userCatDetails.filter((value, index, self) => {
          return self.indexOf(value) === index;
        });
        posthogAsync.identify(tokenInfo.uId, {
          email: tokenInfo.uId,
          uId: tokenInfo.uId,
          aId: tokenInfo.aId,
          ucId: tokenInfo.catId,
          masterUserCat: userCatDetails,
          instituteId: tokenInfo.instId,
          instituteCountry: varProvider.currentCountry,
          sessionId: MD5.MD5(varProvider.lastToken),
          deviceId: await DeviceInfo.getUniqueId(),
          environment: env.ENVIRONMENT,
          languageCode: apiProvider.getLocales(),
          platform: "mobile"
        })
        // console.log("get user profile success");
        AsyncStorage.getItem("verifyEmail").then((isVerified) => {
          AsyncStorage.getItem("email").then((email) => {
            this.setState({ emailValue: email })
            if (isVerified === "true") {
              this.getLocalUserProfile();
            }
            else {
              //email is not verified so send the verification mail and display appropriate screen
              if (varProvider.currentScreen !== screenNames.SimpleBrowserView)
                this.startVerificationMailProcess();
            }
          });
        });
        var remoteJson = await homeProvider.checkArticleNotifierInstituteAccess();
        if (remoteJson?.data) {
          var remoteJsonPref = await homeProvider.getUserArticleNotifierPreference();
        }
      }).catch((error) => {
        sduiObserver?.unsubscribe();
      });
    }
  }

  //send the verification mail and display appropriate screen
  startVerificationMailProcess = () => {
    this.setState({
      verificationModal: true
    });
    this.sendVerificationMail();
  }

  sendVerificationMail = () => {
    insProvider.sendVerificationMail().then((data) => {
      let props = {
        IsBottomOffset: true,
        type1: toastProvider.TOAST_SUCCESS,
        title1: translate("VERIFICATION_MAIL_SENT")
      }
      toastProvider.show(props);
    }).catch((err) => {
      let props = {
        type1: toastProvider.TOAST_ERROR,
        title1: translate("REQUEST_FAILED")
      }
      toastProvider.show(props);
    });
  }

  // select and switch to another institute from the list
  switchInstitute(item) {
    if (!switchLoading) {
      if (connection.isConnectedFun()) {
        let instituteEmail = item.email ? item.email : this.state.email;
        var newInstituteId = item.id;
        var newUserId = item.userId;
        var tempJson = {
          "emailId": instituteEmail,
          "instituteId": newInstituteId
        };
        this.setState({ switchLoading: true });
        switchLoading = true;
        setProvider.switchInstituteGraph(tempJson, false).then(() => {
          this.setState({ switchLoading: false });
          switchLoading = false;
          let props = {
            type1: toastProvider.TOAST_SUCCESS,
            title1: translate("SWITCH_INSTITUTE_SUCCESS")
          }
          toastProvider.show(props);

          for (var i = 0; i < userUniversityList.length; i++) {
            if (newUserId == userUniversityList[i].userId) {
              userUniversityList[i].selected = true;
            } else {
              userUniversityList[i].selected = false;
            }
          }
          this.setState({ refresh: !this.state.refresh });
          varProvider.onBoardingHomeGuideVar = [];
          varProvider.homePopups = [];
          varProvider.vpnDefaultStatus = null;
          varProvider.allowUserstoManageValue = false;
          varProvider.PPAConfig = null;
          varProvider.domainExceedStore = [];
          Notifications.removeAllDeliveredNotifications()
          chatBotProvider.resetErrorCounters();
          this.startProcess();
        }).catch((err) => {
          this.setState({ switchLoading: false });
          switchLoading = false;
          if (err["msgId"] == "SWITCHINSTITUTE_REVOKED" || err["msgId"] == "SWITCHINSTITUTE_BLOCKED_ARCHIVED") {
            let props = {
              type1: toastProvider.TOAST_SUCCESS,
              title1: err["msg"]
            }
            toastProvider.show(props);
          } else {
            let props = {
              type1: toastProvider.TOAST_SUCCESS,
              title1: translate("SWITCH_INSTITUTE_FAIL")
            }
            toastProvider.show(props);
          }
        });
      } else {
        let props = {
          type1: toastProvider.TOAST_ERROR,
          title1: translate("PLEASE_CONNECT")
        }
        toastProvider.show(props);
      }
    }
  }

  addInstitute() {
    if (connection.isConnectedFun()) {
      const { navigate } = this.props.navigation;
      navigate('AddInstitute', { "userUniversityList": userUniversityList, "callbackSwitch": this.callbackSwitch });
    }
    else {
      let props = {
        type1: toastProvider.TOAST_ERROR,
        title1: translate("PLEASE_CONNECT")
      }
      toastProvider.show(props);
    }
  }

  renderEmpty = () => {
    return (
      <View style={styles.noInstituteView}>
        {!this.state.universityLoading &&
          <Text style={styles.noInstituteText}>{translate("USER_ACCOUNT_EXPIRED_ERROR_TITLE", { instituteName: varProvider.currentInstituteName }) + " " + translate("USER_ACCOUNT_EXPIRED_E_RESOURCE_ERROR_DESCRIPTION")}</Text>
        }
      </View>
    );
  }

  render() {
    return (
      <LinearGradient style={styles.mainContainer} colors={colorUtils.LinearBg()} useAngle={true} angle={169}>
        <View style={styles.profileContainer}>
          <FlatList
            bounces={false}
            data={userUniversityList}
            contentContainerStyle={styles.containerStyle}
            ref="myList"
            extraData={this.state.refresh}
            ListEmptyComponent={this.renderEmpty}
            renderItem={({ item, index }) =>
              <TouchableOpacity activeOpacity={0.5} disabled={!this.state.canSwitchInstitute} onPress={() => { this.switchInstitute(item) }} style={[styles.instituteItem, index == userUniversityList.length - 1 && styles.lastInstituteItem]}>
                <View style={styles.instituteItemLeft}>
                  <View>
                    <Text style={[this.state.isConnected ? styles.instituteName : styles.instituteNameOffline, item.selected && styles.selInstituteName]}>{item.instituteName}</Text>
                  </View>
                  <View>
                    <Text style={this.state.isConnected ? styles.userStatus : styles.userStatusOffline}>{translate("STATUS")}: {item.userStatus}</Text>
                  </View>
                </View>
                <View style={styles.instituteItemRight}>
                  {userUniversityList.length > 1 && item.selected &&
                    <CustomIcons style={this.state.isConnected ? styles.selectedIcon : styles.selectedIconOffline} name="icon-correct-circle-fill" />
                  }
                </View>
              </TouchableOpacity>
            }
          />
        </View>

        <ReloadSDUI isVisible={this.state.reloadSDUI} />
        <VerifyEmail verificationModal={this.state.verificationModal} shakeAnimation={this.state.shakeAnimation} emailValue={this.state.emailValue} isSecondVerification={this.state.isSecondVerification} verifyingEmail={this.state.verifyingEmail} onVerificationModal={this.onVerificationModal} sendVerificationMail={this.sendVerificationMail} />

        <Modal
          animationIn="zoomInUp"
          animationOut="zoomOut"
          backdropOpacity={0.5}
          useNativeDriver={true}
          hideModalContentWhileAnimating={true}
          supportedOrientations={['portrait', 'landscape']}
          isVisible={this.state.switchLoading}
        >
          <View style={styles.switchLoadingView}>
            <ActivityIndicator size='large' color={Platform.OS === 'android' ? EStyleSheet.value("$skyBlue") : EStyleSheet.value("$text5")} />
          </View>
        </Modal>
        <HeaderNavigation
          name={translate("MY_INSTITUTE")}
          navigation={() => {
            this.props.navigation.goBack()
          }}
          absolute={true}
          isRightButton={this.state.canAddInstitute}
          onRightOnPress={() => {
            this.addInstitute()
          }}
          rightIconName={"icon-add-tag"}
        />
        {varProvider.isAiChatbotEnabled &&
          <View style={styles.aichatBotbottom}>
            <AIChatBotComponent />
          </View>
        }
      </LinearGradient>
    );
  }
}