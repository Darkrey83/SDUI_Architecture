import EStyleSheet from 'react-native-extended-stylesheet';
import { moderateScale } from '../utils/Scaling';
import { CommonFontStyles } from '../fonts';

const styles = EStyleSheet.create({
    handleIndicatorStyle: {
        display: 'none'
    },
    backdropComponent: {
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%'
    },
    mainContainer: {
        backgroundColor: "$white",
        paddingBottom: moderateScale(16),
        borderTopLeftRadius: moderateScale(20),
        borderTopRightRadius: moderateScale(20)
    },
    rootView: {
        paddingHorizontal: moderateScale(16),
        paddingBottom: moderateScale(8)
    },
    topView: {
        flexDirection: 'row',
        alignItems: 'center',
        height: moderateScale(20)
    },
    progressView: {
        justifyContent: 'center',
        alignItems: 'center',
    },
    markIcon: {
        fontSize: moderateScale(18),
        color: "$primary"
    },
    markRedIcon: {
        fontSize: moderateScale(18),
        color: "$scarlet"
    },
    progressStatusText: {
        marginLeft: moderateScale(8),
        color: '$text4',
        ...CommonFontStyles.subTitle1_bold,
    },
    instructionContainer: {
        marginTop: moderateScale(12),
        width: "100%"
    },
    instructionTextView: {
        flexDirection: 'row'
    },
    instructionText: {
        color: '$text1',
        ...CommonFontStyles.subTitle2_medium
    },
    learnMoreButtonView: {
        flexDirection: 'row',
        alignItems: 'center'
    },
    learnMoreText: {
        marginLeft: moderateScale(4),
        color: "$primary",
        ...CommonFontStyles.subTitle2_medium
    },
    learnMoreIcon: {
        marginLeft: 4,
        fontSize: 16,
        color: "$secondary"
    },
    helpContainer: {
        marginTop: moderateScale(16),
        flex: 1
    },
    webviewContainer: {
        flex: 1
    },
    webview: {
        backgroundColor: 'transparent'
    },
    progressContainer: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center'
    },
    buttonContainer: {
        flexShrink: 1,
        flexDirection: 'row',
        justifyContent: 'flex-end',
        marginTop: moderateScale(24)
    },
    cancelButtonView: {
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'white',
        height: moderateScale(45, 0.2),
        paddingHorizontal: 32,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: "$primary",
        marginRight: 24
    },
    cancelButtonText: {
        fontSize: 16,
        fontWeight: 'bold',
        color: "$primary"
    },
    openButtonView: {
        alignItems: 'center',
        justifyContent: 'center',
        height: moderateScale(45, 0.2),
        paddingHorizontal: 32,
        borderRadius: 8
    },
    openButtonText: {
        fontSize: 16,
        fontWeight: 'bold',
        color: "white"
    }
});

export default styles;