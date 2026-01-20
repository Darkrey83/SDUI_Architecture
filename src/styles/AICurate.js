import EStyleSheet from "react-native-extended-stylesheet";
import { moderateScale } from "../utils/Scaling";
import DeviceInfo, { isTablet } from "react-native-device-info";
import * as colorUtils from '../utils/colorUtils'
import { CommonFontStyles } from "../fonts";
import { Dimensions } from "react-native";
var swidth = Dimensions.get('screen').width;
const styles = EStyleSheet.create({
    mainContainer: {
        flex: 1,
        backgroundColor: '$white',
        marginTop: moderateScale(8)
    },
    mainUniversalContainer: {
        flex: 1,
        backgroundColor: '$white',
    },
    flex: {
        flex: 1
    },
    headerTitleView: {
        marginVertical: moderateScale(16)
    },
    paddingHorizontal: {
        paddingHorizontal: moderateScale(16)
    },
    subContainer: {
        flexDirection: 'row',
        alignItems: 'center'
    },
    headerContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between'
    },
    headerIcon: {
        color: '$primary',
        paddingRight: moderateScale(16),
    },
    headerTitle: {
        color: "$text4",
    },
    subHeaderTitle: {
        marginStart: moderateScale(4),
        color: "$text4",
    },
    headerBtn: {
        top: moderateScale(10),
        bottom: moderateScale(10),
        left: moderateScale(10),
        right: moderateScale(10),
    },
    headerView: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingStart: moderateScale(14),
        marginTop: DeviceInfo.hasDynamicIsland()
            ? moderateScale(40)
            : moderateScale(30),
    },
    linearGradientView: {
        height: DeviceInfo.hasDynamicIsland()
            ? moderateScale(100)
            : moderateScale(90),
    },
    separatorLine: {
        backgroundColor: '$bg02',
        height: moderateScale(1),
    },
    title: {
        color: '$text1',
        paddingTop: moderateScale(8),
        paddingBottom: moderateScale(12),
        width: '100%',
    },
    subTitle: {
        marginTop: moderateScale(2),
        color: '$text9'
    },
    infoIcon: {
        fontSize: moderateScale(16, .3),
        marginEnd: moderateScale(16),
        color: '$iconOther'
    },
    lockIcon: {
        fontSize: moderateScale(13, .3),
        color: '$iconOther',
        alignItems: 'center',
    },
    lockTitleIcon: {
        marginStart: moderateScale(16),
        fontSize: moderateScale(16, .3),
        color: '$iconOther'
    },
    instituteTitle: {
        width: '90%',
        color: '$text8'
    },
    paddingHorizontal: {
        paddingHorizontal: moderateScale(18),
    },
    loadingView: {
        flex: 1,
        alignItems: 'center',
        marginTop: moderateScale(16),
        justifyContent: 'center',
    },
    loaderIndicator: {
        paddingVertical: moderateScale(12),
        alignItems: 'center',
        marginBottom: moderateScale(20),
        marginHorizontal: moderateScale(16),
    },
    contentItem: {
        flexDirection: 'row',
        marginBottom: moderateScale(12),
        marginHorizontal: moderateScale(16),
        paddingHorizontal: moderateScale(14),
        paddingVertical: moderateScale(14),
        backgroundColor: '$white',
        borderRadius: moderateScale(4),
        shadowColor: "$shadow1",
        shadowOffset: {
            width: 0,
            height: moderateScale(2),
        },
        shadowOpacity: 0.3,
        shadowRadius: 5,
        elevation: moderateScale(4),
    },
    contentImageOuterView: {
        borderRadius: moderateScale(4),
    },
    contentImageView: {
        borderRadius: moderateScale(4),
        width: moderateScale(64),
        height: moderateScale(82),
        justifyContent: 'center',
        alignItems: 'center',
    },
    contentRemoteImage: {
        width: moderateScale(64),
        height: moderateScale(82),
        borderRadius: moderateScale(4),
        borderWidth: 0.5,
        borderColor: '$stroke1'
    },
    contentRemoteUniversalImage: {
        width: moderateScale(40),
        height: moderateScale(52),
        borderRadius: moderateScale(4),
        borderWidth: 0.5,
        borderColor: '$stroke1'
    },
    contentRemoteFooterImage: {
        width: '100%',
        height: moderateScale(82),
        borderRadius: moderateScale(4),
        borderWidth: 0.5,
        borderColor: '$stroke1',
    },
    loaderFooterView: {
        padding: moderateScale(6),
        backgroundColor: "$white",
        borderRadius: moderateScale(4),
        height: moderateScale(130),
        alignItems: 'center',
        marginBottom: moderateScale(20),
        marginHorizontal: moderateScale(16),
        shadowColor: "$shadow1",
        shadowOffset: {
            width: 0,
            height: moderateScale(2),
        },
        shadowOpacity: 0.3,
        shadowRadius: 5,
        elevation: moderateScale(4),
    },
    contentTitle: {
        top: -4,
        width: "100%",
        color: "$text2",
        marginBottom: moderateScale(8)
    },
    contentAICurateTitle: {
        top: -4,
        width: "100%",
        color: "$text2",
        // marginBottom: moderateScale(2)
    },
    contentTitleWidth: {
        width: "90%",
    },
    titleDescView: {
        flex: 1,
        marginStart: moderateScale(10),
    },
    publisherTitle: {
        marginStart: moderateScale(6),
        fontSize: moderateScale(13, .3),
        color: '$text4',
        marginTop: moderateScale(8)
    },
    authorTitle: {
        width: '92%',
        fontSize: moderateScale(13, .3),
        color: '$text4',
    },
    authorAICurateTitle: {
        width: '92%',
        // marginVertical: moderateScale(1),
        // marginStart: moderateScale(6),
        fontSize: moderateScale(13, .3),
        color: '$text4',
    },
    sourceTitle: {
        marginStart: moderateScale(6),
        fontSize: moderateScale(13, .3),
        marginVertical: moderateScale(2),
        color: '$text4',
    },
    contentPublisher: {
        color: "$text5",
        marginTop: moderateScale(2)
    },
    icon: {
        color: '$iconOther',
    },
    infoStyle: {
        margin: moderateScale(10),
        paddingVertical: moderateScale(2),
        right: 0,
        position: 'absolute',
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '$white',
        height: isTablet() ? 34 : 24,
        width: isTablet() ? 34 : 24,
        borderRadius: isTablet() ? 17 : 12,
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
    insituteRecText: {
        paddingStart: moderateScale(6),
        textAlign: 'center',
        color: "$text2",
    },
    //modal
    popupMenu: {
        backgroundColor: "$white",
        flex: 0,
        borderTopLeftRadius: moderateScale(12),
        borderTopRightRadius: moderateScale(12),
        paddingHorizontal: moderateScale(16),
        paddingTop: moderateScale(16),
        paddingBottom: moderateScale(8)
    },
    popupMenuContainer: {
        margin: 0,
        flex: 1,
        justifyContent: "flex-end",
    },
    rowCenter: {
        flexDirection: 'row',
        alignItems: 'center'
    },
    headerTitle: {
        color: "$text4",
        marginLeft: moderateScale(12),
    },
    subTitle: {
        marginBottom: moderateScale(24),
        color: "$text4",
        marginTop: moderateScale(8),
    },
    arrowSizeStyle: {
        width: moderateScale(28),
        height: moderateScale(12)
    },
    arrowStyle: {
        marginStart: moderateScale(4)
    },
    footerRadius: {
        borderRadius: moderateScale(2)
    },
    mainCardFooterContainer: {
        padding: moderateScale(6),
        backgroundColor: "$white",
        borderRadius: moderateScale(4),
        justifyContent: 'center',
        alignItems: 'center',
        height: isTablet() ? moderateScale(130, .4) : moderateScale(130),
        marginHorizontal: moderateScale(16),
        marginBottom: moderateScale(16),
        shadowColor: "$shadow1",
        shadowOffset: {
            width: 0,
            height: moderateScale(2),
        },
        shadowOpacity: 0.3,
        shadowRadius: 5,
        elevation: moderateScale(4),
    },
    mainCardFooterSubContainer: {
        flex: 1,
        width: '100%',
        borderRadius: moderateScale(2),
    },
    footerInstituteMainIconView: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center'
    },
    footerInstituteIconView: {
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: moderateScale(18),
        height: moderateScale(36),
        width: moderateScale(36),
        marginBottom: moderateScale(8),
        backgroundColor: colorUtils.hexToRgbA(EStyleSheet.value("$openAccessGradient1"), .1),
    },
    footerInstituteIcon: {
        color: "$openAccessGradient1",
        justifyContent: 'center',
        alignItems: 'center',
        fontSize: moderateScale(16)
    },
    foolterTitle: {
        color: '$text2',
        textAlign: 'center'
    },
    foolterSubTitle: {
        marginHorizontal: moderateScale(50),
        color: '$text4',
        textAlign: 'center',
        marginTop: moderateScale(2),
        fontSize: moderateScale(12, .3),
    },
    p: {
        ...CommonFontStyles.subTitle2_medium,
        color: '$text4',
        textAlign: 'center',
        marginTop: moderateScale(2),
    },
    a: {
        ...CommonFontStyles.header1_bold,
        color: "$openAccessLink",
        fontSize: moderateScale(12, .3)
    },
    lockView: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        height: moderateScale(20),
        width: moderateScale(64),
        marginStart: moderateScale(4),
        backgroundColor: '$white',
        borderRadius: moderateScale(10),
        borderWidth: 1,
        borderColor: "$stroke2",
    },
    tagView: {
        marginStart: moderateScale(16),
        marginEnd: moderateScale(8),
        alignItems: 'center',
        backgroundColor: "$scarlet",
        justifyContent: "center",
        borderRadius: moderateScale(22),
        paddingHorizontal: moderateScale(5),
        paddingVertical: moderateScale(3),
        marginEnd: moderateScale(4)
    },
    betaTxt: {
        fontSize: moderateScale(9, .3),
        color: "$scarlet"
    },
    pipview: {
        marginHorizontal: moderateScale(4),
        width: 1,
        height: '100%',
        backgroundColor: '$stroke2'
    },
    filterView: {
        justifyContent: 'center',
        alignItems: 'center',
        position: 'absolute',
        right: swidth / 3,
        bottom: moderateScale(40),
        left: swidth / 3,
    },
    filterShadow: {
        backgroundColor: '$secondary',
        shadowOffset: {
            width: 0,
            height: 3,
        },
        shadowOpacity: 0.29,
        shadowRadius: 4.65,
        elevation: 7,
    },
    filterIcon: {
        fontSize: moderateScale(16, .3),
        color: '$white'
    },
    filterSubView: {
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: moderateScale(16),
        height: moderateScale(40),
        borderRadius: moderateScale(40),
        backgroundColor: '$secondary',
        flexDirection: 'row',
    },
    filterText: {
        marginStart: moderateScale(8),
        color: "$white"
    },
    aichatBotbottom: {
        bottom: moderateScale(20)
    },

    chipWrapper: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: "$bg04",
        borderColor: '$primary',
        borderWidth: moderateScale(1),
        borderRadius: moderateScale(4),
        paddingVertical: moderateScale(6),
        paddingHorizontal: moderateScale(6),
        marginEnd: moderateScale(10),
    },
    chipsContainer: {
        zIndex: 1,
        marginBottom: moderateScale(6),
        paddingStart: moderateScale(16),
        flexGrow: 1,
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
        fontSize: moderateScale(14)
    },
    chipsSubContainer: {
        paddingEnd: moderateScale(20)
    },
    chipText: {
        fontSize: moderateScale(11, 0.3),
        color: "$text3",
    },
    appliedFilterText: {
        fontSize: moderateScale(12, 0.3),
        color: "$text3",
    },
    clearAllText: {
        fontSize: moderateScale(12, 0.3),
        color: "$scarlet",
    },
    listNonEmpty: {
        marginTop: moderateScale(10)
    },
})

export default styles;