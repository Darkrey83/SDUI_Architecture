import React from 'react'
import { Text, TouchableOpacity } from 'react-native'
import { moderateScale } from '../../utils/Scaling'
import CustomIcon from '../CustomIcon'
import PropTypes from 'prop-types';
import { CommonFontStyles } from '../../fonts';
import EStyleSheet from 'react-native-extended-stylesheet';

const AppButton = ({ disabled, width, flexNeed, height, marginLeft, marginRight, title, borderColor, backgroundColor, textColor, icon, iconColor, onPress, paddingHorizontal }) => {
    return (
        <TouchableOpacity
            activeOpacity={0.8}
            onPress={onPress}
            disabled={disabled}
            style={{
                flex: flexNeed ? 1 : 0,
                flexDirection: 'row',
                alignContent: 'center',
                alignItems: 'center',
                justifyContent: 'center',
                borderColor: borderColor ? borderColor : 'transparent',
                backgroundColor: backgroundColor ? backgroundColor : EStyleSheet.value('$primary'),
                borderRadius: 4,
                borderWidth: 1,
                marginLeft: marginLeft ? marginLeft : 0,
                marginRight: marginRight ? marginRight : 0,
                height: height ? height : moderateScale(44),
                width: width,
                paddingHorizontal: paddingHorizontal
            }}>
            {
                icon ?
                    <CustomIcon name={icon} style={{ fontSize: moderateScale(18) }} color={iconColor} /> : null
            }

            <Text style={[CommonFontStyles.header2_semiBold, {
                fontSize: moderateScale(15, .3),
                color: textColor ? textColor : EStyleSheet.value('$white'),
                textAlign: 'center',
                marginLeft: icon ? moderateScale(9) : 0,
            }]}>
                {title}
            </Text>
        </TouchableOpacity >
    )
}
AppButton.propTypes = {
    bothMargin: PropTypes.number,
    title: PropTypes.string,
    borderColor: PropTypes.any,
    backgroundColor: PropTypes.string,
    textColor: PropTypes.string,
    icon: PropTypes.string,
    disabled: PropTypes.bool,
    onPress: PropTypes.any
};

export default React.memo(AppButton)

