import EStyleSheet from 'react-native-extended-stylesheet';
import { moderateScale } from '../utils/Scaling';
import { isTablet } from 'react-native-device-info'
import { Platform, StyleSheet } from 'react-native';
import * as colorUtils from '../utils/colorUtils';

const styles = EStyleSheet.create({
    flex: {
        flex: 1
    },
    mainContainer: {
        backgroundColor: "$white",
        flex: 1,
    },
    subContainer: {
        flexDirection: "row",
        borderRadius: moderateScale(4),
        marginTop: moderateScale(12),
        marginBottom: moderateScale(8),
        marginStart: moderateScale(12),
        marginEnd: moderateScale(10),
        backgroundColor: "$white",
        flex: 1,
    },
    focusedSubContainer: {
        flexDirection: "row",
        borderRadius: moderateScale(4),
        borderColor: '$primary',
        borderWidth: 1,
        marginTop: moderateScale(12),
        marginBottom: moderateScale(8),
        marginHorizontal: moderateScale(16),
        backgroundColor: "$white",
        flex: 1,
    },
    addressBarEnabledStyle: {
        flex: 1,
        marginLeft: moderateScale(4),
        flexDirection: 'row',
    },
    inputViewText: {
        marginEnd: isTablet() ? moderateScale(32) : moderateScale(22),
        maxWidth: '100%',
        color: '$text3',
        fontSize: moderateScale(14),
    },
    topHeader: {
        flex: 0,
        backgroundColor: "$headerBottom"
    },
    rowCenter: {
        flexDirection: 'row',
        flex: 1,
        alignItems: 'center'
    },
    flexRow: {
        flexDirection: 'row',
        flex: 1
    },
    paddingHeight: {
        paddingBottom: isTablet() ? moderateScale(65) : Platform.OS == 'ios' ? moderateScale(80) : moderateScale(70),
    },
    bottomBar: {
        position: "absolute",
        bottom: 0,
        width: '100%',
        flexDirection: "row",
        backgroundColor: '$white',
        height: isTablet() ? moderateScale(65) : Platform.OS == 'ios' ? moderateScale(80) : moderateScale(70),
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        shadowColor: "$shadow2",
        shadowOffset: {
            width: 0,
            height: 7,
        },
        shadowOpacity: 0.43,
        shadowRadius: 9.51,
        elevation: 15,
        paddingHorizontal: moderateScale(32),
        paddingBottom: moderateScale(10),
    },
    textInputStyle: {
        color: "$text3",
        width: '100%',
        marginStart: moderateScale(5),
        fontSize: moderateScale(14)
    },
    isInputModeTextInputStyle: {
        flexDirection: 'row',
        position: 'absolute',
        backgroundColor: '$white',
        height: "100%",
        width: "100%",
        alignItems: 'center'
    },
    textInputWhiteListStyle: {
        color: "$text3",
        fontSize: moderateScale(14, 0.3)
    },
    headerBottomLine: {
        backgroundColor: '$bg02',
        height: moderateScale(2),
        width: '100%'
    },
    iconStyle: {
        color: "$text3",
        padding: moderateScale(4, 0.3),
        fontSize: moderateScale(18, 0.3)
    },
    rowFlexEnd: {
        // flex: 7,
        flexDirection: 'row',
        justifyContent: 'flex-end'
    },
    bottomBarFirstView: {
        // backgroundColor: 'red',
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
    },
    bottomBarSecondView: {
        // backgroundColor: 'pink',
        flexDirection: 'row',
        alignItems: 'center',
    },
    pdfError: {
        position: 'absolute',
        height: "100%",
        width: "100%",
        justifyContent: 'center',
        backgroundColor: 'white',
        top: moderateScale(60)
    },
    margin8: {
        marginHorizontal: moderateScale(8)
    },
    snackBarView: {
        position: 'absolute',
        left: 1,
        right: 1,
        borderRadius: moderateScale(6),
        backgroundColor: '$green',
        marginHorizontal: moderateScale(12),
        paddingHorizontal: moderateScale(12),
        paddingVertical: moderateScale(4),
    },
    snackBarExternalAlertMainView: {
        marginHorizontal: moderateScale(12),
        borderRadius: moderateScale(6),
    },
    snackBarExternalAlertSubView: {
        backgroundColor: colorUtils.hexToRgbA(EStyleSheet.value('$Orange'), .6),
        borderRadius: moderateScale(6),
        paddingHorizontal: moderateScale(12),
        paddingVertical: isTablet() ? moderateScale(6) : 0,
    },
    snackBarExternalAlertView: {
        borderRadius: moderateScale(6),
        position: 'absolute',
        backgroundColor: '$white',
        left: 1,
        right: 1,
    },
    whiteIcon: {
        color: '$white',
    },
    otherIcon: {
        color: '$iconOther',
    },
    topIconView: {
        paddingHorizontal: moderateScale(2),
        paddingVertical: moderateScale(2),
        marginHorizontal: moderateScale(4),
        color: '$primary',
    },
    whiteListTopIconView: {
        paddingHorizontal: moderateScale(2),
        paddingVertical: moderateScale(2),
        marginHorizontal: moderateScale(2),
        color: '$text3',
    },
    topIconSubView: {
        justifyContent: "center",
        paddingHorizontal: moderateScale(4),
    },
    bookmarkDownloadSubIconView: {
        color: '$white',
        paddingHorizontal: moderateScale(4),
        paddingVertical: moderateScale(4),
    },
    pdfPlaceholderBottom: {
        position: 'absolute',
        top: -10,
        right: -5,
    },
    iconMargin: {
        marginHorizontal: moderateScale(14)
    },
    iconMarginEnd: {
        marginHorizontal: moderateScale(14),
        padding: moderateScale(4, 0.3)
    },
    marginLottie: {
        marginEnd: moderateScale(2)
    },
    iconSaveMargin: {
        marginStart: moderateScale(14),
        marginEnd: moderateScale(5)
    },
    pdfIcon: {
        height: moderateScale(14),
        width: moderateScale(14)
    },
    crossIcon: {
        justifyContent: "center",
    },
    headerSeparator: {
        height: '70%',
        width: moderateScale(1),
        alignSelf: "center",
        backgroundColor: '$stroke1'
    },
    headerTopView: {
        flexDirection: "row",
        height: moderateScale(60),
    },
    hitSlop: {
        top: moderateScale(10),
        left: moderateScale(10),
        bottom: moderateScale(10),
        right: moderateScale(10)
    },
    snackBarAlertTxt: {
        flex: 1,
        marginHorizontal: moderateScale(8),
        padding: moderateScale(8),
        color: '$white'
    },
    browserViewAlertTxt: {
        flex: 1,
        marginHorizontal: moderateScale(8),
        padding: moderateScale(8),
        color: '$text3'
    },
    backArrow: {
        marginStart: moderateScale(16),
        alignSelf: "center",
        marginTop: moderateScale(8)
    },
    imageLottie: {
        width: moderateScale(42),
        height: moderateScale(38),
    },
    aichatBotStyle: {
        bottom: moderateScale(80),
    },
    shareIconHeaderStyle: {
        justifyContent: 'center',
        alignItems: 'center',
        marginEnd: moderateScale(16)
    },
    blurOverlay: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        // zIndex: 100,
    },
    secondView: {
        flex: 1,
        justifyContent: 'flex-end',
        flexDirection: 'row',
        marginEnd: moderateScale(20)
    }
})
export default styles