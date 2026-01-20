
import EStyleSheet from 'react-native-extended-stylesheet';
import { moderateScale } from '../../utils/Scaling'
import { isTablet } from 'react-native-device-info';
import { Platform } from 'react-native';
const styles = EStyleSheet.create({
    articleCardItem: {
        backgroundColor:'$white',
        overflow:'hidden',
        borderRadius: moderateScale(4),
        elevation: moderateScale(5),
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowColor: "$shadow1",
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: 0.23,
        shadowRadius: 2.62,
    },
    title: {
        color: "$text2",
        fontSize: moderateScale(14, 0.3),
        letterSpacing: Platform.OS == 'android' ? 0 : 0.5
    },
    subTitle: {
        fontSize: moderateScale(12),
        color: "$text4",
        letterSpacing: Platform.OS == 'android' ? 0 : 0.5
    },
    articleCardImage: {
        backgroundColor: '$white',
        width: "100%",
        height: "100%",
    },
    articleCardTypeBottomView: {
        position: 'absolute',
        left: 0,
        top: 0,
        backgroundColor: "$primary",
        borderRadius: 2,
        paddingHorizontal: 5
    },
    articleCardMainBottom: {
        height: isTablet() ? moderateScale(86, .4) : moderateScale(86),
        paddingTop: moderateScale(4),
        paddingHorizontal: moderateScale(10, 0.3),
    },
    articleCardBottom: {
        height: isTablet() ? moderateScale(46, .4) : moderateScale(46),
        paddingTop: moderateScale(4),
        paddingHorizontal: moderateScale(10, 0.3),
    },
    subTitleView: {
        paddingTop: moderateScale(4)
    },
    imageMainView: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center'
    },
    imagePlaceHolderView: {
        position: 'absolute',
        zIndex: 999,
        top: 0,
        bottom: 0,
        left: 0,
        right: 0
    },
    infoStyle: {
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '$white',
        height: moderateScale(24),
        width: moderateScale(24),
        borderRadius: moderateScale(24) / 2,
        position: 'absolute',
        right: 0,
        top: 0,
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
    contentInfoIcon: {
        color: "$iconOther",
    },
    itemPadding: {
        padding: moderateScale(10),
    },
    itemBackgroundTrueView: {
        backgroundColor: '$white',
        borderBottomLeftRadius: moderateScale(4),
        borderBottomRightRadius: moderateScale(4),
    },
    itemBackgroundFalseView: {
        backgroundColor:'transparent',
        paddingHorizontal: 0,
        height: 'auto'
    }
})

export default styles