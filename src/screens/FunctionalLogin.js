import React, { useEffect, useRef, useState } from 'react';
import { AppState, StatusBar, Linking, UIManager, LayoutAnimation, ActivityIndicator, Keyboard, Platform, Text, View, Dimensions, TouchableOpacity, Image, FlatList, BackHandler, ScrollView, ImageBackground, StyleSheet, useWindowDimensions } from 'react-native';
import { CommonActions, StackActions, useNavigation } from '@react-navigation/native';
import * as navProvider from '../utils/NavProvider';
import IOSWKWebView from '../components/MLWKWebView.ios';
import CustomWebView from '../components/CustomWebView';
import styles from '../styles/Login';
import EStyleSheet from 'react-native-extended-stylesheet';
import { translate } from '../locales/i18n';
import * as varProvider from '../utils/VarProvider';
import imageJson from '../config/imageJson';
import config from '../config/config';
import * as apiProvider from '../utils/ApiProvider';
import * as analyticsProvider from '../utils/AnalyticsProvider';
import * as connection from '../utils/Connection';
import * as insProvider from '../utils/InsProvider';
import * as setProvider from '../utils/SetProvider';
import * as storageProvider from '../utils/StorageProvider';
import * as RefinerProvider from '../utils/RefinerProvider';
import * as conProvider from '../utils/ConProvider';
import CheckBox from 'react-native-check-box';
import { GoogleSignin, statusCodes } from '@react-native-google-signin/google-signin';
import screenNames from '../config/screenNames';
import EmptyScreen from '../components/EmptyScreen';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { RSA } from 'react-native-rsa-native';
import SearchIndexManager from '../components/SearchIndexManagerNativeModule';
import ArticleModule from '../components/ArticleModule';
import NativeReachabilityModule from '../components/NativeReachabilityModule';
import debounce from 'lodash/debounce'
import * as colorUtils from '../utils/colorUtils';
import hrefScripts from '../config/hrefScripts';
import fontCSS from '../config/fontCSS';
import VerifyEmail from '../components/VerifyEmail';
import ActionSheet from '../components/ActionSheet';
import TextBox from '../components/TextBox';
import { moderateScale } from '../utils/Scaling';
import { CommonFontStyles } from '../fonts';
import CustomIcon from '../components/CustomIcon';
import FastImage from 'react-native-fast-image';
import LinearGradient from 'react-native-linear-gradient';
import animationJson from '../utils/animationJson';
import Lottie from 'lottie-react-native'
import LoginInfoComponent from '../components/LoginInfoComponent';
import * as toastProvider from '../utils/ToastProvider';
import posthogEvents from '../config/posthogEvents';
import LoadingView from '../utils/Loader';
import { posthogAsync } from '../config/posthog'
import LogoPositionComponent from '../components/LogoPositionComponent';
// import InstituteAuthNoticeBanner from '../components/InstituteAuthNoticeBanner';
import UtilButton from '../components/UtilsButton';
import * as sduiDataProvider from '../utils/SDUIDataProvider';
import colors from '../config/colors';
import * as MD5 from '../utils/MD5';
import env from 'react-native-config'
import { TouchableWithoutFeedback } from 'react-native-gesture-handler';
import DeviceInfo, { isTablet } from 'react-native-device-info';
import * as Sentry from "@sentry/react-native";
import ReloadSDUI from './ReloadSDUI';
import Orientation, { LANDSCAPE } from 'react-native-orientation-locker';
import { getStatusBarHeight } from '../components/IPhoneXHelper';
import * as commonFunProvider from '../utils/CommonFunProvider';
import * as chatBotProvider from '../utils/ChatBotProvider';
import { defaultTriggers, TriggerKeys } from '../utils/defaultTriggers';
import staticConfig from '../config/staticConfig';
import queryString from 'query-string';
// import LoginHeader from '../components/LoginHeader';
import LoginFooter from '../components/LoginFooter';
import RenderHTML from 'react-native-render-html';
// import LoginFooterModal from '../components/LoginFooterModal';
// import BackNavigationComponent from '../components/BackNavigationComponent';
import AuthImageComponent from '../components/AuthImageComponent';
let lfIsSecure = true, sfIsSecure = true, instNotFound = false, keyboardHeight, retry = true;
let privacyPolicyAcceptDate, termsOfServiceAcceptDate, lastEmailId;
let passwordResetLoading = false, isPasswordReseted, isPasswordResetedLogin, currentAppState = AppState.currentState, instituteName, regDomains = [], storeUrl;
let usagePolicyDate, usagePolicyAcceptDate, searchText, instituteLogoUrl, screenWidth, instructions;
let insHeightJson = {}, instituteNameList = [], htmlString, deepLinkInsID, helpFooterArr = [];
let defaultProtocol = [{ protocol: { name: 'Email' } }], otherProtocols = [], currentRandomId, navInterval, navRetryCount = 10, retryAutoLogin = 2;
let graphError, onBoardingGuideState = "", tempGuideState, modalWidth, modalHeight, searchedRegDomains = [], alreadyScrolled, loginSDUIJson;

import Animated, { useAnimatedScrollHandler, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
const tabletDevice = isTablet();
const activityIndicatorSize = tabletDevice ? 'large' : 'small';

const socialMediaLinks = [
    'whatsapp.com',
    'telegram.org',
    'instagram.com',
    'zoom.us',
    'meet.google.com',
    'facebook.com'
];
const languageArr = [
    {
        title: { "en": "English", "es": "" },
        icon: "icon-doc-line",
    },
    {
        title: { "en": "Spanish", "es": "" },
        icon: "icon-edit-line",
    },
    {
        title: { "en": "Turkish", "es": "" },
        icon: "icon-share-line",
    },
    {
        title: { "en": "Japanese", "es": "" },
        icon: "icon-move-folder_line",
    },
    {
        title: { "en": "Chinese", "es": "" },
        icon: "icon-facebook-line",
    },
    {
        title: { "en": "Hindi", "es": "" },
        icon: "icon-facebook-line",
    },
];
// we've created login, sign up and forgot password form and handled validation using state 
let stateJson = {
    lfEmailValue: "",
    lfEmailTouched: false,
    lfEmailInvalid: true,
    lfEmailFocused: false,
    lfPasswordValue: "",
    lfPasswordTouched: false,
    lfPasswordInvalid: true,
    lfPasswordDrupalValidator: false,
    lfPasswordFocused: false,
    lfInvalid: true,
    fpEmailValue: "",
    fpEmailTouched: false,
    fpEmailInvalid: true,
    fpEmailFocused: false,
    sfEmailValue: "",
    sfEmailTouched: false,
    sfEmailInvalid: true,
    sfregDomainInvalid: false,
    sfEmailFocused: false,
    sfPasswordValue: "",
    sfPasswordTouched: false,
    sfPasswordInvalid: true,
    sfPasswordDrupalValidator: true,
    sfPasswordFocused: false,
    sfFullNameValue: "",
    sfLibCardNoValue: "",
    sfFullNameTouched: false,
    sfFullNameInvalid: true,
    sfFullNameFocused: false,
    sfLibCardNoTouched: false,
    sfLibCardNoInvalid: true,
    sfLibCardNoFocused: false,
    sfUniversityTouched: false,
    sfUniversityInvalid: true,
    sfUniversityFocused: false,
    lfIsSecure: lfIsSecure,
    sfIsSecure: sfIsSecure,
    sfPolicyInvalid: false,
    isPolicyAccepted: false,
    isSecondVerification: false,
    isInstituteSelected: false,
    isStandalone: false,
    signUpExist: true,
    requireUserLibNumber: false,
    hasRegInstructions: false,
    refresh: false,
    isFocused: false,
    errorLoading: false,
    dataLoading: true,
    ResetPasswordAlert: false,
    instituteImage: imageJson.placeholder_logo,
    verifyingEmail: false,
    verificationModal: false,
    shakeAnimation: false,
    regDomainModal: false,
    emailValue: "",
    // animatedheight: new Animated.Value(Dimensions.get('window').height * .14),
    // animatedDecorator: new Animated.Value(0),
    // Offset: new Animated.Value(moderateScale(0)),
    isEmailAvailable: false,
    isErrorInfoVisible: false,
    errorInfoText: "",
    isErrorType: false,
    isLoadingSignin: false,
    isErrorInfoVisibleFB: false,
    isFPLoading: false,
    isResendLink: false,
    timer: null,
    counter: 60,
    isKeyboardDown: true,
    isDescriptionAvailable: false,
    announcmentHeight: 0,
    bottomViewHeight: 0,
    cfPasswordValue: "",
    bottomLogoPos: false,
    instituteData: {},
    scrollYaxis: 0,
    reloadSDUI: false,
    orientation: Orientation.getInitialOrientation(),
    aiChatBotTooltipEnabled: false,
    openFooterModal: false,
    openFooterLanguageModal: false,
    informativeFooterIndex: 0,
    backNavigationIcon: false,
    componentYaxis: 0,
    noticeBannerIndex: null,
    loginSDUIJsonState: {},
    activeLogin: null
};

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental)
    UIManager.setLayoutAnimationEnabledExperimental(true);

const FunctionalLogin = () => {

    const navigation = useNavigation();
    const [state, setState] = useState(stateJson);

    // Refs
    const tooltipTimerRef = useRef(null);
    const handleAIBuddyTriggerRef = useRef(null);
    const scrollY = useRef(0);
    const isEmailApi = useRef(false);
    const googleCancelFlow = useRef(false);
    const errorCode = useRef(null);
    const { height } = useWindowDimensions();
    const screenHeight = useRef(height * .16);
    const fpEmailRef = useRef(null);
    const sfLibCardNoRef = useRef(null);
    const sfFullName = useRef(null);
    const sfFullNameRef = useRef(null);
    const sfEmailref = useRef(null);
    const sfPasswordRef = useRef(null);
    const sfPassword = useRef(null);
    const inputPasswordRef = useRef(null);

    const emailRef = useRef(null)
    const searchInstituteNameRef = useRef(null);
    // Update state helper function
    const updateState = (newState) => {
        setState(prevState => ({ ...prevState, ...newState }));
    };

    const componentMapping = {
        "auth-image": renderTopLogoCoverView,
        "auth-forms": renderAuthForm,
        // "auth-notice-banner": renderAnnouncementBanner,
        // "header": renderHeader,
        "footer": renderFooter,
        // "back-navigation": renderBackNavigation,
    };

    const animatedDecorator = useSharedValue(0)

    const animatedHeight = useSharedValue(height * 0.14);

    const Offset = useSharedValue(0);
    const animatedStyle = useAnimatedStyle(() => {
        return {
            height: animatedHeight.value,
            top: animatedDecorator.value
        };
    });


    // const componentMapping = {
    //   row: View,
    //   col: View,
    //   "auth-image": () => <Text>Auth Image</Text>,
    //   "auth-forms": () => <Text>Auth Form</Text>,
    //   "auth-notice-banner": () => <Text>Notice Banner</Text>,
    //   "header": () => <Text>Header</Text>,
    //   "footer": () => <Text>Footer</Text>,
    //   "back-navigation": () => <Text>Back Nav</Text>,
    // };

    // Initialize setup
    useEffect(() => {
        // Set navigation props to nav provider util
        navProvider.setTopLevelNavigator(navigation);

        // Initialize session ID
        varProvider.sessionId = apiProvider.generateUUIDReport();

        // Configure Google Sign-in
        GoogleSignin.configure({ webClientId: config.googleClientId });

        // Initial setup
        varProvider.isFromLoginScreen = true;
        posthogAsync.reloadFeatureFlags();

        // Connection observer
        const connectionObserverSubscription = varProvider.connectionObserver.subscribe(() => {
            updateState({ refresh: !state.refresh });
        });

        // Check maintenance
        setTimeout(() => {
            setProvider.checkMaintenance();
        }, 1000);

        // Maintenance observer
        const checkIfMaintenanceObserverSubscription = varProvider.checkIfMaintenanceEnabled.subscribe((data) => {
            if (data.isMaintenance) {
                navigation.navigate('Maintenance', { "refScreen": varProvider.currentScreen });
            }
        });

        // ChatBot trigger observer
        const chatBotTriggerObserverSubscription = varProvider.chatBotTriggerObserver?.subscribe((data) => {
            if ((data.userClicked || (data.question && !data.userPrompt)) && !data.reset) {
                navigation.navigate('AIChatBot', { "data": data });
                clearTrigger();
            }
            if (tooltipTimerRef.current) {
                clearTimeout(tooltipTimerRef.current);
            }

            if (data.userPrompt && !data.userClicked && !data.reset && !(state.instituteData && state.instituteData?.INSTITUTE_FORMS?.helpUrl)) {
                Keyboard.dismiss();
                errorCode.current = data.errorCode;
                // Show tooltip after 1 second
                tooltipTimerRef.current = setTimeout(() => {
                    updateState({ aiChatBotTooltipEnabled: true });
                    // Hide tooltip after 15 seconds
                    tooltipTimerRef.current = setTimeout(() => {
                        clearTrigger();
                    }, 15000);
                }, 1000);
                analyticsProvider.openAIChatBot(staticConfig.CHATBOT_TOOLTIP, true, errorCode.current);
            } else if (state.aiChatBotTooltipEnabled) {
                clearTrigger();
            }
        });

        // Get default trigger JSON
        getDefaultTriggerJson().then((defaultTriggersJson) => {
            if (defaultTriggersJson?.triggers) {
                defaultTriggers.triggers = defaultTriggersJson.triggers;
            }
        });

        // SDUI observer
        const sduiObserverSubscription = varProvider.sduiObserver.subscribe((data) => {
            console.log("data.jsonnnnnnnnnnnnnnnnnnnnn", JSON.stringify(data.json.layouts.login?.grid.rows, null, 2));

            stateJson.loginSDUIJsonState = data.json;
            if (data.json?.metaData?.chatbotconfig?.triggers) {
                if (data.json?.metaData?.chatbotconfig?.override) {
                    defaultTriggers.triggers = data.json.metaData.chatbotconfig.triggers;
                } else {
                    defaultTriggers.triggers = {
                        ...defaultTriggers.triggers,
                        ...data.json.metaData.chatbotconfig.triggers,
                    };
                }
            }
            loadLoginJson(data.json.layouts.login?.grid.rows);
            performLayoutAnimation();
            loadtheme(data.json.theme['color-pallete']);
            stateJson.reloadSDUI = false;
            updateState(stateJson);
        });

        // Init deep link handling
        initHandleDeepLink();

        // Handle institute info
        if (varProvider.currentInstituteId && !varProvider.deepLinkUrl) {
            getInstituteInfo(varProvider.currentInstituteId);
        } else {
            if (env.APP === "MyLOFT") {
                updateState({ refresh: !state.refresh, activeLogin: 'SI' });
                analyticsProvider.logPosthogAnalyticsScreenJson(screenNames.SelectInstitute);
            } else {
                getStandaloneConfig();
            }
        }

        AsyncStorage.getItem("email").then((emailId) => {
            lastEmailId = emailId;
        });

        // Initialize max height
        initMaxHeight();

        // Lock orientation for mobile
        connection.orientationLockForMobile();

        // Setup event listeners
        const keyboardDidHideListener = Keyboard.addListener('keyboardDidHide', _keyboardDidHide);
        BackHandler.addEventListener('hardwareBackPress', handleBackPress);
        const appState = AppState.addEventListener('change', _handleAppStateChange);
        const linkingRef = Linking.addEventListener('url', _handleOpenURL);
        const keyboardDidShowListener = Keyboard.addListener('keyboardDidShow', _keyboardDidShow);

        // Tablet orientation listener
        if (tabletDevice) {
            updateState({ orientation: Orientation.getInitialOrientation() });
            Orientation.addDeviceOrientationListener(_onOrientationDidChange);
        }

        // Initialize analytics
        analyticsProvider.initAnalyticsJson(true).then(() => {
            logScreenViewEvent(screenNames.SelectInstitute, varProvider.lastTabName);
            analyticsProvider.logPosthogAnalyticsScreenJson(screenNames.SelectInstitute);
        });

        // Cleanup function
        return () => {
            // Clean up all subscriptions and event listeners
            connectionObserverSubscription.unsubscribe();
            checkIfMaintenanceObserverSubscription.unsubscribe();
            chatBotTriggerObserverSubscription?.unsubscribe();
            sduiObserverSubscription.unsubscribe();
            appState?.remove();
            linkingRef?.remove();
            keyboardDidShowListener?.remove();
            keyboardDidHideListener?.remove();

            BackHandler.removeEventListener('hardwareBackPress', handleBackPress);

            if (tabletDevice) {
                Orientation.removeDeviceOrientationListener(_onOrientationDidChange);
            }

            clearInterval(navInterval);
        };
    }, []);


    const checkInstituteiid = (iid) => {
        if (iid) {
            // Throw user to institute login screen
            deepLinkInsID = iid
            setTimeout(() => {
                getInstituteInfo(iid);
            }, 200);
        }
    }

    // Handle orientation change
    const _onOrientationDidChange = (orientationState) => {
        setTimeout(() => {
            screenHeight.current = height * .16;
            updateState({
                orientation: orientationState,
                // animatedheight: new Animated.Value(Dimensions.get('window').height * .14)
            });
        }, Platform.OS === 'ios' ? 200 : 500);
    };

    const initHandleDeepLink = async () => {
        // Here all deeplinks are handled for case when app is invoked through deeplink
        if (varProvider.deepLinkUrl) {
            // get the url string after "user/" 
            var splitUrlType = varProvider.deepLinkUrl.split("user/").pop();
            // get the token of url string from url 
            var urlToken = splitUrlType.split("/", -1).pop()
            // get the type of url string from "splitUrlType" 
            splitUrlType = splitUrlType.split("/", 1).pop();

            //If user not loggedIn and open deepLink
            let tempArr = ["browse/profile", "browse/notification", "browse/collection", "browse/articles", "browse/e-resource", "browse/article", "browse/favourite", "legal/usage-policy", "browse/article-notifier"];
            const deepLinkExist = () => {
                const filteredVal = tempArr.filter(item => varProvider.deepLinkUrl.includes(item));
                return filteredVal.length ? true : false;
            }

            if (splitUrlType === "reset-password" || splitUrlType === "create-password" || splitUrlType === "verify") {
                let { iid } = conProvider.parseJwt(urlToken);
                if (splitUrlType === "reset-password" || splitUrlType === "create-password") {
                    // interval is used to get the navigation prop to navigate to IAB without fail.
                    navInterval = setInterval(() => {
                        if (navProvider._navigator) {
                            navProvider.navigate('SimpleBrowserView', { "url": varProvider.deepLinkUrl, "refScreen": screenNames.Login, "callbackLoginFromDL": callbackLoginFromDL.bind(this), "callbackResumeLoginCheck": callbackResumeLoginCheck.bind(this) });
                            clearInterval(navInterval);
                            checkInstituteiid(iid);
                            varProvider.deepLinkUrl = ""
                        } else {
                            if (navRetryCount <= 0) {
                                clearInterval(navInterval);
                                checkInstituteiid(iid);
                                varProvider.deepLinkUrl = ""
                            }
                            navRetryCount--;
                        }
                    }, 500);
                }
                else if (splitUrlType === "verify") {
                    navInterval = setInterval(() => {
                        if (navProvider._navigator) {
                            var isLoggedIn = false
                            if (state.verificationModal) {
                                isLoggedIn = true
                                closeVerificationModal()
                            }
                            navProvider.navigate('SimpleBrowserView', { "url": varProvider.deepLinkUrl, "refScreen": screenNames.Login, "callbackCheckVerifyEmail": callbackCheckVerifyEmail.bind(this), "isLoggedIn": isLoggedIn, "callbackResumeLoginCheck": callbackResumeLoginCheck.bind(this) });
                            clearInterval(navInterval);
                            checkInstituteiid(iid);
                            varProvider.deepLinkUrl = ""
                        } else {
                            if (navRetryCount <= 0) {
                                clearInterval(navInterval);
                                checkInstituteiid(iid);
                                varProvider.deepLinkUrl = ""
                            }
                            navRetryCount--;
                        }
                    }, 500);
                }
            } else if (varProvider.deepLinkUrl.indexOf("idp") != -1) {
                idpLinkRedirection();
            }
            else if (varProvider.deepLinkUrl.indexOf("?url=") != -1) { //prefix redirect url case
                const iId = commonFunProvider.extractValue(varProvider.deepLinkUrl).instituteId;
                if (iId) {
                    getInstituteInfo(iId);
                    varProvider.autoRedirectURL = varProvider.deepLinkUrl;
                    varProvider.deepLinkUrl = "";
                }
            }
            else if (varProvider.deepLinkUrl.includes("institute=")) {
                if (varProvider.deepLinkUrl.indexOf("login?institute=") != -1) {
                    var insId = varProvider.deepLinkUrl.split("login?institute=").pop();
                    getInstituteInfo(insId);
                    varProvider.deepLinkUrl = "";
                }
                // Sign up screen for specific institute deeplink
                else if (varProvider.deepLinkUrl.indexOf("register?institute=") != -1) {
                    var insId = varProvider.deepLinkUrl.split("register?institute=").pop();
                    getInstituteInfo(insId, "SignUp");
                    varProvider.deepLinkUrl = "";
                }
                // Forgot password for specific institute deeplink
                else if (varProvider.deepLinkUrl.indexOf("forgot-password?institute=") != -1) {
                    var insId = varProvider.deepLinkUrl.split("forgot-password?institute=").pop();
                    getInstituteInfo(insId, "FP");
                    varProvider.deepLinkUrl = "";
                } else {
                    resetToLogin();
                }
            }
            else if (varProvider.deepLinkUrl.includes("browse/profile")) {
                // Help and feedback deeplink
                if (varProvider.deepLinkUrl.indexOf("browse/profile/settings/help-center/help-feedback") != -1) {
                    updateState({ refresh: !state.refresh, activeLogin: 'SI' });
                    let navPromise = await waitForNavigationInit();
                    if (navPromise) {
                        openHelpCenter();
                    }
                }
                // Tutorial guide deeplink
                else if (varProvider.deepLinkUrl.indexOf("browse/profile/settings/help-center/tutorial-guide") != -1) {
                    updateState({ refresh: !state.refresh, activeLogin: 'SI' });
                    let navPromise = await waitForNavigationInit();
                    if (navPromise) {
                        learnMore();
                    }
                } else {
                    resetToLogin();
                }
            }
            else if (varProvider.deepLinkUrl.includes("legal/")) {
                // Term and conditions deeplink
                if (varProvider.deepLinkUrl.indexOf("legal/terms-condition") != -1) {
                    updateState({ refresh: !state.refresh, activeLogin: 'SI' });
                    let navPromise = await waitForNavigationInit();
                    if (navPromise) {
                        openTermsOfService();
                    }
                }
                // Privacy policy deeplink
                else if (varProvider.deepLinkUrl.indexOf("legal/privacy-policy") != -1) {
                    updateState({ refresh: !state.refresh, activeLogin: 'SI' });
                    let navPromise = await waitForNavigationInit();
                    if (navPromise) {
                        openPrivacyPolicy();
                    }
                }
            } else if (varProvider.deepLinkUrl.includes("/download-app")) {
                varProvider.deepLinkUrl = ""
            } else if (varProvider.deepLinkUrl.indexOf("user/login") != -1) {
                varProvider.deepLinkUrl = "";
            }
            //If user not loggedIn and open deeplink 
            else if (deepLinkExist()) {
                resetToLogin();
            } else {
                navInterval = setInterval(() => {
                    if (navProvider._navigator) {
                        navProvider.navigate('SimpleBrowserView', { "url": varProvider.deepLinkUrl, "refScreen": screenNames.Login, "callbackResumeLoginCheck": callbackResumeLoginCheck.bind(this) });
                        clearInterval(navInterval);
                        varProvider.deepLinkUrl = ""
                    } else {
                        if (navRetryCount <= 0) {
                            clearInterval(navInterval);
                            varProvider.deepLinkUrl = ""
                        }
                        navRetryCount--;
                    }
                }, 500);
            }
        }
    }
    const resetToLogin = () => {
        if (env.APP === "MyLOFT") {
            navBackToLogin(false);
            instituteNameList = [];
            updateState({ activeLogin: "" });
            selectedInstitute();
        }
        let props = {
            type1: toastProvider.TOAST_ERROR,
            title1: translate("PLEASE_LOGIN")
        }
        toastProvider.show(props);
    }

    const _keyboardDidShow = e => {
        keyboardHeight = e.endCoordinates.height
        updateState({ refresh: !state.refresh, isKeyboardDown: false })
        // Assuming 'animatedHeight' is your shared value, e.g., const animatedHeight = useSharedValue(...);
        // And 'state.orientation' and 'tabletDevice' are accessible
        const targetValue = tabletDevice && state.orientation?.includes(LANDSCAPE)
            ? height * 0.02
            : height * 0.05;

        animatedHeight.value = withTiming(targetValue, {
            duration: 250,
        });

        const targetValue2 = tabletDevice && state.orientation?.includes(LANDSCAPE) ? -height * .10 : -height * .10;

        animatedDecorator.value = withTiming(targetValue2, {
            duration: 250,
        });
    }

    const _keyboardDidHide = () => {
        keyboardHeight = undefined;
        updateState({ isKeyboardDown: true })
        if (instituteNameList.length == 0 || state.errorLoading || instNotFound || !connection.isConnectedFun()) {
            if (searchInstituteNameRef.current) {
                searchInstituteNameRef.current.blur();
            }
            updateState({ isFocused: false })
        }

        const targetValue = height * .14
        animatedHeight.value = withTiming(targetValue, {
            duration: 250,
        });

        animatedDecorator.value = withTiming(0, {
            duration: 250,
        });


        // Animated.timing(state.animatedheight, {
        //   toValue: Dimensions.get('window').height * .14,
        //   duration: 250,
        //   useNativeDriver: false
        // }).start(() => {
        // })
        // Animated.timing(state.animatedDecorator, {
        //   toValue: 0,
        //   duration: 250,
        //   useNativeDriver: false
        // }).start(() => {
        // })
    }

    const handleBackPress = () => {
        closeSearch();
        if (varProvider.atHelpFromLogin) {
            return false;
        }
        else if (stateJson["activeLogin"] == "SI") {
            BackHandler.exitApp()
        }
        else if (stateJson["activeLogin"] == "Login" && env.APP === "MyLOFT") {
            performLayoutAnimation();
            stateJson["activeLogin"] = "SI"
            stateJson["lfIsSecure"] = true;
            stateJson["sfIsSecure"] = true;
            stateJson.isInstituteSelected = false;
            stateJson.isStandalone = false;
            stateJson.signUpExist = false;
            stateJson.requireUserLibNumber = false;
            stateJson.hasRegInstructions = false;
            stateJson["instituteImage"] = imageJson.placeholder_logo;
            stateJson["isDescriptionAvailable"] = false;
            stateJson["bottomLogoPos"] = false;
            updateState(stateJson);
            logScreenViewEvent(screenNames.SelectInstitute, screenNames.Login);
            analyticsProvider.logPosthogAnalyticsScreenJson(screenNames.SelectInstitute)
            EStyleSheet.build(colors)
            updateState({ render: false }, () => updateState({ render: true }));
        }
        else if (stateJson["activeLogin"] == "FP") {
            stateJson["activeLogin"] = "Login";
            if (insHeightJson[varProvider.instituteId]) {
                performLayoutAnimation();
            }
            resetState();
            logScreenViewEvent(screenNames.ForgotPassword, screenNames.Login);
            analyticsProvider.logPosthogAnalyticsScreenJson(screenNames.ForgotPassword)
        }
        else if (stateJson["activeLogin"] == "SignUp") {
            login()
        }
        else {
            return false;
        }
        return true;
    }

    const _handleAppStateChange = (nextAppState) => {
        if (currentAppState.match(/inactive|background/) && nextAppState === 'active') {
            if (Platform.OS == "ios") {
                connection.reInitConnectionListener();
            }
            setTimeout(() => {
                posthogAsync.reloadFeatureFlags();
                setProvider.checkMaintenance();
            }, 1000)
        }
        currentAppState = nextAppState;
    }

    const waitForNavigationInit = () => {
        return new Promise((resolve) => {
            var localRetryCount = 10;
            var localInterval = setInterval(() => {
                if (props.navigation) {
                    clearInterval(localInterval);
                    resolve(true);
                } else {
                    if (localRetryCount <= 0) {
                        clearInterval(localInterval);
                        resolve(false);
                    }
                    localRetryCount--;
                }
            }, 500);
        });
    }

    const navBackToLogin = (shouldResetAppState) => {
        //first come back to login screen from any other screen using this uid
        if (env.APP === "MyLOFT") {
            props.navigation.dispatch(
                CommonActions.navigate({
                    name: 'Login',
                })
            );
            //reset the state as if the app has launched
            if (shouldResetAppState) {
                instituteNameList = [];
                updateState({
                    activeLogin: "",
                    instituteImage: imageJson.placeholder_logo
                });
            }
        }
    }

    // to handle deep link when app is already in foreground
    const _handleOpenURL = (event) => {
        try {
            // Here all deeplinks are handled for case when app is already in active/open but, received deeplink event
            varProvider.deepLinkUrl = event.url;
            var splitUrlType = varProvider.deepLinkUrl.split("user/").pop();
            var urlToken = splitUrlType.split("/", -1).pop()
            splitUrlType = splitUrlType.split("/", 1).pop();
            let tempArr = ["browse/profile", "browse/notification", "browse/collection", "browse/articles", "browse/e-resource", "browse/article", "browse/favourite", "legal/usage-policy", "browse/article-notifier"];
            const deepLinkExist = () => {
                const filteredVal = tempArr.filter(item => varProvider.deepLinkUrl.includes(item));
                return filteredVal.length ? true : false;
            }
            if (splitUrlType === "reset-password" || splitUrlType === "create-password" || splitUrlType === "verify") {
                retryAutoLogin = 3;
                let { iid } = conProvider.parseJwt(urlToken);
                if (iid) {
                    deepLinkInsID = iid
                    // Throw user to institute login screen
                    getInstituteInfo(iid);
                }

                if (splitUrlType === "reset-password" || splitUrlType === "create-password") {
                    props.navigation.navigate('SimpleBrowserView', { "url": event.url, "refScreen": screenNames.Login, "callbackLoginFromDL": callbackLoginFromDL.bind(this), "callbackResumeLoginCheck": callbackResumeLoginCheck.bind(this) });
                    varProvider.deepLinkUrl = "";
                }
                else if (splitUrlType === "verify") {
                    var isLoggedIn = false
                    if (state.verificationModal) {
                        isLoggedIn = true
                        closeVerificationModal()
                    }
                    props.navigation.navigate('SimpleBrowserView', { "url": event.url, "refScreen": screenNames.Login, "callbackCheckVerifyEmail": callbackCheckVerifyEmail.bind(this), "isLoggedIn": isLoggedIn, "callbackResumeLoginCheck": callbackResumeLoginCheck.bind(this) });
                    varProvider.deepLinkUrl = "";
                }
            }
            else if (varProvider.deepLinkUrl.indexOf("idp") != -1) {
                idpLinkRedirection()
            }
            else if (varProvider.deepLinkUrl.indexOf("?url=") != -1) { //prefix redirect url case    
                const iId = commonFunProvider.extractValue(varProvider.deepLinkUrl).instituteId;
                if (iId) {
                    getInstituteInfo(iId);
                    varProvider.autoRedirectURL = varProvider.deepLinkUrl;
                    varProvider.deepLinkUrl = "";
                }
            }
            else if (varProvider.deepLinkUrl.includes("institute=")) {
                if (varProvider.deepLinkUrl.indexOf("login?institute=") != -1) {
                    var insId = varProvider.deepLinkUrl.split("login?institute=").pop();
                    navBackToLogin(true);
                    getInstituteInfo(insId);
                    varProvider.deepLinkUrl = "";
                }
                // Sign up screen for specific institute deeplink
                else if (varProvider.deepLinkUrl.indexOf("register?institute=") != -1) {
                    var insId = varProvider.deepLinkUrl.split("register?institute=").pop();
                    navBackToLogin(true);
                    getInstituteInfo(insId, "SignUp");
                    varProvider.deepLinkUrl = "";
                }
                // Forgot password for specific institute deeplink
                else if (varProvider.deepLinkUrl.indexOf("forgot-password?institute=") != -1) {
                    var insId = varProvider.deepLinkUrl.split("forgot-password?institute=").pop();
                    navBackToLogin(true);
                    getInstituteInfo(insId, "FP");
                    varProvider.deepLinkUrl = "";
                }
            }
            // Login screen deeplink
            else if (varProvider.deepLinkUrl.indexOf("login") != -1) {
                if (env.APP === "MyLOFT") {
                    navBackToLogin(false);
                    //reset the state as if the app has launched
                    instituteNameList = [];
                    updateState({
                        activeLogin: ""
                    });
                    selectedInstitute();
                }
                varProvider.deepLinkUrl = "";
            }
            else if (varProvider.deepLinkUrl.includes("browse/profile")) {
                // Help and feedback deeplink
                if (varProvider.deepLinkUrl.indexOf("browse/profile/settings/help-center/help-feedback") != -1) {
                    navBackToLogin(false);
                    openHelpCenter();
                }
                // Tutorial guide deeplink
                else if (varProvider.deepLinkUrl.indexOf("browse/profile/settings/help-center/tutorial-guide") != -1) {
                    navBackToLogin(false);
                    learnMore();
                } else {
                    resetToLogin();
                }
            }
            else if (varProvider.deepLinkUrl.includes("legal/")) {
                // Term and conditions deeplink
                if (varProvider.deepLinkUrl.indexOf("legal/terms-condition") != -1) {
                    navBackToLogin(false);
                    openTermsOfService();
                }
                // Privacy policy deeplink
                else if (varProvider.deepLinkUrl.indexOf("legal/privacy-policy") != -1) {
                    navBackToLogin(false);
                    openPrivacyPolicy();
                }
            }
            //If user not loggedIn and open deeplink
            else if (deepLinkExist()) {
                if (env.APP === "MyLOFT") {
                    navBackToLogin(false);
                    instituteNameList = [];
                    updateState({
                        activeLogin: ""
                    });
                    selectedInstitute();
                }
                let props = {
                    type1: toastProvider.TOAST_ERROR,
                    title1: translate("PLEASE_LOGIN")
                }
                toastProvider.show(props);
            } else {
                varProvider.deepLinkUrl = "";
            }
        }
        catch (err) {

        }
    }

    const initMaxHeight = () => {
        var screenHeight = height;
        screenWidth = Dimensions.get('window').width;
        if (screenHeight < 480) {
            modalHeight = 250;
            //landscape mode
            if (Platform.OS === 'ios') {
                updateState({ isMaxHeight: true, });
            } else {
                updateState({ isMaxHeight: true, });
            }
        }
        else {
            modalHeight = screenHeight / 3;
            //portrait mode
            if (Platform.OS === 'ios') {
                updateState({ isMaxHeight: false, });
            } else {
                updateState({ isMaxHeight: false, });
            }
        }
        if (screenWidth < 480) {
            modalWidth = "100%";
        }
        else if (screenWidth < 920) {
            modalWidth = "70%";
        }
        else {
            modalWidth = "60%";
        }
    }

    // To throw user to institute forgot password screen
    const callbackLoginFromDL = (autoLogin, type) => {
        if (deepLinkInsID && !state.isInstituteSelected) {
            getInstituteInfo(deepLinkInsID, type);
        }
        if (autoLogin) {
            encryptShortLiveToken(autoLogin.token, type)
        }
        else if (type === "FP" && state.isInstituteSelected) {
            forgotPassword()
        }
        else {

        }
    }

    const callbackCheckVerifyEmail = (result, type) => {
        if (result) {
            if (result.isLoggedIn) {
                onVerificationModal()
            }
            else {
                encryptShortLiveToken(result.token, type)
            }
        }
        else {

        }
    }

    // To throw user to select institute screen in case in no other active screen is selected
    const callbackResumeLoginCheck = () => {
        if (state.activeLogin === "" && env.APP == "MyLOFT") {
            updateState({ activeLogin: 'SI', isInstituteSelected: false, isStandalone: false });
        }
    }

    //when clicked on checkbox to accept privacy policy and terms of services
    const acceptPolicy = () => {
        if (state.isPolicyAccepted) {
            updateState({
                isPolicyAccepted: false,
            });
        } else {
            updateState({
                isPolicyAccepted: true,
                sfPolicyInvalid: false
            });
        }
    }

    const openPrivacyPolicy = () => {
        navigation.navigate('PrivacyPolicy', { isPrivacyPolicy: true, pageTitle: translate('PRIVACY_POLICY'), "isModal": true, "refScreen": screenNames.SignUp });
    }

    const openUsagePolicy = () => {
        navigation.navigate('UsagePolicy', { isPrivacyPolicy: true, pageTitle: translate('USAGE_POLICY'), "isModal": true, "refScreen": screenNames.SignUp });
    }

    const openTermsOfService = () => {
        navigation.navigate('PrivacyPolicy', { isPrivacyPolicy: false, pageTitle: translate("TERMS_SERVICES"), "isModal": true, "refScreen": screenNames.SignUp });
    }

    // to check whether institute has Email protocol available
    const isEmailProtocolExist = (item, isLocalObject) => {
        let isEmailProtocolExist = false;
        let protocols = isLocalObject ? item.protocol : item;
        for (var i = 0; i < protocols.length; i++) {
            if (protocols[i].protocol.name == "Email") {
                isEmailProtocolExist = true;
                break;
            }
        }
        return isEmailProtocolExist;
    }

    // to check whether institute has Email API protocol available
    const isEmailAPIProtocolExist = (item, isLocalObject) => {
        let isEmailAPIProtocolExist = false;
        let protocols = isLocalObject ? item.protocol : item;
        for (var i = 0; i < protocols.length; i++) {
            if (protocols[i].protocol.name == "Email API") {
                isEmailAPIProtocolExist = true;
                break;
            }
        }
        return isEmailAPIProtocolExist;
    }

    const loadtheme = (theme) => {
        let tempTheme = theme;
        tempTheme["$theme"] = apiProvider.generateUUID();
        const mergedTheme = { ...colors, ...tempTheme };
        EStyleSheet.build(mergedTheme);
        updateState({ render: false }, () => updateState({ render: true }));
    }

    // select signin type for selected institute
    onPressInstitute = (item) => {
        stateJson.isStandalone = item.standaloneURL ? true : false
        if (item.standaloneURL) {
            getStandaloneConfig(item.standaloneURL)
        } else {
            varProvider.isAiChatbotEnabled = item.isAiChatbotEnabled;
            chatBotProvider.resetErrorCounters(TriggerKeys.NoInstituteFound); //reset NoInstituteFound error code when select institute
            clearTrigger();
            chatBotProvider.triggerAIChatBot({ reset: true, screenNames: varProvider.activeScreen });
            stateJson.reloadSDUI = true;
            updateState({ reloadSDUI: true })
            varProvider.instituteId = item.id;
            varProvider.instituteName = item.title;
            sduiDataProvider.checkSDUIJson(false, false);
            otherProtocols = [];
            instNotFound = false;
            stateJson["activeLogin"] = 'Login';
            let isEmailProtocolExistValue = isEmailProtocolExist(item, true);
            let isEmailAPIProtocolExistValue = isEmailAPIProtocolExist(item, true);
            if (!isEmailProtocolExistValue && isEmailAPIProtocolExistValue) {
                isEmailApi.current = true
            } else {
                isEmailApi.current = false
            }
            for (var i = 0; i < item.protocol.length; i++) {
                if (i > 0 && otherProtocols.length != 0 && !otherProtocols.includes("or") && !(isEmailAPIProtocolExistValue && isEmailProtocolExistValue && item.protocol.length == 2)) {
                    otherProtocols.push("or")
                }
                if (item.protocol[i].protocol.name == "Email API" && isEmailProtocolExistValue) {
                    // do nothing , because if isEmailProtocolExist already exist then we should not add "Email API" protocol as well
                } else {
                    otherProtocols.push(item.protocol[i])
                }
            }
            instituteName = item.title;
            regDomains = item.regDomains;
            insHeightJson[item.id] = true;
            stateJson.isInstituteSelected = true;
            stateJson.isFocused = false;
            // if the Email protocol does not exist, we should not show sign up button because in case of other protocols users can
            // sign up using sign in button itself
            stateJson.signUpExist = isEmailProtocolExistValue ? item.allowUserRegistration : false;
            // if sign up is allowed then we should not show registration instructions even if hasRegInstructions is true
            stateJson.hasRegInstructions = item.allowUserRegistration ? false : item.hasRegInstructions;
            stateJson.requireUserLibNumber = item.requireUserLibNumber == true ? true : false;
            if (!item.allowUserRegistration) {
                if (item.hasRegInstructions) {
                    getInstituteRegGraph(item.id);
                }
            }
            ;
            logScreenViewEvent(screenNames.Login, screenNames.SelectInstitute);
            analyticsProvider.logPosthogAnalyticsScreenJson(screenNames.Login)

            getInstituteInfoQuery(item.id).then((result) => {
                let imageUrl = result["appConfig"]["logoUrl"];
                cacheAndShowImage(imageUrl);
            })
        }
    }

    //to select allowed reg domain from list
    const onPressRegDomain = (domain) => {
        let selectRegDomain = searchText.split("@", 1)[0] + "@" + domain;
        searchedRegDomains = []
        alreadyScrolled = false;
        updateState({ sfEmailValue: selectRegDomain }, () => onsfEmailBlur())
    }

    const cacheAndShowImage = (imageUrl) => {
        Image.prefetch(imageUrl).then(() => {
            instituteLogoUrl = imageUrl;
            if (stateJson["activeLogin"] == "Login") {
                stateJson["instituteImage"] = imageUrl;
                updateState({
                    instituteImage: imageUrl
                });
            }
        }).catch((error) => {
            // console.log('prefetch error', error)
        });
    }

    const selectedInstitute = () => {
        performLayoutAnimation();
        stateJson["activeLogin"] = "SI";
        stateJson["lfIsSecure"] = true;
        stateJson["sfIsSecure"] = true;
        stateJson.isInstituteSelected = false;
        stateJson.isStandalone = false;
        stateJson.signUpExist = false;
        stateJson.isDescriptionAvailable = false;
        stateJson.bottomLogoPos = false;
        stateJson.hasRegInstructions = false;
        stateJson.requireUserLibNumber = false;
        // this.state.Offset.setValue(0);
        stateJson["instituteImage"] = imageJson.placeholder_logo;
        EStyleSheet.build(colors)
        updateState({ render: false }, () => updateState({ render: true }));
        updateState(stateJson);
        closeSearch();
        logScreenViewEvent(screenNames.SelectInstitute, screenNames.Login);
        analyticsProvider.logPosthogAnalyticsScreenJson(screenNames.SelectInstitute)
    }

    const buttonCallback = () => {
        updateState({ dataLoading: true })
        if (searchText.length != 0) {
            retry = true;
            getInstituteNameListGraph(searchText, currentRandomId);
        }
    }

    const renderEmpty = () => {
        return (
            <View>
                {state.errorLoading && connection.isConnectedFun() && !state.dataLoading ?
                    <View>
                        <EmptyScreen
                            Title={graphError && graphError.success == undefined ? graphError.shortDesc : translate("TECHNICAL_EMPTY")}
                            Text={graphError ? graphError.desc : translate("TECHNICAL_EMPTY_DATA1")}
                            isButton={true}
                            buttonText={translate("SU_EMPTY")}
                            buttonCallback={buttonCallback}
                        />
                    </View>
                    :
                    (instNotFound ?
                        <View>
                            <EmptyScreen
                                Title={translate("SEARCH_EMPTY")}
                                Text={translate("SEARCH_EMPTY_DATA1")}
                            />
                        </View>
                        :
                        !connection.isConnectedFun() && !state.dataLoading ?
                            <View>
                                <EmptyScreen
                                    Title={translate("INTERNET_EMPTY")}
                                    Text={translate("INTERNET_EMPTY_DATA1")}
                                    isButton={true}
                                    buttonText={translate("SU_EMPTY")}
                                    buttonCallback={buttonCallback}
                                />
                            </View>
                            :
                            null
                    )
                }
            </View>
        );
    }
    const renderInstituteList = ({ item }) => {
        return (
            <TouchableOpacity
                activeOpacity={0.5}
                onPress={() => { onPressInstitute(item) }}
                style={styles.instituteTextContainer}>
                <Text style={[CommonFontStyles.subTitle2_medium, styles.instituteText]}>{item.title}</Text>
            </TouchableOpacity>
        );
    }

    const keyExtractor = (item) => item.id;

    const instituteListSeparator = () => <View style={styles.separator} />
    const onFocus = () => {
        updateState({ isFocused: true });
        clearTrigger();
        if (tabletDevice) {
            Orientation.getDeviceOrientation((orientationState) => {
                updateState({ orientation: orientationState })
            })
        }
    }

    const onBlur = () => {
        updateState({ isFocused: false });
        performLayoutAnimation();
        if (tabletDevice) {
            Orientation.getDeviceOrientation((orientationState) => {
                updateState({ orientation: orientationState })
            })
        }
    }

    const openHelpCenter = () => {
        if (connection.isConnectedFun()) {
            varProvider.atHelpFromLogin = true;
            navigation.navigate('Help', { "fromLogin": true, "isModal": true, "refScreen": screenNames.Login });
        }
        else {
            let props = {
                type1: toastProvider.TOAST_ERROR,
                title1: translate("PLEASE_CONNECT")
            }
            toastProvider.show(props);
        }
    }

    const performLayoutAnimation = () => {
        LayoutAnimation.configureNext({
            duration: 300,
            create:
            {
                type: LayoutAnimation.Types.easeInEaseOut,
                property: LayoutAnimation.Properties.opacity,
            },
            update:
            {
                type: LayoutAnimation.Types.easeInEaseOut,
            }
        });
    }

    const closeSearch = () => {
        instNotFound = false;
        if (searchInstituteNameRef.current) {
            searchInstituteNameRef.current.clear();
            if (Platform.OS === 'ios') {
                searchInstituteNameRef.current.setNativeProps({ text: ' ' });
                setTimeout(() => {
                    searchInstituteNameRef.current.clear();
                }, 5);
            }
        }
        instituteNameList = [];
        updateState({
            refresh: !state.refresh
        })
    }

    const logScreenViewEvent = (current, previous) => {
        let screenViewJson = {
            "name": current,
            "previous": previous
        };
        analyticsProvider.logAnalyticsJson("ScreenView", screenViewJson);
    }

    const closeActionSheetModal = () => {
        updateState({ regDomainModal: false });
    }

    const handleScroll = event => {
        Animated.event(
            [{
                nativeEvent: {
                    contentOffset: { y: this.state.Offset }
                }
            }],
            { useNativeDriver: false }
        )(event);
    };

    const DownloadInstituteApp = () => {
        return (
            <View style={styles.container}>
                <Text style={styles.title}>{translate("DOWNLOADAPP_TITLE")}</Text>
                <Text style={styles.subtitle}>{translate("DOWNLOADAPP_SUBTITLE")}</Text>
                <TouchableOpacity style={styles.button} onPress={openStoreLink}>
                    <CustomIcon size={moderateScale(20)} color={EStyleSheet.value("$white")} style={styles.icon} name={"icon-download-line"} />
                    <Text style={styles.buttonText}>Download Institute App</Text>
                </TouchableOpacity>
            </View>
        );
    };

    const openStoreLink = () => {
        Linking.openURL(storeUrl)
    }

    const authFormOnLayout = (e) => {
        this.setState({ componentYaxis: e?.nativeEvent?.layout?.y });
    }
    const renderAuthForm = (content) => {
        const MemoizedRenderHtml = React.memo(RenderHTML);
        const overrideInstituteTitle = content?.props?.instituteTitle ?? false;
        const changeInstitute = content?.props?.changeInstitute ?? true;
        const showInstituteView = (!changeInstitute && overrideInstituteTitle) || (changeInstitute);
        const changeInstituteStyle = !changeInstitute ? styles.unSelectedInstituteContainer : styles.selectedInstituteTextContainer
        return (
            <View style={styles.authFormMainContainer} onLayout={this.authFormOnLayout}>
                {state.isInstituteSelected && changeInstitute && (
                    <View style={styles.selectedInstituteContainerView}>
                        <TouchableOpacity
                            disabled={env.APP !== "MyLOFT"}
                            activeOpacity={0.8}
                            style={env.APP === "MyLOFT" && styles.selectedInstituteTextContainer}
                            onPress={this.selectedInstitute}>
                            {
                                <Text ellipsizeMode="tail" style={[CommonFontStyles.header1_bold, styles.selectedInstituteText]}>
                                    {overrideInstituteTitle ? overrideInstituteTitle : instituteName}
                                </Text>
                            }
                            {(env.APP === "MyLOFT") && <CustomIcon style={styles.downArrowLine} size={moderateScale(12)} name="icon-down-line" color={EStyleSheet.value('$iconOther')} />}
                        </TouchableOpacity>
                    </View>
                )}
                {!changeInstitute && overrideInstituteTitle &&
                    <Text ellipsizeMode="tail" style={[CommonFontStyles.header1_bold, styles.selectedInstituteTextNoChip]}>
                        {overrideInstituteTitle ? overrideInstituteTitle : instituteName}
                    </Text>
                }
                {content.props?.tagLine &&
                    <Text style={[CommonFontStyles.header2_semiBold, styles.tagLine]} numberOfLines={2}>{content.props?.tagLine}</Text>
                }
                {content.props?.tagLineTemplate &&
                    <MemoizedRenderHtml
                        source={{ html: content.props?.tagLineTemplate }}
                        contentWidth={'100%'}
                    />
                }
                {state.activeLogin != "" && state.isInstituteSelected &&
                    <View style={[styles.signInInstituteView]}>
                        {state.activeLogin == "FP" && <Text style={[CommonFontStyles.header1_bold, styles.signInInstituteText]}>{translate("FP")}</Text>}
                        {state.activeLogin == "FP" &&
                            <Text
                                style={[CommonFontStyles.subTitle3_regular, styles.subTextFB]}>{translate("EMAIL_INSTRUCTION")}</Text>}
                    </View>
                }
                {state.activeLogin == "Login" && state.isInstituteSelected && !(state.isStandalone && env.APP === "MyLOFT") &&
                    otherProtocols.map((item, index) => (
                        processLoginProtocols(item, index)
                    ))
                }
                {(state.isStandalone && env.APP === "MyLOFT") && DownloadInstituteApp()}

                {state.activeLogin == "FP" &&
                    <View>
                        <View style={styles.iconInputFP}>
                            <TextBox
                                autoCapitalize="none"
                                refer={fpEmailRef}
                                onSubmitEditing={() => { onResetPress() }}
                                maxLength={config.emailMax}
                                disableFullscreenUI={true}
                                autoCorrect={false}
                                disabled={!isPasswordReseted}
                                keyboardType='email-address'
                                returnKeyType="go"
                                error={state.fpEmailValue.length > 0 && (state.fpEmailInvalid ? true : false)}
                                errorText={translate("SF_EMAIL_VALIDATION")}
                                placeholder={translate("RP_EMAIL")}
                                onChangeText={(text) => {
                                    updateState({ fpEmailValue: text })
                                    updateState({ isErrorInfoVisibleFB: false })
                                    updateState({ isResendLink: false })
                                    onfpEmailBlur(text);
                                }
                                }
                                underlineColorAndroid="transparent"
                                onFocus={() => {
                                    updateState({ fpEmailFocused: true });
                                }}
                                onBlur={() => {
                                    onfpEmailBlur();
                                }}
                            />
                        </View>
                        {
                            state.isErrorInfoVisibleFB &&
                            <View style={{ marginHorizontal: moderateScale(16) }}>
                                <LoginInfoComponent
                                    error={state.isErrorType}
                                    title={state.errorInfoText} />
                            </View>
                        }

                        <View style={styles.otherButtonContainerFP}>
                            <View style={{ flex: 1 }}>
                                <TouchableOpacity
                                    activeOpacity={0.8}
                                    style={styles.cancel}
                                    onPress={() => {
                                        updateState({ isResendLink: false })
                                        isPasswordReseted = false;
                                        updateState({ counter: 60 })
                                        clearInterval(state.timer);
                                        login()
                                    }}>
                                    <Text style={[CommonFontStyles.header2_semiBold, styles.otherButtonCancel]}>{translate("BACK")}</Text>
                                </TouchableOpacity>
                            </View>
                            <View style={{ flex: 1 }}>
                                <TouchableOpacity
                                    disabled={(isPasswordReseted || state.fpEmailValue.length == 0 || state.fpEmailInvalid) ? true : false}
                                    activeOpacity={0.8}
                                    style={[(isPasswordReseted || state.fpEmailValue.length == 0 || state.fpEmailInvalid) ? styles.submitButtonFPContainerdisabled : styles.submitButtonFPContainer]}
                                    onPress={() => { onResetPress(false) }}>
                                    {
                                        state.isFPLoading ?
                                            <ActivityIndicator size={activityIndicatorSize} color={EStyleSheet.value('$white')} />
                                            :
                                            <Text style={[CommonFontStyles.header1_bold, styles.submitButtonTextFB]}>{state.isResendLink ? translate("FP_RESEND") : translate("RP_RESET")}</Text>
                                    }
                                </TouchableOpacity>

                                {
                                    isPasswordReseted &&
                                    <Text style={[CommonFontStyles.body1, { color: EStyleSheet.value('$scarlet'), marginTop: moderateScale(6) }]}>{translate("TRY_AGAIN_COUNTER", { counter: state.counter })}</Text>
                                }
                            </View>
                        </View>
                    </View>
                }

                {state.activeLogin == "SignUp" &&
                    <View style={{ flex: 1, marginHorizontal: moderateScale(16), }}>
                        {state.signUpExist || !state.hasRegInstructions ?
                            <View style={styles.mainContainer}>
                                {state.requireUserLibNumber &&
                                    <View style={[styles.iconInputnew, state.sfLibCardNoInvalid && state.sfLibCardNoTouched && styles.invalidIconInput, !state.sfLibCardNoInvalid && state.sfLibCardNoTouched && styles.validIconInput]}>
                                        <TextBox
                                            autoCapitalize="none"
                                            refer={sfLibCardNoRef}
                                            onSubmitEditing={() => { sfFullName?.current?.focus() }}
                                            maxLength={config.LibCardNoMax}
                                            blurOnSubmit={false}
                                            disableFullscreenUI={true}
                                            autoCorrect={false}
                                            returnKeyType="next"
                                            placeholder={translate("SF_LIBRARY_CARD_NO")}
                                            onChangeText={(text) => updateState({ sfLibCardNoValue: text })}
                                            underlineColorAndroid="transparent"
                                            onFocus={() => {
                                                updateState({ sfLibCardNoFocused: true });
                                            }}
                                            onBlur={() => {
                                                onsfLibCardNoBlur();
                                            }}
                                        />
                                    </View>
                                }

                                <View style={[styles.iconInputnew, state.sfFullNameInvalid && state.sfFullNameTouched && styles.invalidIconInput, !state.sfFullNameInvalid && state.sfFullNameTouched && styles.validIconInput]}>
                                    <TextBox
                                        autoCapitalize="none"
                                        refer={sfFullNameRef}
                                        onSubmitEditing={() => { sfEmail.focus() }}
                                        maxLength={config.fullNameMax}
                                        blurOnSubmit={false}
                                        disableFullscreenUI={true}
                                        autoCorrect={false}
                                        error={(state.sfFullNameInvalid && state.sfFullNameTouched) ? true : false}
                                        errorText={
                                            (state.sfFullNameInvalid && state.sfFullNameValue.length != 0) ? translate("FULL_NAME_VALIDATION") :
                                                state.sfFullNameValue.length == 0 ? translate("FULL_NAME_EMPTY_VALIDATION") : null
                                        }
                                        returnKeyType="next"
                                        placeholder={translate("SF_FULLNAME")}
                                        onChangeText={(text) => {
                                            updateState({ sfFullNameValue: text })
                                            var regFirstName = config.fullNameRegex;
                                            if (text && text.trim() && regFirstName.test(text) && text.length < config.fullNameMax) {
                                                updateState({ sfFullNameInvalid: false })
                                            } else {
                                                updateState({ sfFullNameInvalid: true })
                                            }
                                        }}
                                        underlineColorAndroid="transparent"
                                        onFocus={() => {
                                            updateState({ sfFullNameFocused: true });
                                        }}
                                        onBlur={() => {
                                            onsfFullNameBlur();
                                        }}
                                    />
                                </View>
                                <View style={{ width: "100%" }}>
                                    <View style={[styles.iconInputnew, state.sfEmailInvalid && state.sfEmailTouched && styles.invalidIconInput, !state.sfEmailInvalid && state.sfEmailTouched && styles.validIconInput]}>
                                        <TextBox
                                            autoCapitalize="none"
                                            refer={sfEmailref}
                                            onSubmitEditing={() => { sfPassword?.current?.focus() }}
                                            maxLength={config.emailMax}
                                            blurOnSubmit={false}
                                            disableFullscreenUI={true}
                                            autoCorrect={false}
                                            error={state.sfEmailTouched && state.sfEmailInvalid ? true : false}
                                            errorText={
                                                state.sfregDomainInvalid ? (translate("SF_EMAIL_VALIDATION2", { regDomains: regDomains.join(', ') })) :
                                                    state.sfEmailInvalid && !state.sfregDomainInvalid && (translate("SF_EMAIL_VALIDATION"))
                                            }
                                            keyboardType='email-address'
                                            // returnKeyType="next"
                                            placeholder={translate("LF_EMAIL")}
                                            onChangeText={(text) => {
                                                handleRegDomainFilter(text)
                                                // if (state.sfEmailTouched){
                                                checkSignupEmailVal(text)
                                                // }
                                            }}
                                            value={state.sfEmailValue}
                                            underlineColorAndroid="transparent"
                                            onFocus={() => {
                                                updateState({ sfEmailFocused: true });
                                            }}
                                            onBlur={() => {
                                                searchedRegDomains = [];
                                                alreadyScrolled = false;
                                                onsfEmailBlur();
                                            }}
                                            regDomains={regDomains}
                                            regDomainOnPress={() => {
                                                showTooltip();
                                            }}
                                        />
                                    </View>
                                    {searchedRegDomains.length != 0 && (
                                        <FlatList
                                            style={styles.listViewDomain}
                                            nestedScrollEnabled={true}
                                            bounces={false}
                                            data={searchedRegDomains}
                                            keyboardShouldPersistTaps="always"
                                            contentContainerStyle={[styles.regDomainListView]}
                                            extraData={state.refresh}
                                            ListEmptyComponent={renderEmpty}
                                            renderItem={({ item }) =>
                                                <TouchableOpacity activeOpacity={0.5} onPress={() => { onPressRegDomain(item) }} style={styles.instituteTextContainer} key={item}>
                                                    <Text
                                                        style={[CommonFontStyles.subTitle2_medium, styles.instituteText]}>{item}</Text>
                                                </TouchableOpacity>
                                            }
                                        />
                                    )}
                                </View>
                                <View
                                    style={[styles.iconInputnew, { zIndex: -2, },
                                    state.sfPasswordInvalid && state.sfPasswordTouched && styles.invalidIconInput, !state.sfPasswordInvalid && state.sfPasswordTouched && styles.validIconInput]}>
                                    <TextBox
                                        autoCapitalize="none"
                                        refer={sfPasswordRef}
                                        onSubmitEditing={() => { onSignupPress() }}
                                        maxLength={config.passwordMax}
                                        disableFullscreenUI={true}
                                        autoCorrect={false}
                                        error={(state.sfPasswordInvalid && state.sfPasswordTouched) ? true : false}
                                        errorText={
                                            state.sfPasswordTouched &&
                                            state.sfPasswordInvalid &&
                                            translate("SF_PASSWORD_VALIDATION2")}
                                        returnKeyType="go"
                                        placeholder={translate("LF_PASSWORD")}
                                        onChangeText={(text) => {
                                            onsfPasswordBlur(text);
                                            updateState({ sfPasswordValue: text })
                                        }}
                                        underlineColorAndroid="transparent"
                                        onFocus={() => {
                                            updateState({ sfPasswordFocused: true });
                                        }}
                                        onBlur={() => {
                                            onsfPasswordBlur();
                                        }}
                                        isSecure={state.sfIsSecure}
                                    />

                                </View>
                                <View style={[styles.iconInputnew, { zIndex: -2, }]}>
                                    <TextBox
                                        autoCapitalize="none"
                                        onSubmitEditing={() => { onSignupPress() }}
                                        maxLength={config.passwordMax}
                                        disableFullscreenUI={true}
                                        autoCorrect={false}
                                        error={state.cfPasswordValue.length > 0 ? (state.sfPasswordValue != state.cfPasswordValue) ? true : false : null}
                                        errorText={translate("CP_MESAAGE")}
                                        returnKeyType="go"
                                        placeholder={translate("CONFIRM_PASS")}
                                        onChangeText={(text) => updateState({ cfPasswordValue: text })}
                                        underlineColorAndroid="transparent"
                                        onFocus={() => { updateState({ cfPasswordFocused: true }); }}
                                        isSecure={state.sfIsSecure}
                                    />
                                </View>

                                <CheckBox
                                    containerStyle={styles.cbContainerView}
                                    style={styles.cbView}
                                    onClick={() => { acceptPolicy(); }}
                                    isChecked={state.isPolicyAccepted}
                                    rightTextView={
                                        <View style={styles.cbTextView}>
                                            <Text style={[CommonFontStyles.Overline, styles.cbText]}>
                                                {translate("TERMS_AND_PRIVACY", { appname: env.APP }) + " "}
                                                <Text
                                                    onPress={() => { openTermsOfService() }}
                                                    style={[CommonFontStyles.subTitle1_bold, styles.cbTextLink]}>{translate("LOGIN_TERMS")} </Text>
                                                <Text style={[CommonFontStyles.body2, styles.cbText]}>{translate("LOGIN_AND")} </Text>
                                                <Text
                                                    onPress={() => { openUsagePolicy() }}
                                                    style={[CommonFontStyles.subTitle1_bold, styles.cbTextLink]}>{translate("USAGE_POLICY")}</Text>
                                                <Text style={[CommonFontStyles.body2, styles.cbText]}> {translate("LOGIN_AND_INSTITUTES")} </Text>
                                                <Text
                                                    onPress={() => { openPrivacyPolicy() }}
                                                    style={[CommonFontStyles.subTitle1_bold, styles.cbTextLink]}>{translate("LOGIN_POLICY")}</Text>
                                                <Text style={[CommonFontStyles.body2, styles.cbText]}> {translate("PRIVACY_NOTICE_ES_TEXT")} </Text>
                                            </Text>
                                        </View>
                                    }
                                    checkBoxColor={state.isPolicyAccepted ? EStyleSheet.value('$primary') : (state.sfPolicyInvalid ? state.cbInvalidColor : EStyleSheet.value('$text6'))}
                                />

                                <TouchableOpacity
                                    disabled={
                                        (state.sfFullNameValue.length == 0 || state.sfFullNameInvalid) ||
                                            (state.sfEmailValue.length == 0) ||
                                            (state.sfPasswordValue.length == 0) ||
                                            (state.sfPasswordInvalid) ||
                                            (state.sfPasswordValue != state.cfPasswordValue) ||
                                            (state.sfEmailInvalid) ||
                                            (!state.isPolicyAccepted)
                                            ? true : false
                                    }
                                    activeOpacity={0.8}
                                    style={[styles.mainButtonContainerFP,
                                    {
                                        backgroundColor:
                                            ((state.sfFullNameValue.length == 0 || state.sfFullNameInvalid) ||
                                                state.sfEmailValue.length == 0 ||
                                                (state.sfPasswordValue.length == 0) ||
                                                (state.sfPasswordInvalid) ||
                                                (state.sfPasswordValue != state.cfPasswordValue) ||
                                                state.sfEmailInvalid ||
                                                !state.isPolicyAccepted)
                                                ? EStyleSheet.value('$skyBlue') : EStyleSheet.value('$primary')
                                    }
                                    ]}
                                    onPress={onSignupPress}>
                                    <Text style={[CommonFontStyles.header1_bold, styles.mainButtonTextSign]}>{translate("LF_SIGNUP")}</Text>
                                </TouchableOpacity>

                            </View>
                            :

                            Platform.OS === "ios" ?
                                <IOSWKWebView
                                    renderLoading={indicatorLoadingView}
                                    style={styles.webView}
                                    source={{ html: htmlString, setBundleAsBase: true }}
                                    onMyLOFTMessage={(event) => { onMyLOFTMessage(event); }}
                                />
                                :
                                <CustomWebView
                                    renderLoading={indicatorLoadingView}
                                    style={styles.webView}
                                    source={{ html: htmlString, baseUrl: "file:///android_asset" }}
                                    scalesPageToFit={false}
                                    onChange={(event) => {
                                        // console.log("on change: "); 
                                        onMyLOFTMessage(event);
                                    }}
                                />
                        }
                    </View>
                }
            </View>
        )
    }
    const indicatorLoadingView = () => {
        return (
            <ActivityIndicator size='large' color={Platform.OS === 'android' ? EStyleSheet.value("$skyBlue") : EStyleSheet.value("$text5")} />
        );
    }

    const openFooterModalFun = (val) => {
        updateState({ openFooterModal: val })
    }

    const openFooterLanguageModalFun = (val) => {
        updateState({ openFooterLanguageModal: val })
    }

    const openLanguage = (val) => {
        setTimeout(() => {
            openFooterModalFun(false);
            openFooterLanguageModalFun(val)
        }, 400);
    }


    const onPress = (url) => {
        // Check if the URL contains any of the specified social media links
        const isSocialMediaLink = socialMediaLinks.some((link) => url.includes(link));
        if (isSocialMediaLink) {
            Linking.openURL(url)
        } else {
            navigation.navigate('SimpleBrowserView', { "url": url, "refScreen": screenNames.Login });
        }
    }

    const onPressFooter = (data) => {
        if (data["actionType"] == "language") {
            openLanguage(true)
        } else if (data["actionType"] == "cta" && data["actionURL"]) {
            onPress(data["actionURL"])
        }
    }
    const openHelp = (data) => {
        if (state.activeLogin != "SI" && data["helpUrl"]) {
            // Check if the URL contains any of the specified social media links
            const isSocialMediaLink = socialMediaLinks.some((link) => data["helpUrl"].includes(link));
            if (isSocialMediaLink) {
                Linking.openURL(data["helpUrl"])
            } else {
                props.navigation.navigate('SimpleBrowserView', { "url": data["helpUrl"], "refScreen": screenNames.Login });
            }
            let postHogJson = {
                "source": "Auth",
                "url": data["helpUrl"],
                "type": "Direct Url",
            };
            analyticsProvider.logPosthogAnalyticsJson(posthogEvents.Help, postHogJson);
        } else {
            triggerAIChatBotFun({ errorCode: errorCode.current, screenNames: screenNames.Login, AuthType: otherProtocols, signUpExist: state.signUpExist, userClicked: true })
        }
    }

    const triggerAIChatBotFun = (tempJson) => {
        chatBotProvider.triggerAIChatBot(tempJson)
    }

    const closeAIChatBotTooltip = () => {
        updateState({ aiChatBotTooltipEnabled: false })
    }
    const clearTrigger = () => {
        updateState({ aiChatBotTooltipEnabled: false });
        errorCode.current = null;
        if (handleAIBuddyTriggerRef.current)
            clearTimeout(handleAIBuddyTriggerRef)
    }

    const getDefaultTriggerJson = async () => {
        try {
            const response = await fetch(config.defaultChatBotTriggerJson, {
                method: 'GET',
                headers: {
                    'Accept': 'application/json',
                    'Content-Type': 'application/json'
                },
            });
            const responseJson = await response.json();
            // console.log('responseJson:===>', responseJson);
            return responseJson; // Return the result
        } catch (error) {
            // console.error('Error fetching trigger json:', error);
            return null;
        }
    }

    const openTutorial = (data) => {
        var postHogJson = {
            "source": "Auth",
            "type": screenNames.Login + " " + screenNames.Tutorials,
        };
        if (state.activeLogin != "SI" && data?.["tutorialUrl"]) {
            postHogJson.type = "Direct Url"
            // Check if the URL contains any of the specified social media links
            const isSocialMediaLink = socialMediaLinks.some((link) => data["tutorialUrl"].includes(link));
            if (isSocialMediaLink) {
                Linking.openURL(data["tutorialUrl"])
            } else {
                props.navigation.navigate('SimpleBrowserView', { "url": data["tutorialUrl"], "refScreen": screenNames.Login });
            }
        } else {
            learnMore();
        }
        analyticsProvider.logPosthogAnalyticsJson(posthogEvents.Tutorials, postHogJson);
    }

    const renderTopLogoCoverView = (content) => {
        return (
            <AuthImageComponent
                content={content}
                orientation={state.orientation}
                activeLogin={state.activeLogin}
                isKeyboardDown={state.isKeyboardDown} />
        )
    }

    const renderTopViewForSelectInstitute = () => {
        return (
            <Animated.View style={[animatedStyle]}>
                <FastImage
                    style={[styles.instituteImg, { height: screenHeight.current }]}
                    source={imageJson.home_decorator}>
                </FastImage>
            </Animated.View>
        )
    }

    const renderSelecInstituteView = () => {
        return (
            <>
                <View style={styles.mainContainer}>
                    <TouchableWithoutFeedback onPress={() => Keyboard.dismiss()}>
                        {
                            state.activeLogin != "" && state.activeLogin == "SI" &&
                            renderTopViewForSelectInstitute()
                        }
                        {
                            state.activeLogin != "" && state.activeLogin == "SI" &&
                            <View style={[styles.selectInstituteTextView, {
                                marginTop: getStatusBarHeight()
                            }]}>
                                <Animated.View
                                    style={{
                                        width: animatedHeight.value,
                                        height: animatedHeight.value,
                                    }}
                                >
                                    <Lottie
                                        style={{ flex: 1 }}
                                        source={animationJson.welcome}
                                        autoPlay={true}
                                        loop={true} />
                                </Animated.View>
                                <View style={[styles.row, { justifyContent: "center" }]}>
                                    <Text style={[CommonFontStyles.header1_bold, styles.welcomeText]}>{translate("WELCOME_TO")}</Text>
                                    <FastImage
                                        style={[styles.logoimg]}
                                        resizeMode={'contain'}
                                        source={imageJson.img_myloft_logo}>
                                    </FastImage>
                                </View><Text style={[CommonFontStyles.subTitle2_medium, styles.discriptionText]}>
                                    {translate("My_Library_on_Finger")}
                                </Text>
                            </View>
                        }
                    </TouchableWithoutFeedback>
                    {
                        state.activeLogin == "SI" && !state.isInstituteSelected && (
                            <View style={styles.emailPassView}>
                                <TextBox
                                    autoCapitalize="none"
                                    refer={searchInstituteNameRef}
                                    blurOnSubmit={false}
                                    disableFullscreenUI={true}
                                    autoCorrect={false}
                                    returnKeyType="next"
                                    placeholder={translate("SF_INSTITUTE")}
                                    onChangeText={(text) => handleFilter(text)}
                                    underlineColorAndroid="transparent"
                                    onFocusFun={() => onFocus()}
                                    onBlurFun={() => onBlur()}
                                />
                            </View>
                        )
                    }
                    {
                        state.activeLogin == "SI" && !state.isInstituteSelected && (
                            <View style={styles.instListView}>
                                <FlatList
                                    style={{ height: moderateScale(200) }}
                                    bounces={false}
                                    contentContainerStyle={[instituteNameList.length == 0 ? [{ justifyContent: 'center', height: "100%" }] : styles.institueListView, keyboardHeight && instituteNameList.length > 2 && { paddingBottom: Platform.OS == 'android' ? moderateScale(80) : moderateScale(100) }]}
                                    data={instituteNameList}
                                    keyboardShouldPersistTaps="always"
                                    extraData={state.refresh}
                                    ListEmptyComponent={renderEmpty}
                                    renderItem={renderInstituteList}
                                    keyExtractor={keyExtractor}
                                    ItemSeparatorComponent={instituteListSeparator}
                                />
                            </View>
                        )
                    }
                </View>
                {
                    // renderFooter()
                }
            </>
        )
    }

    const tick = () => {
        updateState({ counter: state.counter - 1 });
    }


    const announcHeight = (val) => {
        updateState({ announcmentHeight: val })
    }

    const renderHeader = (content) => {
        return (
            <LoginHeader content={content} />
        )
    }

    const renderBackNavigation = (content) => {
        return (<BackNavigationComponent
            content={content}
            scrollPosition={state.Offset}
            posToAnimate={state.componentYaxis}
            authImgOverrideInstituteTitle={authImgOverrideInstituteTitle}
            backToSelectInstitute={selectedInstitute} />)
    }
    const renderFooter = (content) => {
        console.log("reeeeeeeeeeeeeeeeeeeeeeeeee");

        helpFooterArr = content?.props?.extraLinks;
        return (
            <LoginFooter
                activeLogin={state.activeLogin}
                signUpExist={state.signUpExist}
                signUp={signUp}
                login={login}
                instructions={instructions}
                content={content}
                scrollPosition={state.Offset}
                openFooterModal={() => content?.props?.extraLinks ? openFooterModalFun(true) : openFooterLanguageModalFun(true)}
                slideIndex={state.noticeBannerIndex}
            />
        )
    }

    const callbackNoticeBannerIndex = (index) => {
        setState({ noticeBannerIndex: index })
    }
    const renderAnnouncementBanner = (content) => {
        return (
            <>
                {
                    (state.isKeyboardDown || state.isKeyboardDown === undefined || Platform.OS == 'ios') && state.isDescriptionAvailable &&
                    <InstituteAuthNoticeBanner
                        callbackNoticeBannerIndex={callbackNoticeBannerIndex}
                        props={content.props}
                        scrollPosition={state.Offset}
                        data={state.instituteData[content["componentIdentifier"]]} />
                }
            </>

        )
    }

    const loadLoginJson = (config) => (
        config.map(async (item, index) => {
            if (typeof componentMapping[item.type] !== "undefined") {
                if (item.type == "row") {
                    loadLoginJson(item.cols)
                }
                if (item.type == "col" && item.rows?.length > 0) {
                    loadLoginJson(item.rows)
                }
                if (item.type == "col" && item.content) {
                    if (typeof componentMapping[item.content.type] !== "undefined") {
                        let compid = item.content["componentIdentifier"];
                        stateJson.instituteData[compid] = await sduiDataProvider.buildDataSource(item.content)
                        updateState({ instituteData: stateJson.instituteData });
                        if (item.content.type == "auth-notice-banner") {
                            updateState({ isDescriptionAvailable: true });
                        }
                        if (item.content.type == "auth-image") {
                            authImgOverrideInstituteTitle = item?.content?.props?.items?.find(item => item.type === "text").title ?? instituteName;
                        }

                    } else {
                        return null
                    }
                }
            }
        })
    )

    const renderer = (config) => {

        if (!Array.isArray(config)) return null;

        return config.map((item, index) => {
            console.log("item", item);
            const { type, props = {}, cols = [], rows = [], content } = item;
            const scaledStyle = setProvider.mapStyleWithScale(props.style || {});
            const classStyle = props.class ? CommonFontStyles[props.class] || "" : "";
            const updatedProps = { ...props, style: scaledStyle, classStyle: classStyle };
            const key = `${type}-${index}`;
            // Handle 'row'
            if (type === 'row') {
                const { bgimage, tabletBgImage, overlayColor, isScrollable, style } = updatedProps;
                if (JSON.stringify(updatedProps) === '{}' || (JSON.stringify(style) === '{}' && classStyle === "")) {
                    return renderer(cols);
                } else {
                    const Container = isScrollable ? Animated.ScrollView : View;
                    const bgImg = DeviceInfo.isTablet() ? tabletBgImage : bgimage;
                    return (
                        <>
                            {bgImg && (
                                <ImageBackground
                                    style={[StyleSheet.absoluteFill]}
                                    source={{ uri: bgImg }}
                                    resizeMode="cover"
                                />
                            )}
                            {overlayColor && (
                                <View style={[{
                                    backgroundColor: overlayColor,
                                }, StyleSheet.absoluteFill]}>
                                </View>)
                            }
                            <Container
                                key={key}
                                style={[classStyle, style]}
                                bounces={false}
                                contentContainerStyle={isScrollable && { paddingBottom: moderateScale(200, 0.3) }}
                                onScroll={handleScroll}>
                                {renderer(cols)}

                            </Container>
                        </>
                    );
                }
            }

            // Handle 'col'
            if (type === 'col') {
                const { isScrollable, style } = updatedProps;
                const Container = isScrollable ? ScrollView : View;
                if (rows.length > 0) {
                    if (JSON.stringify(updatedProps) === '{}' || (JSON.stringify(style) === '{}' && classStyle === "")) {
                        return renderer(rows)
                    }
                    return (
                        <Container key={key} style={[classStyle, style]}>
                            {renderer(rows)}
                        </Container>
                    );
                }

                // If 'col' has content
                if (content) {
                    console.log("content.type", content.type);

                    const Component = componentMapping[content.type];
                    console.log("component", Component);

                    if (Component) {
                        if (JSON.stringify(updatedProps) === '{}' || (JSON.stringify(style) === '{}' && classStyle === "")) {
                            return <Component {...content} key={key} />;
                        } else {
                            return (
                                <Container key={key} style={[classStyle, style]}>
                                    <Component {...content} key={key} />
                                </Container>
                            )
                        }

                    }
                    // if (content.type === "auth-notice-banner") {
                    //     return renderAnnouncementBanner(content);
                    // }
                    if (content.type === "footer") {
                        console.log("wwwwwwwwwwww");

                        return renderFooter(content);
                    }
                    // if (content.type === "back-navigation") {
                    //     return renderBackNavigation(content);
                    // }
                    if (content.type === "auth-forms") {
                        return renderAuthForm(content);
                    }
                    if (content.type === "auth-image") {
                        return renderTopLogoCoverView(content);
                    }
                    // if (Component) {
                    //     return renderTopLogoCoverView(content);
                    // } else {
                    //     console.log(`⚠️ No component mapped for type: ${content.type}`);
                    //     return null;
                    // }
                }

                return null;
            }

            // If no match, fallback
            console.log(`⚠️ Unknown type encountered: ${type}`);
            return null;
        });
    };


    const processLoginProtocols = (item, index) => {
        if (index == 1) {
            return addORSeparator();
        }
        switch (item.protocol.name) {
            case "Email": {
                return showEmailPassLogin();
            }
            case "Google": {
                return showGoogleSignIn();
            }
            case "Email API": {
                return showEmailPassLogin();
            }
            default: {
                return showOtherProtocolsLogin(item);
            }
        }
    }

    const addORSeparator = () => (
        <View>
            <View style={styles.hrMainContainer} />
            <View style={styles.hrMainView}>
                <View style={styles.hrView}>
                    <View style={styles.hrTextLine}></View>
                    <Text style={[styles.hrText, CommonFontStyles.subTitle3_regular, { fontSize: moderateScale(16) }]}>{translate("OR")}</Text>
                    <View style={styles.hrTextLine}></View>
                </View>
            </View>
        </View>
    )

    const showOtherProtocolsLogin = (item) => (
        <TouchableOpacity activeOpacity={0.8} style={styles.OtherProtocolsLoginbtContainer} onPress={() => onOtherProtocolLoginPress(item)}>
            <Text style={[CommonFontStyles.header1_bold, styles.mainButtonText]}>{item.displayName}</Text>
        </TouchableOpacity>
    )

    const showEmailPassLogin = () => (
        <View style={styles.emailPassLoginView}>
            <View style={[styles.iconInputnew, state.lfEmailInvalid && state.lfEmailTouched && styles.invalidIconInput, !state.lfEmailInvalid && state.lfEmailTouched && styles.validIconInput]}>
                <TextBox
                    autoCapitalize="none"
                    value={state.lfEmailValue}
                    refer={emailRef}
                    onSubmitEditing={() => {
                        if (state.isEmailAvailable) {
                            inputPasswordRef.current.focus()
                        }
                        else {
                            onPressContinueSI()
                        }
                    }}
                    disabled={!isPasswordReseted}
                    blurOnSubmit={false}
                    maxLength={config.emailMax}
                    disableFullscreenUI={true}
                    autoCorrect={false}
                    error={state.lfEmailValue.length > 0 && (state.lfEmailInvalid ? true : false)}
                    errorText={translate("SF_EMAIL_VALIDATION")}
                    keyboardType='email-address'
                    returnKeyType="next"
                    placeholder={translate("LF_EMAIL")}
                    onChangeText={(text) => {
                        updateState({ lfEmailValue: text })
                        // checkEmailValidation(text)
                        if (state.ResetPasswordAlert) {
                            updateState({ ResetPasswordAlert: false })
                        }
                        if (state.isEmailAvailable) {
                            updateState({ isEmailAvailable: false })
                            // performLayoutAnimation()
                        } else {
                            updateState({ isErrorInfoVisible: false })
                            // performLayoutAnimation()
                        }
                        onlfEmailBlur(text);
                    }
                    }
                    underlineColorAndroid="transparent"
                    onFocus={() => {
                        updateState({ lfEmailFocused: true });
                        clearTrigger();
                    }}
                    onBlur={() => {
                        onlfEmailBlur();
                    }}
                />
            </View>

            {state.isEmailAvailable &&
                <><View style={[styles.iconInputnew, state.lfPasswordInvalid && state.lfPasswordTouched && styles.invalidIconInput, !state.lfPasswordInvalid && state.lfPasswordTouched && styles.validIconInput]}>
                    <TextBox
                        autoCapitalize="none"
                        refer={inputPasswordRef}
                        onSubmitEditing={() => { onLoginPress(); }}
                        maxLength={config.passwordMax}
                        disableFullscreenUI={true}
                        autoCorrect={false}
                        returnKeyType="go"
                        placeholder={translate("LF_PASSWORD")}
                        error={state.lfPasswordInvalid && state.lfPasswordTouched ? true : false}
                        errorText={translate("REQUIRE_PASSWORD")}
                        // secureTextEntry={state.lfIsSecure}
                        onChangeText={(text) => {
                            updateState({
                                lfPasswordValue: text,
                                lfPasswordFocused: true
                            });
                            if (text.length > 0) {
                                updateState({ lfPasswordInvalid: false })
                            } else {
                                updateState({ lfPasswordInvalid: true })
                            }
                        }}
                        underlineColorAndroid="transparent"
                        onFocus={() => {
                            updateState({ lfPasswordFocused: true });
                            clearTrigger();
                        }}
                        onBlur={() => {
                            onlfPasswordBlur();
                        }}
                        isSecure={state.lfIsSecure} />
                </View>
                    <View
                        activeOpacity={0.8}
                        style={styles.fpContainer}
                    >
                        <TouchableOpacity
                            onPress={forgotPassword}
                        >
                            <Text style={[styles.otherButtonFp, CommonFontStyles.subTitle1_bold]}>{translate("LF_FP")}</Text>
                        </TouchableOpacity>
                    </View></>}
            {
                state.isErrorInfoVisible && !state.isEmailAvailable &&
                <LoginInfoComponent
                    error={state.isErrorType}
                    title={state.errorInfoText} />
            }
            {
                !state.ResetPasswordAlert &&
                <TouchableOpacity
                    disabled={((state.lfEmailValue.length == 0 || state.lfEmailInvalid) ||
                        (state.isEmailAvailable && state.lfPasswordValue.length < 1))
                        ? true : false}
                    activeOpacity={0.8}
                    style={[CommonFontStyles.header1_bold,
                    styles.mainButtonContainerFP,
                    {
                        backgroundColor: ((state.lfEmailValue.length == 0 || state.lfEmailInvalid) ||
                            (state.isEmailAvailable && state.lfPasswordValue.length < 1))
                            ? EStyleSheet.value("$skyBlue") : EStyleSheet.value("$primary")
                    }]}
                    onPress={
                        state.isEmailAvailable ? onLoginPress
                            : onPressContinueSI
                    }>

                    {
                        state.isLoadingSignin ?
                            <ActivityIndicator style={styles.mainButtonTextSign} size={activityIndicatorSize} color={EStyleSheet.value('$white')} />
                            :
                            <Text style={[CommonFontStyles.header1_bold, styles.mainButtonTextSign]}>{state.isEmailAvailable ? translate("LF_SIGNIN") : translate("CONTINUE")}</Text>
                    }
                </TouchableOpacity>

            }
            {state.ResetPasswordAlert &&
                <View style={styles.otherButtonContainerReset}>
                    <View style={{ flex: 1 }}>
                        <TouchableOpacity
                            activeOpacity={0.8}
                            style={styles.cancel}
                            onPress={() => {
                                updateState({ isResendLink: false })
                                isPasswordResetedLogin = false;
                                updateState({ counter: 60 })
                                clearInterval(state.timer);
                                login()
                            }}>
                            <Text style={[CommonFontStyles.header2_semiBold, styles.otherButtonCancel]}>{translate("BACK")}</Text>
                        </TouchableOpacity>
                    </View>
                    <View style={{ flex: 1 }}>
                        <TouchableOpacity
                            disabled={isPasswordResetedLogin}
                            activeOpacity={0.8}
                            style={[isPasswordResetedLogin ? styles.submitButtonFPContainerdisabled : styles.submitButtonFPContainer]}
                            onPress={() => { onResetPress(true) }}>
                            {
                                state.isFPLoading ?
                                    <ActivityIndicator size={activityIndicatorSize} color={EStyleSheet.value('$white')} />
                                    :
                                    <Text style={[CommonFontStyles.header1_bold, styles.submitButtonTextFB]}>{state.isResendLink ? translate("FP_RESEND") : translate("SET_PASSWORD_RESET")}</Text>
                            }

                        </TouchableOpacity>
                        {
                            isPasswordResetedLogin &&
                            <Text style={[CommonFontStyles.body1, {
                                color: EStyleSheet.value('$scarlet'), marginTop: moderateScale(6)
                            }]}>{translate("TRY_AGAIN_COUNTER", { counter: state.counter })}</Text>
                        }
                    </View>
                </View>
            }
        </View>
    )

    const showGoogleSignIn = () => (
        <TouchableOpacity activeOpacity={0.8} onPress={signInWithGoogle} style={styles.googleMainContainer}>
            <Image
                style={styles.googleImage}
                source={imageJson.google_icon} />
            <Text style={[CommonFontStyles.header1_bold, styles.googleText]}>{translate("LOGIN_USING_GMAIL")}</Text>
        </TouchableOpacity>
    )

    const showTooltip = () => {
        updateState({ regDomainModal: true })
    }

    // to open link outside webview 
    const onMyLOFTMessage = (event) => {
        if (event && event.nativeEvent && event.nativeEvent.data) {
            var highJson = JSON.parse(event.nativeEvent.data);
            if ('object' == typeof highJson && highJson.external_url_open) {
                // proceed with URL open request
                if (connection.isConnectedFun()) {
                    Linking.openURL(highJson.external_url_open);
                }
                else {
                    let props = {
                        type1: toastProvider.TOAST_ERROR,
                        title1: translate("PLEASE_CONNECT")
                    }
                    toastProvider.show(props);
                }
            }
        }
    }

    //to sign in with google
    const signInWithGoogle = async () => {
        try {
            await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
            const userInfo = await GoogleSignin.signIn();
            var tempJson = {};
            tempJson["emailId"] = userInfo.data.user.email;
            tempJson["idToken"] = userInfo.data.idToken;
            googleCancelFlow = false;
            loginWithGoogleGraph(tempJson);
            await GoogleSignin.revokeAccess();
            await GoogleSignin.signOut();
        } catch (error) {
            let errorJson = {
                "errorCode": error.code,
            }
            if (error.code === statusCodes.SIGN_IN_CANCELLED) {
                // user cancelled the login flow
                errorJson["msg"] = "Sign in with google was interrupted";
            } else if (error.code === statusCodes.IN_PROGRESS) {
                // operation (f.e. sign in) is in progress already
                errorJson["msg"] = "Sign in with google is already in progress";
            } else if (error.code === statusCodes.PLAY_SERVICES_NOT_AVAILABLE) {
                // play services not available or outdated
                errorJson["msg"] = "Google play services are missing from your device or they are outdated";
            } else {
                googleCancelFlow = true;
                // some other error happened
                errorJson["msg"] = "Error occurred while signing in with Google, please sign in again";
            }
            setTimeout(() => {
                let props = {
                    type1: toastProvider.TOAST_ERROR,
                    title1: errorJson["msg"]
                }
                toastProvider.show(props);
            }, 500);
            logLoginEvent(errorJson, "Google", false)
            // console.log("error occured while signing in with google");
            // console.log(error);
        }
    };

    //when login form email field gets blured(unfocused)
    const onlfEmailBlur = (props) => {
        return new Promise((resolve, reject) => {
            var email
            if (props) {
                email = props;
            }
            else {
                email = state.lfEmailValue;
                // updateState({ lfEmailTouched: true, lfEmailFocused: false });
            }
            if (config.emailRegex.test(email) && email.length < config.emailMax) {
                updateState({ lfEmailInvalid: false }, () => {
                    if (props) {
                        // updateState({ lfEmailTouched: true, lfEmailFocused: false });
                    }
                    resolve();
                });
            } else {
                updateState({ lfEmailInvalid: true }, () => {
                    resolve();
                });
            }
        });
    }

    const checkEmailValidation = (text) => {
        return new Promise((resolve, reject) => {
            // console.log("blur")
            var email = text;
            if (config.emailRegex.test(email) && email.length < config.emailMax) {
                updateState({ lfEmailInvalid: false }, () => {
                    updateState({ lfEmailTouched: true, lfEmailFocused: false });
                    resolve();
                });
            }
            else {
                updateState({ lfEmailInvalid: true }, () => {
                    resolve();
                });
            }
        });
    }

    //when login form password field gets blured(unfocused)
    const onlfPasswordBlur = () => {
        return new Promise((resolve, reject) => {
            updateState({ lfPasswordTouched: true, lfPasswordFocused: false });
            var password = state.lfPasswordValue;
            if (password.length > 0) {
                updateState({ lfPasswordInvalid: false, lfPasswordDrupalValidator: false });
                resolve();
            } else {
                updateState({ lfPasswordInvalid: true, lfPasswordDrupalValidator: true });
                resolve();
            }
        });
    }

    //when forgot password form email field gets blured(unfocused)
    const onfpEmailBlur = (props) => {
        return new Promise((resolve, reject) => {
            var email;
            if (props) {
                email = props
            } else {
                email = state.fpEmailValue
                updateState({ fpEmailTouched: true, fpEmailFocused: false });
            }
            if (config.emailRegex.test(email) && email.length < config.emailMax) {
                updateState({ fpEmailInvalid: false }, () => {
                    if (props) {
                        updateState({ fpEmailTouched: true, fpEmailFocused: false });
                    }
                    resolve();
                });
            }
            else {
                updateState({ fpEmailInvalid: true }, () => {
                    resolve();
                });
            }
        });
    }

    //when signup form fullname field gets blured(unfocused)
    const onsfFullNameBlur = () => {
        return new Promise((resolve, reject) => {
            updateState({ sfFullNameTouched: true, sfFullNameFocused: false });
            var firstName = state.sfFullNameValue;
            var regFirstName = config.fullNameRegex;
            if (firstName && firstName.trim() && regFirstName.test(firstName) && firstName.length < config.fullNameMax) {
                updateState({ sfFullNameInvalid: false }, () => {
                    resolve();
                });
            }
            else {
                updateState({ sfFullNameInvalid: true }, () => {
                    resolve();
                });
            }
        });
    }


    //when signup form ID card no field gets blured(unfocused)
    const onsfLibCardNoBlur = () => {
        return new Promise((resolve, reject) => {
            updateState({ sfLibCardNoTouched: true, sfLibCardNoFocused: false });
            var libCardNo = state.sfLibCardNoValue;
            if (libCardNo && libCardNo.trim() && libCardNo.length < config.LibCardNoMax) {
                updateState({ sfLibCardNoInvalid: false }, () => {
                    resolve();
                });
            }
            else {
                updateState({ sfLibCardNoInvalid: true }, () => {
                    resolve();
                });
            }
        });
    }

    //when signup form email field gets blured(unfocused)
    const onsfEmailBlur = () => {
        return new Promise((resolve, reject) => {
            updateState({ sfEmailTouched: true, sfEmailFocused: false });
            var email = state.sfEmailValue;
            if (config.emailRegex.test(email) && email.length < config.emailMax) {
                var emailDomain = email.split("@").pop();
                if (regDomains && regDomains.length != 0) {
                    if (regDomains.includes(emailDomain.toLowerCase())) {
                        updateState({ sfEmailInvalid: false, sfregDomainInvalid: false }, () => {
                            resolve();
                        });
                    }
                    else {
                        updateState({ sfEmailInvalid: true, sfregDomainInvalid: true }, () => {
                            resolve();
                        });
                    }
                }
                else {
                    updateState({ sfEmailInvalid: false, sfregDomainInvalid: false }, () => {
                        resolve();
                    });
                }
            }
            else {
                updateState({ sfEmailInvalid: true, sfregDomainInvalid: false }, () => {
                    resolve();
                });
            }
        });
    }

    const checkSignupEmailVal = (text) => {
        return new Promise((resolve, reject) => {
            // updateState({ sfEmailTouched: false, sfEmailFocused: true });
            var email = text;
            if (config.emailRegex.test(email) && email.length < config.emailMax) {
                var emailDomain = email.split("@").pop();
                if (regDomains && regDomains.length != 0) {
                    if (regDomains.includes(emailDomain.toLowerCase())) {
                        updateState({ sfEmailInvalid: false, sfregDomainInvalid: false }, () => {
                            updateState({ sfEmailTouched: true, sfEmailFocused: false });
                            resolve();
                        });
                    }
                    else {
                        updateState({ sfEmailInvalid: true, sfregDomainInvalid: true }, () => {
                            resolve();
                        });
                    }
                }
                else {
                    updateState({ sfEmailInvalid: false, sfregDomainInvalid: false }, () => {
                        updateState({ sfEmailTouched: true, sfEmailFocused: false });
                        resolve();
                    });
                }
            }
            else {
                updateState({ sfEmailInvalid: true, sfregDomainInvalid: false }, () => {
                    resolve();
                });
            }
        });
    }

    //when signup form password field gets blured(unfocused)
    const onsfPasswordBlur = (props) => {
        return new Promise((resolve, reject) => {
            updateState({ sfPasswordTouched: true, sfPasswordFocused: false });
            var password;
            if (props) {
                password = props
            } else {
                password = state.sfPasswordValue;
            }

            var passRegex = config.passwordRegex;
            if (password.length > 7) {
                if (passRegex.test(password) && password.length < config.passwordMax) {
                    updateState({ sfPasswordInvalid: false, sfPasswordDrupalValidator: false }, () => {
                        resolve();
                    });
                }
                else {
                    updateState({ sfPasswordInvalid: true, sfPasswordDrupalValidator: true }, () => {
                        resolve();
                    });
                }
            } else {
                if (passRegex.test(password)) {
                    updateState({ sfPasswordInvalid: true, sfPasswordDrupalValidator: false }, () => {
                        resolve();
                    });
                }
                else {
                    updateState({ sfPasswordInvalid: true, sfPasswordDrupalValidator: true }, () => {
                        resolve();
                    });
                }
            }
        });
    }

    //gets called from select university screen to set university
    const setUniversity = (uniName, uniId) => {
        updateState({ sfUniversityTouched: true });
        if (uniName) {
            updateState({ sfUniversityInvalid: false, sfUniversityID: uniId });
        }
    }

    //gets called when all process related to login/signup finishes. (to navigate to home screen)

    const goToNextPage = () => {
        const { dispatch } = props.navigation;
        AsyncStorage.setItem("isLoggedIn", "true");
        varProvider.loginFlag = true;
        varProvider.justLoggedIn = true;
        if (varProvider.autoRedirectURL) { //prefix case
            varProvider.deepLinkUrl = varProvider.autoRedirectURL;
        }
        if (state.emailValue != lastEmailId) {
            AsyncStorage.multiRemove(["onlyWifi"]).then(() => {
            }).catch((error) => {
                // console.log('wifi error:-->',error);
            });
        }
        dispatch(
            StackActions.replace('MainApp')
        );
        apiProvider.initToken();
    }

    //when clicked on sign in button
    const onLoginPress = () => {
        if (state.lfEmailFocused || state.lfPasswordFocused) {
            onlfEmailBlur().then(() => {
                onlfPasswordBlur().then(() => {
                    lfvalidationProcess();
                });
            })
        }
        else {
            lfvalidationProcess();
        }
    }

    const validateEmail = () => {
        if (state.lfEmailInvalid) {
            if (state.lfEmailInvalid) {
                updateState({ lfEmailTouched: true, lfEmailInvalid: true });
            }
        }
        else {
            if (connection.isConnectedFun()) {
                updateState({ isLoadingSignin: true })
                checkUserAvailability()
            } else {
                let props = {
                    type1: toastProvider.TOAST_ERROR,
                    title1: translate("PLEASE_CONNECT")
                }
                toastProvider.show(props);
            }
        }
    }

    const onPressContinueSI = async () => {
        email.blur()
        if (state.lfEmailFocused) {
            onlfEmailBlur().then(() => {
                validateEmail();
            })
        }
        else {
            validateEmail();
        }
    }


    const onOtherProtocolLoginPress = (item) => {
        logScreenViewEvent(screenNames.OtherSignInProtocol, screenNames.Login);
        clearTrigger();
        navigation.navigate('OtherSignInProtocol', { "callBackLogin": callBackLogin.bind(this), "authId": item.id });
    }

    const callBackLogin = (authToken) => {
        loginWithOtherProtocols(authToken)
    }

    //check validation of all fields of login form and show appropriate message
    const lfvalidationProcess = () => {
        if (state.lfEmailInvalid || state.lfPasswordInvalid) {
            if (state.lfEmailInvalid) {
                updateState({ lfEmailTouched: true, lfEmailInvalid: true });
            }
            if (state.lfPasswordInvalid) {
                updateState({ lfPasswordTouched: true, lfPasswordInvalid: true });
            }
        }
        else {
            if (connection.isConnectedFun()) {
                encryptPassword("lf");
            } else {
                let props = {
                    type1: toastProvider.TOAST_ERROR,
                    title1: translate("PLEASE_CONNECT")
                }
                toastProvider.show(props);
            }
        }
        if (inputPasswordRef.current) {
            inputPasswordRef.current.blur();
        }
        // for (var key in refs) {

        // }
    }

    // to delete all kind of storages like sqlite tables, local storage, global variables, cookies in case it was failed while logout
    const clearSqliteTables = (clearAllCookies) => {
        var tables = [];
        setProvider.deleteDataAllTable(tables);
        AsyncStorage.multiGet(["onlyWifi", "email", "isVPNLogged", "isFirstTime", "onBoardingGuideState", "OnBoardingJson", "profilingTimeStamp", "vpnDefaultStatus", "blackListedAccessDomain"]).then((data) => {
            var onlyWifi = data[0][1] ? data[0][1] : "";
            var email = data[1][1] ? data[1][1] : "";
            var isVPNLogged = data[2][1] ? data[2][1] : "";
            var isFirstTime = data[3][1] ? data[3][1] : "";
            var intractiveGuide = data[5][1] ? data[5][1] : "";
            var profilingTimeStamp = data[6][1] ? data[6][1] : "";
            var vpnDefaultStatus = data[7][1] && email && email !== state.emailValue ? null : data[7][1];
            var blackListedAccessDomain = data[8][1] ? data[8][1] : "";
            if (!data[4][1] && email && email === state.emailValue) {
                // to migrate the exsisting user guide state to the new state persistant guide state
                migrateUserGuide(email);
            }
            else {
                // check the current user guide , if not found then add the new user guide with initial state
                processGuideState(data[4][1]);
            }
            if (vpnDefaultStatus && email && email !== state.emailValue) {
                // console.log('vpnDefaultStatus inside====');
                AsyncStorage.removeItem('vpnDefaultStatus');
            }
            AsyncStorage.clear().then(() => {
                AsyncStorage.multiSet([
                    ["onlyWifi", onlyWifi],
                    ["email", email],
                    ["isVPNLogged", isVPNLogged],
                    ["isFirstTime", isFirstTime],
                    ["onBoardingGuideState", onBoardingGuideState],
                    ["OnBoardingJson", intractiveGuide],
                    ["profilingTimeStamp", profilingTimeStamp],
                    ['vpnDefaultStatus', vpnDefaultStatus],
                    ["blackListedAccessDomain", blackListedAccessDomain]
                ]).catch((error) => {
                    // console.log('multiSet error:--->',error);
                });
            })
            // console.log('vpnDefaultStatus:=====>',vpnDefaultStatus,email,state.emailValue);
        });
        storageProvider.getItem("networkDNS").then((netDNS) => {
            storageProvider.clearItems();
            setTimeout(() => {
                storageProvider.setItem("networkDNS", netDNS);
            }, 500);
        });
        varProvider.isSettingsTabChanged = true;
        if (Platform.OS == "ios") {
            SearchIndexManager.removeAllIndices();
            if (clearAllCookies)
                NativeReachabilityModule.clearWebCache();
        } else {
            if (clearAllCookies)
                ArticleModule.clearAllCookies();
        }
    }

    // to mirgrate user guide implementation
    const migrateUserGuide = (email) => {
        AsyncStorage.multiGet(["isHomeGuideShown", "iseResourcesGuideShown", "isCollectionsGuideShown", "isSettingsGuideShown", "isArticleViewGuideShown", "isBrowserViewGuideShown"]).then((value) => {
            var isHomeGuideShown = value[0][1] ? value[0][1] : "";
            var iseResourcesGuideShown = value[1][1] ? value[1][1] : "";
            var isCollectionsGuideShown = value[2][1] ? value[2][1] : "";
            var isSettingsGuideShown = value[3][1] ? value[3][1] : "";
            var isArticleViewGuideShown = value[4][1] ? value[4][1] : "";
            var isBrowserViewGuideShown = value[5][1] ? value[5][1] : "";
            var tempJson = {
                email: email,
                isHomeGuideShown: isHomeGuideShown,
                iseResourcesGuideShown: iseResourcesGuideShown,
                isCollectionsGuideShown: isCollectionsGuideShown,
                isSettingsGuideShown: isSettingsGuideShown,
                isArticleViewGuideShown: isArticleViewGuideShown,
                isBrowserViewGuideShown: isBrowserViewGuideShown,
            }
            tempGuideState = JSON.stringify([tempJson]);
        })
    }

    const processGuideState = (data) => {
        var userNotFound;
        var parsedJson;
        var tempJson = {
            email: state.emailValue,
            isHomeGuideShown: "",
            iseResourcesGuideShown: "",
            isCollectionsGuideShown: "",
            isSettingsGuideShown: "",
            isArticleViewGuideShown: "",
            isBrowserViewGuideShown: "",
        }
        onBoardingGuideState = data ? data : onBoardingGuideState;
        tempGuideState = onBoardingGuideState;
        if (tempGuideState) {
            parsedJson = JSON.parse(tempGuideState);
            for (var i = 0; i < parsedJson.length; i++) {
                if (parsedJson[i].email == state.emailValue) {
                    userNotFound = true;
                    break;
                }
                else {
                    userNotFound = false;
                }
            }
            if (!userNotFound) {
                parsedJson.push(tempJson)
                tempGuideState = JSON.stringify(parsedJson)
            }
        }
        else {
            tempGuideState = JSON.stringify([tempJson])
        }
    }

    const logLoginEvent = (data, source, isGraphError) => {
        let LoginUpdateJson = {
            "errorCode": isGraphError ? (data ? data["errorCode"] : "SOMETHING_WENT_WRONG") : data["errorCode"],
            "errorMessage": isGraphError ? (data ? data["msg"] : "Something went wrong") : data["msg"],
            "isGraphError": isGraphError.toString(),
            "isSuccess": isGraphError ? (data ? data["success"].toString() : "false") : "false",
            "Source": source,
        };
        const LoginPostHogJson = {
            "isSuccess": isGraphError ? (data ? data["success"] : false) : false,
            "type": source,
        };

        if (!data.success) {
            Object.assign(LoginPostHogJson, {
                "errorCode": isGraphError ? (data ? data["errorCode"] : "SOMETHING_WENT_WRONG") : data["errorCode"],
                "errorMsg": isGraphError ? (data ? data["msg"] : "Something went wrong") : data["msg"],
            });
        }
        // console.log('login API data', data);
        if (!LoginPostHogJson.isSuccess) {
            if (source === "SSO") {
                errorCode.current = TriggerKeys.SSOAuthFailed;
            } else if (data["errorCode"] === "AUTH_INVALID_USER_PASSWORD") {
                errorCode.current = TriggerKeys.PasswordNotMatch;
            } else {
                if (!googleCancelFlow) {
                    errorCode.current = TriggerKeys.GenericError;
                }
            }

            setTimeout(() => {
                triggerAIChatBotFun({ errorCode: errorCode.current, AuthType: otherProtocols, screenNames: screenNames.Login })
            }, 3000);
        }
        analyticsProvider.logAnalyticsJson("LoginEvent", LoginUpdateJson);
        analyticsProvider.logPosthogAnalyticsJson(posthogEvents.SignIn, LoginPostHogJson);
        varProvider.lastTabName = screenNames.Login;
    }

    const logSignUpEvent = (data, source, isGraphError) => {
        let SignUpUpdateJson = {
            "errorCode": isGraphError ? (data ? data["errorCode"] : "SOMETHING_WENT_WRONG") : data["errorCode"],
            "errorMessage": isGraphError ? (data ? data["msg"] : "Something went wrong") : data["msg"],
            "isGraphError": isGraphError.toString(),
            "isSuccess": isGraphError ? (data ? data["success"].toString() : "false") : "false",
            "Source": source,
        };
        let SignUpPostHogJson = {};
        if (data && data["success"]) {
            SignUpPostHogJson = {
                "isSuccess": isGraphError ? (data ? data["success"] : false) : false,
                "type": source,
            };
        } else {
            SignUpPostHogJson = {
                "errorCode": isGraphError ? (data ? data["errorCode"] : "SOMETHING_WENT_WRONG") : data["errorCode"],
                "errorMsg": isGraphError ? (data ? data["msg"] : "Something went wrong") : data["msg"],
                "isSuccess": isGraphError ? (data ? data["success"] : false) : false,
                "type": source,
            };
        }
        analyticsProvider.logAnalyticsJson("SignUpEvent", SignUpUpdateJson)
        analyticsProvider.logPosthogAnalyticsJson(posthogEvents.SignUp, SignUpPostHogJson)
        varProvider.lastTabName = screenNames.Login;
    }

    // to encrypt password before making api call
    const encryptPassword = (form) => {
        var tempPublicKey = config.mftPubKey;
        RSA.encrypt(form == "lf" ? state.lfPasswordValue : state.sfPasswordValue, tempPublicKey).then(encodedMessage => {
            if (form == "lf") {
                loginApp(encodedMessage);
            }
            else {
                signupApp(encodedMessage);
            }
        }).catch((err) => {
            let props = {
                type1: toastProvider.TOAST_ERROR,
                title1: translate("REQUEST_FAILED")
            }
            toastProvider.show(props);
        });
    }

    //api call for login
    const loginApp = (encodedMessage) => {
        updateState({ emailValue: state.lfEmailValue, authLoading: true });
        clearSqliteTables(true);
        var graphQuery = `mutation login($email: String!, $password: String!, $instituteId: ID, $version: String, $apiAuth: Boolean){
      login(email:$email, password:$password, instituteId: $instituteId, version: $version, apiAuth: $apiAuth){
        token 
        success
        showCustomMessage
        showCustomMessageByThreshold
        status
        statusByThreshold
        user{
          id
          email
          verifyEmail
          usagePolicyAcceptDate
          associatedAccount{
            id
            allowedSwitch
            privacyPolicyAcceptDate
            tosAcceptDate
          }
          institute{
            id
            usagePolicy
            usagePolicyDate
          }
        }
        msg
        msgId
      }
    }`;
        var graphHeader = {};
        var graphData = {
            "email": state.lfEmailValue,
            "password": encodedMessage,
            "instituteId": varProvider.instituteId,
            "version": "v2",
        };
        if (isEmailApi.current) {
            graphData["apiAuth"] = true;
        }
        var otherData = {};

        apiProvider.executeMutation(graphQuery, graphHeader, graphData, otherData, false, false).then(async result => {
            // console.log(result);
            let tempResJson = {
                "errorCode": result["data"]["login"]["msgId"],
                "msg": result["data"]["login"]["msg"],
                "success": result["data"]["login"]["success"]
            }
            let webHookJson = []
            if ((result["data"]["login"]["showCustomMessage"] && result["data"]["login"]["status"]) != null) {
                webHookJson.push(
                    {
                        "type": "Normal",
                        "showCustomMessage": result["data"]["login"]["showCustomMessage"],
                        "status": result["data"]["login"]["status"]
                    })
            }
            if ((result["data"]["login"]["showCustomMessageByThreshold"] && result["data"]["login"]["statusByThreshold"]) != null) {
                webHookJson.push(
                    {
                        "type": "Threshold",
                        "showCustomMessage": result["data"]["login"]["showCustomMessageByThreshold"],
                        "status": result["data"]["login"]["statusByThreshold"]
                    })
            }
            varProvider.webHookJson = webHookJson
            authSuccess(result, "login");
            logLoginEvent(tempResJson, isEmailApi.current ? "EmailAPI" : "EmailPassword", true)
        }).catch(error => {
            // console.log(error);
            logLoginEvent(false, isEmailApi.current ? "EmailAPI" : "EmailPassword", true)
            updateState({ authLoading: false });
            let props = {
                type1: toastProvider.TOAST_ERROR,
                title1: translate("REQUEST_FAILED")
            }
            toastProvider.show(props);
        });
    }

    // api to check if user exists

    const checkUserAvailability = () => {
        var graphQuery = `mutation($email: String!, $instituteId: ID!, $apiAuth: Boolean) {
                        verifyLogin(email: $email, instituteId: $instituteId, apiAuth: $apiAuth) {
                            success
                            msgId
                            msg
                        }
                    }`;
        var graphHeader = {};
        var graphData = {
            "email": state.lfEmailValue,
            "instituteId": varProvider.instituteId
        };
        if (isEmailApi.current) {
            graphData["apiAuth"] = true
        }
        var otherData = {};
        apiProvider.executeMutation(graphQuery, graphHeader, graphData, otherData, false, false)
            .then(result => {
                let tempResJson = {
                    "msg": result["data"]["verifyLogin"]["msg"],
                    "success": result["data"]["verifyLogin"]["success"],
                    "msgId": result["data"]["verifyLogin"]["msgId"]
                }
                let triggerChatBot = false;
                if (tempResJson.success == true && (tempResJson.msgId == 'AUTH_USER_FOUND_PASSWORD_SET' || tempResJson.msgId == 'API_AUTH_VERIFY_SUCCESSFUL')) {
                    updateState({ isEmailAvailable: true })
                    performLayoutAnimation();
                    inputPassword.current.focus();
                } else if (tempResJson.msgId === "AUTH_NO_USER_FOUND") {
                    updateState({ isErrorType: true, isErrorInfoVisible: true, errorInfoText: translate("ACCOUNT_NOT_AVAILABLE") })
                    performLayoutAnimation();
                    triggerChatBot = true;
                } else if (tempResJson.msgId === "AUTH_USER_FOUND_PASSWORD_NOT_SET") {
                    updateState({ isErrorType: true, isErrorInfoVisible: true, errorInfoText: translate("PASSWORD_NOT_SET"), ResetPasswordAlert: true })
                    performLayoutAnimation();
                } else if (tempResJson.msgId === "API_AUTH_VERIFY_FAILED") {
                    updateState({ isErrorType: true, isErrorInfoVisible: true, errorInfoText: tempResJson.msg ? tempResJson.msg : translate("ACCOUNT_NOT_AVAILABLE") })
                    performLayoutAnimation();
                    triggerChatBot = true;
                }
                else {
                    updateState({ isErrorType: true, isErrorInfoVisible: true, errorInfoText: tempResJson.msg })
                    performLayoutAnimation();
                    triggerChatBot = true;
                }
                updateState({ isLoadingSignin: false });
                if (triggerChatBot) {
                    triggerAIChatBotFun({ errorCode: TriggerKeys.AccountNotFound, signUpExist: state.signUpExist, AuthType: otherProtocols, screenNames: screenNames.Login })
                }
            }).catch(error => {
                // console.log("error", error);
                triggerAIChatBotFun({ errorCode: TriggerKeys.AccountNotFound, signUpExist: state.signUpExist, AuthType: otherProtocols, screenNames: screenNames.Login })
                updateState({ isLoadingSignin: false })
            });
    }

    // api call for login with sso 
    const loginWithOtherProtocols = (authToken) => {
        updateState({ authLoading: true });
        clearSqliteTables(false);

        var graphQuery = `mutation loginwithSSOCode($ssoToken: String!){
      loginwithSSOCode(ssoToken: $ssoToken){
        token 
        showCustomMessage
        showCustomMessageByThreshold
        status
        statusByThreshold
        success
        user{
          id
          email
          verifyEmail
          usagePolicyAcceptDate
          associatedAccount{
            id
            allowedSwitch
            privacyPolicyAcceptDate
            tosAcceptDate
          }
          institute{
            id
            usagePolicy
            usagePolicyDate
          }
        }
        msg
        msgId
      }
    }`;
        var graphHeader = {};
        var graphData = {
            "ssoToken": authToken
        };
        var otherData = {};

        apiProvider.executeMutation(graphQuery, graphHeader, graphData, otherData, false, false).then(result => {
            let tempResJson = {
                "errorCode": result["data"]["loginwithSSOCode"]["msgId"],
                "msg": result["data"]["loginwithSSOCode"]["msg"],
                "success": result["data"]["loginwithSSOCode"]["success"]
            }
            if (!tempResJson["success"]) {
                if (Platform.OS == "android") {
                    ArticleModule.clearAllCookies();
                } else {
                    NativeReachabilityModule.clearWebCache();
                }
            }
            let webHookJson = []
            if ((result["data"]["loginwithSSOCode"]["showCustomMessage"] && result["data"]["loginwithSSOCode"]["status"]) != null) {
                webHookJson.push(
                    {
                        "type": "Normal",
                        "showCustomMessage": result["data"]["loginwithSSOCode"]["showCustomMessage"],
                        "status": result["data"]["loginwithSSOCode"]["status"]
                    })
            }
            if ((result["data"]["loginwithSSOCode"]["showCustomMessageByThreshold"] && result["data"]["loginwithSSOCode"]["statusByThreshold"]) != null) {
                webHookJson.push(
                    {
                        "type": "Threshold",
                        "showCustomMessage": result["data"]["loginwithSSOCode"]["showCustomMessageByThreshold"],
                        "status": result["data"]["loginwithSSOCode"]["statusByThreshold"]
                    })
            }
            varProvider.webHookJson = webHookJson
            authSuccess(result, "loginwithSSOCode");
            logLoginEvent(tempResJson, "SSO", true)
        }).catch(error => {
            if (Platform.OS == "android") {
                ArticleModule.clearAllCookies();
            } else {
                NativeReachabilityModule.clearWebCache();
            }
            logLoginEvent(false, "SSO", true)
            updateState({ authLoading: false });
            let props = {
                type1: toastProvider.TOAST_ERROR,
                title1: translate("REQUEST_FAILED")
            }
            toastProvider.show(props);
        });
    }

    //api call for login with google
    const loginWithGoogleGraph = (tempJson) => {
        updateState({ emailValue: tempJson.emailId, authLoading: true });
        clearSqliteTables(true);

        var graphQuery = `mutation loginwithGoogle($idToken: String!, $instituteId: ID){
      loginwithGoogle(idToken: $idToken, instituteId: $instituteId){
        token 
        success
        showCustomMessage
        showCustomMessageByThreshold
        status
        statusByThreshold
        user{
          id
          email
          verifyEmail
          usagePolicyAcceptDate
          associatedAccount{
            id
            allowedSwitch
            privacyPolicyAcceptDate
            tosAcceptDate
          }
          institute{
            id
            usagePolicy
            usagePolicyDate
          }
        }
        msg
        msgId
      }
    }`;
        var graphHeader = {};
        var graphData = {
            "idToken": tempJson.idToken,
            "instituteId": varProvider.instituteId
        };
        var otherData = {};

        apiProvider.executeMutation(graphQuery, graphHeader, graphData, otherData, false, false).then(result => {
            let tempResJson = {
                "errorCode": result["data"]["loginwithGoogle"]["msgId"],
                "msg": result["data"]["loginwithGoogle"]["msg"],
                "success": result["data"]["loginwithGoogle"]["success"]
            }
            let webHookJson = []
            if ((result["data"]["loginwithGoogle"]["showCustomMessage"] && result["data"]["loginwithGoogle"]["status"]) != null) {
                webHookJson.push(
                    {
                        "type": "Normal",
                        "showCustomMessage": result["data"]["loginwithGoogle"]["showCustomMessage"],
                        "status": result["data"]["loginwithGoogle"]["status"]
                    })
            }
            if ((result["data"]["loginwithGoogle"]["showCustomMessageByThreshold"] && result["data"]["loginwithGoogle"]["statusByThreshold"]) != null) {
                webHookJson.push(
                    {
                        "type": "Threshold",
                        "showCustomMessage": result["data"]["loginwithGoogle"]["showCustomMessageByThreshold"],
                        "status": result["data"]["loginwithGoogle"]["statusByThreshold"]
                    })
            }
            varProvider.webHookJson = webHookJson
            authSuccess(result, "loginwithGoogle");
            logLoginEvent(tempResJson, "Google", true)
        }).catch(error => {
            // console.log(error);
            logLoginEvent(false, "Google", true)
            updateState({ authLoading: false });
            let props = {
                type1: toastProvider.TOAST_ERROR,
                title1: translate("REQUEST_FAILED")
            }
            toastProvider.show(props);
        });
    }

    const authSuccess = (result, authMethod, rsaToken, autoLoginType) => {
        if (result["data"][authMethod]["success"]) {
            AsyncStorage.multiSet([
                ["onBoardingGuideState", tempGuideState],
            ]);
            var token = result["data"][authMethod]["token"];
            var accountId = result["data"][authMethod]["user"]["associatedAccount"]["id"];
            var emailId = result["data"][authMethod]["user"]["email"];
            var verifyEmail = result["data"][authMethod]["user"]["verifyEmail"];
            var userId = result["data"][authMethod]["user"]["id"];
            var usagePolicy = result["data"][authMethod]["user"]["institute"]["usagePolicy"];
            usagePolicyDate = result["data"][authMethod]["user"]["institute"]["usagePolicyDate"];
            privacyPolicyAcceptDate = result["data"][authMethod]["user"]["associatedAccount"]["privacyPolicyAcceptDate"];
            termsOfServiceAcceptDate = result["data"][authMethod]["user"]["associatedAccount"]["tosAcceptDate"];
            var allowedSwitch = result["data"][authMethod]["user"]["associatedAccount"]["allowedSwitch"];
            usagePolicyAcceptDate = result["data"][authMethod]["user"]["usagePolicyAcceptDate"];
            storageProvider.setItem("token", token);
            apiProvider.setTokenInCookie(token);
            varProvider.lastToken = token;
            AsyncStorage.setItem("email", emailId ? emailId : "")
            AsyncStorage.setItem("accountId", accountId ? accountId : "");
            AsyncStorage.setItem("userId", userId ? userId : "");
            AsyncStorage.setItem("insUsagePolicy", usagePolicy ? usagePolicy : "");
            AsyncStorage.setItem("insUsagePolicyDate", usagePolicyDate ? usagePolicyDate : "");
            AsyncStorage.setItem("privacyPolicyAcceptDate", privacyPolicyAcceptDate ? privacyPolicyAcceptDate : "");
            AsyncStorage.setItem("termsOfServiceAcceptDate", termsOfServiceAcceptDate ? termsOfServiceAcceptDate : "");
            AsyncStorage.setItem("allowedSwitch", allowedSwitch ? allowedSwitch : "");
            AsyncStorage.setItem("usagePolicyAcceptDate", usagePolicyAcceptDate ? usagePolicyAcceptDate : "");
            AsyncStorage.setItem("isFirstLoggedIn", "true");
            RefinerProvider.TrackNewSessionEvent();

            insProvider.getUserProfile().then(async () => {
                if (verifyEmail) {
                    const tokenInfo = conProvider.parseJwt(token);
                    let userCatDetails = JSON.parse(varProvider.userCategory);
                    userCatDetails = userCatDetails.map((ele) => {
                        return ele?.masterCat?.name;
                    });
                    userCatDetails = userCatDetails.filter((value, index, self) => {
                        return self.indexOf(value) === index;
                    });
                    posthogAsync.identify(tokenInfo.uId, {
                        email: tokenInfo.uId,
                        uId: tokenInfo.uId,
                        aId: tokenInfo.aId,
                        ucId: tokenInfo.catId,
                        masterUserCat: userCatDetails,
                        instituteId: tokenInfo.instId,
                        instituteCountry: varProvider.currentCountry,
                        sessionId: MD5.MD5(token),
                        deviceId: await DeviceInfo.getUniqueId(),
                        environment: env.ENVIRONMENT,
                        languageCode: apiProvider.getLocales(),
                        platform: "mobile"
                    })
                    AsyncStorage.getItem("refinerId").then((refinerId) => {
                        let userTraits = {
                            id: tokenInfo.uId,
                            instituteId: tokenInfo.instId,
                            masterUserCat: userCatDetails,
                            m_version: DeviceInfo.getVersion(),
                            languageCode: apiProvider.getLocales(),
                            m_osVersion: DeviceInfo.getSystemVersion(),
                            m_os: Platform.OS === "ios" ? "ios" : "android",
                        }
                        RefinerProvider.IdentifyUser(tokenInfo.uId, userTraits, refinerId);
                    });
                    updateState({
                        authLoading: false
                    });
                    goToNextPage();
                } else {
                    updateState({ authLoading: false });
                    checkVerification(authMethod);
                }
                Sentry.setUser({ id: userId });
                Sentry.setTag('iid', varProvider.instituteId);
            });
            insProvider.getUserDomainRuleReactions().then(async (data) => {
                let fetchReactionList = []
                if (data.success) {
                    if (data.data.length > 0) {
                        fetchReactionList = [...data.data];
                        await AsyncStorage.setItem("domainReaction", JSON.stringify(fetchReactionList))
                    }
                }
            })

            updateState({ emailValue: emailId ? emailId : state.emailValue });
        }
        else {
            updateState({ authLoading: false });
            if (result["data"][authMethod]["msgId"] == "PASSWORD_NOT_SET_YET") {
                updateState({ ResetPasswordAlert: true })
            }
            if (authMethod === "autoLoginUserUsingSLToken" && retryAutoLogin > 0) {
                retryAutoLogin--;
                autoLogin(rsaToken, autoLoginType)
            }
            if (authMethod !== "autoLoginUserUsingSLToken") {
                let props = {
                    type1: toastProvider.TOAST_ERROR,
                    title1: result["data"][authMethod]["msg"],
                    visibilityTime: 3000
                }
                toastProvider.show(props);
            }
            if (result["data"][authMethod]["msgId"] == "AUTH_USER_ALREADY") {
                errorCode.current = TriggerKeys.AccountAlreadyExists;
                triggerAIChatBotFun({ errorCode: errorCode.current, screenNames: screenNames.Login, AuthType: otherProtocols })
            }
        }
    }

    //when clicked on reset password button
    const onResetPress = (props) => {
        if (props) {
            emailRef?.current?.blur()
            if (connection.isConnectedFun()) {
                fpApp(true);
            }
            else {
                let props = {
                    type1: toastProvider.TOAST_ERROR,
                    title1: translate("PLEASE_CONNECT")
                }
                toastProvider.show(props);
            }

        } else {
            fpEmailRef?.current?.blur()
            if (state.fpEmailFocused) {
                onfpEmailBlur().then(() => {
                    fpvalidationProcess();
                });
            }
            else {
                fpvalidationProcess();
            }
        }


    }

    //check validation of all fields of forgot password form and show appropriate message
    const fpvalidationProcess = () => {
        if (state.fpEmailInvalid) {
            updateState({ fpEmailTouched: true, fpEmailInvalid: true });
        }
        else {
            if (connection.isConnectedFun()) {
                fpApp(false);
            }
            else {
                let props = {
                    type1: toastProvider.TOAST_ERROR,
                    title1: translate("PLEASE_CONNECT")
                }
                toastProvider.show(props);
            }
        }

        for (var key in refs) {
            refs[key].blur();
        }
    }

    //api call to send password reset mail
    const fpApp = (requestWelcomeMail) => {
        // if (requestWelcomeMail)
        //   updateState({ ResetPasswordAlert: false });
        if (!passwordResetLoading && (!isPasswordReseted || !isPasswordResetedLogin)) {
            updateState({ isFPLoading: true })
            if (requestWelcomeMail) {
                isPasswordResetedLogin = false;
            } else {
                isPasswordReseted = false;
            }

            passwordResetLoading = true;
            fetch(config.fpUrl, {
                method: 'POST',
                headers: {
                    'Accept': 'application/json',
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    email: requestWelcomeMail ? state.lfEmailValue : state.fpEmailValue,
                    requestWelcomeMail: requestWelcomeMail,
                    instituteId: varProvider.instituteId ? varProvider.instituteId : ""
                }),
            })
                .then((response) => response.json())
                .then((responseJson) => {
                    passwordResetLoading = false;
                    if (responseJson["success"]) {
                        if (requestWelcomeMail) {
                            isPasswordResetedLogin = true;
                        } else {
                            isPasswordReseted = true;
                        }
                        if (requestWelcomeMail) {
                            updateState({ isErrorType: false, errorInfoText: translate("RESET_PASSWORD_LINK") })
                        }
                        updateState({ isErrorType: false, errorInfoText: translate("RESET_PASSWORD_LINK"), isErrorInfoVisibleFB: true, isFPLoading: false, isResendLink: true })
                        performLayoutAnimation()
                        let timer = setInterval(() => {
                            if (state.counter > 0) {
                                tick()
                            } else {
                                if (requestWelcomeMail) {
                                    isPasswordResetedLogin = false;
                                } else {
                                    isPasswordReseted = false;
                                }
                                updateState({ counter: 60 })
                                clearInterval(state.timer);
                            }
                        }, 1000);
                        updateState({ timer });
                    } else {
                        updateState({ errorInfoText: responseJson["msg"], isFPLoading: false, isErrorInfoVisibleFB: true, isErrorType: true })
                    }
                    const postHogJson = responseJson["success"]
                        ? { "isSuccess": true }
                        : {
                            "isSuccess": false,
                            "errorMsg": responseJson["msg"],
                            "errorCode": "400",
                        };
                    analyticsProvider.logPosthogAnalyticsJson(posthogEvents.ForgotPwd, postHogJson);
                })
                .catch((error) => {
                    // console.log(error);
                    passwordResetLoading = false;
                    let props = {
                        type1: toastProvider.TOAST_ERROR,
                        title1: translate("REQUEST_FAILED")
                    }
                    toastProvider.show(props);
                    updateState({ isErrorInfoVisibleFB: false, isFPLoading: false })
                    const postHogJson = {
                        "isSuccess": false,
                        "errorMsg": "Something went wrong",
                        "errorCode": "400",
                    };
                    analyticsProvider.logPosthogAnalyticsJson(posthogEvents.ForgotPwd, postHogJson);
                });
        }
    }

    //when clicked on signup button
    const onSignupPress = () => {
        if (state.sfLibCardNoFocused) {
            onsfLibCardNoBlur().then(() => {
                sfvalidationProcess();
            });
        }
        else if (state.sfFullNameFocused) {
            onsfFullNameBlur().then(() => {
                sfvalidationProcess();
            });
        }
        else if (state.sfEmailFocused) {
            onsfEmailBlur().then(() => {
                sfvalidationProcess();
            });
        }
        else if (state.sfPasswordFocused) {
            onsfPasswordBlur().then(() => {
                sfvalidationProcess();
            });
        }
        else {
            sfvalidationProcess();
        }
    }

    //check validation of all fields of signup form and show appropriate message
    const sfvalidationProcess = () => {
        performLayoutAnimation();
        if (state.sfEmailInvalid || state.sfPasswordInvalid || state.sfFullNameInvalid || !state.isPolicyAccepted || (state.sfLibCardNoInvalid && state.requireUserLibNumber)) {
            if (state.sfEmailInvalid) {
                updateState({ sfEmailTouched: true, sfEmailInvalid: true });
            }
            if (state.sfLibCardNoInvalid) {
                updateState({ sfLibCardNoTouched: true, sfLibCardNoInvalid: true });
            }
            if (state.sfPasswordInvalid) {
                updateState({ sfPasswordTouched: true, sfPasswordInvalid: true });
                if (state.sfPasswordDrupalValidator) {
                    updateState({ sfPasswordDrupalValidator: true });
                }
            }
            if (state.sfFullNameInvalid) {
                updateState({ sfFullNameTouched: true, sfFullNameInvalid: true });
            }
            if (!state.isPolicyAccepted) {
                updateState({ sfPolicyInvalid: true, cbInvalidColor: 'red' });
                setTimeout(() => {
                    updateState({ cbInvalidColor: EStyleSheet.value("$text6") });
                    setTimeout(() => {
                        updateState({ cbInvalidColor: 'red' });
                    }, 500);
                }, 500);
            }
        }
        else {
            if (connection.isConnectedFun()) {
                encryptPassword("sf");
            } else {
                let props = {
                    type1: toastProvider.TOAST_ERROR,
                    title1: translate("PLEASE_CONNECT")
                }
                toastProvider.show(props);
            }
        }
        for (var key in refs) {
            refs[key].blur();
        }
    }

    //api call for signup
    const signupApp = (encodedMessage) => {
        updateState({ emailValue: state.sfEmailValue, authLoading: true });
        clearSqliteTables(true);

        var policyAcceptDate = new Date().toISOString();
        var graphQuery = `mutation signup($email: String!, $password: String!, $firstName: String!, $instituteID: String!, $tosDate: DateTime!, $privacyPolicyAcceptDate: DateTime!, $libraryCard: String, $usagePolicyAcceptDate: DateTime!){
      signup(email:$email, password:$password, firstName: $firstName, instituteID: $instituteID, tosDate: $tosDate, privacyPolicyAcceptDate: $privacyPolicyAcceptDate, libraryCard: $libraryCard, usagePolicyAcceptDate: $usagePolicyAcceptDate){
        token
        msg
        msgId
        success
        statusByThreshold
        status
        showCustomMessageByThreshold
        showCustomMessage
        user{
          id
          email
          verifyEmail
          usagePolicyAcceptDate
          associatedAccount{
            id
            privacyPolicyAcceptDate
            tosAcceptDate
          }
          institute{
            id
            usagePolicy
            usagePolicyDate
          }
        }
      }
    }`;
        var graphHeader = {};
        var graphData = {
            "email": state.sfEmailValue,
            "password": encodedMessage,
            "firstName": state.sfFullNameValue,
            "instituteID": varProvider.instituteId,
            "tosDate": policyAcceptDate,
            "privacyPolicyAcceptDate": policyAcceptDate,
            "usagePolicyAcceptDate": policyAcceptDate,
            "libraryCard": state.sfLibCardNoValue
        };
        var otherData = {};

        apiProvider.executeMutation(graphQuery, graphHeader, graphData, otherData, false, false).then(result => {
            let tempResJson = {
                "errorCode": result["data"]["signup"]["msgId"],
                "msg": result["data"]["signup"]["msg"],
                "success": result["data"]["signup"]["success"]
            }
            let webHookJson = []
            if ((result["data"]["signup"]["showCustomMessage"] && result["data"]["signup"]["status"]) != null) {
                webHookJson.push(
                    {
                        "type": "Normal",
                        "showCustomMessage": result["data"]["signup"]["showCustomMessage"],
                        "status": result["data"]["signup"]["status"]
                    })
            }
            if ((result["data"]["signup"]["showCustomMessageByThreshold"] && result["data"]["signup"]["statusByThreshold"]) != null) {
                webHookJson.push(
                    {
                        "type": "Threshold",
                        "showCustomMessage": result["data"]["signup"]["showCustomMessageByThreshold"],
                        "status": result["data"]["signup"]["statusByThreshold"]
                    })
            }
            varProvider.webHookJson = webHookJson
            authSuccess(result, "signup");
            logSignUpEvent(tempResJson, "EmailPassword", true);
        }).catch(error => {
            updateState({ authLoading: false });
            let props = {
                type1: toastProvider.TOAST_ERROR,
                title1: translate("REQUEST_FAILED")
            }
            toastProvider.show(props);
        });;
    }

    //to make password visible/invisible on login form
    const visiblePasswordLogin = () => {
        if (state.lfIsSecure) {
            lfIsSecure = false;
            updateState({ lfIsSecure: false });
        }
        else {
            lfIsSecure = true;
            updateState({ lfIsSecure: true });
        }
        //refs.loginPassword.blur();
    }

    //to switch to forgot password form screen
    const forgotPassword = () => {
        logScreenViewEvent(screenNames.ForgotPassword, screenNames.Login);
        analyticsProvider.logPosthogAnalyticsScreenJson(screenNames.ForgotPassword)
        isPasswordReseted = false;
        stateJson["activeLogin"] = "FP";
        updateState({ isMaxHeight: false });

        // In android layout animation throwing error to changed layout animation to this
        performLayoutAnimation();
        resetState();
    }

    //to switch to signup form screen
    const signUp = () => {
        performLayoutAnimation();
        stateJson["activeLogin"] = "SignUp";
        logScreenViewEvent(screenNames.SignUp, screenNames.Login);
        analyticsProvider.logPosthogAnalyticsScreenJson(screenNames.SignUp)
        resetState();
        // scrollListReftop?.scrollToPosition(0, 0, true)
    }

    //to switch to login form screen
    const login = () => {
        logScreenViewEvent(screenNames.Login, stateJson["activeLogin"] == "SignUp" ? screenNames.SignUp : screenNames.ForgotPassword);
        analyticsProvider.logPosthogAnalyticsScreenJson(screenNames.Login)
        stateJson["activeLogin"] = "Login";
        if (insHeightJson[varProvider.instituteId]) {
            performLayoutAnimation();
        }
        stateJson["instituteImage"] = instituteLogoUrl;
        resetState();
        // scrollListReftop.scrollToPosition(0, 0, true)
    }

    //to reset state of forms when switching between forms
    const resetState = () => {
        stateJson["lfIsSecure"] = lfIsSecure;
        stateJson["sfIsSecure"] = sfIsSecure;
        stateJson.isInstituteSelected = true;
        stateJson.isStandalone = state.isStandalone;;
        stateJson.isDescriptionAvailable = state.isDescriptionAvailable;
        stateJson.announcmentHeight = state.announcmentHeight;
        stateJson.bottomViewHeight = state.bottomViewHeight;
        stateJson.signUpExist = state.signUpExist;
        stateJson.requireUserLibNumber = state.requireUserLibNumber;
        stateJson.hasRegInstructions = state.hasRegInstructions;
        stateJson.instituteImage = state.instituteImage;
        stateJson.bottomLogoPos = state.bottomLogoPos;
        stateJson.componentYaxis = state.componentYaxis;
        searchedRegDomains = []
        alreadyScrolled = false;
        updateState(stateJson);
    }

    //to navigate to tutorial screen
    const learnMore = () => {
        var previousScreen = stateJson["activeLogin"] == "FP" ? screenNames.ForgotPassword : (stateJson["activeLogin"] == "SignUp" ? screenNames.SignUp : (state.isInstituteSelected ? screenNames.Login : screenNames.SelectInstitute));
        for (var key in refs) {
            refs[key].blur();
        }
        const { navigate } = props.navigation;
        navigate('Tutorials', { screenName: "Login", "refScreen": previousScreen });
    }

    //open verification modal if email is not verified
    const checkVerification = (authMethod) => {
        updateState({ verificationModal: true });
        if (authMethod != "signup") {
            onVerificationRetry(true);
        }
    }

    //to close verification modal
    const closeVerificationModal = () => {
        updateState({ verificationModal: false, verifyingEmail: false });
    }

    //when continue button clicked on verification modal
    const onVerificationModal = () => {
        updateState({ verifyingEmail: true });

        var graphQuery = `query getUserProfile($version: String) {
      getUserProfile(version: $version){
        msg
        msgId
        success
        data{
          id
          verifyEmail
        }
      }
    }`;
        var graphHeader = {};
        var graphData = { "version": "v2" };
        var otherData = {};

        apiProvider.executeQuery(graphQuery, graphHeader, graphData, otherData).then(result => {
            if (result["data"]["getUserProfile"]["data"]["verifyEmail"]) {
                let postHogJson = {
                    "isSuccess": true,
                };
                analyticsProvider.logPosthogAnalyticsJson(posthogEvents.VerifyEmail, postHogJson);
                updateState({ verificationValid: false });
                closeVerificationModal();
                goToNextPage();
            } else {
                let postHogJson = {
                    "isSuccess": false,
                    "errorMsg": result["data"]["getUserProfile"]['msg'],
                    "errorCode": result["data"]["getUserProfile"]['msgId'],
                };
                analyticsProvider.logPosthogAnalyticsJson(posthogEvents.VerifyEmail, postHogJson);
                updateState({ shakeAnimation: true, isSecondVerification: true, verifyingEmail: false });
            }
        }).catch(error => {
            // console.log(error);
            //just show the message that request has failed kindly try again
            let props = {
                type1: toastProvider.TOAST_ERROR,
                title1: translate("REQUEST_FAILED")
            }
            toastProvider.show(props);
            updateState({ verifyingEmail: false });
        });
    }

    const handleRegDomainFilter = (text) => {
        searchText = text.trim()
        if (searchText.length == 0 || !searchText.includes("@")) {
            searchedRegDomains = [];
            alreadyScrolled = false;
            updateState({ refresh: !state.refresh });
        }
        else {
            if (searchText.includes("@")) {
                let tempsearchText = searchText.split("@").pop()
                searchedRegDomains = regDomains.filter((v) => {
                    if (v.includes(tempsearchText.toLowerCase()) && !(v === tempsearchText.toLowerCase())) {
                        if (!alreadyScrolled) {
                            alreadyScrolled = true;
                            scroll.scrollTo(50, 50); // to scroll screen upwards when reg domain list is displayed
                        }
                        return true;
                    }
                    return false;
                });
            }
            updateState({ refresh: !state.refresh });
        }
        updateState({ sfEmailValue: text });

    }

    const handleFilter = (text) => {
        searchText = text.trim()
        if (searchText.length == 0) {
            instNotFound = false
            instituteNameList = []
            updateState({ refresh: !state.refresh })
            clearTrigger();
        }
        else {
            updateState({ refresh: !state.refresh })
            handleFilterList(searchText)
        }
        if (handleAIBuddyTriggerRef.current)
            clearTimeout(handleAIBuddyTriggerRef)
    }

    const handleFilterList = debounce((text) => {
        retry = true;
        currentRandomId = apiProvider.generateUUID();
        getInstituteNameListGraph(text, currentRandomId)
    }, 1000)

    const getInstituteNameListGraph = (text, requestId) => {
        instituteNameList = [];
        var localRandomId = requestId;
        var graphQuery = `query ($searchText:String) {
      getInstitutes (searchQuery:$searchText) {
        success
        msg
        msgId
        data{
          id
          instituteName
          instituteShortname
          appConfig{
            id
            regDomains
            standaloneURL
            standaloneConfig
            allowUserRegistration
            hasRegInstructions
            requireUserLibNumber
            isAiChatbotEnabled
            authConfig{
              id
              protocol{
                id
                name
              }
              displayName
            }
          }
        }
      }
    }`;
        var graphHeader = {};
        var graphData = {
            "searchText": text
        };
        var otherData = {};

        apiProvider.executeQuery(graphQuery, graphHeader, graphData, otherData, false).then((result) => {
            if (result["data"]["getInstitutes"]["success"]) {
                if (localRandomId === currentRandomId) {
                    instituteNameList = []
                    var resdata = result["data"]["getInstitutes"]["data"]
                    for (var i = 0; i < resdata.length; i++) {
                        if (searchText.length != 0)
                            instituteNameList.push({ id: resdata[i]["id"], title: resdata[i]["instituteName"], shortName: resdata[i]["instituteShortname"], protocol: resdata[i]["appConfig"]["authConfig"].length == 0 ? defaultProtocol : resdata[i]["appConfig"]["authConfig"], allowUserRegistration: resdata[i]["appConfig"]["allowUserRegistration"], requireUserLibNumber: resdata[i]["appConfig"]["requireUserLibNumber"], hasRegInstructions: resdata[i]["appConfig"]["hasRegInstructions"], regDomains: resdata[i]["appConfig"]["regDomains"], isAiChatbotEnabled: resdata[i]["appConfig"]["isAiChatbotEnabled"], standaloneURL: resdata[i]["appConfig"]["standaloneURL"] })
                    }
                    if (instituteNameList.length == 0 && searchText.length != 0) {
                        instNotFound = true;
                    }
                    if (instNotFound) {
                        errorCode.current = TriggerKeys.NoInstituteFound;
                        triggerAIChatBotFun({ errorCode: errorCode.current, screenNames: screenNames.Login, AuthType: otherProtocols })
                    } else {
                        handleAIBuddyTriggerRef.current = setTimeout(() => {
                            errorCode.current = TriggerKeys.NoInstituteFound;
                            triggerAIChatBotFun({ errorCode: errorCode.current, screenNames: screenNames.Login, AuthType: otherProtocols })
                        }, 3000)
                    }

                    graphError = ""
                    updateState({ refresh: !state.refresh, errorLoading: false, dataLoading: false });
                }
            } else {
                let error = { success: false, msg: result["data"]["getInstitutes"]["msg"] }
                connection.getGraphError(error).then((data) => {
                    graphError = data
                    updateState({ errorLoading: true, dataLoading: false })
                })
            }
        }).catch((error) => {
            //just show the message that request has failed kindly try again
            if (retry && localRandomId === currentRandomId) {
                retry = false;
                getInstituteNameListGraph(text, localRandomId);
            } else
                connection.getGraphError(error).then((data) => {
                    graphError = data
                    updateState({ errorLoading: true, dataLoading: false })
                })
            // Toast.showShortCenter(translate("REQUEST_FAILED")); commented because error message is displayed while logout in offilne mode
        });
    }

    const getStandaloneConfig = (standaloneURL) => {
        stateJson.reloadSDUI = true;
        updateState({ reloadSDUI: true })
        standaloneConfig(standaloneURL).then((result) => {
            console.log(result)
            if (result.instituteId) {
                clearTrigger();
                let insId = result.instituteId;
                storeUrl = Platform.OS == "ios" ? result.appStoreURL : result.playStoreURL;
                getInstituteInfoQuery(insId).then((result) => {
                    varProvider.instituteId = insId;
                    showInstituteInfo(result, "");
                    stateJson.reloadSDUI = true;
                    sduiDataProvider.checkSDUIJson(false, false);
                    analyticsProvider.logPosthogAnalyticsScreenJson(screenNames.Login)
                }).catch((error) => {
                    if (env.APP === "MyLOFT") {
                        updateState({ activeLogin: 'SI', isInstituteSelected: false, isStandalone: false });
                        analyticsProvider.logPosthogAnalyticsScreenJson(screenNames.SelectInstitute)
                    }
                });
            }
        }).catch((error) => {
        });
    }

    const getInstituteInfo = async (insId, screenType) => {
        if (env.APP !== "MyLOFT") {
            var result = await standaloneConfig()
            var standaloneInstituteId = result.instituteId;
        }
        if (env.APP === "MyLOFT" || (env.APP !== "MyLOFT" && insId === standaloneInstituteId)) {
            getInstituteInfoQuery(insId).then((result) => {
                varProvider.instituteId = insId;
                showInstituteInfo(result, screenType);
                stateJson.reloadSDUI = true;
                updateState({ reloadSDUI: true })
                sduiDataProvider.checkSDUIJson(false, false);
                analyticsProvider.logPosthogAnalyticsScreenJson(screenNames.Login)
            }).catch((error) => {
                if (env.APP === "MyLOFT") {
                    stateJson["activeLogin"] = "SI";
                    stateJson["isInstituteSelected"] = false;
                    stateJson["isStandalone"] = false;
                    varProvider.deepLinkUrl = "";
                    updateState({ activeLogin: 'SI', isInstituteSelected: false, isStandalone: false });
                    analyticsProvider.logPosthogAnalyticsScreenJson(screenNames.SelectInstitute)
                }
            });
        }
        else {
            getStandaloneConfig()
        }
    }

    const idpLinkRedirection = () => {
        let deepLinkUrl = queryString.parseUrl(varProvider.deepLinkUrl)
        let isLogoutDeeplinkUrl = deepLinkUrl.url?.includes("idp/logout/") ? true : false;
        let iId = isLogoutDeeplinkUrl ? deepLinkUrl.url?.split("idp/logout/").pop() : deepLinkUrl.url?.split("idp/login/").pop();
        let instId = iId.split("/")[0];
        // console.log('inside idp============', "==varProvider.deepLinkUrl", varProvider.deepLinkUrl, "iId===", instId);
        getInstituteInfo(instId);
        if (isLogoutDeeplinkUrl) {
            varProvider.deepLinkUrl = ""
        }
    }

    const getInstituteInfoQuery = (insId) => {
        return new Promise((resolve, reject) => {
            var graphQuery = `query getInstitutes($filterByID: ID){
        getInstitutes(filterByID: $filterByID){
          success
          msg
          msgId
          data{
            id
            instituteName
            instituteShortname
            usagePolicy
            appConfig{
              id
              regDomains
              standaloneURL
              standaloneConfig
              allowUserRegistration
              hasRegInstructions
              requireUserLibNumber
              logoUrl
              authConfig{
                id
                protocol{
                  id
                  name
                }
                displayName
              }
            }
          }
        }
      }`;
            var graphHeader = {};
            var graphData = {
                "filterByID": insId
            };
            var otherData = {};

            apiProvider.executeQuery(graphQuery, graphHeader, graphData, otherData, false).then((result) => {
                var resdata = result["data"]["getInstitutes"]["data"];
                if (resdata.length != 0) {
                    let usagePolicy = resdata[0]["usagePolicy"];
                    AsyncStorage.setItem("insUsagePolicy", usagePolicy ? usagePolicy : "");
                    resolve(resdata[0]);
                } else {
                    reject();
                }
            }).catch((error) => {
                reject();
            });
        });
    }

    const standaloneConfig = (standaloneURL) => {
        return new Promise((resolve, reject) => {
            var graphQuery = `query ($standaloneURL: String, $instituteId: ID) {
        getStandAloneConfigForInstitute(standaloneURL: $standaloneURL, instituteId: $instituteId) {
          data
          msg
          msgId
          success
        }
    }`;
            var graphHeader = {};
            var graphData = {
                "standaloneURL": standaloneURL ? standaloneURL : env.DEEPLINK_URL,
                "instituteId": ""
            };
            var otherData = {};
            apiProvider.executeQuery(graphQuery, graphHeader, graphData, otherData, false).then((result) => {
                var resdata = result["data"]["getStandAloneConfigForInstitute"]["data"];
                if (resdata && result["data"]["getStandAloneConfigForInstitute"]["success"]) {
                    resolve(resdata);
                } else {
                    reject();
                }
            }).catch((error) => {
                reject();
            });
        });
    }

    const showInstituteInfo = (item, screenType) => {
        let tempProtocol = item.appConfig.authConfig
        otherProtocols = [];
        instNotFound = false;
        stateJson["activeLogin"] = 'Login';
        let isEmailProtocolExistValue = isEmailProtocolExist(item.appConfig.authConfig, false);
        let isEmailAPIProtocolExistValue = isEmailAPIProtocolExist(item.appConfig.authConfig, false);
        if (!isEmailProtocolExistValue && isEmailAPIProtocolExistValue) {
            isEmailApi.current = true
        } else {
            isEmailApi.current = false
        }
        for (var i = 0; i < tempProtocol.length; i++) {
            if (i > 0 && otherProtocols.length != 0 && !otherProtocols.includes("or") && !(isEmailAPIProtocolExistValue && isEmailProtocolExistValue && tempProtocol.length == 2)) {
                otherProtocols.push("or")
            }
            if (tempProtocol[i].protocol.name == "Email API" && isEmailProtocolExistValue) {
                // do nothing , because if isEmailProtocolExist already exist then we should not add "Email API" protocol as well
            } else {
                otherProtocols.push(tempProtocol[i])
            }
        }
        regDomains = item.appConfig.regDomains
        instituteName = item.instituteName;
        varProvider.instituteId = item.id;
        insHeightJson[item.id] = true;
        // if the Email protocol does not exist, we should not show sign up button because in case of other protocols users can
        // sign up using sign in button itself

        // if sign up is allowed then we should not show registration instructions even if hasRegInstructions is true

        stateJson["activeLogin"] = 'Login';
        stateJson.isInstituteSelected = true;
        stateJson.isStandalone = item.appConfig.standaloneURL ? true : false;
        stateJson.isFocused = false;
        stateJson.signUpExist = isEmailProtocolExistValue ? item.appConfig.allowUserRegistration : false;
        stateJson.hasRegInstructions = item.appConfig.allowUserRegistration ? false : item.appConfig.hasRegInstructions;
        stateJson.requireUserLibNumber = item.appConfig.requireUserLibNumber == true ? true : false;

        if (!item.appConfig.allowUserRegistration) {
            if (item.appConfig.hasRegInstructions) {
                getInstituteRegGraph(item.id);
            }
        }

        if (screenType && screenType === "FP") {
            forgotPassword()
        }

        if (screenType && screenType == "SignUp") {
            signUp();
        }

        let imageUrl = item["appConfig"]["logoUrl"];
        cacheAndShowImage(imageUrl);
    }

    const sendVerificationMail = () => {
        insProvider.sendVerificationMail().then((data) => {
            let props = {
                IsBottomOffset: true,
                type1: toastProvider.TOAST_SUCCESS,
                title1: translate("VERIFICATION_MAIL_SENT")
            }
            toastProvider.show(props);
        }).catch((err) => {
            let props = {
                IsBottomOffset: true,
                type1: toastProvider.TOAST_ERROR,
                title1: translate("REQUEST_FAILED")
            }
            toastProvider.show(props);
        });
    }

    //to resend verification mail
    const onVerificationRetry = (toastFlag) => {
        if (connection.isConnectedFun()) {
            var graphQuery = `mutation{
        resendVerificationMail{
          msg
          msgId
          success
        }
      }`;
            var graphHeader = {};
            var graphData = {};
            var otherData = {};

            apiProvider.executeMutation(graphQuery, graphHeader, graphData, otherData, false).then(result => {
                if (!toastFlag) {
                    if (result["data"]["resendVerificationMail"]["success"]) {
                        let props = {
                            IsBottomOffset: true,
                            type1: toastProvider.TOAST_SUCCESS,
                            title1: translate("VERIFICATION_MAIL_SENT")
                        }
                        toastProvider.show(props);
                    } else {
                        let props = {
                            IsBottomOffset: true,
                            type1: toastProvider.TOAST_ERROR,
                            title1: translate("REQUEST_FAILED")
                        }
                        toastProvider.show(props);
                    }
                }
            }).catch(error => {
                // console.log(error);
                if (!toastFlag) {
                    let props = {
                        type1: toastProvider.TOAST_ERROR,
                        title1: translate("REQUEST_FAILED")
                    }
                    toastProvider.show(props);
                }
            });
        } else {
            if (!toastFlag) {
                let props = {
                    type1: toastProvider.TOAST_ERROR,
                    title1: translate("PLEASE_CONNECT")
                }
                toastProvider.show(props);
            }
        }
    }

    const encryptShortLiveToken = (token, type) => {
        var tempPublicKey = config.mftPubKey;
        RSA.encrypt(token, tempPublicKey).then(encodedMessage => {
            autoLogin(encodedMessage, type);
        }).catch((err) => {
            let props = {
                type1: toastProvider.TOAST_ERROR,
                title1: translate("REQUEST_FAILED")
            }
            toastProvider.show(props);
        });
    }

    // api call for auto logging in user after reset-password, create-password
    const autoLogin = (rsatoken, type) => {
        updateState({ authLoading: true });

        var graphQuery = `mutation($slToken:String!){
      autoLoginUserUsingSLToken(slToken:$slToken){
        success
        token
        msg
        msgId
        user{
          id
          email
          verifyEmail
          usagePolicyAcceptDate
          associatedAccount{
            id
            allowedSwitch
            privacyPolicyAcceptDate
            tosAcceptDate
          }
          institute{
            id
            usagePolicy
            usagePolicyDate
          }
        }
      }
    }`;
        var graphHeader = {};
        var graphData = {
            "slToken": rsatoken
        };
        var otherData = {};

        apiProvider.executeMutation(graphQuery, graphHeader, graphData, otherData, false, false).then(result => {
            let tempResJson = {
                "errorCode": result["data"]["autoLoginUserUsingSLToken"]["msgId"],
                "msg": result["data"]["autoLoginUserUsingSLToken"]["msg"],
                "success": result["data"]["autoLoginUserUsingSLToken"]["success"]
            }

            let webHookJson = []
            if ((result["data"]["autoLoginUserUsingSLToken"]["showCustomMessage"] && result["data"]["autoLoginUserUsingSLToken"]["status"]) != null) {
                webHookJson.push(
                    {
                        "type": "Normal",
                        "showCustomMessage": result["data"]["autoLoginUserUsingSLToken"]["showCustomMessage"],
                        "status": result["data"]["autoLoginUserUsingSLToken"]["status"]
                    })
            }
            if ((result["data"]["autoLoginUserUsingSLToken"]["showCustomMessageByThreshold"] && result["data"]["autoLoginUserUsingSLToken"]["statusByThreshold"]) != null) {
                webHookJson.push(
                    {
                        "type": "Threshold",
                        "showCustomMessage": result["data"]["autoLoginUserUsingSLToken"]["showCustomMessageByThreshold"],
                        "status": result["data"]["autoLoginUserUsingSLToken"]["statusByThreshold"]
                    })
            }
            varProvider.webHookJson = webHookJson

            authSuccess(result, "autoLoginUserUsingSLToken", rsatoken, type);
            logLoginEvent(tempResJson, type, true)

        }).catch(error => {
            logLoginEvent(false, type, true)
            updateState({ authLoading: false });
            let props = {
                type1: toastProvider.TOAST_ERROR,
                title1: translate("REQUEST_FAILED")
            }
            toastProvider.show(props);
        });
    }

    const getInstituteRegGraph = (selectedInstituteID) => {
        var graphQuery = `query ($instituteId:ID!) {
      getInstituteAssets (instituteId:$instituteId) {
        success
        msg
        msgId
        data{
          institute{
            instituteName
            appConfig{
              hasRegInstructions
              registrationInstructions
            }
          }
        }
      }
    }`;
        var graphHeader = {};
        var graphData = {
            "instituteId": selectedInstituteID
        };
        var otherData = {};

        apiProvider.executeQuery(graphQuery, graphHeader, graphData, otherData, false).then((result) => {
            var resData = result["data"]["getInstituteAssets"]["data"]
            instructions = resData["institute"]["appConfig"]["registrationInstructions"]
            // In case of webview is used , use this htmlString below
            htmlString = "<meta name='viewport' content='width=device-width, initial-scale=1.0, minimum-scale=1.0'>" + fontCSS + instructions + hrefScripts
            updateState({ refresh: !state.refresh })
        }).catch((error) => {
        });
    }

    return (
        <>
            <StatusBar
                backgroundColor="transparent"
                translucent={true}
                barStyle="light-content"
            />
            <View style={styles.mainContainer}>
                <LinearGradient style={styles.mainContainer} colors={colorUtils.LinearBg()} useAngle={true} angle={169}>
                    <View style={styles.mainContainer}>
                        {state.activeLogin != "" && state.activeLogin == "SI" &&
                            renderSelecInstituteView()
                        }
                        {
                            state.activeLogin != "" &&
                            (state.activeLogin == "Login" || state.activeLogin == "SignUp" || state.activeLogin == "FP") &&
                            <View style={styles.mainContainer}>
                                {renderer(stateJson.loginSDUIJsonState?.layouts?.login?.grid?.rows)}
                            </View>
                        }
                    </View>
                </LinearGradient>
                <ReloadSDUI isVisible={stateJson.reloadSDUI} />
                <VerifyEmail verificationModal={state.verificationModal} shakeAnimation={state.shakeAnimation} emailValue={state.emailValue} isSecondVerification={state.isSecondVerification} verifyingEmail={state.verifyingEmail} onVerificationModal={onVerificationModal} sendVerificationMail={sendVerificationMail} />
                <ActionSheet
                    isVisible={state.regDomainModal}
                    closeCallback={closeActionSheetModal}
                    hideCallback={closeActionSheetModal}
                    modalWidth={modalWidth}
                    modalHeight={modalHeight}
                    regDomainPresent={regDomains && regDomains.length != 0 ? true : false}
                    data={regDomains}
                />
                {state.authLoading &&
                    <View style={styles.authLoadingView}>
                        <View style={styles.authLoading}>
                            {/* <LoadingView /> */}
                        </View>
                        <ActivityIndicator size='large' color={Platform.OS === 'android' ? EStyleSheet.value("$skyBlue") : EStyleSheet.value("$text5")} />
                    </View>
                }
                {/* {
                    state.openFooterModal && helpFooterArr &&
                    <LoginFooterModal
                        closeCallback={() => openFooterModalFun(false)}
                        hideCallback={() => openFooterModalFun(false)}
                        data={helpFooterArr}
                        onPressFun={onPressFooter} />
                } */}
                {/* {
                    state.openFooterLanguageModal &&
                    <LoginFooterModal
                        loginFooter={true}
                        closeCallback={() => openFooterLanguageModalFun(false)}
                        hideCallback={() => openFooterLanguageModalFun(false)}
                        data={languageArr} />
                } */}
            </View>
        </>
    );
}

export default FunctionalLogin;