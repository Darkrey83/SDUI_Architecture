import { Text, View, useWindowDimensions } from 'react-native';
import React, { useEffect, useState } from 'react';
import styles from './styles';
import PropTypes from 'prop-types';
import { translate } from '../../locales/i18n';
import AppButton from '../UtilsButton/AppButton';
import { moderateScale } from '../../utils/Scaling';
import { CommonFontStyles } from '../../fonts';
import HTMLView from 'react-native-htmlview';
import AppSettingsModule from '../../components/AppSettingsModule';
import Video from 'react-native-video'
import { currentScreen } from '../../utils/VarProvider';
import screenNames from '../../config/screenNames';
import * as varProvider from '../../utils/VarProvider';
import * as conProvider from '../../utils/ConProvider';
import AsyncStorage from '@react-native-async-storage/async-storage';
import config from '../../config/config';
import LoadingView from '../../utils/Loader';
import { ScrollView } from 'react-native-gesture-handler';
import { LANDSCAPE, PORTRAIT, useDeviceOrientationChange } from 'react-native-orientation-locker';
import EStyleSheet from 'react-native-extended-stylesheet';

var orientation = "PORTRAIT"

const VpnModal = ({ addVPNPopup, openVpnInfo, renderDNSPopup, proceedWithVPNPermission, closeStepperModal }) => {
    const [play, setPlay] = useState(false)
    const [isLoading, setLoading] = useState(true)
    const [applyButtonShow, seApplyButtonShow] = useState(false);
    const swidth = useWindowDimensions().width;
    useEffect(() => {
        setTimeout(() => {
            seApplyButtonShow(true);
        }, 100);
        return (() => {
            setPlay(true)
        })
    }, [])

    useEffect(() => {
        if (currentScreen == screenNames.Home) {
            setPlay(false)
        } else {
            setPlay(true)
        }
    }, [currentScreen])

    useDeviceOrientationChange((orientationState) => {
        orientation = orientationState;
    })

    const closeSkip = async () => {
        const shouldCheckVPN = await conProvider.useShouldCheckVPNFlag();
        if (!shouldCheckVPN || (shouldCheckVPN && varProvider.allowUserstoManageValue)) {
            varProvider.vpnDefaultStatus = "OFF";
            AsyncStorage.setItem("vpnDefaultStatus", "OFF");
        }
        closeStepperModal()
    }
    return (
        <View style={[styles.permissionModal]}>
            {renderDNSPopup ?
                <>
                    <View>
                        <Video
                            source={{ uri: config.DNSVideoLink }}
                            paused={play}
                            style={[styles.backgroundVideo, {
                                aspectRatio: (swidth > 480 && orientation.includes(PORTRAIT)) ||
                                    (orientation.includes(LANDSCAPE) || orientation.includes("LANDSCAPE-LEFT") || orientation.includes("LANDSCAPE-RIGHT")) ? 16 / 4 : 16 / 9,
                            }]}
                            repeat={true}
                            setControls={true}
                            controls={true}
                            fullscreen={false}
                            resizeMode={'contain'}
                            fullscreenOrientation="portrait"
                            onLoad={() => {
                                setLoading(false)
                            }}
                            onLoadStart={() => {
                                setLoading(true)
                            }}
                        />
                        {isLoading &&
                            <View style={styles.progressStyle}>
                                <LoadingView size="large" />
                            </View>
                        }
                    </View>
                    <ScrollView style={styles.scrollView}>
                        <View style={styles.margin}>
                            <View style={styles.marginTop}>
                                <Text style={[CommonFontStyles.subTitle1_bold, styles.subTitle]}>{translate("DNS_STEP_TITLE")}{'\n'}</Text>
                                <View >
                                    <Text style={[CommonFontStyles.subTitle1_bold, styles.stepText]} > {translate("STEP_1")}</Text>
                                    <HTMLView value={translate("DNS_STEP_ONE")} stylesheet={styles} />
                                </View>
                                <View style={styles.marginTop}>
                                    <Text style={[CommonFontStyles.subTitle1_bold, styles.stepText]} > {translate("STEP_2")}</Text>
                                    <HTMLView value={translate("DNS_STEP_TWO")} stylesheet={styles} />
                                </View>
                                <View style={styles.marginTop}>
                                    <Text style={[CommonFontStyles.subTitle1_bold, styles.stepText]} > {translate("STEP_3")}</Text>
                                    <HTMLView value={translate("DNS_STEP_THREE")} stylesheet={styles} />
                                </View>
                            </View>
                        </View>
                    </ScrollView>
                    <View style={styles.bottomContainer}>
                        <AppButton width={moderateScale(125)} title={translate("NATIVE_SETTINGS_BUTTON")} onPress={() => { AppSettingsModule.openSystemSettings() }} />
                    </View>
                </>
                :
                <>
                    {

                        <><View>
                            {<Video
                                source={{ uri: config.VPNVideoLink }}
                                paused={play}
                                style={[styles.backgroundVideo, {
                                    aspectRatio: (swidth > 480 && orientation.includes(PORTRAIT)) ||
                                        (orientation.includes(LANDSCAPE) || orientation.includes("LANDSCAPE-LEFT") || orientation.includes("LANDSCAPE-RIGHT")) ? 16 / 4 : 16 / 9,
                                }]}
                                repeat={true}
                                setControls={true}
                                controls={true}
                                fullscreen={false}
                                resizeMode={'contain'}
                                fullscreenOrientation="portrait"
                                onLoad={() => {
                                    setLoading(false);
                                }}
                                onLoadStart={() => {
                                    setLoading(true);
                                }} />}
                            {isLoading &&
                                <View style={styles.progressStyle}>
                                    <LoadingView size="large" />
                                </View>}
                        </View>
                            <ScrollView style={styles.scrollView}>
                                <View style={styles.margin}>
                                    {addVPNPopup ?
                                        <>
                                            <Text style={[CommonFontStyles.header1_bold, styles.headerTitle]}>{translate("VPN_NOT_CONFIGURED")}</Text>
                                            <Text style={[CommonFontStyles.subTitle1_bold, styles.stepText]}> {translate("STEP_1")}</Text>
                                            <View style={styles.marginTop}>
                                                <Text style={[CommonFontStyles.subTitle2_medium, styles.errorText]}>{translate("VPN_DESC_1")}</Text>
                                            </View>
                                            <Text style={[CommonFontStyles.subTitle1_bold, styles.stepText]}> {translate("STEP_2")}</Text>
                                            <View style={styles.marginTop}>
                                                <Text style={[CommonFontStyles.subTitle2_medium, styles.errorText]}>{translate("VPN_DESC_2")}</Text>
                                            </View>
                                        </>
                                        :
                                        <>
                                            <Text style={[CommonFontStyles.header1_bold, styles.headerTitle]}>{varProvider.isPrefixAvailable ? translate("VPN_PERMISSION_MENDATORY") + translate("VPN_PERMISSION") : translate("VPN_PERMISSION")}</Text>

                                            <Text style={[CommonFontStyles.subTitle1_bold, styles.stepText]}> {translate("STEP_1")}</Text>
                                            <View style={styles.marginTop}>
                                                <Text style={[CommonFontStyles.subTitle2_medium, styles.errorText]}>{translate("VPN_DESC_1")}</Text>
                                            </View>
                                            <Text style={[CommonFontStyles.subTitle1_bold, styles.stepText]}> {translate("STEP_2")}</Text>
                                            <View style={styles.marginTop}>
                                                <Text style={[CommonFontStyles.subTitle2_medium, styles.errorText]}>{translate("VPN_DESC_3")}</Text>
                                            </View>
                                        </>
                                    }
                                    <Text style={[CommonFontStyles.subTitle1_bold, styles.vpnLearnMoreButtonText]} onPress={() => openVpnInfo()}> {translate("VPN_LEARN_MORE_UPDATED")}</Text>
                                </View>
                            </ScrollView>
                            <View style={[styles.bottomContainer, { flexDirection: "row" }]}>
                                {applyButtonShow && !varProvider.isPrefixAvailable &&
                                    <AppButton backgroundColor={'transparent'} textColor={EStyleSheet.value('$text6')} width={moderateScale(128)} title={translate("SKIP")} onPress={closeSkip} />
                                }
                                {applyButtonShow &&
                                    <AppButton width={moderateScale(128)} title={translate("VPN_NOT_CONFIGURED_BUTTON_UPDATED")} onPress={() => {
                                        proceedWithVPNPermission();
                                    }} />}
                            </View>
                        </>

                    }
                </>
            }
        </View>
    )
}

VpnModal.propTypes = {
    proceedWithVPNPermission: PropTypes.func,
    openVpnInfo: PropTypes.func,
    renderDNSPopup: PropTypes.bool,
    addVPNPopup: PropTypes.bool,
    isVisible: PropTypes.bool,
    closePrivateDNSPopup: PropTypes.func,
};
export default VpnModal;