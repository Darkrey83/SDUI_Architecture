
import EStyleSheet from 'react-native-extended-stylesheet';
import { moderateScale } from '../../utils/Scaling';
import { isTablet } from 'react-native-device-info';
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
        borderTopLeftRadius: moderateScale(20),
        borderTopRightRadius: moderateScale(20),
        paddingHorizontal: moderateScale(16),
        paddingBottom: isTablet() ? moderateScale(10) : Platform.OS === 'ios' ? moderateScale(20) : moderateScale(8),
        paddingTop: moderateScale(30)
    },
    flex: {
        flex: 1
    },
    subContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    contentRemoteImage: {
        width: moderateScale(44),
        height: moderateScale(44),
        borderRadius: moderateScale(4),
        borderWidth: 0.5,
        borderColor: '$stroke1'
    },
    contentRemoteImageLottie: {
        width: moderateScale(42),
        height: moderateScale(42),
    },
    headerTitle: {
        maxWidth: '80%',
        color: "$text2",
        marginStart: moderateScale(12),
    },
    urlTitle: {
        color: "$text5",
    },
    hitSlop: {
        top: moderateScale(20),
        left: moderateScale(20),
        bottom: moderateScale(20),
        right: moderateScale(20)
    },
    title: {
        color: "$text3",
        marginTop: moderateScale(16)
    },
    icon: {
        color: "$iconOther",
        padding: moderateScale(4),
    },
    textBoxView: {
        marginVertical: moderateScale(18)
    },
    bottomBtnView: {
        justifyContent: 'flex-end',
    },
    rowCenter: {
        flexDirection: 'row',
        alignItems: 'center'
    },
    coverImg: {
        borderRadius: moderateScale(4),
        marginVertical: moderateScale(12),
        height: moderateScale(165),
    },
    separator: {
        backgroundColor: "$stroke1",
        height: moderateScale(1),
        marginVertical: moderateScale(12),
    },
    padding: {
        paddingVertical: moderateScale(20),
        paddingBottom: moderateScale(30)
    }
})

export default styles;