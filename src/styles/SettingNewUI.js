import EStyleSheet from 'react-native-extended-stylesheet';
import { moderateScale } from '../utils/Scaling';
import { isTablet } from 'react-native-device-info';
import { Dimensions } from 'react-native';

var sheight = Dimensions.get('screen').height;
const styles = EStyleSheet.create({
    mainContainer: {
        flex: 1,
    },
    container: {
        marginTop: moderateScale(20),
        marginBottom: isTablet() ? moderateScale(30) : sheight / 8,
        marginHorizontal: moderateScale(16),
        flex: 1,
    },
    headText: {
        color: '$primary',
        borderBottomWidth: moderateScale(2, 0.3),
        borderBottomColor: '$primary',
        paddingBottom: moderateScale(6, 0.3),
        alignSelf: 'flex-start',
    },
    preferenceView: {
        marginTop: moderateScale(12),
        backgroundColor: "$white",
        paddingHorizontal: moderateScale(12),
        paddingVertical: moderateScale(16),
        borderRadius: moderateScale(4)
    },
    autoDownloadText: {
        color: "$text1",
        marginEnd: moderateScale(20, 0.3)
    },
    lightTextStyle: {
        color: "$text6",
        marginTop: moderateScale(7, 0.3),
        fontSize: moderateScale(13, .3)
    },
    logoutView: {
        backgroundColor: "$primary",
        borderRadius: moderateScale(4),
        paddingVertical: moderateScale(12),
        position: "absolute",
        bottom: moderateScale(30),
        right: 0,
        marginHorizontal: moderateScale(16),
        paddingHorizontal: moderateScale(20),
    },
    row: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    logoutText: {
        color: "$white",
        marginEnd: moderateScale(6)
    },
    separator: {
        marginVertical: moderateScale(14, 0.2),
    },
    selectView: {
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: moderateScale(14),
        height: moderateScale(28),
        width: moderateScale(28),
        backgroundColor: '$primary',
        padding: moderateScale(8, 0.3),
    },
    unSelectView: {
        justifyContent: 'center',
        padding: moderateScale(8, 0.3),
    },
    iconSelect: {
        color: "$white",
        fontSize: moderateScale(10, 0.3)
    },
    iconUnSelect: {
        color: "$iconOther",
        fontSize: moderateScale(10, 0.3)
    },
    hitSlop: {
        top: moderateScale(10),
        left: moderateScale(10),
        bottom: moderateScale(10),
        right: moderateScale(10)
    },
    radioItemView: {
        justifyContent: "center",
        borderBottomColor: "$stroke1",
        paddingHorizontal: moderateScale(6)
    },
    radioItemContainer: {
        flexDirection: "row",
        paddingTop: moderateScale(20, 0.3),
        alignItems: "center",
    },
    radioItemText: {
        marginLeft: moderateScale(10),
        color: "$tag2",
    },
    vpnSwitchView: {
        flex: 1,
        alignItems: 'flex-end'
    },
    marginTop: {
        marginTop: moderateScale(12),
    },
    subjectText: {
        color: "$text3",
        marginEnd: moderateScale(4),
    },
    professionText: {
        color: "$text5",
        marginEnd: moderateScale(4),
    },
    manageTagView: {
        paddingBottom: moderateScale(10)
    }
});

export default styles;