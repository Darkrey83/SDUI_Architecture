import EStyleSheet from 'react-native-extended-stylesheet';
import { moderateScale } from '../../utils/Scaling';
import DeviceInfo, { isTablet } from 'react-native-device-info';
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
        paddingBottom: DeviceInfo.hasNotch() || DeviceInfo.hasDynamicIsland() ? moderateScale(15) : 10,
        borderTopLeftRadius: moderateScale(20),
        borderTopRightRadius: moderateScale(20),
        paddingHorizontal: moderateScale(16),
        paddingTop: moderateScale(20)
    },
    headerTitle: {
        color: "$text4",
        marginLeft: moderateScale(10),
    },
    title: {
        color: "$text3",
        marginTop: moderateScale(12)
    },
    hintTitle: {
        color: "$text4",
    },
    icon: {
        color: "$primary",
        padding: (Platform.OS === 'ios' && isTablet) ? 0 : moderateScale(4, 0.3),
        fontSize: (Platform.OS == 'ios' && isTablet) ? moderateScale(18, 0.2) : moderateScale(18, 0.3)
    },
    textBoxView: {
        marginTop: moderateScale(18),
        marginBottom: moderateScale(6)
    },
    bottomBtnView: {
        justifyContent: 'flex-end',
        marginVertical: moderateScale(20),
        flexDirection: 'row'
    },
    rowCenter: {
        flexDirection: 'row',
        alignItems: 'center'
    },
    errorTitle: {
        color: "$scarlet",
    },
    errorView: {
        minHeight: moderateScale(50)
    }
})

export default styles;