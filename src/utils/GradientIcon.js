import React, { useEffect } from 'react';
import { Text, View } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import MaskedView from '@react-native-masked-view/masked-view';
import CustomIcon from '../components/CustomIcon';
import { moderateScale } from './Scaling';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  Easing,
} from 'react-native-reanimated';
import { CommonFontStyles } from '../fonts';
import EStyleSheet from 'react-native-extended-stylesheet';
import { translate } from '../locales/i18n';

const GradientIcon = ({ isToolTipVisible, angle, colors, children, style, ...rest }) => {
  const scale = useSharedValue(0);
  const opacity = useSharedValue(0);

  useEffect(() => {
    if (isToolTipVisible) {
      scale.value = withTiming(1, {
        duration: 250,
        easing: Easing.out(Easing.ease),
      });
      opacity.value = withTiming(1, { duration: 250 });
    } else {
      scale.value = withTiming(0, { duration: 150 });
      opacity.value = withTiming(0, { duration: 150 });
    }

  }, [isToolTipVisible]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));

  return (
    <>
      {isToolTipVisible && (
        <>
          <Animated.View style={[styles.tooltipView, animatedStyle]}>
            <Text style={[CommonFontStyles.subTitle1_bold, { color: 'white' }]}>{translate("AI_BUDDY_TOOLTIP")}</Text>
            <View style={[styles.triangle, styles.triangleDown]} />
          </Animated.View>
        </>
      )
      }

      <MaskedView
        maskElement={
          <Text style={style} {...rest}>
            {children}
          </Text>
        }>
        <LinearGradient
          useAngle={true}
          angle={angle}
          colors={colors}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}>
          <CustomIcon style={[style, { opacity: 0 }]} {...rest}>
            {children}
          </CustomIcon>
        </LinearGradient>
      </MaskedView>
    </>
  );
};
const styles = EStyleSheet.create({
  tooltipView: {
    borderRadius: moderateScale(8),
    paddingHorizontal: moderateScale(12),
    paddingVertical: moderateScale(8),
    backgroundColor: '#252627',
    position: 'absolute',
    zIndex: 99,
    bottom: moderateScale(30),
    left: moderateScale(-88),
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 6,
    },
    shadowOpacity: 0.39,
    shadowRadius: 8.30,
    elevation: 8,
  },
  triangle: {
    position: 'absolute',
    left: moderateScale(90),
    width: moderateScale(12),
    height: moderateScale(12),
    backgroundColor: '#252627',
    borderRadius: moderateScale(3),
    transform: [{ rotate: '45deg' }],
  },
  triangleDown: {
    bottom: moderateScale(-4),
  },

})

export default GradientIcon;