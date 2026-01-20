import { BlurView } from '@react-native-community/blur';
import React from 'react';
import { Platform, Text, TouchableOpacity, View } from "react-native"
import DeviceInfo from "react-native-device-info"
import LinearGradient from "react-native-linear-gradient"
import { CommonFontStyles } from '../fonts';
import { moderateScale } from "../utils/Scaling"
import CustomIcon from "./CustomIcon"
import { getStatusBarHeight } from "../components/IPhoneXHelper";
import EStyleSheet from 'react-native-extended-stylesheet';
import * as colorUtils from '../utils/colorUtils';

const HeaderNavigation = ({ name, navigation, absolute, isRightButton, onRightOnPress, rightIconName, disableRigthButton }) => {

    const children = () => {
        return (
            <LinearGradient
                useAngle={true}
                angle={180}
                colors={colorUtils.HeaderBg()}
                style={{
                    paddingBottom: moderateScale(20),
                    paddingTop:
                        Platform.OS == "ios" ?
                            DeviceInfo.hasDynamicIsland() ? getStatusBarHeight() + moderateScale(40) :
                                getStatusBarHeight() + moderateScale(20) :
                            DeviceInfo.hasNotch() ? getStatusBarHeight() + moderateScale(24) : getStatusBarHeight() + moderateScale(20),

                }}
            >
                <View style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    paddingStart: moderateScale(14),

                }}>
                    <TouchableOpacity hitSlop={{
                        bottom: moderateScale(12),
                        right: moderateScale(15),
                        top: moderateScale(12),
                        left: moderateScale(15)
                    }} activeOpacity={0.9} onPress={navigation}>
                        <CustomIcon name='icon-left-line' size={moderateScale(16)} style={{
                            color: EStyleSheet.value('$primary'),
                            paddingRight: moderateScale(16, 0.3),
                        }} />
                    </TouchableOpacity>
                    <Text style={[CommonFontStyles.header1_bold_nav, {
                        color: EStyleSheet.value('$text1')
                    }]}>{name}</Text>
                    {
                        isRightButton &&
                        <TouchableOpacity
                            style={{ flex: 1, alignItems: "flex-end", opacity: disableRigthButton ? 0.3 : 1 }}
                            onPress={onRightOnPress}
                            disabled={disableRigthButton}
                        >
                            <CustomIcon name={rightIconName} size={moderateScale(16)} style={{
                                color: EStyleSheet.value('$primary'),
                                paddingRight: moderateScale(16, 0.3),
                            }} />
                        </TouchableOpacity>
                    }
                </View>
            </LinearGradient>
        )

    }
    return (

        <View style={{
            position: absolute ? "absolute" : "relative",
            right: 0,
            left: 0,
            zIndex: 1,
            borderBottomWidth: 1, borderBottomColor: EStyleSheet.value('$stroke1')
        }}>
            {
                Platform.OS == "ios" ?
                    <BlurView
                        children={children()}
                        blurType={'light'}
                        reducedTransparencyFallbackColor="white"
                    /> : children()


            }
        </View>
    )
}
export default HeaderNavigation