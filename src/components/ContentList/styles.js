import { Platform } from 'react-native';
import EStyleSheet from 'react-native-extended-stylesheet';
import { moderateScale } from '../../utils/Scaling';
import { isIphoneX, getStatusBarHeight } from '../../components/IPhoneXHelper';

var statusBarHeight = getStatusBarHeight();
var modalMarginTop = isIphoneX() ? 44 : 20;

const styles = EStyleSheet.create({
    mainContainer: {
        flex: 1,
    },
    row: {
        flexDirection: 'row',
    },
    rowCenter: {
        flexDirection: 'row',
        alignItems: 'center'
    },
    contentItem: {
        flexDirection: 'row',
        marginBottom: moderateScale(12),
        marginHorizontal: moderateScale(16),
        paddingHorizontal: moderateScale(14),
        paddingVertical: moderateScale(14),
        backgroundColor: '$white',
        borderRadius: moderateScale(4),
        shadowColor: "$shadow1",
        shadowOffset: {
            width: 0,
            height: moderateScale(2),
        },
        shadowOpacity: 0.3,
        shadowRadius: 5,
        elevation: moderateScale(4),
    },
    contentItemList: {
        flexDirection: 'row',
        marginBottom: moderateScale(12),
        marginHorizontal: moderateScale(16),
        paddingHorizontal: moderateScale(10),
        paddingVertical: moderateScale(10),
        backgroundColor: '$white',
        shadowColor: "$shadow1",
        shadowOffset: {
            width: 0,
            height: moderateScale(2),
        },
        shadowOpacity: 0.3,
        shadowRadius: 5,
        elevation: moderateScale(4),
        borderRadius: moderateScale(4),
    },
    contentLeft: {
        flexDirection: "row"
    },
    contentTitle: {
        color: "$text2",
        fontSize: moderateScale(15, .3)
    },
    typeTitle: {
        color: "$text8",
        marginStart: moderateScale(4),
        fontSize: moderateScale(11, .3),
    },
    contentTitleList: {
        color: "$text2",
    },
    contentHostname: {
        color: "$text5",
        marginTop: moderateScale(4),
        fontSize: moderateScale(13, .3)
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
    contentImageViewList: {
        borderRadius: moderateScale(4),
        width: moderateScale(40),
        height: moderateScale(52),
        justifyContent: 'center',
        alignItems: 'center',
    },
    contentImage: {
        borderRadius: moderateScale(4),
    },
    contentRemoteImage: {
        width: moderateScale(64),
        height: moderateScale(82),
        borderRadius: moderateScale(4),
        borderWidth: 0.5,
        borderColor: '$stroke1'
    },
    contentRemoteImageLottie: {
        width: moderateScale(62),
        height: moderateScale(82),
    },
    contentRemoteImageList: {
        width: moderateScale(40),
        height: moderateScale(52),
        borderRadius: moderateScale(4),
        borderWidth: 0.5,
        borderColor: '$stroke1',
    },
    contentRemoteImageListLottie: {
        width: moderateScale(38),
        height: moderateScale(52),
    },
    contentFavIcon: {
        color: "$iconOther",
        paddingStart: moderateScale(8)
    },
    favAlertIcon: {
        color: "$iconOther",
        paddingEnd: moderateScale(8),
        paddingStart: moderateScale(8),
    },
    contentActiveFavIcon: {
        color: "$scarlet",
        paddingStart: moderateScale(8)
    },
    contentInfoIcon: {
        color: "$iconOther",
        paddingEnd: moderateScale(8),
        paddingStart: moderateScale(8)
    },
    smallImg: {
        fontSize: moderateScale(14, .3),
        color: "$iconOther",
        marginRight: moderateScale(2)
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
    loaderIndicator: {
        paddingVertical: 12,
        borderTopWidth: 1,
        borderColor: "#CED0CE",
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
        marginTop: Platform.OS == "ios" ? modalMarginTop : 8,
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
    likeInfoView: {
        flexDirection: 'row',
        height: '40%'
    },
    titleDescView: {
        flex: 1,
        marginHorizontal: moderateScale(10),
    },
    titleDescViewList: {
        flex: 1,
        marginHorizontal: moderateScale(8),
    },
    hitSlop: {
        bottom: moderateScale(10),
        left: moderateScale(6),
        top: moderateScale(10),
        right: moderateScale(6)
    },

    //fav content styles
    favSubView: {
        flex: 1,
        marginStart: moderateScale(12),
    },
    firstFavSubView: {
        justifyContent: 'center',
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: moderateScale(3)
    },
    rowEnd: {
        flexDirection: 'row',
        justifyContent: 'flex-end',
    },

    structuredTagView: {
        borderWidth: 1,
        borderColor: "$primary",
        backgroundColor: '$white',
        borderRadius: moderateScale(4),
        paddingVertical: moderateScale(4),
        paddingHorizontal: moderateScale(6),
        marginEnd: moderateScale(6),
    },
    simpleTagView: {
        backgroundColor: '$skyBlue',
        borderRadius: moderateScale(4),
        paddingVertical: moderateScale(4),
        paddingHorizontal: moderateScale(6),
        marginEnd: moderateScale(6),
    },
    plusTagView: {
        backgroundColor: '$skyBlue',
        borderRadius: moderateScale(4),
        paddingVertical: moderateScale(4),
        paddingHorizontal: moderateScale(6),
        marginStart: moderateScale(2),
    },
    textTag: {
        color: "$tag2",
        fontSize: moderateScale(14, 0.3)
    },
    instituteTagMainview: {
        flexDirection: 'row',
        width: '100%',
        marginTop: moderateScale(4),
    },
    placeHoldersectionExpandedListView: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: moderateScale(16),
    },
});

export default styles;