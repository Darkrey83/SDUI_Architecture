
import { isTablet } from 'react-native-device-info'
import { moderateScale } from '../../utils/Scaling'
import EStyleSheet from 'react-native-extended-stylesheet'
import { Platform } from 'react-native'
const styles = EStyleSheet.create({
    popupMenuContainer: {
        margin: 0,
        flex: 1,
        justifyContent: "flex-end",
    },
    popupMenu: {
        backgroundColor: "$white",
        flex: 0,
        borderTopLeftRadius: moderateScale(20),
        borderTopRightRadius: moderateScale(20),
        paddingHorizontal: moderateScale(16),
        paddingBottom: isTablet() ? moderateScale(10) : Platform.OS === 'ios' ? moderateScale(20) : moderateScale(8),
        paddingTop: moderateScale(8)
    },
    backdropComponent: {
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%'
    },
    icon: {
        color: "$iconOther",
        marginVertical: moderateScale(6),
        fontSize: moderateScale(12, 0.3),
    },
    hitSlop: {
        top: moderateScale(20),
        left: moderateScale(20),
        bottom: moderateScale(20),
        right: moderateScale(20)
    },
    tagIcon: {
        color: "$iconOther",
        padding: moderateScale(4, 0.3),
        fontSize: moderateScale(17, 0.3)
    },
    tagOffline: {
        color: "$text7",
        padding: moderateScale(4, 0.3),
        fontSize: moderateScale(17, 0.3)
    },
    articleTitle: {
        fontSize: moderateScale(15, .3),
        marginHorizontal: moderateScale(10),
        color: "$text4",
    },
    articleTitleOffline: {
        fontSize: moderateScale(15, .3),
        marginHorizontal: moderateScale(10),
        color: "$text7",
    },
    tagTitle: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    row: {
        flexDirection: 'row'
    },
    topView: {
        flexDirection: 'row',
        justifyContent: 'flex-end',
        marginBottom: moderateScale(20),
        marginHorizontal: moderateScale(5),
    },
    articleTagContainer: {
        backgroundColor: "$bg03",
        justifyContent: "center",
        borderRadius: moderateScale(22),
        margin: moderateScale(4),
    },
    tagView: {
        flex: 1,
        flexDirection: 'row',
        marginHorizontal: moderateScale(12),
        marginVertical: moderateScale(16)
    },
    articleAddTagContainer: {
        borderColor: "$primary",
        borderWidth: moderateScale(1),
        justifyContent: "center",
        borderRadius: moderateScale(22),
        margin: moderateScale(4),
    },
    articleTag: {
        color: "$text5",
        paddingHorizontal: moderateScale(8),
        paddingVertical: moderateScale(7)
    },
    articleAddTag: {
        color: "$primary",
        paddingHorizontal: moderateScale(8),
        paddingVertical: moderateScale(8)
    },
    separator: {
        // backgroundColor: "$stroke1",
        // height: moderateScale(1),
        // marginTop: moderateScale(8),
        marginBottom: moderateScale(20),
    }
})
export default styles