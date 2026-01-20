
import EStyleSheet from 'react-native-extended-stylesheet';
import { moderateScale } from '../../utils/Scaling'
import { FONTS } from '../../fonts';
const styles = EStyleSheet.create({
    container: {
        flex: 1,
    },
    item: {
        backgroundColor: 'transparent',
        alignItems: 'center',
        justifyContent: 'center',
        flex: 1,
        margin: moderateScale(8),
    },
    itemInvisible: {
        backgroundColor: 'transparent',
    },
    flex: {
        flex: 1,
    },
    moreText: {
        marginHorizontal: moderateScale(16),
        color: '$secondary',
        marginBottom: moderateScale(16)
    },
    mainView: {
        marginHorizontal: moderateScale(16),
        borderRadius: moderateScale(4),
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '$white',
        width: moderateScale(194),
        height: moderateScale(124),
        shadowColor: "$shadow1",
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: 0.23,
        shadowRadius: 2.62,

        elevation: 4,
    },
    iv: {
        height: 60,
        width: 120,
    },
    rowCenter: {
        flexDirection: 'row',
        alignItems: 'center'
    },
    //new header bar css
    newHeaderContainer: {
        flexDirection: "row",
    },
    newHeaderDrawerOpenContainer: {
        backgroundColor: "$bg03",
        flexDirection: "row",
        alignItems: 'center'
    },
    newTopHeaderContainer: {
        flexDirection: "row",
        alignItems: "center",
        flex: 1,
        paddingStart: moderateScale(8, 0.3),
        paddingTop: moderateScale(8, 0.3),
    },
    newMenuButtonContainer: {
        justifyContent: "center",
    },
    newMenuButtonIcon: {
        color: "$primary",
        paddingHorizontal: moderateScale(8, 0.3),
        paddingVertical: moderateScale(4, 0.3),
        fontSize: moderateScale(18, 0.3)
    },
    menuArrowButtonIcon: {
        color: "$primary",
        // padding: moderateScale(4, 0.3),
        fontSize: moderateScale(10, 0.3)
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
        marginLeft: moderateScale(8, .3),
        justifyContent: "center"
    },
    newHeaderLeftButtonText: {
        fontSize: moderateScale(16, 0.3),
        color: "$text2",
        paddingBottom: moderateScale(2)
    },
    newHeaderSecondRightButtonView: {
        alignItems: "flex-end",
        justifyContent: "center",
        marginRight: moderateScale(8)
    },
    headerToolTip: {
        marginBottom: moderateScale(10)
    },
    newHeaderRightButtonView: {
        alignItems: "flex-end",
        justifyContent: "center",
        padding: moderateScale(8),
        marginRight: moderateScale(4)
    },
    articleLikeIcon: {
        color: "$like",
        fontSize: moderateScale(16, .3)
    },
    articleDisLikeIcon: {
        color: "$iconOther",
        fontSize: moderateScale(16, .3)
    },
    newHeaderRightButtonIcon: {
        color: "$iconOther",
        padding: moderateScale(4, 0.3),
        fontSize: moderateScale(18, 0.3)
    },
    marginStartTopBtn: {
        marginStart: moderateScale(16, 0.3)
    },

    //header bar css
    headerContainer: {
        backgroundColor: "$primary",
        flexDirection: "row",
        height: Platform.OS == "ios" ? moderateScale(84, 0.2) : moderateScale(64, 0.2),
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


    listContainer: {
        elevation: 3,
        marginHorizontal: 16,
        backgroundColor: "#fff",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
    },
    chipScrollView: {
        marginLeft: 16,
    },
    chipContainer: {
        marginVertical: 8
    },
    articleItem: {
        marginTop: 4,
        marginBottom: 4,
        marginHorizontal: 16,
        padding: 12,
        borderRadius: 6,
        elevation: 2,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        backgroundColor: "white"
    },
    articleLeft: {
        flexDirection: "row"
    },
    articleTimeAgo: {
        fontSize: moderateScale(11, 0.3),
        color: "$text4"
    },
    articleTitleDark: {
        color: "$text2",
        // marginVertical: moderateScale(3),
        fontSize: moderateScale(14, 0.3),
    },
    articleSemiBold: {
        fontFamily: FONTS.semiBold,
    },
    articleTitleLight: {
        color: "$primary",
        fontWeight: "normal",
        fontSize: moderateScale(16, 0.3),
    },
    articleHostname: {
        fontSize: moderateScale(12),
        color: "$text4",
    },
    articleImageContainer: {
        alignItems: "flex-end",
        marginBottom: 6
    },
    articleImageView: {
        borderRadius: 5,
        width: moderateScale(65, 0.2),
        height: moderateScale(65, 0.2),
        justifyContent: 'center',
        alignItems: 'center'
    },
    articleImage: {
        width: moderateScale(65, 0.2),
        height: moderateScale(65, 0.2),
        borderRadius: 5
    },
    articleTypeBottomView: {
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: "$primary",
        borderRadius: 2,
    },
    articleTypeBottomText: {
        fontSize: 10,
        fontWeight: "bold",
        textAlign: 'center',
        color: "white",
        paddingHorizontal: 2
    },
    articleBottom: {
        marginTop: 2
    },
    articleBottomColLeft: {
        justifyContent: 'center'
    },
    articleBottomColRight: {
        width: moderateScale(70, 0.2),
        justifyContent: "flex-end",
        alignItems: "flex-end"
    },
    articleBottomLeft: {
        flexDirection: "row",
        flexWrap: "wrap",
    },
    articleTagContainer: {
        backgroundColor: "$bg03",
        paddingVertical: moderateScale(7),
        paddingHorizontal: moderateScale(8),
        marginRight: moderateScale(4),
        borderRadius: 22,
        justifyContent: "center",
        flexShrink: 0
    },
    addArticleTag: {
        color: "$primary",
        fontSize: moderateScale(10, 0.2),
        marginStart: moderateScale(4)
    },
    addTagContainer: {
        borderColor: "$primary",
        borderWidth: 1,
        paddingVertical: moderateScale(7, 0.2),
        paddingHorizontal: moderateScale(8, 0.2),
        borderRadius: 22,
        justifyContent: "center",
    },
    articleTag: {
        color: "$text5",
        fontSize: moderateScale(10, 0.2),
    },
    cardHeaderContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    pushArticleTagContainerHome: {
        backgroundColor: "rgba(67, 190, 226, 0.1)",
        paddingVertical: 3,
        paddingHorizontal: 6,
        marginLeft: 4,
        borderRadius: 4,
        alignSelf: 'flex-end',
    },
    pushArticleTagContainerHomenew: {
        backgroundColor: "$bg03",
        paddingVertical: moderateScale(4),
        paddingHorizontal: moderateScale(8),
        marginLeft: moderateScale(12),
        borderRadius: moderateScale(22, 0.3),
    },
    pushArticleTagContainerCollection: {
        backgroundColor: "rgba(67, 190, 226, 0.1)",
        paddingVertical: 3,
        paddingHorizontal: 6,
        borderRadius: 4,
    },
    pushArticleTagView: {
        flex: 1
    },
    pushArticleTagContainerListView: {
        backgroundColor: "rgba(67, 190, 226, 0.1)",
        paddingVertical: 3,
        paddingHorizontal: 6,
        marginLeft: 4,
        borderRadius: 4,
        alignSelf: 'flex-start'
    },
    pushArticleTag: {
        color: "$secondary",
        fontSize: moderateScale(9, 0.3),
        fontWeight: 'bold',
    },
    pushArticleTagnew: {
        color: "$text5",
    },
    articleCollectionIcon: {
        fontSize: moderateScale(12, 0.3),
        color: "$text5",
        fontWeight: "normal"
    },
    articleCollectionName: {
        color: "$iconOther",
        marginStart: moderateScale(5)
    },
    articleBottomRight: {
        flexDirection: "row",
    },
    articleFavIconContainer: {
        justifyContent: 'center'
    },
    articleFavIcon: {
        color: "$iconOther",
        fontSize: moderateScale(16, 0.3),
    },
    articleMoreIconContainer: {
        marginStart: moderateScale(16, 0.3),
        justifyContent: 'center'
    },
    articleMoreIcon: {
        fontSize: moderateScale(14, 0.3)
    },
    articleCardItem: {
        elevation: moderateScale(5),
        backgroundColor: "$white",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        borderRadius: 4,
        shadowColor: "$shadow1",
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: 0.23,
        shadowRadius: 2.62,
        // height: moderateScale(237),
        elevation: 4,
    },
    articleCardImageContainer: {
        height: moderateScale(104, 0.3),
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'red',
        borderTopLeftRadius: moderateScale(4),
        borderTopRightRadius: moderateScale(4),
        overflow: "hidden"
    },
    articleCardImageContainerCorner: {
        width: "100%",
        height: moderateScale(104, 0.2),
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'red',
        borderTopLeftRadius: moderateScale(22),
        borderTopRightRadius: moderateScale(6),
        overflow: "hidden"
    },
    articleCardImage: {
        width: "100%",
        height: "100%",
        borderTopLeftRadius: moderateScale(4),
        borderTopRightRadius: moderateScale(4)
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
    articleCardMainBottom: {
        height: moderateScale(80),
        paddingTop: moderateScale(4),
        paddingHorizontal: moderateScale(10, 0.3),
    },
    articleCardBottom: {
        height: moderateScale(46),
        paddingTop: moderateScale(4),
        paddingHorizontal: moderateScale(10, 0.3),
    },
    subTitleView: {
        paddingTop: moderateScale(4)
    }
})

export default styles