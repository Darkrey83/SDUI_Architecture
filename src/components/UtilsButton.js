import { Platform, TouchableOpacity } from 'react-native'
import React from 'react'
import { moderateScale } from '../utils/Scaling'
import PropTypes from 'prop-types';
import CustomIcon from '../components/CustomIcon'
import EStyleSheet from 'react-native-extended-stylesheet'
import { isTablet } from 'react-native-device-info'

const UtilButton = ({ icon, onPress, size }) => {
    return (
        <TouchableOpacity activeOpacity={0.8} onPress={onPress} style={styles.mainView}>
            <CustomIcon
                style={styles.icon}
                name={icon}
                size={(Platform.OS == 'ios' && isTablet()) ? size ? size : moderateScale(16) : size ? size : moderateScale(16)} />
        </TouchableOpacity>
    )
}

const styles = EStyleSheet.create({
    mainView: {
        marginLeft: moderateScale(14),
        height: moderateScale(30),
        width: moderateScale(30),
        backgroundColor: '$white',
        borderRadius: moderateScale(8),
        justifyContent: 'center',
        alignItems: 'center',
    },
    icon: {
        color: "$text3",
        padding: (Platform.OS === 'ios' && isTablet()) ? 0 : moderateScale(4),
    }
});

UtilButton.propTypes = {
    onPress: PropTypes.func,
    icon: PropTypes.string
};
export default UtilButton