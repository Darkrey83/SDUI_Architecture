import { CommonFontStyles } from '../../fonts';
import { moderateScale } from '../../utils/Scaling';
import EStyleSheet from 'react-native-extended-stylesheet';
import { Dimensions } from 'react-native';
var swidth = Dimensions.get('window').width;

const styles = EStyleSheet.create({
    mainContainer: {
        margin: 0,
    },
    vpnLogoContainer: {
        alignItems: 'center',
    },
    bottomContainer: {
        flex: 1,
        justifyContent: 'flex-end',
        alignItems: 'flex-end',

    },
    vpnPopupContainer: {
        flexGrow: 1,
    },
    p: {
        ...CommonFontStyles.subTitle2_medium,
        color: '$text5',
        fontSize: moderateScale(14, 0.3),
    },
    b: {
        ...CommonFontStyles.subTitle1_bold,
        color: '$primary'
    },
    vpnPermissionImage: {
        width: "100%",
        height: moderateScale(170, 0.3),
        backgroundColor: "red"
    },
    marginTop: {
        marginTop: moderateScale(8),
    },
    headerTitle: {
        color: "$secondary",
    },
    subTitle: {
        color: "$text2",
    },
    margin: {
        marginTop: moderateScale(24),
    },
    errorText: {
        color: "text5",
        fontSize: moderateScale(14, 0.3),
        letterSpacing: 0.5,
        color: '$text5',
    },
    stepText: {
        color: '$text2',
        marginStart: moderateScale(-4),
        marginTop: moderateScale(12)
    },
    vpnLearnMoreButtonText: {
        color: '$primary',
        marginStart: moderateScale(-4),
        marginTop: moderateScale(12)
    },
    permissionModal: {
        flex: 1,
        borderRadius: moderateScale(5)
    },
    errorButton: {
        alignSelf: "center",
        marginVertical: 30,
        width: "40%",
        backgroundColor: "$primary",
        borderRadius: 6,
        height: moderateScale(40, 0.2),
        justifyContent: "center",
    },
    backgroundVideo: {
        width: swidth > 920 ? "100%" : "100%",
        // aspectRatio: 16 / 9,
        alignSelf: 'center',
        borderRadius: moderateScale(12),
        marginVertical: moderateScale(8)
    },
    playButtonContainer: {
        position: "absolute",
        left: 0,
        right: 0,
        bottom: 0, top: 0,
        backgroundColor: "#00000080",
        height: moderateScale(180),
        borderRadius: moderateScale(12),
        marginVertical: moderateScale(8),
        justifyContent: "center",
        alignItems: "center"
    },
    skipButton: {
        color: "$text6",
        fontSize: moderateScale(14),
    },
    progressStyle: {
        position: 'absolute',
        left: 0,
        right: 0,
        top: 0,
        bottom: 0,
        zIndex: 22,
        alignSelf: "center",
        justifyContent: "center",
        alignItems: "center"
    },
    closeSkipTextStyle: {
        marginEnd: moderateScale(20),
    },
    scrollView: {
        marginBottom: moderateScale(40)
    }
})
export default styles;