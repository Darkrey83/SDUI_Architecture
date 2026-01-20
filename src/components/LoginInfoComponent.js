import React from "react";
import { View, Text } from "react-native";
import { moderateScale } from "../utils/Scaling";
import CustomIcon from "./CustomIcon";
import { CommonFontStyles } from "../fonts";
import EStyleSheet from "react-native-extended-stylesheet";
import *as colorUtils from '../utils/colorUtils';

const LoginInfoComponent = ({ error, title }) => {
  return (
    <View style={[styles.mainContainer, { backgroundColor: error ? colorUtils.hexToRgbA(EStyleSheet.value('$scarlet'), 0.4) : EStyleSheet.value('$bg07') }]}>
      <CustomIcon
        style={styles.icon}
        name={error ? "icon-error-line" : "icon-correct-circle"}
        size={moderateScale(22)} color={error ? EStyleSheet.value('$scarlet') : EStyleSheet.value('$primary')} />
      <Text style={[CommonFontStyles.subTitle2_medium, styles.title]}>{title}</Text>
    </View>
  )
}

export default LoginInfoComponent

const styles = EStyleSheet.create({
  mainContainer: {
    flex: 1,
    flexDirection: "row",
    paddingVertical: moderateScale(10),
    paddingHorizontal: moderateScale(16),
    borderRadius: moderateScale(4),
    justifyContent: "center",
    alignContent: "center",
    marginVertical: moderateScale(10),
  },
  title: {
    flex: 1,
    color: '$text2',
    alignSelf: "center",
    fontSize: moderateScale(13)
  },
  icon: {
    marginEnd: moderateScale(12),
  }
})