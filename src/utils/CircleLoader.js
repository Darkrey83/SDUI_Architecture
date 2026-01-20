import React, { useEffect } from 'react';
import { View } from 'react-native';
import EStyleSheet from 'react-native-extended-stylesheet';
import Animated, {
    useAnimatedStyle,
    useSharedValue,
    withRepeat,
    withTiming,
    cancelAnimation,
    Easing,
} from 'react-native-reanimated';
import { moderateScale } from './Scaling';
import PropTypes from 'prop-types';

const CircleLoader = ({ width, height, borderRadius }) => {
    const rotation = useSharedValue(0);
    const animatedStyles = useAnimatedStyle(() => {
        return {
            transform: [
                {
                    rotateZ: `${rotation.value}deg`,
                },
            ],
        };
    }, [rotation.value]);

    useEffect(() => {
        rotation.value = withRepeat(
            withTiming(360, {
                duration: 1000,
                easing: Easing.linear,
            }),
            200
        );
        return () => cancelAnimation(rotation);
    }, []);

    return (
        <View style={styles.container}>
            <Animated.View style={[styles.spinner, { width, height, borderRadius }, animatedStyles]} />
        </View>
    );
};
const styles = EStyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        height: '100%',
    },
    spinner: {
        borderWidth: moderateScale(4),
        borderTopColor: '$stroke1',
        borderRightColor: '$stroke1',
        borderBottomColor: '$stroke1',
        borderLeftColor: '$primary',
    },
});

CircleLoader.propTypes = {
    height: PropTypes.number,
    width: PropTypes.number,
};
export default CircleLoader;