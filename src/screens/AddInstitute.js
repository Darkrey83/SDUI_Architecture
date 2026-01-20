import React from 'react';
import { Keyboard, FlatList, Text, View, TouchableOpacity, TextInput } from 'react-native';
import { CommonActions } from '@react-navigation/native';
import styles from '../styles/AddInstitute';
import CustomIcons from '../components/CustomIcon';
import config from '../config/config';
import { translate } from '../locales/i18n';
import * as setProvider from '../utils/SetProvider';
import * as varProvider from '../utils/VarProvider';
import * as analyticsProvider from '../utils/AnalyticsProvider';
import screenNames from '../config/screenNames';
import { moderateScale } from '../utils/Scaling';
import * as connection from '../utils/Connection';
import EmptyScreen from '../components/EmptyScreen';
import AsyncStorage from '@react-native-async-storage/async-storage';
import imageJson from '../config/imageJson';
import * as toastProvider from '../utils/ToastProvider';
import LinearGradient from 'react-native-linear-gradient'
import HeaderNavigation from '../components/HeaderNavigation';
import LoadingView from '../utils/Loader';
import * as colorUtils from '../utils/colorUtils';

var universityList = [], cloneIt, userUniversityList;
var self, switchLoading = false, isSwitched;
var graphError;

export default class AddInstitute extends React.Component {
  constructor(props) {
    super(props);

    this.state = {
      refresh: false,
      clearSearch: false,
      universityLoading: true,
      errorLoading: false,
    };
    graphError = ""
    universityList = [];
    isSwitched = false;
    cloneIt = null;

    const { params } = this.props.route;
    userUniversityList = params.userUniversityList;
    this.props.navigation.setParams({ markDisable: true });
    this.submitInstitute = this.submitInstitute.bind(this);
    this.selectInstitute = this.selectInstitute.bind(this);
    this.getInstituteList = this.getInstituteList.bind(this);
    this.initUniversityList = this.initUniversityList.bind(this);
    this.buttonCallback = this.buttonCallback.bind(this);
    self = this;
  }

  componentDidMount() {
    this.getInstituteList();
    connection.orientationLockForMobile();
    AsyncStorage.getItem("email").then((value) => {
      if (value) {
        this.setState({ email: value, clearSearch: true });
      } else {
        this.setState({ clearSearch: false });
      }
    });

    varProvider.currentScreen = screenNames.AddInstitute;
    this.logScreenViewEvent(false);
  }

  componentWillUnmount() {
    this.logScreenViewEvent(true);
    varProvider.currentScreen = screenNames.MyInstitutes;
  }

  // screenview analytics event
  logScreenViewEvent(isNavigatingBack) {
    let screenViewJson = {
      "name": isNavigatingBack ? screenNames.MyInstitutes : screenNames.AddInstitute,
      "previous": isNavigatingBack ? screenNames.AddInstitute : screenNames.MyInstitutes
    };
    analyticsProvider.logAnalyticsJson("ScreenView", screenViewJson);
  }

  buttonCallback() {
    this.initUniversityList();
  }

  initUniversityList() {
    graphError = ""
    this.setState({
      universityLoading: true,
      errorLoading: false,
    });

    this.getInstituteList();
  }

  getInstituteList() {
    setProvider.getUniversityListGraph().then((data) => {
      universityList = [];
      var userUniversityId = [];
      for (var j = 0; j < userUniversityList.length; j++) {
        userUniversityId.push(userUniversityList[j].id);
      }

      for (var i = 0; i < data.length; i++) {
        if (userUniversityId.indexOf(data[i].id) == -1) {
          universityList.push({
            "id": data[i].id,
            "title": data[i].instituteName,
            "selected": false,
          });
        }
      }
      graphError = ""
      this.setState({ refresh: !this.state.refresh, universityLoading: false, errorLoading: false });
    }).catch((error) => {
      connection.getGraphError(error).then((data) => {
        graphError = data
        this.setState({ universityLoading: false, errorLoading: true });
      })
    });
  }

  submitInstitute() {
    if (!switchLoading && !isSwitched) {
      isSwitched = false;
      if (config.emailRegex.test(this.state.email)) {
        if (cloneIt) {
          switchLoading = true;
          var tempJson = {
            "emailId": this.state.email,
            "instituteId": cloneIt.id
          };
          setProvider.switchInstituteGraph(tempJson, false).then((data) => {
            // console.log("switch institute successfull");
            switchLoading = false;
            isSwitched = true;
            let props = {
              type1: toastProvider.TOAST_INFO,
              title1: translate("SWITCH_INSTITUTE_SUCCESS")
            }
            toastProvider.show(props);
            var tempItem = {
              "id": cloneIt.id,
              "instituteName": cloneIt.title,
              "userStatus": data["userStatus"],
              "userId": data["id"],
              "email": this.state.email
            };

            this.props.route.params.callbackSwitch(tempItem);

            Keyboard.dismiss();
            this.props.navigation.dispatch(CommonActions.goBack());
          }).catch((err) => {
            // console.log("switch institute error");
            switchLoading = false;
            if (err["msgId"] == "SWITCHINSTITUTE_REVOKED" || err["msgId"] == "SWITCHINSTITUTE_BLOCKED_ARCHIVED") {
              let props = {
                type1: toastProvider.TOAST_ERROR,
                title1: err["msg"]
              }
              toastProvider.show(props);
            } else {
              let props = {
                type1: toastProvider.TOAST_ERROR,
                title1: translate("SWITCH_INSTITUTE_FAIL")
              }
              toastProvider.show(props);
            }
          });

        }
        else {
          let props = {
            type1: toastProvider.TOAST_INFO,
            title1: translate("SELECT_INSTITUTE")
          }
          toastProvider.show(props);
        }
      } else {
        let props = {
          type1: toastProvider.TOAST_ERROR,
          title1: translate("EMAIL_NOT_VALID")
        }
        toastProvider.show(props);
      }
    }
  }

  selectInstitute(item) {
    for (var i = 0; i < universityList.length; i++) {
      universityList[i].selected = false;
    }
    item.selected = true;
    cloneIt = item;
    this.props.navigation.setParams({ markDisable: false });
    this.setState({ refresh: !this.state.refresh });
  }

  getSearchText(text) {
    if (text) {
      this.setState({ email: text });
      if (text.length != 0) {
        this.setState({ clearSearch: true })
      }
    }
    else {
      this.setState({ email: "" });
      this.setState({ clearSearch: false })
    }
  }

  renderEmpty = () => {
    return (
      <View>
        {this.state.errorLoading &&
          <View>
            <EmptyScreen
              imagePath={graphError && graphError.success == undefined ? imageJson.httpError_img : imageJson.something_wrong_here}
              Title={graphError ? graphError.shortDesc : translate("TECHNICAL_EMPTY")}
              Text={graphError ? graphError.desc : translate("TECHNICAL_EMPTY_DATA1")}
              isButton={true}
              buttonText={translate("SU_EMPTY")}
              buttonCallback={this.buttonCallback}
            />
          </View>
        }
      </View>
    );
  }

  render() {

    return (
      <LinearGradient style={styles.mainContainer} colors={colorUtils.LinearBg()} useAngle={true} angle={169}>
        <View style={styles.innerContiner}>
          {!this.state.universityLoading && !this.state.errorLoading &&
            <View>
              <View style={styles.mainTitleContainer}>
                <Text style={styles.mainTitleText}>{translate("LOGIN_TO_INSTITUTE")}</Text>
              </View>
              <View style={styles.iconInput}>
                <View style={styles.iconContainer}>
                  <Text style={{ fontWeight: 'bold', alignSelf: 'center', color: "#333", fontSize: 18 }}>@</Text>
                </View>
                <TextInput style={styles.emailInput}
                  autoCapitalize="none"
                  ref="insEmail"
                  onSubmitEditing={() => { this.submitInstitute() }}
                  disableFullscreenUI={true}
                  autoCorrect={false}
                  keyboardType='email-address'
                  returnKeyType="go"
                  placeholder={translate("RP_EMAIL")}
                  onChangeText={(text) => { this.getSearchText(text); }}
                  underlineColorAndroid="transparent"
                  value={this.state.email}
                  onFocus={() => {
                    this.setState({ insEmailFocused: true });
                  }}
                  onBlur={() => { }}
                />
                {this.state.clearSearch &&
                  <TouchableOpacity activeOpacity={0.5} style={{ justifyContent: "center", marginRight: moderateScale(8, 0.3) }} onPress={() => { this.getSearchText() }}>
                    <CustomIcons style={{ color: "#777", padding: moderateScale(4, 0.3), fontSize: moderateScale(18, 0.3) }} name="icon-cross-circle" />
                  </TouchableOpacity>
                }
              </View>

              <View style={styles.instituteList}>
                <Text style={styles.instituteListText}>{translate("INSTITUTE_LIST").toUpperCase()}</Text>
              </View>
            </View>
          }

          <View style={{ flex: 1 }}>
            {this.state.universityLoading &&
              <View style={styles.loadingView}>
                <LoadingView />
              </View>
            }

            <FlatList
              bounces={universityList.length == 0 ? false : true}
              contentContainerStyle={universityList.length == 0 && { justifyContent: 'center', height: "100%" }}
              data={universityList}
              extraData={this.state.refresh}
              ListEmptyComponent={this.renderEmpty}
              renderItem={({ item }) =>
                <TouchableOpacity activeOpacity={0.5} onPress={() => { this.selectInstitute(item) }} style={styles.instituteItem}>
                  <Text style={[styles.instituteName, item.selected && styles.selectedInstituteName]}>{item.title}</Text>
                  {item.selected &&
                    <CustomIcons style={styles.selectedIcon} name="icon-correct-circle-fill" />
                  }
                </TouchableOpacity>
              }
            />
          </View>
        </View>
        <HeaderNavigation
          name={translate("ADD_NEW_INSTITUTE")}
          navigation={() => {
            this.props.navigation.goBack()
          }}
          absolute={true}
          isRightButton={true}
          onRightOnPress={() => { this.submitInstitute() }}
          rightIconName={"icon-forward-line"}
        />
      </LinearGradient>
    );
  }


}


