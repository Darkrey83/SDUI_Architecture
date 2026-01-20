import React, { useEffect, useMemo, useRef, useState } from 'react';
import { View, Platform, Pressable, Text, TouchableOpacity, useWindowDimensions, Keyboard, BackHandler, KeyboardAvoidingView } from 'react-native';
import EStyleSheet from 'react-native-extended-stylesheet';
import { moderateScale } from '../../utils/Scaling';

import Animated, {
    withDelay,
    useAnimatedStyle,
    useSharedValue,
    withTiming,
    withSpring,
} from 'react-native-reanimated';
import { CommonFontStyles } from '../../fonts';
import IOSWKWebView from '../../components/MLWKWebView.ios';
import WebView from 'react-native-webview';
import CustomIcon from '../CustomIcon';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as varProvider from '../../utils/VarProvider';
import config from '../../config/config';
import PropTypes from 'prop-types';
import { translate } from '../../locales/i18n';
import AccessDomainModal from '../AccesDomainModal';
import { Portal } from '@gorhom/portal';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

const SPRING_CONFIG = {
    duration: 1000,
    overshootClamping: true,
    dampingRatio: 0.8,
};

var fullView = false;
const FullModalView = ({ isExpanded, index, offset, delay, showAccessIcon, errorData, panelProps, htmlToShow, onCloseCallBack, fetchDomainApi, currentUrl }) => {

    //zoom in zoom out script
    const injectedScript = `
     var meta = document.createElement('meta');
     meta.setAttribute('name', 'viewport');
     meta.setAttribute('content', 'width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no');
     document.getElementsByTagName('head')[0].appendChild(meta);
     `;

    const [_errorData, seterrorData] = useState(errorData);
    const platform = "Mobile";
    const deviceId = encodeURIComponent(_errorData?.deviceId);
    const OS = encodeURIComponent(Platform.OS);
    const VPNConfigured = varProvider.isVPNConfigured;
    const UserId = _errorData?.UserId ? encodeURIComponent(_errorData.UserId) : "";
    const userStatus = _errorData?.userStatus ? encodeURIComponent(_errorData?.userStatus) : "";
    const InstituteId = _errorData?.InstituteId ? encodeURIComponent(_errorData.InstituteId) : "";
    const language = _errorData?.Language ? encodeURIComponent(_errorData.Language) : "";
    const timeZone = _errorData?.tz ? encodeURIComponent(_errorData.tz) : "";
    const AuthType = _errorData?.AuthType ? encodeURIComponent(_errorData.AuthType) : "";
    const initMsg = _errorData?.question ? encodeURIComponent(_errorData.question) : "";
    const instituteName = _errorData?.instituteName ? encodeURIComponent(_errorData.instituteName) : "";
    const authId = _errorData?.authId ? encodeURIComponent(_errorData.authId) : "";
    const sendUrl = currentUrl?.length > 100 ? currentUrl?.slice(0, 100) + '...' : currentUrl;
    const _currentUrl = sendUrl ? encodeURIComponent(sendUrl) : '';

    const finalURL = useMemo(() => {
        const queryParams = [
            `deviceId=${deviceId}`,
            `platform=${platform}`,
            `os=${OS}`,
            `language=${language}`,
            `tz=${timeZone}`,
            AuthType ? `authTypes=${AuthType}` : null,
            VPNConfigured ? `vpnConfigured=${VPNConfigured}` : null,
            UserId ? `userId=${UserId}` : null,
            userStatus ? `userStatus=${userStatus}` : null,
            InstituteId ? `instituteId=${InstituteId}` : null,
            instituteName ? `instituteName=${instituteName}` : null,
            authId ? `authId=${authId}` : null,
            initMsg ? `init_msg=${initMsg}` : null,
            _currentUrl ? `currentUrl=${_currentUrl}` : null,
        ];
        const queryString = queryParams.filter(Boolean).join('&');
        return `${config.AIChatBotURL}?${queryString}`;
    }, [_errorData]);

    // console.log('Final URL:', finalURL);
    const insets = useSafeAreaInsets();
    const { width: windowWidth, height: windowHeight } = useWindowDimensions();
    const [isFullView, setIsFullView] = useState(false);
    const opacity = useSharedValue(0);
    const height = useSharedValue(500);
    const width = useSharedValue(windowWidth / 1.1);
    const paddingBottom = insets.bottom;
    const paddingTop = insets.top;
    const modalWidth = useWindowDimensions().width / 1.1;
    const webViewRef = useRef(null);
    const animatedStyles = useAnimatedStyle(() => {
        const moveValue = isExpanded.value ? offset * index : 0;
        const translateValue = withSpring(-moveValue, SPRING_CONFIG);
        const scaleValue = isExpanded.value ? 1 : 0;
        return {
            transform: [
                { translateY: translateValue },
                { scale: withDelay(isExpanded.value ? delay : 0, withTiming(scaleValue)), },
            ],
        };
    });

    const openFullView = () => {
        fullView = true
        setIsFullView(true); // Make the component visible
        // Animate to full screen
        height.value = windowHeight;
        width.value = windowWidth;
        opacity.value = 1;
        if (Platform.OS === 'ios') {
            dismissAndFocusKeyboard()
        }
    };

    const closeFullView = () => {
        dismissKeyboard()
        // Animate back to original size and close the view
        setTimeout(() => {
            height.value = moderateScale(500);
            width.value = windowWidth / 1.1;
            opacity.value = 0;
            setIsFullView(false)
            fullView = false
        }, Keyboard.isVisible() ? 400 : 0);
        // Hide the view after animation completes
        // setTimeout(() => setIsFullView(false), 600);
    };


    const handleError = () => {
        // console.error('WebView Error:', ev.nativeEvent.code);
    };

    const handleHttpError = () => {
        // console.error('HTTP Error:', ev.nativeEvent.code);
    };


    useEffect(() => {
        const keyboardDidShowListener = Keyboard.addListener('keyboardDidShow', _keyboardDidShow);
        const keyboardDidHideListener = Keyboard.addListener('keyboardDidHide', _keyboardDidHide);

        const chatBotTriggerObserver = varProvider.chatBotTriggerObserver?.subscribe((data) => {
            if (data.fullScreenModal) {
                seterrorData(data)
            }
        });

        return (() => {
            keyboardDidShowListener?.remove()
            keyboardDidHideListener?.remove()
            chatBotTriggerObserver?.unsubscribe();
        })
    }, [_errorData, panelProps]);

    const _keyboardDidShow = (e) => {
        if (showAccessIcon && varProvider.isAiChatbotEnabled && !fullView) {
            openFullView()
        }
        const keyboardHeight = e.endCoordinates.height;
        height.value = windowHeight - keyboardHeight; // Adjust WebView height
    }

    const _keyboardDidHide = (e) => {
        // height.value = initialHeight; // Reset to initial height
        // height.value = moderateScale(500);
        // width.value = windowWidth / 1.1;
        // opacity.value = 0;
        height.value = windowHeight;
    }

    const dismissKeyboard = () => {
        const dismissScript = `
            (function() {
                const focusedElement = document.activeElement;
                if (focusedElement && (focusedElement.tagName === 'INPUT' || focusedElement.tagName === 'TEXTAREA')) {
                    focusedElement.blur();
                }
            })();
        `;

        if (Platform.OS == "ios") {
            webViewRef.current?.evaluateJavaScript(dismissScript);
        } else {
            // Inject the script into the WebView
            webViewRef.current?.injectJavaScript(dismissScript);
        }

    };

    const focusKeyboard = () => {
        const focusScript = `
            (function() {
                const firstInputElement = document.querySelector('input, textarea');
                if (firstInputElement) {
                    firstInputElement.focus();
                }
            })();
        `;
        setTimeout(() => {
            if (Platform.OS === "ios") {
                webViewRef.current?.evaluateJavaScript(focusScript);
            } else {
                webViewRef.current?.injectJavaScript(focusScript);
            }
        }, 300); // Delay in milliseconds
    };

    const dismissAndFocusKeyboard = () => {
        dismissKeyboard();
        setTimeout(() => {
            focusKeyboard();
        }, 400); // Ensure the delay is enough for dismissal to complete
    };

    return (
        <>
            {
                showAccessIcon && panelProps?.firstPanel?.buttonLetter === translate("ACCESSBUDDY_INSTITUTE_MSG") ?
                    <Portal>
                        <Animated.View style={[
                            animatedStyles,
                            styles.shadow,
                            styles.chatView2,
                            { height: windowHeight < 700 ? moderateScale(420) : moderateScale(550), width: modalWidth }
                        ]}>
                            <Animated.View style={styles.flex}>
                                <AccessDomainModal
                                    isModal={false}
                                    onCloseCallBack={onCloseCallBack}
                                    domainList={htmlToShow}
                                    fetchDomainApi={fetchDomainApi}
                                />
                            </Animated.View>
                        </Animated.View>
                    </Portal>
                    :
                    _errorData ?
                        <Portal>
                            <AnimatedPressable style={[
                                !isFullView && animatedStyles,
                                styles.shadow,
                                isFullView ? styles.fullScreenContainer : styles.chatView2,
                                isFullView && { paddingTop, paddingBottom }
                            ]}>
                                <View style={styles.itemCenter}>
                                    <Animated.View style={[styles.headerStyle]}>
                                        {
                                            isFullView &&
                                            <TouchableOpacity activeOpacity={0.6} onPress={closeFullView} style={styles.arrowView}>
                                                <CustomIcon
                                                    name="icon-left-line"
                                                    style={styles.arrowLeftIcon}
                                                />
                                            </TouchableOpacity>
                                        }
                                        <CustomIcon
                                            name="icon-chatbot-fill"
                                            style={styles.chatbotHeaderIcon}
                                        />
                                        <Text style={styles.titleTooltip}>{'AI Buddy'}</Text>
                                    </Animated.View>
                                    {/* {console.log('Final URL:', finalURL)} */}
                                    {
                                        Platform.OS == "ios" ?
                                            <IOSWKWebView
                                                ref={webViewRef}
                                                originWhitelist={['*']}
                                                style={{
                                                    height: isFullView ? windowHeight : windowHeight < 700 ? moderateScale(360) : moderateScale(490),
                                                    width: isFullView ? windowWidth : windowWidth / 1.1 - moderateScale(8),
                                                }}
                                                source={{ uri: finalURL }}
                                                onError={handleError}
                                                onHttpError={handleHttpError}
                                                injectedJavaScript={injectedScript}
                                                javaScriptEnabled={true}
                                            />
                                            :
                                            <KeyboardAvoidingView
                                                style={{ flex: 1 }}
                                                behavior={null}
                                                keyboardVerticalOffset={0}>
                                                <WebView
                                                    ref={webViewRef}
                                                    originWhitelist={['*']}
                                                    style={{
                                                        height: isFullView ? windowHeight : moderateScale(490),
                                                        width: isFullView ? windowWidth : windowWidth / 1.1 - moderateScale(8),
                                                    }}
                                                    source={{ uri: finalURL }}
                                                    scrollEnabled={true}
                                                    javaScriptEnabled={true}
                                                    nestedScrollEnabled={true}
                                                    injectedJavaScript={injectedScript}
                                                    onError={handleError}
                                                    onHttpError={handleHttpError}
                                                />
                                            </KeyboardAvoidingView>
                                    }
                                </View>
                            </AnimatedPressable>
                        </Portal>
                        : null
            }
        </>
    );
};

FullModalView.propTypes = {
    panelProps: PropTypes.any,
};

const styles = EStyleSheet.create({
    flex: {
        flex: 1
    },
    itemCenter: {
        alignItems: 'center',
        width: '100%',
        height: '100%',
        backgroundColor: '$white',
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        overflow: 'hidden',
    },
    titleTooltip: {
        ...CommonFontStyles.subTitle1_bold,
        color: "#2C3638",
        justifyContent: 'center',
        alignSelf: 'center',
        marginStart: moderateScale(4)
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
        bottom: 0,
        right: 0,
        backgroundColor: '$white',
        zIndex: 999,
    },
    chatView2: {
        bottom: moderateScale(24),
        right: moderateScale(16),
        backgroundColor: 'white',
        padding: moderateScale(4),
        borderBottomLeftRadius: moderateScale(10),
        borderTopLeftRadius: moderateScale(10),
        borderTopRightRadius: moderateScale(10),
        position: 'absolute',
    },
    modalIcon: {
        color: 'black',
        fontSize: moderateScale(16),
        marginEnd: moderateScale(8)
    },
    headerStyle: {
        width: '100%',
        zIndex: 1,
        alignSelf: 'center',
        backgroundColor: '$white',
        paddingVertical: moderateScale(10),
        flexDirection: 'row',
        justifyContent: 'center',
        height: moderateScale(52),
        backgroundColor: '$white',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.15,
        shadowRadius: 4,
        elevation: 4,
    },
    chatbotHeaderIcon: {
        justifyContent: 'center',
        color: "#2C3638",
        fontSize: moderateScale(30)
    },
    arrowLeftIcon: {
        color: "$primary",
        fontSize: moderateScale(16)
    },
    arrowView: {
        position: 'absolute',
        top: 0,
        bottom: 0,
        left: 0,
        right: 0,
        justifyContent: 'center',
        marginStart: moderateScale(16)
    }
});

export default React.memo(FullModalView);