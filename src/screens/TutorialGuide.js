import React from 'react';
import { ScrollView, Text, View, TouchableOpacity } from 'react-native';
import { CommonActions } from '@react-navigation/native';
import styles from '../styles/Profile';
import headerStyles from '../styles/Header';
import CustomIcons from '../components/CustomIcon';
import { translate } from '../locales/i18n';
import * as varProvider from '../utils/VarProvider';
import EStyleSheet from 'react-native-extended-stylesheet';
import * as analyticsProvider from '../utils/AnalyticsProvider';
import * as connection from '../utils/Connection';
import screenNames from '../config/screenNames';
import GuideView from '../components/GuideView';
import guideImageJson from '../config/guideImageJson';
import { CommonFontStyles } from '../fonts/index'
import LinearGradient from 'react-native-linear-gradient';
import HeaderNavigation from '../components/HeaderNavigation';
import * as colorUtils from '../utils/colorUtils';
import { moderateScale } from '../utils/Scaling';

// array to populate tutorial guides
var guidesScreen = [
    { screen: "Home", title: translate("HOME_GUIDE") },
    { screen: "eResources", title: translate("ERESOURCES_GUIDE") },
    { screen: "Collections", title: translate("COLLECTIONS_GUIDE") },
    { screen: "Setting", title: translate("SETTING_GUIDE") },
    { screen: "ArticleView", title: translate("ARTICLE_VIEW_GUIDE") },
    { screen: "BrowserView", title: translate("INAPPBROWSER_GUIDE") }
];
var modalObserver, refScreen;
export default class TutorialGuide extends React.Component {

    constructor(props) {
        super(props);
        this.state = {
            refresh: false,
            showGuide: false,
            forScreen: ""
        };

        const { params } = this.props.route;
        refScreen = params.refScreen;
    }

    static navigationOptions = ({ navigation, route }) => {
        return {
            headerStyle: headerStyles.mainShadow,
            headerTitleStyle: headerStyles.title,
            headerTitle: translate("TUTORIAL_GUIDE"),
            headerTitleAlign: 'left',
            headerShown: false,
            headerTintColor: EStyleSheet.value("$iconOther"),
            headerLeft: () =>
                <TouchableOpacity activeOpacity={0.5} style={headerStyles.leftButton} onPress={() => navigation.dispatch(CommonActions.goBack())}>
                    <CustomIcons style={headerStyles.icon} name="icon_back_arrow" />
                </TouchableOpacity>
        }
    }

    componentDidMount() {
        connection.orientationLockForMobile();
        varProvider.currentScreen = screenNames.TutorialGuide;
        this.logScreenViewEvent(false);
        modalObserver = varProvider.modalClosedObserver.subscribe((data) => {
            if (varProvider.currentScreen === screenNames.TutorialGuide && data.other) {
                if (this.state.showGuide) {
                    this.setState({
                        showGuide: false
                    });
                }
                if (varProvider.modalClosedObserver) {
                    let resJson = {
                        "home": true,
                        "other": false,
                        "screen": screenNames.TutorialGuide,
                    }
                    varProvider.modalClosedObserver.next(resJson);
                }
            }
        })
    }

    componentWillUnmount() {
        modalObserver.unsubscribe();
        this.logScreenViewEvent(true);
        varProvider.currentScreen = refScreen;
    }

    logScreenViewEvent(isNavigatingBack) {
        let screenViewJson = {
            "name": isNavigatingBack ? refScreen : screenNames.TutorialGuide,
            "previous": isNavigatingBack ? screenNames.TutorialGuide : refScreen
        };
        analyticsProvider.logAnalyticsJson("ScreenView", screenViewJson);
    }

    openTutorialGuide = (name) => {
        this.setState({ showGuide: true, forScreen: name })
    }

    closeGuide = () => {
        this.setState({ showGuide: false, forScreen: "" })
    }

    render() {
        return (
            <LinearGradient style={styles.mainContainer} colors={colorUtils.LinearBg()} useAngle={true} angle={169}>
                <View style={styles.mainContainer}>
                    <ScrollView contentContainerStyle={guidesScreen.length == 0 && this.state.noInternet && { justifyContent: 'center', height: "100%" }}>
                        <ScrollView style={styles.sapceTopSetTabHelp}>
                            {guidesScreen.map((item, index) =>
                            (
                                <View key={item.screen} >
                                    <TouchableOpacity activeOpacity={0.8} onPress={() => { this.openTutorialGuide(item.screen) }} style={guidesScreen.length - 1 === index ? styles.serviceInnerContainerFBhelp : styles.serviceInnerContainerhelp}>
                                        <CustomIcons style={styles.arrowIcon}
                                            size={moderateScale(12)}
                                            name={item.title == "Home" ? "icon-home-line" :
                                                item.title == "eResources" ? "icon-eresources-line" :
                                                    item.title == "Collections" ? "icon-collections-line" :
                                                        item.title == "Setting" ? "icon-settings-line" :
                                                            item.title == "Article View" ? "icon-eye-line" :
                                                                item.title == "In-App Browser" ? "icon-globe-line" : null
                                            } />
                                        <Text style={[styles.settingsHeaderItemLefthelp, CommonFontStyles.header2_semiBold]}>{item.title}</Text>
                                        <CustomIcons style={styles.arrowIcon} name="icon-right-line" />
                                    </TouchableOpacity>
                                </View>
                            ))}
                        </ScrollView>
                        {
                            this.state.forScreen !== "" &&
                            <GuideView
                                slides={guideImageJson[this.state.forScreen]}
                                screen={this.state.forScreen}
                                showGuide={this.state.showGuide}
                                closeGuide={this.closeGuide}
                                accessfrom={"helpCenter"} />
                        }
                    </ScrollView>
                </View>
                <HeaderNavigation
                    name={translate("TUTORIAL_GUIDE")}
                    navigation={() => {
                        this.props.navigation.goBack()
                    }}
                    absolute={true}
                />
            </LinearGradient>
        );
    }
}