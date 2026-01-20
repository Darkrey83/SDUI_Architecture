import { View, Text, TouchableOpacity, Platform } from 'react-native'
import React, { useEffect, useState } from 'react'
import styles from '../styles/InstituteLoader';
import { translate } from '../locales/i18n';
import EStyleSheet from 'react-native-extended-stylesheet';
import { CommonFontStyles } from '../fonts';
import { moderateScale } from '../utils/Scaling';
import * as varProvider from '../utils/VarProvider';
import CustomIcons from '../components/CustomIcon';
import CircleLoader from '../utils/CircleLoader';
import FastImage from 'react-native-fast-image';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import screenNames from '../config/screenNames';
import staticConfig from '../config/staticConfig';
import DeviceInfo from 'react-native-device-info';
import * as connection from '../utils/Connection';

const InstituteLoader = (props) => {
    const animatedValue = useSharedValue(1); // Start from bottom
    const [logoImage, setLogoImage] = useState(varProvider.overrideLogoUrl ? varProvider.overrideLogoUrl : varProvider.logoUrl);
    let screen = [screenNames.Home, screenNames.Collections, screenNames.Content, screenNames.BrowserView, screenNames.ProfileInstitute, screenNames.Settings, staticConfig.customLink, staticConfig.instituteContent, staticConfig.database,
    staticConfig.journal, staticConfig.ebook, staticConfig.customInstituteContent, staticConfig.filtered, staticConfig.favorite];

    const paddingBottom = Platform.OS == "ios" ? (screen.includes(varProvider.currentScreen) ? (DeviceInfo.isTablet() ? moderateScale(110, 0.3) : moderateScale(100, 0.3)) : moderateScale(40, 0.3)) : (screen.includes(varProvider.currentScreen) ? (DeviceInfo.isTablet() ? moderateScale(80, 0.3) : moderateScale(70, 0.3)) : moderateScale(30, 0.3))
    const setLogo = () => {
        if (logoImage == varProvider.overrideLogoUrl) {
            setLogoImage(varProvider.logoUrl)
        } else {
            setLogoImage(null)
        }
    }

    const animatedStyles = useAnimatedStyle(() => {
        return {
            transform: [
                {
                    translateY: withSpring(animatedValue.value * 100),
                },
            ],
        };
    });

    useEffect(() => {
        connection.orientationLockForMobile();
        animatedValue.value = 0
    }, []);


    return (
        <View style={{ backgroundColor: 'rgba(0,0,0,0.4)', position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, zIndex: 9999 }}>
            <View style={styles.flexEnd}>
                <View style={{ paddingBottom: paddingBottom, paddingHorizontal: moderateScale(16, 0.3) }}>
                    <Animated.View activeOpacity={0.9} style={[styles.imageView, animatedStyles]}>
                        <View style={styles.logoRadius}>
                            {typeof (logoImage) == "string" &&
                                <FastImage
                                    style={styles.logo}
                                    source={{ uri: logoImage }}
                                    onError={() => {
                                        setLogo()
                                    }}
                                    resizeMode='contain'
                                />
                            }
                            {
                                (logoImage == null || typeof (logoImage) == "number") &&
                                <CustomIcons style={styles.logoIcon} name="icon-institute-line" size={20} color={EStyleSheet.value("$iconOther")} />
                            }
                        </View>
                        <View style={styles.contentView}>
                            <Text style={[CommonFontStyles.header1_bold, { color: EStyleSheet.value("$white") }]}>
                                {translate("VPN_LOADING_TITLE")}</Text>
                            <Text style={[CommonFontStyles.body2, { fontSize: moderateScale(12, .3), color: EStyleSheet.value("$white"), marginBottom: moderateScale(5) }]}>
                                {translate("VPN_LOADING_SUBTITLE")}</Text>
                        </View>

                        <TouchableOpacity style={styles.progressView}>
                            <CircleLoader width={moderateScale(32)} height={moderateScale(32)} borderRadius={(moderateScale(32) / 2)} />
                        </TouchableOpacity>
                    </Animated.View>
                </View>
            </View>
        </View>
    )
}

export default React.memo(InstituteLoader)