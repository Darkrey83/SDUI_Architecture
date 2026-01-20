import EStyleSheet from 'react-native-extended-stylesheet';
import { moderateScale } from '../utils/Scaling';
import * as colorUtils from '../utils/colorUtils';
import { isTablet } from 'react-native-device-info';
import { CommonFontStyles } from '../fonts';

const styles = EStyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'space-between'
    },
    mainContainer: {
        marginBottom: moderateScale(16),
        paddingBottom: moderateScale(16),
        backgroundColor: colorUtils.hexToRgbA(EStyleSheet.value('$bg01'), 0.4),
        paddingTop: moderateScale(8)
    },
    subContainer: {
        justifyContent: 'space-between',
        marginVertical: moderateScale(8),
        paddingHorizontal: moderateScale(16),
        flexDirection: "row",
    },
    flex: {
        flex: 1,
        marginHorizontal: moderateScale(16)
    },
    errorOpacity: {
        opacity: 0.3
    },
    headerTxtStyle: {
        maxWidth: "10%",
        fontSize: moderateScale(10),
        marginLeft: moderateScale(4)
    },
    searchIconStyle: {
        color: '$iconOther',
        fontSize: moderateScale(16),
    },
    moreText: {
        color: '$text1',
    },
    subHeaderTitle: {
        marginStart: moderateScale(4),
        color: '$text1',
    },
    disableText: {
        color: "$text9",
    },
    contentContainerStyle: {
        paddingHorizontal: moderateScale(8)
    },
    isIndependentListStyle: {
        marginTop: moderateScale(10)
    },
    showErrorView: {
        width: "80%",
        flexDirection: 'row',
        justifyContent: 'flex-start',
        alignItems: 'center'
    },
    showErrorBottomView: {
        zIndex: 99,
        position: "absolute",
        justifyContent: 'center',
        alignItems: 'center',
        left: 0,
        right: 0,
        bottom: 0,
        top: 0
    },
    showErrorIconView: {
        fontSize: moderateScale(20),
        paddingBottom: 6
    },
    mainCardContainer: {
        height: isTablet() ? moderateScale(140, .4) : moderateScale(140),
        borderRadius: moderateScale(4),
        paddingVertical: moderateScale(10),
        paddingHorizontal: moderateScale(10),
        backgroundColor: '$white',
        flexDirection: 'row',
    },
    footerBannerContainer: {
        paddingVertical: moderateScale(6),
        paddingHorizontal: moderateScale(6),
    },
    mainCardFooterContainer: {
        padding: moderateScale(6),
        backgroundColor: "$white",
        borderRadius: moderateScale(4),
        justifyContent: 'center',
        alignItems: 'center',
        height: isTablet() ? moderateScale(140, .4) : moderateScale(140),
    },
    mainCardFooterSubContainer: {
        flex: 1,
        width: '100%',
        borderRadius: moderateScale(2),
    },
    rowCenter: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    bottomRowCenter: {
        paddingEnd: moderateScale(10),
        justifyContent: 'flex-end',
    },
    beforeSenderIconView: {
        flexDirection: 'row'
    },
    shouldGrayOut: {
        opacity: 0.3
    },
    senderIconView: {
        marginRight: moderateScale(10),
    },
    iconRight: {
        color: '$iconOther'
    },
    instituteTitle: {
        flex: 1,
        marginEnd: moderateScale(10),
        color: '$text2'
    },
    foolterSubTitle: {
        color: '$text4',
        textAlign: 'center',
        marginTop: moderateScale(2),
        fontSize: moderateScale(12, .3),
        marginHorizontal: moderateScale(40),
    },
    publisherTitle: {
        color: '$text4',
        fontSize: moderateScale(12, .3),
        paddingVertical: moderateScale(6),
    },
    authorTitle: {
        marginStart: moderateScale(6),
        fontSize: moderateScale(13, .3),
        color: '$text4',
    },
    orderDateTxt: {
        fontSize: moderateScale(12, .3),
        color: '$text1',
    },
    statusTxt: {
        fontSize: moderateScale(10, .3),
        color: '$text1',
    },
    domainTxt: {
        fontSize: moderateScale(12, .3),
        color: '$text9',
    },
    orderDetailTxtMargin: {
        marginTop: moderateScale(8)
    },
    statusContainer: {
        borderRadius: moderateScale(20),
        paddingVertical: moderateScale(6),
        paddingHorizontal: moderateScale(12),
        flexDirection: 'row',
        justifyContent: 'flex-end'
    },
    orderText: {
        fontSize: moderateScale(12, .3),
        color: "$text4"
    },
    pipeLineView: {
        marginHorizontal: moderateScale(8),
        color: "$text4"
    },
    contentRemoteFooterImage: {
        flex: 1,
        borderRadius: moderateScale(4),
        borderWidth: 0.5,
        borderColor: '$stroke1',
    },
    infoStyle: {
        right: 0,
        position: 'absolute',
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '$white',
        height: isTablet() ? 34 : 24,
        width: isTablet() ? 34 : 24,
        borderRadius: isTablet() ? 17 : 12,
        zIndex: 999,
        shadowColor: "$shadow2",
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: 0.23,
        shadowRadius: 2.62,
        elevation: 4,
    },
    insituteRecText: {
        paddingStart: moderateScale(6),
        textAlign: 'center',
        color: "$text2",
    },
    icon: {
        color: '$iconOther',
    },
    rowCenter: {
        flexDirection: 'row',
        alignItems: 'center'
    },
    contentTitleWidth: {
        marginEnd: moderateScale(30)
    },
    lockIcon: {
        fontSize: moderateScale(13, .3),
        color: '$iconOther',
        alignItems: 'center',
    },
    headarTitleIcon: {
        color: '$iconOther'
    },
    footerInstituteMainIconView: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center'
    },
    footerInstituteIconView: {
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: moderateScale(18),
        height: moderateScale(36),
        width: moderateScale(36),
        marginBottom: moderateScale(8),
        backgroundColor: colorUtils.hexToRgbA(EStyleSheet.value("$openAccessGradient1"), .1),
    },
    footerInstituteIcon: {
        color: "$openAccessGradient1",
        justifyContent: 'center',
        alignItems: 'center',
        fontSize: moderateScale(16)
    },
    footerRadius: {
        borderRadius: moderateScale(2)
    },
    arrowSizeStyle: {
        width: moderateScale(28),
        height: moderateScale(12)
    },
    p: {
        marginHorizontal: moderateScale(8),
        ...CommonFontStyles.header1_bold,
        color: '$text4',
        textAlign: 'center',
        marginTop: moderateScale(2),
    },
    a: {
        ...CommonFontStyles.header1_bold,
        color: "$openAccessLink",
        textAlign: 'center',
    },
    lockView: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        height: moderateScale(20),
        width: moderateScale(64),
        marginStart: moderateScale(4),
        backgroundColor: '$white',
        borderRadius: moderateScale(10),
        borderWidth: 1,
        borderColor: "$stroke2",
    },
    tagView: {
        alignItems: 'center',
        backgroundColor: "$scarlet",
        justifyContent: "center",
        borderRadius: moderateScale(22),
        paddingHorizontal: moderateScale(5),
        paddingVertical: moderateScale(3),
        marginEnd: moderateScale(4)
    },
    betaTxt: {
        fontSize: moderateScale(9, .3),
        color: "$scarlet"
    },
    pipview: {
        marginHorizontal: moderateScale(4),
        width: 1,
        height: '100%',
        backgroundColor: '$stroke2'
    },
    _renderEmptyItemInsideView: {
        borderRadius: moderateScale(4),
        width: "100%",
        height: isTablet() ? moderateScale(140, .4) : moderateScale(140),
        marginBottom: moderateScale(14)
    },
    contentRemoteUniversalImage: {
        width: moderateScale(92),
        height: moderateScale(120),
        borderRadius: moderateScale(4),
        borderWidth: 0.5,
        borderColor: '$stroke1',
        marginEnd: moderateScale(8),
    },
    foolterTitle: {
        color: '$text2',
        marginBottom: moderateScale(2),
        textAlign: 'center'
        // marginStart: moderateScale(4)
    },
    lockIcon: {
        color: "$openAccessLockIcon1",
        justifyContent: 'center',
        alignItems: 'center',
        fontSize: moderateScale(18)
    },
    oaHeader: {
        marginVertical: moderateScale(4),
        marginStart: moderateScale(12)
    },
    oaDisbledTitle: {
        fontSize: moderateScale(15, .3),
        color: 'black',
    },
    oaDisbledDesc: {
        marginTop: moderateScale(6),
        fontSize: moderateScale(13, .3),
        color: '$text5',
    },
    oaEnableRecDesc: {
        marginStart: moderateScale(12),
        fontSize: moderateScale(14, .3),
        color: '$text4',
    },
    toggleView: {
        flexDirection: 'row',
        justifyContent: 'flex-end',
        marginBottom: moderateScale(8)
    },
    contentRemoteUniversalImagePlaceholder: {
        width: moderateScale(92),
        height: moderateScale(120),
        borderRadius: moderateScale(4),
        marginEnd: moderateScale(8),
        backgroundColor: '$openAccessGradient11'
    },
    lockPlaceholderView: {
        height: moderateScale(50),
        justifyContent: 'center',
        alignItems: 'center',
        width: moderateScale(50),
        borderRadius: moderateScale(50) / 2,
        shadowColor: '$shadow2',
        shadowOffset: {
            width: 0,
            height: 7,
        },
        shadowOpacity: 0.43,
        shadowRadius: 9.51,
        elevation: 15,
        backgroundColor: '$white',
        zindex: 1
    },
    lockPlaceholderMainView: {
        justifyContent: 'center',
        alignItems: 'center',
        position: 'absolute',
        top: 0,
        right: 0,
        left: 0,
        bottom: 0,
        zindex: 1
    },
    lockPlaceholderSubView: {
        opacity: 0.3,
        flexDirection: 'row',
        zindex: 1
    },
    betaLockIcon: {
        fontSize: moderateScale(12, .3),
        color: '$iconOther',
        alignItems: 'center',
    },
    footerInstituteMainIconView: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center'
    },
    footerInstituteIconView: {
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: moderateScale(18),
        height: moderateScale(36),
        width: moderateScale(36),
        marginBottom: moderateScale(8),
        backgroundColor: colorUtils.hexToRgbA(EStyleSheet.value("$openAccessGradient1"), .1),
    },
    footerInstituteIcon: {
        color: "$openAccessGradient1",
        justifyContent: 'center',
        alignItems: 'center',
        fontSize: moderateScale(16)
    },
    footerRadius: {
        borderRadius: moderateScale(2)
    },
})

export default styles;