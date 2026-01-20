import React, { useEffect, useRef, useState } from "react";
import { Text, TextInput, View, TouchableOpacity, Image, Platform, Alert, PermissionsAndroid, LayoutAnimation, Pressable, Dimensions, StatusBar, useWindowDimensions } from "react-native";
import FastImage from "react-native-fast-image";
import { FlatList } from "react-native-gesture-handler";
import LinearGradient from 'react-native-linear-gradient';
import { Svg, Path } from 'react-native-svg';
import PropTypes from 'prop-types';
import { styles } from "./style";
import { BlurView } from "@react-native-community/blur";
import { moderateScale } from "../../utils/Scaling";
import DeviceInfo, { isTablet } from "react-native-device-info";
import { Grayscale } from "react-native-color-matrix-image-filters";
import { CommonFontStyles } from "../../fonts";
import { translate } from '../../locales/i18n';
import { getStatusBarHeight } from "../IPhoneXHelper";
import { PERMISSIONS } from "react-native-permissions";
import Voice from '@react-native-voice/voice';
import { openSettings } from "react-native-permissions";
import Modal from 'react-native-modal';
import { requestMultiple } from "react-native-permissions";
import * as varProvider from '../../utils/VarProvider';
import AppSettingsModule from '../../components/AppSettingsModule';
import * as toastProvider from '../../utils/ToastProvider';
import EStyleSheet from "react-native-extended-stylesheet";
import Pulse from "../PulseAnimation";
import { Pulse as PulseNotificationDotAnimation } from '../../components/PulseNotificationDotAnimation'
import * as connection from '../../utils/Connection';
import CustomIcons from '../CustomIcon';
import * as colorUtils from '../../utils/colorUtils';
import { useIsFocused } from "@react-navigation/native";
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";
import OnBoardingGuide, { mixColors } from "../OnBoardingGuide";
import Tooltip from 'react-native-walkthrough-tooltip';
import screenNames from "../../config/screenNames";
import * as setProvider from '../../utils/SetProvider';
import imageJson from "../../config/imageJson";

const RADVALUE = moderateScale(-1, 0.3);
const SIZE = DeviceInfo.isTablet() ? moderateScale(19, 0.3) : moderateScale(20, 0.3);
var voiceText = ""
var timer;

const HeaderComponent = ({ searchText,
    makeSearchInputFocusable,
    screenName, searchConfigList,
    changeSearchEngine,
    onPressProfileInstitute,
    onPressArticleNotifier,
    selectedSearchConfigPath,
    isVPNOptional,
    isVPNConfigAccepted,
    onChangeText,
    onFocus,
    onBlur,
    logoUrl,
    overrideLogoUrl,
    onSubmitEditing,
    isSugestedSearchActive,
    isKeywordSearchAvailable,
    currentTitle,
    badgeCount,
    islogoContainerTransparent,
    logoContainerWidth,
    logoWidth,
    navigation,
    textSearchGuide,
    searchEngineGuide,
    voiceSearchGuide,
    callBacktoDissmiss,
    showNotifierGuide,
    isDefaultSearchActive
}) => {
    const { width, height } = useWindowDimensions();
    const [bottomEndRightRadius, setBottomEndRightRadius] = useState(4)
    const [isExpandableViewVisible, setIsExpandableViewVisible] = useState(false);
    const searchInput = useRef(null);
    const [text, setText] = useState("");
    const [currentTranscript, setCurrentTranscript] = useState(null);
    const [voiceModalValue, setVoiceModalValue] = useState({
        recordingModal: false,
        speechText: ""
    })
    const [redBadgeCount, setBadgeCount] = useState(0)
    const [logoImg, setlogoImg] = useState(null)
    let isConnected = connection.isConnectedFun();
    const effectExecuted = useRef(false);
    const [isOnGuideVisible, setisOnGuideVisible] = useState({
        searchGuide: false,
        micGuide: false,
        searchListGuide: false,
        micFocusedGuide: false
    })
    const [isNotifierGuideVisible, setNotifierGuideVisible] = useState(false)
    const [isUrlAvaibale, setAvaibaleUrl] = useState("")
    const isFocused = useIsFocused();
    const engineViewWidth = useSharedValue(0)
    const engineViewHeight = useSharedValue(0)
    const textScale = useSharedValue(0)

    useEffect(() => {
        if (varProvider.currentScreen === screenNames.Home) {
            // console.log("useEffect", textSearchGuide, voiceSearchGuide, searchEngineGuide, islogoContainerTransparent, logoContainerWidth,logoWidth)
            if (textSearchGuide) {
                setisOnGuideVisible({ searchGuide: true })
            }
            else {
                setisOnGuideVisible({ searchGuide: false })
            }
            if (!voiceSearchGuide) {
                if (isOnGuideVisible.micGuide) {
                    setisOnGuideVisible({ micGuide: false })
                }
            }
            if (!searchEngineGuide) {
                if (isOnGuideVisible.searchListGuide) {
                    setisOnGuideVisible({ searchListGuide: false })
                }
            }
            if ((!islogoContainerTransparent && (logoContainerWidth == undefined || logoContainerWidth < 120))) {
                if (searchEngineGuide) {
                    setisOnGuideVisible({ searchListGuide: true })
                }
                if (voiceSearchGuide) {
                    if (searchInput.current?.isFocused()) {
                        setisOnGuideVisible({ micFocusedGuide: true })
                    } else {
                        setisOnGuideVisible({ micGuide: true })
                    }
                }
            } else {
                if (searchInput.current?.isFocused()) {
                    // console.log("isFocused")
                    setTimeout(() => {
                        if (searchEngineGuide) {
                            setisOnGuideVisible({ searchListGuide: true })
                        }
                        if (islogoContainerTransparent) {
                            //     if (voiceSearchGuide) {
                            //         setisOnGuideVisible({ micGuide: true })
                            //     }
                            // } else {
                            if (voiceSearchGuide) {
                                setisOnGuideVisible({ micFocusedGuide: true })
                            }
                        }

                    }, 500)
                }
            }
        }
    }, [textSearchGuide, searchEngineGuide, voiceSearchGuide])

    useEffect(() => {
        // console.log("useEffect1", textSearchGuide, voiceSearchGuide, searchEngineGuide)
        if (islogoContainerTransparent || logoContainerWidth > 120) {
            if (searchInput.current?.isFocused()) {
                setTimeout(() => {
                    if (searchEngineGuide) {
                        setisOnGuideVisible({ searchListGuide: true })
                    }
                    // if (islogoContainerTransparent) {
                    //     if (voiceSearchGuide) {
                    //         setisOnGuideVisible({ micGuide: true })
                    //     }
                    // } else {
                    if (voiceSearchGuide) {
                        setisOnGuideVisible({ micFocusedGuide: true })
                    }
                    // }
                }, 500)
            }
        }
        if (searchInput.current?.isFocused()) {
            let dismissObj = {
                screenName: screenNames.Home,
                fromAutoDismiss: true
            }
            setProvider.onBoardingGuideShown("showTextsearch", dismissObj)
        }
    }, [searchInput.current?.isFocused()])
    useEffect(() => {
        if (isFocused && !effectExecuted.current) {
            // console.log('badgeCount2', varProvider.currentScreen);
            setBadgeCount(badgeCount)
            effectExecuted.current = true;
        }
        return () => {
            // Reset the ref on unmount to allow the effect to run again if the component is re-mounted
            effectExecuted.current = false;
        };
    }, [isFocused, badgeCount]);

    useEffect(() => {
        if (showNotifierGuide && ((screenName == screenNames.Eresources && varProvider.articleNotifierInstituteAccess && !searchInput.current?.isFocused())
            && !varProvider.isUniversalSearchActive && !varProvider.isLocalSearchActive)) {
            setNotifierGuideVisible(true)
        } else {
            setNotifierGuideVisible(false)
        }
    }, [showNotifierGuide])

    useEffect(() => {
        setlogoImg(overrideLogoUrl ? overrideLogoUrl : logoUrl);
    }, [logoUrl, overrideLogoUrl])

    useEffect(() => {
        setText(searchText);
    }, [isExpandableViewVisible, searchText])
    useEffect(() => {
        if (makeSearchInputFocusable) {
            searchInput.current?.focus()
        }
        return (() => {
            if (makeSearchInputFocusable) {
                searchInput.current?.blur()
            }
        })
    }, [makeSearchInputFocusable])

    useEffect(() => {
        if (varProvider.searchUniversalText && varProvider.isUniversalSearchActive)
            setText(varProvider.searchUniversalText);
    }, [])


    useEffect(() => {
        if (Platform.OS == "ios") {
            if (voiceModalValue.recordingModal) {
                timer = setTimeout(() => {
                    if (voiceText == "" || voiceText == null) {
                        closeRecording()
                    }
                }, 4000)
            }
        }
    }, [voiceModalValue.recordingModal])


    const toggleSearchEngineList = () => {
        let dismissObj = {
            screenName: screenNames.Home,
            fromAutoDismiss: true
        }
        setProvider.onBoardingGuideShown("showSearchEngineChange", dismissObj)
        LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
        if (!isExpandableViewVisible) {
            setIsExpandableViewVisible(true)
            setBottomEndRightRadius(0);
            engineViewWidth.value = withTiming(width - moderateScale(32))
            engineViewHeight.value = withTiming(moderateScale(320))
            textScale.value = withTiming(1)
        }
        else {
            closeExpandableView()
        }
    }

    const closeExpandableView = () => {
        setBottomEndRightRadius(4);
        setIsExpandableViewVisible(false)
        engineViewWidth.value = withTiming(0)
        engineViewHeight.value = withTiming(0)
        textScale.value = withTiming(0)
    }

    const onBlurFun = (isFrom) => {
        if (searchInput) {
            if (isFrom == 'back') {
                searchInput.current?.blur();
                searchInput.current?.clear();
                setText("");
                onChangeText("");
                onBlur();
            } else if (!varProvider.isLocalSearchActive && !varProvider.isUniversalSearchActive) {
                if (isSugestedSearchActive) {
                    searchInput.current?.focus()
                } else {
                    searchInput.current?.blur();
                }
            }
        }
    }

    function openArticleNotifier() {
        if (connection.isConnectedFun()) {
            onPressArticleNotifier();
            closeExpandableView();
            let dismissObj = {
                screenName: screenNames.Home,
                fromAutoDismiss: true
            }
            setProvider.onBoardingGuideShown("showArticleNotifier", dismissObj)
        } else {
            let props = {
                IsBottomOffset: true,
                type1: toastProvider.TOAST_ERROR,
                title1: translate("PLEASE_CONNECT")
            }
            toastProvider.show(props);
        }
    }

    const callbackNotification = (count, bookmarkLink) => {
        var totalCount;
        if (count != false) {
            if (varProvider.currentUserStatus == "APPROVED") {
                totalCount = count.shared + count.announcement;
            } else {
                totalCount = count.shared;
            }
        }
        else {
            // callbackAddLink(bookmarkLink);
        }
        setBadgeCount(totalCount);
    }
    const clearText = () => {
        if (searchInput) {
            searchInput.current?.clear();
        }
        searchInput?.current?.focus();
        setText("");
        onChangeText("");
    }
    function onSubmitSearchText() {
        // messageService.sendMessage(varProvider.searchUniversalTab, varProvider.searchUniversalText.trim());
    }

    const setImage = () => {
        if (logoImg == overrideLogoUrl) {
            setlogoImg(logoUrl)
        } else {
            setlogoImg(null)
        }
    }
    const renderBlurChilds = () => {
        return (
            <>
                <LinearGradient
                    style={styles.gradientView}
                    useAngle={true}
                    colors={colorUtils.HeaderBg()}
                    angle={180}
                />
                <View style={[styles.searchMainView,
                (searchInput.current?.isFocused() || varProvider.isUniversalSearchActive || varProvider.isLocalSearchActive) && {
                    borderWidth: 1, borderRadius: 4, borderColor: EStyleSheet.value("$primary"),
                },
                {
                    marginTop: Platform.OS == "ios" ?
                        DeviceInfo.hasDynamicIsland() ? getStatusBarHeight() + moderateScale(40) :
                            getStatusBarHeight() + moderateScale(20) :
                        DeviceInfo.hasNotch() ? getStatusBarHeight() + moderateScale(24) : getStatusBarHeight() + moderateScale(20)
                }]}>
                    {
                        (!searchInput.current?.isFocused() && (!varProvider.isUniversalSearchActive && !varProvider.isLocalSearchActive)) &&
                        (!islogoContainerTransparent ?
                            <TouchableOpacity
                                activeOpacity={0.8}
                                style={[
                                    styles.logoView, {
                                        width: logoContainerWidth ? logoContainerWidth > 215 ? moderateScale(215) : moderateScale(logoContainerWidth) : moderateScale(44),
                                    }
                                ]}
                                hitSlop={styles.hitSlop}
                                onPress={() => {
                                    if (redBadgeCount > 0) {
                                        let annCount = varProvider.currentUserStatus == "APPROVED" ? varProvider.badgeCount["announcement"] : 0;
                                        navigation.navigate('Notifications', { "refScreen": screenName, "sharedCount": varProvider.badgeCount["shared"], "announcementCount": annCount, "callbackNotification": callbackNotification });
                                    } else {
                                        onPressProfileInstitute(),
                                            varProvider.activeTabIndex = 3,
                                            closeExpandableView()
                                    }

                                }
                                }>
                                {typeof (logoImg) == "string" &&
                                    <Image
                                        style={[styles.logoImg, {
                                            width: logoWidth ?
                                                (logoWidth > logoContainerWidth && logoContainerWidth != undefined) ?
                                                    moderateScale(logoContainerWidth) : logoContainerWidth == undefined ?
                                                        moderateScale(44) : logoWidth > 215 ?
                                                            moderateScale(215) : moderateScale(logoWidth) : "100%"
                                        }]}
                                        source={{ uri: logoImg }}
                                        resizeMode={'cover'}
                                        onError={() => { setImage() }}
                                    />
                                }
                                {
                                    (logoImg == null || typeof (logoImg) == "number") &&
                                    <CustomIcons style={styles.logoIcon} name="icon-institute-line" size={20} color={EStyleSheet.value("$iconOther")} />
                                }
                                {redBadgeCount > 0 &&
                                    <View style={styles.innerCircle}>
                                        <PulseNotificationDotAnimation repeat={true} />
                                    </View>
                                }
                            </TouchableOpacity> :
                            <TouchableOpacity
                                activeOpacity={0.8} onPress={() => {
                                    if (redBadgeCount > 0) {
                                        let annCount = varProvider.currentUserStatus == "APPROVED" ? varProvider.badgeCount["announcement"] : 0;
                                        navigation.navigate('Notifications', { "refScreen": screenName, "sharedCount": varProvider.badgeCount["shared"], "announcementCount": annCount, "callbackNotification": callbackNotification });
                                    } else {
                                        onPressProfileInstitute(),
                                            varProvider.activeTabIndex = 3,
                                            closeExpandableView()
                                    }

                                }}
                                style={{ width: logoWidth ? logoWidth > 215 ? moderateScale(215) : moderateScale(logoWidth) : moderateScale(44), marginEnd: moderateScale(10) }}

                            >
                                {typeof (logoImg) == "string" &&
                                    <Image
                                        style={[styles.logoImg, { width: "100%", height: moderateScale(44) }]}
                                        source={{ uri: logoImg }}
                                        resizeMode={'cover'}
                                        onError={() => { setImage() }}
                                    />
                                }
                                {
                                    (logoImg == null || typeof (logoImg) == "number") &&
                                    <View style={styles.defaultLogoContainer}>
                                        <CustomIcons style={styles.logoIcon} name="icon-institute-line" size={20} color={EStyleSheet.value("$iconOther")} />
                                    </View>
                                }
                                {redBadgeCount > 0 &&
                                    <View style={styles.innerCircle}>
                                        <PulseNotificationDotAnimation repeat={true} />
                                    </View>
                                }
                            </TouchableOpacity>)
                    }
                    {
                        ((islogoContainerTransparent || logoContainerWidth > 120) && (!searchInput.current?.isFocused() && (!varProvider.isUniversalSearchActive && !varProvider.isLocalSearchActive))) &&
                        <View style={{ flex: 1 }}>
                        </View>}
                    {
                        <View style={[styles.searchView, {
                            borderBottomEndRadius: bottomEndRightRadius,
                            paddingHorizontal: ((islogoContainerTransparent || logoContainerWidth > 120) && !searchInput.current?.isFocused() && (!varProvider.isUniversalSearchActive && !varProvider.isLocalSearchActive)) ? undefined : moderateScale(12, 0.3),
                            flex: ((islogoContainerTransparent || logoContainerWidth > 120) && !searchInput.current?.isFocused() && (!varProvider.isUniversalSearchActive && !varProvider.isLocalSearchActive)) ? 0 : 1,
                            width: (islogoContainerTransparent || logoContainerWidth > 120) ? moderateScale(44) : undefined,
                            backgroundColor: ((islogoContainerTransparent && (!searchInput.current?.isFocused() && (!varProvider.isUniversalSearchActive && !varProvider.isLocalSearchActive)))) ? 'transparent' : EStyleSheet.value('$white'),

                        }, !islogoContainerTransparent && { elevation: 7 }]}>
                            <View style={styles.insideTextAreaView}>
                                {
                                    (searchInput.current?.isFocused() || (varProvider.searchUniversalText && varProvider.isUniversalSearchActive) || varProvider.isLocalSearchActive) ?
                                        <TouchableOpacity
                                            hitSlop={styles.hitSlop}
                                            onPress={() => {
                                                onBlurFun('back')
                                                // LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
                                            }}>
                                            <CustomIcons name="icon-left-line" color={EStyleSheet.value("$primary")} size={moderateScale(12, 0.3)} style={styles.selfCenter} />
                                        </TouchableOpacity>
                                        :

                                        <Tooltip
                                            topAdjustment={Platform.OS === 'android' ? -StatusBar.currentHeight : 0}
                                            isVisible={isOnGuideVisible.searchGuide}
                                            useReactNativeModal={true}
                                            animationType
                                            showChildInTooltip={false}
                                            disableShadow={true}
                                            backgroundColor="transparent"
                                            closeOnBackgroundInteraction={false}
                                            onDismiss={() => callBacktoDissmiss("showTextsearch")}
                                            contentStyle={{
                                                padding: 0, borderRadius: moderateScale(12),
                                                width: width - 16,
                                                left: -16,
                                                backgroundColor: mixColors(EStyleSheet.value("$secondary"), "#00000010", 0.5),
                                            }}
                                            childContentSpacing={6}
                                            arrowSize={styles.arrowSizeStyle}
                                            tooltipStyle={{ marginTop: moderateScale(4), }}
                                            arrowStyle={{ marginStart: (!islogoContainerTransparent && logoContainerWidth < 120) ? moderateScale(2) : moderateScale(16) }}
                                            content={
                                                <OnBoardingGuide onClick={() => {
                                                    // setshowPopOver(false);
                                                }}
                                                    title={translate("SEARCH_TITLE_GUIDE")}
                                                    subtitle={translate("SEARCH_DES_GUIDE")}
                                                    iconName={"icon-search-line"}
                                                />
                                            }
                                            placement="bottom"
                                            onClose={() => {
                                                setisOnGuideVisible({
                                                    searchGuide: false
                                                })
                                                if (Platform.OS == "android") {
                                                    callBacktoDissmiss("showTextsearch")
                                                }
                                            }}
                                        >
                                            <TouchableOpacity
                                                style={{ width: (islogoContainerTransparent || logoContainerWidth > 120) ? moderateScale(44) : undefined, marginRight: (islogoContainerTransparent) ? moderateScale(44) : undefined, paddingLeft: islogoContainerTransparent ? moderateScale(6) : undefined, paddingVertical: moderateScale(8) }}
                                                onPress={() => {
                                                    onFocus()
                                                    searchInput?.current?.focus()
                                                }}
                                            >
                                                <CustomIcons name="icon-search-line" color={EStyleSheet.value("$iconOther")} size={islogoContainerTransparent ? moderateScale(18, 0.3) : moderateScale(16, 0.3)} style={styles.selfCenter} />
                                            </TouchableOpacity>
                                        </Tooltip>
                                }

                                <TextInput style={styles.inputView}
                                    ref={searchInput}
                                    placeholder={connection.isConnectedFun() ? translate("SEARCH_HEADER_PLACEHOLDER") : (logoContainerWidth >= 100 && !isTablet()) ? translate("OFFLINE_SHORT") : translate("OFFLINE")}
                                    value={text}
                                    onChangeText={(text) => { setText(text), onChangeText(text), varProvider.searchUniversalText = text, onSubmitSearchText() }}
                                    onFocus={() => {
                                        closeExpandableView()
                                        onFocus()
                                    }
                                    }
                                    selectionColor={EStyleSheet.value("$text3")}
                                    onSubmitEditing={() => {
                                        if (isKeywordSearchAvailable) {
                                            onSubmitEditing(), onSubmitSearchText()
                                        } else {
                                            let props = {
                                                type1: toastProvider.TOAST_ERROR,
                                                title1: translate("SEARCH_NOTAVAIBALE_IN_MENUITEM", { menu_name: currentTitle })
                                            }
                                            toastProvider.show(props);
                                        }
                                    }}
                                    returnKeyType="search"
                                    onBlur={() => onBlurFun()} />
                                <View style={styles.rowCenter}>

                                    {
                                        ((!islogoContainerTransparent || logoContainerWidth > 120) && ((searchInput.current?.isFocused() || (varProvider.searchUniversalText && varProvider.isUniversalSearchActive) || varProvider.isLocalSearchActive))) ?
                                            <>
                                                {
                                                    text?.length > 0 &&
                                                    <TouchableOpacity
                                                        style={{ paddingEnd: moderateScale(4) }}
                                                        activeOpacity={0.8}
                                                        onPress={() => {
                                                            clearText()
                                                        }}>
                                                        <CustomIcons
                                                            size={moderateScale(16, 0.3)}
                                                            color={EStyleSheet.value("$primary")}
                                                            name="icon-cross-circle" />
                                                    </TouchableOpacity>
                                                }
                                                {
                                                    <Tooltip
                                                        topAdjustment={Platform.OS === 'android' ? -StatusBar.currentHeight : 0}
                                                        isVisible={isOnGuideVisible.micFocusedGuide}
                                                        useReactNativeModal={true}
                                                        animationType
                                                        showChildInTooltip={false}
                                                        disableShadow={true}
                                                        backgroundColor="transparent"
                                                        closeOnBackgroundInteraction={false}
                                                        onDismiss={() => callBacktoDissmiss("showVoiceSearch")}
                                                        closeOnContentInteraction={true}
                                                        contentStyle={{
                                                            padding: 0, borderRadius: moderateScale(12),
                                                            width: width - 16,
                                                            left: -16,
                                                            backgroundColor: mixColors(EStyleSheet.value("$secondary"), "#00000010", 0.5),

                                                        }}
                                                        childContentSpacing={6}
                                                        arrowSize={styles.arrowSizeStyle}
                                                        tooltipStyle={{ marginTop: moderateScale(12) }}
                                                        arrowStyle={{ marginStart: moderateScale(2) }}
                                                        content={
                                                            <OnBoardingGuide onClick={() => {
                                                                // setshowPopOver(false);
                                                            }}
                                                                title={translate("VOICE_TITLE_GUIDE")}
                                                                subtitle={translate("VOICE_DES_GUIDE")}
                                                                iconName={"icon-microphone-line"}
                                                            />
                                                        }
                                                        placement="bottom"
                                                        onClose={() => {
                                                            setisOnGuideVisible({
                                                                micFocusedGuide: false
                                                            })
                                                            if (Platform.OS == "android") {
                                                                callBacktoDissmiss("showVoiceSearch")
                                                            }
                                                        }}
                                                    >
                                                        <TouchableOpacity
                                                            style={{ paddingStart: moderateScale(4) }}
                                                            onPress={() => {
                                                                closeExpandableView()
                                                                startRecording()
                                                            }}>
                                                            <CustomIcons name="icon-microphone-line" size={moderateScale(16, 0.3)} color={EStyleSheet.value("$iconOther")} />
                                                        </TouchableOpacity>
                                                    </Tooltip>

                                                }

                                            </> :
                                            <>
                                                {

                                                    text?.length > 0 &&
                                                    <TouchableOpacity
                                                        style={{ paddingEnd: moderateScale(4) }}
                                                        activeOpacity={0.8}
                                                        onPress={() => {
                                                            clearText()
                                                        }}>
                                                        <CustomIcons
                                                            size={moderateScale(16, 0.3)}
                                                            color={EStyleSheet.value("$primary")}
                                                            name="icon-cross-circle" />
                                                    </TouchableOpacity>
                                                }
                                                {
                                                    <Tooltip
                                                        topAdjustment={Platform.OS === 'android' ? -StatusBar.currentHeight : 0}
                                                        isVisible={isOnGuideVisible.micGuide}
                                                        useReactNativeModal={true}
                                                        animationType
                                                        showChildInTooltip={false}
                                                        disableShadow={true}
                                                        backgroundColor="transparent"
                                                        closeOnBackgroundInteraction={false}
                                                        onDismiss={() => callBacktoDissmiss("showVoiceSearch")}
                                                        closeOnContentInteraction={true}
                                                        contentStyle={{
                                                            padding: 0, borderRadius: moderateScale(12),
                                                            width: width - moderateScale(16),
                                                            left: - 16,
                                                            backgroundColor: mixColors(EStyleSheet.value("$secondary"), "#00000010", 0.5),

                                                        }}
                                                        childContentSpacing={6}
                                                        arrowSize={styles.arrowSizeStyle}
                                                        tooltipStyle={{ marginTop: moderateScale(12) }}
                                                        arrowStyle={{ marginStart: moderateScale(2) }}
                                                        content={
                                                            <OnBoardingGuide onClick={() => {
                                                                // setshowPopOver(false);
                                                            }}
                                                                title={translate("VOICE_TITLE_GUIDE")}
                                                                subtitle={translate("VOICE_DES_GUIDE")}
                                                                iconName={"icon-microphone-line"}
                                                            />
                                                        }
                                                        placement="bottom"
                                                        onClose={() => {
                                                            setisOnGuideVisible({
                                                                micGuide: false
                                                            })
                                                            if (Platform.OS == "android") {
                                                                callBacktoDissmiss("showVoiceSearch")
                                                            }
                                                        }}
                                                    >
                                                        <TouchableOpacity
                                                            style={{ paddingStart: moderateScale(4) }}
                                                            onPress={() => {
                                                                closeExpandableView()
                                                                startRecording()
                                                            }}>
                                                            <CustomIcons name="icon-microphone-line" size={moderateScale(16, 0.3)} color={EStyleSheet.value("$iconOther")} />
                                                        </TouchableOpacity>
                                                    </Tooltip>
                                                }

                                            </>
                                    }
                                    <View style={{ flexDirection: "row", justifyContent: "flex-end" }}>
                                        {screenName == "Home" && !varProvider.isUniversalSearchActive ?
                                            <>
                                                <View style={styles.strokeView} />
                                                <Tooltip
                                                    topAdjustment={Platform.OS === 'android' ? -StatusBar.currentHeight : 0}
                                                    isVisible={isOnGuideVisible.searchListGuide}
                                                    useReactNativeModal={true}
                                                    animationType
                                                    showChildInTooltip={false}
                                                    disableShadow={true}
                                                    backgroundColor="transparent"
                                                    closeOnBackgroundInteraction={false}
                                                    onDismiss={() => callBacktoDissmiss("showSearchEngineChange")}
                                                    closeOnContentInteraction={true}
                                                    contentStyle={{
                                                        padding: 0, borderRadius: moderateScale(12),
                                                        width: width - 16,
                                                        left: -16,
                                                        backgroundColor: mixColors(EStyleSheet.value("$secondary"), "#00000010", 0.5),
                                                    }}
                                                    childContentSpacing={6}
                                                    arrowSize={styles.arrowSizeStyle}
                                                    tooltipStyle={{ marginTop: moderateScale(12) }}
                                                    arrowStyle={{ marginStart: moderateScale(2) }}
                                                    content={
                                                        <OnBoardingGuide onClick={() => {
                                                            // setshowPopOver(false);
                                                        }}
                                                            title={translate("SEARCH_ENGINE_TITLE_GUIDE")}
                                                            subtitle={translate("SEARCH_ENGINE_DES_GUIDE")}
                                                            iconName={"icon-search-engine-line"}
                                                        />
                                                    }
                                                    placement="bottom"
                                                    onClose={() => {
                                                        setisOnGuideVisible({
                                                            searchListGuide: false
                                                        })
                                                        if (Platform.OS == "android") {
                                                            callBacktoDissmiss("showSearchEngineChange")
                                                        }
                                                    }}
                                                >
                                                    <TouchableOpacity
                                                        hitSlop={{ top: moderateScale(8), bottom: moderateScale(8), right: moderateScale(8), left: moderateScale(4) }}
                                                        disabled={!(isVPNConfigAccepted || isVPNOptional) || !isConnected || searchConfigList?.length <= 1}
                                                        onPress={() => toggleSearchEngineList()}>
                                                        <View style={styles.visibleSearch}>
                                                            {
                                                                !isExpandableViewVisible &&
                                                                <View style={styles.grayscale}>
                                                                    <Grayscale amount={(isConnected && (isVPNConfigAccepted || isVPNOptional || isDefaultSearchActive)) ? 0 : 1}>
                                                                        <FastImage
                                                                            style={[styles.leftIconImage, { opacity: (isConnected && (isVPNConfigAccepted || isVPNOptional || isDefaultSearchActive || varProvider.isUniversalSearchActive)) ? 1 : 0.5 }]}
                                                                            source={!varProvider.isUniversalSearchActive ?
                                                                                (typeof (selectedSearchConfigPath) == "string" ? { uri: selectedSearchConfigPath } : selectedSearchConfigPath) : varProvider.selectedSearchConfigPath != "" ?
                                                                                    (typeof (varProvider.selectedSearchConfigPath) == "string" ? { uri: varProvider.selectedSearchConfigPath } : varProvider.selectedSearchConfigPath) : imageJson.img_myloft}
                                                                            resizeMode={FastImage.resizeMode.contain}
                                                                        />
                                                                    </Grayscale>
                                                                </View>
                                                            }
                                                            {
                                                                searchConfigList && searchConfigList?.length > 1 && !varProvider.isUniversalSearchActive && (isVPNConfigAccepted || isVPNOptional) &&
                                                                <CustomIcons
                                                                    style={[styles.iconArrow]}
                                                                    name={isExpandableViewVisible ? "icon-cross-circle" : "icon-down-line"}
                                                                    color={EStyleSheet.value("$primary")}
                                                                    size={isExpandableViewVisible ? moderateScale(16, 0.3) : moderateScale(14, 0.2)}
                                                                />
                                                            }
                                                        </View>


                                                    </TouchableOpacity>
                                                </Tooltip>

                                            </> : varProvider.isUniversalSearchActive &&
                                            <><View style={styles.strokeView} />
                                                <View style={styles.visibleSearch}>
                                                    <FastImage
                                                        style={[styles.leftIconImage, { opacity: (isConnected && (isVPNConfigAccepted || isVPNOptional || isDefaultSearchActive || varProvider.isUniversalSearchActive)) ? 1 : 0.5 }]}
                                                        source={!varProvider.isUniversalSearchActive ?
                                                            (typeof (selectedSearchConfigPath) == "string" ? { uri: selectedSearchConfigPath } : selectedSearchConfigPath) : varProvider.selectedSearchConfigPath != "" ?
                                                                (typeof (varProvider.selectedSearchConfigPath) == "string" ? { uri: varProvider.selectedSearchConfigPath } : varProvider.selectedSearchConfigPath) : imageJson.img_myloft}
                                                        resizeMode={FastImage.resizeMode.contain} />
                                                </View>


                                            </>
                                        }

                                    </View >
                                </View>
                            </View>
                        </View>

                    }
                    {
                        ((screenName == screenNames.Eresources && varProvider.articleNotifierInstituteAccess && !searchInput.current?.isFocused())
                            && !varProvider.isUniversalSearchActive && !varProvider.isLocalSearchActive) &&
                        <Tooltip
                            topAdjustment={Platform.OS === 'android' ? -StatusBar.currentHeight : 0}
                            isVisible={isNotifierGuideVisible}
                            useReactNativeModal={true}
                            animationType
                            showChildInTooltip={false}
                            disableShadow={true}
                            backgroundColor="transparent"
                            closeOnBackgroundInteraction={false}
                            onDismiss={() => {
                                callBacktoDissmiss("showArticleNotifier")
                            }}
                            // closeOnContentInteraction={true}
                            contentStyle={{
                                padding: 0, borderRadius: moderateScale(12),
                                width: width - 16,
                                left: -16,
                                backgroundColor: mixColors(EStyleSheet.value("$secondary"), "#00000010", 0.5),
                            }}
                            childContentSpacing={6}
                            arrowSize={styles.arrowSizeStyle}
                            tooltipStyle={{ marginTop: moderateScale(4), }}
                            arrowStyle={{ marginStart: 16 }}
                            content={
                                <OnBoardingGuide onClick={() => {
                                    // setshowPopOver(false);
                                }}
                                    title={translate("NOTIFIER_TITLE_GUIDE")}
                                    subtitle={translate("NOTIFIER_DES_GUIDE")}
                                    iconName={"icon-journal-article-line"}
                                />
                            }
                            placement="bottom"
                            onClose={() => {
                                setNotifierGuideVisible(false)
                                if (Platform.OS == "android") {
                                    callBacktoDissmiss("showArticleNotifier")
                                }
                            }}
                        >
                            <TouchableOpacity
                                activeOpacity={0.8}
                                style={[islogoContainerTransparent ? styles.notifierWithoutBg : styles.notifierView]}
                                onPress={() => openArticleNotifier()}
                                hitSlop={styles.hitSlop}>
                                <View></View>
                                <CustomIcons name="icon-journal-article-line" size={islogoContainerTransparent ? moderateScale(18, 0.3) : moderateScale(16, 0.3)} color={EStyleSheet.value("$iconOther")} />
                            </TouchableOpacity>
                        </Tooltip>
                    }
                </View>
                <View>
                </View></>
        );
    }
    // to request required permission for voice search in ios

    const requestRecordAudioPermissionIos = async () => {
        try {
            requestMultiple([PERMISSIONS.IOS.MICROPHONE, PERMISSIONS.IOS.SPEECH_RECOGNITION]).then((statuses) => {
                if (statuses[PERMISSIONS.IOS.MICROPHONE] == "granted" && statuses[PERMISSIONS.IOS.SPEECH_RECOGNITION] == "granted") {
                    permissionGranted();
                } else {
                    // show some message
                    Alert.alert(
                        translate("PERMISSION_TITLE"),
                        translate("PERMISSION_DESCREPTION"),                
                        [
                            {
                                text: translate("PERMISSION_LEFT_BUTTON"),
                                onPress: () => { },
                                style: 'cancel',
                            },
                            {
                                text: translate("PERMISSION_RIGHT_BUTTON"),
                                onPress: () => {
                                    openSettings().catch(() => console.warn('cannot open settings'));
                                },
                            },
                        ],
                    );
                }
            })
        } catch (err) {
            // console.log(err)
        }
    }

    const requestRecordAudioPermission = async () => {
        try {
            const granted = await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.RECORD_AUDIO);
            // console.log(granted);
            if (granted === PermissionsAndroid.RESULTS.GRANTED) {
                permissionGranted();
            } else {
                // show some message if never ask again is selected
                Alert.alert(
                    translate("PERMISSION_TITLE"),
                    translate("PERMISSION_DESCREPTION_ANDROID"),
                    [
                        {
                            text: translate("PERMISSION_LEFT_BUTTON"),
                            onPress: () => { },
                            style: 'cancel',
                        },
                        {
                            text: translate("PERMISSION_RIGHT_BUTTON"),
                            onPress: () => {
                                AppSettingsModule.openAppSettings();
                            },
                        },
                    ],
                );
            }
        } catch (err) {
            // console.log(err)
        }
    }

    const startRecording = () => {
        if (isConnected) {
            if (Platform.OS == "android") {
                requestRecordAudioPermission();
            } else {
                requestRecordAudioPermissionIos();
            }
            let dismissObj = {
                screenName: screenNames.Home,
                fromAutoDismiss: true
            }
            setProvider.onBoardingGuideShown("showVoiceSearch", dismissObj)
        } else {
            let props = {
                IsBottomOffset: true,
                type1: toastProvider.TOAST_ERROR,
                title1: translate("PLEASE_CONNECT")
            }
            toastProvider.show(props);
        }
    }

    const permissionGranted = () => {
        Voice.onSpeechStart = e => onSpeechStart(e);
        // Voice.onSpeechRecognized = this.onSpeechRecognized.bind(this);
        Voice.onSpeechEnd = e => onSpeechEnd(e);
        Voice.onSpeechError = e => onSpeechError(e);
        Voice.onSpeechResults = e => onSpeechResults(e);
        Voice.onSpeechPartialResults = e => onSpeechPartialResults(e);
        // Voice.onSpeechVolumeChanged = this.onSpeechVolumeChanged.bind(this);
        // initialize voice search recording modal
        _startRecognizing();
    }
    async function _startRecognizing() {
        let isStarted = await Voice.start('en-IN');
        if (isStarted == null) {
            setVoiceModalValue(currValue => ({
                ...currValue,
                speechText: "",
                recordingModal: true
            }))
            // setText("")
        }
    }
    function onSpeechStart(e) {
        // start animation in recording modal
        //console.log("onSpeechStart", e)
    }

    function onSpeechEnd(e) {
        // stop animation when it stops listening for audio

    }
    function onSpeechError(e) {
        // console.log("on speech error", e);
        closeRecording();
    }

    function onSpeechPartialResults(e) {
        var ar = e.value;
        voiceText = ar
        if (ar[0]) {
            setVoiceModalValue(currValue => ({
                ...currValue,
                speechText: ar[0]
            }))
        }
    }

    const closeRecording = () => {
        clearTimeout(timer)
        setVoiceModalValue({ recordingModal: false, speechText: "" });
        voiceText = ""
        Voice.destroy();
        Voice.removeAllListeners();
    }
    function onSpeechResults(e) {
        var ar = e.value;
        if (ar[0]) {
            setVoiceModalValue(currValue => ({
                ...currValue,
                speechText: ar[0]
            }))
            if (Platform.OS === "ios") {
                setCurrentTranscript(ar[0]);
                setTimeout(() => {
                    setCurrentTranscript((previousTranscript) => {
                        if (ar[0] === previousTranscript) {
                            closeRecording()
                            onFocus()
                            setText(ar[0]),
                                onChangeText(ar[0]),
                                varProvider.searchUniversalText = ar[0]
                            onSubmitSearchText()
                            return null;
                        }
                        return previousTranscript;
                    });
                }, 1500);
            } else {
                setTimeout(() => {
                    closeRecording();
                    onFocus()
                    setText(ar[0]),
                        onChangeText(ar[0]),
                        varProvider.searchUniversalText = ar[0],
                        onSubmitSearchText()
                }, 500)


            }
        }
    }

    const widthAnimatedStyle = useAnimatedStyle(() => {
        return {
            width: engineViewWidth.value,
            height: engineViewHeight.value
        }
    })

    const textAnimatedStyle = useAnimatedStyle(() => {
        return {
            transform: [{ scale: textScale.value }]
        }
    })



    return (
        <>
            {isExpandableViewVisible &&
                <Pressable
                    onPress={() => {
                        toggleSearchEngineList()
                    }}
                    style={styles.invisibleOverlay}>
                </Pressable>
            }
            <View style={[styles.mainView, { position: "absolute", width: width }]}>
                {
                    Platform.OS == "ios" ?
                        <BlurView
                            style={[styles.blurView,]}
                            children={renderBlurChilds()}
                            blurType={'light'}
                            reducedTransparencyFallbackColor={EStyleSheet.value("$white")}
                        /> :
                        <View style={styles.androidView}>
                            {
                                renderBlurChilds()
                            }
                        </View>

                }

                {
                    <View style={[styles.mainContainerDropDown, {
                        marginTop: Platform.OS == "ios" ?
                            DeviceInfo.hasDynamicIsland() ? getStatusBarHeight() + moderateScale(40) + moderateScale(42) :
                                getStatusBarHeight() + moderateScale(20) + moderateScale(42) :
                            DeviceInfo.hasNotch() ?
                                getStatusBarHeight() + moderateScale(24) + moderateScale(42) :
                                getStatusBarHeight() + moderateScale(20) + moderateScale(42)
                    }]}>
                        <Animated.View style={[widthAnimatedStyle, { borderRadius: moderateScale(4, 0.3), zIndex: 999 }]}>
                            <View style={styles.dropViewOne}>
                                <View style={{ flex: 1, }}>
                                    {
                                        isExpandableViewVisible ?
                                            <View style={styles.traingleView}>
                                                <View style={styles.traingleCorner}>
                                                    <Svg
                                                        width={`${SIZE}`}
                                                        height={`${SIZE}`}
                                                        fill={EStyleSheet.value("$white")}
                                                        viewBox={`0.8 0 ${SIZE} ${SIZE}`}>
                                                        <Path
                                                            d={`M0 20L0 ${SIZE}L${SIZE} ${SIZE}Q${RADVALUE} ${SIZE - RADVALUE} 1.3 2 `} />
                                                    </Svg>
                                                </View>
                                            </View> : null
                                    }
                                </View>
                                <View style={styles.dropViewOneRight}>
                                </View>
                            </View>
                            <View style={[styles.dropViewTwo]}>
                                <View style={[styles.dropViewTwoPadding, {
                                    maxHeight: moderateScale(268),
                                }]}>
                                    <Animated.Text style={[textAnimatedStyle, CommonFontStyles.header1_bold, styles.searchEngineText]}>{translate("SEARCH_ENGINE")}</Animated.Text>
                                    <FlatList
                                        style={styles.flatListView}
                                        numColumns={width < 480 ? 2 : 3}
                                        key={width < 480 ? 2 : 3}
                                        data={searchConfigList}
                                        bounces={false}
                                        keyboardShouldPersistTaps="handled"
                                        keyExtractor={(item) => item.id}
                                        renderItem={({ item, index }) => {
                                            return (
                                                <>
                                                    {
                                                        <TouchableOpacity
                                                            onPress={async () => {
                                                                await changeSearchEngine(item);
                                                                toggleSearchEngineList()
                                                            }}
                                                            activeOpacity={0.8}
                                                            key={item.id}
                                                            style={styles.searchListItem}>
                                                            <View style={styles.searchEngineListView}>
                                                                <View activeOpacity={0.5} style={styles.changeSearchEngine}>
                                                                    <FastImage
                                                                        style={styles.searchListIcon}
                                                                        source={{ uri: item.iconURL }} />
                                                                    <Text
                                                                        style={[CommonFontStyles.caption_01, { color: item.isSelected ? EStyleSheet.value("$secondary") : EStyleSheet.value("$text5"), fontSize: moderateScale(13, .3), flex: 1 }]}
                                                                        numberOfLines={1}>{item.title}</Text>

                                                                </View>
                                                            </View>
                                                        </TouchableOpacity>
                                                    }
                                                </>
                                            );
                                        }} />
                                </View>
                            </View>
                        </Animated.View>
                    </View>}

                <Modal
                    statusBarTranslucent
                    animationIn="fadeInUp"
                    animationOut="fadeOutDown"
                    backdropOpacity={0.5}
                    deviceWidth={width}
                    deviceHeight={height}
                    useNativeDriver={true}
                    hideModalContentWhileAnimating={true}
                    supportedOrientations={['portrait', 'landscape']}
                    isVisible={voiceModalValue.recordingModal}
                    style={styles.recordingModal}
                    onBackdropPress={() => closeRecording()}>
                    <View style={styles.recordingContainer}>
                        <Text style={[CommonFontStyles.header1_bold, styles.homeSpeakTxt]}>{translate("LISTENING")}</Text>
                        <View style={styles.homeSpeakTxtHeight}>
                            <View style={styles.voiceSubView}>
                                <Pulse delay={0} />
                                <Pulse delay={500} />
                                <Pulse delay={1000} />
                                <Pulse delay={1500} />
                                <Pulse delay={2000} />
                                <Pulse delay={2500} />
                                <Animated.View style={[styles.speakNowAnimatedView]}>
                                    <TouchableOpacity activeOpacity={0.5} style={styles.startRecognizing} onPress={() => { _startRecognizing() }}>
                                        <CustomIcons name="icon-microphone-line" size={moderateScale(22)} color={EStyleSheet.value("$white")} />
                                    </TouchableOpacity>
                                </Animated.View>
                            </View>
                        </View>
                        <View>
                            <Text style={[CommonFontStyles.header3_regular, styles.speechText]}>{voiceModalValue.speechText}</Text>
                        </View>
                        <View style={styles.buttonContainer}>
                        </View>
                    </View>
                </Modal>
            </View>
        </>

    )


}
export default React.memo(HeaderComponent)

HeaderComponent.propTypes = {
    screenName: PropTypes.string,
    searchConfigList: PropTypes.array,
    changeSearchEngine: PropTypes.any,
    onPressProfileInstitute: PropTypes.func,
    onChangeText: PropTypes.func,
    onFocus: PropTypes.func,
    onblur: PropTypes.func
}