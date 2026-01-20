import React from 'react';
import { View } from 'react-native';
import * as analyticsProvider from '../utils/AnalyticsProvider';
import * as varProvider from '../utils/VarProvider';
import screenNames from '../config/screenNames';
import styles from '../styles/Help';
import LinearGradient from 'react-native-linear-gradient';
import EStyleSheet from 'react-native-extended-stylesheet';
import { TransitionPresets } from '@react-navigation/stack';
import EmptyScreen from '../components/EmptyScreen';
import imageJson from '../config/imageJson';
import { translate } from '../locales/i18n';
import * as apiProvider from "../utils/ApiProvider";
import { posthogAsync } from '../config/posthog'
import env from 'react-native-config';
import * as connection from '../utils/Connection';

var refScreen, data, checkIfMaintenanceObserver;
export default class Maintenance extends React.Component {
    constructor(props) {
        super(props);
        this.props.navigation.setOptions({
            ...TransitionPresets.ScaleFromCenterAndroid,
        });
        const { params } = this.props.route;
        refScreen = params.refScreen;
        try {
            data = posthogAsync?.getFeatureFlagPayload(env.MAINTAINANCE_FLAG)
            const language = apiProvider.getLocales();
            const message = (data.message ? data.message : '');
            if (message && message != '') {
                const title = message[language] ? message[language] : message['en'];
                msg = title;
            } else {
                msg = "";
            }
        } catch (error) {
            msg = "";
        }
    }

    componentDidMount() {
        connection.orientationLockForMobile();
        checkIfMaintenanceObserver = varProvider.checkIfMaintenanceEnabled.subscribe((data) => {
            if (!data.isMaintenance) {
                this.props.navigation.goBack()
            }
        })
        varProvider.currentScreen = screenNames.Maintenance;
        this.logScreenViewEvent(false);
    }

    componentWillUnmount() {
        this.logScreenViewEvent(true);
        checkIfMaintenanceObserver.unsubscribe();
        varProvider.currentScreen = refScreen;
    }

    logScreenViewEvent(isNavigatingBack) {
        let screenViewJson = {
            "name": isNavigatingBack ? refScreen : screenNames.Maintenance,
            "previous": isNavigatingBack ? screenNames.Maintenance : refScreen
        };
        analyticsProvider.logAnalyticsJson("ScreenView", screenViewJson);
    }


    render() {
        return (
            <LinearGradient style={styles.mainContainer} colors={[EStyleSheet.value("$headerBottom"), EStyleSheet.value("$headerTop")]} useAngle={true} angle={169}>
                <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                    <EmptyScreen
                        shouldCenter={true}
                        imagePath={imageJson.maintenance}
                        Title={translate('MAINTENANCE')}
                        Text={msg ? msg : translate("MAINTENANCE_MSG")}
                    />
                </View>
            </LinearGradient>
        );
    }

}