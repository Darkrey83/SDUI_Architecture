import { View, Text, SafeAreaView, StyleSheet, Dimensions } from 'react-native';
import { useEffect } from 'react';
import Animated, { useSharedValue, useAnimatedStyle, withTiming, Easing } from 'react-native-reanimated';
import { moderateScale } from '../utils/Scaling';


const LinearLoader = ({ duration = 3500, height = moderateScale(4), color = color ? color : "blue" }) => {
    // This value will change and cause the bar to animate
    const progress = useSharedValue(0);

    // Define the animated styles based on the progress
    const progressStyle = useAnimatedStyle(() => {
        return {
            width: `${progress.value}%`, // Width as a percentage
            height: height,
            backgroundColor: color,
        };
    });

    // Start the animation when the component mounts
    useEffect(() => {
        progress.value = withTiming(100, {
            duration: duration,
            easing: Easing.linear,
        });
    }, []);

    return (
        <View style={styles.container}>
            <Animated.View style={progressStyle} />
        </View>
    );
};

export default LinearLoader


const styles = StyleSheet.create({
    container: {
        width: Dimensions.get('window').width - moderateScale(32),
        overflow: 'hidden',
        alignSelf: 'center'
    }
});