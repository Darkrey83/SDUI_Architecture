import EStyleSheet from 'react-native-extended-stylesheet';
import { isTablet } from 'react-native-device-info';
import { moderateScale } from '../../utils/Scaling'
import { CommonFontStyles } from '../../fonts';
import { Platform } from 'react-native';
const styles = EStyleSheet.create({
    flex: {
        flex: 1
    },
    backdropComponent: {
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%'
    },
    saveToColContainer: {
        flex: 1,
        backgroundColor: "$white",
        borderTopLeftRadius: moderateScale(20),
        borderTopRightRadius: moderateScale(20),
        paddingHorizontal: moderateScale(16),
    },
    rowCenter: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    bottomRowCenter: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: moderateScale(12)
    },
    titleIcon: {
        color: '$primary',
        fontSize: moderateScale(18, .3),
    },
    articleTitle: {
        color: "$text4",
    },
    shareViaText: {
        color: "$text4",
        textAlign: 'center'
    },
    addPeopleText: {
        marginTop: moderateScale(24),
        marginBottom: moderateScale(12),
        color: "$text4",
    },
    headerTitle: {
        marginHorizontal: moderateScale(10),
        fontSize: moderateScale(16, .3),
        color: "$text4",
    },
    separator: {
        flex: 1,
        backgroundColor: "$stroke1",
        height: 1,
    },
    cardSubContainer: {
        alignItems: 'center',
        flexDirection: 'row',
        marginTop: moderateScale(16),
        backgroundColor: '$bg07',
        padding: moderateScale(20),
        borderRadius: moderateScale(4),
    },
    articleCardImageContainer: {
        justifyContent: 'center',
        borderRadius: 4,
    },
    articleCardImage: {
        width: moderateScale(56),
        height: moderateScale(56),
        borderRadius: 4,
        overflow: 'hidden'
    },
    itemType: {
        color: "$tag2",
    },
    secondSubView: {
        flex: 1,
        marginStart: moderateScale(8),
        padding: moderateScale(2)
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
    articleTimeAgo: {
        fontSize: moderateScale(11, .3),
        color: "$text4",
    },
    articleHostname: {
        fontSize: moderateScale(11, .3),
        marginLeft: moderateScale(12),
        color: "$text4",
    },
    shareViaBtn: {
        marginTop: moderateScale(40),
        marginBottom: moderateScale(34),
        alignItems: 'center',
        justifyContent: 'center'
    },
    bottomView: {
        marginTop: moderateScale(32),
        alignSelf: 'center',
        width: moderateScale(48),
        height: moderateScale(48),
        borderRadius: moderateScale(48 / 2),
        borderWidth: moderateScale(1),
        borderColor: '$iconOther',
        alignItems: 'center',
        justifyContent: 'center'
    },
    moreIcon: {
        color: "$iconOther",
        fontSize: moderateScale(18)
    },
    inputAndChipWrapper: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        paddingHorizontal: moderateScale(4),
        backgroundColor: "$white",
        borderRadius: moderateScale(4),
        borderColor: "$stroke2",
        borderWidth: moderateScale(1),
    },
    input: {
        width: '100%',
        flexDirection: 'row',
        alignItems: 'center',
        paddingStart: moderateScale(6),
        ...CommonFontStyles.subTitle2_medium,
        fontSize: moderateScale(15, .3),
        paddingBottom: Platform.OS == 'ios' ? moderateScale(12) : moderateScale(6),
        paddingTop: Platform.OS == 'ios' ? moderateScale(12) : moderateScale(6),
    },
    chipWrapper: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        margin: moderateScale(4),
        backgroundColor: "$bg04",
        borderColor: '$primary',
        borderWidth: moderateScale(1),
        borderRadius: moderateScale(4),
        paddingVertical: moderateScale(6),
        paddingHorizontal: moderateScale(12),
    },
    chipsContainer: {
        flexGrow: 1,
        flexDirection: 'row'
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
        fontSize: moderateScale(16)
    },
    chipText: {
        ...CommonFontStyles.subTitle2_medium,
        color: "$text3",
    },
    errorText: {
        marginVertical: moderateScale(8),
        ...CommonFontStyles.subTitle2_medium,
        color: "$scarlet",
    },
    tagItem: {
        marginRight: moderateScale(10),
        paddingHorizontal: moderateScale(12),
        paddingVertical: moderateScale(12)
    },
    tagText: {
        ...CommonFontStyles.subTitle2_medium,
        fontSize: moderateScale(13, .3),
        color: "text3",
    },
    dropDown: {
        position: 'absolute',
        top: moderateScale(5),
        right: 0,
        zIndex: 1,
        maxHeight: moderateScale(180),
        minHeight: moderateScale(40),
        left: 0,
        backgroundColor: '$white',
        shadowOffset: {
            width: 0,
            height: 1,
        },
        shadowOpacity: 0.22,
        shadowRadius: 2.22,
        borderRadius: moderateScale(4),
        elevation: 3,
    },
    dropDownMainView: {
        marginBottom: Platform.OS == 'android' ? moderateScale(20) : isTablet() ? moderateScale(10) : 0,
        flex: 1,
        zIndex: 1
    },
    shareViaView: {
        flex: 1,
        justifyContent: 'center'
    },
    handleIndicatorStyle: {
        display: 'none'
    },
})
export default styles