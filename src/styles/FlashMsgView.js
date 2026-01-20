import EStyleSheet from 'react-native-extended-stylesheet';
import { moderateScale } from '../utils/Scaling';

const styles = EStyleSheet.create({
    guideImageView: {
        backgroundColor: 'white',
        borderRadius: 5,
        // marginHorizontal: 10
        // marginLeft: 10,
        // marginRight: 10,
    },
    txtViewDetail: {
        fontSize: moderateScale(18, 0.3),
        textAlign: 'center',
        color: '#54b8d1',
        fontWeight: 'bold',
        marginLeft: 14,
    },
    txtMarkRead: {
        fontSize: moderateScale(18, 0.3),
        color: "$text6",
        fontWeight: 'bold',
        marginRight: 10,
    },
    guideTextTitle: {
        fontSize: moderateScale(20, 0.3),
        color: "#121212",
        fontWeight: "bold",
        // lineHeight: moderateScale(24, 0.3),
    },
    guideSubText: {
        fontWeight: 'bold',
        color: "#696969",
        marginTop: 6,
        lineHeight: moderateScale(22, 0.3),
        fontSize: moderateScale(16, 0.3),
    },
    container: {
        borderTopLeftRadius: 5,
        borderTopRightRadius: 5,
        overflow: 'hidden'
    },
    bellContainer: {
        borderTopLeftRadius: 5,
        borderTopRightRadius: 5,
        height: moderateScale(160),
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: EStyleSheet.value('$bg03')
    },
    image: {
        height: moderateScale(160),
    },
    tipPinIconWithImg: {
        fontSize: moderateScale(24, 0.3),
        // paddingVertical: moderateScale(6, 0.3),
    },
    tipPinIconWithoutImg: {
        fontSize: moderateScale(24, 0.3),
        // paddingVertical: moderateScale(6, 0.3),
    },
    bellIcon: {
        fontSize: moderateScale(60, 0.3),
        paddingVertical: moderateScale(6, 0.3),
        color: "black",
    },
    readTitleView: {
        margin: 15,
        alignItems: 'center',
        justifyContent: 'center'
    },

    viewBtns: {
        flexDirection: 'row',
        justifyContent: 'flex-end',
        alignItems: 'center',
        marginVertical: moderateScale(16),
        marginHorizontal: moderateScale(5),
        paddingHorizontal: moderateScale(15),
    },
    markReadView: {
        margin: 5,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'white',
        borderRadius: 5,
        height: moderateScale(360),
    },
    markReadTextTitle: {
        color: '#0f0f0f',
        fontWeight: '600',
        fontSize: moderateScale(19, 0.3),
        // letterSpacing: 0.5,
        textAlign: 'center'
    },
    markReadBtnView: {
        borderRadius: 5,
        backgroundColor: '$primary',
        paddingVertical: 12,
        paddingHorizontal: 10,
        marginStart: 5,
        marginTop: moderateScale(35),
    },
    markReadBtn: {
        color: 'white',
        fontWeight: '700',
        textAlign: 'center',
        fontSize: moderateScale(16, 0.3),
    },
    cancelText: {
        color: '#8f8f8f',
        fontWeight: '600',
        marginTop: moderateScale(10),
        fontSize: moderateScale(16, 0.3),
    },
    checkMarkView: {
        borderRadius: 16,
        backgroundColor: '#fff',
        // paddingVertical: moderateScale(6, 0.3),
    },
    checkMarkBgView: {
        margin: 5,
        backgroundColor: '#00000000',
        borderRadius: 12,
        paddingVertical: moderateScale(5, 0.3),
        elevation: 8,
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.4
    },
    mainView: {
        // width: '100%',
        alignItems: 'center',
        justifyContent: 'center',
    },
    carouselView: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: "black",
        shadowOffset: {
            width: 0,
            height: 9,
        },
        shadowOpacity: 0.48,
        shadowRadius: 11.95,
        elevation: 18,
    },
    markReadProceedView: {
        position: 'absolute',
        justifyContent: 'space-between',
        flexDirection: 'row',
        right: 5
    },
    textGuideView: {
        flex: 1,
        marginHorizontal: 20,
        marginVertical: 15,
    }
})

export default styles;