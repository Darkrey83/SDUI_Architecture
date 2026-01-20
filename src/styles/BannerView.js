
import EStyleSheet from 'react-native-extended-stylesheet';
import { moderateScale } from '../utils/Scaling';
import { CommonFontStyles } from '../fonts';

const styles = EStyleSheet.create({
    rowCenter: {
        flexDirection: 'row',
    },
    headerTitleView: {
        maxWidth: "90%",
    },
    moreText: {
        color: '$text1',
        flex: 1
    },
    diableText: {
        flex: 1,
        color: "$text9",
    },
    btnMargin: {
        marginBottom: moderateScale(4),
        marginHorizontal: moderateScale(8)
    },
    imgBgView: {
        borderRadius: 4,
        height: moderateScale(70),
        width: moderateScale(140),
    },
    imgFullView: {
        flex: 1,
        borderRadius: 4
    },
    parentView: {
        alignItems: "center"
    },
    mainView: {
        height: moderateScale(110, 0.4),
        borderRadius: moderateScale(4),
        flexDirection: "row",
        backgroundColor: '$white',
    },
    sdUIView: {
        height: moderateScale(110),
        borderRadius: moderateScale(4),
        flexDirection: "row",
    },
    leftSubSecondaryView: {
    },
    rightView: {

        flexDirection: "row",
    },
    rightFullView: {
        flex: 1,
        flexDirection: "row",

    },
    leftView: {
        flex: 1,
    },
    rightsdUIView: {
        flex: 0.5,
        flexDirection: "row",
    },
    leftSecondaryView: {
        zIndex: 1,
        flexDirection: 'column',
        margin: moderateScale(8),
        flex: 1,
        justifyContent: 'space-between'
    },
    imgStyle: {
        margin: moderateScale(10),
    },
    fullImgStyle: {
        borderRadius: moderateScale(4),
    },
    carouselView: {
        paddingBottom: moderateScale(16),
        alignItems: 'center',
        justifyContent: 'center',
    },
    dotStyle: {
        width: 6,
        height: 6,
        borderRadius: 5,
        marginHorizontal: moderateScale(8)
    },
    inactiveDotStyle: {
        width: 7,
        height: 7,
        borderRadius: 5,
        backgroundColor: '$iconOther',
        marginHorizontal: moderateScale(8),
    },
    containerStyle: {
        paddingVertical: 0, position: 'absolute', bottom: -10, left: 0, right: 0,
    },
    viewDetailBtn: {
        fontSize: moderateScale(12, 0.3),
        color: '$primary',
        paddingVertical: moderateScale(6, 0.3),
    },
    overlapImgviewDetailBtn: {
        ...CommonFontStyles.subTitle1_bold,
        fontSize: moderateScale(12, 0.3),
        color: "$white",
        paddingVertical: moderateScale(6, 0.3),
    },
    overlapImgReadBtn: {
        ...CommonFontStyles.subTitle1_bold,
        fontSize: moderateScale(12, 0.3),
        color: "$white",
        marginStart: moderateScale(10),
        paddingVertical: moderateScale(6, 0.3),
    },
    exploreBtn: {
        color: '$white',
        ...CommonFontStyles.body1,
        paddingVertical: moderateScale(6, 0.3),
        fontSize: moderateScale(14)
    },
    markReadBtn: {
        marginStart: moderateScale(14),
        color: '$text6',
        fontSize: moderateScale(12, 0.3),
        paddingVertical: moderateScale(6, 0.3),
    },
    textdesc: {
        marginTop: moderateScale(4),
        fontSize: moderateScale(12, 0.3),
        color: "$text4",
    },
    textTitle: {
        fontSize: moderateScale(14, 0.3),
        color: "$text4",
    },
    bannerTextdesc: {
        marginTop: moderateScale(4),
        fontSize: moderateScale(12),
        color: "$white",
    },
    bannerTextTitle: {
        fontSize: moderateScale(14),
        color: "$white",
    },
    dotContainerStyle: {
        marginHorizontal: moderateScale(-6)
    },
    imagePlaceHolderStyle: {
        position: 'absolute',
        zIndex: 999,
        top: 0,
        bottom: 0,
        left: 0,
        right: 0
    },
    imagePlaceHolderSubStyle: {
        width: "100%",
        height: "100%"
    },
    OverlayView: {
        borderRadius: moderateScale(6) / 2,
        position: "absolute", top: 0, bottom: 0, left: 0, right: 0
    },
    dotPositionView: {
        borderRadius: moderateScale(6) / 2,
        marginHorizontal: moderateScale(2),
        height: moderateScale(6),
        width: moderateScale(6),
        backgroundColor: '$primary'
    },
    _renderItemMarginView: {
        marginHorizontal: moderateScale(16)
    },
    _renderItemView: {
        zIndex: 99,
        position: "absolute",
        alignSelf: 'center',
        flex: 1
    },
    _renderEmptyIconView: {
        alignSelf: 'center',
        fontSize: moderateScale(20),
        paddingBottom: 6
    }

});
export default styles;