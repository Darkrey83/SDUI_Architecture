import React, { useEffect } from 'react';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  interpolate,
  withTiming,
  Extrapolation,
  withRepeat,
  withDelay,
  Easing,
} from 'react-native-reanimated';
import EStyleSheet from 'react-native-extended-stylesheet';
import { moderateScale } from '../utils/Scaling';

export const Pulse = ({ delay = 0, repeat }) => {
  const animation = useSharedValue(0);
  useEffect(() => {
    animation.value = withDelay(
      delay,
      withRepeat(
        withTiming(1, {
          duration: 2000,
          easing: Easing.linear,
        }),
        repeat ? -1 : 1,
        false
      )
    );
  }, []);
  const animatedStyles = useAnimatedStyle(() => {
    const opacity = interpolate(
      animation.value,
      [0, 1],
      [0.6, 0],
      Extrapolation.CLAMP
    );
    return {
      opacity: opacity,
      transform: [{ scale: animation.value }],
    };
  });
  return <Animated.View style={[styles.circle, animatedStyles]} />;
};

const styles = EStyleSheet.create({
  circle: {
    width: moderateScale(40),
    borderRadius: moderateScale(40)/2,
    height: moderateScale(40),
    position: 'absolute',
    borderColor: '$scarlet',
    borderWidth: 4,
    backgroundColor: '$scarlet',
  },
});