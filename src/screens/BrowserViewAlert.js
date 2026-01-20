import { View, Text } from 'react-native'
import React, { useEffect, useState } from 'react'
import styles from '../styles/BrowserViewAlert'
import { CommonFontStyles } from '../fonts';
import { translate } from '../locales/i18n';
import CustomIcon from '../components/CustomIcon';
import { moderateScale } from '../utils/Scaling';
import AppButton from '../components/UtilsButton/AppButton';
import * as analyticsProvider from '../utils/AnalyticsProvider'
import * as timeCheckProvider from '../utils/TimeCheckProvider'
import * as varProvider from '../utils/VarProvider'
import AsyncStorage from '@react-native-async-storage/async-storage';
import EStyleSheet from 'react-native-extended-stylesheet';
import ReactNativeModal from 'react-native-modal'
import posthogEvents from '../config/posthogEvents';
import screenNames from '../config/screenNames';
import * as connection from '../utils/Connection';

const BrowserViewAlert = (props) => {
    const { params } = props.route;
    const callBackOpenBrowser = params.callBackOpenBrowser;
    const refScreen = params.refScreen;
    const [modalDismiss, setModalDismiss] = useState(false);

    useEffect(() => {
        setModalDismiss(true);
        logScreenViewEvent(false);
        connection.orientationLockForMobile();
        return () => {
            logScreenViewEvent(true)
        }
    }, [])

    const goBack = () => {
        setModalDismiss(false)
        setTimeout(() => { props.navigation.goBack() }, 400);
        props.closeCallbackForActiveModal
    }

    function logScreenViewEvent(isNavigatingBack) {
        let screenViewJson = {
            "name": isNavigatingBack ? refScreen : screenNames.BrowserViewAlert,
            "previous": isNavigatingBack ? screenNames.BrowserViewAlert : refScreen
        };
        analyticsProvider.logAnalyticsJson("ScreenView", screenViewJson);
    }

    const halfModalReturnCallback = (type) => {
        setModalDismiss(false);
        props.navigation.goBack();
        let posthogType;
        if (type == translate("DONT_SHOW_AGAIN")) {
            AsyncStorage.setItem("halfAlertViewShown", JSON.stringify(true));
            varProvider.halfAlertViewShown = true;
            posthogType = "Don't show again";
        } else {
            AsyncStorage.setItem("halfAlertViewShown", JSON.stringify(false));
            varProvider.halfAlertViewShown = false;
            timeCheckProvider.storeTimestampForBottomModal();
            varProvider.checkIf24HoursPassed = false;
            posthogType = "I know";
        }
        let postHogJson = { "type": posthogType };
        callBackOpenBrowser(postHogJson);
        analyticsProvider.logPosthogAnalyticsJson(posthogEvents.ExternalRedirection, postHogJson);
    }

    return (
        <ReactNativeModal
            avoidKeyboard
            statusBarTranslucent={true}
            backdropOpacity={0.5}
            useNativeDriver={true}
            hideModalContentWhileAnimating={true}
            supportedOrientations={['portrait', 'landscape']}
            isVisible={modalDismiss}
            style={styles.popupMenuContainer}
            onBackButtonPress={goBack}
            onBackdropPress={goBack}>
            <View style={styles.popupMenu}>
                <View style={styles.rowCenter}>
                    <CustomIcon style={styles.icon} size={moderateScale(18)} name="icon-error-line" />
                    <Text style={[CommonFontStyles.subTitle1_bold, styles.headerTitle]}>{translate("BROWSERVIEW_ALERT_TITLE")}</Text>
                </View>
                <Text style={[CommonFontStyles.subTitle2_medium, styles.title]}>{translate("BROWSERVIEW_ALERT_DESC_NEW")}</Text>
                <View style={styles.bottomBtnView}>
                    <AppButton
                        onPress={() => halfModalReturnCallback(translate("DONT_SHOW_AGAIN"))}
                        title={translate("DONT_SHOW_AGAIN")}
                        textColor={EStyleSheet.value('$text6')}
                        backgroundColor={EStyleSheet.value('$white')}
                        marginRight={moderateScale(20)} />
                    <AppButton
                        onPress={() => halfModalReturnCallback(translate("I_KNOW"))}
                        title={translate("I_KNOW")}
                        backgroundColor={EStyleSheet.value('$primary')}
                        width={moderateScale(124)} />
                </View>
            </View>
        </ReactNativeModal>
    )
}

export default BrowserViewAlert