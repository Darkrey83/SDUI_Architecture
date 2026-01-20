import React from 'react';
import { View, StyleSheet, Image, Dimensions } from 'react-native';
import Animated, {
    useSharedValue,
    useAnimatedStyle,
    withTiming,
    withRepeat
} from 'react-native-reanimated';
import imageJson from '../config/imageJson';
import { moderateScale } from '../utils/Scaling';
import LinearGradient from 'react-native-linear-gradient';
import EStyleSheet from 'react-native-extended-stylesheet';
import ReactNativeModal from 'react-native-modal';

const ReloadSDUI = ({ isVisible }) => {
    const scale = useSharedValue(1);

    // Start the zoom animation
    React.useEffect(() => {
        scale.value = withRepeat(
            withTiming(1.5, { duration: 800 }), // Zoom in to 1.5 scale in 1 second
            -1, // Loop indefinitely
            true // Reverse the animation for zoom-out
        );
    }, [scale]);

    // Animated style for the zoom effect
    const animatedStyle = useAnimatedStyle(() => {
        return {
            transform: [{ scale: scale.value }],
        };
    });

    return (
        <ReactNativeModal
            statusBarTranslucent
            backdropOpacity={0.7}
            animationIn="zoomIn"
            deviceWidth={Dimensions.get('screen').width}
            animationOut="zoomOut"
            isVisible={isVisible}
            supportedOrientations={['portrait', 'landscape']}
            useNativeDriver={true}
            hideModalContentWhileAnimating={true}
            style={{ margin: 0 }}>
            <LinearGradient style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }} colors={[EStyleSheet.value("$headerBottom"), EStyleSheet.value("$headerTop")]} useAngle={true} angle={169}>
                <Animated.View style={animatedStyle}>
                    <Image style={{ width: moderateScale(100, 0.3), height: moderateScale(100, 0.3) }} resizeMode='contain' source={imageJson.img_logo} />
                </Animated.View>
            </LinearGradient>
        </ReactNativeModal>

    );
};

const styles = StyleSheet.create({
    container: {
        position: 'absolute',
        justifyContent: 'center',
        left: 0,
        right: 0,
        bottom: 0,
        top: 0,
    },
    box: {
        width: 150,
        height: 150,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#007bff',
        borderRadius: 10,
    },
    text: {
        color: '#fff',
        fontWeight: 'bold',
        fontSize: 18,
    },
});

export default ReloadSDUI;
