import React, { useEffect } from 'react';
import { View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import Animated, { useSharedValue, useAnimatedStyle, withRepeat, withTiming, Easing } from 'react-native-reanimated';
import EStyleSheet from 'react-native-extended-stylesheet';
import { moderateScale } from '../utils/Scaling';

const CircularLoader = ({ size = moderateScale(40), strokeWidth = moderateScale(5) }) => {
    const rotation = useSharedValue(0);

    useEffect(() => {
        rotation.value = withRepeat(
            withTiming(360, { duration: 1000, easing: Easing.linear }),
            -1 // Infinite loop
        );
    }, []);

    const animatedStyle = useAnimatedStyle(() => ({
        transform: [{ rotate: `${rotation.value}deg` }],
    }));

    return (
        <View style={[styles.container, { width: size, height: size }]}>
            <Animated.View style={[animatedStyle]}>
                <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
                    {/* Background Circle */}
                    <Circle
                        cx={size / 2}
                        cy={size / 2}
                        r={(size - strokeWidth) / 2}
                        stroke={EStyleSheet.value('$bg06')}
                        strokeWidth={strokeWidth}
                        fill="none"
                    />
                    {/* Spinning Arc */}
                    <Circle
                        cx={size / 2}
                        cy={size / 2}
                        r={(size - strokeWidth) / 2}
                        stroke={EStyleSheet.value('$primary')}
                        strokeWidth={strokeWidth}
                        fill="none"
                        strokeDasharray="80,200"
                        strokeLinecap="round"
                    />
                </Svg>
            </Animated.View>
        </View>
    );
};

const styles = EStyleSheet.create({
    container: {
        justifyContent: 'center',
        alignItems: 'center',
    },
});

export default CircularLoader;