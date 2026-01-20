import React, { } from 'react';
import { Pressable } from 'react-native';
import EStyleSheet from 'react-native-extended-stylesheet';

import Animated, {
    withDelay,
    useAnimatedStyle,
    withTiming,
    Easing,
} from 'react-native-reanimated';
import { moderateScale } from '../../utils/Scaling';
import { isTablet } from 'react-native-device-info';
import { CommonFontStyles } from '../../fonts';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);
const OFFSET = 70;

const FloatingActionButton = React.memo(({ isExpanded, index, buttonLetter, onPress }) => {
    const animatedStyles = useAnimatedStyle(() => {
        const moveValue = isExpanded.value ? OFFSET * index : 0;
        const delay = isExpanded.value ? index * 100 : 0;

        const slideX = isExpanded.value
            ? withDelay(
                delay,
                withTiming(0, {
                    duration: 300,
                    easing: Easing.bezier(0.25, 0.1, 0.25, 1)
                })
            )
            : withTiming(100, {
                duration: 300,
                easing: Easing.bezier(0.25, 0.1, 0.25, 1)
            });

        return {
            transform: [
                {
                    translateY: withTiming(-moveValue, {
                        duration: 300,
                        easing: Easing.bezier(0.25, 0.1, 0.25, 1)
                    })
                },
                {
                    translateX: slideX
                },
                {
                    scale: withDelay(
                        delay,
                        withTiming(isExpanded.value ? 1 : 0.3, {
                            duration: 300,
                            easing: Easing.bezier(0.25, 0.1, 0.25, 1)
                        })
                    )
                }
            ],
            opacity: withDelay(
                delay,
                withTiming(isExpanded.value ? 1 : 0, {
                    duration: 300,
                    easing: Easing.bezier(0.25, 0.1, 0.25, 1)
                })
            )
        };
    });

    return (
        <AnimatedPressable onPress={onPress} style={[animatedStyles, styles.shadow, styles.chatView]}>
            <Animated.Text style={styles.titleTooltip}>{buttonLetter}</Animated.Text>
        </AnimatedPressable>
    );
});


const styles = EStyleSheet.create({
    gradientCenterView: {
        zIndex: 1,
        position: 'absolute',
        justifyContent: 'center',
        backgroundColor: 'black',
        alignItems: 'center',
        alignSelf: 'center',
        borderRadius: moderateScale(52 / 2),
        width: moderateScale(52),
        height: moderateScale(52),
    },
    chatbotIcon: {
        color: '$white',
        fontSize: moderateScale(32),
    },
    chatView: {
        bottom: isTablet() ? moderateScale(30) : 0,
        right: 0,
        position: 'absolute',
        justifyContent: 'center',
        marginEnd: moderateScale(16),
        paddingHorizontal: moderateScale(16),
        paddingVertical: moderateScale(10),
        backgroundColor: 'black',
        borderTopLeftRadius: moderateScale(30),
        borderTopRightRadius: moderateScale(30),
        borderBottomLeftRadius: moderateScale(30),
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 1,
        elevation: 5,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 4,
    },
    titleTooltip: {
        ...CommonFontStyles.subTitle1_bold,
        color: '$white',
    },
    acceesbuddyMsg: {
        paddingHorizontal: moderateScale(16),
        ...CommonFontStyles.subTitle1_bold,
        color: '$text1',
    },
    mainContainer: {
        bottom: 0,
        right: 0,
        position: 'absolute',
        width: '100%',
        display: 'flex',
        justifyContent: 'flex-end',
        alignItems: 'center',
        marginBottom: moderateScale(16),
        shadowColor: '$shadow2',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 4.65,
        elevation: 10,
        backgroundColor: '$white',
    },
    buttonContainer: {
        justifyContent: 'center',
        alignSelf: 'center',
        right: 0,
        position: 'absolute',
        alignItems: 'center',
        marginEnd: moderateScale(16),
    },
    shadow: {
        backgroundColor: '$white',
        shadowColor: '#171717',
        shadowOffset: { width: -0.5, height: 3.5 },
        shadowOpacity: 0.2,
        shadowRadius: 3,
        elevation: 8,
    },
    borderContainer: {
        position: 'absolute',
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: -1,
        // width: moderateScale(260),
        // marginEnd:moderateScale(18),
        right: moderateScale(18),
        height: moderateScale(56),
        borderWidth: moderateScale(2),
        borderRadius: moderateScale(56 / 2),
        backgroundColor: '$white',
        borderColor: '$primary',
    },
    arrowIcon: {
        color: 'black',
        fontSize: moderateScale(10),
        marginHorizontal: moderateScale(8)
    },
    crossIcon: {
        color: '$white',
        fontSize: moderateScale(16),
    },
    reddotView: {
        position: 'absolute',
        top: 0,
        right: 0,
        zIndex: 999,
        alignItems: 'center',
        justifyContent: 'center'
    },
    reddotSubView: {
        height: moderateScale(16),
        width: moderateScale(16),
        borderRadius: moderateScale(16 / 2),
        backgroundColor: 'white',
        alignItems: 'center',
        justifyContent: 'center'
    },
    reddotchildView: {
        height: moderateScale(10),
        width: moderateScale(10),
        borderRadius: moderateScale(10 / 2),
        backgroundColor: 'red'
    }
});

export default FloatingActionButton;