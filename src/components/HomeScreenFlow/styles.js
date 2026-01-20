import { Platform } from "react-native";
import DeviceInfo from "react-native-device-info";
import EStyleSheet from "react-native-extended-stylesheet";
import { moderateScale } from "../../utils/Scaling";
import { getStatusBarHeight } from "../IPhoneXHelper";

export const styles = EStyleSheet.create({
    modalStyle: {
        flex: 1,
    },
    backgroundStyle: {
        backgroundColor: '$white',
        elevation: 20,
        shadowColor: '$shadow1',
        shadowOffset: {
            width: 0,
            height: 10,
        },
        shadowOpacity: 0.51,
        shadowRadius: 13.16,
    },
    mainView: {
        borderRadiusTopEnd: 5,
        justifyContent: 'center',
        backgroundColor: '$white',
        paddingBottom: DeviceInfo.hasNotch() || DeviceInfo.hasDynamicIsland() ? moderateScale(25) : moderateScale(20),
        flex: 1,
    },
    titleContainer: {
    },
    title: {
        textAlign: "center",
        fontSize: moderateScale(18, .3),
        color: "$text1",
        paddingHorizontal: moderateScale(16),
    },
    description: {
        textAlign: "center",
        color: "$text11",
        marginTop: moderateScale(6),
        paddingHorizontal: moderateScale(16),
        fontSize: moderateScale(14, 0.3)
    },
    indicatorView: {
        marginTop: moderateScale(8),
        marginBottom: moderateScale(16, 0.3),
    },
    indicatorBg: {
        height: moderateScale(0.5), width: "100%",
        backgroundColor: EStyleSheet.value("$stroke2"),
        position: "absolute",
        top: moderateScale(11),
        zIndex: -22
    },
    handleIndicatorStyle: {
        display: 'none'
    },
})

export default styles;
