import EStyleSheet from "react-native-extended-stylesheet";
import { moderateScale } from "../utils/Scaling";
import * as colorUtils from "../utils/colorUtils";
import { isTablet } from "react-native-device-info";
import { CommonFontStyles } from "../fonts";

const styles = EStyleSheet.create({
    handleIndicatorStyle: {
        display: 'none',
    },
    flex: {
        flex: 1
    },
    popupMenu: {
        backgroundColor: "$white",
        borderTopLeftRadius: moderateScale(20),
        borderTopRightRadius: moderateScale(20),
        paddingBottom: isTablet() ? moderateScale(20) : moderateScale(30)
    },
    mainTitle: {
        marginTop: moderateScale(4),
        marginStart: moderateScale(8),
        color: '$text2',
    },
    title: {
        fontSize: moderateScale(14, .3),
        color: '$text1',
    },
    detailTitle: {
        marginTop: moderateScale(4),
        marginStart: moderateScale(8),
        color: '$text2',
        fontSize: moderateScale(14, .3),
    },
    backdropComponent: {
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%'
    },
    row: {
        flexDirection: "row",
    },
    rowCenter: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    paddingHorizontal: {
        flex: 1,
        paddingHorizontal: moderateScale(16),
    },
    rowInstView: {
        justifyContent: 'space-between',
        flexDirection: "row",
        alignItems: 'center',
    },
    textView: {
        paddingBottom: moderateScale(16),
        paddingHorizontal: moderateScale(16)
    },
    contentImageOuterView: {
        borderRadius: moderateScale(4),
    },
    contentImageView: {
        borderRadius: moderateScale(4),
        width: moderateScale(64),
        height: moderateScale(82),
        justifyContent: 'center',
        alignItems: 'center',
    },
    contentRemoteImage: {
        width: moderateScale(64),
        height: moderateScale(82),
        borderRadius: moderateScale(4),
        borderWidth: 0.5,
        borderColor: '$stroke1'
    },
    instituteRecTxtBg1: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: colorUtils.hexToRgbA(EStyleSheet.value('$skyBlue'), .3),
        borderRadius: moderateScale(20),
        paddingHorizontal: moderateScale(8),
        paddingVertical: moderateScale(4),
        marginStart: moderateScale(8)
    },
    instituteRecTxtInvisible: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: moderateScale(20),
        paddingHorizontal: moderateScale(8),
        paddingVertical: moderateScale(4),
        marginStart: moderateScale(8)
    },
    instituteRecTxtBg2: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: moderateScale(20),
        paddingHorizontal: moderateScale(8),
        paddingVertical: moderateScale(4)
    },
    instituteRecOAMargin: {
        marginHorizontal: moderateScale(8),
    },
    instituteRecTxt: {
        color: '$primary',
        fontSize: isTablet() ? moderateScale(11, .3) : moderateScale(9, .3)
    },
    status1Txt: {
        textAlign: 'center',
        color: '$text1',
        fontSize: isTablet() ? moderateScale(11, .3) : moderateScale(11, .3)
    },
    status2Txt: {
        textAlign: 'center',
        fontSize: isTablet() ? moderateScale(11, .3) : moderateScale(11, .3)
    },
    status3Txt: {
        fontSize: moderateScale(9, .3)
    },
    liketxt: {
        color: '$primary',
        textAlign: 'center',
        fontSize: moderateScale(10, .3),
        marginEnd: moderateScale(4)
    },
    disLikeTxt: {
        color: '$scarlet',
        textAlign: 'center',
        fontSize: moderateScale(10, .3),
        marginEnd: moderateScale(4)
    },
    showMoreLessText: {
        marginBottom: moderateScale(8),
        color: '$primary',
        fontSize: moderateScale(14, .3),
    },
    openInPdfText: {
        color: '$primary',
        fontSize: moderateScale(12, .3),
    },
    primaryIcon: {
        color: '$primary'
    },
    disLikeIcon: {
        color: '$scarlet'
    },
    downloadOpenInIcon: {
        color: '$primary'
    },
    openInIcon: {
        marginStart: moderateScale(4),
        color: '$primary'
    },
    instIcon: {
        marginEnd: moderateScale(6),
        color: '$text2',
    },
    separator: {
        height: moderateScale(1),
        backgroundColor: '$stroke1',
        marginBottom: moderateScale(14),
    },
    likeView: {
        justifyContent: 'space-between',
        marginTop: moderateScale(12),
        marginBottom: moderateScale(16)
    },
    likeDisLikeBg1: {
        paddingHorizontal: moderateScale(12),
        paddingVertical: moderateScale(6),
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: moderateScale(22),
        borderWidth: 0.5,
        borderColor: "$stroke1",
    },
    likeDisLikeBg2: {
        paddingHorizontal: moderateScale(12),
        paddingVertical: moderateScale(6),
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: moderateScale(22),
        borderWidth: 0.5,
        borderColor: "$stroke1",
        marginStart: moderateScale(6)
    },
    openInBrowserPdfView: {
        paddingHorizontal: moderateScale(8),
        alignItems: 'center',
        justifyContent: 'center',
        height: moderateScale(30),
        borderRadius: moderateScale(22),
        borderWidth: 0.5,
        borderColor: "$primary",
        marginEnd: moderateScale(6)
    },
    openInBrowserPdfView2: {
        paddingHorizontal: moderateScale(8),
        alignItems: 'center',
        justifyContent: 'center',
        height: moderateScale(30),
        width: moderateScale(30),
        borderRadius: moderateScale(30) / 2,
        borderWidth: 0.5,
        borderColor: "$primary",
        marginEnd: moderateScale(6)
    },
    commonMarginVertical: {
        marginVertical: moderateScale(8)
    },
    shadowWrapper: {
        marginTop: moderateScale(16),
        alignItems: 'center',
    },
    backgroundMarkerView: {
        paddingVertical: moderateScale(12),
        width: '100%',
        // height: moderateScale(120),
        borderRadius: moderateScale(8),
        backgroundColor: 'rgb(255, 253, 248)',
        borderWidth: 1,
        borderColor: '$stroke1',
        position: 'relative',
        alignItems: 'center',
    },
    arrowDown: {
        position: 'absolute',
        top: -10,
        width: 0,
        height: 0,
        borderStyle: 'solid',
        overflow: 'hidden',
        borderTopWidth: 12,
        borderRightWidth: 10,
        borderBottomWidth: 0,
        borderLeftWidth: 10,
        borderTopColor: 'rgb(255, 253, 245)',
        borderRightColor: 'transparent',
        borderBottomColor: 'transparent',
        borderLeftColor: 'transparent',
        transform: [{ rotate: "180deg" }],
        zIndex: 9999,
    },
    arrowDown2: {
        position: 'absolute',
        top: -11,
        width: 0,
        height: 0,
        borderStyle: 'solid',
        overflow: 'hidden',
        borderTopWidth: 16,
        borderRightWidth: 14,
        borderBottomWidth: 0,
        borderLeftWidth: 14,
        borderTopColor: "$stroke1",
        borderRightColor: 'transparent',
        borderBottomColor: 'transparent',
        borderLeftColor: 'transparent',
        transform: [{ rotate: "180deg" }],
    },
    bottomLikedislikeMargin: {
        marginVertical: moderateScale(10)
    },
    infoIconMargin: {
        marginStart: moderateScale(4),
    },
    arrowSizeStyle: {
        width: moderateScale(28),
        height: moderateScale(12)
    },
    p: {
        ...CommonFontStyles.subTitle2_medium,
        color: '$text4',
        textAlign: 'center',
        marginTop: moderateScale(2),
    },
    a: {
        ...CommonFontStyles.header1_bold,
        color: "$openAccessLink",
        fontSize: moderateScale(12, .3)
    },
    iconArrow: {
        color: '$text4',
        fontSize: moderateScale(12, .3),
    },
    iconCite: {
        fontSize: moderateScale(14, .3),
        marginTop: moderateScale(4),
        marginEnd: moderateScale(6)
    },
    citeTxt: {
        fontSize: moderateScale(14, .3),
        color: '$text2',
        textDecorationLine: "underline",
    },

    rowCenterApproval: {
        flexDirection: "row",
        paddingHorizontal: moderateScale(16),
    },
    onlyRow: {
        flexDirection: 'row'
    },
    citationLikeSeperator:{
        marginTop: moderateScale(16),
    }
})

export default styles;