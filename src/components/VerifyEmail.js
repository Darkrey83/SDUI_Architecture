import React, { Component } from 'react';
import { ScrollView, Animated, Text, View, TouchableOpacity, Image, StatusBar } from 'react-native';
import { translate } from '../locales/i18n';
import Spinner from 'react-native-spinkit';
import imageJson from '../config/imageJson';
import ReactNativeModal from 'react-native-modal';
import { CommonFontStyles } from '../fonts';
import * as toastProvider from '../utils/ToastProvider';
import Toast from "react-native-toast-message";
import EStyleSheet from 'react-native-extended-stylesheet';
import { moderateScale } from '../utils/Scaling';
export default class VerifyEmail extends Component {

    constructor(props) {
        super(props);
        this.shakeAnimation = new Animated.Value(0)
    }

    // To peroform text shake animation when the user is not verified the email and clicks on continue button
    startShake = () => {
        Animated.sequence([
            Animated.timing(this.shakeAnimation, { toValue: 10, duration: 100, useNativeDriver: true }),
            Animated.timing(this.shakeAnimation, { toValue: -10, duration: 100, useNativeDriver: true }),
            Animated.timing(this.shakeAnimation, { toValue: 10, duration: 100, useNativeDriver: true }),
            Animated.timing(this.shakeAnimation, { toValue: 0, duration: 100, useNativeDriver: true })
        ]).start();
    }

    render() {
        if (this.props.shakeAnimation) {
            this.startShake()
        }
        return (
            <ReactNativeModal
                statusBarTranslucent
                animationIn="zoomIn"
                animationOut="zoomOut"
                isVisible={this.props.verificationModal}
                supportedOrientations={['portrait', 'landscape']}
                useNativeDriver={true}
                hideModalContentWhileAnimating={true}
                style={styles.modalContainer}
                onModalHide={() => {
                    if (this.props.onDismiss) {
                        this.props.onDismiss();
                    }
                }}
            >
                <StatusBar backgroundColor={EStyleSheet.value("$white")} />
                <View style={styles.verifyEmailViewnew}>
                    <ScrollView contentContainerStyle={styles.verifyEmailPopupContainernew} alwaysBounceVertical={false}>
                        <View style={styles.logoContainernew}>
                            <View style={styles.alignItemCenter}>
                                <Image style={styles.emailLogonew} source={imageJson.privacy_policy_updated} resizeMode="contain" />
                            </View>
                            <Text style={[CommonFontStyles.header1_bold, styles.errorTitlenew]}>{translate("EMAIL_VERIFICATION")}</Text>
                            <View>
                                {this.props.isSecondVerification &&
                                    <Animated.View style={{ transform: [{ translateX: this.shakeAnimation }] }}>
                                        <Text>
                                            <Text style={[CommonFontStyles.subTitle2_medium, styles.errorTextnew]}>{translate("EMAIL_VERIFICATION_DATA_SECOND1")}</Text>
                                            <Text style={[CommonFontStyles.subTitle1_bold, styles.errorTextEmailnew]}>{this.props.emailValue}</Text>
                                            <Text style={[CommonFontStyles.subTitle2_medium, styles.errorTextnew]}>{translate("EMAIL_VERIFICATION_DATA_SECOND2")}</Text>
                                        </Text>
                                    </Animated.View>
                                }
                                {!this.props.isSecondVerification &&
                                    <Animated.View style={{ transform: [{ translateX: this.shakeAnimation }] }}>
                                        <Text>
                                            <Text style={[CommonFontStyles.subTitle2_medium, styles.errorTextnew]}>{translate("EMAIL_VERIFICATION_DATA1")}</Text>
                                            <Text style={[CommonFontStyles.subTitle1_bold, styles.errorTextEmailnew]}>{this.props.emailValue}</Text>
                                            <Text style={[CommonFontStyles.subTitle2_medium, styles.errorTextnew]}>{translate("EMAIL_VERIFICATION_DATA2")}</Text>
                                        </Text>
                                    </Animated.View>
                                }


                            </View>
                        </View>
                    </ScrollView>
                    <View style={styles.bottomContainer}>
                        <TouchableOpacity activeOpacity={0.5} style={styles.errorButtonResendnew} onPress={() => { this.props.sendVerificationMail() }}>
                            <Text style={[CommonFontStyles.header2_semiBold, styles.errorButtonTextResendnew]}>{translate("FP_RESEND")}</Text>
                        </TouchableOpacity>
                        <TouchableOpacity activeOpacity={0.8} style={styles.errorButtonnew} onPress={() => { this.props.onVerificationModal() }}>
                            <View style={styles.verifyTextContainer}>
                                {this.props.verifyingEmail ?
                                    <Spinner size={moderateScale(20)} type="Circle" color={EStyleSheet.value("$white")} />
                                    :
                                    <Text style={[CommonFontStyles.header2_semiBold, styles.errorButtonTextnew]}>{translate("ALERT_CONTINUE")}</Text>
                                }
                            </View>
                        </TouchableOpacity>
                    </View>
                </View>
                <Toast config={toastProvider.toastConfig} position="bottom" visibilityTime={2000} />
            </ReactNativeModal>
        );
    }
}

const styles = EStyleSheet.create({
    modalContainer: {
        margin: 0
    },
    verifyEmailViewnew: {
        flex: 1,
        justifyContent: 'center',
        width: "100%",
    },
    verifyEmailPopupContainernew: {
        flex: 1,
        backgroundColor: "$white",
    },
    logoContainernew: {
        marginHorizontal: moderateScale(16)
    },
    alignItemCenter: {
        alignItems: "center"
    },
    emailLogonew: {
        marginTop: moderateScale(96),
        width: moderateScale(192, 0.3),
        height: moderateScale(192, 0.3),
        marginBottom: moderateScale(32)
    },
    errorTitlenew: {
        color: "$secondary",
        marginBottom: moderateScale(12)
    },
    errorTextnew: {
        fontSize: moderateScale(14, 0.3),
        color: "$text5",
    },
    errorTextEmailnew: {
        color: "$text5",
    },
    errorButtonResendnew: {
        alignSelf: "center",
        justifyContent: "center",
        marginEnd: moderateScale(40)
    },
    errorButtonTextResendnew: {
        color: '$text6',
        textAlign: 'center',
    },
    errorButtonnew: {
        alignSelf: "center",
        width: moderateScale(125),
        backgroundColor: "$primary",
        borderRadius: moderateScale(4),
        height: moderateScale(40),
        justifyContent: "center",
    },
    verifyTextContainer: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center'
    },
    errorButtonTextnew: {
        color: '$white',
        textAlign: 'center',
        paddingHorizontal: moderateScale(20)
    },
    bottomContainer: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "flex-end",
        position: "absolute",
        bottom: moderateScale(24),
        right: 0,
        left: 0,
        marginHorizontal: moderateScale(16),
    },
})

