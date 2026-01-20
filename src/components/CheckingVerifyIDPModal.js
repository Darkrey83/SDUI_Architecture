import { View, Text, Image, useWindowDimensions } from 'react-native'
import React, { useEffect, useState } from 'react'
import { moderateScale } from '../utils/Scaling'
import { translate } from '../locales/i18n'
import { CommonFontStyles } from '../fonts'
import EStyleSheet from 'react-native-extended-stylesheet';
import * as homeProvider from '../utils/HomeProvider';
import * as varProvider from '../utils/VarProvider';
import LinearGradient from 'react-native-linear-gradient';
import * as colorUtils from '../utils/colorUtils';
import { useNavigation, useRoute } from '@react-navigation/native';
import imageJson from '../config/imageJson'
import AppButton from './UtilsButton/AppButton'
import CircularLoader from './CircularLoader'

const CheckingVerifyIDPModal = () => {
    const route = useRoute();
    const params = route.params;
    const sessionToken = params?.sessionToken;
    const callbackValidatedIDP = params?.callbackValidatedIDP;
    const { height } = useWindowDimensions();
    const [isError, setIsError] = useState();
    const navigation = useNavigation();

    const goBack = () => {
        varProvider.deepLinkUrl = "";
        navigation.goBack();
    }
    const sendBackParams = (data) => {
        navigation.goBack();
        if (callbackValidatedIDP) {
            callbackValidatedIDP(data);
        }
    }

    useEffect(() => {
        setIsError();
        setTimeout(() => {
            homeProvider.validateIDPSession(sessionToken).then((data) => {
                // console.log('validateIDPSession outside', data);
                if (data && data.acsUrl && data.SAMLResponse) {
                    sendBackParams(data)
                }
            }).catch((error) => {
                // console.log('error:===>', error);
                setIsError(error);
            })
        }, 1000);
    }, [params])

    const ERROR_MAPPINGS = {
        TITLE: {
            IDP002: 'SAML_ERROR_BAD_REQUEST',
            IDP003: 'SAML_ERROR_BAD_REQUEST',
            IDP004: 'CHECKING_VERIFICATION_SOMETHING_WENT_WRONG',
            IDP006: 'SAML_ERROR_BAD_REQUEST',
            IDP007: 'SAML_ERROR_BAD_REQUEST',
            IDP008: 'SAML_ERROR_BAD_REQUEST',
            IDP009: 'SAML_ERROR_SESSION_EXPIRED',
            IDP010: 'SAML_ERROR_SESSION_EXPIRED',
            IDP011: 'SAML_ERROR_BAD_REQUEST',
            IDP012: 'ACCESS_DENIED'
        },
        IMAGE: {
            IDP002: imageJson.img_bad_request_mobile,
            IDP003: imageJson.img_bad_request_mobile,
            IDP004: imageJson.something_wrong_here,
            IDP006: imageJson.img_bad_request_mobile,
            IDP007: imageJson.img_bad_request_mobile,
            IDP008: imageJson.img_bad_request_mobile,
            IDP009: imageJson.img_session_expired_mobile,
            IDP010: imageJson.img_session_expired_mobile,
            IDP011: imageJson.img_bad_request_mobile,
            IDP012: imageJson.img_mobile_access_denied
        },
        DESC: {
            IDP002: 'BAD_REQUEST_MESSAGE',
            IDP003: 'BAD_REQUEST_MESSAGE',
            IDP004: 'ERROR_TRY_AGAIN_MESSAGE',
            IDP006: 'BAD_REQUEST_MESSAGE',
            IDP007: 'BAD_REQUEST_MESSAGE',
            IDP008: 'BAD_REQUEST_MESSAGE',
            IDP009: 'SESSION_EXPIRED_MESSAGE',
            IDP010: 'SESSION_EXPIRED_MESSAGE',
            IDP011: 'BAD_REQUEST_MESSAGE',
            IDP012: 'ACCESS_DENIED_MESSAGE'
        }
    };

    const DEFAULT_ERROR = {
        title: 'CHECKING_VERIFICATION_SOMETHING_WENT_WRONG',
        image: imageJson.something_wrong_here,
        desc: 'ERROR_TRY_AGAIN_MESSAGE'
    };

    const getErrorData = () => {
        if (!isError) return null;
        
        const msgId = isError.msgId;
        return {
            title: translate(ERROR_MAPPINGS.TITLE[msgId] || DEFAULT_ERROR.title),
            image: ERROR_MAPPINGS.IMAGE[msgId] || DEFAULT_ERROR.image,
            desc: translate(ERROR_MAPPINGS.DESC[msgId] || DEFAULT_ERROR.desc)
        };
    }

    return (
        <View style={[styles.mainContainer]}>
            <LinearGradient
                style={styles.mainContainer}
                useAngle={true}
                colors={colorUtils.LinearBg()}
                angle={200}>
                <View style={[styles.subContainer, isError && { marginTop: height / 6 }]}>
                    {
                        !isError ?
                            <View style={styles.withotErrorView}>
                                <CircularLoader />
                                <Text style={[CommonFontStyles.header1_bold, styles.title]}>{translate('CHECKING_VERIFICATION_TITLE')}</Text>
                                <Text style={[CommonFontStyles.header2_semiBold, styles.subTitle]}>{translate('CHECKING_VERIFICATION_DESC')}</Text>
                            </View>
                            :
                            <View style={styles.errorImgView}>
                                <View style={styles.align}>
                                    <Image
                                        style={styles.contentRemoteImage}
                                        source={getErrorData()?.image}
                                    />
                                </View>
                                <Text style={[CommonFontStyles.header1_bold, styles.title]}>{getErrorData()?.title}</Text>
                                <Text style={[CommonFontStyles.header2_semiBold, styles.subTitle]}>{getErrorData()?.desc}</Text>
                            </View>
                    }

                    {
                        isError &&
                        <View style={styles.bottomContainer}>
                            <AppButton
                                onPress={goBack}
                                title={translate("CANCEL")}
                                textColor={EStyleSheet.value('$white')}
                                backgroundColor={EStyleSheet.value('$primary')}
                                width={moderateScale(125)} />
                        </View>
                    }
                </View>
            </LinearGradient>

        </View>
    );
};


const styles = EStyleSheet.create({
    mainContainer: {
        flex: 1,
    },
    subContainer: {
        flex: 1,
        paddingHorizontal: moderateScale(16),
    },
    errorImgView: {
        marginBottom: moderateScale(80)
    },
    rowCenter: {
        flexDirection: 'row',
        alignItems: 'center'
    },
    withotErrorView: {
        justifyContent: 'center',
        alignItems: 'center',
        flex: 1,
    },
    align: {
        alignItems: 'center'
    },
    title: {
        marginTop: moderateScale(16),
        fontSize: moderateScale(16, .3),
        color: '$text1'
    },
    subTitle: {
        marginTop: moderateScale(4),
        color: '$text3'
    },
    contentRemoteImage: {
        width: moderateScale(250),
        height: moderateScale(250),
    },
    bottomContainer: {
        position: 'absolute',
        right: moderateScale(20),
        bottom: moderateScale(40)
    }
})

export default CheckingVerifyIDPModal;
