

import EStyleSheet from 'react-native-extended-stylesheet';
import { moderateScale } from '../utils/Scaling';
import { isTablet } from 'react-native-device-info'
import { Platform } from 'react-native';
const styles = EStyleSheet.create({
    popupMenuContainer: {
        margin: 0,
        flex: 1,
        justifyContent: "flex-end",
    },
    popupMenu: {
        backgroundColor: "$white",
        flex: 0,
        paddingBottom: moderateScale(30),
        borderTopLeftRadius: moderateScale(20),
        borderTopRightRadius: moderateScale(20),
        paddingHorizontal: moderateScale(16),
        paddingTop: moderateScale(24),
    },
    rowCenter: {
        flexDirection: 'row',
        alignItems: 'center'
    },
    headerTitle: {
        fontSize: moderateScale(16, .3),
        color: "$text4",
        marginLeft: moderateScale(8),
    },
    title: {
        color: "$text1",
        marginTop: moderateScale(10),
        marginBottom: moderateScale(26),
        fontSize: moderateScale(14, .3),
    },
    icon: {
        color: "$scarlet",
        padding: (Platform.OS === 'ios' && isTablet) ? 0 : moderateScale(4),
    },
    bottomBtnView: {
        flexDirection: 'row',
        justifyContent: 'flex-end',
    }
})

export default styles;