import { Platform, Dimensions } from 'react-native';
import EStyleSheet from 'react-native-extended-stylesheet';
import { moderateScale } from '../utils/Scaling';
import { isIphoneX } from '../components/IPhoneXHelper';
import DeviceInfo, { isTablet } from 'react-native-device-info';

var swidth = Dimensions.get('window').width;
var authWidth = swidth > 700 ? "70%" : "100%"
const { height: SCREEN_HEIGHT } = Dimensions.get('window');

const styles = EStyleSheet.create({
    instituteImg: {
        height: moderateScale(184, .3),
        borderBottomRightRadius: moderateScale(4),
        borderBottomLeftRadius: moderateScale(4),
    },
    mainContainer: {
        flex: 1,
    },
    iconInputnew: {
        marginVertical: moderateScale(8, 0.2),
    },
    iconInputFP: {
        flexDirection: 'row',
        alignItems: 'center',
        marginLeft: moderateScale(16, 0.3),
        marginRight: moderateScale(16, 0.3),
        marginTop: moderateScale(10, 0.3)
    },
    invalidIconInput: {
        borderColor: "red"
    },
    validIconInput: {
        borderBottomColor: "green"
    },
    OtherProtocolsLoginbtContainer: {
        backgroundColor: '$white',
        borderRadius: moderateScale(4),
        marginVertical: moderateScale(8, 0.3),
        borderWidth: 1,
        borderColor: "$primary",
        paddingVertical: moderateScale(12),
        justifyContent: "center",
        marginHorizontal: moderateScale(16, 0.2),
    },
    mainButtonContainerFP: {
        backgroundColor: 'red',
        borderRadius: 4,
        justifyContent: "center",
        marginTop: moderateScale(24, 0.2),
        marginBottom: moderateScale(8),
        height: moderateScale(44)
    },
    submitButtonFPContainer: {
        flex: 1,
        backgroundColor: '$primary',
        alignItems: "center",
        borderRadius: moderateScale(4),
        paddingVertical: moderateScale(12),
    },
    submitButtonFPContainerdisabled: {
        flex: 1,
        backgroundColor: '$skyBlue',
        alignItems: "center",
        borderRadius: moderateScale(4),
        paddingVertical: moderateScale(12),
    },
    cancel: {
        alignItems: "center",
        backgroundColor: "$white",
        borderRadius: moderateScale(4),
        paddingVertical: moderateScale(12),
        borderWidth: 1,
        borderColor: "$primary",
        marginEnd: moderateScale(16, 0.3),
    },
    submitButtonTextFB: {
        color: "$white"
    },
    fpContainer: {
        flex: 1,
        alignItems: "flex-end",
        marginTop: moderateScale(2, 0.2),
    },
    mainButtonText: {
        color: '$primary',
        textAlign: 'center',
        fontSize: moderateScale(14, 0.3),
        paddingHorizontal: moderateScale(24, 0.2),
    },
    mainButtonTextSign: {
        color: '$white',
        textAlign: 'center',
    },
    otherButtonContainerFP: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginHorizontal: moderateScale(16, 0.3),
        marginTop: moderateScale(26, 0.2),
        flex: 1
    },
    otherButtonContainerReset: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: moderateScale(26, 0.2),
    },
    otherButtonSU: {
        color: '$secondary',
    },
    otherButtonSUDisable: {
        color: 'grey',
    },
    otherButtonCancel: {
        color: '$primary',
    },
    otherButtonFp: {
        color: '$secondary',
    },
    learnMoreContainer: {
        position: 'absolute',
        bottom: 0,
        width: '100%',
        borderColor: "$bg06",
        borderTopWidth: 1,
        alignItems: 'center',
        paddingHorizontal: moderateScale(16, 0.2),
        zIndex: 1,
    },
    learnMoreText: {
        color: '$text3',
        fontSize: moderateScale(15)
    },
    hrMainContainer: {
        margin: 12,
        height: 1,
        alignItems: 'center',
        marginVertical: moderateScale(18, 0.2)
    },
    hrMainView: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        justifyContent: 'center',
        alignItems: 'center',
    },
    hrView: {
        marginHorizontal: moderateScale(16, 0.2),
        flexDirection: 'row',
        alignItems: 'center',

    },
    hrText: {
        color: "grey",
        marginHorizontal: moderateScale(8)
    },
    hrTextLine: {
        backgroundColor: "$text7",
        height: 0.5,
        flex: 1,
    },
    googleMainContainer: {
        marginHorizontal: moderateScale(16, 0.2),
        marginVertical: moderateScale(8, 0.2),
        backgroundColor: '$white',
        borderRadius: 4,
        justifyContent: "center",
        alignItems: 'center',
        flexDirection: "row",
        borderColor: "$primary",
        borderWidth: 1,
        paddingVertical: moderateScale(10),
    },
    googleImage: {
        width: moderateScale(16, 0.1),
        height: moderateScale(16, 0.1)
    },
    googleText: {
        color: '$primary',
        fontSize: moderateScale(15, 0.3),
        marginStart: moderateScale(8, 0.2)
    },
    authLoadingView: {
        position: 'absolute',
        left: 0,
        right: 0,
        top: 0,
        bottom: 0,
        alignItems: 'center',
        justifyContent: 'center',
    },
    authLoading: {
        position: 'absolute',
        left: 0,
        right: 0,
        top: 0,
        bottom: 0,
        opacity: 0.5,
        backgroundColor: 'grey',
        zIndex: 1
    },
    cbView: {
        marginTop: 18,
    },
    cbContainerView: {
        alignItems: 'flex-start'
    },
    cbTextView: {
        marginLeft: 6,
        marginRight: 12,
        flexDirection: 'row',
        flexWrap: 'wrap',
        flex: 1
    },
    cbText: {
        color: '$text2',
        fontSize: moderateScale(13, .3)
    },
    cbTextLink: {
        color: "$secondary",
        fontSize: moderateScale(13, .3)
    },
    selectedInstituteContainerView: {
        alignItems: "center",
        marginTop: moderateScale(6, 0.3),
        marginHorizontal: moderateScale(20, 0.2),
        marginBottom: moderateScale(12),

    },
    signInInstituteView: {
        marginHorizontal: 12,
    },
    subTextFB: {
        colors: "$text3",
        textAlign: "center",
        marginTop: moderateScale(4),
        marginBottom: moderateScale(16)
    },
    signInInstituteText: {
        color: "#333",
        textAlign: 'center'
    },
    institueListView: {
        marginLeft: moderateScale(30, 0.3),
        marginRight: moderateScale(30, 0.3),
        backgroundColor: "$white",
        borderBottomLeftRadius: 6,
        borderBottomRightRadius: 6,
        elevation: 5,
        shadowOffset: { width: 0, height: 2 },
        shadowRadius: 10,
        shadowColor: "#000",
        shadowOpacity: 0.2,
        marginBottom: 100
    },
    regDomainListView: {
        backgroundColor: '$white',
        borderBottomLeftRadius: 4,
        borderBottomRightRadius: 4,
        elevation: 5,
        shadowOffset: { width: 0, height: 2 },
        shadowRadius: 10,
        shadowColor: "$shadow1",
        shadowOpacity: 0.2,
        marginBottom: 10,
        paddingHorizontal: moderateScale(12),
    },
    downArrowLine: {
        alignSelf: 'center',
    },
    selectedInstituteText: {
        color: "$text1",
        textAlign: "center",
        marginEnd: moderateScale(8)
    },
    tagLine: {
        letterSpacing: 0,
        color: "$text1",
        textAlign: "center",
        paddingHorizontal: moderateScale(16),
        paddingTop: moderateScale(16),
    },
    selectedInstituteTextContainer: {
        flexDirection: "row",
        backgroundColor: "$white",
        paddingVertical: moderateScale(10),
        paddingHorizontal: moderateScale(20),
        borderRadius: moderateScale(60),
        shadowColor: "#000000",
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: 0.18,
        shadowRadius: 1.00,
        elevation: 2,
    },
    spinnerView: {
        flex: 1,
        justifyContent: 'flex-end',
        alignItems: 'center'
    },
    webView: {
        backgroundColor: 'transparent',
        marginRight: moderateScale(24, 0.3),
        marginLeft: moderateScale(16, 0.3)
    },
    bottomView: {
        width: "100%",
        paddingTop: moderateScale(12, 0.3)
    },
    row: {
        flexDirection: 'row',
    },
    bottomRightView: {
        flexDirection: "row",
        alignItems: "flex-end",
        flex: 1,
        justifyContent: "center",
    },
    utilButtonView: {
        position: 'absolute',
        right: 0,
        zIndex: 999,
        marginTop: DeviceInfo.hasNotch ? moderateScale(54) : moderateScale(16),
        marginHorizontal: moderateScale(16),
        flexDirection: 'row',
    },
    subHelp: {
        color: "$text3",
        textAlign: 'center',
        marginStart: moderateScale(8),
        fontSize: moderateScale(14, .3)
    },
    emailPassView: {
        marginLeft: moderateScale(16, 0.3),
        marginRight: moderateScale(16, 0.3),
    },
    signUpView: {
        flexDirection: "row",
        justifyContent: "center",
        width: '100%',
        paddingTop: moderateScale(12, 0.3),
    },
    discriptionText: {
        color: "$text3",
        textAlign: "center",
        marginTop: moderateScale(12),
        fontSize: isTablet() ? moderateScale(13, .3) : moderateScale(13)
    },
    selectInstituteTextView: {
        marginHorizontal: moderateScale(16),
        marginBottom: moderateScale(28),
        justifyContent: "center", alignItems: 'center',
    },
    instituteTextContainer: {
        width: "100%",
        paddingVertical: moderateScale(12, 0.3)
    },
    instituteText: {
        color: "$text2",
        textAlign: "left",
        fontSize: moderateScale(15, 0.3),
    },
    institueListView: {
        backgroundColor: "$white",
        marginBottom: 100,
        width: "100%",
        paddingHorizontal: moderateScale(12),
    },
    instListView: {
        marginTop: moderateScale(8),
        marginHorizontal: moderateScale(16),
    },
    welcomeText: {
        color: "$text2",
        fontSize: moderateScale(16, .3)
    },
    emailPassLoginView: {
        flex: 1,
        marginLeft: moderateScale(16, 0.3),
        marginRight: moderateScale(16, 0.3),
    },
    listViewDomain: {
        position: "absolute",
        width: "100%",
        marginTop: moderateScale(50),
        maxHeight: moderateScale(120)
    },
    separator: {
        backgroundColor: "$stroke1",
        height: 0.5,
    },
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: moderateScale(20),
        marginBottom: moderateScale(100)
    },
    title: {
        color: "$text1",
        fontSize: moderateScale(20, 0.3),
        fontWeight: 'bold',
        marginBottom: moderateScale(10),
        textAlign: 'center',
    },
    subtitle: {
        fontSize: moderateScale(14, 0.3),
        color: '$text3',
        fontWeight: 'bold',
        marginBottom: moderateScale(20),
        textAlign: 'center',
    },
    button: {
        flexDirection: 'row',
        backgroundColor: '#A875FF',
        borderRadius: 8,
        paddingVertical: moderateScale(12),
        paddingHorizontal: moderateScale(20),
        alignItems: 'center',
    },
    icon: {
        marginRight: moderateScale(8),
    },
    buttonText: {
        fontSize: moderateScale(16, 0.3),
        color: '$white',
        fontWeight: 'bold',
    },
    DynamicloginContainer: {
        flex: 1,
        backgroundColor: '#ffffff',
    },
    modal: {
        margin: 0,
        justifyContent: 'flex-end',
    },
    bottomSheetContainer: {
        backgroundColor: '$white',
        borderTopLeftRadius: moderateScale(20),
        borderTopRightRadius: moderateScale(20),
        height: SCREEN_HEIGHT * 0.60,
        overflow: 'hidden',
    },
    handle: {
        width: moderateScale(40),
        height: moderateScale(4),
        backgroundColor: '#E0E0E0',
        borderRadius: moderateScale(2),
        alignSelf: 'center',
        marginTop: moderateScale(8),
        marginBottom: moderateScale(8),
    },
    bottomSheetContent: {
        flex: 1,
        paddingHorizontal: moderateScale(16),
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    modalContent: {
        backgroundColor: 'white',
        borderRadius: 20,
        padding: 20,
        width: '90%',
        maxWidth: 400,
        shadowColor: '#000',
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
        elevation: 5,
    },
});

export default styles;
