
import EStyleSheet from 'react-native-extended-stylesheet';
import { moderateScale } from '../../utils/Scaling';

const styles = EStyleSheet.create({
    popupMenu: {
        backgroundColor: "$white",
        borderTopLeftRadius: moderateScale(20),
        borderTopRightRadius: moderateScale(20),
        paddingBottom: moderateScale(12),
    },
    flex: {
        flex: 1,
    },
    webview: {
        backgroundColor: 'transparent'
    },
    instructionContainer: {
        marginHorizontal: moderateScale(16),
        marginTop: moderateScale(12)
    },
    subContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginHorizontal: moderateScale(16),
    },
    contentImageBG: {
        backgroundColor: '$white',
        borderRadius: moderateScale(4),
        shadowOffset: {
            width: 0,
            height: 1,
        },
        shadowOpacity: 0.20,
        shadowRadius: 1.41,

        elevation: 2,
    },
    contentRemoteImage: {
        width: moderateScale(44),
        height: moderateScale(44),
        borderRadius: moderateScale(4),
        borderWidth: 0.5,
        borderColor: '$stroke1'
    },
    contentRemoteImageLottie: {
        width: moderateScale(42),
        height: moderateScale(42),
    },
    hintTitle: {
        paddingStart: moderateScale(16),
        fontSize: moderateScale(14, .3),
        width: '85%',
        color: "$text4",
    },
    backdropComponent: {
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%'
    },
    bottomIndicatorStyle: {
        marginVertical: moderateScale(2),
        width: moderateScale(64, 0.3),
        backgroundColor: '$stroke1',
        height: moderateScale(4, 0.3)
    },
})

export default styles;