import EStyleSheet from 'react-native-extended-stylesheet';
import { moderateScale } from '../../utils/Scaling';
import { isTablet } from 'react-native-device-info';
const styles = EStyleSheet.create({
    flex: {
        flex: 1
    },
    articleItem: {
        flexDirection: 'row',
        paddingVertical: moderateScale(8),
        paddingHorizontal: moderateScale(8),
        backgroundColor: "$white",
        borderRadius: moderateScale(4),
        shadowColor: "$shadow1",
        shadowOffset: {
            width: 0,
            height: 2,
        },
        height: moderateScale(72),
        shadowOpacity: 0.23,
        shadowRadius: 2.62,

        elevation: 4,
    },
    articleItemCorner: {
        flexDirection: 'row',
        marginHorizontal: moderateScale(8),
        paddingVertical: moderateScale(8),
        paddingHorizontal: moderateScale(8),
        marginBottom: moderateScale(16),
        borderTopLeftRadius: moderateScale(13),
        backgroundColor: "$white",
        borderRadius: moderateScale(4)
    },
    triangleCorner: {
        position: 'absolute',
        left: 0,
        zIndex: 2
    },
    articleTitle: {
        fontSize: moderateScale(14, 0.3),
        color: "$text2",
        paddingEnd: moderateScale(6, 0.3),
    },
    disableText: {
        fontSize: moderateScale(14, 0.3),
        color: "$text9",
        height: moderateScale(38)
    },
    articleTimeAgo: {
        color: "$text4"
    },
    articleTagHeaderContainer: {
        alignContent: 'center',
        backgroundColor: "$bg03",
        justifyContent: "center",
        paddingVertical: moderateScale(4),
        paddingHorizontal: moderateScale(6),
        borderRadius: moderateScale(22),
        marginStart: moderateScale(4),
    },
    articleWithoutFavTagHeaderContainer: {
        alignContent: 'center',
        backgroundColor: "$bg03",
        justifyContent: "center",
        paddingVertical: moderateScale(4),
        paddingHorizontal: moderateScale(6),
        borderRadius: moderateScale(22),
    },
    pushType: {
        color: "$secondary",
    },
    articleHostname: {
        fontSize: moderateScale(12),
        paddingTop: moderateScale(4),
        color: "$text4",
    },
    rowCenterSpace: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: moderateScale(4)
    },
    rowCenter: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
    },
    rowEndCenter: {
        flex: 1,
        flexDirection: 'row',
        justifyContent: "flex-end",
        alignItems: 'flex-end'
    },
    rowEnd: {
        flexDirection: 'row',
        justifyContent: 'flex-end',
    },
    secondSubView: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingStart: moderateScale(6),
        paddingEnd: moderateScale(12),
    },
    thirdSubView: {
        flex: isTablet() ? 1 : 1,
        justifyContent: 'flex-end',
    },
    articleMoreIcon: {
        color: "$iconOther",
    },
    articleLikeIcon: {
        color: "$like",
    },
    articleDisLikeIcon: {
        color: "$iconOther",
    },
    colName: {
        marginHorizontal: moderateScale(4),
        color: "$iconOther",
    },
    articleImageContainer: {
        alignItems: "flex-end",
        marginBottom: moderateScale(6)
    },
    articleImage: {
        borderRadius: moderateScale(4),
    },
    hitSlop: {
        top: moderateScale(10),
        left: moderateScale(10),
        bottom: moderateScale(10),
        right: moderateScale(10)
    },
    articleBottomRight: {
        flexDirection: "row",
        justifyContent: 'flex-end',
        alignItems: 'center',
        alignContent: 'center',
    },
    articleMoreIconContainer: {
        marginLeft: moderateScale(18)
    },
    articleMoreIconFirstContainer: {
        marginLeft: moderateScale(4)
    },
    articleCardImageContainer: {
        justifyContent: 'center',
        borderRadius: moderateScale(4),
        overflow: "hidden",
    },
    pdfView: {
        justifyContent: 'center',
        position: 'absolute',
        borderRadius: moderateScale(2),
        alignItems: 'center',
        backgroundColor: '$white',
        bottom: 0,
        margin: moderateScale(4),
        padding: moderateScale(2),
    },
    articleCardImage: {
        width: moderateScale(56),
        height: moderateScale(56),
        borderRadius: moderateScale(4),
    },
    textTitleView: {
        flex: 1,
        marginHorizontal: moderateScale(4),
    },
    textSubTitleView: {
        justifyContent: 'space-between',
        marginBottom: moderateScale(8),
    },
    rowSpace: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    subView: {
        flexDirection: 'row', marginStart: moderateScale(6),
    },
    flexRowEnd: {
        flex: 1,
        flexDirection: 'row',
        justifyContent: 'flex-end'
    },
    bottomView: {
        marginHorizontal: moderateScale(6),
        marginTop: moderateScale(4)
    },
    bulletPoint: {
        marginHorizontal: moderateScale(4),
        backgroundColor: '$text4',
        height: 2,
        width: 2,
        borderRadius: 2 / 2
    },
    htmlTag: {
        backgroundColor: "$white",
        borderRadius: 2,
        textAlign: "center",
        position: "absolute",
        bottom: moderateScale(10),
        left: moderateScale(12),
        paddingHorizontal: moderateScale(4, 0.2),
        paddingVertical: moderateScale(2, 0.2),
        shadowColor: "$shadow1",
        shadowOffset: {
            width: 0,
            height: 3,
        },
        shadowOpacity: 0.27,
        shadowRadius: 4.65,

        elevation: 6,
    },
    contentInfoIcon: {
        color: "$iconOther",
        fontSize: moderateScale(12, 0.3)
    },
    textAllView: {
        paddingHorizontal: 16,
        flex: 1,
        justifyContent: 'flex-start'
    },
    infoStyle: {
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '$white',
        height: moderateScale(22),
        width: moderateScale(22),
        borderRadius: moderateScale(22) / 2,
        position: 'absolute',
        right: 0,
        top: 0,
        margin:moderateScale(4),
        padding: moderateScale(4),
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
});

export default styles;