import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { moderateScale } from "../utils/Scaling";
import CustomIcon from "../components/CustomIcon";
import EStyleSheet from "react-native-extended-stylesheet";
import { CommonFontStyles } from "../fonts";
import { hexToRgbA } from "../utils/colorUtils";
import { translate } from '../locales/i18n';

const OnBoardingGuide = ({ onClick, title, subtitle, iconName }) => {
  return (
    <View style={[styles.mainView, {
      backgroundColor: EStyleSheet.value("$secondary"),
    }]}>
      <View style={styles.leftView}>
        <View style={[styles.row, { zIndex: 1 }]}>
          {
            iconName &&
            <View style={[styles.iconView, { backgroundColor: "#ffffff10" }]}>
              <CustomIcon name={iconName} size={moderateScale(16)} color={EStyleSheet.value("$white")} />
            </View>
          }
          {
            title ?
              <Text style={[CommonFontStyles.header1_bold,
              {
                color: EStyleSheet.value("$white"),
                fontSize: moderateScale(16),
                marginStart: iconName ? moderateScale(10) : 0,
              }]}>{title}</Text>
              : null}
        </View>
        <Text style={[CommonFontStyles.header2_semiBold, styles.subTitleText, {
          marginTop: title ? moderateScale(8) : 0,
        }]}>
          {subtitle}
        </Text>
        <View style={styles.absolute}>
        </View>
      </View>
      <TouchableOpacity activeOpacity={0.8} onPress={() => onClick()} style={[styles.rightView, { backgroundColor: "#ffffff10" }]}>
        <View>
          <Text style={[CommonFontStyles.subTitle1_bold, styles.gotItStyle]}>{translate("GUIDE_GOTIT")}</Text>
        </View>
        <View style={[styles.absolute, { zIndex: -1 }]}>
        </View>
      </TouchableOpacity>
    </View>
  )
}
function hexToRgb(hex) {
  // Remove the leading #
  hex = hex.replace(/^#/, '');

  // Convert the hex value to RGB
  const bigint = parseInt(hex, 16);
  const r = (bigint >> 16) & 255;
  const g = (bigint >> 8) & 255;
  const b = bigint & 255;

  return { r, g, b };
}

function rgbToHex(r, g, b) {
  return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
}

export function mixColors(hex1, hex2, ratio) {
  const rgb1 = hexToRgb(hex1);
  const rgb2 = hexToRgb(hex2);

  const mixedR = Math.round(rgb1.r * ratio + rgb2.r * (1 - ratio));
  const mixedG = Math.round(rgb1.g * ratio + rgb2.g * (1 - ratio));
  const mixedB = Math.round(rgb1.b * ratio + rgb2.b * (1 - ratio));

  return rgbToHex(mixedR, mixedG, mixedB);
}

export default OnBoardingGuide

const styles = EStyleSheet.create({
  mainView: {
    flex: 1,
    borderRadius: moderateScale(12),
    flexDirection: 'row'
  },
  row: {
    flexDirection: "row",
    alignItems: "center"
  },
  mainContaiiner: {
  },
  leftView: {
    flex: 1,
    paddingVertical: moderateScale(14),
    paddingHorizontal: moderateScale(16),
  },
  rightView: {
    justifyContent: 'center',
    paddingVertical: moderateScale(20),
    paddingHorizontal: moderateScale(16),
  },
  iconView: {
    height: moderateScale(32),
    width: moderateScale(32),
    backgroundColor: hexToRgbA("#ffffff", 0.30),
    borderRadius: moderateScale(16),
    justifyContent: "center",
    alignItems: "center"
  },
  absolute: {
    position: "absolute",
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    backgroundColor: "#00000075"
  },
  subTitleText: {
    color: "$white",
    fontSize: moderateScale(13),
    zIndex: 1
  },
  gotItStyle: {
    color: "$white",
    zIndex: 1,
    fontSize: moderateScale(12)
  }
})
