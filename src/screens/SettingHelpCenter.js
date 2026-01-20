import React from 'react';
import { Text, View, TouchableOpacity, Platform } from 'react-native';
import styles from '../styles/Profile';
import { CommonActions } from '@react-navigation/native';
import CustomIcons from '../components/CustomIcon';
import EStyleSheet from 'react-native-extended-stylesheet';
import { translate } from '../locales/i18n';
import * as connection from '../utils/Connection';
import * as varProvider from '../utils/VarProvider';
import * as analyticsProvider from '../utils/AnalyticsProvider';
import * as toastProvider from '../utils/ToastProvider';
import screenNames from '../config/screenNames';
import headerStyles from '../styles/Header';

// UI component for setting items
const SettingTabs = ({ icon_name, text, icon_color, onPress, border, fullBorder, marginTopRequired, connected }) => (
    <View style={marginTopRequired ? styles.sapceTopSetTab : styles.setTab}>
        <TouchableOpacity activeOpacity={0.5} onPress={onPress}>
            <View style={styles.innerContainer}>
                <View>
                    <CustomIcons style={connected ? [styles.icons, { backgroundColor: icon_color }] : styles.iconsOffline} name={icon_name} />
                </View>
                <Text style={styles.settingsHeaderItemLeft}>{text}</Text>
                <CustomIcons style={styles.arrowIcon} name="icon_next_arrow_line" />
            </View>
        </TouchableOpacity>
        {border &&
            <View style={fullBorder ? styles.fullBorderItemContainer : styles.borderItemContainer}>
            </View>
        }
    </View>
);

var refScreen;

export default class SettingHelpcenter extends React.Component {

    constructor(props) {
        super(props);
        this.state = {
            refresh: false,
            isConnected: true,
        };

        const { params } = this.props.route;
        refScreen = params.refScreen;

        this.openPrivacyPolicy = this.openPrivacyPolicy.bind(this);
        this.openTermsOfService = this.openTermsOfService.bind(this);
        this.openGuides = this.openGuides.bind(this);
        this.openVpnInfo = this.openVpnInfo.bind(this);
        this.openHelpAndFeed = this.openHelpAndFeed.bind(this);
    }

    static navigationOptions = ({ navigation, route }) => {
        const { params } = route;
        return {
            tabBarVisible: false,
            headerStyle: headerStyles.mainShadow,
            headerTitleStyle: headerStyles.title,
            headerTitleAlign: 'left',
            title: translate("HELP_CENTER"),
            headerTintColor: EStyleSheet.value("$iconOther"),
            headerLeft: () =>
                <TouchableOpacity activeOpacity={0.5} style={headerStyles.leftButton} onPress={() => navigation.dispatch(CommonActions.goBack())}>
                    <CustomIcons style={headerStyles.icon} name="icon_cancel" />
                </TouchableOpacity>
        }
    }

    componentDidMount() {
        connection.orientationLockForMobile();
        this.setState({ isConnected: connection.isConnectedFun() ? true : false });
        varProvider.connectionObserver.subscribe(() => {
            this.setState({ isConnected: connection.isConnectedFun() ? true : false });
        });
        varProvider.currentScreen = screenNames.SettingHelpCenter;
        this.logScreenViewEvent(false);
    }

    componentWillUnmount() {
        this.logScreenViewEvent(true);
        varProvider.currentScreen = refScreen;
    }

    logScreenViewEvent(isNavigatingBack) {
        let screenViewJson = {
            "name": isNavigatingBack ? refScreen : screenNames.SettingHelpCenter,
            "previous": isNavigatingBack ? screenNames.SettingHelpCenter : refScreen
        };
        analyticsProvider.logAnalyticsJson("ScreenView", screenViewJson);
    }

    openPrivacyPolicy() {
        if (connection.isConnectedFun()) {
            const { navigate } = this.props.navigation;
            navigate('PrivacyPolicy', { isPrivacyPolicy: true, pageTitle: translate("PRIVACY_POLICY"), isModal: false, "refScreen": screenNames.SettingHelpCenter });
        } else {
            let props = {
                type1: toastProvider.TOAST_ERROR,
                title1: translate("PLEASE_CONNECT")
            }
            toastProvider.show(props);
        }
    }

    openTermsOfService() {
        if (connection.isConnectedFun()) {
            const { navigate } = this.props.navigation;
            navigate('PrivacyPolicy', { isPrivacyPolicy: false, pageTitle: translate("TERMS_SERVICES"), isModal: false, "refScreen": screenNames.SettingHelpCenter });
        } else {
            let props = {
                type1: toastProvider.TOAST_ERROR,
                title1: translate("PLEASE_CONNECT")
            }
            toastProvider.show(props);
        }
    }

    openGuides() {
        const { navigate } = this.props.navigation;
        navigate('TutorialGuide', { isModal: false, "refScreen": screenNames.SettingHelpCenter });
    }

    openVpnInfo() {
        if (connection.isConnectedFun()) {
            let shouldShowDNSSetting = (Platform.OS == 'android') && !varProvider.isVPNOptional;
            const { navigate } = this.props.navigation;
            navigate('VpnInfo', { isModal: false, "shouldShowDNSSetting": shouldShowDNSSetting, "refScreen": screenNames.SettingHelpCenter });
        } else {
            let props = {
                type1: toastProvider.TOAST_ERROR,
                title1: translate("PLEASE_CONNECT")
            }
            toastProvider.show(props);
        }
    }

    openHelpAndFeed() {
        if (connection.isConnectedFun()) {
            const { navigate } = this.props.navigation;
            navigate('Help', { "fromLogin": false, "isModal": false, "refScreen": screenNames.SettingHelpCenter });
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
            <View style={styles.mainContainer}>
                <View style={styles.settingsItemContainer}>
                    <View>
                        <SettingTabs icon_name="icon_help" text={translate("HELP_FEEDBACK")} icon_color="#6782FF" onPress={this.openHelpAndFeed} fullBorder={false} border={true} marginTopRequired={true} connected={connection.isConnectedFun()} />
                        <SettingTabs icon_name="icon_tutorial_guide" text={translate("TUTORIAL_GUIDE")} icon_color="#F66211" onPress={this.openGuides} fullBorder={false} border={true} connected={true} />
                        {varProvider.isVPNOptional != true &&
                            <SettingTabs icon_name="icon_vpn" text={translate("VPN_INFO")} icon_color="#43BEE2" onPress={this.openVpnInfo} fullBorder={true} border={true} connected={connection.isConnectedFun()} />
                        }
                        <SettingTabs icon_name="icon_privacy_policy" text={translate("PRIVACY_POLICY")} icon_color="#205EB3" onPress={this.openPrivacyPolicy} fullBorder={false} border={true} marginTopRequired={true} connected={connection.isConnectedFun()} />
                        <SettingTabs icon_name="icon_terms_of_service" text={translate("TERMS_SERVICES")} icon_color="#F8A200" onPress={this.openTermsOfService} fullBorder={true} border={true} connected={connection.isConnectedFun()} />
                    </View>
                </View>
            </View>
        );
    }
}
