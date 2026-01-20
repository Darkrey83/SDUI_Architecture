
import { Platform, StyleSheet, Dimensions } from 'react-native';
import EStyleSheet from 'react-native-extended-stylesheet';
import { moderateScale } from '../utils/Scaling';
import { isIphoneX, getStatusBarHeight } from '../components/IPhoneXHelper';
import { isTablet } from 'react-native-device-info';

var statusBarHeight = getStatusBarHeight();
var modalMarginTop = isIphoneX() ? 44 : 20;
var swidth = Dimensions.get('screen').width;
const styles = EStyleSheet.create({
    mainContainer: {
        flex: 1,
    },
    //new header bar css
    newHeaderContainer: {
        backgroundColor: "$white",
        flexDirection: "row",
        height: Platform.OS == "ios" ? moderateScale(64, 0.2) : moderateScale(56, 0.2),
    },
    newTopHeaderContainer: {
        flexDirection: "row",
        alignItems: "center",
        marginTop: Platform.OS == "ios" ? 20 : 0,
        marginBottom: 0,
        marginHorizontal: 8,
        flex: 1
    },
    loadingView: {
        flex: 1,
        alignItems: "center",
        marginTop: 16
    },
    senderIcon: {
        width: moderateScale(14, 0.3),
        height: moderateScale(14, 0.3),
        backgroundColor: "#FFF6E0",
        margin: moderateScale(4, 0.2)
    },
    //new header bar css
    newHeaderContainer: {
        backgroundColor: "$white",
        flexDirection: "row",
        height: Platform.OS == "ios" ? moderateScale(44, 0.2) : moderateScale(56 + statusBarHeight, 0.2),
        paddingTop: Platform.OS == "ios" ? 0 : statusBarHeight,
        // elevation: 4,
        shadowOffset: { width: 0, height: 5 },
        shadowOpacity: 0.2,
        shadowRadius: 3,
        shadowColor: 'grey'
    },
    newMenuButtonContainer: {
        justifyContent: "center",
        padding: 8,
    },
    newMenuButtonIcon: {
        color: "$iconOther",
        padding: moderateScale(4, 0.3),
        fontSize: moderateScale(18, 0.3)
    },
    newMenuButtonRedDot: {
        backgroundColor: "white",
        // borderWidth: moderateScale(3, 0.2),
        // borderColor: "white",
        borderRadius: 10,
        padding: moderateScale(4, 0.3),
        position: "absolute",
        top: 8,
        right: 5
    },
    newMenuButtonRedDotChild: {
        backgroundColor: "red",
        borderRadius: 10,
        padding: moderateScale(4, 0.3),
    },
    newHeaderLeftButtonView: {
        flex: 1,
        marginLeft: 8,
        justifyContent: "center"
    },
    newHeaderLeftButtonText: {
        color: "$iconOther",
        fontWeight: "bold",
        alignSelf: "flex-start",
        fontSize: moderateScale(18, 0.3)
    },
    newHeaderRightButtonView: {
        alignItems: "flex-end",
        justifyContent: "center",
        padding: 8
    },
    newHeaderRightButtonIcon: {
        color: "$iconOther",
        padding: moderateScale(4, 0.3),
        fontSize: moderateScale(18, 0.3)
    },

    //header bar css
    headerContainer: {
        backgroundColor: "white",
        flexDirection: "row",
        height: Platform.OS == "ios" ? moderateScale(76, 0.2) : moderateScale(56, 0.2),
        marginTop: Platform.OS == "ios" ? 0 : 0 // only for IOS to give StatusBar Space
    },
    topHeaderContainer: {
        flexDirection: "row",
        alignItems: "center",
        marginTop: Platform.OS == "ios" ? 32 : 12,
        marginBottom: 12,
        marginHorizontal: 12,
        borderRadius: 3,
        backgroundColor: "white",
        flex: 1
    },
    menuButtonContainer: {
        justifyContent: "center",
        marginHorizontal: moderateScale(8, 0.3)
    },
    menuButtonIcon: {
        color: "black",
        padding: moderateScale(4, 0.3),
        fontSize: moderateScale(18, 0.3)
    },
    menuButtonRedDot: {
        backgroundColor: "red",
        borderWidth: moderateScale(3, 0.2),
        borderColor: "white",
        borderRadius: 10,
        padding: moderateScale(4, 0.3),
        position: "absolute",
        top: 0,
        right: -3
    },
    bottomHeaderContainer: {
        backgroundColor: "$primary",
        flexDirection: "row",
        height: moderateScale(48, 0.2),
    },
    allButtonContainer: {
        flexDirection: "row",
        alignItems: "center",
        flex: 1
    },
    headerLeftButtonContainer: {
        alignItems: "flex-start",
        flex: 1,
        justifyContent: "center",
        marginLeft: 12,
        marginRight: 32
    },
    headerLeftButtonView: {
        flex: 1,
        justifyContent: "center"
    },
    headerLeftButtonText: {
        color: "white",
        fontWeight: "bold",
        alignSelf: "flex-start",
        fontSize: moderateScale(14, 0.3)
    },
    headerRightButtonContainer: {
        alignItems: "flex-end",
        justifyContent: "center",
        marginRight: 12
    },
    headerRightButtonIcon: {
        color: "white",
        padding: moderateScale(4, 0.3),
        fontSize: moderateScale(18, 0.3)
    },
    headerRightButtonText: {
        color: "#999",
        fontWeight: "bold",
        paddingVertical: 8
    },
    selectedButtonText: {
        color: "white"
    },


    listContainer: {
        elevation: 3,
        marginHorizontal: 16,
        backgroundColor: "#fff",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        backgroundColor: "$white",
    },
    chipScrollView: {
        marginLeft: 16,
    },
    chipContainer: {
        marginVertical: 8
    },
    contentItem: {
        marginTop: 4,
        marginBottom: 4,
        marginHorizontal: 16,
        padding: 12,
        borderRadius: 6,
        elevation: 2,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        backgroundColor: 'white'
    },
    contentLeft: {
        flexDirection: "row"
    },
    contentTimeAgo: {
        fontSize: moderateScale(12, 0.3),
        color: "$text5"
    },
    contentTitleDark: {
        color: "$primary",
        fontWeight: "normal",
        fontSize: moderateScale(16, 0.3),
    },
    contentTitleLight: {
        // color: "$titleLight",
        fontSize: moderateScale(16, 0.3),
    },
    contentHostname: {
        fontSize: moderateScale(12, 0.3),
        color: "$text5",
        fontWeight: "normal"
    },
    contentFavIconContainer: {
        flexDirection: 'row',
        alignItems: "flex-end",
        justifyContent: "flex-start",
        flex: 1
    },
    viewDetailsText: {
        padding: moderateScale(2, 0.3),
        paddingHorizontal: 6,
        color: "#454545",
        fontSize: moderateScale(12, 0.3)
    },
    viewDetailsView: {
        borderRadius: 30,
        borderColor: 'rgba(69,69,69,0.4)',
        borderWidth: 1,
        top: moderateScale(2, 0.3),
    },
    contentImageContainer: {
        alignItems: "flex-end"
    },
    contentImageOuterView: {
        backgroundColor: 'white',
        borderRadius: 5,
        borderWidth: 1,
        borderColor: "$bg06",
        padding: 2,
    },
    contentImageView: {
        borderRadius: 5,
        width: moderateScale(58, 0.2),
        height: moderateScale(68, 0.2),
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: "white"
    },
    contentImageBG: {
        flex: 1,
        borderRadius: 5
    },
    contentImage: {
        borderRadius: 5,
    },
    contentRemoteImage: {
        width: moderateScale(76, 0.2),
        height: moderateScale(75, 0.2),
    },
    typeIndicatorContainer: {
        position: "absolute",
        bottom: -21,
        left: -21,
    },
    typeIndicator: {
        position: "absolute",
        bottom: 0,
        left: 0,
        borderRadius: 22,
        borderTopWidth: 22,
        borderTopColor: "white",
        borderLeftWidth: 22,
        borderLeftColor: "transparent",
        borderRightWidth: 22,
        borderRightColor: "white",
        borderBottomWidth: 22,
        borderBottomColor: "transparent",
        width: 44,
        height: 44,
    },
    typeIndicatorView: {
        position: "absolute",
        bottom: 22,
        left: 22,
    },
    avatarContainer: {
        width: moderateScale(58, 0.2),
        height: moderateScale(68, 0.2),
        borderRadius: 5,
        backgroundColor: "$bg06",
        alignItems: "center",
        justifyContent: "center",
        // borderWidth: 2,
        // borderColor: "$bg06",
    },
    avatarText: {
        fontSize: moderateScale(24, 0.3),
        fontWeight: "bold",
        color: "$primary"
    },
    contentTypeBottomView: {
        position: 'absolute',
        left: 3,
        right: 3,
        bottom: 3,
        backgroundColor: "$primary",
        borderRadius: 2
    },
    contentTypeBottomText: {
        fontSize: 10,
        fontWeight: "bold",
        textAlign: 'center',
        color: "white",
        paddingHorizontal: 2
    },
    contentBottom: {
        marginTop: 2
    },
    contentBottomLeft: {
        flexDirection: "row",
        flexWrap: "wrap",
    },
    contentTag: {
        fontSize: moderateScale(12, 0.3),
    },
    contentBottomRight: {
        flexDirection: "row",
    },
    contentFavIcon: {
        color: "$iconOther",
        paddingRight: moderateScale(8, 0.3),
        paddingTop: moderateScale(8, 0.3),
        fontSize: moderateScale(16, 0.3)
    },
    contentMoreIcon: {
        color: "$primary",
        marginLeft: 10,
        padding: moderateScale(4, 0.3),
        fontSize: moderateScale(14, 0.3)
    },
    contentCardItem: {
        margin: 8,
        elevation: 5,
        backgroundColor: "#fff",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        backgroundColor: "$white",
    },
    contentCardImageContainer: {
        alignItems: "center"
    },
    contentCardImage: {
        width: "100%",
        height: moderateScale(170, 0.2)
    },
    contentCardBottom: {
        paddingVertical: 8,
        paddingHorizontal: 11,
        marginBottom: 28
    },
    contentCardBottomLeft: {
        position: "absolute",
        left: 11,
        bottom: 8,
        flexDirection: "row",
        zIndex: 0,
    },
    contentCardBottomRight: {
        position: "absolute",
        right: 11,
        bottom: 8,
        flexDirection: "row"
    },
    loaderIndicator: {
        paddingVertical: moderateScale(12),
        alignItems: "center",
    },
    preloadIconContainer: {
        position: "absolute",
        top: 0,
        right: 0
    },
    preloadIconBg: {
        position: "absolute",
        borderTopRightRadius: 6,
        top: 0,
        right: 0,
        borderTopWidth: 16,
        borderTopColor: "$secondary",
        borderLeftWidth: 16,
        borderLeftColor: "transparent",
        borderRightWidth: 16,
        borderRightColor: "$secondary",
        borderBottomWidth: 16,
        borderBottomColor: "transparent",
        width: 32,
        height: 32,
    },
    downloadIconBg: {
        position: "absolute",
        borderTopRightRadius: 6,
        top: 0,
        right: 0,
        borderTopWidth: 16,
        // borderTopColor: "$acIcon",
        borderLeftWidth: 16,
        borderLeftColor: "transparent",
        borderRightWidth: 16,
        // borderRightColor: "$acIcon",
        borderBottomWidth: 16,
        borderBottomColor: "transparent",
        width: 32,
        height: 32,
    },
    preloadIconView: {
        position: "absolute",
        top: 4,
        right: 4,
    },
    preloadIcon: {
        fontSize: 10,
        color: "white"
    },
    errorModal: {
        backgroundColor: "#fff",
        borderRadius: 5,
        marginBottom: 60,
    },
    emptyContainer: {
        alignItems: 'center',
    },
    logoContainer: {
        alignItems: 'center',
        marginHorizontal: 12
    },
    logo: {
        width: moderateScale(310, 0.3),
        height: moderateScale(310, 0.3)
    },
    emailLogo: {
        width: Platform.OS === 'ios' ? moderateScale(300, 0.3) : moderateScale(230, 0.3),
        height: Platform.OS === 'ios' ? moderateScale(300, 0.3) : moderateScale(230, 0.3),
    },
    errorTitle: {
        fontSize: moderateScale(18, 0.3),
        fontWeight: "bold",
        color: "$primary",
        textAlign: 'center',
    },
    errorTextContainer: {
        marginHorizontal: moderateScale(12, 0.3),
        textAlign: 'center',
        lineHeight: 20
    },
    errorText: {
        fontSize: moderateScale(14, 0.3),
        color: "black",
    },
    errorTextEmail: {
        fontSize: moderateScale(14, 0.3),
        color: "black",
        fontWeight: 'bold',
    },
    errorButton: {
        alignSelf: "center",
        marginTop: 30,
        width: "40%",
        backgroundColor: "$primary",
        borderRadius: 6,
        height: moderateScale(40, 0.2),
        justifyContent: "center",
    },
    errorButtonText: {
        color: '#fff',
        textAlign: 'center',
        fontWeight: 'bold',
        fontSize: moderateScale(14, 0.3),
        paddingHorizontal: 20
    },
    vpnLearnMoreButton: {
        alignSelf: "center",
        width: "40%",
        borderRadius: 6,
        height: moderateScale(40, 0.2),
        justifyContent: "center",
    },
    vpnLearnMoreButtonText: {
        color: '$secondary',
        textAlign: 'center',
        fontWeight: 'bold',
        fontSize: moderateScale(14, 0.3),
        paddingHorizontal: 20
    },
    errorButtonResend: {
        alignSelf: "center",
        marginTop: 10,
        justifyContent: "center",
    },
    errorButtonTextResend: {
        color: '$primary',
        textAlign: 'center',
        fontWeight: 'normal',
        fontSize: moderateScale(14, 0.3),
        padding: 10
    },
    errorModalView: {
        position: 'absolute',
        left: 0,
        right: 0,
        top: Platform.OS == "ios" ? 0 : statusBarHeight,
        bottom: 0,
    },
    errorModalBackView: {
        position: 'absolute',
        left: 0,
        right: 0,
        top: 0,
        bottom: 0,
        backgroundColor: 'rgba(0,0,0,0.5)',
    },
    errorModalFrontView: {
        flex: 1,
        backgroundColor: 'white',
        marginTop: Platform.OS == "ios" ? 8 : 8,
        marginBottom: 8,
        marginHorizontal: 8,
        borderRadius: 5,
        alignItems: 'center',
        justifyContent: 'center',
    },
    allText: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'center',
        marginTop: 16
    },
    text: {
        fontSize: moderateScale(14, 0.3),
        color: "#333",
        textAlign: 'center'
    },
    textLink: {
        color: "$primary",
        fontSize: moderateScale(14, 0.3)
    },
    permissionModal: {
        backgroundColor: 'white',
        flex: 1,
        justifyContent: 'center',
        borderRadius: 5,
        marginTop: 16
    },
    vpnPermissionImage: {
        width: moderateScale(250),
        height: moderateScale(250),
    },
    errorVPNDataView: {
        marginTop: 8
    },
    verifyTextContainer: {
        flex: 1,
        width: moderateScale(140, 0.3),
        alignItems: 'center',
        justifyContent: 'center'
    },
    vpnPopupContainer: {
        flexGrow: 1,
        justifyContent: 'center'
    },
    verifyEmailPopupContainer: {
        flexGrow: 1,
        justifyContent: 'center'
    },
    verifyEmailView: {
        flex: 1,
        backgroundColor: 'white',
        marginTop: Platform.OS == "ios" ? modalMarginTop : 8,
        marginBottom: 8,
        marginHorizontal: 8,
        borderRadius: 5,
        justifyContent: 'center',
    },
    switchLoadingView: {
        flex: 1,
        justifyContent: 'center'
    },
    searchEngineView: {
        ...StyleSheet.absoluteFillObject,
        marginHorizontal: moderateScale(12, 0.3),
        top: Platform.OS == 'android' ? moderateScale(75, 0.3) : moderateScale(100, 0.3),
        height: moderateScale(250),
        justifyContent: 'center',
        backgroundColor: "$white",
        shadowOffset: { width: 0, height: 5 },
        shadowOpacity: 0.2,
        shadowRadius: 3,
        shadowColor: 'grey',
        zIndex: 999,
        elevation: 4,
        borderBottomRightRadius: 10,
        borderBottomLeftRadius: 10
    },
    rowCenter: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    recentSearchiconOther: {
        flex: 1,
        fontWeight: 'bold',
        color: "#3a3a3c"
    },
    clearAllTxt: {
        fontWeight: 'bold',
        color: "#253A69",
        padding: 8
    },
    recentSearchViewContainer: {
        paddingBottom: 0,
    },
    commonIcon: {
        fontSize: 18,
        padding: 4,
        color: '#8f8f8f'
    },
    recentSearchViewStyle: {
        height: "100%",
        marginTop: Platform.OS == 'android' ? 10 : 2,
        paddingHorizontal: moderateScale(2)
    },
    iconText: {
        color: "#333",
        fontSize: 16,
        marginLeft: 8
    },
    padding: {
        padding: 8
    },
    recentSearchView: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center'
    },
    recentSearchSubView: {
        flexDirection: 'row',
        alignItems: 'center'
    },
    suggestedListView: {
        paddingHorizontal: moderateScale(12, 0.3),
        flexDirection: 'column'
    },
    clickKeywordView: {
        paddingVertical: 8,
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center'
    },
    clickKeywordSubView: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        marginRight: 10,
    },
    universalListPadding: {
        // marginVertical: moderateScale(16)
    },
    articleLoadingList: {
        flex: 1,
        marginHorizontal: moderateScale(8),
        justifyContent: 'flex-start',
    },
    itemInvisible: {
        backgroundColor: 'transparent',
    },
    articleCardItem: {
        marginBottom: moderateScale(16),
        elevation: moderateScale(5),
        backgroundColor: "$white",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        borderRadius: 4,
        shadowColor: "$shadow1"
    },

    chipWrapper: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: "$bg04",
        borderColor: '$primary',
        borderWidth: moderateScale(1),
        borderRadius: moderateScale(4),
        paddingVertical: moderateScale(6),
        paddingHorizontal: moderateScale(6),
        marginEnd: moderateScale(10),
    },
    chipsContainer: {
        zIndex: 1,
        marginBottom: moderateScale(6),
        paddingStart: moderateScale(16),
        flexGrow: 1,
    },
    chipIconWrapper: {
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'column',
        marginLeft: moderateScale(8),
        borderWidth: moderateScale(1),
        borderColor: 'transparent',
    },
    iconOutlined: {
        color: "$primary",
        fontSize: moderateScale(14)
    },
    chipsSubContainer: {
        paddingEnd: moderateScale(20)
    },
    chipText: {
        fontSize: moderateScale(11, 0.3),
        color: "$text3",
    },
    appliedFilterText: {
        fontSize: moderateScale(12, 0.3),
        color: "$text3",
    },
    clearAllText: {
        fontSize: moderateScale(12, 0.3),
        color: "$scarlet",
    },
    bottomPaddingList: {
        paddingBottom: moderateScale(100)
    },
    contentListEmpty: {
        justifyContent: 'center',
        height: "100%"
    },
    contentListNonEmpty: {
        marginTop: moderateScale(10)
    },
    aichatBotbottom: {
        bottom: moderateScale(20)
    },
    aichatBotbottomSaveArticle: {
        bottom: moderateScale(10)
    },
    filterView: {
        justifyContent: 'center',
        alignItems: 'center',
        position: 'absolute',
        right: swidth / 3,
        bottom: moderateScale(40),
        left: swidth / 3,
    },
    filterShadow: {
        backgroundColor: '$secondary',
        shadowOffset: {
            width: 0,
            height: 3,
        },
        shadowOpacity: 0.29,
        shadowRadius: 4.65,
        elevation: 7,
    },
    filterIcon: {
        fontSize: moderateScale(16, .3),
        color: '$white'
    },
    filterSubView: {
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: moderateScale(16),
        height: moderateScale(40),
        borderRadius: moderateScale(40),
        backgroundColor: '$secondary',
        flexDirection: 'row',
    },
    filterText: {
        marginStart: moderateScale(8),
        color: "$white"
    },
    mainCardFooterContainer: {
        backgroundColor: "$white",
        borderRadius: moderateScale(4),
        justifyContent: 'center',
        alignItems: 'center',
        marginVertical: moderateScale(3),
        // height: isTablet() ? moderateScale(130, .4) : moderateScale(90),
        marginHorizontal: moderateScale(16),
        marginBottom: moderateScale(16),
        shadowColor: "$shadow1",
        shadowOffset: {
            width: 0,
            height: moderateScale(2),
        },
        shadowOpacity: 0.3,
        shadowRadius: 5,
        elevation: moderateScale(4)
    },
    oaListFooterContainer: {
        // marginHorizontal: moderateScale(16),
        // marginBottom: moderateScale(16),
    },
    mainCardFooterSubContainer: {
        flex: 1,
        width: '100%',
        borderRadius: moderateScale(2),
        flexDirection: 'row'
    },
    footerInstituteMainIconView: {
        flex: 3,
        padding: moderateScale(16),
    },
    viewMoreView: {
        paddingHorizontal: moderateScale(8),
        paddingVertical: moderateScale(4),
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: moderateScale(4),
        backgroundColor: "$white",
        marginTop: moderateScale(8)
    },
    footerIcon: {
        color: "$text2",
        justifyContent: 'center',
        alignItems: 'center',
        fontSize: moderateScale(10),
        marginStart: moderateScale(2)
    },
    foolterTitle: {
        color: '$text2',
        marginBottom: moderateScale(2)
    },
    foolterSubTitle: {
        marginHorizontal: moderateScale(50),
        color: '$text4',
        textAlign: 'center',
        marginTop: moderateScale(2),
        fontSize: moderateScale(12, .3),
    },
    footerEndImg: {
        flex: 1,
        alignSelf: 'center',
        alignItems: 'flex-end',
        marginEnd: moderateScale(16)
    },
    lockIcon: {
        color: "$openAccessLockIcon1",
        justifyContent: 'center',
        alignItems: 'center',
        fontSize: moderateScale(18)
    },
    spinnerfacetView: {
        width: isTablet() ? moderateScale(58) : moderateScale(67),
        alignItems: 'center'
    }
});

export default styles;