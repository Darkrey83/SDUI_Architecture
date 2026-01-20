import EStyleSheet from 'react-native-extended-stylesheet';
import { moderateScale } from '../utils/Scaling';
import * as colorUtils from '../utils/colorUtils';

const styles = EStyleSheet.create({
    flex: {
        flex: 1,
        backgroundColor: "$white",
    },
    logoIcon: {
        alignSelf: 'center',
    },
    flexEnd: {
        flex: 1,
        justifyContent: 'flex-end',
    },
    alignCenter: {
        alignItems: 'center',
        justifyContent: 'center'
    },

    popupMenuContainer: {
        margin: 0,
        flex: 1,
        justifyContent: "flex-end",
    },
    bottomLoaderContainer: {
        position: 'absolute',
        backgroundColor:'red',
        right:0,
        left: 0,
        right: 0,
        bottom: 0,
        zIndex:99
    },
    saveToColContainer: {
        backgroundColor: "$white",
        borderRadius: moderateScale(5),
        paddingHorizontal: moderateScale(16),
    },
    color: {
        backgroundColor: colorUtils.hexToRgbA(EStyleSheet.value('#333'), .5),
    },
    loaderContainer: {
        backgroundColor: "$white",
        flex: 0,
        borderRadius: 5,
        maxWidth: moderateScale(400, 0.2)
    },
    title: {
        marginTop: moderateScale(16, 0.3),
        fontSize: moderateScale(20, 0.3),
        color: "#555",
        fontWeight: "bold"
    },
    subTitle: {
        fontSize: moderateScale(16, 0.3)
    },
    logoRadius: { borderRadius: 4, backgroundColor: '$white', height: moderateScale(40), width: moderateScale(40), justifyContent: 'center', alignItems: "center" },
    imageView: {
        flexDirection: 'row',
        padding: moderateScale(12),
        alignItems: 'center',
        backgroundColor: "$primary",
        borderRadius: moderateScale(4)
    },
    contentView: { flex: 2, marginHorizontal: moderateScale(12) },
    progressView: {
        position: 'absolute',
        right: 0,
        marginTop: moderateScale(8),
        marginRight: moderateScale(10),
    },
    //profile institute copy
    mainContainer: {
        flex: 1,
    },
    instituteImg: {
        height: moderateScale(184),
        borderBottomRightRadius: moderateScale(4),
        borderBottomLeftRadius: moderateScale(4),
    },
    instituteIconMainView: {
        alignItems: 'center',
    },
    logo: {
        height: moderateScale(38),
        width: moderateScale(38)
    },
    logoBig: {
        height: "95%",
        width: "95%"
    },
    articleTitle: {
        paddingHorizontal: moderateScale(50),
        color: "$text1",
        textAlign: 'center',
        paddingTop: moderateScale(8),
    },
    vpnTitle: {
        fontSize: moderateScale(16, 0.3),
        paddingTop: moderateScale(12),
        color: "$text1",
        textAlign: 'center',
    },
    vpnSubTitle: {
        paddingTop: moderateScale(10),
        color: "$text3",
        textAlign: 'center',
        fontSize: moderateScale(14, 0.3)
    },
    margin: {
        marginHorizontal: moderateScale(16),
        flex: 6,
    },
    bottomView: {
        marginHorizontal: moderateScale(16),
    },
    bottomAppView: {
        flexDirection: 'row',
    },
    instituteIconView: {
        backgroundColor: "$white",
        borderRadius: moderateScale(6),
        marginTop: moderateScale(-36),
        shadowColor: "$shadow2",
        shadowOffset: {
            width: 0,
            height: 4,
        },
        shadowOpacity: 0.30,
        shadowRadius: 4.65,
        elevation: 8,
        justifyContent: "center",
        alignItems: "center",
    },
    logoView: {
        height: moderateScale(64),
        width: moderateScale(64),
    },
    logoViewMedium: {
        height: moderateScale(64),
        width: moderateScale(220),
    },
    logoViewLarge: {
        height: moderateScale(64),
        width: moderateScale(265),
    },
});

export default styles;