import React from 'react';
import { Text, View, TouchableOpacity, LayoutAnimation } from 'react-native';
import { CommonActions } from '@react-navigation/native';
import styles from '../styles/Profile';
import headerStyles from '../styles/Header';
import CustomIcons from '../components/CustomIcon';
import EmptyScreen from '../components/EmptyScreen';
import { translate } from '../locales/i18n';
import * as setProvider from '../utils/SetProvider';
import * as varProvider from '../utils/VarProvider';
import * as connection from '../utils/Connection';
import EStyleSheet from 'react-native-extended-stylesheet';
import * as analyticsProvider from '../utils/AnalyticsProvider';
import screenNames from '../config/screenNames';
import imageJson from '../config/imageJson';
import { CommonFontStyles } from '../fonts';
import LinearGradient from 'react-native-linear-gradient';
import ServicesForm from '../components/ServicesForm';
import HeaderNavigation from '../components/HeaderNavigation';
import * as colorUtils from '../utils/colorUtils';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';

var serviceList = [], refScreen;
export default class Services extends React.Component {

  constructor(props) {
    super(props);
    this.state = {
      refresh: false,
      noInternet: false,
      expandedone: false,
      expandArray: [],
      position: null
    };
    const { params } = this.props.route;
    refScreen = params.refScreen;
  }

  static navigationOptions = ({ navigation, route }) => {
    return {
      headerStyle: headerStyles.mainShadow,
      headerTitleStyle: headerStyles.title,
      headerTitleAlign: 'left',
      headerTitle: translate("SERVICE_REQUESTS"),
      headerTintColor: EStyleSheet.value("$iconOther"),
      headerShown: false,
      headerLeft: () =>
        <TouchableOpacity activeOpacity={0.5} style={headerStyles.leftButton} onPress={() => navigation.dispatch(CommonActions.goBack())}>
          <CustomIcons style={headerStyles.icon} name="icon_cancel" />
        </TouchableOpacity>
    }
  }

  componentDidMount() {
    connection.orientationLockForMobile();
    this.loadServices();
    varProvider.currentScreen = screenNames.Services;
    this.logScreenViewEvent(false);
  }

  componentWillUnmount() {
    this.logScreenViewEvent(true);
    varProvider.currentScreen = refScreen;
  }

  logScreenViewEvent(isNavigatingBack) {
    let screenViewJson = {
      "name": isNavigatingBack ? refScreen : screenNames.Services,
      "previous": isNavigatingBack ? screenNames.Services : refScreen
    };
    analyticsProvider.logAnalyticsJson("ScreenView", screenViewJson);
  }

  buttonCallback() {
    this.setState({
      noInternet: false
    });
    this.loadServices();
  }

  // to fetch services forms
  loadServices() {
    setProvider.getServiceList().subscribe((data) => {
      serviceList = [];

      for (var i = 0; i < data.length; i++) {
        var tempJson = data[i].webform.replace(/\r\n/g, "");
        serviceList.push({
          "id": data[i].id,
          "title": data[i].title,
          "description": data[i].description,
          "webForm": JSON.parse(tempJson),
          "createdAt": data[i].createdAt
        });
      }

      serviceList.sort(this.SortByName);
      var noInternet = false;
      if (!connection.isConnectedFun()) {
        if (serviceList.length == 0) {
          noInternet = true;
        }
      }

      this.setState({ refresh: !this.state.refresh, noInternet: noInternet })
    });
  }

  SortByName(a, b) {
    var aName = a.title.toLowerCase();
    var bName = b.title.toLowerCase();
    if (aName < bName)
      return -1;
    if (aName > bName)
      return 1;
    return 0;
  }

  toggleExpand(item) {
    this.setState({ position: item })
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    if (item == this.state.position) {
      this.setState({ position: null })
    }
  }

  render() {
    return (
      <LinearGradient style={styles.mainContainer} colors={colorUtils.LinearBg()} useAngle={true} angle={169}>
        <KeyboardAwareScrollView style={styles.mainContainer} contentContainerStyle={serviceList?.length == 0 && this.state.noInternet && { justifyContent: 'center', height: "100%" }} keyboardShouldPersistTaps="handled">
          {!this.state.noInternet &&
            <View style={[styles.sapceTopSetTabrequest]} keyboardShouldPersistTaps="handled">
              {serviceList.map((item, index) => (
                <View
                  style={styles.requestContainer}
                  key={item.id}
                  activeOpacity={0.9}
                >
                  <View key={item.id} style={serviceList.length - 1 === index ? styles.serviceInnerContainerFBrequest : styles.serviceInnerContainerrequest}>
                    <Text style={[CommonFontStyles.header1_bold, styles.settingsHeaderItemLeftrequest]}>{item.title}</Text>
                    <Text onPress={() => this.toggleExpand(index)} style={[CommonFontStyles.header3_regular, styles.showHideText]}>{this.state.position == index ? translate("HIDE") : translate("SHOW")}</Text>
                  </View>
                  {
                    this.state.position == index ?
                      <ServicesForm title={item.title} uuid={item.id} formData={item.webForm} />
                      : null
                  }

                </View>
              ))}
            </View>
          }
          {this.state.noInternet &&
            <View>
              <EmptyScreen
                imagePath={imageJson.no_internet}
                Title={translate("INTERNET_EMPTY")}
                Text={translate("INTERNET_EMPTY_DATA1")}
                isButton={true}
                buttonText={translate("SU_EMPTY")}
                buttonCallback={this.buttonCallback}
              />
            </View>
          }
        </KeyboardAwareScrollView>
        <HeaderNavigation
          name={translate("SERVICE_REQUESTS")}
          navigation={() => {
            this.props.navigation.goBack()
          }}
          absolute={true}
        />
      </LinearGradient>
    );
  }
}