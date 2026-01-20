import EStyleSheet from 'react-native-extended-stylesheet';
import { moderateScale } from '../../utils/Scaling'
import { CommonFontStyles } from '../../fonts';
import * as colorUtils from '../../utils/colorUtils';
import { Dimensions } from 'react-native';
var swidth = Dimensions.get('window').width;

const styles = EStyleSheet.create({
    userStatusWarningBoxView: {
        flexDirection: 'row',
        justifyContent: 'center',
        overflow: 'hidden',
        marginHorizontal: moderateScale(16),
        borderRadius: moderateScale(4),
        paddingHorizontal: moderateScale(16),
        paddingVertical: moderateScale(16),
        marginBottom: moderateScale(16),
    },
    acceptTermsBg: {
        backgroundColor: colorUtils.hexToRgbA(EStyleSheet.value('$skyBlue'), .3),
    },
    warningBoxHeadContainer: {
        flex: 1,
        flexDirection: 'row',
    },
    flex: {
        flex: 1,
    },
    marginEnd: {
        paddingEnd: moderateScale(5),
    },
    warningIconContainer: {
        marginLeft: moderateScale(12, 0.3),
        marginTop: moderateScale(4, 0.3)
    },
    warningIcon: {
        fontSize: moderateScale(16, 0.3),
        color: "$scarlet"
    },
    rowCenter: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    warningTitle: {
        color: '$text3',
        fontSize: moderateScale(14)
    },
    vpnTitle: {
        color: '$text1'
    },
    statusBg: {
        color: '$scarlet',
    },
    primary: {
        color: '$text3',
        fontSize: moderateScale(12),
    },
    warningDescText: {
        color: '$text5'
    },
    signOutTextButton: {
        color: '$secondary'
    },
    memImg: {
        height: moderateScale(122),
        width: moderateScale(122),
    },
    vpnImg: {
        height: moderateScale(100),
        width: moderateScale(100),
    },
    p: {
        ...CommonFontStyles.subTitle2_medium,
    },
    a: {
        textDecorationLine: 'none',
        ...CommonFontStyles.subTitle2_medium,
        color: "$primary",
    },
    title: {
        color: "$secondary",
    },
    acceptBtnView: {
        marginTop: moderateScale(8),
        marginBottom: moderateScale(12),
    },
    marginTop: {
        marginTop: moderateScale(8)
    },
    bottomBtnMarginTop: {
        marginTop: moderateScale(12)
    },
    redText: {
        color: '$scarlet',
    },
    hitSlop: {
        top: moderateScale(10),
        left: moderateScale(10),
        bottom: moderateScale(10),
        right: moderateScale(10)
    },
    showMoreButton: {
        backgroundColor: "white",
        paddingVertical: moderateScale(4),
        paddingHorizontal: moderateScale(8),
        borderRadius: moderateScale(18),
        flexDirection: "row",
        alignItems: "center",
        shadowColor: "#000",
        shadowOffset: {
            width: 0,
            height: 1,
        },
        shadowOpacity: 0.20,
        shadowRadius: 1.41,
        elevation: 2,
    },
    showBotton: {
        fontSize: moderateScale(10)
    },
    videoBg: {
        width: swidth > 920 ? "40%" : "100%",
        aspectRatio: 16 / 9,
        alignSelf: 'center',
    },
    showMoreSubButtonView: {
        borderRadius: moderateScale(12),
        borderColor: "$scarlet",
        borderWidth: moderateScale(1),
        marginEnd: moderateScale(4)
    },
    playIconMargin: {
        margin: moderateScale(4)
    },
    afterVpnImgView: {
        flexDirection: "column",
        flex: 1
    },
    alignCenter: {
        alignItems: "center"
    },
    videoModal: {
        flex: 1,
        marginHorizontal: 0
    }
})
export default styles