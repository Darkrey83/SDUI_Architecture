//import { StyleSheet } from 'react-native';
import EStyleSheet from 'react-native-extended-stylesheet';
import { moderateScale } from '../utils/Scaling';
import DeviceInfo, { isTablet } from 'react-native-device-info';
import { Platform } from 'react-native';
const styles = EStyleSheet.create({
    mainContainer: {
        flex: 1,
    },
    logoIcon: {
        alignSelf: 'center',
    },
    rowCenter: {
        flexDirection: 'row',
        justifyContent: 'flex-end',
        alignItems: "center"
    },
    utilButtonView: {
        position: 'absolute',
        marginTop: DeviceInfo.hasNotch ? moderateScale(54) : moderateScale(16),
        marginEnd: moderateScale(16),
        flexDirection: 'row',
    },
    statusView: {
        flexDirection: "row",
        marginTop: moderateScale(16),
    },
    topTwoBtnView: {
        flex: 1,
        flexDirection: 'row',
        justifyContent: 'flex-end',
    },
    instituteImg: {
        height: moderateScale(184, 0.3),
        borderBottomRightRadius: moderateScale(4),
        borderBottomLeftRadius: moderateScale(4),
    },
    instituteIconMainView: {
        alignItems: 'center',
    },
    logo: {
        height: "100%",
        borderRadius: moderateScale(4, 0.3),
    },

    articleTitle: {
        color: "$text1",
        fontSize: moderateScale(14),
        textAlign: 'center',
        paddingTop: moderateScale(8),
    },
    viewAllView: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: moderateScale(8),
    },
    viewAllTitle: {
        color: '$primary',
        marginRight: moderateScale(10, .3),
    },
    userProfileView: {
        borderRadius: moderateScale(4),
        backgroundColor: '$white',
        paddingVertical: moderateScale(16),
        paddingHorizontal: moderateScale(16),
        marginTop: moderateScale(16),
        marginBottom: moderateScale(14),
    },
    userProfileInnerView: {
        flexDirection: 'row',
    },
    flexRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    flexColumn: {
        flexDirection: 'column',
    },
    separator: {
        marginVertical: moderateScale(16),
    },
    border: {
        backgroundColor: "$stroke2",
        height: moderateScale(1)
    },
    userProfilePic: {
        height: moderateScale(40),
        width: moderateScale(40),
        borderRadius: moderateScale(20),
        marginEnd: moderateScale(10),
        marginStart: moderateScale(4),
        backgroundColor: "$secondary",
        alignItems: "center",
        justifyContent: "center"
    },
    userProfileTitle: {
        color: "$text1",
    },
    userProfileLightTitle: {
        color: '$text5',
        textAlignVertical: "top",
    },
    commonTitle: {
        color: "$text1",
        letterSpacing: 0.5,
        marginLeft: moderateScale(15),
        fontSize: moderateScale(14)
    },
    margin: {
        marginHorizontal: moderateScale(16),
        flex: 6,
    },
    icon: {
        color: "$primary",
        fontSize: moderateScale(12, .3)
    },
    buttonIcon: {
        color: "$text1",
        fontSize: (Platform.OS == 'ios' && isTablet) ? moderateScale(15, 0.2) : moderateScale(16, 0.3)
    },
    bottomView: {
        marginBottom: moderateScale(8),
        marginHorizontal: moderateScale(16),
    },
    bottomAppView: {
        flexDirection: 'row',
    },
    appVersionImg: {
        height: moderateScale(28),
        width: moderateScale(28),
        borderRadius: moderateScale(14),
    },
    appVersionTitle: {
        color: "$text5",
        fontSize: moderateScale(10),
    },
    followTitle: {
        color: "$text6",
        fontSize: moderateScale(12),
    },
    bottomAppInnerView: {
        flexDirection: 'row',
    },
    marginSeparator: {
        marginHorizontal: moderateScale(6)
    },
    followIcon: {
        backgroundColor: "$primary",
        paddingHorizontal: moderateScale(6),
        paddingVertical: moderateScale(6),
        borderRadius: moderateScale(12)
    },
    profileImageContainer: {
        marginLeft: moderateScale(16),
        // backgroundColor: "$avatarBg",
        borderRadius: 10,
        width: moderateScale(70, 0.3),
        height: moderateScale(70, 0.3),
        alignItems: "center",
        justifyContent: "center",
    },
    profileAvatarText: {
        fontSize: moderateScale(24, 0.3),
        fontWeight: "bold",
        color: "$white"
    },
    userProfileStatusText: {
        color: "$text3",
        textAlignVertical: "center",
        marginStart: moderateScale(16),
    },
    bottomLogoView: {
        elevation: 1,
        backgroundColor: '$white',
        width: moderateScale(28),
        height: moderateScale(28),
        borderRadius: moderateScale(16),
        justifyContent: "center",
        alignItems: "center",
        shadowColor: "$shadow2",
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
        elevation: 5,
    },
    bottomLogoImg: {
        width: moderateScale(18),
        height: moderateScale(18),
        borderRadius: moderateScale(16)
    },
    newMenuButtonRedDot: {
        backgroundColor: "$scarlet",
        borderRadius: 10,
        padding: moderateScale(4, 0.3),
        position: "absolute",
        top: 0,
        right: 0
    },
    bottomIntroView: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: moderateScale(18)
    },
    instituteIconView: {
        backgroundColor: "$white",
        borderRadius: moderateScale(6),
        marginTop: moderateScale(-36),
        shadowColor: "$shadow2",
        shadowOffset: {
            width: 0,
            height: 4,
        },
        shadowOpacity: 0.30,
        shadowRadius: 4.65,
        elevation: 8,
        justifyContent: "center",
        alignItems: "center",
        height: moderateScale(64),
        padding: moderateScale(4)
    },
    instituteIconViewWithoutBg: {
        borderRadius: moderateScale(6),
        marginTop: moderateScale(-36),
        justifyContent: "center",
        alignItems: "center",

    },
    logoView: {
        height: moderateScale(64),
        width: moderateScale(64),
    },
    logoViewMedium: {
        height: moderateScale(64),
        width: moderateScale(220),
    },
    logoViewLarge: {
        height: moderateScale(64),
        width: moderateScale(265),
    },
    innerCircle: {
        alignItems: 'center',
        justifyContent: 'center',
        right: -2,
        top: -2,
        width: moderateScale(10),
        borderRadius: moderateScale(5),
        height: moderateScale(10),
        position: 'absolute',
        backgroundColor: '$scarlet',
    },
    arrowSizeStyle: {
        width: moderateScale(28),
        height: moderateScale(12)
    },
    professionText: {
        color: "$text5",
        marginEnd: moderateScale(4),
    },
    subjectText: {
        color: "$text3",
        marginEnd: moderateScale(4),
    },
    placeholderStyle: {
        width: moderateScale(120),
        height: moderateScale(10),
        marginEnd: moderateScale(16),
        marginBottom: moderateScale(16)
    },
    placeholderView: {
        flexDirection: "row",
        flexWrap: 'wrap',
        flex: 1,
        marginTop: moderateScale(24),
        justifyContent: 'center',
    },
    statusTxtMainView: {
        justifyContent: 'center',
        alignItems: 'center',
        paddingTop: moderateScale(4),
    },
    statusTxtSubView: {
        borderRadius: 12,
        overflow: 'hidden',
        backgroundColor: "#CBE1E86B",
        paddingHorizontal: moderateScale(10)
    },
    statusTxtView: {
        padding: 4,
        textAlign: "center",
        fontSize: moderateScale(12, .3)
    },
    statusTxtInsideView: {
        fontSize: moderateScale(12, .3)
    },
    hitSlop: {
        bottom: 12,
        right: 12,
        top: 0,
        left: 0
    },
    tooltipStyle: {
        marginTop: moderateScale(4)
    },
    helpSupporttooltipStyle: {
        marginTop: moderateScale(26)
    },
    helpSupportarrowStyle: {
        marginStart: -moderateScale(130)
    },
    flexRowTop: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: moderateScale(26)
    },
    afterBorderFeedbackView: {
        marginBottom: moderateScale(12),
        justifyContent: 'flex-end'
    },
    usagePolicyBottom: {
        marginBottom: moderateScale(26)
    },
    marginTop: {
        marginTop: moderateScale(12),
    }
});

export default styles;