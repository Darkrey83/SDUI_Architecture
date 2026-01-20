import React from "react";
import { View, TouchableOpacity, Text } from "react-native";
import { CommonFontStyles } from "../fonts";
import { moderateScale } from "../utils/Scaling";
import CustomIcon from "./CustomIcon";
import EStyleSheet from "react-native-extended-stylesheet";


const BottomListItemLine = ({ icon_name, text, icon_color, onPress }) => {
  return (
    <View style={styles.mainView}>
      <TouchableOpacity activeOpacity={0.5} onPress={onPress}>
        <View style={styles.itemList}>
          {icon_name && <View>
            <CustomIcon style={styles.icon} color={icon_color ? icon_color : EStyleSheet.value('$iconOther')} name={icon_name} size={moderateScale(17)} />
          </View>}
          <Text style={[CommonFontStyles.header3_regular, styles.containerItemRight]}>{text}</Text>
        </View>
      </TouchableOpacity>
    </View>
  )
}
export default BottomListItemLine

const styles = EStyleSheet.create({
  mainView: {
    marginBottom: moderateScale(16)
  },
  icon: {
    marginEnd: moderateScale(15)
  },
  itemList: {
    flexDirection: 'row',
    borderBottomColor: '$stroke1',
    alignItems: 'center',
    paddingBottom: moderateScale(8),
    paddingHorizontal: moderateScale(6),
  },
  containerItemRight: {
    color: '$text5',
    fontSize: moderateScale(15, .3)
  }
})