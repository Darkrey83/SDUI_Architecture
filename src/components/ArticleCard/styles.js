import EStyleSheet from 'react-native-extended-stylesheet';
import { moderateScale } from '../../utils/Scaling';

const styles = EStyleSheet.create({
    cardContainer: {
        flex: 1,
        backgroundColor: '$white',
        marginHorizontal: moderateScale(16),
        marginBottom: moderateScale(8),
        borderRadius: moderateScale(4),
        shadowColor: "$shadow1",
        shadowOffset: {
            width: 0,
            height: moderateScale(2),
        },
        shadowOpacity: 0.3,
        shadowRadius: 5,
        elevation: moderateScale(4),
        paddingHorizontal: moderateScale(14),
        paddingVertical: moderateScale(14),
    },
    flex: {
        flex: 1
    },
    cardContainerCorner: {
        flex: 1,
        backgroundColor: '$white',
        marginHorizontal: moderateScale(16),
        marginBottom: moderateScale(8),
        borderBottomLeftRadius: moderateScale(4),
        borderBottomRightRadius: moderateScale(4),
        borderTopRightRadius: moderateScale(4),
        borderTopLeftRadius: moderateScale(22),
        shadowColor: "$shadow1",
        shadowOffset: {
            width: 0,
            height: moderateScale(2),
        },
        shadowOpacity: 0.3,
        shadowRadius: 5,
        elevation: moderateScale(4),
        paddingHorizontal: moderateScale(14),
        paddingVertical: moderateScale(14)
    },
    flex: {
        flex: 1
    },
    triangleCorner: {
        position: 'absolute',
        left: moderateScale(1),
        top: moderateScale(1),
        zIndex: 2,
        borderRightWidth: moderateScale(12),
        borderTopWidth: moderateScale(12),
    },
    hitSlop: {
        top: moderateScale(10),
        left: moderateScale(10),
        bottom: moderateScale(10),
        right: moderateScale(10)
    },
    cardSubContainer: {
        flex: 1,
        flexDirection: 'row',
    },
    textTitleView: {
        flex: 1,
        // marginHorizontal: moderateScale(4),
    },
    rowSpace: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    rowCenterSpace: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: moderateScale(4),
        width: "80%",
    },
    foldedCorner: {
        position: 'absolute',
        top: 0,
        left: 0,
        width: 0,
        height: 0,
        borderStyle: 'solid',
        borderTopWidth: moderateScale(16),
        borderRightWidth: moderateScale(16),
        borderBottomWidth: 0,
        borderLeftWidth: 0,
        borderTopColor: '$green',
        borderRightColor: 'transparent',
        borderBottomColor: 'transparent',
        borderLeftColor: 'transparent',
        zIndex: 2,
        transform: [{ rotate: "180deg" }],
    },
    articleWithoutFavTagHeaderContainer: {
        alignContent: 'center',
        backgroundColor: "$bg03",
        justifyContent: "center",
        paddingVertical: moderateScale(4),
        paddingHorizontal: moderateScale(6),
        borderRadius: moderateScale(22),
    },
    secondSubView: {
        flex: 3,
        marginStart: moderateScale(10),
    },
    belowSecondSubViewWithMargin: {
        justifyContent: 'space-between',
        marginBottom: moderateScale(8)
    },
    belowSecondSubView: {
        justifyContent: 'space-between',
        alignSelf: 'center',
        backgroundColor: 'red'
    },
    rowCenter: {
        flexDirection: 'row',
        alignItems: 'center'
    },
    articleTitle: {
        fontSize: moderateScale(14, 0.4),
        color: "$text2",
    },
    articleTimeAgo: {
        fontSize: moderateScale(12, 0.3),
        color: "$text4"
    },
    itemType: {
        color: "$tag2",
    },
    articleHostname: {
        fontSize: moderateScale(12, 0.3),
        color: "$text4",
    },
    colName: {
        fontSize: moderateScale(10, 0.3),
        marginStart: moderateScale(4),
        color: "$iconOther",
    },
    pushTypeBelowView2: {
        marginTop: moderateScale(4)
    },
    articleImageContainer: {
        alignItems: "flex-end",
        marginBottom: moderateScale(6)
    },
    articleImage: {
        width: moderateScale(64),
        height: moderateScale(64),
        borderRadius: moderateScale(4),
    },
    articleTagContainer: {
        // flex: 1,
        backgroundColor: "$bg03",
        justifyContent: "center",
        borderRadius: moderateScale(22),
        marginRight: moderateScale(4),
    },
    articleTagHeaderContainer: {
        alignContent: 'center',
        backgroundColor: "$bg03",
        justifyContent: "center",
        paddingVertical: moderateScale(4),
        paddingHorizontal: moderateScale(6),
        borderRadius: moderateScale(22),
        marginStart: moderateScale(8)
    },
    tagView: {
        flexDirection: 'row',
        marginTop: moderateScale(12),
    },
    articleAddTagContainer: {
        borderColor: "$primary",
        borderWidth: moderateScale(1),
        justifyContent: "center",
        borderRadius: moderateScale(22),
        marginLeft: moderateScale(2),
    },
    articleAddTagSingleContainer: {
        borderColor: "$primary",
        borderWidth: moderateScale(1),
        justifyContent: "center",
        borderRadius: moderateScale(22),
    },
    articleAddTagSubContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: moderateScale(6),
        paddingVertical: moderateScale(6)
    },
    articleTag: {
        color: "$text5",
        paddingHorizontal: moderateScale(8),
        paddingVertical: moderateScale(6)
    },
    articleAddTag: {
        color: "$primary",
    },
    articleAddTagIcon: {
        color: "$primary",
        marginRight: moderateScale(2)
    },
    articleBottomRight: {
        flexDirection: "row",
        justifyContent: 'flex-end',
        alignItems: 'center',
        alignContent: 'center'
    },
    articleMoreIconContainer: {
        marginLeft: moderateScale(16)
    },
    articleFavIconContainer: {
        marginLeft: moderateScale(8)
    },
    articleMoreIcon: {
        color: "$iconOther"
    },
    articleLikeIcon: {
        color: "$like"
    },
    articleDisLikeIcon: {
        color: "$iconOther"
    },
    articleCardImageContainer: {
        justifyContent: 'center',
        borderRadius: moderateScale(4),
        width: moderateScale(64),
        height: moderateScale(64),
    },
    pdfView: {
        justifyContent: 'center',
        position: 'absolute',
        alignItems: 'center',
        borderRadius: moderateScale(2),
        backgroundColor: '$white',
        bottom: 0,
        margin: moderateScale(6),
        padding: moderateScale(4),
    },
    articleCardImage: {
        width: moderateScale(64),
        height: moderateScale(64),
        borderRadius: moderateScale(4),
        overflow: 'hidden'
    },
    articleCardBottomRight: {
        position: "absolute",
        right: moderateScale(11),
        bottom: moderateScale(12),
        flexDirection: "row",
    },
    pushType: {
        fontSize: moderateScale(10, 0.2),
        color: "$text5"
    },
    //fav content styles
    favSubView: {
        flex: 1,
        marginStart: moderateScale(12),
    },
    firstFavSubView: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: moderateScale(4),
    },
    row: {
        flexDirection: 'row',
    },
    bulletPoint: {
        marginHorizontal: moderateScale(4),
        backgroundColor: '$text4',
        height: 2,
        width: 2,
        borderRadius: 2 / 2
    }
});

export default styles;