import React, { useState, useEffect } from 'react';
import { View, TouchableOpacity, StyleSheet, Platform, BackHandler } from 'react-native';
import CustomIcon from './CustomIcon';
import EStyleSheet from 'react-native-extended-stylesheet';
import { moderateScale } from '../utils/Scaling';
import * as varProvider from '../utils/VarProvider';

import PropTypes from 'prop-types';
import Animated, {
    useAnimatedStyle,
    useSharedValue,
    withTiming,
    withRepeat,
    Easing,
} from 'react-native-reanimated';
import { CommonFontStyles } from '../fonts';
import * as connection from '../utils/Connection';
import * as chatBotProvider from '../utils/ChatBotProvider';
import * as toastProvider from '../utils/ToastProvider';
import { translate } from '../locales/i18n';
import screenNames from '../config/screenNames';
import LinearGradient from 'react-native-linear-gradient';
import * as analyticsProvider from '../utils/AnalyticsProvider';
import staticConfig from '../config/staticConfig';
import MsgViewPanel from './AIbuddyAnimation/MsgViewPanel';
import FullModalView from './AIbuddyAnimation/FullModalView';
import FloatingActionButton from './AIbuddyAnimation/FloatingActionButton';

const AIChatBotComponent = ({ scroll, onPress, showAccessIcon, screen, revealBlur, fetchDomainApi, htmlToShow, onCloseCallBack, currentUrl }) => {
    const isExpanded = useSharedValue(false);
    const isExpandedTooltip = useSharedValue(false);
    const rotation = useSharedValue(0);
    const [errorData, seterrorData] = useState();
    const [buttonPressed, setbuttonPressed] = useState(false);
    const [slideInVisible, setSlideInVisible] = useState(true);
    const opacity = useSharedValue(1);
    const opacityAccessBuddy = useSharedValue(1);
    const borderWidth = useSharedValue(0);
    const translateX = useSharedValue(280);
    const [hasSeenSlideIn, setHasSeenSlideIn] = useState(false);
    let timeout;

    const [panelProps, setPanelProps] = useState({
        firstPanel: {
            buttonLetter: translate("ACCESSBUDDY_INSTITUTE_MSG"),
            iconName: 'icon-access-buddy-fill',
            arrowIcon: 'icon-right-line'
        },
        secondPanel: {
            buttonLetter: translate("AI_BUDDY_TOOLTIP"),
            iconName: 'icon-chatbot-fill',
            arrowIcon: 'icon-up-line'

        },
    });

    const openSlidePanelView = () => {
        isExpandedTooltip.value = !isExpandedTooltip.value;
        isExpanded.value = false;
        seterrorData();
        revealBlur(buttonPressed)
        setbuttonPressed(!buttonPressed)
        slideOut();
        if (!errorData) {
            setPanelProps({
                firstPanel: {
                    buttonLetter: translate("ACCESSBUDDY_INSTITUTE_MSG"),
                    iconName: 'icon-access-buddy-fill',
                    arrowIcon: 'icon-right-line',
                },
                secondPanel: {
                    buttonLetter: translate("AI_BUDDY_TOOLTIP"),
                    iconName: 'icon-chatbot-fill',
                    arrowIcon: 'icon-up-line',
                },
            });
        }
    };

    const closeCallbackAichatBot = () => {
        isExpandedTooltip.value = false;
        isExpanded.value = false;
        seterrorData();
        revealBlur(true)
        setbuttonPressed(false)
        slideOut();
        setPanelProps({
            firstPanel: {
                buttonLetter: translate("ACCESSBUDDY_INSTITUTE_MSG"),
                iconName: 'icon-access-buddy-fill',
                arrowIcon: 'icon-right-line',
            },
            secondPanel: {
                buttonLetter: translate("AI_BUDDY_TOOLTIP"),
                iconName: 'icon-chatbot-fill',
                arrowIcon: 'icon-up-line',
            },
        });
    }

    const closeAccessBuddyCallback = (props, url) => {
        openSlidePanelView();
        if (showAccessIcon) {
            onCloseCallBack(props, url);
        }

    }

    const clearTimer = () => {
        setTimeout(() => {
            seterrorData()
            isExpanded.value = false;
        }, 15000);
    }

    const gotoChatBOTFun = () => {
        if (connection.isConnectedFun()) {
            if (showAccessIcon && !varProvider.isAiChatbotEnabled) {
                onPress()
            } else if (showAccessIcon && varProvider.isAiChatbotEnabled) {
                const tempJson = { screenNames: varProvider.activeScreen, fullScreenModal: true };
                if (errorData && errorData.errorCode) {
                    tempJson.errorCode = errorData.errorCode;
                }
                if (currentUrl) {
                    tempJson.currentUrl = currentUrl;
                }
                chatBotProvider.triggerAIChatBot(tempJson)
                openSlidePanelView()
                revealBlur();
            } else {
                const tempJson = { screenNames: varProvider.activeScreen, userClicked: true };
                if (errorData && errorData.errorCode) {
                    tempJson.errorCode = errorData.errorCode;
                }
                if (currentUrl) {
                    tempJson.currentUrl = currentUrl;
                }
                chatBotProvider.triggerAIChatBot(tempJson)
                seterrorData();
            }
        }
        isExpanded.value = false;
    };

    useEffect(() => {
        const chatBotTriggerObserver = varProvider.chatBotTriggerObserver?.subscribe((data) => {
            if (data.userPrompt && !data.userClicked && !data.reset && !data.fullScreenModal && data.errorCode) {
                setTimeout(() => {
                    seterrorData(data)
                    setPanelProps({
                        firstPanel: panelProps.secondPanel,
                        secondPanel: panelProps.firstPanel,
                    });
                    isExpanded.value = true;
                    clearTimer();
                    analyticsProvider.openAIChatBot(staticConfig.CHATBOT_TOOLTIP, true, data.errorCode);
                }, 400);
            } else if (isExpanded.value) {
                seterrorData()
                isExpanded.value = false;
            }
        });

        BackHandler.addEventListener('hardwareBackPress', handleBackPress);

        rotation.value = withRepeat(
            withTiming(360, {
                duration: 2000,
                easing: Easing.linear,
            }),
            -1, // Infinite loop
        );

        return (() => {
            chatBotTriggerObserver?.unsubscribe();
            BackHandler.removeEventListener('hardwareBackPress', handleBackPress);
        })
    }, [])

    const handleBackPress = () => {
        if (isExpandedTooltip.value) {
            closeCallbackAichatBot();
            return true;
        } else {
            return false;
        }
    }

    useEffect(() => {
        if (!hasSeenSlideIn && screen === screenNames.BrowserView && showAccessIcon) {
            slideIn(); // Trigger slide-in animation
            setHasSeenSlideIn(true); // Mark as seen after first animation
        }
        if (slideInVisible)
            timeout = setTimeout(() => {
                slideOut(); // Trigger slide-out animation after 2 seconds
            }, 2000);
        return () => {
            clearTimeout(timeout); // Clean up timeout
        };
    }, [screen, showAccessIcon, hasSeenSlideIn]);



    const borderAnimatedStyle = useAnimatedStyle(() => {
        return {
            width: borderWidth.value,
            transform: [{ translateX: translateX.value }],
            opacity: borderWidth.value === 0 ? 0 : 1,
        };
    });

    const slideIn = () => {
        setSlideInVisible(true);
        borderWidth.value = withTiming(280, { duration: 0 });
        translateX.value = withTiming(0, { duration: 800 });
        borderWidth.value = withTiming(280, { duration: 800 });
    };

    const slideOut = () => {
        translateX.value = withTiming(260, { duration: 400 });
        opacityAccessBuddy.value = withTiming(0, { duration: 400 });
        setTimeout(() => {
            setSlideInVisible(false);
        }, 400);
    };

    useEffect(() => {
        opacity.value = withTiming(scroll && !errorData ? 0.3 : 1, { duration: 500 });
    }, [scroll, errorData]);

    const rotateAnimatedStyle = useAnimatedStyle(() => {
        return { transform: [{ rotate: `${rotation.value}deg` }], };
    });

    const opacityAnimatedStyle = useAnimatedStyle(() => {
        return { opacity: opacity.value };
    });

    return (
        <Animated.View style={[styles.mainContainer, opacityAnimatedStyle]}>
            <TouchableOpacity
                onPress={gotoChatBOTFun}
                activeOpacity={0.8}
                style={[styles.buttonContainer]}>
                {
                    (screen === screenNames.BrowserView && showAccessIcon && !buttonPressed && !slideInVisible) &&
                    <View style={styles.reddotView} >
                        <View style={styles.reddotSubView} >
                            <View style={styles.reddotchildView} />
                        </View>
                    </View>
                }
                <Animated.View style={[rotateAnimatedStyle]}>
                    <LinearGradient
                        colors={
                            !buttonPressed ? !connection.isConnected ? [EStyleSheet.value("$stroke2"), EStyleSheet.value("$stroke2")] : [EStyleSheet.value("$primary"), EStyleSheet.value("$secondary")]
                                : [EStyleSheet.value("$white"), EStyleSheet.value("$white")]
                        }
                        start={{ x: 0, y: 4 }}
                        style={styles.floatingBg}
                        end={{ x: 1, y: 4 }}>
                    </LinearGradient>
                </Animated.View>
                <View style={[styles.gradientCenterView, !connection.isConnected && { backgroundColor: EStyleSheet.value("$stroke2") }]}>
                    <CustomIcon name={buttonPressed ? "icon-cross-line" : "icon-chatbot-fill"}
                        style={buttonPressed ? styles.crossIcon : styles.chatbotIcon} />
                </View>
            </TouchableOpacity>
            {screen === screenNames.BrowserView && slideInVisible && !buttonPressed && (
                <Animated.View style={[styles.borderContainer, borderAnimatedStyle]}>
                    <Animated.Text style={styles.acceesbuddyMsg}>{translate("ACCESSBUDDY_INSTITUTE_MSG")}</Animated.Text>
                </Animated.View>
            )}
            {screen === screenNames.BrowserView &&
                <View style={[styles.emptyContainer, buttonPressed && styles.blurOverlay]} />
            }

            <FloatingActionButton
                onPress={gotoChatBOTFun}
                isExpanded={isExpanded}
                index={1}
                buttonLetter={translate("AI_BUDDY_TOOLTIP")}
            />
            {
                screen === screenNames.BrowserView &&
                <>
                    <MsgViewPanel
                        isExpanded={isExpandedTooltip}
                        index={1.7}
                        offset={70}
                        delay={1}
                        isGray={false}
                        iconName={panelProps.firstPanel.iconName}
                        arrowIcon={'icon-up-line'}
                        buttonLetter={panelProps.firstPanel.buttonLetter}
                        onPress={() => {
                            setPanelProps({
                                firstPanel: panelProps.secondPanel,
                                secondPanel: panelProps.firstPanel,
                            });
                            if (errorData) {
                                seterrorData();
                            }
                            const tempJson = { screenNames: varProvider.activeScreen, fullScreenModal: true };
                            chatBotProvider.triggerAIChatBot(tempJson)
                            // console.log('First Panel Clicked');
                        }}
                    />
                    <MsgViewPanel
                        isExpanded={isExpandedTooltip}
                        index={.8}
                        offset={80}
                        delay={1}
                        isGray={true}
                        iconName={panelProps.secondPanel.iconName}
                        arrowIcon={'icon-right-line'}
                        buttonLetter={panelProps.secondPanel.buttonLetter}
                        onPress={() => {
                            setPanelProps({
                                firstPanel: panelProps.secondPanel,
                                secondPanel: panelProps.firstPanel,
                            });
                            if (errorData) {
                                seterrorData();
                            }
                            const tempJson = { screenNames: varProvider.activeScreen, fullScreenModal: true };
                            chatBotProvider.triggerAIChatBot(tempJson)
                            // console.log('Second Panel Clicked');
                        }}
                    />

                    {
                        buttonPressed &&
                        <FullModalView
                            htmlToShow={htmlToShow}
                            panelProps={panelProps}
                            errorData={errorData}
                            showAccessIcon={showAccessIcon}
                            isExpanded={isExpandedTooltip}
                            index={2.4}
                            offset={70}
                            delay={3}
                            onCloseCallBack={closeAccessBuddyCallback}
                            currentUrl={currentUrl}
                            fetchDomainApi={fetchDomainApi}
                        />
                    }
                </>
            }
        </Animated.View>
    );
};

AIChatBotComponent.propTypes = {
    onPress: PropTypes.func,
    scroll: PropTypes.any,
    showAccessIcon: PropTypes.bool
};

const styles = EStyleSheet.create({
    gradientCenterView: {
        zIndex: 1,
        position: 'absolute',
        justifyContent: 'center',
        backgroundColor: 'black',
        alignItems: 'center',
        alignSelf: 'center',
        borderRadius: moderateScale(48 / 2),
        width: moderateScale(48),
        height: moderateScale(48),
    },
    floatingBg: {
        borderRadius: moderateScale(52 / 2),
        width: moderateScale(52),
        height: moderateScale(52),
    },
    chatbotIcon: {
        color: '$white',
        fontSize: moderateScale(32),
    },
    titleTooltip: {
        ...CommonFontStyles.subTitle1_bold,
        color: '$white',
    },
    mainContainer: {
        bottom: Platform.OS === 'android' ? -6 : 0,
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
        zindex: 1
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
        height: moderateScale(51),
        borderWidth: moderateScale(2),
        borderRadius: moderateScale(52 / 2),
        backgroundColor: '$white',
        borderColor: '$primary',
    },
    acceesbuddyMsg: {
        paddingEnd: moderateScale(30),
        ...CommonFontStyles.subTitle1_bold,
        color: '$text1',
    },
    emptyContainer: {
        width: moderateScale(100),
        position: 'absolute',
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: -1,
        right: moderateScale(-50),
        height: moderateScale(56),
        backgroundColor: '$white',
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
    },
    blurOverlay: {
        width: 0,
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        zIndex: 100,
    },
});

export default React.memo(AIChatBotComponent);
