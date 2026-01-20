import * as React from 'react';
import Animated, { useSharedValue, useAnimatedGestureHandler, useAnimatedStyle, withSpring, withTiming, runOnJS, } from 'react-native-reanimated';
import { PanGestureHandler } from 'react-native-gesture-handler';
import { moderateScale } from '../utils/Scaling';
import EStyleSheet from 'react-native-extended-stylesheet';
const VerticalSlider = ({ min = 0, max = 100, step = 1, width = moderateScale(48), height = moderateScale(350), borderRadius = 5, maximumTrackTintColor = 'white', minimumTrackTintColor = EStyleSheet.value('$primary'), disabled = false, onChange = () => { }, onComplete = () => { }, value: currentValue = 0, showIndicator = false, renderIndicatorHeight = 40, renderIndicator = () => null, containerStyle = {}, sliderStyle = {}, }) => {
  // Calculate the value of the slider
  const calculateValue = (position) => {
    'worklet';
    // Opposite of the current position
    let sliderPosition = height - position;
    // clamp the value between 0 and height
    sliderPosition = Math.min(Math.max(sliderPosition, 0), height);
    // Calculate the value of the slider
    let value = (sliderPosition / height) * (max - min) + min;
    // Round the value based on the step value and min and max
    value = Math.round(value / step) * step;
    // Clamp the value between min and max
    value = Math.min(Math.max(value, min), max);
    return value;
  };
  let point = useSharedValue(currentValue);
  // Gesture event handler
  const gestureEvent = useAnimatedGestureHandler({
    onStart: (evt, _ctx) => {
      if (disabled)
        return;
      let value = calculateValue(evt.y);
      point.value = withSpring(value, {
        damping: 13,
      });
    },
    onActive: (evt, _ctx) => {
      if (disabled)
        return;
      let value = calculateValue(evt.y);
      point.value = withTiming(value, { duration: 50 });
      runOnJS(onChange)(value);
    },
    onEnd: (evt, _ctx) => {
      if (disabled)
        return;
      runOnJS(onComplete)(calculateValue(evt.y));
    },
    onFinish: (evt, _ctx) => {
      if (disabled)
        return;
      runOnJS(onComplete)(calculateValue(evt.y));
    },
  });
  // All the dynamic style calculations
  const baseViewStyle = useAnimatedStyle(() => ({
    width,
    height,
    borderRadius,
    backgroundColor: maximumTrackTintColor,
  }), [point.value, maximumTrackTintColor, width, height, borderRadius]);
  // slider style
  const sliderBaseStyle = useAnimatedStyle(() => (Object.assign({
    // Convert the value to height in number
    height: `${(point.value / max) * 100}%`, backgroundColor: minimumTrackTintColor, borderBottomLeftRadius: borderRadius, borderBottomRightRadius: borderRadius,
  }, ((point.value / max) * 100 > 97
    ? {
      borderTopLeftRadius: borderRadius,
      borderTopRightRadius: borderRadius,
    }
    : {
      borderTopLeftRadius: 0,
      borderTopRightRadius: 0,
    }))), [point.value, minimumTrackTintColor, borderRadius, height, max]);
  // indicator style
  const indicatorStyle = useAnimatedStyle(() => {
    if (!showIndicator)
      return {};
    let bottom = (point.value / max) * height;
    // Adjust the bottom value not to go beyond the height or less than 0
    bottom = Math.min(Math.max(bottom, 0), height - renderIndicatorHeight);
    return {
      bottom,
    };
  }, [showIndicator, point.value, sliderBaseStyle]);
  return (
    <PanGestureHandler onGestureEvent={gestureEvent}>
      <Animated.View style={[baseViewStyle, containerStyle]}>

        <Animated.View style={[styles.slider, sliderBaseStyle, sliderStyle]} />
        <Animated.View style={[styles.slider, indicatorStyle]}>
          {renderIndicator(point.value)}
        </Animated.View>
      </Animated.View>
    </PanGestureHandler>
  )
  // React.createElement(PanGestureHandler, { onGestureEvent: gestureEvent },
  // React.createElement(Animated.View, { style: [baseViewStyle, containerStyle] },
  //   React.createElement(Animated.View, { style: [styles.slider, sliderBaseStyle, sliderStyle] }),
  //   React.createElement(Animated.View, { style: [styles.slider, indicatorStyle] }, renderIndicator(point.value)))));
};
const styles = EStyleSheet.create({
  slider: {
    position: 'absolute',
    bottom: 0,
    borderRadius: 4,
    width: '100%',
  },

});
export default VerticalSlider;
