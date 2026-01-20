import { Platform, StyleSheet } from 'react-native';
import EStyleSheet from 'react-native-extended-stylesheet';
import { moderateScale } from '../../utils/Scaling';
import { isTablet } from 'react-native-device-info';
const styles = EStyleSheet.create({
    flex: {
        flex: 1
    },
    articleItem: {
        width: '100%',
        flexDirection: 'row',
        // marginHorizontal: moderateScale(16),
        paddingVertical: moderateScale(8),
        paddingHorizontal: moderateScale(8),
        marginBottom: moderateScale(8),
        backgroundColor: "$white",
        borderRadius: moderateScale(4),
        shadowColor: "$shadow1",
        shadowOffset: {
            width: 0,
            height: 3,
        },
        shadowOpacity: 0.29,
        shadowRadius: 4.65,

        elevation: 7,
    },
    articleItemCorner: {
        width: '100%',
        flexDirection: 'row',
        // marginHorizontal: moderateScale(16),
        paddingVertical: moderateScale(8),
        paddingHorizontal: moderateScale(8),
        marginBottom: moderateScale(8),
        borderTopLeftRadius: moderateScale(13),
        backgroundColor: "$white",
        borderRadius: moderateScale(4),
        shadowColor: "$shadow1",
        shadowOffset: {
            width: 0,
            height: 3,
        },
        shadowOpacity: 0.29,
        shadowRadius: 4.65,
        elevation: 7,
    },
    triangleCorner: {
        position: 'absolute',
        zIndex: 2,
        borderRightWidth: moderateScale(8),
        borderTopWidth: moderateScale(8),
    },
    articleTitle: {
        fontSize: moderateScale(14, 0.4),
        color: "$text2",
    },
    articleTimeAgo: {
        fontSize: moderateScale(12, 0.2),
        color: "$text4"
    },
    articleTagHeaderContainer: {
        alignContent: 'center',
        backgroundColor: "$bg03",
        justifyContent: "center",
        paddingVertical: moderateScale(4),
        paddingHorizontal: moderateScale(6),
        borderRadius: moderateScale(22),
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
        fontSize: moderateScale(12, 0.2),
        color: "$text4",
    },
    articlePushType: {
        fontSize: moderateScale(10, 0.3),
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
        fontSize: moderateScale(10, 0.2),
        marginHorizontal: moderateScale(4),
        color: "$iconOther",
    },
    colNameBig: {
        maxWidth: isTablet() ? moderateScale(200) : Platform.OS == 'android' ? moderateScale(80) : moderateScale(86)
    },
    colNameSingle: {
        maxWidth: Platform.OS == 'android' ? moderateScale(180) : moderateScale(160),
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
        width: moderateScale(40),
        height: moderateScale(40),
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
        width: moderateScale(40),
        height: moderateScale(40),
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
    secondView: {
        marginHorizontal: moderateScale(4),
        flex: 1
    }
});

export default styles;