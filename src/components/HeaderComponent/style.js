import { Dimensions, StyleSheet } from "react-native";
import DeviceInfo from "react-native-device-info";
import EStyleSheet from "react-native-extended-stylesheet";
import { moderateScale } from "../../utils/Scaling";
import { FONTS } from "../../fonts";

export const styles = EStyleSheet.create({
    mainView: {
        borderBottomColor: "$bg02",
        borderBottomWidth: 1,
    },
    headerContainer: {
        borderBottomLeftRadius: moderateScale(16, 0.3),
    },
    gradientView: {
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
    },
    strokeView: {
        width: moderateScale(1),
        backgroundColor: '$stroke1',
        marginHorizontal: moderateScale(8)
    },
    searchMainView: {
        flexDirection: 'row',
        height: moderateScale(44),
        backgroundColor: "transparent",
        marginHorizontal: moderateScale(16),
    },
    inputView: {
        flex: 1,
        paddingHorizontal: moderateScale(12),
        color: '$text1',
        height: "100%",
        fontSize: moderateScale(14, 0.3),
        fontFamily: FONTS.medium,
    },
    insideTextAreaView: {
        flex: 1,
        flexDirection: "row",
        alignItems: 'center',
        height: "100%"
    },
    crossIconView: {
    },
    logoView: {
        backgroundColor: "$white",
        borderRadius: moderateScale(4, 0.3),
        height: moderateScale(44),
        marginEnd: moderateScale(16, 0.3),
        shadowColor: '$shadow1',
        shadowOffset: {
            width: 0,
            height: 3,
        },
        shadowOpacity: 0.29,
        shadowRadius: 4.65,
        elevation: 7,
        justifyContent: "center",
        alignItems: "center",
        padding: moderateScale(4)
    },
    logoViewMedium: {
        backgroundColor: "$white",
        borderRadius: moderateScale(4, 0.3),
        width: moderateScale(200, 0.3),
        height: moderateScale(44),
        marginEnd: moderateScale(16, 0.3),
        shadowColor: '$shadow1',
        shadowOffset: {
            width: 0,
            height: 3,
        },
        shadowOpacity: 0.29,
        shadowRadius: 4.65,
        elevation: 7,
        justifyContent: "center",
        padding: moderateScale(4)
    },
    logoViewLarge: {
        backgroundColor: "$white",
        borderRadius: moderateScale(4, 0.3),
        width: moderateScale(96, 0.3),
        height: moderateScale(44),
        marginEnd: moderateScale(16, 0.3),
        shadowColor: '$shadow1',
        shadowOffset: {
            width: 0,
            height: 3,
        },
        shadowOpacity: 0.29,
        shadowRadius: 4.65,
        elevation: 7,
        justifyContent: "center",
        padding: moderateScale(2)
    },
    selfCenter: {
        alignSelf: 'center',
    },
    logoImg: {
        height: "100%",
        borderRadius: moderateScale(4, 0.3),
    },
    rowCenter: {
        alignItems: 'center',
        flexDirection: 'row',
        alignSelf: 'center',
        justifyContent: "center",
    },
    visibleSearch: {
        flexDirection: "row",
        justifyContent: 'center',
        alignItems: "center"
    },
    iconArrow: {
        // backgroundColor:"red",
        marginStart: moderateScale(8)
    }
    ,
    blurView: { paddingBottom: moderateScale(20) }
    ,
    androidView: { paddingBottom: moderateScale(20) },
    mainContainerDropDown: {
        alignItems: 'flex-end',
        position: 'absolute',
        bottom: 0,
        top: 0,
        right: 0,
        left: 0,
        marginHorizontal: moderateScale(16),
    },
    traingleView: { width: moderateScale(18), position: 'absolute', right: 0, bottom: 0 },
    dropViewOneRight: {
        width: moderateScale(40, 0.2),
        backgroundColor: '$white',
        justifyContent: 'center',
        alignItems: 'center',
        marginEnd: moderateScale(0.4)
    },
    dropViewOne: {
        height: "4%",
        flexDirection: "row",
        borderRadius: moderateScale(12, 0.3),
    },
    dropViewTwo: {
        marginTop: -1,
        borderBottomRightRadius: moderateScale(4, 0.3),
        borderBottomLeftRadius: moderateScale(4, 0.3),
        borderTopStartRadius: moderateScale(4, 0.3),
        backgroundColor: '$white',
        overflow: 'hidden',
    },
    searchListItem: {
        flex: 1,
        flexDirection: 'column',
        paddingHorizontal: moderateScale(4),
        marginVertical: moderateScale(4)
    },
    dropViewTwoPadding: {
        paddingTop: moderateScale(12),
        paddingBottom: moderateScale(20),
        // elevation:5
    },
    flatListView: {
        // marginBottom: moderateScale(30),
        paddingHorizontal: moderateScale(12),
    },
    searchEngineText: {
        color: '$text1',
        paddingHorizontal: moderateScale(16),
        marginBottom: moderateScale(8)
    },
    searchView: {
        backgroundColor: '$white',
        flexDirection: 'row',
        borderBottomStartRadius: moderateScale(4, 0.3),
        borderTopRightRadius: moderateScale(4, 0.3),
        borderTopLeftRadius: moderateScale(4, 0.3),
        shadowColor: '$shadow1',
        shadowOffset: {
            width: 0,
            height: 3,
        },
        shadowOpacity: 0.29,
        shadowRadius: 4.65,
        alignItems: 'center',
    },
    imgmicrophone: {
        width: moderateScale(20),

    },
    traingleCorner: {
        transform: [{ rotate: '-90deg' }],
    },
    changeSearchEngine: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: moderateScale(10),
    },
    searchEngineListView: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: moderateScale(14),
        backgroundColor: '$bg07',
        borderRadius: moderateScale(4, 0.3),
    },
    leftIconImage: {
        width: moderateScale(16),
        height: moderateScale(16),
    },
    searchListIcon: {
        width: moderateScale(15),
        height: moderateScale(16),
        marginEnd: moderateScale(9)
    },
    hitSlop: {
        bottom: moderateScale(12),
        right: moderateScale(15),
        top: moderateScale(12),
        left: moderateScale(15)
    },
    recordingModal: {
        margin: 0,
        flex: 1,
        justifyContent: "flex-end",
        alignItems: "center",
    },
    recordingContainer: {
        padding: moderateScale(16),
        backgroundColor: "$white",
        flex: 0,
        borderTopRightRadius: moderateScale(12),
        borderTopLeftRadius: moderateScale(12),
        width: "100%",
        alignItems: 'center',
    },
    homeSpeakTxt: {
        color: "$text5",
        fontSize: moderateScale(16)
    },
    homeSpeakTxtHeight: {
        marginTop: moderateScale(54),
        justifyContent: 'center'
    },
    speechText: {
        marginTop: moderateScale(16),
        marginBottom: moderateScale(18),
        color: "$text4"
    },
    speakNowAnimatedView: {
        justifyContent: "center",
        alignItems: 'center',
        backgroundColor: '$primary',
        borderRadius: moderateScale(30),
        width: moderateScale(60),
        height: moderateScale(60),
    },
    startRecognizing: {
        borderRadius: moderateScale(50),
    },
    buttonContainer: {
        flexDirection: "row",
        justifyContent: "flex-end",
        marginTop: 12
    },
    newMenuButtonRedDot: {
        backgroundColor: "$scarlet",
        borderRadius: moderateScale(10),
        padding: moderateScale(4, 0.3),
        position: "absolute",
        top: -2,
        right: -2
    },
    invisibleOverlay: {
        position: "absolute",
        top: 0,
        bottom: 0,
        right: 0,
        left: 0,
        backgroundColor: "#00000010"
    },
    logoIcon: {
        alignSelf: 'center',
    },
    notifierView: {
        backgroundColor: "$white",
        borderRadius: moderateScale(4, 0.3),
        width: moderateScale(44, 0.3),
        height: moderateScale(44),
        marginStart: moderateScale(16, 0.3),
        shadowColor: '$shadow1',
        shadowOffset: {
            width: 0,
            height: 3,
        },
        shadowOpacity: 0.29,
        shadowRadius: 4.65,
        elevation: 7,
        justifyContent: "center",
        alignItems: "center",
        padding: moderateScale(4)
    },
    notifierWithoutBg: {
        borderRadius: moderateScale(4, 0.3),
        height: moderateScale(44),
        marginStart: moderateScale(16, 0.3),
        justifyContent: "center",
        alignItems: "center",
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
    defaultLogoContainer: {
        height: moderateScale(44),
        width: moderateScale(44),
        alignItems: "center",
        justifyContent: "center"
    },
    voiceSubView: {
        alignItems: "center",
        justifyContent: "center"
    },
    arrowSizeStyle: {
        width: moderateScale(28),
        height: moderateScale(12)
    }
})
