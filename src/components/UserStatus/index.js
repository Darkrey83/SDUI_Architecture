import { View, Text, TouchableOpacity, Image, Platform } from 'react-native'
import React, { useEffect, useState, useCallback, useRef } from 'react'
import styles from './styles'
import expiryBannerStyle from '../../styles/ExpiryBannerStyle'
import PropTypes from 'prop-types';
import * as varProvider from '../../utils/VarProvider';
import imageJson from '../../config/imageJson';
import { CommonFontStyles } from '../../fonts';
import { translate } from '../../locales/i18n';
import HTMLView from 'react-native-htmlview';
import * as conProvider from '../../utils/ConProvider';
import * as analyticsProvider from '../../utils/AnalyticsProvider';
import * as homeProvider from '../../utils/HomeProvider';
import AsyncStorage from '@react-native-async-storage/async-storage';
import EStyleSheet from 'react-native-extended-stylesheet';
import * as colorUtils from '../../utils/colorUtils';
import Animated, { useSharedValue, useAnimatedStyle, withSequence, withTiming } from 'react-native-reanimated';
import * as onboardingprovider from '../../utils/OnBoardingProvider'
import screenNames from '../../config/screenNames';
import CustomIcon from '../CustomIcon';
import { moderateScale } from '../../utils/Scaling';
import Video from 'react-native-video';
import Modal from 'react-native-modal';
import config from '../../config/config';
import env from 'react-native-config'

const UserStatus = ({ userStatusInfoText, logout, openPolicies, policyJson, acceptTermsModal, displayType, openVpnInfo, proceedWithVPNPermission, contentClicked, membershipExpiryDate }) => {
    const [text, setText] = useState('');
    const shakeAnimation = useSharedValue(0);
    const [showVideo, setVideoVisibility] = useState(false);
    const [pause, setIsPaused] = useState(true)
    const videoRef = useRef(null);
    const remainingMembershipDays = homeProvider.checkRemainingMembershipDays(membershipExpiryDate);

    const shake = useCallback(() => {
        shakeAnimation.value = withSequence(
            withTiming(-10, { duration: 80 }),
            withTiming(10, { duration: 80 }),
            withTiming(0, { duration: 80 })
        );
    }, []);

    const animatedStyle = useAnimatedStyle(() => {
        return {
            transform: [{ translateX: shakeAnimation.value }],
        };
    });

    //content item clicked then run the animation
    if (contentClicked) {
        shake();
        varProvider.contentClicked = false
    }

    useEffect(() => {
        if (acceptTermsModal)
            prepareTexts();
    }, [])

    // to prepare text according to data whether user has accepted respective policies or not
    function prepareTexts() {
        if (policyJson?.isPPAcceptFlag == "not_accepted") {
            if (policyJson?.isUPAcceptFlag == "not_accepted") {
                if (policyJson?.isTOSAcceptFlag == "not_accepted") {
                    setText(translate("USER_ACCEPTANCE_1", { appname: env.APP }))
                }
                else if (policyJson?.isTOSAcceptFlag == "accepted") {
                    setText(translate("USER_ACCEPTANCE_2", { appname: env.APP }))
                }
                else {
                    setText(translate("USER_ACCEPTANCE_3", { appname: env.APP }))
                }
            }
            else if (policyJson?.isUPAcceptFlag == "accepted") {
                if (policyJson?.isTOSAcceptFlag == "not_accepted") {
                    setText(translate("USER_ACCEPTANCE_4", { appname: env.APP }))
                }
                else if (policyJson?.isTOSAcceptFlag == "accepted") {
                    setText(translate("USER_ACCEPTANCE_5", { appname: env.APP }))
                }
                else {
                    setText(translate("USER_ACCEPTANCE_6", { appname: env.APP }))
                }
            }
            else {
                if (policyJson?.isTOSAcceptFlag == "not_accepted") {
                    setText(translate("USER_ACCEPTANCE_7", { appname: env.APP }))
                }
                else if (policyJson?.isTOSAcceptFlag == "accepted") {
                    setText(translate("USER_ACCEPTANCE_8", { appname: env.APP }))
                }
                else {
                    setText(translate("USER_ACCEPTANCE_9", { appname: env.APP }))
                }
            }
        }
        else if (policyJson?.isPPAcceptFlag == "accepted") {
            if (policyJson?.isUPAcceptFlag == "not_accepted") {
                if (policyJson?.isTOSAcceptFlag == "not_accepted") {
                    setText(translate("USER_ACCEPTANCE_10", { appname: env.APP }))
                }
                else if (policyJson?.isTOSAcceptFlag == "accepted") {
                    setText(translate("USER_ACCEPTANCE_11", { appname: env.APP }))
                }
                else {
                    setText(translate("USER_ACCEPTANCE_12", { appname: env.APP }))
                }
            }
            else if (policyJson?.isUPAcceptFlag == "accepted") {
                if (policyJson?.isTOSAcceptFlag == "not_accepted") {
                    setText(translate("USER_ACCEPTANCE_13", { appname: env.APP }))
                }
                else if (policyJson?.isTOSAcceptFlag == "accepted") {
                    setText(translate("USER_ACCEPTANCE_14"))
                }
                else {
                    setText(translate("USER_ACCEPTANCE_15", { appname: env.APP }))
                }
            }
            else {
                if (policyJson?.isTOSAcceptFlag == "not_accepted") {
                    setText(translate("USER_ACCEPTANCE_16", { appname: env.APP }))
                }
                else if (policyJson?.isTOSAcceptFlag == "accepted") {
                    setText(translate("USER_ACCEPTANCE_17"))
                }
                else {
                    setText(translate("USER_ACCEPTANCE_18", { appname: env.APP }))
                }
            }
        }
        else {
            if (policyJson?.isUPAcceptFlag == "not_accepted") {
                if (policyJson?.isTOSAcceptFlag == "not_accepted") {
                    setText(translate("USER_ACCEPTANCE_19", { appname: env.APP }))
                }
                else if (policyJson?.isTOSAcceptFlag == "accepted") {
                    setText(translate("USER_ACCEPTANCE_20", { appname: env.APP }))
                }
                else {
                    setText(translate("USER_ACCEPTANCE_21", { appname: env.APP }))
                }
            }
            else if (policyJson?.isUPAcceptFlag == "accepted") {
                if (policyJson?.isTOSAcceptFlag == "not_accepted") {
                    setText(translate("USER_ACCEPTANCE_22", { appname: env.APP }))
                }
                else if (policyJson?.isTOSAcceptFlag == "accepted") {
                    setText(translate("USER_ACCEPTANCE_23", { appname: env.APP }))
                }
                else {
                    setText(translate("USER_ACCEPTANCE_24", { appname: env.APP }))
                }
            }
            else {
                if (policyJson?.isTOSAcceptFlag == "not_accepted") {
                    setText(translate("USER_ACCEPTANCE_25", { appname: env.APP }))
                }
                else if (policyJson?.isTOSAcceptFlag == "accepted") {
                    setText(translate("USER_ACCEPTANCE_26", { appname: env.APP }))
                }
                else {
                    setText(translate("USER_ACCEPTANCE_27", { appname: env.APP }))
                }
            }
        }
    }

    async function proceedWithVPNPermissionFun() {
        if (Platform.OS == "ios") {
            onboardingprovider.modifiedGuideState({ id: "VPN", isShown: false, popModal: true, screenName: screenNames.Home })
            let isVPNConfigAccepted = await conProvider.updateProxyDetailsForIos(true);
            proceedWithVPNPermission(varProvider.enableProxy ? isVPNConfigAccepted : true);
        } else {
            // setTimeout(async () => {
                // let isVPNConfigAccepted = await conProvider.updateProxyDetailsForAndroid(true);
                // proceedWithVPNPermission(isVPNConfigAccepted)
                // if (isVPNConfigAccepted) {
                //     analyticsProvider.logVPNEvent(true);
                //     AsyncStorage.setItem("isVPNLogged", "true");
                // }
                onboardingprovider.modifiedGuideState({ id: "VPN", isShown: false, popModal: true, screenName: screenNames.Home })
            // }, 1000);
        }
    }

    const getStatusText = () => {
        switch (varProvider.currentUserStatus) {
            case "APPROVED": // user expiry nearer in approved state
                if (membershipExpiryDate && varProvider.currentUserStatus == "APPROVED" && remainingMembershipDays < 15) {
                    return translate("MEMBERSHIP_EXPIRING_SOON");
                }
            case "PENDING":
                return translate("PENDING");
            case "EXPIRED":
                return translate("EXPIRED");
            case "REJECTED":
                return translate("REJECTED");
            case "ARCHIVED":
                return translate("ARCHIVED");
            case "BLOCKED":
                return translate("BLOCKED");
            default:
                return translate("PENDING");
        }
    };
    const getStatusColor = () => {
        switch (varProvider.currentUserStatus) {
            case "APPROVED": // user expiry nearer in approved state
                return EStyleSheet.value('$membershipstatus4');
            case "PENDING":
                return EStyleSheet.value('$membershipstatus2');
            case "EXPIRED":
                return EStyleSheet.value('$membershipstatus3');
            case "REJECTED":
                return EStyleSheet.value('$rejectdStatus');
            case "ARCHIVED":
                return EStyleSheet.value('$membershipstatus3');
            case "BLOCKED":
                return EStyleSheet.value('$text9');
            default:
                return EStyleSheet.value('$membershipstatus4');
        }
    };

    return (
        <>
            {displayType == "acceptTerms" &&
                <View style={[styles.userStatusWarningBoxView, styles.acceptTermsBg]}>
                    <View style={[styles.flex, styles.marginEnd]}>
                        <Text style={[CommonFontStyles.header1_bold, styles.warningTitle]}>{translate("ACCEPT_TITLE")}</Text>
                        <View style={styles.acceptBtnView}>
                            <HTMLView
                                value={text}
                                stylesheet={styles}
                                onLinkPress={(url) => openPolicies(url)}
                            />
                        </View>
                        <TouchableOpacity activeOpacity={0.8} onPress={() => logout()}>
                            <Text style={[CommonFontStyles.subTitle1_bold, styles.title]}>{translate("ACCEPT")}</Text>
                        </TouchableOpacity>
                    </View>
                    <Image source={imageJson.privacy_policy_updated} resizeMode='contain' style={styles.memImg} />
                </View >
            }
            {
                displayType == "userStatus" &&
                <View style={[styles.userStatusWarningBoxView, {
                    backgroundColor: EStyleSheet.value('$white'),
                    borderColor: getStatusColor(), borderWidth: 0.5
                }]}>
                    <View style={styles.flex}>
                        <Text style={[CommonFontStyles.subTitle1_bold, styles.warningTitle]}>
                            {translate("MEMBERSHIP_STATUS")}
                            <Text Text style={{ color: getStatusColor() }}>
                                {getStatusText()}
                            </Text>
                        </Text>
                        {
                            membershipExpiryDate && varProvider.currentUserStatus === "APPROVED" && remainingMembershipDays < 15 ?
                                <View style={styles.marginTop}>
                                    <HTMLView
                                        addLineBreaks={false}
                                        value={userStatusInfoText.title}
                                        stylesheet={expiryBannerStyle}
                                    />
                                </View>
                                :
                                <Text style={[CommonFontStyles.subTitle2_medium, styles.warningTitle, styles.marginTop]}>
                                    {varProvider.currentUserStatus === "ARCHIVED" ? `${userStatusInfoText.desc}` : `${userStatusInfoText.title} ${userStatusInfoText.desc}`}
                                </Text>
                        }

                        {(varProvider.currentUserStatus == "EXPIRED" || varProvider.currentUserStatus == "ARCHIVED") &&
                            <TouchableOpacity activeOpacity={0.9} onPress={() => logout()}>
                                <Text style={[CommonFontStyles.subTitle1_bold, styles.signOutTextButton, styles.marginTop]}>{translate("LOGOUT")}</Text>
                            </TouchableOpacity>
                        }
                    </View>
                </View>
            }

            {
                displayType == "VPN" &&
                <Animated.View style={animatedStyle}>
                    <View style={[styles.userStatusWarningBoxView, { backgroundColor: colorUtils.hexToRgbA(EStyleSheet.value('$Orange'), .6) }]}>
                        <View style={styles.flex}>
                            <Text style={[CommonFontStyles.header1_bold, styles.vpnTitle]}>{translate("VPN_PERMISSION")}</Text>
                            <Text style={[CommonFontStyles.body1, styles.warningTitle, styles.marginTop]}>{translate("VPN_NOT_CONFIGURED_DATA_BANNER_UPDATED")}
                                <Text onPress={() => openVpnInfo()} style={[CommonFontStyles.subTitle1_bold, styles.primary]}>{" " + translate("VPN_LEARN_MORE_UPDATED")}</Text>
                            </Text>
                            <TouchableOpacity activeOpacity={0.5} hitSlop={styles.hitSlop} style={styles.bottomBtnMarginTop} onPress={() => proceedWithVPNPermissionFun()}>
                                <Text style={[CommonFontStyles.subTitle1_bold, styles.title]}>{translate("VPN_NOT_CONFIGURED_BUTTON_UPDATED")}</Text>
                            </TouchableOpacity>
                        </View>
                        <View>
                            <Image source={imageJson.vpn_permission} resizeMode='contain' style={styles.vpnImg} />
                            <View style={styles.afterVpnImgView}></View>
                            <View style={styles.alignCenter}>
                                <TouchableOpacity onPress={() => {
                                    setVideoVisibility(true)
                                    setIsPaused(false)
                                }} style={styles.showMoreButton} activeOpacity={0.8}>
                                    <View style={styles.showMoreSubButtonView}>
                                        <View style={styles.playIconMargin}>
                                            <CustomIcon name="icon-play-fill" color={EStyleSheet.value("$scarlet")} size={moderateScale(8)} />
                                        </View>
                                    </View>
                                    <Text style={[CommonFontStyles.subTitle1_bold, styles.showBotton]}>{translate("VIEW_MORE")}</Text>
                                </TouchableOpacity>
                            </View>
                        </View>
                    </View>
                </Animated.View>
            }
            {
                showVideo &&
                <Modal
                    statusBarTranslucent
                    style={styles.videoModal}
                    isVisible={true}
                    supportedOrientations={['portrait', 'landscape']}
                    useNativeDriver={true}
                    hideModalContentWhileAnimating={true}
                    onBackdropPress={() => {
                        setVideoVisibility(false)
                    }}
                    onDismiss={() => {
                        setIsPaused(true)
                        setVideoVisibility(false)
                    }}
                >
                    <Video
                        ref={videoRef}
                        source={{ uri: config.VPNVideoLink }}
                        paused={pause}
                        style={styles.videoBg}
                        repeat={true}
                        setControls={true}
                        controls={true}
                        fullscreen={false}
                        resizeMode={'contain'}
                        fullscreenOrientation="portrait"
                    />
                </Modal>
            }
        </>
    )
}


UserStatus.propTypes = {
    //user status (pending,rejected,etc) props
    userStatusInfoText: PropTypes.any,
    logout: PropTypes.func,
    openPolicies: PropTypes.func,
    //accept terms props
    acceptTermsModal: PropTypes.bool,
    policyJson: PropTypes.object,

    //props to know which component needs to render from userStatus,VPN or acceptTerms
    displayType: PropTypes.string,

    //accept terms props
    proceedWithVPNPermission: PropTypes.func,
    openVpnInfo: PropTypes.func,
    contentClicked: PropTypes.bool,
};

export default React.memo(UserStatus)