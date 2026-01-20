import { Dimensions } from "react-native";
import EStyleSheet from "react-native-extended-stylesheet";
import { moderateScale } from "../../utils/Scaling";
import { CommonFontStyles } from "../../fonts";

export const styles = EStyleSheet.create({
    flex: {
        flex: 1
    },
    scrollViewMain: {
        paddingTop: moderateScale(110),
        paddingBottom: moderateScale(80)
    },
    row: {
        flexDirection: "row",
        flex: 1,
        paddingRight: moderateScale(16)
    },
    mainView: {
        flex: 1,
        paddingTop: moderateScale(110)
    },
    addBookmarkContainer: {
        flexDirection: 'row',
        height: moderateScale(32),
        alignItems: 'center',
        width: Dimensions.get('screen').width - moderateScale(32),
        marginVertical: moderateScale(2)
    },
    faviconPathNull: {
        backgroundColor: '$white',
        borderRadius: moderateScale(20),
        width: moderateScale(30),
        height: moderateScale(30),
        marginEnd: moderateScale(8),
        justifyContent: "center",
        alignItems: "center",
        borderWidth: moderateScale(1),
        borderColor: "$stroke1"
    },
    itemTitleTextsmall: {
        fontSize: moderateScale(12, .3),
        color: '$text9'
    },
    initialsTxt: {
        fontSize: moderateScale(18),
        color: "$text5",
    },
    scrollLibView: {
        flex: 1, marginTop: -6
    },
    halfView: {
        width: "50%"
    },
    fullBookImg: {
        width: moderateScale(26, .4),
        height: moderateScale(26, .4),
        borderRadius: moderateScale(26, .4) / 2,
    },
    addBookmarkTextContainer: {
        backgroundColor: "$bg08",
        height: moderateScale(30),
        justifyContent: "center",
        borderRadius: moderateScale(4),
        flex: 1,
        marginEnd: moderateScale(12),
    },

    fullView: {
        width: "100%",
    },
    bookMarkImg: {
        width: moderateScale(28),
        height: moderateScale(28),
        borderRadius: moderateScale(4)
    },
    addBookMark: {
        color: "$white",
        fontSize: moderateScale(26, 0.2),
    },
    libMainView: {
        backgroundColor: '$white',
        marginHorizontal: moderateScale(8),
        borderRadius: moderateScale(4),
        shadowColor: "$shadow1",
        shadowOffset: {
            width: 0,
            height: 4,
        },
        shadowOpacity: 0.30,
        shadowRadius: 4.65,
        elevation: 8,
        flexDirection: 'row',
        paddingHorizontal: moderateScale(10),
    },
    libImageView: {
        backgroundColor: '$stroke1',
        borderRadius: moderateScale(25),
        width: moderateScale(30),
        height: moderateScale(30),
        marginEnd: moderateScale(8),
        alignItems: 'center',
        justifyContent: "center"
    },
    mainPaddingBottom: {
        paddingBottom: moderateScale(16)
    },
    rowPaddingbrow: {
        flexDirection: 'row',
        paddingHorizontal: moderateScale(16),
        paddingBottom: moderateScale(14)
    },
    rowPaddinglib: {
        flexDirection: 'row',
        paddingHorizontal: moderateScale(16),
        paddingVertical: moderateScale(16),
        height: moderateScale(48, 0.3),
    },
    bookImgSqrStyle: {
        backgroundColor: '$white',
        marginEnd: moderateScale(16),
        borderRadius: 4,
        width: moderateScale(38),
        height: moderateScale(38),
        shadowOffset: {
            width: 0,
            height: 3,
        },
        shadowOpacity: 0.27,
        shadowRadius: 4.65,
        elevation: 6,
        justifyContent: "center",
        shadowColor: "$shadow1",
        alignItems: "center",
    },
    bookImgRoundStyle: {
        backgroundColor: '$bg05',
        borderRadius: moderateScale(38) / 2,
        width: moderateScale(38),
        height: moderateScale(38),
        marginEnd: moderateScale(8),
        alignItems: "center",
        justifyContent: "center"
    },
    bookMainView: {
        backgroundColor: '$white',
        paddingVertical: moderateScale(8),
        marginVertical: moderateScale(6),
        paddingHorizontal: moderateScale(15),
        marginHorizontal: moderateScale(16),
        borderRadius: 4,
        shadowColor: "$shadow1",
        shadowOffset: {
            width: 0,
            height: 4,
        },
        shadowOpacity: 0.30,
        shadowRadius: 4.65,
        elevation: 8,
        flexDirection: 'row',
        alignItems: 'center',
    },
    addBookmarkFullView: {
        flexDirection: "row",
        marginHorizontal: moderateScale(16),
        alignItems: "center",
        marginTop: moderateScale(6),
        marginBottom: moderateScale(18),

    },
    addbookmarkText: {
        color: '$text4',
        marginStart: moderateScale(8)
    },
    addbookmarkTextTag: {
        height: moderateScale(24),
        width: moderateScale(24),
        backgroundColor: '$primary',
        justifyContent: "center",
        alignItems: 'center',
        borderRadius: moderateScale(12),
    },
    center: {
        justifyContent: "center"
    },
    bookmarkText: {
        color: "$text1",
    },
    moreText: {
        color: "$text1",
    },
    wrapView: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        marginHorizontal: moderateScale(8),
    },
    itemTitleView: {
        flex: 1,
        marginEnd: moderateScale(8)
    },
    itemTitleText: {
        fontSize: moderateScale(15, .3),
        color: "$text11",
    },
    urlText: {
        color: "$text9",
        marginTop: moderateScale(4)
    },
    libImg: {
        height: moderateScale(30),
        width: moderateScale(30),
        borderRadius: moderateScale(25),
    },
    shadowIcon: {
        shadowColor: "$iconOther",
        shadowOffset: {
            width: 0,
            height: 4,
        },
        shadowOpacity: 0.32,
        shadowRadius: 5.46,
        elevation: 9,
        backgroundColor: "$white",
        borderRadius: moderateScale(20)
    },
    shadowIconEmpty: {
        shadowColor: "$iconOther",
        shadowOffset: {
            width: 0,
            height: 1,
        },
        shadowOpacity: 0.22,
        shadowRadius: 2.22,
        backgroundColor: "$white",
        borderRadius: moderateScale(20),
        elevation: 3,
    },
    horizontalBookmarkStyle: {
        alignSelf: 'center',
        marginTop: moderateScale(2),
        marginBottom: moderateScale(8)
    },
    hitSlop: {
        bottom: 12,
        right: 12,
        top: 12,
        left: 12
    },
    arrowSizeStyle: {
        width: moderateScale(28),
        height: moderateScale(12)
    },
    placeholderMainView: {
        flexDirection: "row",
        marginHorizontal: moderateScale(16),
        alignItems: "center",
        paddingBottom: moderateScale(8)
    },
    placeholderSubView: {
        width: moderateScale(38),
        height: moderateScale(38),
        marginEnd: moderateScale(16)
    }
})