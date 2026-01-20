import React from 'react';
import { AppState, Animated, StatusBar, Linking, UIManager, LayoutAnimation, ActivityIndicator, Keyboard, Platform, Text, View, Dimensions, TouchableOpacity, Image, FlatList, BackHandler } from 'react-native';
import { CommonActions, StackActions } from '@react-navigation/native';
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
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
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
import InstituteAnnounctment from '../components/InstituteAnnouncment';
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
import GradientIcon from '../utils/GradientIcon';
import ReactNativeModal from 'react-native-modal';
import Toast from "react-native-toast-message";


import * as chatBotProvider from '../utils/ChatBotProvider';
import { defaultTriggers, TriggerKeys } from '../utils/defaultTriggers';
import staticConfig from '../config/staticConfig';
import queryString from 'query-string';
import generatePalette from '../utils/ColorPalatte';


var lfIsSecure = true, sfIsSecure = true, instNotFound = false, keyboardHeight, retry = true, checkIfMaintenanceObserver, sduiObserver, chatBotTriggerObserver;
var privacyPolicyAcceptDate, termsOfServiceAcceptDate, lastEmailId;
var passwordResetLoading = false, isPasswordReseted, isPasswordResetedLogin, currentAppState = AppState.currentState, instituteName, regDomains = [], storeUrl;
var usagePolicyDate, usagePolicyAcceptDate, searchText, instituteLogoUrl, screenWidth, instructions;
var insHeightJson = {}, instituteNameList = [], htmlString, deepLinkInsID, sHeight;
var defaultProtocol = [{ protocol: { name: 'Email' } }], otherProtocols = [], currentRandomId, navInterval, navRetryCount = 10, retryAutoLogin = 2;
var graphError, onBoardingGuideState = "", tempGuideState, modalWidth, modalHeight, searchedRegDomains = [], alreadyScrolled, loginSDUIJson;
const tabletDevice = isTablet();
const activityIndicatorSize = tabletDevice ? 'large' : 'small';
var Colorpalette;

const socialMediaLinks = [
    'whatsapp.com',
    'telegram.org',
    'instagram.com',
    'zoom.us',
    'meet.google.com',
    'facebook.com'
];

// we've created login, sign up and forgot password form and handled validation using state 
var stateJson = {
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
    animatedheight: new Animated.Value(Dimensions.get('window').height * .14),
    animatedDecorator: new Animated.Value(0),
    Offset: new Animated.Value(moderateScale(0)),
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
    hasNavigatedToTutorial: false,
};

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental)
    UIManager.setLayoutAnimationEnabledExperimental(true);

export default class DynamicLogin extends React.Component {

    constructor(props) {
        super(props);
        // set navigation props to nav provider util
        navProvider.setTopLevelNavigator(props.navigation);
        stateJson["activeLogin"] = ""; // this state decides which screen to show: Select Institue, Login, Sign up, Forgot Password
        stateJson.isInstituteSelected = false
        stateJson.isStandalone = false
        stateJson.signUpExist = false
        stateJson.requireUserLibNumber = false
        stateJson.hasRegInstructions = false
        this.state = stateJson;
        this.isEmailApi = false;
        this.googleCancelFlow = false;
        this.errorCode = null;
        this.shouldNavigateToAIChatBot = false;
        this.chatBotData = null;
        this.handleAIBuddyTrigger;
        instructions = "";
        graphError = "";
        onBoardingGuideState = "";
        instituteNameList = [];
        isPasswordReseted = false;
        varProvider.sessionId = apiProvider.generateUUIDReport();

        //configure the client id for google signin
        GoogleSignin.configure({
            // forceConsentPrompt: true,
            // forceCodeForRefreshToken: true,
            webClientId: config.googleClientId
        });


        this.onLoginPress = this.onLoginPress.bind(this);
        this.onOtherProtocolLoginPress = this.onOtherProtocolLoginPress.bind(this);
        this.visiblePasswordLogin = this.visiblePasswordLogin.bind(this);
        this.visiblePasswordSignup = this.visiblePasswordSignup.bind(this);
        this.forgotPassword = this.forgotPassword.bind(this);
        this.signUp = this.signUp.bind(this);
        this.login = this.login.bind(this);
        this.learnMore = this.learnMore.bind(this);
        this.onResetPress = this.onResetPress.bind(this);
        this.onSignupPress = this.onSignupPress.bind(this);
        this.lfvalidationProcess = this.lfvalidationProcess.bind(this);
        this.fpvalidationProcess = this.fpvalidationProcess.bind(this);
        this.sfvalidationProcess = this.sfvalidationProcess.bind(this);
        this.onlfEmailBlur = this.onlfEmailBlur.bind(this);
        this.onlfPasswordBlur = this.onlfPasswordBlur.bind(this);
        this.onfpEmailBlur = this.onfpEmailBlur.bind(this);
        this.onsfEmailBlur = this.onsfEmailBlur.bind(this);
        this.onsfPasswordBlur = this.onsfPasswordBlur.bind(this);
        this.onsfFullNameBlur = this.onsfFullNameBlur.bind(this);
        this.onsfLibCardNoBlur = this.onsfLibCardNoBlur.bind(this);
        this.checkVerification = this.checkVerification.bind(this);
        this.closeVerificationModal = this.closeVerificationModal.bind(this);
        this.onVerificationModal = this.onVerificationModal.bind(this);
        this.onVerificationRetry = this.onVerificationRetry.bind(this);
        this.goToNextPage = this.goToNextPage.bind(this);
        this.authSuccess = this.authSuccess.bind(this);
        this.onPressInstitute = this.onPressInstitute.bind(this);
        this.getInstituteNameListGraph = this.getInstituteNameListGraph.bind(this);
        this._handleOpenURL = this._handleOpenURL.bind(this);
        this.getInstituteRegGraph = this.getInstituteRegGraph.bind(this);
        this.validateEmail = this.validateEmail.bind(this);
        this.checkUserAvailability = this.checkUserAvailability.bind(this);
        this.sendVerificationMail = this.sendVerificationMail.bind(this);
        this.onPressContinueSI = this.onPressContinueSI.bind(this);
        this.checkEmailValidation = this.checkEmailValidation.bind(this)
        this.checkSignupEmailVal = this.checkSignupEmailVal.bind(this)
        this.screenHeight = Dimensions.get('window').height * .16
        componentMapping = {
            row: () => View,
            col: () => View,
            // "auth-image": this.renderTopLogoCoverView,
            "auth-forms": this.renderAuthForm,
            "auth-notice-banner": this.renderAnnountmentBanner
        };

    }

    async componentDidMount() {
        let item = { "id": "cl8cmett30gkx0a2677saq3pf", "title": "SDUI Test Institute", "shortName": "NTI", "protocol": [{ "__typename": "InstAuthProtocol", "id": "clmc1j9ge0059zf01yl5d5so3", "protocol": { "__typename": "MasterInstAuthProtocol", "id": "cjp3zzbou3b7o06023s7p5h0n", "name": "Google" }, "displayName": null }, { "__typename": "InstAuthProtocol", "id": "clmc1mex9005aw701owcl8r3e", "protocol": { "__typename": "MasterInstAuthProtocol", "id": "ck4v84cv8w30x0998evpzavak", "name": "OAuth 2.0" }, "displayName": "SSO" }, { "__typename": "InstAuthProtocol", "id": "clxlo3txr0002plve9sl41uk1", "protocol": { "__typename": "MasterInstAuthProtocol", "id": "clwqugyjb00if14c09t3pp23t", "name": "Email API" }, "displayName": null }, { "__typename": "InstAuthProtocol", "id": "clxu4hgqi0hzuzggr900hbd7n", "protocol": { "__typename": "MasterInstAuthProtocol", "id": "cjp3zzgbv3b7t0602stvoawyo", "name": "Email" }, "displayName": null }], "allowUserRegistration": true, "requireUserLibNumber": false, "hasRegInstructions": false, "regDomains": ["gmail.com", "eclateng.com", "samltest.id"], "isAiChatbotEnabled": true, "standaloneURL": "" };
        this.onPressInstitute(item)
        Colorpalette = generatePalette(EStyleSheet.value("$primary"), EStyleSheet.value("$secondary"));
        varProvider.isFromLoginScreen = true;
        sHeight = Dimensions.get('window').height;
        posthogAsync.reloadFeatureFlags();
        varProvider.connectionObserver.subscribe(() => {
            this.setState({ refresh: !this.state.refresh })
        });
        setTimeout(() => {
            setProvider.checkMaintenance();
        }, 1000)

        checkIfMaintenanceObserver = varProvider.checkIfMaintenanceEnabled.subscribe((data) => {
            if (data.isMaintenance) {
                this.props.navigation.navigate('Maintenance', { "refScreen": varProvider.currentScreen });
            }
        })

        chatBotTriggerObserver = varProvider.chatBotTriggerObserver?.subscribe((data) => {
            if ((data.userClicked || (data.question && !data.userPrompt)) && !data.reset) {
                this.shouldNavigateToAIChatBot = true;
                this.chatBotData = data;
                this.props.closeCallback(); // close the modal first
                this.clearTrigger(); // (optional)
            }
            if (this.tooltipTimer) {
                clearTimeout(this.tooltipTimer);
            }
            if (data.userPrompt && !data.userClicked && !data.reset && !(this.state.instituteData && this.state.instituteData?.INSTITUTE_FORMS?.helpUrl)) {
                Keyboard.dismiss();
                this.errorCode = data.errorCode;
                // Show tooltip after 1 second
                this.tooltipTimer = setTimeout(() => {
                    this.setState({ aiChatBotTooltipEnabled: true }, () => {
                        // Hide tooltip after 15 seconds
                        this.tooltipTimer = setTimeout(() => {
                            this.clearTrigger();
                        }, 15000);
                    });
                }, 1000);
                analyticsProvider.openAIChatBot(staticConfig.CHATBOT_TOOLTIP, true, this.errorCode);
            } else if (this.state.aiChatBotTooltipEnabled) {
                this.clearTrigger();
            }
        });
        this.getDefaultTriggerJson().then((defaultTriggersJson) => {
            if (defaultTriggersJson?.triggers) {
                defaultTriggers.triggers = defaultTriggersJson.triggers;
                // console.log('defaultTriggers1:', "=====", defaultTriggers);
            }
        });

        sduiObserver = varProvider.sduiObserver.subscribe((data) => {
            loginSDUIJson = data.json;
            // console.log('override:', "=====", data.json?.metaData?.chatbotconfig?.override);
            if (data.json?.metaData?.chatbotconfig?.triggers) {
                if (data.json?.metaData?.chatbotconfig?.override) {
                    defaultTriggers.triggers = data.json.metaData.chatbotconfig.triggers;
                } else {
                    defaultTriggers.triggers = {
                        ...defaultTriggers.triggers,
                        ...data.json.metaData.chatbotconfig.triggers,
                    };
                }
                // console.log('defaultTriggers2:', "=====", defaultTriggers);
            }
            this.loadLoginJson(data.json.layouts.login?.grid.rows)
            this.performLayoutAnimation();
            this.loadtheme(data.json.theme['color-pallete'])

            stateJson.reloadSDUI = false
            this.setState(stateJson)
        })
        this.initHandleDeepLink();
        if (varProvider.currentInstituteId && !varProvider.deepLinkUrl) {
            this.getInstituteInfo(varProvider.currentInstituteId);
        } else {
            if (env.APP === "MyLOFT") {
                this.setState({ refresh: !this.state.refresh, activeLogin: 'SI' });
                analyticsProvider.logPosthogAnalyticsScreenJson(screenNames.SelectInstitute)
            } else {
                this.getStandaloneConfig()
            }
        }

        AsyncStorage.getItem("email").then((emailId) => {
            lastEmailId = emailId;
        });

        this.initMaxHeight();
        connection.orientationLockForMobile();
        this.keyboardDidHideListener = Keyboard.addListener('keyboardDidHide', this._keyboardDidHide);
        BackHandler.addEventListener('hardwareBackPress', this.handleBackPress);
        this.appstate = AppState.addEventListener('change', this._handleAppStateChange);
        this.linking = Linking.addEventListener('url', this._handleOpenURL);
        this.keyboardDidShowListener = Keyboard.addListener('keyboardDidShow', this._keyboardDidShow);
        this.keyboardDidHideListener = Keyboard.addListener('keyboardDidHide', this._keyboardDidHide);
        if (tabletDevice) {
            this.setState({ orientation: Orientation.getInitialOrientation() })
            Orientation.addDeviceOrientationListener(this._onOrientationDidChange);
        }
        analyticsProvider.initAnalyticsJson(true).then(() => {
            this.logScreenViewEvent(screenNames.SelectInstitute, varProvider.lastTabName);
            analyticsProvider.logPosthogAnalyticsScreenJson(screenNames.SelectInstitute)
        });
    }


    checkInstituteiid = (iid) => {
        if (iid) {
            // Throw user to institute login screen
            deepLinkInsID = iid
            setTimeout(() => {
                this.getInstituteInfo(iid);
            }, 200);
        }
    }

    _onOrientationDidChange = (orientationState) => {
        setTimeout(() => {
            this.screenHeight = Dimensions.get('window').height * .16;
            this.setState({ orientation: orientationState, animatedheight: new Animated.Value(Dimensions.get('window').height * .14) });
        }, Platform.OS === 'ios' ? 200 : 500);
    }

    async initHandleDeepLink() {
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
                            navProvider.navigate('SimpleBrowserView', { "url": varProvider.deepLinkUrl, "refScreen": screenNames.DynamicLogin, "callbackLoginFromDL": this.callbackLoginFromDL.bind(this), "callbackResumeLoginCheck": this.callbackResumeLoginCheck.bind(this) });
                            clearInterval(navInterval);
                            this.checkInstituteiid(iid);
                            varProvider.deepLinkUrl = ""
                        } else {
                            if (navRetryCount <= 0) {
                                clearInterval(navInterval);
                                this.checkInstituteiid(iid);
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
                            if (this.state.verificationModal) {
                                isLoggedIn = true
                                this.closeVerificationModal()
                            }
                            navProvider.navigate('SimpleBrowserView', { "url": varProvider.deepLinkUrl, "refScreen": screenNames.DynamicLogin, "callbackCheckVerifyEmail": this.callbackCheckVerifyEmail.bind(this), "isLoggedIn": isLoggedIn, "callbackResumeLoginCheck": this.callbackResumeLoginCheck.bind(this) });
                            clearInterval(navInterval);
                            this.checkInstituteiid(iid);
                            varProvider.deepLinkUrl = ""
                        } else {
                            if (navRetryCount <= 0) {
                                clearInterval(navInterval);
                                this.checkInstituteiid(iid);
                                varProvider.deepLinkUrl = ""
                            }
                            navRetryCount--;
                        }
                    }, 500);
                }
            } else if (varProvider.deepLinkUrl.indexOf("idp") != -1) {
                let deepLinkUrl = queryString.parseUrl(varProvider.deepLinkUrl)
                let isLogoutDeeplinkUrl = deepLinkUrl.url?.includes("idp/logout/") ? true : false;
                let iId = isLogoutDeeplinkUrl ? deepLinkUrl.url?.split("idp/logout/").pop() : deepLinkUrl.url?.split("idp/login/").pop();
                // console.log('inside idp============', "==varProvider.deepLinkUrl", varProvider.deepLinkUrl, "iId===", iId);
                this.getInstituteInfo(iId);
                if (isLogoutDeeplinkUrl) {
                    varProvider.deepLinkUrl = ""
                }
            }
            else if (varProvider.deepLinkUrl.indexOf("?url=") != -1) { //prefix redirect url case
                const iId = commonFunProvider.extractValue(varProvider.deepLinkUrl).instituteId;
                if (iId) {
                    this.getInstituteInfo(iId);
                    varProvider.autoRedirectURL = varProvider.deepLinkUrl;
                    varProvider.deepLinkUrl = "";
                }
            }
            else if (varProvider.deepLinkUrl.includes("institute=")) {
                if (varProvider.deepLinkUrl.indexOf("login?institute=") != -1) {
                    var insId = varProvider.deepLinkUrl.split("login?institute=").pop();
                    this.getInstituteInfo(insId);
                    varProvider.deepLinkUrl = "";
                }
                // Sign up screen for specific institute deeplink
                else if (varProvider.deepLinkUrl.indexOf("register?institute=") != -1) {
                    var insId = varProvider.deepLinkUrl.split("register?institute=").pop();
                    this.getInstituteInfo(insId, "SignUp");
                    varProvider.deepLinkUrl = "";
                }
                // Forgot password for specific institute deeplink
                else if (varProvider.deepLinkUrl.indexOf("forgot-password?institute=") != -1) {
                    var insId = varProvider.deepLinkUrl.split("forgot-password?institute=").pop();
                    this.getInstituteInfo(insId, "FP");
                    varProvider.deepLinkUrl = "";
                } else {
                    this.resetToLogin();
                }
            }
            else if (varProvider.deepLinkUrl.includes("browse/profile")) {
                // Help and feedback deeplink
                if (varProvider.deepLinkUrl.indexOf("browse/profile/settings/help-center/help-feedback") != -1) {
                    this.setState({ refresh: !this.state.refresh, activeLogin: 'SI' });
                    let navPromise = await this.waitForNavigationInit();
                    if (navPromise) {
                        this.openHelpCenter();
                    }
                }
                // Tutorial guide deeplink
                else if (varProvider.deepLinkUrl.indexOf("browse/profile/settings/help-center/tutorial-guide") != -1) {
                    this.setState({ refresh: !this.state.refresh, activeLogin: 'SI' });
                    let navPromise = await this.waitForNavigationInit();
                    if (navPromise) {
                        this.learnMore();
                    }
                } else {
                    this.resetToLogin();
                }
            }
            else if (varProvider.deepLinkUrl.includes("legal/")) {
                // Term and conditions deeplink
                if (varProvider.deepLinkUrl.indexOf("legal/terms-condition") != -1) {
                    this.setState({ refresh: !this.state.refresh, activeLogin: 'SI' });
                    let navPromise = await this.waitForNavigationInit();
                    if (navPromise) {
                        this.openTermsOfService();
                    }
                }
                // Privacy policy deeplink
                else if (varProvider.deepLinkUrl.indexOf("legal/privacy-policy") != -1) {
                    this.setState({ refresh: !this.state.refresh, activeLogin: 'SI' });
                    let navPromise = await this.waitForNavigationInit();
                    if (navPromise) {
                        this.openPrivacyPolicy();
                    }
                }
            } else if (varProvider.deepLinkUrl.includes("/download-app")) {
                varProvider.deepLinkUrl = ""
            } else if (varProvider.deepLinkUrl.indexOf("user/login") != -1) {
                varProvider.deepLinkUrl = "";
            }
            //If user not loggedIn and open deeplink 
            else if (deepLinkExist()) {
                this.resetToLogin();
            } else {
                navInterval = setInterval(() => {
                    if (navProvider._navigator) {
                        navProvider.navigate('SimpleBrowserView', { "url": varProvider.deepLinkUrl, "refScreen": screenNames.DynamicLogin, "callbackResumeLoginCheck": this.callbackResumeLoginCheck.bind(this) });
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
    resetToLogin() {
        if (env.APP === "MyLOFT") {
            this.navBackToLogin(false);
            instituteNameList = [];
            this.setState({ activeLogin: "" });
            this.selectedInstitute();
        }
        let props = {
            type1: toastProvider.TOAST_ERROR,
            title1: translate("PLEASE_LOGIN")
        }
        toastProvider.show(props);
    }
    componentWillUnmount() {
        BackHandler.removeEventListener('hardwareBackPress', this.handleBackPress);
        if (tabletDevice) {
            Orientation.removeDeviceOrientationListener(this._onOrientationDidChange);
        }
        this.appstate?.remove();
        this.linking?.remove();
        sduiObserver?.unsubscribe();
        checkIfMaintenanceObserver?.unsubscribe();
        this.keyboardDidHideListener?.remove();
        chatBotTriggerObserver?.unsubscribe();
    }

    _keyboardDidShow = e => {
        keyboardHeight = e.endCoordinates.height
        this.setState({ refresh: !this.state.refresh, isKeyboardDown: false })
        Animated.timing(this.state.animatedheight, {
            toValue: tabletDevice && this.state.orientation?.includes(LANDSCAPE) ? Dimensions.get('window').height * .02 : Dimensions.get('window').height * .05,
            duration: 250,
            useNativeDriver: false
        }).start(() => {
        })
        Animated.timing(this.state.animatedDecorator, {
            toValue: tabletDevice && this.state.orientation?.includes(LANDSCAPE) ? -Dimensions.get('window').height * .10 : -Dimensions.get('window').height * .10,
            duration: 250,
            useNativeDriver: false
        }).start(() => {
        })
    }

    _keyboardDidHide = () => {
        keyboardHeight = undefined;
        this.setState({ isKeyboardDown: true })
        if (instituteNameList.length == 0 || this.state.errorLoading || instNotFound || !connection.isConnectedFun()) {
            if (this.refs["searchInstituteName"]) {
                this.refs["searchInstituteName"].blur();
            }
            this.setState({ isFocused: false })
        }
        Animated.timing(this.state.animatedheight, {
            toValue: Dimensions.get('window').height * .14,
            duration: 250,
            useNativeDriver: false
        }).start(() => {
        })
        Animated.timing(this.state.animatedDecorator, {
            toValue: 0,
            duration: 250,
            useNativeDriver: false
        }).start(() => {
        })
    }

    handleBackPress = () => {
        this.closeSearch();
        if (varProvider.atHelpFromLogin) {
            return false;
        }
        else if (stateJson["activeLogin"] == "SI") {
            BackHandler.exitApp()
        }
        else if (stateJson["activeLogin"] == "Login" && env.APP === "MyLOFT") {
            this.performLayoutAnimation();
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
            this.setState(stateJson);
            this.logScreenViewEvent(screenNames.SelectInstitute, screenNames.DynamicLogin);
            analyticsProvider.logPosthogAnalyticsScreenJson(screenNames.SelectInstitute)
            EStyleSheet.build(colors)
            this.setState({ render: false }, () => this.setState({ render: true }));
        }
        else if (stateJson["activeLogin"] == "FP") {
            stateJson["activeLogin"] = "Login";
            if (insHeightJson[varProvider.instituteId]) {
                this.performLayoutAnimation();
            }
            this.resetState();
            this.logScreenViewEvent(screenNames.ForgotPassword, screenNames.DynamicLogin);
            analyticsProvider.logPosthogAnalyticsScreenJson(screenNames.ForgotPassword)
        }
        else if (stateJson["activeLogin"] == "SignUp") {
            this.login()
        }
        else {
            return false;
        }
        return true;
    }

    _handleAppStateChange = (nextAppState) => {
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

    waitForNavigationInit() {
        return new Promise((resolve) => {
            var localRetryCount = 10;
            var localInterval = setInterval(() => {
                if (this.props.navigation) {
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

    navBackToLogin(shouldResetAppState) {
        //first come back to login screen from any other screen using this uid
        if (env.APP === "MyLOFT") {
            this.props.navigation.dispatch(
                CommonActions.navigate({
                    name: 'DynamicLogin',
                })
            );
            //reset the state as if the app has launched
            if (shouldResetAppState) {
                instituteNameList = [];
                this.setState({
                    activeLogin: "",
                    instituteImage: imageJson.placeholder_logo
                });
            }
        }
    }

    // to handle deep link when app is already in foreground
    _handleOpenURL(event) {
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
                    this.getInstituteInfo(iid);
                }

                if (splitUrlType === "reset-password" || splitUrlType === "create-password") {
                    this.props.navigation.navigate('SimpleBrowserView', { "url": event.url, "refScreen": screenNames.DynamicLogin, "callbackLoginFromDL": this.callbackLoginFromDL.bind(this), "callbackResumeLoginCheck": this.callbackResumeLoginCheck.bind(this) });
                    varProvider.deepLinkUrl = "";
                }
                else if (splitUrlType === "verify") {
                    var isLoggedIn = false
                    if (this.state.verificationModal) {
                        isLoggedIn = true
                        this.closeVerificationModal()
                    }
                    this.props.navigation.navigate('SimpleBrowserView', { "url": event.url, "refScreen": screenNames.DynamicLogin, "callbackCheckVerifyEmail": this.callbackCheckVerifyEmail.bind(this), "isLoggedIn": isLoggedIn, "callbackResumeLoginCheck": this.callbackResumeLoginCheck.bind(this) });
                    varProvider.deepLinkUrl = "";
                }
            }
            else if (varProvider.deepLinkUrl.indexOf("?url=") != -1) { //prefix redirect url case    
                const iId = commonFunProvider.extractValue(varProvider.deepLinkUrl).instituteId;
                if (iId) {
                    this.getInstituteInfo(iId);
                    varProvider.autoRedirectURL = varProvider.deepLinkUrl;
                    varProvider.deepLinkUrl = "";
                }
            }
            else if (varProvider.deepLinkUrl.includes("institute=")) {
                if (varProvider.deepLinkUrl.indexOf("login?institute=") != -1) {
                    var insId = varProvider.deepLinkUrl.split("login?institute=").pop();
                    this.navBackToLogin(true);
                    this.getInstituteInfo(insId);
                    varProvider.deepLinkUrl = "";
                }
                // Sign up screen for specific institute deeplink
                else if (varProvider.deepLinkUrl.indexOf("register?institute=") != -1) {
                    var insId = varProvider.deepLinkUrl.split("register?institute=").pop();
                    this.navBackToLogin(true);
                    this.getInstituteInfo(insId, "SignUp");
                    varProvider.deepLinkUrl = "";
                }
                // Forgot password for specific institute deeplink
                else if (varProvider.deepLinkUrl.indexOf("forgot-password?institute=") != -1) {
                    var insId = varProvider.deepLinkUrl.split("forgot-password?institute=").pop();
                    this.navBackToLogin(true);
                    this.getInstituteInfo(insId, "FP");
                    varProvider.deepLinkUrl = "";
                }
            }
            // Login screen deeplink
            else if (varProvider.deepLinkUrl.indexOf("login") != -1) {
                if (env.APP === "MyLOFT") {
                    this.navBackToLogin(false);
                    //reset the state as if the app has launched
                    instituteNameList = [];
                    this.setState({
                        activeLogin: ""
                    });
                    this.selectedInstitute();
                }
                varProvider.deepLinkUrl = "";
            }
            else if (varProvider.deepLinkUrl.includes("browse/profile")) {
                // Help and feedback deeplink
                if (varProvider.deepLinkUrl.indexOf("browse/profile/settings/help-center/help-feedback") != -1) {
                    this.navBackToLogin(false);
                    this.openHelpCenter();
                }
                // Tutorial guide deeplink
                else if (varProvider.deepLinkUrl.indexOf("browse/profile/settings/help-center/tutorial-guide") != -1) {
                    this.navBackToLogin(false);
                    this.learnMore();
                } else {
                    this.resetToLogin();
                }
            }
            else if (varProvider.deepLinkUrl.includes("legal/")) {
                // Term and conditions deeplink
                if (varProvider.deepLinkUrl.indexOf("legal/terms-condition") != -1) {
                    this.navBackToLogin(false);
                    this.openTermsOfService();
                }
                // Privacy policy deeplink
                else if (varProvider.deepLinkUrl.indexOf("legal/privacy-policy") != -1) {
                    this.navBackToLogin(false);
                    this.openPrivacyPolicy();
                }
            }
            //If user not loggedIn and open deeplink
            else if (deepLinkExist()) {
                if (env.APP === "MyLOFT") {
                    this.navBackToLogin(false);
                    instituteNameList = [];
                    this.setState({
                        activeLogin: ""
                    });
                    this.selectedInstitute();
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

    initMaxHeight() {
        var screenHeight = Dimensions.get('window').height;
        screenWidth = Dimensions.get('window').width;
        if (screenHeight < 480) {
            modalHeight = 250;
            //landscape mode
            if (Platform.OS === 'ios') {
                this.setState({ isMaxHeight: true, screenHeight: screenHeight });
            } else {
                this.setState({ isMaxHeight: true, screenHeight: screenHeight - 24 });
            }
        }
        else {
            modalHeight = screenHeight / 3;
            //portrait mode
            if (Platform.OS === 'ios') {
                this.setState({ isMaxHeight: false, screenHeight: screenHeight });
            } else {
                this.setState({ isMaxHeight: false, screenHeight: screenHeight - 24 });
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
    callbackLoginFromDL(autoLogin, type) {
        if (deepLinkInsID && !this.state.isInstituteSelected) {
            this.getInstituteInfo(deepLinkInsID, type);
        }
        if (autoLogin) {
            this.encryptShortLiveToken(autoLogin.token, type)
        }
        else if (type === "FP" && this.state.isInstituteSelected) {
            this.forgotPassword()
        }
        else {

        }
    }

    callbackCheckVerifyEmail(result, type) {
        if (result) {
            if (result.isLoggedIn) {
                this.onVerificationModal()
            }
            else {
                this.encryptShortLiveToken(result.token, type)
            }
        }
        else {

        }
    }

    // To throw user to select institute screen in case in no other active screen is selected
    callbackResumeLoginCheck() {
        if (this.state.activeLogin === "" && env.APP == "MyLOFT") {
            this.setState({ activeLogin: 'SI', isInstituteSelected: false, isStandalone: false });
        }
    }

    //when clicked on checkbox to accept privacy policy and terms of services
    acceptPolicy() {
        if (this.state.isPolicyAccepted) {
            this.setState({
                isPolicyAccepted: false,
            });
        } else {
            this.setState({
                isPolicyAccepted: true,
                sfPolicyInvalid: false
            });
        }
    }

    openPrivacyPolicy() {
        const { navigate } = this.props.navigation;
        navigate('PrivacyPolicy', { isPrivacyPolicy: true, pageTitle: translate('PRIVACY_POLICY'), "isModal": true, "refScreen": screenNames.SignUp });
    }

    openUsagePolicy() {
        const { navigate } = this.props.navigation;
        navigate('UsagePolicy', { isPrivacyPolicy: true, pageTitle: translate('USAGE_POLICY'), "isModal": true, "refScreen": screenNames.SignUp });
    }

    openTermsOfService() {
        const { navigate } = this.props.navigation;
        navigate('PrivacyPolicy', { isPrivacyPolicy: false, pageTitle: translate("TERMS_SERVICES"), "isModal": true, "refScreen": screenNames.SignUp });
    }

    // to check whether institute has Email protocol available
    isEmailProtocolExist(item, isLocalObject) {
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
    isEmailAPIProtocolExist(item, isLocalObject) {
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

    loadtheme = (theme) => {
        let tempTheme = theme;
        tempTheme["$theme"] = apiProvider.generateUUID();
        const mergedTheme = { ...colors, ...tempTheme };
        EStyleSheet.build(mergedTheme);
        this.setState({ render: false }, () => this.setState({ render: true }));
    }

    // select signin type for selected institute
    async onPressInstitute(item) {
        stateJson.isStandalone = item.standaloneURL ? true : false
        if (item.standaloneURL) {
            this.getStandaloneConfig(item.standaloneURL)
        } else {
            varProvider.isAiChatbotEnabled = item.isAiChatbotEnabled;
            chatBotProvider.resetErrorCounters(TriggerKeys.NoInstituteFound); //reset NoInstituteFound error code when select institute
            this.clearTrigger();
            chatBotProvider.triggerAIChatBot({ reset: true, screenNames: varProvider.activeScreen });
            stateJson.reloadSDUI = true;
            this.setState({ reloadSDUI: true })
            varProvider.instituteId = item.id;
            varProvider.instituteName = item.title;
            sduiDataProvider.checkSDUIJson(false, false);
            otherProtocols = [];
            instNotFound = false;
            stateJson["activeLogin"] = 'Login';
            let isEmailProtocolExist = this.isEmailProtocolExist(item, true);
            let isEmailAPIProtocolExist = this.isEmailAPIProtocolExist(item, true);
            if (!isEmailProtocolExist && isEmailAPIProtocolExist) {
                this.isEmailApi = true
            } else {
                this.isEmailApi = false
            }
            for (var i = 0; i < item.protocol.length; i++) {
                if (i > 0 && otherProtocols.length != 0 && !otherProtocols.includes("or") && !(isEmailAPIProtocolExist && isEmailProtocolExist && item.protocol.length == 2)) {
                    otherProtocols.push("or")
                }
                if (item.protocol[i].protocol.name == "Email API" && isEmailProtocolExist) {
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
            stateJson.signUpExist = isEmailProtocolExist ? item.allowUserRegistration : false;
            // if sign up is allowed then we should not show registration instructions even if hasRegInstructions is true
            stateJson.hasRegInstructions = item.allowUserRegistration ? false : item.hasRegInstructions;
            stateJson.requireUserLibNumber = item.requireUserLibNumber == true ? true : false;
            if (!item.allowUserRegistration) {
                if (item.hasRegInstructions) {
                    this.getInstituteRegGraph(item.id);
                }
            }
            ;
            this.logScreenViewEvent(screenNames.DynamicLogin, screenNames.SelectInstitute);
            analyticsProvider.logPosthogAnalyticsScreenJson(screenNames.DynamicLogin)

            this.getInstituteInfoQuery(item.id).then((result) => {
                let imageUrl = result["appConfig"]["logoUrl"];
                this.cacheAndShowImage(imageUrl);
            })
        }
    }

    //to select allowed reg domain from list
    onPressRegDomain = (domain) => {
        let selectRegDomain = searchText.split("@", 1)[0] + "@" + domain;
        searchedRegDomains = []
        alreadyScrolled = false;
        this.setState({ sfEmailValue: selectRegDomain }, () => this.onsfEmailBlur())
    }

    cacheAndShowImage(imageUrl) {
        Image.prefetch(imageUrl).then(() => {
            instituteLogoUrl = imageUrl;
            if (stateJson["activeLogin"] == "Login") {
                stateJson["instituteImage"] = imageUrl;
                this.setState({
                    instituteImage: imageUrl
                });
            }
        }).catch((error) => {
            // console.log('prefetch error', error)
        });
    }

    selectedInstitute = () => {
        this.performLayoutAnimation();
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
        stateJson["instituteImage"] = imageJson.placeholder_logo;
        EStyleSheet.build(colors)
        this.setState({ render: false }, () => this.setState({ render: true }));
        this.setState(stateJson);
        this.closeSearch();
        this.logScreenViewEvent(screenNames.SelectInstitute, screenNames.DynamicLogin);
        analyticsProvider.logPosthogAnalyticsScreenJson(screenNames.SelectInstitute)
    }

    buttonCallback() {
        this.setState({ dataLoading: true })
        if (searchText.length != 0) {
            retry = true;
            this.getInstituteNameListGraph(searchText, currentRandomId);
        }
    }

    renderEmpty = () => {
        return (
            <View>
                {this.state.errorLoading && connection.isConnectedFun() && !this.state.dataLoading ?
                    <View>
                        <EmptyScreen
                            Title={graphError && graphError.success == undefined ? graphError.shortDesc : translate("TECHNICAL_EMPTY")}
                            Text={graphError ? graphError.desc : translate("TECHNICAL_EMPTY_DATA1")}
                            isButton={true}
                            buttonText={translate("SU_EMPTY")}
                            buttonCallback={this.buttonCallback.bind(this)}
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
                        !connection.isConnectedFun() && !this.state.dataLoading ?
                            <View>
                                <EmptyScreen
                                    Title={translate("INTERNET_EMPTY")}
                                    Text={translate("INTERNET_EMPTY_DATA1")}
                                    isButton={true}
                                    buttonText={translate("SU_EMPTY")}
                                    buttonCallback={this.buttonCallback.bind(this)}
                                />
                            </View>
                            :
                            null
                    )
                }
            </View>
        );
    }
    renderInstituteList = ({ item }) => {
        return (
            <TouchableOpacity
                activeOpacity={0.5}
                onPress={() => { this.onPressInstitute(item) }}
                style={styles.instituteTextContainer}>
                <Text style={[CommonFontStyles.subTitle2_medium, styles.instituteText]}>{item.title}</Text>
            </TouchableOpacity>
        );
    }

    keyExtractor = (item) => item.id;

    instituteListSeparator = () => <View style={styles.separator} />
    onFocus() {
        this.setState({ isFocused: true });
        this.clearTrigger();
        if (tabletDevice) {
            Orientation.getDeviceOrientation((orientationState) => {
                this.setState({ orientation: orientationState })
            })
        }
    }

    onBlur() {
        this.setState({ isFocused: false });
        this.performLayoutAnimation();
        if (tabletDevice) {
            Orientation.getDeviceOrientation((orientationState) => {
                this.setState({ orientation: orientationState })
            })
        }
    }

    openHelpCenter = () => {
        if (connection.isConnectedFun()) {
            const { navigate } = this.props.navigation;
            varProvider.atHelpFromLogin = true;
            navigate('Help', { "fromLogin": true, "isModal": true, "refScreen": screenNames.DynamicLogin });
        }
        else {
            let props = {
                type1: toastProvider.TOAST_ERROR,
                title1: translate("PLEASE_CONNECT")
            }
            toastProvider.show(props);
        }
    }

    performLayoutAnimation() {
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

    closeSearch() {
        instNotFound = false;
        if (this.refs["searchInstituteName"]) {
            this.refs["searchInstituteName"].clear();
            if (Platform.OS === 'ios') {
                this.refs["searchInstituteName"].setNativeProps({ text: ' ' });
                setTimeout(() => {
                    this.refs["searchInstituteName"].clear();
                }, 5);
            }
        }
        instituteNameList = [];
        this.setState({
            refresh: !this.state.refresh
        })
    }

    logScreenViewEvent(current, previous) {
        let screenViewJson = {
            "name": current,
            "previous": previous
        };
        analyticsProvider.logAnalyticsJson("ScreenView", screenViewJson);
    }

    closeActionSheetModal = () => {
        this.setState({ regDomainModal: false });
    }

    renderAuthFooter = (content) => {
        if (this.state.signUpExist || this.state.hasRegInstructions || content?.props?.["showHelpButton"] || content?.props?.["showTutorialButton"] || this.state.activeLogin == "SI") {
            return (
                <>
                    {(this.state.isKeyboardDown || Platform.OS === 'ios') &&
                        <View
                            onLayout={(e) => { this.setState({ bottomViewHeight: e?.nativeEvent?.layout?.height }) }}
                            style={[{
                                paddingBottom: (this.state.isDescriptionAvailable ? moderateScale(12) : Platform.OS == 'android' ? moderateScale(20) : moderateScale(40)),
                                marginBottom: (this.state.isDescriptionAvailable ? this.state.announcmentHeight : undefined),
                                backgroundColor: EStyleSheet.value("$headerTop")
                            },
                            styles.learnMoreContainer]}
                        >
                            {
                                (this.state.activeLogin === "Login" || this.state.activeLogin === "SignUp" || !this.state.activeLogin === "FP") && (this.state.signUpExist || this.state.hasRegInstructions) &&
                                <View style={styles.signUpView}>
                                    <Text style={[CommonFontStyles.subTitle3_regular, styles.learnMoreText]}>{this.state.activeLogin === "SignUp" ? translate("SIGNIN_ACCOUNT_TEXT") : translate("SIGNUP_ACCOUNT_TEXT")}  </Text>
                                    <TouchableOpacity style={{ justifyContent: "center" }} activeOpacity={0.5} disabled={!this.state.signUpExist && instructions === ""} onPress={this.state.activeLogin === "Login" ? this.signUp : this.login}>
                                        <Text style={!this.state.signUpExist && this.state.activeLogin === "Login" && instructions === "" ? [styles.otherButtonSUDisable, CommonFontStyles.subTitle1_bold] : [styles.otherButtonSU, CommonFontStyles.subTitle1_bold]}>{this.state.activeLogin === "SignUp" ? translate("LF_SIGNIN") : translate('LF_SIGNUP')}</Text>
                                    </TouchableOpacity>
                                </View>
                            }
                            {(content?.props?.["showHelpButton"] || content?.props?.["showTutorialButton"] || this.state.activeLogin == "SI") &&
                                <View style={[styles.bottomView]}>
                                    <View style={[styles.row]}>
                                        <View style={styles.bottomRightView}>
                                            {(content?.props?.["showHelpButton"] || this.state.activeLogin == "SI") &&
                                                <TouchableOpacity hitSlop={12} onPress={() => {
                                                    this.openHelp(this.state.instituteData?.[content?.["componentIdentifier"]])
                                                }} style={styles.row} activeOpacity={0.8}>
                                                    <GradientIcon onClose={this.closeAIChatBotTooltip} isToolTipVisible={this.state.aiChatBotTooltipEnabled} angle={90} colors={[EStyleSheet.value("$primary"), EStyleSheet.value("$secondary")]}>
                                                        <CustomIcon name="icon-help-line-new" size={moderateScale(18)} color={EStyleSheet.value("$iconOther")} />
                                                    </GradientIcon>
                                                    <Text style={[CommonFontStyles.subTitle2_medium, styles.subHelp]}>{translate('HELP')}</Text>
                                                </TouchableOpacity>
                                            }
                                            {(content?.props?.["showTutorialButton"] || this.state.activeLogin == "SI") &&
                                                <TouchableOpacity hitSlop={12} onPress={() => {
                                                    this.openTutorial(this.state.instituteData?.[content?.["componentIdentifier"]])
                                                }} style={[styles.row, { marginStart: moderateScale(22) }]}
                                                    activeOpacity={0.8}
                                                >
                                                    <CustomIcon name="icon-info-line" size={moderateScale(18)} color={EStyleSheet.value("$iconOther")} />
                                                    <Text style={[CommonFontStyles.subTitle2_medium, styles.subHelp]}>{translate('SHOW_TUTORIAL')}</Text>
                                                </TouchableOpacity>
                                            }
                                        </View>
                                    </View>
                                </View>
                            }
                        </View>
                    }
                </>
            )
        } else {
            return null
        }

    }

    handleScroll = event => {
        Animated.event(
            [{ nativeEvent: { contentOffset: { y: this.state.Offset } } }],
            { useNativeDriver: false }
        )(event);
    };

    DownloadInstituteApp = () => {
        return (
            <View style={styles.container}>
                <Text style={styles.title}>{translate("DOWNLOADAPP_TITLE")}</Text>
                <Text style={styles.subtitle}>{translate("DOWNLOADAPP_SUBTITLE")}</Text>
                <TouchableOpacity style={styles.button} onPress={this.openStoreLink}>
                    <CustomIcon size={moderateScale(20)} color={EStyleSheet.value("$white")} style={styles.icon} name={"icon-download-line"} />
                    <Text style={styles.buttonText}>Download Institute App</Text>
                </TouchableOpacity>
            </View>
        );
    };

    openStoreLink = () => {
        Linking.openURL(storeUrl)
    }

    renderAuthForm = (content) => {
        return (
            <>
                <View style={styles.mainContainer}>
                    <KeyboardAwareScrollView
                        showsVerticalScrollIndicator={false}
                        ref={(ref) => { this.scrollListReftop = ref; }}
                        onScroll={this.handleScroll}
                        scrollEventThrottle={16}
                        style={{ paddingTop: moderateScale(this.state.bottomLogoPos ? 40 : 12) }}
                        innerRef={ref => { this.scroll = ref }}
                        bounces={false} keyboardShouldPersistTaps="handled"
                        contentContainerStyle={[((this.state.activeLogin === "SignUp" && !this.state.signUpExist) || (this.state.isStandalone && env.APP === "MyLOFT")) ? { flex: 1 } : { flex: 0 },
                        {
                            paddingBottom: this.state.bottomViewHeight + this.state.announcmentHeight + moderateScale(40)
                        }]} >
                        {this.state.isInstituteSelected && (
                            <View style={styles.selectedInstituteContainerView}>
                                {/* <TouchableOpacity
                                    disabled={env.APP !== "MyLOFT"}
                                    activeOpacity={0.8}
                                    style={env.APP === "MyLOFT" && styles.selectedInstituteTextContainer}
                                    onPress={this.selectedInstitute}>
                                    <Text ellipsizeMode="tail" style={[CommonFontStyles.header1_bold, styles.selectedInstituteText]}>
                                        {instituteName}
                                    </Text>
                                    {env.APP === "MyLOFT" && <CustomIcon style={styles.downArrowLine} size={moderateScale(12)} name="icon-down-line" color={EStyleSheet.value('$iconOther')} />}
                                </TouchableOpacity> */}

                                {content.props?.tagLine &&
                                    <Text style={[CommonFontStyles.header2_semiBold, styles.tagLine]} numberOfLines={2}>{content.props?.tagLine}</Text>
                                }
                            </View>
                        )}
                        {this.state.activeLogin != "" && this.state.isInstituteSelected &&
                            <View style={[styles.signInInstituteView]}>
                                {this.state.activeLogin == "FP" && <Text style={[CommonFontStyles.header1_bold, styles.signInInstituteText]}>{translate("FP")}</Text>}
                                {this.state.activeLogin == "FP" &&
                                    <Text
                                        style={[CommonFontStyles.subTitle3_regular, styles.subTextFB]}>{translate("EMAIL_INSTRUCTION")}</Text>}
                            </View>
                        }
                        {this.state.activeLogin == "Login" && this.state.isInstituteSelected && !(this.state.isStandalone && env.APP === "MyLOFT") &&
                            otherProtocols.map((item, index) => (
                                this.processLoginProtocols(item, index)
                            ))
                        }
                        {(this.state.isStandalone && env.APP === "MyLOFT") && this.DownloadInstituteApp()}

                        {this.state.activeLogin == "FP" &&
                            <View>
                                <View style={styles.iconInputFP}>
                                    <TextBox
                                        autoCapitalize="none"
                                        refer={ref => this.fpEmail = ref}
                                        onSubmitEditing={() => { this.onResetPress() }}
                                        maxLength={config.emailMax}
                                        disableFullscreenUI={true}
                                        autoCorrect={false}
                                        disabled={!isPasswordReseted}
                                        keyboardType='email-address'
                                        returnKeyType="go"
                                        error={this.state.fpEmailValue.length > 0 && (this.state.fpEmailInvalid ? true : false)}
                                        errorText={translate("SF_EMAIL_VALIDATION")}
                                        placeholder={translate("RP_EMAIL")}
                                        onChangeText={(text) => {
                                            this.setState({ fpEmailValue: text })
                                            this.setState({ isErrorInfoVisibleFB: false })
                                            this.setState({ isResendLink: false })
                                            this.onfpEmailBlur(text);
                                        }
                                        }
                                        underlineColorAndroid="transparent"
                                        onFocus={() => {
                                            this.setState({ fpEmailFocused: true });
                                        }}
                                        onBlur={() => {
                                            this.onfpEmailBlur();
                                        }}
                                    />
                                </View>
                                {
                                    this.state.isErrorInfoVisibleFB &&
                                    <View style={{ marginHorizontal: moderateScale(16) }}>
                                        <LoginInfoComponent
                                            error={this.state.isErrorType}
                                            title={this.state.errorInfoText} />
                                    </View>
                                }

                                <View style={styles.otherButtonContainerFP}>
                                    <View style={{ flex: 1 }}>
                                        <TouchableOpacity
                                            activeOpacity={0.8}
                                            style={styles.cancel}
                                            onPress={() => {
                                                this.setState({ isResendLink: false })
                                                isPasswordReseted = false;
                                                this.setState({ counter: 60 })
                                                clearInterval(this.state.timer);
                                                this.login()
                                            }}>
                                            <Text style={[CommonFontStyles.header2_semiBold, styles.otherButtonCancel]}>{translate("BACK")}</Text>
                                        </TouchableOpacity>
                                    </View>
                                    <View style={{ flex: 1 }}>
                                        <TouchableOpacity
                                            disabled={(isPasswordReseted || this.state.fpEmailValue.length == 0 || this.state.fpEmailInvalid) ? true : false}
                                            activeOpacity={0.8}
                                            style={[(isPasswordReseted || this.state.fpEmailValue.length == 0 || this.state.fpEmailInvalid) ? styles.submitButtonFPContainerdisabled : styles.submitButtonFPContainer]}
                                            onPress={() => { this.onResetPress(false) }}>
                                            {
                                                this.state.isFPLoading ?
                                                    <ActivityIndicator size={activityIndicatorSize} color={EStyleSheet.value('$white')} />
                                                    :
                                                    <Text style={[CommonFontStyles.header1_bold, styles.submitButtonTextFB]}>{this.state.isResendLink ? translate("FP_RESEND") : translate("RP_RESET")}</Text>
                                            }
                                        </TouchableOpacity>

                                        {
                                            isPasswordReseted &&
                                            <Text style={[CommonFontStyles.body1, { color: EStyleSheet.value('$scarlet'), marginTop: moderateScale(6) }]}>{translate("TRY_AGAIN_COUNTER", { counter: this.state.counter })}</Text>
                                        }
                                    </View>
                                </View>
                            </View>
                        }

                        {this.state.activeLogin == "SignUp" &&
                            <View style={{ flex: 1, marginHorizontal: moderateScale(16), }}>
                                {this.state.signUpExist || !this.state.hasRegInstructions ?
                                    <View style={styles.mainContainer}>
                                        {this.state.requireUserLibNumber &&
                                            <View style={[styles.iconInputnew, this.state.sfLibCardNoInvalid && this.state.sfLibCardNoTouched && styles.invalidIconInput, !this.state.sfLibCardNoInvalid && this.state.sfLibCardNoTouched && styles.validIconInput]}>
                                                <TextBox
                                                    autoCapitalize="none"
                                                    refer={ref => this.sfLibCardNo = ref}
                                                    onSubmitEditing={() => { this.sfFullName.focus() }}
                                                    maxLength={config.LibCardNoMax}
                                                    blurOnSubmit={false}
                                                    disableFullscreenUI={true}
                                                    autoCorrect={false}
                                                    returnKeyType="next"
                                                    placeholder={translate("SF_LIBRARY_CARD_NO")}
                                                    onChangeText={(text) => this.setState({ sfLibCardNoValue: text })}
                                                    underlineColorAndroid="transparent"
                                                    onFocus={() => {
                                                        this.setState({ sfLibCardNoFocused: true });
                                                    }}
                                                    onBlur={() => {
                                                        this.onsfLibCardNoBlur();
                                                    }}
                                                />
                                            </View>
                                        }

                                        <View style={[styles.iconInputnew, this.state.sfFullNameInvalid && this.state.sfFullNameTouched && styles.invalidIconInput, !this.state.sfFullNameInvalid && this.state.sfFullNameTouched && styles.validIconInput]}>
                                            <TextBox
                                                autoCapitalize="none"
                                                refer={ref => this.sfFullName = ref}
                                                onSubmitEditing={() => { this.sfEmail.focus() }}
                                                maxLength={config.fullNameMax}
                                                blurOnSubmit={false}
                                                disableFullscreenUI={true}
                                                autoCorrect={false}
                                                error={(this.state.sfFullNameInvalid && this.state.sfFullNameTouched) ? true : false}
                                                errorText={
                                                    (this.state.sfFullNameInvalid && this.state.sfFullNameValue.length != 0) ? translate("FULL_NAME_VALIDATION") :
                                                        this.state.sfFullNameValue.length == 0 ? translate("FULL_NAME_EMPTY_VALIDATION") : null
                                                }
                                                returnKeyType="next"
                                                placeholder={translate("SF_FULLNAME")}
                                                onChangeText={(text) => {
                                                    this.setState({ sfFullNameValue: text })
                                                    var regFirstName = config.fullNameRegex;
                                                    if (text && text.trim() && regFirstName.test(text) && text.length < config.fullNameMax) {
                                                        this.setState({ sfFullNameInvalid: false })
                                                    } else {
                                                        this.setState({ sfFullNameInvalid: true })
                                                    }
                                                }}
                                                underlineColorAndroid="transparent"
                                                onFocus={() => {
                                                    this.setState({ sfFullNameFocused: true });
                                                }}
                                                onBlur={() => {
                                                    this.onsfFullNameBlur();
                                                }}
                                            />
                                        </View>
                                        <View style={{ width: "100%" }}>
                                            <View style={[styles.iconInputnew, this.state.sfEmailInvalid && this.state.sfEmailTouched && styles.invalidIconInput, !this.state.sfEmailInvalid && this.state.sfEmailTouched && styles.validIconInput]}>
                                                <TextBox
                                                    autoCapitalize="none"
                                                    refer={ref => this.sfEmail = ref}
                                                    onSubmitEditing={() => { this.sfPassword.focus() }}
                                                    maxLength={config.emailMax}
                                                    blurOnSubmit={false}
                                                    disableFullscreenUI={true}
                                                    autoCorrect={false}
                                                    error={this.state.sfEmailTouched && this.state.sfEmailInvalid ? true : false}
                                                    errorText={
                                                        this.state.sfregDomainInvalid ? (translate("SF_EMAIL_VALIDATION2", { regDomains: regDomains.join(', ') })) :
                                                            this.state.sfEmailInvalid && !this.state.sfregDomainInvalid && (translate("SF_EMAIL_VALIDATION"))
                                                    }
                                                    keyboardType='email-address'
                                                    // returnKeyType="next"
                                                    placeholder={translate("LF_EMAIL")}
                                                    onChangeText={(text) => {
                                                        this.handleRegDomainFilter(text)
                                                        // if (this.state.sfEmailTouched){
                                                        this.checkSignupEmailVal(text)
                                                        // }
                                                    }}
                                                    value={this.state.sfEmailValue}
                                                    underlineColorAndroid="transparent"
                                                    onFocus={() => {
                                                        this.setState({ sfEmailFocused: true });
                                                    }}
                                                    onBlur={() => {
                                                        searchedRegDomains = [];
                                                        alreadyScrolled = false;
                                                        this.onsfEmailBlur();
                                                    }}
                                                    regDomains={regDomains}
                                                    regDomainOnPress={() => {
                                                        this.showTooltip();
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
                                                    extraData={this.state.refresh}
                                                    ListEmptyComponent={this.renderEmpty}
                                                    renderItem={({ item }) =>
                                                        <TouchableOpacity activeOpacity={0.5} onPress={() => { this.onPressRegDomain(item) }} style={styles.instituteTextContainer} key={item}>
                                                            <Text
                                                                style={[CommonFontStyles.subTitle2_medium, styles.instituteText]}>{item}</Text>
                                                        </TouchableOpacity>
                                                    }
                                                />
                                            )}
                                        </View>
                                        <View
                                            style={[styles.iconInputnew, { zIndex: -2, },
                                            this.state.sfPasswordInvalid && this.state.sfPasswordTouched && styles.invalidIconInput, !this.state.sfPasswordInvalid && this.state.sfPasswordTouched && styles.validIconInput]}>
                                            <TextBox
                                                autoCapitalize="none"
                                                refer={ref => this.sfPassword = ref}
                                                onSubmitEditing={() => { this.onSignupPress() }}
                                                maxLength={config.passwordMax}
                                                disableFullscreenUI={true}
                                                autoCorrect={false}
                                                error={(this.state.sfPasswordInvalid && this.state.sfPasswordTouched) ? true : false}
                                                errorText={
                                                    this.state.sfPasswordTouched &&
                                                    this.state.sfPasswordInvalid &&
                                                    translate("SF_PASSWORD_VALIDATION2")}
                                                returnKeyType="go"
                                                placeholder={translate("LF_PASSWORD")}
                                                onChangeText={(text) => {
                                                    this.onsfPasswordBlur(text);
                                                    this.setState({ sfPasswordValue: text })
                                                }}
                                                underlineColorAndroid="transparent"
                                                onFocus={() => {
                                                    this.setState({ sfPasswordFocused: true });
                                                }}
                                                onBlur={() => {
                                                    this.onsfPasswordBlur();
                                                }}
                                                isSecure={this.state.sfIsSecure}
                                            />

                                        </View>
                                        <View style={[styles.iconInputnew, { zIndex: -2, }]}>
                                            <TextBox
                                                autoCapitalize="none"
                                                refer={ref => this.cfPassword = ref}
                                                onSubmitEditing={() => { this.onSignupPress() }}
                                                maxLength={config.passwordMax}
                                                disableFullscreenUI={true}
                                                autoCorrect={false}
                                                error={this.state.cfPasswordValue.length > 0 ? (this.state.sfPasswordValue != this.state.cfPasswordValue) ? true : false : null}
                                                errorText={translate("CP_MESAAGE")}
                                                returnKeyType="go"
                                                placeholder={translate("CONFIRM_PASS")}
                                                // secureTextEntry={this.state.sfIsSecure}
                                                onChangeText={(text) => this.setState({ cfPasswordValue: text })}
                                                underlineColorAndroid="transparent"
                                                onFocus={() => {
                                                    this.setState({ cfPasswordFocused: true });
                                                }}
                                                // onBlur={() => {
                                                //   this.onsfPasswordBlur();
                                                // }}
                                                isSecure={this.state.sfIsSecure}
                                            />
                                        </View>

                                        <CheckBox
                                            containerStyle={styles.cbContainerView}
                                            style={styles.cbView}
                                            onClick={() => { this.acceptPolicy(); }}
                                            isChecked={this.state.isPolicyAccepted}
                                            rightTextView={
                                                <View style={styles.cbTextView}>
                                                    <Text style={[CommonFontStyles.Overline, styles.cbText]}>
                                                        {translate("TERMS_AND_PRIVACY", { appname: env.APP }) + " "}
                                                        <Text
                                                            onPress={() => { this.openTermsOfService() }}
                                                            style={[CommonFontStyles.subTitle1_bold, styles.cbTextLink]}>{translate("LOGIN_TERMS")} </Text>
                                                        <Text style={[CommonFontStyles.body2, styles.cbText]}>{translate("LOGIN_AND")} </Text>
                                                        <Text
                                                            onPress={() => { this.openUsagePolicy() }}
                                                            style={[CommonFontStyles.subTitle1_bold, styles.cbTextLink]}>{translate("USAGE_POLICY")}</Text>
                                                        <Text style={[CommonFontStyles.body2, styles.cbText]}> {translate("LOGIN_AND_INSTITUTES")} </Text>
                                                        <Text
                                                            onPress={() => { this.openPrivacyPolicy() }}
                                                            style={[CommonFontStyles.subTitle1_bold, styles.cbTextLink]}>{translate("LOGIN_POLICY")}</Text>
                                                        <Text style={[CommonFontStyles.body2, styles.cbText]}> {translate("PRIVACY_NOTICE_ES_TEXT")} </Text>
                                                    </Text>
                                                </View>
                                            }
                                            checkBoxColor={this.state.isPolicyAccepted ? EStyleSheet.value('$primary') : (this.state.sfPolicyInvalid ? this.state.cbInvalidColor : EStyleSheet.value('$text6'))}
                                        />

                                        <TouchableOpacity
                                            disabled={
                                                (this.state.sfFullNameValue.length == 0 || this.state.sfFullNameInvalid) ||
                                                    (this.state.sfEmailValue.length == 0) ||
                                                    (this.state.sfPasswordValue.length == 0) ||
                                                    (this.state.sfPasswordInvalid) ||
                                                    (this.state.sfPasswordValue != this.state.cfPasswordValue) ||
                                                    (this.state.sfEmailInvalid) ||
                                                    (!this.state.isPolicyAccepted)
                                                    ? true : false
                                            }
                                            activeOpacity={0.8}
                                            style={[styles.mainButtonContainerFP,
                                            {
                                                backgroundColor:
                                                    ((this.state.sfFullNameValue.length == 0 || this.state.sfFullNameInvalid) ||
                                                        this.state.sfEmailValue.length == 0 ||
                                                        (this.state.sfPasswordValue.length == 0) ||
                                                        (this.state.sfPasswordInvalid) ||
                                                        (this.state.sfPasswordValue != this.state.cfPasswordValue) ||
                                                        this.state.sfEmailInvalid ||
                                                        !this.state.isPolicyAccepted)
                                                        ? EStyleSheet.value('$skyBlue') : EStyleSheet.value('$primary')
                                            }
                                            ]}
                                            onPress={this.onSignupPress}>
                                            <Text style={[CommonFontStyles.header1_bold, styles.mainButtonTextSign]}>{translate("LF_SIGNUP")}</Text>
                                        </TouchableOpacity>

                                    </View>
                                    :

                                    Platform.OS === "ios" ?
                                        <IOSWKWebView
                                            renderLoading={this.indicatorLoadingView}
                                            style={styles.webView}
                                            source={{ html: htmlString, setBundleAsBase: true }}
                                            onMyLOFTMessage={(event) => { this.onMyLOFTMessage(event); }}
                                        />
                                        :
                                        <CustomWebView
                                            renderLoading={this.indicatorLoadingView}
                                            style={styles.webView}
                                            source={{ html: htmlString, baseUrl: "file:///android_asset" }}
                                            scalesPageToFit={false}
                                            onChange={(event) => {
                                                // console.log("on change: "); 
                                                this.onMyLOFTMessage(event);
                                            }}
                                        />
                                }
                            </View>
                        }

                    </KeyboardAwareScrollView>
                </View>
                {
                    !(this.state.isStandalone && env.APP === "MyLOFT") && this.renderAuthFooter(content)
                }
            </>
        )
    }
    indicatorLoadingView() {
        return (
            <ActivityIndicator size='large' color={Platform.OS === 'android' ? EStyleSheet.value("$skyBlue") : EStyleSheet.value("$text5")} />
        );
    }

    openHelp = (data) => {
        if (this.state.activeLogin != "SI" && data["helpUrl"]) {
            // Check if the URL contains any of the specified social media links
            const isSocialMediaLink = socialMediaLinks.some((link) => data["helpUrl"].includes(link));
            if (isSocialMediaLink) {
                Linking.openURL(data["helpUrl"])
            } else {
                this.props.navigation.navigate('SimpleBrowserView', { "url": data["helpUrl"], "refScreen": screenNames.DynamicLogin });
            }
            let postHogJson = {
                "source": "Auth",
                "url": data["helpUrl"],
                "type": "Direct Url",
            };
            analyticsProvider.logPosthogAnalyticsJson(posthogEvents.Help, postHogJson);
        } else {
            this.triggerAIChatBotFun({ errorCode: this.errorCode, screenNames: screenNames.DynamicLogin, AuthType: otherProtocols, signUpExist: this.state.signUpExist, userClicked: true })
        }
    }

    triggerAIChatBotFun = (tempJson) => {
        chatBotProvider.triggerAIChatBot(tempJson)
    }

    closeAIChatBotTooltip = () => {
        this.setState({ aiChatBotTooltipEnabled: false })
    }
    clearTrigger = () => {
        this.setState({ aiChatBotTooltipEnabled: false });
        this.errorCode = null;
        if (this.handleAIBuddyTrigger)
            clearTimeout(this.handleAIBuddyTrigger)
    }

    getDefaultTriggerJson = async () => {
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

    openTutorial = (data) => {
        var postHogJson = {
            "source": "Auth",
            "type": screenNames.DynamicLogin + " " + screenNames.Tutorials,
        };
        if (this.state.activeLogin != "SI" && data?.["tutorialUrl"]) {
            postHogJson.type = "Direct Url"
            // Check if the URL contains any of the specified social media links
            const isSocialMediaLink = socialMediaLinks.some((link) => data["tutorialUrl"].includes(link));
            if (isSocialMediaLink) {
                Linking.openURL(data["tutorialUrl"])
            } else {
                this.props.navigation.navigate('SimpleBrowserView', { "url": data["tutorialUrl"], "refScreen": screenNames.DynamicLogin });
            }
        } else {
            this.learnMore();
        }
        analyticsProvider.logPosthogAnalyticsJson(posthogEvents.Tutorials, postHogJson);
    }

    renderTopLogoCoverView = (content) => {
        const imageType = content?.props?.backgroundType ? content.props.backgroundType : "IMAGE"
        const backgroundColor = content?.props?.backgroundColor ? content.props.backgroundColor : "white"
        const showLogo = content?.props?.showLogo == undefined ? true : content?.props?.showLogo
        var coverImg = content?.props?.coverImageURL ? content.props.coverImageURL : imageJson.placeholder_cover
        const isTabletLandscape = tabletDevice && this.state.orientation?.includes(LANDSCAPE) && !this.state.isKeyboardDown;
        const imageBackgroundColor = content?.props?.imageBackgroundColor ? content.props.imageBackgroundColor : "";
        const resizeModeForTablet = content?.props?.resizeModeForTablet ? content.props.resizeModeForTablet : "cover";
        return (
            <>
                {imageType === "COLOR" ?
                    <View style={[styles.instituteImg,
                    (isTabletLandscape) && { height: moderateScale(144, .3) },
                    imageType == "COLOR" && { backgroundColor: backgroundColor }]}>
                    </View>
                    :
                    <FastImage
                        style={[styles.instituteImg,
                        (isTabletLandscape) && { height: moderateScale(144, .3) },
                        imageBackgroundColor != "" && { backgroundColor: imageBackgroundColor }]}
                        resizeMode={isTablet() ? resizeModeForTablet : FastImage.resizeMode.cover}
                        source={typeof (coverImg) == "number" ? coverImg : { uri: coverImg }}
                        defaultSource={imageJson.placeholder_cover}>
                    </FastImage>
                }
                {(content?.props?.["showHelpButton"] || content?.props?.["showTutorialButton"]) &&
                    <View style={styles.utilButtonView}>
                        {content?.props?.["showHelpButton"] &&
                            <UtilButton isShadow={true} onPress={() => {
                                this.openHelp(this.state.instituteData[content?.["componentIdentifier"]])
                            }} icon={'icon-help-line-new'} />
                        }
                        {content?.props?.["showTutorialButton"] &&
                            <UtilButton isShadow={true} onPress={() => {
                                this.openTutorial(this.state.instituteData[content?.["componentIdentifier"]])
                            }} icon={'icon-info-line'} size={moderateScale(16)} />
                        }
                    </View>
                }
                {
                    (this.state.activeLogin == "Login" || this.state.activeLogin == "SignUp" || this.state.activeLogin == "FP") && showLogo &&
                    <LogoPositionComponent
                        orientation={this.state.orientation}
                        content={content?.props}
                        instituteImage={this.state.instituteImage}
                        logoPosition={content?.props?.["logoTitleStyle"]}
                        logoStyle={content?.props?.["logoStyle"]}
                        scrollPosition={this.state.Offset}
                        overrideLogoImage={content?.props?.["logoImageURL"]} />
                }
            </>
        )
    }

    renderTopViewForSelectInstitute = () => {
        return (
            <Animated.View style={{ height: this.state.animatedheight, top: this.state.animatedDecorator }}>
                <FastImage
                    style={[styles.instituteImg, { height: this.screenHeight }]}
                    source={imageJson.home_decorator}>
                </FastImage>
            </Animated.View>
        )
    }

    renderSelecInstituteView = () => {
        return (
            <>
                <View style={styles.mainContainer}>
                    <TouchableWithoutFeedback onPress={() => Keyboard.dismiss()}>
                        {
                            this.state.activeLogin != "" && this.state.activeLogin == "SI" &&
                            this.renderTopViewForSelectInstitute()
                        }
                        {
                            this.state.activeLogin != "" && this.state.activeLogin == "SI" &&
                            <View style={[styles.selectInstituteTextView, {
                                marginTop: getStatusBarHeight()
                            }]}>
                                <Animated.View
                                    style={{
                                        width: this.state.animatedheight,
                                        height: this.state.animatedheight,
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
                        this.state.activeLogin == "SI" && !this.state.isInstituteSelected && (
                            <View style={styles.emailPassView}>
                                <TextBox
                                    autoCapitalize="none"
                                    ref="searchInstituteName"
                                    blurOnSubmit={false}
                                    disableFullscreenUI={true}
                                    autoCorrect={false}
                                    // autoFocus={true}
                                    returnKeyType="next"
                                    placeholder={translate("SF_INSTITUTE")}
                                    onChangeText={(text) => this.handleFilter(text)}
                                    underlineColorAndroid="transparent"
                                    onFocusFun={() => this.onFocus()}
                                    onBlurFun={() => this.onBlur()}
                                />
                            </View>
                        )
                    }
                    {
                        this.state.activeLogin == "SI" && !this.state.isInstituteSelected && (
                            <View style={styles.instListView}>
                                <FlatList
                                    style={{ height: moderateScale(200) }}
                                    bounces={false}
                                    contentContainerStyle={[instituteNameList.length == 0 ? [{ justifyContent: 'center', height: "100%" }] : styles.institueListView, keyboardHeight && instituteNameList.length > 2 && { paddingBottom: Platform.OS == 'android' ? moderateScale(80) : moderateScale(100) }]}
                                    data={instituteNameList}
                                    keyboardShouldPersistTaps="always"
                                    extraData={this.state.refresh}
                                    ListEmptyComponent={this.renderEmpty}
                                    renderItem={this.renderInstituteList}
                                    keyExtractor={this.keyExtractor}
                                    ItemSeparatorComponent={this.instituteListSeparator}
                                />
                            </View>
                        )
                    }
                </View>
                {
                    this.renderAuthFooter()
                }
            </>
        )
    }

    tick = () => {
        this.setState({ counter: this.state.counter - 1 });
    }


    announcHeight = (val) => {
        this.setState({ announcmentHeight: val })
    }

    renderAnnountmentBanner = (content) => {
        return (
            <>
                {
                    (this.state.isKeyboardDown || this.state.isKeyboardDown === undefined || Platform.OS == 'ios') && this.state.isDescriptionAvailable &&
                    <InstituteAnnounctment
                        announcHeight={this.announcHeight}
                        props={content.props}
                        data={this.state.instituteData[content["componentIdentifier"]]} />
                }
            </>

        )
    }

    loadLoginJson = (config) => (
        config.map(async (item, index) => {
            if (item.cols?.length > 1 || item.rows?.length > 0) {
                this.loadLoginJson(item.cols)
            } else if (item.rows?.length > 0) {
                this.loadLoginJson(item.rows)
            } else if (item.cols[0]?.content) {
                if (typeof componentMapping[item.cols[0].content.type] !== "undefined") {
                    let compid = item.cols[0].content["componentIdentifier"]
                    stateJson.instituteData[compid] = await sduiDataProvider.buildDataSource(item.cols[0].content)
                    this.setState({ instituteData: stateJson.instituteData });
                    if (item.cols[0].content.type == "auth-image") {
                        if ((item.cols[0].content?.props?.showLogo == undefined || item.cols[0].content?.props?.showLogo) && ["BOTTOM_CENTER", "BOTTOM_LEFT", "BOTTOM_RIGHT"].includes(item.cols[0].content?.props?.logoTitleStyle)) {
                            this.setState({ bottomLogoPos: true });
                        }
                    }
                    if (item.cols[0].content.type == "auth-notice-banner") {
                        this.setState({ isDescriptionAvailable: true });
                    }
                }
            }
        })
    )

    renderer = (config) => (
        config?.map((item, index) => {
            if (typeof componentMapping[item.type] !== "undefined") {
                if (item.cols?.length > 1) {
                    return React.createElement(View, {}, [this.renderer(item.cols)])
                } else if (item.rows?.length > 0) {
                    return React.createElement(View, {}, [this.renderer(item.rows)])
                } else if (item.cols[0]?.content) {
                    if (typeof componentMapping[item.cols[0].content.type] !== "undefined") {
                        return React.createElement(componentMapping[item.cols[0].content.type], item.cols[0].content)
                    } else {
                        return null
                    }
                }
            }
        })
    )

    render() {
        var { isVisible, closeCallback, navigation } = this.props;

        return (
            <ReactNativeModal
                statusBarTranslucent
                backdropOpacity={0.5}
                useNativeDriver={true}
                hideModalContentWhileAnimating={true}
                supportedOrientations={['portrait', 'landscape']}
                isVisible={isVisible}
                onModalHide={() => {
                    if (this.shouldNavigateToAIChatBot) {
                        this.shouldNavigateToAIChatBot = false;
                        const { navigate } = this.props.navigation;
                        navigate('AIChatBot', { data: this.chatBotData });
                        this.chatBotData = null;
                    }
                    // Always call closeCallback if needed
                    closeCallback?.();
                }} onBackButtonPress={closeCallback}
                onBackdropPress={closeCallback}
                style={{ margin: 0 }}
            >
                <View style={styles.popupMenuContainer}>
                    <StatusBar
                        backgroundColor="transparent"
                        translucent={true}
                        barStyle="light-content"
                    />
                    <View style={styles.mainContainer}>
                        <LinearGradient style={styles.mainContainer} colors={colorUtils.LinearBg()} useAngle={true} angle={169}>
                            <View style={styles.mainContainer}>
                                {this.state.activeLogin != "" && this.state.activeLogin == "SI" &&
                                    this.renderSelecInstituteView()
                                }
                                {
                                    this.state.activeLogin != "" &&
                                    (this.state.activeLogin == "Login" || this.state.activeLogin == "SignUp" || this.state.activeLogin == "FP") &&

                                    <View style={styles.mainContainer}>
                                        {this.renderer(loginSDUIJson?.layouts?.login?.grid?.rows)}
                                    </View>
                                }
                            </View>
                        </LinearGradient>
                        <ReloadSDUI isVisible={stateJson.reloadSDUI} />
                        <VerifyEmail verificationModal={this.state.verificationModal} shakeAnimation={this.state.shakeAnimation} emailValue={this.state.emailValue} isSecondVerification={this.state.isSecondVerification} verifyingEmail={this.state.verifyingEmail} onVerificationModal={this.onVerificationModal} sendVerificationMail={this.sendVerificationMail} />
                        <ActionSheet
                            isVisible={this.state.regDomainModal}
                            closeCallback={this.closeActionSheetModal}
                            hideCallback={this.closeActionSheetModal}
                            modalWidth={modalWidth}
                            modalHeight={modalHeight}
                            regDomainPresent={regDomains && regDomains.length != 0 ? true : false}
                            data={regDomains}
                        />
                        {this.state.authLoading &&
                            <View style={styles.authLoadingView}>
                                <View style={styles.authLoading}>
                                    {/* <LoadingView /> */}
                                </View>
                                <ActivityIndicator size='large' color={Platform.OS === 'android' ? EStyleSheet.value("$skyBlue") : EStyleSheet.value("$text5")} />
                            </View>
                        }
                    </View>
                </View>
                <Toast config={toastProvider.toastConfig} position="bottom" visibilityTime={2000} />
            </ReactNativeModal>
        );
    }

    processLoginProtocols = (item, index) => {
        if (index == 1) {
            return this.addORSeparator();
        }
        switch (item.protocol.name) {
            case "Email": {
                return this.showEmailPassLogin();
            }
            case "Google": {
                return this.showGoogleSignIn();
            }
            case "Email API": {
                return this.showEmailPassLogin();
            }
            default: {
                return this.showOtherProtocolsLogin(item);
            }
        }
    }

    addORSeparator = () => (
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

    showOtherProtocolsLogin = (item) => (
        <TouchableOpacity activeOpacity={0.8} style={styles.OtherProtocolsLoginbtContainer} onPress={() => this.onOtherProtocolLoginPress(item)}>
            <Text style={[CommonFontStyles.header1_bold, styles.mainButtonText]}>{item.displayName}</Text>
        </TouchableOpacity>
    )

    showEmailPassLogin = () => (
        <View style={styles.emailPassLoginView}>
            <View style={[styles.iconInputnew, this.state.lfEmailInvalid && this.state.lfEmailTouched && styles.invalidIconInput, !this.state.lfEmailInvalid && this.state.lfEmailTouched && styles.validIconInput]}>
                <TextBox
                    autoCapitalize="none"
                    value={this.state.lfEmailValue}
                    refer={ref => this.email = ref}
                    onSubmitEditing={() => {
                        if (this.state.isEmailAvailable) {
                            this.inputPassword.focus()
                        }
                        else {
                            this.onPressContinueSI()
                        }
                    }}
                    disabled={!isPasswordResetedLogin}
                    blurOnSubmit={false}
                    maxLength={config.emailMax}
                    disableFullscreenUI={true}
                    autoCorrect={false}
                    error={this.state.lfEmailValue.length > 0 && (this.state.lfEmailInvalid ? true : false)}
                    errorText={translate("SF_EMAIL_VALIDATION")}
                    keyboardType='email-address'
                    returnKeyType="next"
                    placeholder={translate("LF_EMAIL")}
                    onChangeText={(text) => {
                        this.setState({ lfEmailValue: text })
                        // this.checkEmailValidation(text)
                        if (this.state.ResetPasswordAlert) {
                            this.setState({ ResetPasswordAlert: false })
                        }
                        if (this.state.isEmailAvailable) {
                            this.setState({ isEmailAvailable: false })
                            // this.performLayoutAnimation()
                        } else {
                            this.setState({ isErrorInfoVisible: false })
                            // this.performLayoutAnimation()
                        }
                        this.onlfEmailBlur(text);
                    }
                    }
                    underlineColorAndroid="transparent"
                    onFocus={() => {
                        this.setState({ lfEmailFocused: true });
                        this.clearTrigger();
                    }}
                    onBlur={() => {
                        this.onlfEmailBlur();
                    }}
                />
            </View>

            {this.state.isEmailAvailable &&
                <><View style={[styles.iconInputnew, this.state.lfPasswordInvalid && this.state.lfPasswordTouched && styles.invalidIconInput, !this.state.lfPasswordInvalid && this.state.lfPasswordTouched && styles.validIconInput]}>
                    <TextBox
                        autoCapitalize="none"
                        refer={ref => this.inputPassword = ref}
                        onSubmitEditing={() => { this.onLoginPress(); }}
                        maxLength={config.passwordMax}
                        disableFullscreenUI={true}
                        autoCorrect={false}
                        returnKeyType="go"
                        placeholder={translate("LF_PASSWORD")}
                        error={this.state.lfPasswordInvalid && this.state.lfPasswordTouched ? true : false}
                        errorText={translate("REQUIRE_PASSWORD")}
                        // secureTextEntry={this.state.lfIsSecure}
                        onChangeText={(text) => {
                            this.setState({
                                lfPasswordValue: text,
                                lfPasswordFocused: true
                            });
                            if (text.length > 0) {
                                this.setState({ lfPasswordInvalid: false })
                            } else {
                                this.setState({ lfPasswordInvalid: true })
                            }
                        }}
                        underlineColorAndroid="transparent"
                        onFocus={() => {
                            this.setState({ lfPasswordFocused: true });
                            this.clearTrigger();
                        }}
                        onBlur={() => {
                            this.onlfPasswordBlur();
                        }}
                        isSecure={this.state.lfIsSecure} />
                </View>
                    <View
                        activeOpacity={0.8}
                        style={styles.fpContainer}
                    >
                        <TouchableOpacity
                            onPress={this.forgotPassword}
                        >
                            <Text style={[styles.otherButtonFp, CommonFontStyles.subTitle1_bold]}>{translate("LF_FP")}</Text>
                        </TouchableOpacity>
                    </View></>}
            {
                this.state.isErrorInfoVisible && !this.state.isEmailAvailable &&
                <LoginInfoComponent
                    error={this.state.isErrorType}
                    title={this.state.errorInfoText} />
            }
            {
                !this.state.ResetPasswordAlert &&
                <TouchableOpacity
                    disabled={((this.state.lfEmailValue.length == 0 || this.state.lfEmailInvalid) ||
                        (this.state.isEmailAvailable && this.state.lfPasswordValue.length < 1))
                        ? true : false}
                    activeOpacity={0.8}
                    style={[CommonFontStyles.header1_bold,
                    styles.mainButtonContainerFP,
                    {
                        backgroundColor: ((this.state.lfEmailValue.length == 0 || this.state.lfEmailInvalid) ||
                            (this.state.isEmailAvailable && this.state.lfPasswordValue.length < 1))
                            ? EStyleSheet.value("$skyBlue") : EStyleSheet.value("$primary")
                    }]}
                    onPress={
                        this.state.isEmailAvailable ? this.onLoginPress
                            : this.onPressContinueSI
                    }>

                    {
                        this.state.isLoadingSignin ?
                            <ActivityIndicator style={styles.mainButtonTextSign} size={activityIndicatorSize} color={EStyleSheet.value('$white')} />
                            :
                            <Text style={[CommonFontStyles.header1_bold, styles.mainButtonTextSign]}>{this.state.isEmailAvailable ? translate("LF_SIGNIN") : translate("CONTINUE")}</Text>
                    }
                </TouchableOpacity>

            }
            {this.state.ResetPasswordAlert &&
                <View style={styles.otherButtonContainerReset}>
                    <View style={{ flex: 1 }}>
                        <TouchableOpacity
                            activeOpacity={0.8}
                            style={styles.cancel}
                            onPress={() => {
                                this.setState({ isResendLink: false })
                                isPasswordResetedLogin = false;
                                this.setState({ counter: 60 })
                                clearInterval(this.state.timer);
                                this.login()
                            }}>
                            <Text style={[CommonFontStyles.header2_semiBold, styles.otherButtonCancel]}>{translate("BACK")}</Text>
                        </TouchableOpacity>
                    </View>
                    <View style={{ flex: 1 }}>
                        <TouchableOpacity
                            disabled={isPasswordResetedLogin}
                            activeOpacity={0.8}
                            style={[isPasswordResetedLogin ? styles.submitButtonFPContainerdisabled : styles.submitButtonFPContainer]}
                            onPress={() => { this.onResetPress(true) }}>
                            {
                                this.state.isFPLoading ?
                                    <ActivityIndicator size={activityIndicatorSize} color={EStyleSheet.value('$white')} />
                                    :
                                    <Text style={[CommonFontStyles.header1_bold, styles.submitButtonTextFB]}>{this.state.isResendLink ? translate("FP_RESEND") : translate("SET_PASSWORD_RESET")}</Text>
                            }

                        </TouchableOpacity>
                        {
                            isPasswordResetedLogin &&
                            <Text style={[CommonFontStyles.body1, {
                                color: EStyleSheet.value('$scarlet'), marginTop: moderateScale(6)
                            }]}>{translate("TRY_AGAIN_COUNTER", { counter: this.state.counter })}</Text>
                        }
                    </View>
                </View>
            }
        </View>

    )

    showGoogleSignIn = () => (
        <TouchableOpacity activeOpacity={0.8} onPress={this.signInWithGoogle} style={styles.googleMainContainer}>
            <Image
                style={styles.googleImage}
                source={imageJson.google_icon} />
            <Text style={[CommonFontStyles.header1_bold, styles.googleText]}>{translate("LOGIN_USING_GMAIL")}</Text>
        </TouchableOpacity>
    )

    showTooltip = () => {
        this.setState({ regDomainModal: true })
    }

    // to open link outside webview 
    onMyLOFTMessage(event) {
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
    signInWithGoogle = async () => {
        try {
            await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
            const userInfo = await GoogleSignin.signIn();
            var tempJson = {};
            tempJson["emailId"] = userInfo.data.user.email;
            tempJson["idToken"] = userInfo.data.idToken;
            this.googleCancelFlow = false;
            this.loginWithGoogleGraph(tempJson);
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
                this.googleCancelFlow = true;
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
            this.logLoginEvent(errorJson, "Google", false)
            // console.log("error occured while signing in with google");
            // console.log(error);
        }
    };

    //when login form email field gets blured(unfocused)
    onlfEmailBlur(props) {
        return new Promise((resolve, reject) => {
            var email
            if (props) {
                email = props;
            }
            else {
                email = this.state.lfEmailValue;
                // this.setState({ lfEmailTouched: true, lfEmailFocused: false });
            }
            if (config.emailRegex.test(email) && email.length < config.emailMax) {
                this.setState({ lfEmailInvalid: false }, () => {
                    if (props) {
                        // this.setState({ lfEmailTouched: true, lfEmailFocused: false });
                    }
                    resolve();
                });
            } else {
                this.setState({ lfEmailInvalid: true }, () => {
                    resolve();
                });
            }
        });
    }

    checkEmailValidation = (text) => {
        return new Promise((resolve, reject) => {
            // console.log("blur")
            var email = text;
            if (config.emailRegex.test(email) && email.length < config.emailMax) {
                this.setState({ lfEmailInvalid: false }, () => {
                    this.setState({ lfEmailTouched: true, lfEmailFocused: false });
                    resolve();
                });
            }
            else {
                this.setState({ lfEmailInvalid: true }, () => {
                    resolve();
                });
            }
        });
    }

    //when login form password field gets blured(unfocused)
    onlfPasswordBlur() {
        return new Promise((resolve, reject) => {
            this.setState({ lfPasswordTouched: true, lfPasswordFocused: false });
            var password = this.state.lfPasswordValue;
            if (password.length > 0) {
                this.setState({ lfPasswordInvalid: false, lfPasswordDrupalValidator: false });
                resolve();
            } else {
                this.setState({ lfPasswordInvalid: true, lfPasswordDrupalValidator: true });
                resolve();
            }
        });
    }

    //when forgot password form email field gets blured(unfocused)
    onfpEmailBlur(props) {
        return new Promise((resolve, reject) => {
            var email;
            if (props) {
                email = props
            } else {
                email = this.state.fpEmailValue
                this.setState({ fpEmailTouched: true, fpEmailFocused: false });
            }
            if (config.emailRegex.test(email) && email.length < config.emailMax) {
                this.setState({ fpEmailInvalid: false }, () => {
                    if (props) {
                        this.setState({ fpEmailTouched: true, fpEmailFocused: false });
                    }
                    resolve();
                });
            }
            else {
                this.setState({ fpEmailInvalid: true }, () => {
                    resolve();
                });
            }
        });
    }

    //when signup form fullname field gets blured(unfocused)
    onsfFullNameBlur() {
        return new Promise((resolve, reject) => {
            this.setState({ sfFullNameTouched: true, sfFullNameFocused: false });
            var firstName = this.state.sfFullNameValue;
            var regFirstName = config.fullNameRegex;
            if (firstName && firstName.trim() && regFirstName.test(firstName) && firstName.length < config.fullNameMax) {
                this.setState({ sfFullNameInvalid: false }, () => {
                    resolve();
                });
            }
            else {
                this.setState({ sfFullNameInvalid: true }, () => {
                    resolve();
                });
            }
        });
    }


    //when signup form ID card no field gets blured(unfocused)
    onsfLibCardNoBlur() {
        return new Promise((resolve, reject) => {
            this.setState({ sfLibCardNoTouched: true, sfLibCardNoFocused: false });
            var libCardNo = this.state.sfLibCardNoValue;
            if (libCardNo && libCardNo.trim() && libCardNo.length < config.LibCardNoMax) {
                this.setState({ sfLibCardNoInvalid: false }, () => {
                    resolve();
                });
            }
            else {
                this.setState({ sfLibCardNoInvalid: true }, () => {
                    resolve();
                });
            }
        });
    }

    //when signup form email field gets blured(unfocused)
    onsfEmailBlur() {
        return new Promise((resolve, reject) => {
            this.setState({ sfEmailTouched: true, sfEmailFocused: false });
            var email = this.state.sfEmailValue;
            if (config.emailRegex.test(email) && email.length < config.emailMax) {
                var emailDomain = email.split("@").pop();
                if (regDomains && regDomains.length != 0) {
                    if (regDomains.includes(emailDomain.toLowerCase())) {
                        this.setState({ sfEmailInvalid: false, sfregDomainInvalid: false }, () => {
                            resolve();
                        });
                    }
                    else {
                        this.setState({ sfEmailInvalid: true, sfregDomainInvalid: true }, () => {
                            resolve();
                        });
                    }
                }
                else {
                    this.setState({ sfEmailInvalid: false, sfregDomainInvalid: false }, () => {
                        resolve();
                    });
                }
            }
            else {
                this.setState({ sfEmailInvalid: true, sfregDomainInvalid: false }, () => {
                    resolve();
                });
            }
        });
    }

    checkSignupEmailVal = (text) => {
        return new Promise((resolve, reject) => {
            // this.setState({ sfEmailTouched: false, sfEmailFocused: true });
            var email = text;
            if (config.emailRegex.test(email) && email.length < config.emailMax) {
                var emailDomain = email.split("@").pop();
                if (regDomains && regDomains.length != 0) {
                    if (regDomains.includes(emailDomain.toLowerCase())) {
                        this.setState({ sfEmailInvalid: false, sfregDomainInvalid: false }, () => {
                            this.setState({ sfEmailTouched: true, sfEmailFocused: false });
                            resolve();
                        });
                    }
                    else {
                        this.setState({ sfEmailInvalid: true, sfregDomainInvalid: true }, () => {
                            resolve();
                        });
                    }
                }
                else {
                    this.setState({ sfEmailInvalid: false, sfregDomainInvalid: false }, () => {
                        this.setState({ sfEmailTouched: true, sfEmailFocused: false });
                        resolve();
                    });
                }
            }
            else {
                this.setState({ sfEmailInvalid: true, sfregDomainInvalid: false }, () => {
                    resolve();
                });
            }
        });
    }

    //when signup form password field gets blured(unfocused)
    onsfPasswordBlur(props) {
        return new Promise((resolve, reject) => {
            this.setState({ sfPasswordTouched: true, sfPasswordFocused: false });
            var password;
            if (props) {
                password = props
            } else {
                password = this.state.sfPasswordValue;
            }

            var passRegex = config.passwordRegex;
            if (password.length > 7) {
                if (passRegex.test(password) && password.length < config.passwordMax) {
                    this.setState({ sfPasswordInvalid: false, sfPasswordDrupalValidator: false }, () => {
                        resolve();
                    });
                }
                else {
                    this.setState({ sfPasswordInvalid: true, sfPasswordDrupalValidator: true }, () => {
                        resolve();
                    });
                }
            } else {
                if (passRegex.test(password)) {
                    this.setState({ sfPasswordInvalid: true, sfPasswordDrupalValidator: false }, () => {
                        resolve();
                    });
                }
                else {
                    this.setState({ sfPasswordInvalid: true, sfPasswordDrupalValidator: true }, () => {
                        resolve();
                    });
                }
            }
        });
    }

    //gets called from select university screen to set university
    setUniversity(uniName, uniId) {
        this.setState({ sfUniversityTouched: true });
        if (uniName) {
            this.setState({ sfUniversityInvalid: false, sfUniversityID: uniId });
        }
    }

    //gets called when all process related to login/signup finishes. (to navigate to home screen)

    goToNextPage() {
        const { dispatch } = this.props.navigation;
        AsyncStorage.setItem("isLoggedIn", "true");
        varProvider.loginFlag = true;
        varProvider.justLoggedIn = true;
        if (varProvider.autoRedirectURL) { //prefix case
            varProvider.deepLinkUrl = varProvider.autoRedirectURL;
        }
        if (this.state.emailValue != lastEmailId) {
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
    onLoginPress() {
        if (this.state.lfEmailFocused || this.state.lfPasswordFocused) {
            this.onlfEmailBlur().then(() => {
                this.onlfPasswordBlur().then(() => {
                    this.lfvalidationProcess();
                });
            })
        }
        else {
            this.lfvalidationProcess();
        }
    }

    validateEmail() {
        if (this.state.lfEmailInvalid) {
            if (this.state.lfEmailInvalid) {
                this.setState({ lfEmailTouched: true, lfEmailInvalid: true });
            }
        }
        else {
            if (connection.isConnectedFun()) {
                this.setState({ isLoadingSignin: true })
                this.checkUserAvailability()
            } else {
                let props = {
                    type1: toastProvider.TOAST_ERROR,
                    title1: translate("PLEASE_CONNECT")
                }
                toastProvider.show(props);
            }
        }
    }

    onPressContinueSI = async () => {
        this.email.blur()
        if (this.state.lfEmailFocused) {
            this.onlfEmailBlur().then(() => {
                this.validateEmail();
            })
        }
        else {
            this.validateEmail();
        }
    }


    onOtherProtocolLoginPress(item) {
        const { navigate } = this.props.navigation;
        this.logScreenViewEvent(screenNames.OtherSignInProtocol, screenNames.DynamicLogin);
        this.clearTrigger();
        navigate('OtherSignInProtocol', { "callBackLogin": this.callBackLogin.bind(this), "authId": item.id });
    }

    callBackLogin(authToken) {
        this.loginWithOtherProtocols(authToken)
    }

    //check validation of all fields of login form and show appropriate message
    lfvalidationProcess() {
        if (this.state.lfEmailInvalid || this.state.lfPasswordInvalid) {
            if (this.state.lfEmailInvalid) {
                this.setState({ lfEmailTouched: true, lfEmailInvalid: true });
            }
            if (this.state.lfPasswordInvalid) {
                this.setState({ lfPasswordTouched: true, lfPasswordInvalid: true });
            }
        }
        else {
            if (connection.isConnectedFun()) {
                this.encryptPassword("lf");
            } else {
                let props = {
                    type1: toastProvider.TOAST_ERROR,
                    title1: translate("PLEASE_CONNECT")
                }
                toastProvider.show(props);
            }
        }
        if (this.inputPassword) {
            this.inputPassword.blur();
        }
        // for (var key in this.refs) {

        // }
    }

    // to delete all kind of storages like sqlite tables, local storage, global variables, cookies in case it was failed while logout
    clearSqliteTables(clearAllCookies) {
        var tables = [];
        setProvider.deleteDataAllTable(tables);
        AsyncStorage.multiGet(["onlyWifi", "email", "isVPNLogged", "isFirstTime", "onBoardingGuideState", "OnBoardingJson", "profilingTimeStamp", "vpnDefaultStatus", "blackListedAccessDomain"]).then((data) => {
            var onlyWifi = data[0][1] ? data[0][1] : "";
            var email = data[1][1] ? data[1][1] : "";
            var isVPNLogged = data[2][1] ? data[2][1] : "";
            var isFirstTime = data[3][1] ? data[3][1] : "";
            var intractiveGuide = data[5][1] ? data[5][1] : "";
            var profilingTimeStamp = data[6][1] ? data[6][1] : "";
            var vpnDefaultStatus = data[7][1] && email && email !== this.state.emailValue ? null : data[7][1];
            var blackListedAccessDomain = data[8][1] ? data[8][1] : "";
            if (!data[4][1] && email && email === this.state.emailValue) {
                // to migrate the exsisting user guide state to the new state persistant guide state
                this.migrateUserGuide(email);
            }
            else {
                // check the current user guide , if not found then add the new user guide with initial state
                this.processGuideState(data[4][1]);
            }
            if (vpnDefaultStatus && email && email !== this.state.emailValue) {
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
            // console.log('vpnDefaultStatus:=====>',vpnDefaultStatus,email,this.state.emailValue);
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
    migrateUserGuide = (email) => {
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

    processGuideState = (data) => {
        var userNotFound;
        var parsedJson;
        var tempJson = {
            email: this.state.emailValue,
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
                if (parsedJson[i].email == this.state.emailValue) {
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

    logLoginEvent(data, source, isGraphError) {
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
                this.errorCode = TriggerKeys.SSOAuthFailed;
            } else if (data["errorCode"] === "AUTH_INVALID_USER_PASSWORD") {
                this.errorCode = TriggerKeys.PasswordNotMatch;
            } else {
                if (!this.googleCancelFlow) {
                    this.errorCode = TriggerKeys.GenericError;
                }
            }

            setTimeout(() => {
                this.triggerAIChatBotFun({ errorCode: this.errorCode, AuthType: otherProtocols, screenNames: screenNames.DynamicLogin })
            }, 3000);
        }
        analyticsProvider.logAnalyticsJson("LoginEvent", LoginUpdateJson);
        analyticsProvider.logPosthogAnalyticsJson(posthogEvents.SignIn, LoginPostHogJson);
        varProvider.lastTabName = screenNames.DynamicLogin;
    }

    logSignUpEvent(data, source, isGraphError) {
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
        varProvider.lastTabName = screenNames.DynamicLogin;
    }

    // to encrypt password before making api call
    encryptPassword(form) {
        var tempPublicKey = config.mftPubKey;
        RSA.encrypt(form == "lf" ? this.state.lfPasswordValue : this.state.sfPasswordValue, tempPublicKey).then(encodedMessage => {
            if (form == "lf") {
                this.loginApp(encodedMessage);
            }
            else {
                this.signupApp(encodedMessage);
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
    loginApp(encodedMessage) {
        this.setState({ emailValue: this.state.lfEmailValue, authLoading: true });
        this.clearSqliteTables(true);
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
            "email": this.state.lfEmailValue,
            "password": encodedMessage,
            "instituteId": varProvider.instituteId,
            "version": "v2",
        };
        if (this.isEmailApi) {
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
            this.authSuccess(result, "login");
            this.logLoginEvent(tempResJson, this.isEmailApi ? "EmailAPI" : "EmailPassword", true)
        }).catch(error => {
            // console.log(error);
            this.logLoginEvent(false, this.isEmailApi ? "EmailAPI" : "EmailPassword", true)
            this.setState({ authLoading: false });
            let props = {
                type1: toastProvider.TOAST_ERROR,
                title1: translate("REQUEST_FAILED")
            }
            toastProvider.show(props);
        });
    }

    // api to check if user exists

    checkUserAvailability() {
        var graphQuery = `mutation($email: String!, $instituteId: ID!, $apiAuth: Boolean) {
                        verifyLogin(email: $email, instituteId: $instituteId, apiAuth: $apiAuth) {
                            success
                            msgId
                            msg
                        }
                    }`;
        var graphHeader = {};
        var graphData = {
            "email": this.state.lfEmailValue,
            "instituteId": varProvider.instituteId
        };
        if (this.isEmailApi) {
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
                    this.setState({ isEmailAvailable: true })
                    this.performLayoutAnimation();
                    this.inputPassword.focus();
                } else if (tempResJson.msgId === "AUTH_NO_USER_FOUND") {
                    this.setState({ isErrorType: true, isErrorInfoVisible: true, errorInfoText: translate("ACCOUNT_NOT_AVAILABLE") })
                    this.performLayoutAnimation();
                    triggerChatBot = true;
                } else if (tempResJson.msgId === "AUTH_USER_FOUND_PASSWORD_NOT_SET") {
                    this.setState({ isErrorType: true, isErrorInfoVisible: true, errorInfoText: translate("PASSWORD_NOT_SET"), ResetPasswordAlert: true })
                    this.performLayoutAnimation();
                } else if (tempResJson.msgId === "API_AUTH_VERIFY_FAILED") {
                    this.setState({ isErrorType: true, isErrorInfoVisible: true, errorInfoText: tempResJson.msg ? tempResJson.msg : translate("ACCOUNT_NOT_AVAILABLE") })
                    this.performLayoutAnimation();
                    triggerChatBot = true;
                }
                else {
                    this.setState({ isErrorType: true, isErrorInfoVisible: true, errorInfoText: tempResJson.msg })
                    this.performLayoutAnimation();
                    triggerChatBot = true;
                }
                this.setState({ isLoadingSignin: false });
                if (triggerChatBot) {
                    this.triggerAIChatBotFun({ errorCode: TriggerKeys.AccountNotFound, signUpExist: this.state.signUpExist, AuthType: otherProtocols, screenNames: screenNames.DynamicLogin })
                }
            }).catch(error => {
                // console.log("error", error);
                this.triggerAIChatBotFun({ errorCode: TriggerKeys.AccountNotFound, signUpExist: this.state.signUpExist, AuthType: otherProtocols, screenNames: screenNames.DynamicLogin })
                this.setState({ isLoadingSignin: false })
            });
    }

    // api call for login with sso 
    loginWithOtherProtocols(authToken) {
        this.setState({ authLoading: true });
        this.clearSqliteTables(false);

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
            this.authSuccess(result, "loginwithSSOCode");
            this.logLoginEvent(tempResJson, "SSO", true)
        }).catch(error => {
            if (Platform.OS == "android") {
                ArticleModule.clearAllCookies();
            } else {
                NativeReachabilityModule.clearWebCache();
            }
            this.logLoginEvent(false, "SSO", true)
            this.setState({ authLoading: false });
            let props = {
                type1: toastProvider.TOAST_ERROR,
                title1: translate("REQUEST_FAILED")
            }
            toastProvider.show(props);
        });
    }

    //api call for login with google
    loginWithGoogleGraph(tempJson) {
        this.setState({ emailValue: tempJson.emailId, authLoading: true });
        this.clearSqliteTables(true);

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
            this.authSuccess(result, "loginwithGoogle");
            this.logLoginEvent(tempResJson, "Google", true)
        }).catch(error => {
            // console.log(error);
            this.logLoginEvent(false, "Google", true)
            this.setState({ authLoading: false });
            let props = {
                type1: toastProvider.TOAST_ERROR,
                title1: translate("REQUEST_FAILED")
            }
            toastProvider.show(props);
        });
    }

    authSuccess(result, authMethod, rsaToken, autoLoginType) {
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
                    this.setState({
                        authLoading: false
                    });
                    this.goToNextPage();
                } else {
                    this.setState({ authLoading: false });
                    this.checkVerification(authMethod);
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

            this.setState({ emailValue: emailId ? emailId : this.state.emailValue });
        }
        else {
            this.setState({ authLoading: false });
            if (result["data"][authMethod]["msgId"] == "PASSWORD_NOT_SET_YET") {
                this.setState({ ResetPasswordAlert: true })
            }
            if (authMethod === "autoLoginUserUsingSLToken" && retryAutoLogin > 0) {
                retryAutoLogin--;
                this.autoLogin(rsaToken, autoLoginType)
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
                this.errorCode = TriggerKeys.AccountAlreadyExists;
                this.triggerAIChatBotFun({ errorCode: this.errorCode, screenNames: screenNames.DynamicLogin, AuthType: otherProtocols })
            }
        }
    }

    //when clicked on reset password button
    onResetPress(props) {
        if (props) {
            this.email.blur()
            if (connection.isConnectedFun()) {
                this.fpApp(true);
            }
            else {
                let props = {
                    type1: toastProvider.TOAST_ERROR,
                    title1: translate("PLEASE_CONNECT")
                }
                toastProvider.show(props);
            }

        } else {
            this.fpEmail.blur()
            if (this.state.fpEmailFocused) {
                this.onfpEmailBlur().then(() => {
                    this.fpvalidationProcess();
                });
            }
            else {
                this.fpvalidationProcess();
            }
        }


    }

    //check validation of all fields of forgot password form and show appropriate message
    fpvalidationProcess() {
        if (this.state.fpEmailInvalid) {
            this.setState({ fpEmailTouched: true, fpEmailInvalid: true });
        }
        else {
            if (connection.isConnectedFun()) {
                this.fpApp(false);
            }
            else {
                let props = {
                    type1: toastProvider.TOAST_ERROR,
                    title1: translate("PLEASE_CONNECT")
                }
                toastProvider.show(props);
            }
        }

        for (var key in this.refs) {
            this.refs[key].blur();
        }
    }

    //api call to send password reset mail
    fpApp(requestWelcomeMail) {
        // if (requestWelcomeMail)
        //   this.setState({ ResetPasswordAlert: false });
        if (!passwordResetLoading && (!isPasswordReseted || !isPasswordResetedLogin)) {
            this.setState({ isFPLoading: true })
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
                    email: requestWelcomeMail ? this.state.lfEmailValue : this.state.fpEmailValue,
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
                            this.setState({ isErrorType: false, errorInfoText: translate("RESET_PASSWORD_LINK") })
                        }
                        this.setState({ isErrorType: false, errorInfoText: translate("RESET_PASSWORD_LINK"), isErrorInfoVisibleFB: true, isFPLoading: false, isResendLink: true })
                        this.performLayoutAnimation()
                        let timer = setInterval(() => {
                            if (this.state.counter > 0) {
                                this.tick()
                            } else {
                                if (requestWelcomeMail) {
                                    isPasswordResetedLogin = false;
                                } else {
                                    isPasswordReseted = false;
                                }
                                this.setState({ counter: 60 })
                                clearInterval(this.state.timer);
                            }
                        }, 1000);
                        this.setState({ timer });
                    } else {
                        this.setState({ errorInfoText: responseJson["msg"], isFPLoading: false, isErrorInfoVisibleFB: true, isErrorType: true })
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
                    this.setState({ isErrorInfoVisibleFB: false, isFPLoading: false })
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
    onSignupPress() {
        if (this.state.sfLibCardNoFocused) {
            this.onsfLibCardNoBlur().then(() => {
                this.sfvalidationProcess();
            });
        }
        else if (this.state.sfFullNameFocused) {
            this.onsfFullNameBlur().then(() => {
                this.sfvalidationProcess();
            });
        }
        else if (this.state.sfEmailFocused) {
            this.onsfEmailBlur().then(() => {
                this.sfvalidationProcess();
            });
        }
        else if (this.state.sfPasswordFocused) {
            this.onsfPasswordBlur().then(() => {
                this.sfvalidationProcess();
            });
        }
        else {
            this.sfvalidationProcess();
        }
    }

    //check validation of all fields of signup form and show appropriate message
    sfvalidationProcess() {
        this.performLayoutAnimation();
        if (this.state.sfEmailInvalid || this.state.sfPasswordInvalid || this.state.sfFullNameInvalid || !this.state.isPolicyAccepted || (this.state.sfLibCardNoInvalid && this.state.requireUserLibNumber)) {
            if (this.state.sfEmailInvalid) {
                this.setState({ sfEmailTouched: true, sfEmailInvalid: true });
            }
            if (this.state.sfLibCardNoInvalid) {
                this.setState({ sfLibCardNoTouched: true, sfLibCardNoInvalid: true });
            }
            if (this.state.sfPasswordInvalid) {
                this.setState({ sfPasswordTouched: true, sfPasswordInvalid: true });
                if (this.state.sfPasswordDrupalValidator) {
                    this.setState({ sfPasswordDrupalValidator: true });
                }
            }
            if (this.state.sfFullNameInvalid) {
                this.setState({ sfFullNameTouched: true, sfFullNameInvalid: true });
            }
            if (!this.state.isPolicyAccepted) {
                this.setState({ sfPolicyInvalid: true, cbInvalidColor: 'red' });
                setTimeout(() => {
                    this.setState({ cbInvalidColor: EStyleSheet.value("$text6") });
                    setTimeout(() => {
                        this.setState({ cbInvalidColor: 'red' });
                    }, 500);
                }, 500);
            }
        }
        else {
            if (connection.isConnectedFun()) {
                this.encryptPassword("sf");
            } else {
                let props = {
                    type1: toastProvider.TOAST_ERROR,
                    title1: translate("PLEASE_CONNECT")
                }
                toastProvider.show(props);
            }
        }
        for (var key in this.refs) {
            this.refs[key].blur();
        }
    }

    //api call for signup
    signupApp(encodedMessage) {
        this.setState({ emailValue: this.state.sfEmailValue, authLoading: true });
        this.clearSqliteTables(true);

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
            "email": this.state.sfEmailValue,
            "password": encodedMessage,
            "firstName": this.state.sfFullNameValue,
            "instituteID": varProvider.instituteId,
            "tosDate": policyAcceptDate,
            "privacyPolicyAcceptDate": policyAcceptDate,
            "usagePolicyAcceptDate": policyAcceptDate,
            "libraryCard": this.state.sfLibCardNoValue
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
            this.authSuccess(result, "signup");
            this.logSignUpEvent(tempResJson, "EmailPassword", true);
        }).catch(error => {
            this.setState({ authLoading: false });
            let props = {
                type1: toastProvider.TOAST_ERROR,
                title1: translate("REQUEST_FAILED")
            }
            toastProvider.show(props);
        });;
    }

    //to make password visible/invisible on login form
    visiblePasswordLogin() {
        if (this.state.lfIsSecure) {
            lfIsSecure = false;
            this.setState({ lfIsSecure: false });
        }
        else {
            lfIsSecure = true;
            this.setState({ lfIsSecure: true });
        }
        //this.refs.loginPassword.blur();
    }

    //to make password visible/invisible on signup form
    visiblePasswordSignup() {
        if (this.state.sfIsSecure) {
            sfIsSecure = false;
            this.setState({ sfIsSecure: false });
        }
        else {
            sfIsSecure = true;
            this.setState({ sfIsSecure: true });
        }
        //this.refs.signupPassword.blur();
    }

    //to switch to forgot password form screen
    forgotPassword() {
        this.logScreenViewEvent(screenNames.ForgotPassword, screenNames.DynamicLogin);
        analyticsProvider.logPosthogAnalyticsScreenJson(screenNames.ForgotPassword)
        isPasswordReseted = false;
        stateJson["activeLogin"] = "FP";
        this.setState({ isMaxHeight: false });

        // In android layout animation throwing error to changed layout animation to this
        this.performLayoutAnimation();
        this.resetState();
    }

    //to switch to signup form screen
    signUp = () => {
        this.performLayoutAnimation();
        stateJson["activeLogin"] = "SignUp";
        this.logScreenViewEvent(screenNames.SignUp, screenNames.DynamicLogin);
        analyticsProvider.logPosthogAnalyticsScreenJson(screenNames.SignUp)
        this.resetState();
        this.scrollListReftop.scrollToPosition(0, 0, true)
    }

    //to switch to login form screen
    login() {
        this.logScreenViewEvent(screenNames.DynamicLogin, stateJson["activeLogin"] == "SignUp" ? screenNames.SignUp : screenNames.ForgotPassword);
        analyticsProvider.logPosthogAnalyticsScreenJson(screenNames.DynamicLogin)
        stateJson["activeLogin"] = "Login";
        if (insHeightJson[varProvider.instituteId]) {
            this.performLayoutAnimation();
        }
        stateJson["instituteImage"] = instituteLogoUrl;
        this.resetState();
        this.scrollListReftop.scrollToPosition(0, 0, true)
    }

    //to reset state of forms when switching between forms
    resetState() {
        stateJson["lfIsSecure"] = lfIsSecure;
        stateJson["sfIsSecure"] = sfIsSecure;
        stateJson.isInstituteSelected = true;
        stateJson.isStandalone = this.state.isStandalone;;
        stateJson.isDescriptionAvailable = this.state.isDescriptionAvailable;
        stateJson.announcmentHeight = this.state.announcmentHeight;
        stateJson.bottomViewHeight = this.state.bottomViewHeight;
        stateJson.signUpExist = this.state.signUpExist;
        stateJson.requireUserLibNumber = this.state.requireUserLibNumber;
        stateJson.hasRegInstructions = this.state.hasRegInstructions;
        stateJson.instituteImage = this.state.instituteImage;
        stateJson.bottomLogoPos = this.state.bottomLogoPos;
        searchedRegDomains = []
        alreadyScrolled = false;
        this.setState(stateJson);
    }

    //to navigate to tutorial screen
    learnMore() {
        var previousScreen = stateJson["activeLogin"] == "FP" ? screenNames.ForgotPassword : (stateJson["activeLogin"] == "SignUp" ? screenNames.SignUp : (this.state.isInstituteSelected ? screenNames.DynamicLogin : screenNames.SelectInstitute));
        for (var key in this.refs) {
            this.refs[key].blur();
        }
        const { navigate } = this.props.navigation;
        navigate('Tutorials', { screenName: "DynamicLogin", "refScreen": previousScreen });
    }

    //open verification modal if email is not verified
    checkVerification(authMethod) {
        this.setState({ verificationModal: true });
        if (authMethod != "signup") {
            this.onVerificationRetry(true);
        }
    }

    //to close verification modal
    closeVerificationModal() {
        this.setState({ verificationModal: false, verifyingEmail: false });
    }

    //when continue button clicked on verification modal
    onVerificationModal() {
        this.setState({ verifyingEmail: true });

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
                this.setState({ verificationValid: false });
                this.closeVerificationModal();
                this.goToNextPage();
            } else {
                let postHogJson = {
                    "isSuccess": false,
                    "errorMsg": result["data"]["getUserProfile"]['msg'],
                    "errorCode": result["data"]["getUserProfile"]['msgId'],
                };
                analyticsProvider.logPosthogAnalyticsJson(posthogEvents.VerifyEmail, postHogJson);
                this.setState({ shakeAnimation: true, isSecondVerification: true, verifyingEmail: false });
            }
        }).catch(error => {
            // console.log(error);
            //just show the message that request has failed kindly try again
            let props = {
                type1: toastProvider.TOAST_ERROR,
                title1: translate("REQUEST_FAILED")
            }
            toastProvider.show(props);
            this.setState({ verifyingEmail: false });
        });
    }

    handleRegDomainFilter = (text) => {
        searchText = text.trim()
        if (searchText.length == 0 || !searchText.includes("@")) {
            searchedRegDomains = [];
            alreadyScrolled = false;
            this.setState({ refresh: !this.state.refresh });
        }
        else {
            if (searchText.includes("@")) {
                let tempsearchText = searchText.split("@").pop()
                searchedRegDomains = regDomains.filter((v) => {
                    if (v.includes(tempsearchText.toLowerCase()) && !(v === tempsearchText.toLowerCase())) {
                        if (!alreadyScrolled) {
                            alreadyScrolled = true;
                            this.scroll.scrollTo(50, 50); // to scroll screen upwards when reg domain list is displayed
                        }
                        return true;
                    }
                    return false;
                });
            }
            this.setState({ refresh: !this.state.refresh });
        }
        this.setState({ sfEmailValue: text });

    }

    handleFilter = (text) => {
        searchText = text.trim()
        if (searchText.length == 0) {
            instNotFound = false
            instituteNameList = []
            this.setState({ refresh: !this.state.refresh })
            this.clearTrigger();
        }
        else {
            this.setState({ refresh: !this.state.refresh })
            this.handleFilterList(searchText)
        }
        if (this.handleAIBuddyTrigger)
            clearTimeout(this.handleAIBuddyTrigger)
    }

    handleFilterList = debounce((text) => {
        retry = true;
        currentRandomId = apiProvider.generateUUID();
        this.getInstituteNameListGraph(text, currentRandomId)
    }, 1000)


    getInstituteNameListGraph(text, requestId) {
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
                        this.errorCode = TriggerKeys.NoInstituteFound;
                        this.triggerAIChatBotFun({ errorCode: this.errorCode, screenNames: screenNames.DynamicLogin, AuthType: otherProtocols })
                    } else {
                        this.handleAIBuddyTrigger = setTimeout(() => {
                            this.errorCode = TriggerKeys.NoInstituteFound;
                            this.triggerAIChatBotFun({ errorCode: this.errorCode, screenNames: screenNames.DynamicLogin, AuthType: otherProtocols })
                        }, 3000)
                    }

                    graphError = ""
                    this.setState({ refresh: !this.state.refresh, errorLoading: false, dataLoading: false });
                }
            } else {
                let error = { success: false, msg: result["data"]["getInstitutes"]["msg"] }
                connection.getGraphError(error).then((data) => {
                    graphError = data
                    this.setState({ errorLoading: true, dataLoading: false })
                })
            }
        }).catch((error) => {
            //just show the message that request has failed kindly try again
            if (retry && localRandomId === currentRandomId) {
                retry = false;
                this.getInstituteNameListGraph(text, localRandomId);
            } else
                connection.getGraphError(error).then((data) => {
                    graphError = data
                    this.setState({ errorLoading: true, dataLoading: false })
                })
            // Toast.showShortCenter(translate("REQUEST_FAILED")); commented because error message is displayed while logout in offilne mode
        });
    }

    getStandaloneConfig(standaloneURL) {
        stateJson.reloadSDUI = true;
        this.setState({ reloadSDUI: true })
        this.standaloneConfig(standaloneURL).then((result) => {
            if (result.instituteId) {
                this.clearTrigger();
                let insId = result.instituteId;
                storeUrl = Platform.OS == "ios" ? result.appStoreURL : result.playStoreURL;
                this.getInstituteInfoQuery(insId).then((result) => {
                    varProvider.instituteId = insId;
                    this.showInstituteInfo(result, "");
                    stateJson.reloadSDUI = true;
                    sduiDataProvider.checkSDUIJson(false, false);
                    analyticsProvider.logPosthogAnalyticsScreenJson(screenNames.DynamicLogin)
                }).catch((error) => {
                    if (env.APP === "MyLOFT") {
                        this.setState({ activeLogin: 'SI', isInstituteSelected: false, isStandalone: false });
                        analyticsProvider.logPosthogAnalyticsScreenJson(screenNames.SelectInstitute)
                    }
                });
            }
        }).catch((error) => {
        });
    }
    async getInstituteInfo(insId, screenType) {
        if (env.APP !== "MyLOFT") {
            var result = await this.standaloneConfig()
            var standaloneInstituteId = result.instituteId;
        }
        if (env.APP === "MyLOFT" || (env.APP !== "MyLOFT" && insId === standaloneInstituteId)) {
            this.getInstituteInfoQuery(insId).then((result) => {
                varProvider.instituteId = insId;
                this.showInstituteInfo(result, screenType);
                stateJson.reloadSDUI = true;
                this.setState({ reloadSDUI: true })
                sduiDataProvider.checkSDUIJson(false, false);
                analyticsProvider.logPosthogAnalyticsScreenJson(screenNames.DynamicLogin)
            }).catch((error) => {
                if (env.APP === "MyLOFT") {
                    this.setState({ activeLogin: 'SI', isInstituteSelected: false, isStandalone: false });
                    analyticsProvider.logPosthogAnalyticsScreenJson(screenNames.SelectInstitute)
                }
            });
        }
        else {
            this.getStandaloneConfig()
        }
    }

    getInstituteInfoQuery(insId) {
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

    standaloneConfig(standaloneURL) {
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

    showInstituteInfo(item, screenType) {
        let tempProtocol = item.appConfig.authConfig
        otherProtocols = [];
        instNotFound = false;
        stateJson["activeLogin"] = 'Login';
        let isEmailProtocolExist = this.isEmailProtocolExist(item.appConfig.authConfig, false);
        let isEmailAPIProtocolExist = this.isEmailAPIProtocolExist(item.appConfig.authConfig, false);
        if (!isEmailProtocolExist && isEmailAPIProtocolExist) {
            this.isEmailApi = true
        } else {
            this.isEmailApi = false
        }
        for (var i = 0; i < tempProtocol.length; i++) {
            if (i > 0 && otherProtocols.length != 0 && !otherProtocols.includes("or") && !(isEmailAPIProtocolExist && isEmailProtocolExist && tempProtocol.length == 2)) {
                otherProtocols.push("or")
            }
            if (tempProtocol[i].protocol.name == "Email API" && isEmailProtocolExist) {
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
        stateJson.signUpExist = isEmailProtocolExist ? item.appConfig.allowUserRegistration : false;
        stateJson.hasRegInstructions = item.appConfig.allowUserRegistration ? false : item.appConfig.hasRegInstructions;
        stateJson.requireUserLibNumber = item.appConfig.requireUserLibNumber == true ? true : false;

        if (!item.appConfig.allowUserRegistration) {
            if (item.appConfig.hasRegInstructions) {
                this.getInstituteRegGraph(item.id);
            }
        }

        if (screenType && screenType === "FP") {
            this.forgotPassword()
        }

        if (screenType && screenType == "SignUp") {
            this.signUp();
        }

        let imageUrl = item["appConfig"]["logoUrl"];
        this.cacheAndShowImage(imageUrl);
    }

    sendVerificationMail() {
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
    onVerificationRetry(toastFlag) {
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

    encryptShortLiveToken = (token, type) => {
        var tempPublicKey = config.mftPubKey;
        RSA.encrypt(token, tempPublicKey).then(encodedMessage => {
            this.autoLogin(encodedMessage, type);
        }).catch((err) => {
            let props = {
                type1: toastProvider.TOAST_ERROR,
                title1: translate("REQUEST_FAILED")
            }
            toastProvider.show(props);
        });
    }

    // api call for auto logging in user after reset-password, create-password
    autoLogin = (rsatoken, type) => {
        this.setState({ authLoading: true });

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

            this.authSuccess(result, "autoLoginUserUsingSLToken", rsatoken, type);
            this.logLoginEvent(tempResJson, type, true)

        }).catch(error => {
            this.logLoginEvent(false, type, true)
            this.setState({ authLoading: false });
            let props = {
                type1: toastProvider.TOAST_ERROR,
                title1: translate("REQUEST_FAILED")
            }
            toastProvider.show(props);
        });
    }

    getInstituteRegGraph = (selectedInstituteID) => {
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
            this.setState({ refresh: !this.state.refresh })
        }).catch((error) => {
        });
    }
}


