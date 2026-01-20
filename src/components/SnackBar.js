import React from "react";
import { Text, View, TouchableOpacity } from "react-native";
import { moderateScale } from "../utils/Scaling";
import { CommonFontStyles } from "../fonts";
import EStyleSheet from "react-native-extended-stylesheet";
import PropTypes from "prop-types";

const SnackBar = (props) => {
    const { textMessage, actionHandler, actionText } = props;

    return (
        <View style={styles.clipboardSnackbarView}>
            <Text ellipsizeMode="tail" numberOfLines={4} style={[CommonFontStyles.subTitle2_medium, styles.textMessage]}>
                {textMessage}
            </Text>

            <TouchableOpacity hitSlop={10} style={styles.actionTextStyle} activeOpacity={0.5} onPress={actionHandler}>
                <Text style={[CommonFontStyles.header1_bold, styles.actionText]}>
                    {actionText}
                </Text>
            </TouchableOpacity>
        </View>
    )
}

SnackBar.propTypes = {
    actionHandler: PropTypes.func,
    textMessage: PropTypes.string,
    actionText: PropTypes.string,
};

export default SnackBar

const styles = EStyleSheet.create({
    clipboardSnackbarView: {
        zIndex: 1,
        position: 'absolute',
        left: moderateScale(12),
        right: moderateScale(12),
        bottom: moderateScale(5),
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: 4,
        minHeight: moderateScale(44),
        backgroundColor: '#424242',
        padding: moderateScale(12),
        flexDirection: 'row'
    },
    textMessage: {
        flex: 1,
        paddingEnd: moderateScale(12),
        color: '$white',
        fontSize: moderateScale(13, .3)
    },
    actionText: {
        color: '$primary'
    },
    actionTextStyle: {
        justifyContent: 'center',
        alignItems: 'center',
        alignSelf: 'center',
    }
}
)