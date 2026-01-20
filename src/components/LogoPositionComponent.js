import React, { useEffect, useState } from "react";
import { View, Animated, Keyboard, LayoutAnimation, Platform } from "react-native";
import { moderateScale } from "../utils/Scaling";
import EStyleSheet from "react-native-extended-stylesheet";
import FastImage from "react-native-fast-image";
import { isTablet } from "react-native-device-info";
import { LANDSCAPE } from "react-native-orientation-locker";

const LogoPositionComponent = ({ orientation, logoPosition, content, scrollPosition, instituteImage, overrideLogoImage }) => {
  const isTabletLandscape = isTablet() && orientation?.includes(LANDSCAPE);
  const [logoImage, setLogoImage] = useState(null)
  const [isKeyboardOpen, setIsKeyboardOpen] = useState(false)
  const logoWidth = content.logoWidth ? content.logoWidth : 64;
  const logoHeight = content.logoHeight ? content.logoHeight : 64;
  const tabletOutputRange = (isTabletLandscape) ? -moderateScale(36) : -moderateScale(50);
  const translation = scrollPosition.interpolate({
    inputRange: [0, logoHeight],
    outputRange: [0, tabletOutputRange],
    extrapolate: 'clamp',
  });
  const align = logoPosition == "BOTTOM_RIGHT" || logoPosition == "CENTER_RIGHT" ? "flex-end" : (logoPosition == "BOTTOM_LEFT" || logoPosition == "CENTER_LEFT" ? "flex-start" : "center")
  const verticalAlign = logoPosition == "CENTER_RIGHT" || logoPosition == "CENTER_LEFT" || logoPosition == "CENTER_CENTER" ? "center" : "flex-end"

  useEffect(() => {
    setLogoImage(overrideLogoImage ? overrideLogoImage : instituteImage);
  }, [overrideLogoImage, instituteImage])

  useEffect(() => {
    const keyboardDidShowListener = Keyboard.addListener('keyboardDidShow', handleKeyboardShow);
    const keyboardDidHideListener = Keyboard.addListener('keyboardDidHide', handleKeyboardHide);

    return (() => {
      keyboardDidShowListener.remove();
      keyboardDidHideListener.remove();
    })
  }, [])

  function iOSAnimation(){
    if (Platform.OS == 'ios' && isTabletLandscape) {
      LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut)
    }
  }
  const handleKeyboardShow = () => {
    iOSAnimation()
    setIsKeyboardOpen(true);
  }

  const handleKeyboardHide = () => {
    iOSAnimation()
    setIsKeyboardOpen(false)
  }
  const setLogo = () => {
    if (logoImage == overrideLogoImage) {
      setLogoImage(instituteImage)
    }
  }

  return (
    <Animated.View style={(logoPosition == "BOTTOM_RIGHT" || logoPosition == "BOTTOM_LEFT" || logoPosition == "BOTTOM_CENTER") && { transform: [{ translateY: translation }] }}>
      <View style={{ position: 'absolute', zIndex: 9, left: 0, right: 0, bottom: verticalAlign == "center" ? moderateScale(-24) : moderateScale(-30), height: moderateScale(184), marginHorizontal: moderateScale(16), justifyContent: verticalAlign, alignItems: align }}>
        <View style={[styles.instituteIconView,
        (isTabletLandscape && isKeyboardOpen) && { marginTop: moderateScale(20) },
        { height: moderateScale(logoHeight + 18, 0.3), width: moderateScale(logoWidth + 18, 0.3) }]}>
          {typeof (logoImage) == "string" && (
            <FastImage
              style={{ height: moderateScale(logoHeight, 0.3), width: moderateScale(logoWidth, 0.3) }}
              source={{ uri: logoImage }}
              resizeMode='cover'
              onError={() => setLogo()}
            />
          )}
          {typeof (logoImage) == "number" &&
            <FastImage
              style={{ height: moderateScale(logoHeight), width: moderateScale(logoWidth) }}
              source={logoImage}
              resizeMode='cover' />
          }
        </View>
      </View>
    </Animated.View>
  )
}

export default LogoPositionComponent

const styles = EStyleSheet.create({
  instituteIconView: {
    borderRadius: moderateScale(6),
    backgroundColor: EStyleSheet.value("$white"),
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: EStyleSheet.value("$shadow2"),
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.30,
    shadowRadius: 4.65,
    elevation: 8,
    padding: moderateScale(2)
  },
  logo: {
    height: "96%",
    width: "96%",
  },
})