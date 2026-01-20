import React from 'react'
import Toast from 'react-native-toast-message';
import { moderateScale } from './Scaling';
import { CommonFontStyles } from '../fonts/index';
import CustomIcon from '../components/CustomIcon';
import { View, Text, TouchableOpacity, Platform } from 'react-native';
import EStyleSheet from 'react-native-extended-stylesheet';
import { isTablet } from 'react-native-device-info';

export const toastConfig = {
  _info: ({ props, onPress }) => (
    <TouchableOpacity activeOpacity={0.9} style={{
      flex: 1,
      flexDirection: 'row',
      marginHorizontal: moderateScale(16),
      padding: moderateScale(12),
      alignItems: 'center',
      backgroundColor: EStyleSheet.value('$primary'),
      borderLeftColor: EStyleSheet.value('$primary'),
      borderRadius: moderateScale(4)
    }}>
      {
        props.leftIcon ?
          <CustomIcon style={{
            color: EStyleSheet.value('$white'),
            fontSize: moderateScale(16, 0.3)
          }} name="icon-info-line" />
          : null}
      {
        props.downloadIcon ?
          <CustomIcon style={{
            color: EStyleSheet.value('$white'),
            fontSize: moderateScale(16, 0.3)
          }} name="icon-download-line" />
          : null}
      <View style={{ flex: 2, marginHorizontal: props.leftIcon || props.downloadIcon ? moderateScale(12) : 0 }}>
        <Text style={[CommonFontStyles.header1_bold, { color: EStyleSheet.value('$white') }]}>
          {props.title}</Text>
        {props.subTitle ? <Text style={[CommonFontStyles.body2, { color: EStyleSheet.value('$white'), marginBottom: moderateScale(5) }]}>
          {props.subTitle}</Text> : null}
      </View>
      {
        props.rightIcon ?
          <TouchableOpacity onPress={onPress} style={{
            position: 'absolute',
            right: 0,
            top: 0,
            marginTop: moderateScale(8),
            marginRight: moderateScale(8),
          }}>
            <CustomIcon style={{
              color: EStyleSheet.value('$white'),
              fontSize: moderateScale(16, 0.3)
            }} name="icon-cross-circle" />
          </TouchableOpacity>
          : null}
    </TouchableOpacity>
  ),
  _error: ({ props, onPress }) => (
    // {console.log("props:",props)}
    <TouchableOpacity activeOpacity={0.9} style={{
      flex: 1,
      flexDirection: 'row',
      marginHorizontal: moderateScale(16),
      padding: moderateScale(12),
      alignItems: 'center',
      backgroundColor: EStyleSheet.value('$scarlet'),
      borderLeftColor: EStyleSheet.value('$scarlet'),
      borderRadius: moderateScale(4)
    }}>
      {
        props.leftIcon ?
          <CustomIcon style={{
            color: EStyleSheet.value('$white'),
            fontSize: moderateScale(16, 0.3)
          }} name="icon-info-line" />
          : null}
      {
        props.downloadIcon ?
          <CustomIcon style={{
            color: EStyleSheet.value('$white'),
            fontSize: moderateScale(16, 0.3)
          }} name="icon-download-line" />
          : null}
      <View style={{ flex: 2, marginHorizontal: props.leftIcon || props.downloadIcon ? moderateScale(12) : 0 }}>
        <Text style={[CommonFontStyles.header1_bold, { color: EStyleSheet.value('$white') }]}>
          {props.title}</Text>
        {props.subTitle ? <Text style={[CommonFontStyles.body2, { color: EStyleSheet.value('$white'), marginBottom: moderateScale(5) }]}>
          {props.subTitle}</Text> : null}
      </View>
      {
        props.rightIcon ?
          <TouchableOpacity onPress={onPress} style={{
            position: 'absolute',
            right: 0,
            top: 0,
            marginTop: moderateScale(8),
            marginRight: moderateScale(8),
          }}>
            <CustomIcon style={{
              color: EStyleSheet.value('$white'),
              fontSize: moderateScale(16, 0.3)
            }} name="icon-cross-circle" />
          </TouchableOpacity>
          : null}
    </TouchableOpacity>
  ),
  _success: ({ props, onPress }) => (
    // {console.log("props:",props)}
    <TouchableOpacity activeOpacity={0.9} style={{
      flex: 1,
      flexDirection: 'row',
      marginHorizontal: moderateScale(16),
      padding: moderateScale(12),
      alignItems: 'center',
      backgroundColor: EStyleSheet.value('$green'),
      borderLeftColor: EStyleSheet.value('$green'),
      borderRadius: moderateScale(4)
    }}>
      {
        props.leftIcon ?
          <CustomIcon style={{
            color: EStyleSheet.value('$white'),
            fontSize: moderateScale(16, 0.3)
          }} name="icon-correct-circle" />
          : null}
      {
        props.downloadIcon ?
          <CustomIcon style={{
            color: EStyleSheet.value('$white'),
            fontSize: moderateScale(16, 0.3)
          }} name="icon-download-line" />
          : null}
      <View style={{ flex: 2, marginHorizontal: props.leftIcon || props.downloadIcon ? moderateScale(12) : 0 }}>
        <Text style={[CommonFontStyles.header1_bold, { color: EStyleSheet.value('$white') }]}>
          {props.title}</Text>
        {props.subTitle ? <Text style={[CommonFontStyles.body2, { color: EStyleSheet.value('$white'), marginBottom: moderateScale(5) }]}>
          {props.subTitle}</Text> : null}
      </View>
      {
        props.rightIcon ?
          <TouchableOpacity onPress={onPress} style={{
            position: 'absolute',
            right: 0,
            top: 0,
            marginTop: moderateScale(8),
            marginRight: moderateScale(8),
          }}>
            <CustomIcon style={{
              color: EStyleSheet.value('$white'),
              fontSize: moderateScale(16, 0.3)
            }} name="icon-cross-circle" />
          </TouchableOpacity>
          : null}
    </TouchableOpacity>
  )
};

export var TOAST_INFO = "_info";
export var TOAST_ERROR = "_error";
export var TOAST_SUCCESS = "_success";

export const show = (params) => {
  const { position, IsBottomOffset, saveArticleOffset, type1, title1, subTitle1, leftIcon1, rightIcon1, downloadIcon1, onPress1, autoHide1, visibilityTime } = params;
  const bottomOffsetValue = saveArticleOffset ? moderateScale(100) :
    IsBottomOffset ?
      (Platform.OS == 'ios' ?
        (isTablet() ? moderateScale(80) : moderateScale(100))
        : moderateScale(70))
      : moderateScale(40);
  let arg;
  if (type1 == TOAST_SUCCESS) {
    arg = TOAST_SUCCESS;
  } else if (type1 == TOAST_INFO) {
    arg = TOAST_INFO;
  } else {
    arg = TOAST_ERROR;
  }
  Toast.show({
    position: position,
    bottomOffset: bottomOffsetValue,
    type: arg,
    autoHide: autoHide1,
    visibilityTime: visibilityTime,
    props: {
      title: title1,
      subTitle: subTitle1,
      leftIcon: leftIcon1,
      rightIcon: rightIcon1,
      downloadIcon: downloadIcon1
    },
    onPress: () => onPress1()
  });
}
export const hide = () => {
  Toast.hide();
}