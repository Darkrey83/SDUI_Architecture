import React, { useEffect, useCallback, useMemo } from 'react';
import { View, StyleSheet, useWindowDimensions, Pressable, Platform, Text, BackHandler } from 'react-native';
import Animated, {
    useSharedValue,
    useAnimatedStyle,
    withTiming,
    interpolate,
    runOnJS,
} from 'react-native-reanimated';
import { PanGestureHandler } from 'react-native-gesture-handler';
import EStyleSheet from 'react-native-extended-stylesheet';
import { moderateScale } from '../utils/Scaling';
import { useRoute } from '@react-navigation/native';
import config from '../config/config';
import { isTablet } from 'react-native-device-info';
import IOSWKWebView from '../components/MLWKWebView.ios';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import CustomIcon from '../components/CustomIcon';
import WebView from 'react-native-webview';
import { CommonFontStyles } from '../fonts';
import * as analyticsProvider from '../utils/AnalyticsProvider'
import staticConfig from '../config/staticConfig';
import * as refinerProvider from '../utils/RefinerProvider';

const AIChatBot = (props) => {
    const params = useRoute().params?.data;
    const insets = useSafeAreaInsets();
    const paddingBottom = Platform.OS == 'ios' ? insets.bottom : moderateScale(20);

    //zoom in zoom out script
    const injectedScript = `
                                var meta = document.createElement('meta');
                                meta.setAttribute('name', 'viewport');
                                meta.setAttribute('content', 'width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no');
                                document.getElementsByTagName('head')[0].appendChild(meta);
                                `;


    const platform = "Mobile";
    const deviceId = encodeURIComponent(params.deviceId);
    const OS = encodeURIComponent(Platform.OS);
    const VPNConfigured = useRoute().params?.VPNConfigured ? encodeURIComponent(useRoute().params?.VPNConfigured) : "";
    const UserId = params.UserId ? encodeURIComponent(params.UserId) : "";
    const userStatus = params.userStatus ? encodeURIComponent(params.userStatus) : "";
    const InstituteId = params.InstituteId ? encodeURIComponent(params.InstituteId) : "";
    const language = params.Language ? encodeURIComponent(params.Language) : "";
    const timeZone = params.tz ? encodeURIComponent(params.tz) : "";
    const AuthType = params.AuthType ? encodeURIComponent(params.AuthType) : "";
    const initMsg = params.question ? encodeURIComponent(params.question) : "";
    const instituteName = params.instituteName ? encodeURIComponent(params.instituteName) : "";
    const authId = params.authId ? encodeURIComponent(params.authId) : "";
    const sendUrl = params.currentUrl?.length > 100 ? params.currentUrl?.slice(0, 100) + '...' : params.currentUrl;
    const currentUrl = sendUrl ? encodeURIComponent(sendUrl) : "";
    const errorCode = params.errorCode;
    const standaloneURL = params.standaloneURL;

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
            currentUrl ? `currentUrl=${currentUrl}` : null,
            standaloneURL ? `standaloneURL=${standaloneURL}` : null,
        ];
        const queryString = queryParams.filter(Boolean).join('&');
        return `${config.AIChatBotURL}?${queryString}`;
    }, [params]);

    // console.log('Final URL:', finalURL);

    const { height } = useWindowDimensions();
    const translateY = useSharedValue(height);
    const closeCalled = useSharedValue(false);
    useEffect(() => {
        translateY.value = withTiming(0, { duration: 400 });

        // Add back handler for Android
        const backHandler = BackHandler.addEventListener('hardwareBackPress', () => {
            closeModal();
            return true;
        });
        aIChatBotAnalytics(staticConfig.CHATBOT_OPEN, initMsg ? true : false, errorCode)
        return () => {
            backHandler.remove();
            aIChatBotAnalytics(staticConfig.CHATBOT_CLOSE, initMsg ? true : false, errorCode)
        }
    }, [height]);


    function aIChatBotAnalytics(type, isTriggered, TriggerName) {
        analyticsProvider.openAIChatBot(type, isTriggered, TriggerName);
        const refinerType = type === "open" ? "ChatbotOpen" : "ChatbotClose";
        refinerProvider.TrackEvent(isTriggered ? "ChatbotTriggered" : refinerType)
    }

    const closeModal = useCallback(() => {
        if (closeCalled.value) return;
        closeCalled.value = true;

        translateY.value = withTiming(height, { duration: 400 }, () => {
            closeCalled.value = false;
            runOnJS(props.navigation.goBack)();
        });
    }, [height]);

    const onGestureEvent = useCallback((event) => {
        if (event.nativeEvent.translationY > 100) {
            closeModal();
        }
    }, [closeModal]);

    const animatedStyle = useAnimatedStyle(() => ({
        transform: [
            {
                translateY: interpolate(
                    translateY.value,
                    [0, height],
                    [0, height],
                    'clamp'
                ),
            },
        ],
    }));



    const handleError = (ev) => {
        // console.error('WebView Error:', ev.nativeEvent.code);
    };

    const handleHttpError = (ev) => {
        // console.error('HTTP Error:', ev.nativeEvent.code);
    };

    return (
        <View style={styles.topContainer}>
            <Pressable style={StyleSheet.absoluteFill} onPress={closeModal}>
                <Animated.View style={[styles.backdrop]} />
            </Pressable>
            <PanGestureHandler onGestureEvent={onGestureEvent}>
                <Animated.View style={[styles.modal, animatedStyle, { paddingBottom: paddingBottom }]}>
                    <View style={[styles.headerStyle]}>
                        <CustomIcon
                            name="icon-chatbot-fill"
                            style={styles.chatbotHeaderIcon}
                        />
                        <Text style={styles.titleTooltip}>{'AI Buddy'}</Text>
                    </View>
                    {Platform.OS == "ios" ?
                        <IOSWKWebView
                            originWhitelist={['*']}
                            style={styles.flex}
                            source={{ uri: finalURL }}
                            onError={handleError}
                            onHttpError={handleHttpError}
                            injectedJavaScript={injectedScript}
                        />
                        :
                        <WebView
                            originWhitelist={['*']}
                            style={styles.flex}
                            source={{ uri: finalURL }}
                            scrollEnabled={true}
                            nestedScrollEnabled={true}
                            injectedJavaScript={injectedScript}
                            onError={handleError}
                            onHttpError={handleHttpError}
                        />
                    }
                </Animated.View>
            </PanGestureHandler>
        </View>
    );
};

const styles = EStyleSheet.create({
    flex: {
        flex: 1
    },
    topContainer: {
        flex: 1,
        justifyContent: 'flex-end',
        backgroundColor: 'transparent',
    },
    chatbotHeaderIcon: {
        justifyContent: 'center',
        color: "#2C3638",
        fontSize: moderateScale(30)
    },
    titleTooltip: {
        ...CommonFontStyles.subTitle1_bold,
        color: "#2C3638",
        justifyContent: 'center',
        alignSelf: 'center',
        marginStart: moderateScale(4)
    },
    closeIconAboveModal: {
        position: 'absolute',
        bottom: '87%',
        right: 20,
        zIndex: 1,
    },
    backdrop: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
    },
    modal: {
        width: '100%',
        height: '90%',
        backgroundColor: '$white',
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        overflow: 'hidden',
    },
    loadingView: {
        ...StyleSheet.absoluteFillObject,
        alignItems: 'center',
        justifyContent: 'center',
    },
    headerStyle: {
        zIndex: 1,
        alignSelf: 'center',
        backgroundColor: '$white',
        paddingVertical: moderateScale(10),
        flexDirection: 'row',
        justifyContent: 'center',
        height: moderateScale(52),
        width: '100%',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.15,
        shadowRadius: 4,
        elevation: 4,
    },
    crossIcon: {
        position: 'absolute',
        right: moderateScale(20),
        top: isTablet() ? moderateScale(44) : moderateScale(50),
        zIndex: 1
    }
});

export default AIChatBot;
