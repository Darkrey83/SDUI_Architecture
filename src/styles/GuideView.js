import EStyleSheet from 'react-native-extended-stylesheet';
import { Platform, Dimensions } from 'react-native';
import { moderateScale } from '../utils/Scaling';
import DeviceInfo from 'react-native-device-info';
const { width, height } = Dimensions.get('window');
const isIphoneX = (
    Platform.OS === 'ios' &&
    !Platform.isPad &&
    !Platform.isTV &&
    (height === 812 || width === 812)
);

const styles = EStyleSheet.create({

    guideModalFlex: {
        flex: 1,
        backgroundColor: '$primary',
        justifyContent: 'center',
        borderRadius: 5,
        overflow: 'hidden',
    },
    guideModal: {
        backgroundColor: '$guideBgColor',
        borderRadius: 5,
        overflow: 'hidden',
    },
    guideImageView: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'flex-end'
    },
    guideImages: {
        resizeMode: DeviceInfo.isTablet() ? undefined : 'contain',
        flex: 1,
    },
    guideImagesFlex: {
        resizeMode: 'contain',
        flex: isIphoneX ? 0.7 : 0.9,
        aspectRatio: 1
    },
    guideTextView: {
        height: moderateScale(210, 0.3),
        backgroundColor: "$white"
    },
    guideTextTitle: {
        color: "$text8",
        fontWeight: 'bold',
        fontSize: moderateScale(18, 0.3),
        paddingTop: moderateScale(16, 0.3),
        paddingBottom: moderateScale(10, 0.3),
        textAlign: 'center'
    },
    guideSubText: {
        color: "$text8",
        fontSize: moderateScale(16, 0.3),
        paddingHorizontal: moderateScale(18, 0.3),
        textAlign: 'center',
        fontStyle: 'italic',
        fontWeight: 'normal'
    },
    clearIconContainerLeft: {
        padding: moderateScale(14, 0.3),
        paddingTop: isIphoneX ? moderateScale(34, 0.3) : moderateScale(18, 0.3),
        position: 'absolute',
        left: 0,
        top: 0,
        zIndex: 111
    },
    tutorialSkipText:{
        padding: moderateScale(20), 
        color: "$secondary"
    }
})

export default styles;