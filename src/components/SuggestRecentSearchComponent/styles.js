import { Platform } from 'react-native';
import DeviceInfo from 'react-native-device-info';
import EStyleSheet from 'react-native-extended-stylesheet';
import { moderateScale } from '../../utils/Scaling';
import { getStatusBarHeight } from '../../components/IPhoneXHelper';

const topPadding = Platform.OS == "ios" ?
    DeviceInfo.hasDynamicIsland() ? getStatusBarHeight() + moderateScale(40) + moderateScale(44) + moderateScale(22) :
        getStatusBarHeight() + moderateScale(20) + moderateScale(44) + moderateScale(22) :
    DeviceInfo.hasNotch() ?
        getStatusBarHeight() + moderateScale(24) + moderateScale(44) + moderateScale(22) :
        getStatusBarHeight() + moderateScale(20) + moderateScale(44) + moderateScale(22)
const styles = EStyleSheet.create({
    scrollView: {
        flex: 1,
    },
    mainContainer: {
        flex: 1,
    },
    notificationButtonView: {
        position: 'absolute',
        right: 16,
        zIndex: 3
    },
    topButtons: {
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(0, 0, 0, 0.17)',
        height: 36,
        width: 36,
        borderRadius: 18
    },
    feedbackIcon: {
        color: "#fff",
        padding: moderateScale(4, 0.3),
        fontSize: moderateScale(16, 0.3)
    },
    feedbackIconOffline: {
        color: "#fff",
        padding: moderateScale(4, 0.3),
        fontSize: moderateScale(16, 0.3),
        opacity: 0.5
    },
    logoContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: DeviceInfo.hasDynamicIsland() ? 10 : 0
    },
    inputMainContainer: {
        flexDirection: "row",
        height: moderateScale(44, 0.2),
        marginBottom: 12
    },
    inputRootView: {
        position: 'absolute',
        left: 0,
        right: 0
    },
    showInputMode: {
        position: 'absolute',
        height: "100%",
        width: "100%"
    },
    inputMainView: {
        flexDirection: "row",
        backgroundColor: "$white",
        flex: 1,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 6,
        marginVertical: 4,
        marginHorizontal: 4
    },
    textInput: {
        flex: 1,
        fontSize: moderateScale(14, 0.3)
    },
    searchButton: {
        justifyContent: "center",
        paddingHorizontal: 8
    },
    micButton: {
        justifyContent: "center",
        paddingHorizontal: 8
    },
    micIcon: {
        color: "#777",
        padding: moderateScale(4, 0.3),
        fontSize: moderateScale(18, 0.3)
    },
    micImage: {
        width: 30,
        height: 30,
        padding: 4
    },
    leftIconImage: {
        width: 20,
        height: 20,
        padding: 4
    },
    parallaxHeader: {
        alignItems: 'center',
        flex: 1,
        flexDirection: 'column',
        paddingTop: 100
    },
    bookmarkText: {
        color: "$text1",
    },
    articleTimeAgo: {
        fontSize: moderateScale(11, 0.3),
        color: "$text5"
    },
    articleTitleDark: {
        color: "$primary",
        fontSize: moderateScale(16, 0.3),
    },
    articleTitleLight: {
        // color: "$titleLight",
        fontSize: moderateScale(16, 0.3),
    },
    articleHostname: {
        fontSize: moderateScale(12, 0.3),
        color: "$text5",
        fontWeight: "bold"
    },
    articleBottomRight: {
        flexDirection: "row",
    },
    articleFavIcon: {
        color: "$primary",
        padding: moderateScale(8, 0.3),
        fontSize: moderateScale(16, 0.3)
    },
    articleMoreIconContainer: {
        marginLeft: 10,
    },
    articleMoreIcon: {
        color: "$primary",
        padding: moderateScale(8, 0.3),
        fontSize: moderateScale(16, 0.3)
    },
    articleCardItem: {
        marginHorizontal: 16,
        marginVertical: 8,
        borderRadius: 5,
        elevation: 5,
        backgroundColor: "#fff",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2
    },
    articleCardImageContainer: {
        borderTopLeftRadius: 10,
        borderTopRightRadius: 10,
        width: "100%",
        height: moderateScale(170, 0.2),
        justifyContent: 'center',
        alignItems: 'center'
    },
    articleCardImage: {
        borderTopLeftRadius: 10,
        borderTopRightRadius: 10,
        width: "100%",
        height: moderateScale(170, 0.2),
    },
    articleCardTypeBottomView: {
        position: 'absolute',
        left: 0,
        top: 0,
        backgroundColor: "$primary",
        borderRadius: 2,
        paddingHorizontal: 5
    },
    articleCardTypeBottomText: {
        fontSize: 12,
        fontWeight: "bold",
        textAlign: 'center',
        color: "white",
        paddingHorizontal: 2
    },
    articleCardBottom: {
        paddingVertical: 8,
        paddingHorizontal: 11,
        marginBottom: 28
    },
    articleCardBottomLeft: {
        position: "absolute",
        left: 11,
        bottom: 8,
        flexDirection: "row",
        zIndex: 0,
        overflow: "hidden"
    },
    articleCardBottomRight: {
        position: "absolute",
        right: 11,
        bottom: 8,
        flexDirection: "row",
    },

    recordingModal: {
        flex: 1,
        alignItems: "center",
    },
    recordingContainer: {
        padding: 16,
        backgroundColor: "white",
        flex: 0,
        borderRadius: 5,
        width: "90%",
        maxWidth: moderateScale(400, 0.2),
        alignItems: 'center',
    },
    speakNowAnimatedView: {
        justifyContent: "center",
        alignItems: 'center',
        backgroundColor: '#eee',
        borderRadius: 50,
    },
    userBookmarkList: {
        paddingVertical: 4,
        alignItems: 'center'
    },
    bookmarkAddBtnLongPress: {
        alignItems: 'center',
        width: "100%",
        padding: 4
    },
    buttonContainer: {
        flexDirection: "row",
        justifyContent: "flex-end",
        marginTop: 12
    },
    leftButtonContainer: {

    },
    leftButtonText: {
        color: "#253A69",
        fontSize: moderateScale(16, 0.2),
        fontWeight: "bold"
    },
    rightButtonContainer: {
        marginLeft: 14
    },
    rightButtonText: {
        color: "#253A69",
        fontSize: moderateScale(16, 0.2),
        fontWeight: "bold"
    },
    loadingViewLink: {
        flex: 1,
        alignItems: "center",
    },
    loadingView: {
        flex: 1,
        alignItems: "center",
        marginTop: 16
    },

    errorModal: {
        backgroundColor: "#fff",
        borderRadius: 5,
        marginBottom: 60,
    },
    emptyContainer: {
        alignItems: 'center',
    },
    vpnLogoContainer: {
        alignItems: 'center',
        marginHorizontal: 12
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
        marginVertical: 30,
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
    permissionModal: {
        backgroundColor: 'white',
        flex: 1,
        justifyContent: 'center',
        borderRadius: 5,
        marginTop: 16
    },
    bottomIndicatorStyle: {
        width: moderateScale(64, 0.3),
        backgroundColor: '$stroke1',
        height: moderateScale(4, 0.3)
    },
    vpnPermissionImage: {
        width: moderateScale(250),
        height: moderateScale(250),
    },
    errorVPNDataView: {
        marginTop: 8
    },
    newMenuButtonRedDot: {
        backgroundColor: "transparent",
        borderRadius: 10,
        padding: moderateScale(4, 0.3),
        position: "absolute",
        top: 4,
        right: 4
    },
    newMenuButtonRedDotChild: {
        backgroundColor: "red",
        borderRadius: 10,
        padding: moderateScale(4, 0.3),
    },
    forceUpdatetitleStyle: {
        color: "#000",
    },
    forceUpdatesubTitleStyle: {
        fontSize: moderateScale(15, 0.3),
        color: "$text5",
        fontWeight: "bold"
    },
    storeLink: {
        color: '$secondary'
    },
    vpnPopupContainer: {
        flexGrow: 1,
        justifyContent: 'center'
    },
    p: {
        fontSize: moderateScale(14, 0.3),
        color: "black",
    },
    b: {
        fontSize: moderateScale(14, 0.3),
        color: "black",
        fontWeight: 'bold',
    },
    DNSDisableText: {
        fontSize: moderateScale(14, 0.3),
        color: "black",
        textAlign: 'center'
    },
    dnsPopupView: {
        flexDirection: 'row', marginHorizontal: moderateScale(26, 0.3),
    },
    dnsPopupNumber: {
        fontSize: moderateScale(14, 0.3)
    },
    invisibleOverlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0
    },
    bookmarkView: {
        marginHorizontal: 16
    },
    bookmarkStaticTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        color: "#3a3a3c"
    },
    linksLoading: {
        flex: 1,
        paddingHorizontal: 16
    },
    renderArticleListView: {
        marginTop: moderateScale(16),
        flex: 1
    },
    recentlySavedView: {
        marginLeft: moderateScale(16, 0.3),
        color: "$text1",
        marginBottom: moderateScale(20, 0.3),
        marginTop: moderateScale(8, 0.3)
    },
    articleLoading: {
        flex: 1,
        paddingHorizontal: 16,
        marginTop: 8,
        marginBottom: 16
    },
    articleLoadingList: {
        marginHorizontal: 8
    },
    rowCenter: {
        flexDirection: 'row',
        alignItems: 'center'
    },
    clearAllTxt: {
        color: "$primary",
        // padding: 8
    },
    primaryColor: {
        color: "$primary",
    },
    secondaryColor: {
        color: "$secondary",
    },
    disableText: {
        color: "$text9"
    },
    recentSearchHeaderText: {
        flex: 1,
        color: "$secondary",
        marginVertical: moderateScale(14)
    },
    recentSearchView: {
        height: "100%",
        marginHorizontal: moderateScale(16),
    },
    commonIcon: {
        color: '$iconOther'
    },
    clearIcon: {
        color: '$iconOther',
        marginRight: moderateScale(4)
    },
    searchEngineIconColor: {
        color: '$primary'
    },
    downLeftArrow: {
        fontSize: 15, padding: 4, color: '#8f8f8f'
    },
    iconText: {
        color: "$text5",
        marginLeft: 8,
        flex: 1,
        flexDirection: 'row'
    },
    searchText: {
        color: "$text5",
        marginHorizontal: moderateScale(14),
        flex: 1,
    },
    searchEngineView: {
        flexDirection: 'row',
        justifyContent: 'flex-end',
        alignItems: 'center',
        backgroundColor: '$white',
        borderWidth: moderateScale(0.5),
        borderColor: '$text5',
        borderRadius: moderateScale(4),
        paddingHorizontal: moderateScale(10),
        paddingVertical: moderateScale(5)
    },
    searchEngineViewDisable: {
        flexDirection: 'row',
        justifyContent: 'flex-end',
        alignItems: 'center',
        backgroundColor: '$white',
        borderWidth: moderateScale(0.5),
        borderColor: '$text9',
        borderRadius: moderateScale(4),
        paddingHorizontal: moderateScale(10),
        paddingVertical: moderateScale(5)
    },
    changeSearchEngine: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
    },
    searchEngineTxt: {
        color: "#767676",
        fontWeight: '500'
    },
    suggestTxtView: {
        marginTop: 10,
        height: .5,
        backgroundColor: '#F2F2F2'
    },
    suggestTxt: {
        fontSize: 16,
        fontWeight: 'bold',
        color: "#3a3a3c",
        marginTop: 10,
        marginBottom: 5
    },
    enterIcon: {
        marginStart: moderateScale(8)
    },
    column: {
        flexDirection: 'column'
    },
    row: {
        flexDirection: 'row'
    },
    padding: {
        padding: 8
    },
    renderSuggestedListViewStyle: {
        flexGrow: 1
    },
    renderSuggestedListViewMainStyle: {
        height: '100%',
        paddingTop: moderateScale(6),
        backgroundColor: "$white"
    },
    scrollViewPadding: {
        paddingHorizontal: moderateScale(16),
        paddingTop: topPadding,
    },
    closeSearch: {
        padding: 8,
        justifyContent: 'center',
    },
    renderRecentSearchView: {
        marginVertical: moderateScale(14)
    },
    renderSearchbarView: {
        position: 'absolute',
        height: 66,
        left: 0,
        right: 0
    },
    suggestedListViewItem: {
        marginTop: moderateScale(20),
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between'
    },
    recentSearchView: {
        paddingVertical: 8,
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center'
    },
    backArrowIcon: {
        fontSize: 18,
        padding: 4,
        color: '#3A3A3C'
    },
    grayscale: {
        width: 32,
        alignItems: 'center'
    },
    currentUserStatus: {
        marginHorizontal: 8,
        width: 1,
        height: "70%",
        backgroundColor: '#ccc'
    },
    clearSearch: {
        paddingHorizontal: 8,
        justifyContent: 'center',
    },
    renderOverlayForSearchEngines: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0
    },
    renderSearchEnginesView: {
        position: 'absolute',
        height: moderateScale(180, 0.3),
        paddingBottom: 10,
        left: 0,
        right: 0,
    },
    searchEngineListView: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 12
    },
    curvedViewAnimated: {
        position: 'relative',
        height: 30,
        backgroundColor: '#fff',
        marginTop: -28,
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20
    },
    homeSpeakTxt: {
        fontSize: 20,
        color: "#aaa"
    },
    homeSpeakTxtHeight: {
        height: 120,
        justifyContent: 'center'
    },
    startRecognizing: {
        borderRadius: 50
    },
    speechText: {
        fontSize: 20
    },
    toggleEditingModeView: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        marginTop: 4
    },
    faviconPathView: {
        width: 48,
        height: 48
    },
    faviconPath: {
        width: 48,
        height: 48,
        borderRadius: 5,
    },
    faviconPathNull: {
        width: 48,
        height: 48,
        borderRadius: 5,
        borderColor: '#DADBE1',
        borderWidth: 1,
        justifyContent: 'center',
        alignItems: 'center'
    },
    initialsTxt: {
        fontSize: 18,
        color: "#656565"
    },
    iconCloseCircle: {
        fontSize: 18,
        color: 'black'
    },
    bookmarkTitle: {
        fontSize: 12,
        width: "100%",
        textAlign: 'center',
        fontWeight: 'bold',
    },
    isDeleteMode: {
        position: 'absolute',
        top: -12,
        right: -12
    },
    deleteGridItem: {
        top: 2,
        left: 2,
        right: 2,
        bottom: 2
    },
    deleteGridItemView: {
        backgroundColor: 'white',
        padding: 3,
        borderRadius: 18
    },
    renderLibBookmarkMainView: {
        marginHorizontal: 16
    },
    userStatusWarningBoxView: {
        backgroundColor: '#fff',
        justifyContent: 'center',
        overflow: 'hidden',
        marginHorizontal: moderateScale(14, 0.3),
        borderRadius: moderateScale(5, 0.3),
        borderWidth: 1,
        borderColor: '#DADBE1',
        marginTop: moderateScale(6, 0.3)
    },
    warningBoxHeadContainer: {
        flexDirection: 'row',
        paddingTop: moderateScale(4, 0.3)
    },
    warningIconContainer: {
        marginLeft: moderateScale(12, 0.3),
        marginTop: moderateScale(4, 0.3)
    },
    warningIcon: {
        fontSize: moderateScale(16, 0.3),
        color: "#D70500"
    },
    warningTitleContainer: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: moderateScale(8, 0.3),
        paddingBottom: moderateScale(4, 0.3)
    },
    warningTitle: {
        fontWeight: 'bold',
        fontSize: moderateScale(14, 0.3)
    },
    upDownArrowIconButton: {
        height: 20,
        width: 20,
        marginRight: moderateScale(12, 0.3),
        alignItems: 'center',
        justifyContent: 'center'
    },
    upDownArrowIcon: {
        fontSize: moderateScale(12, 0.3),
        color: "#000"
    },
    signOutText: {
        color: "#43BEE2",
        fontWeight: 'bold',
        fontSize: moderateScale(14, 0.3),
    },
    warningDescText: {
        paddingRight: moderateScale(30, 0.3),
        paddingTop: moderateScale(2, 0.3),
        paddingBottom: moderateScale(6, 0.3),
        fontSize: moderateScale(14, 0.3),
        paddingLeft: moderateScale(36, 0.3)
    },
    signOutTextButton: {
        marginTop: moderateScale(6, 0.3),
        marginBottom: moderateScale(12, 0.3),
        paddingLeft: moderateScale(36, 0.3)
    },
    separator: {
        height: moderateScale(1),
        backgroundColor: '$stroke1',
        marginVertical: moderateScale(18),
    },
    headerSeparator: {
        height: moderateScale(1),
        backgroundColor: '$stroke1',
        marginTop: moderateScale(18),
    },
    vpnMarginTop: {
        marginTop: moderateScale(16)
    }
});

export default styles;