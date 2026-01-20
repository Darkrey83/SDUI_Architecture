import EStyleSheet from "react-native-extended-stylesheet";
import { moderateScale } from "../utils/Scaling";
import DeviceInfo from "react-native-device-info";

const styles = EStyleSheet.create({
    mainContainer: {
        flex: 1,
        backgroundColor: '$white',
    },
    flex: {
        flex: 1
    },
    subContainer: {
        flexDirection: 'row',
        alignItems: 'center'
    },
    headerIcon: {
        color: '$primary',
        paddingRight: moderateScale(16),
    },
    headerTitle: {
        color: "$text4",
    },
    iconColor: {
        color: "$iconOther",
        paddingRight: moderateScale(16),
    },
    disableIconColor: {
        color: "$stroke2",
        paddingRight: moderateScale(16),
    },
    headerBtn: {
        top: moderateScale(10),
        bottom: moderateScale(10),
        left: moderateScale(10),
        right: moderateScale(10),
    },
    headerView: {
        flex: 1,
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
    orderView: {
        backgroundColor: '$primary',
        height: moderateScale(36),
        width: moderateScale(36),
        borderRadius: moderateScale(36) / 2,
        alignItems: 'center',
        justifyContent: 'center'
    },
    filterBtn: {
        paddingStart: moderateScale(12),
    },
    searchBtn: {
    },
    cartIcon: {
        color: '$white'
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
    iconRight: {
        color: '$iconOther'
    },
    instituteTitle: {
        width: '90%',
        color: '$text8'
    },
    paddingHorizontal: {
        paddingHorizontal: moderateScale(18),
    },
    separator: {
        height: moderateScale(1),
        backgroundColor: '$stroke1',
        marginTop: moderateScale(10),
        marginBottom: moderateScale(14),
    },
    mainNotifierCardContainer: {
        backgroundColor: '$white',
        flexDirection: 'row',
    },
    flex: {
        flex: 1,
    },
    rowCenter: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    senderIconView: {
        borderRadius: 4,
        marginRight: moderateScale(10),
    },
    domainTxt: {
        width: '50%',
        fontSize: moderateScale(12, .3),
        color: '$text9',
    },
    statusTxt: {
        fontSize: moderateScale(12, .3),
        color: '$text9',
    },
    orderDateTxt: {
        fontSize: moderateScale(12, .3),
        color: '$text1',
    },
    rowCenterSpace: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    loadingView: {
        flex: 1,
        alignItems: 'center',
        marginTop: moderateScale(16),
        justifyContent: 'center',
    },
    orderDetailTxtMargin: {
        marginTop: moderateScale(8)
    },
    checkStatusContainer: {
        zIndex: 999,
        right: 0,
        bottom: 0,
        position: 'absolute',
        backgroundColor: '$primary',
        borderRadius: 4,
        width: moderateScale(100),
        height: moderateScale(30),
        alignItems: 'center',
        justifyContent: 'center'
    },
    continueButtonText: {
        fontSize: moderateScale(12, .3),
        color: '$white',
        textAlign: 'center',
    },
    textContainer: {
        marginTop: moderateScale(12),
        marginBottom: moderateScale(20),
        paddingHorizontal: moderateScale(16),
    },
    loaderIndicator: {
        paddingVertical: moderateScale(12),
        alignItems: 'center',
        marginBottom: moderateScale(20),
    },
    startEndDateContainer: {
        marginTop: moderateScale(10),
        flexDirection: 'row',
        alignItems: 'center'
    },
    dateAppliedTxt: {
        color: "$text4"
    },
    filterTxtContainer: {
        marginStart: moderateScale(4),
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        margin: moderateScale(4),
        backgroundColor: '$bg04',
        borderColor: '$primary',
        borderWidth: moderateScale(1),
        borderRadius: moderateScale(4),
        paddingVertical: moderateScale(6),
        paddingHorizontal: moderateScale(12),
    },
    filterTxt: {
        color: '$text3',
    },
    chipIconWrapper: {
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'column',
        marginLeft: moderateScale(10),
    },
    iconOutlined: {
        color: "$primary",
        fontSize: moderateScale(16, .3)
    },
    infoStyle: {
        marginStart: moderateScale(8),
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '$white',
        height: moderateScale(20),
        width: moderateScale(20),
        borderRadius: moderateScale(20) / 2,
        padding: moderateScale(4),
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
})

export default styles;