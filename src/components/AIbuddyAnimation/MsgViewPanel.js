import React, { } from 'react';
import EStyleSheet from 'react-native-extended-stylesheet';
import { moderateScale } from '../../utils/Scaling';
import { CommonFontStyles } from '../../fonts';
import { isTablet } from 'react-native-device-info';
import Animated, {
    withDelay,
    useAnimatedStyle,
    withTiming,
    withSpring,
} from 'react-native-reanimated';
import { Pressable } from 'react-native';
import CustomIcon from '../CustomIcon';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

const SPRING_CONFIG = {
    duration: 1000,
    overshootClamping: true,
    dampingRatio: 0.8,
};

const MsgViewPanel = ({ isExpanded, iconName, arrowIcon, index, buttonLetter, offset, onPress, delay, isGray }) => {
    const animatedStyles = useAnimatedStyle(() => {
        const moveValue = isExpanded.value ? offset * index : 0;
        const translateValue = withSpring(-moveValue, SPRING_CONFIG);

        const scaleValue = isExpanded.value ? 1 : 0;

        return {
            transform: [
                { translateY: translateValue },
                {
                    scale: withDelay(isExpanded.value ? delay : 0, withTiming(scaleValue)),
                },
            ],
        };
    });

    return (
        <AnimatedPressable style={[animatedStyles, styles.shadow, !isGray ? styles.msgViewchatPanel : styles.msgViewchatPanelGray, { backgroundColor: isGray ? EStyleSheet.value("$stroke2") : EStyleSheet.value("$white") }]} onPress={onPress}>
            <CustomIcon name={iconName} style={iconName == 'icon-chatbot-fill' ? styles.chatBotIcon : styles.modalIcon} />
            <Animated.Text style={styles.MsgViewPanelText}>{buttonLetter}</Animated.Text>
            <CustomIcon name={arrowIcon} style={styles.arrowIcon} />
        </AnimatedPressable>
    );
};


const styles = EStyleSheet.create({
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
        // zIndex: 1,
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
    fullScreenContainer: {
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        backgroundColor: 'skyblue',
        justifyContent: 'center',
        alignItems: 'center',
        // zIndex: 999,
    },
    fullViewButton: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    chatView2: {
        bottom: 20,
        right: 20,
        backgroundColor: 'white',
        padding: 10,
        borderRadius: 10,
        position: 'absolute',
    },
    msgViewchatPanel: {
        bottom: isTablet() ? moderateScale(30) : 0,
        right: 0,
        flexDirection: 'row',
        position: 'absolute',
        justifyContent: 'center',
        marginEnd: moderateScale(16),
        paddingHorizontal: moderateScale(16),
        paddingVertical: moderateScale(10),
        backgroundColor: '$white',
        borderTopLeftRadius: moderateScale(14),
        borderBottomRightRadius: moderateScale(14),
        borderBottomLeftRadius: moderateScale(14),
        justifyContent: 'center',
        alignItems: 'center',
        // zIndex: 999,
        elevation: 5,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 4
    },
    msgViewchatPanelGray: {
        bottom: isTablet() ? moderateScale(30) : 0,
        right: 0,
        flexDirection: 'row',
        position: 'absolute',
        justifyContent: 'center',
        marginEnd: moderateScale(16),
        paddingHorizontal: moderateScale(16),
        paddingVertical: moderateScale(10),
        backgroundColor: '$white',
        borderRadius: moderateScale(14),
        justifyContent: 'center',
        alignItems: 'center',
        elevation: 5,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 4
    },
    modalIcon: {
        color: 'black',
        fontSize: moderateScale(16),
        marginEnd: moderateScale(8)
    },
    chatBotIcon: {
        color: 'black',
        fontSize: moderateScale(18),
        marginEnd: moderateScale(8)
    },
    MsgViewPanelText: {
        ...CommonFontStyles.subTitle1_bold,
        color: '$text1',
    },
    arrowIcon: {
        color: 'black',
        fontSize: moderateScale(10),
        marginHorizontal: moderateScale(8)
    },
});
export default MsgViewPanel;