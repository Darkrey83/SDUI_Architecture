import React, { useEffect, useState } from 'react'
import { Text, View, ScrollView, TouchableOpacity, LayoutAnimation, BackHandler, Platform, StatusBar, useWindowDimensions } from 'react-native'
import FastImage from 'react-native-fast-image';
import { moderateScale } from '../utils/Scaling';
import styles from '../styles/ProfileInstitute';
import CustomIcon from '../components/CustomIcon'
import UtilButton from '../components/UtilsButton';
import AsyncStorage from '@react-native-async-storage/async-storage';
import LinearGradient from 'react-native-linear-gradient'
import DeviceInfo, { isTablet } from 'react-native-device-info';
import screenNames from '../config/screenNames';
import { CommonFontStyles } from '../fonts';
import * as varProvider from '../utils/VarProvider';
import * as analyticsProvider from '../utils/AnalyticsProvider'
import * as connection from '../utils/Connection';
import { translate } from '../locales/i18n';
import BottomSheetListModal from '../components/BottomSheetListModal';
import imageJson from '../config/imageJson';
import * as toastProvider from '../utils/ToastProvider';
import * as  notProvider from '../utils/NotProvider';
import * as setProvider from '../utils/SetProvider';
import * as insProvider from '../utils/InsProvider';
import EStyleSheet from 'react-native-extended-stylesheet';
import posthogEvents from '../config/posthogEvents';
import { Pulse } from '../components/PulseNotificationDotAnimation';
import { useFocusEffect } from '@react-navigation/native';
import Tooltip from 'react-native-walkthrough-tooltip';
import OnBoardingGuide, { mixColors } from '../components/OnBoardingGuide';
import * as onboardingprovider from '../utils/OnBoardingProvider'
import * as commonFunProvider from '../utils/CommonFunProvider'
import Orientation, { LANDSCAPE, PORTRAIT, useDeviceOrientationChange } from 'react-native-orientation-locker';
import { Fade, Placeholder, PlaceholderLine } from 'rn-placeholder';
import UsersProfessionComponent from '../components/UserProfessionComponent';
import UsersInterestComponent from '../components/UsersInterestComponent';
import AIChatBotComponent from '../components/AIChatBotComponent';
import env from 'react-native-config'
var userUniversityList, modalObserver, badgeCountObserver;
var localScreenState = "active", localScrollYaxis = 0;
var visibleGuideTimer, isGuideVisible = false, orientation = "PORTRAIT";

var pagingCount = 50;

const ProfileInstitute = ({ navigation, route }) => {
    const { width, height } = useWindowDimensions();
    const [isConnected, setisConnected] = useState(true)
    const [isVisible, setisVisible] = useState(false)
    const [isHelp, setIsHelp] = useState(true)
    const [isUniversityLoaded, setisUniversityLoaded] = useState(false)
    const [isFollowUs, setIsFollowUs] = useState(true)
    const [isSettingGuideVisible, setSettingGuideVisible] = useState(false)
    const [isNotifiGuideVisible, setNotifiGuideVisible] = useState(false)
    const [isServiceRequestGuideVisible, setServiceRequestGuideVisible] = useState(false)
    const [isHelpSupportFeedbackGuideVisible, setHelpSupportFeedbackGuideVisible] = useState(false)
    const [badgeCount, setBadgeCount] = useState()
    const [coverImage, setCoverImage] = useState(varProvider.overrideCoverUrl ? varProvider.overrideCoverUrl : varProvider.coverUrl)
    const [logoImage, setLogoImage] = useState(varProvider.overrideLogoUrl ? varProvider.overrideLogoUrl : varProvider.logoUrl)
    const [userProfession, setUserProfession] = useState("")
    const [userInterest, setUserInterest] = useState("")
    const [showProfiler, setShowProfiler] = useState(false)
    const [forProfession, setforProfession] = useState(false)
    const [userDetails, setUserDetails] = useState(
        {
            firstName: "",
            lastName: "",
            email: "",
            userStatus: "",
            instituteId: "",
            instituteName: "",
            initials: ""
        }
    )
    const [isVisibleGuides, setIsVisibleGuides] = useState([])
    const [isProfessionLoading, setProfessionLoading] = useState(true)
    const [isPreferenceLoading, setPreferenceLoading] = useState(true)
    const settingViewRef = React.useRef();
    const serviceReqViewRef = React.useRef();
    const helpFeedbackViewRef = React.useRef();
    const [scrollYaxis, setScrollYaxis] = useState(0)
    const isTabletDevice = isTablet();
    const year = new Date().getFullYear();
    const version = DeviceInfo.getVersion();
    const showSetting = (val) => {
        if (val) {
            setSettingGuideVisible(true)
        } else {
            setSettingGuideVisible(false)
        }
    }
    const notification = (val) => {
        if (val) {
            setNotifiGuideVisible(true)
        } else {
            setNotifiGuideVisible(false)
        }
    }

    const showHelpAndFeedback = (val) => {
        if (val) {
            setHelpSupportFeedbackGuideVisible(true)
        } else {
            setHelpSupportFeedbackGuideVisible(false)
        }
    }
    const showServiceRequest = (val) => {
        if (val) {
            setServiceRequestGuideVisible(true)
        } else {
            setServiceRequestGuideVisible(false)
        }
    }
    const modalMappingProfile = {
        "showSetting": showSetting,
        "showProfileNotification": notification,
        "showServiceRequest": showServiceRequest,
        "showHelpAndFeedback": showHelpAndFeedback
    }

    const isFocused = () => {
        varProvider.currentScreen = screenNames.ProfileInstitute;
        if (varProvider.isSettingsTabChanged) {
            varProvider.isSettingsTabChanged = false
            logScreenViewEvent(false)
        }
        setCoverImage(varProvider.overrideCoverUrl ? varProvider.overrideCoverUrl : varProvider.coverUrl)
        setLogoImage(varProvider.overrideLogoUrl ? varProvider.overrideLogoUrl : varProvider.logoUrl)
        localScreenState = "active"
        varProvider.activeScreen = screenNames.ProfileInstitute;
        if (isTabletDevice) {
            Orientation.getOrientation((orientationState) => {
                orientation = orientationState;
            });
            if (localScrollYaxis == 0) {
                isGuideVisible = true;
                onboardingprovider.modifiedGuideState({ isShown: true, screenName: screenNames.ProfileInstitute })
            } else {
                checkTabletGuide();
            }
        } else {
            onboardingprovider.modifiedGuideState({ isShown: true, screenName: screenNames.ProfileInstitute })
        }
        if ((!varProvider.isSubFieldSelectedProfi || !varProvider.isProfessionSelectedProfi)) {
            if (!varProvider.isProfessionSelectedProfi) {
                getUserPreference()
            }
            if (!varProvider.isSubFieldSelectedProfi) {
                getUserInterest()
            }
        }
    }

    useDeviceOrientationChange((orientationState) => {
        orientation = orientationState;
        if (isTabletDevice) {
            forceGuideState(true) //to prevent guide hide and stuck when tablet orientation changes
        }
    })

    useFocusEffect(
        React.useCallback(() => {
            isFocused();
            getNotificationBadge();
            return () => {
                // Do something when the screen is unfocused
            };
        }, [])
    );

    const logScreenViewEvent = () => {
        let screenViewJson = {
            "name": screenNames.ProfileInstitute,
            "previous": varProvider.lastTabName
        };
        analyticsProvider.logAnalyticsJson("ScreenView", screenViewJson);
        varProvider.lastTabName = screenNames.ProfileInstitute;
    }

    useEffect(() => {
        BackHandler.addEventListener('hardwareBackPress', handleBackPress);
        return () => {
            BackHandler.removeEventListener('hardwareBackPress', handleBackPress);
        };
    }, [isVisible])

    useEffect(() => {
        setisConnected(connection.isConnectedFun() ? true : false);
        varProvider.connectionObserver.subscribe(() => {
            setisConnected(connection.isConnectedFun() ? true : false);
        });
        connection.orientationLockForMobile();
        getUserProfile();
        if (connection.isConnectedFun()) {
            getUserPreference()
            getUserInterest()
        }
        varProvider.currentScreen = screenNames.ProfileInstitute;
        modalObserver = varProvider.modalClosedObserver.subscribe((data) => {
            if (varProvider.currentScreen === screenNames.ProfileInstitute && data.other) {
                if (varProvider.modalClosedObserver) {
                    let resJson = {
                        "home": true,
                        "other": false,
                        "screen": screenNames.ProfileInstitute,
                    }
                    varProvider.modalClosedObserver.next(resJson);
                }
            }
        })
        badgeCountObserver = varProvider.badgeCountObserver.subscribe(() => {
            getNotificationBadge();
        })
        const checkArrayForModal = varProvider.checkArrayForModal?.subscribe((data) => {
            if (data.isBackground) {
                forceGuideState(true)
            } else if (data.hideGuide) {
                if (data.fromScreen == screenNames.ProfileInstitute) {
                    // do nothing
                }
                else {
                    forceGuideState(false)
                    localScreenState = "background"
                }
            } else {
                for (let i = 0; i < varProvider.onBoardingHomeGuideVar.length; i++) {
                    const guide = varProvider.onBoardingHomeGuideVar[i];
                    if (guide.screenName === screenNames.ProfileInstitute) {
                        setTimeout(() => {
                            if (typeof modalMappingProfile[varProvider.onBoardingHomeGuideVar[i].id] !== "undefined") {
                                if (varProvider.activeScreen == screenNames.ProfileInstitute &&
                                    (
                                        isTabletDevice ?
                                            (((guide.id === 'showProfileNotification') ||
                                                (guide.id === 'showSetting' && isGuideVisible) ||
                                                (varProvider.allowFormSubmission && guide.id === 'showServiceRequest' && isGuideVisible && orientation.includes(PORTRAIT)) ||
                                                (guide.id === 'showHelpAndFeedback' && isGuideVisible && orientation.includes(PORTRAIT))) ||
                                                (varProvider.allowFormSubmission && guide.id === 'showServiceRequest' && isGuideVisible && localScrollYaxis != 0 && (orientation.includes(LANDSCAPE) || orientation.includes("LANDSCAPE-LEFT") || orientation.includes("LANDSCAPE-RIGHT"))) ||
                                                (guide.id === 'showHelpAndFeedback' && isGuideVisible && localScrollYaxis != 0 && (orientation.includes(LANDSCAPE) || orientation.includes("LANDSCAPE-LEFT") || orientation.includes("LANDSCAPE-RIGHT")))) :
                                            (((guide.id === 'showProfileNotification') ||
                                                (guide.id === 'showSetting') ||
                                                (varProvider.allowFormSubmission && guide.id === 'showServiceRequest' && (height < 700 ? isGuideVisible : true)) ||
                                                (guide.id === 'showHelpAndFeedback' && (height < 700 ? isGuideVisible : true))))
                                    )
                                ) {
                                    modalMappingProfile[guide.id](true)
                                    varProvider.currentGuideActiveId = guide;
                                }
                            }
                        }, guide.delayTimer)


                        break;
                    }
                }
            }
        })

        return (() => {
            checkArrayForModal?.unsubscribe();
            badgeCountObserver?.unsubscribe();
            modalObserver?.unsubscribe();
        })
    }, [])

    useEffect(() => {

        checkTabletGuide();

    }, [scrollYaxis])
    const forceGuideState = (shouldShowAgain) => {
        if (varProvider.currentGuideActiveId?.id === "showSetting") {
            setSettingGuideVisible(false)
            setTimeout(() => {
                if (shouldShowAgain) {
                    setSettingGuideVisible(true);
                } else {
                    if (varProvider.currentGuideActiveId?.screenName == screenNames.ProfileInstitute)
                        varProvider.currentGuideActiveId = ""
                }

            }, 0);
        } else if (varProvider.currentGuideActiveId?.id === "showProfileNotification") {
            setNotifiGuideVisible(false)
            setTimeout(() => {
                if (shouldShowAgain) {
                    setNotifiGuideVisible(true);
                } else {
                    if (varProvider.currentGuideActiveId?.screenName == screenNames.ProfileInstitute)
                        varProvider.currentGuideActiveId = ""
                }
            }, 0);
        } else if (varProvider.currentGuideActiveId?.id === "showServiceRequest") {
            setServiceRequestGuideVisible(false)
            setTimeout(() => {
                if (shouldShowAgain) {
                    setServiceRequestGuideVisible(true);
                } else {
                    if (varProvider.currentGuideActiveId?.screenName == screenNames.ProfileInstitute)
                        varProvider.currentGuideActiveId = ""
                }
            }, 0);
        } else if (varProvider.currentGuideActiveId?.id === "showHelpAndFeedback") {
            setHelpSupportFeedbackGuideVisible(false)
            setTimeout(() => {
                if (shouldShowAgain) {
                    setHelpSupportFeedbackGuideVisible(true);
                } else {
                    if (varProvider.currentGuideActiveId?.screenName == screenNames.ProfileInstitute)
                        varProvider.currentGuideActiveId = ""
                }
            }, 0);
        }
    }

    const handleBackPress = () => {
        if (isVisible) {
            setisVisible(false)
            setIsHelp(false)
            setIsFollowUs(false)
            return true
        } else {
            return false;
        }
    }

    const getLocalUserProfile = async () => {
        await AsyncStorage.multiGet(["firstName", "lastName", "email", "userStatus", "instituteId", "instituteName", "allowedSwitch", "expiry"]).then((data) => {
            var firstName = data[0][1] ? data[0][1] : "";
            var lastName = data[1][1] ? data[1][1] : "";
            var initials = firstName.charAt(0).toUpperCase() + lastName.charAt(0).toUpperCase();
            var instituteId = data[4][1];
            var instituteName = data[5][1];
            var emailId = data[2][1] ? data[2][1] : "";
            var expiry = data[7][1] ? data[7][1] : "";
            setUserDetails({
                firstName: firstName,
                lastName: lastName,
                email: emailId,
                userStatus: data[3][1],
                instituteId: instituteId,
                instituteName: instituteName,
                initials: initials,
                expiry: expiry
            });
        });
    }

    const getUserPreference = () => {
        insProvider.getUserProfessions().then((data) => {
            if (data) {
                if (data.selectedProfession != null) {
                    setUserProfession(data.selectedProfession)
                    setPreferenceLoading(false)
                    varProvider.isProfessionSelectedProfi = true;
                } else {
                    setUserProfession(translate("SELECT_PROFESSION_MESSAGE"))
                    setPreferenceLoading(false)
                    varProvider.isProfessionSelectedProfi = false;
                }
            } else {
                setUserProfession(translate("SELECT_PROFESSION_MESSAGE"))
                setPreferenceLoading(false)
                varProvider.isProfessionSelectedProfi = false;
            }
        }).catch(() => {
            // console.log("error====>2",error)
            setUserProfession(translate("SELECT_PROFESSION_MESSAGE"))
            setPreferenceLoading(false)
            varProvider.isProfessionSelectedProfi = false;
        })
    }
    const getUserInterest = () => {
        var tempJson = {
            "skip": 0,
            "take": pagingCount,
            "title_contains": ""
        }
        fetchGetSubFieldsForUser(tempJson);
    }

    const getUserProfile = () => {
        getLocalUserProfile();

        //get user's university list from sqlite
        setProvider.getUserUniversitySql().then((data) => {
            processUserUniversityList(data);
        });

        //graphql query to get user profile and update the data
        insProvider.getUserProfile().then((resData) => {
            getLocalUserProfile();
            if (resData) {
                userUniversityListProcess(resData);
            }
            LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
            setisUniversityLoaded(true)
        }).catch(() => {
            LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
            setisUniversityLoaded(true)
        });
    }

    const fetchGetSubFieldsForUser = (props) => {
        insProvider.getSubFieldsForUser(props).then((data) => {
            if (data) {
                if (data?.data?.selectedSubFields.length > 0) {
                    const titles = data.data.selectedSubFields.map(item => item.title);
                    const titlesString = titles.join(", ");
                    setUserInterest(titlesString);
                    setProfessionLoading(false)
                    varProvider.isSubFieldSelectedProfi = true;
                } else {
                    setUserInterest(translate("SELECT_INTEREST_MESSAGE"))
                    setProfessionLoading(false)
                    varProvider.isSubFieldSelectedProfi = false;
                }

            } else {
                setUserInterest(translate("SELECT_INTEREST_MESSAGE"))
                setProfessionLoading(false)
                varProvider.isSubFieldSelectedProfi = false;
            }
        }).catch((error) => {
            // console.log("error====>2",error)
            setUserInterest(translate("SELECT_INTEREST_MESSAGE"))
            setProfessionLoading(false)
            varProvider.isSubFieldSelectedProfi = false;
        });
    }

    //to display fetched university list
    const processUserUniversityList = (data) => {
        userUniversityList = [];
        for (var i = 0; i < data.length; i++) {
            userUniversityList.push({
                "id": data[i].id,
                "instituteName": data[i].instituteName,
                "selected": data[i].isSelected == 1 ? true : false,
                "userStatus": data[i].userStatus,
                "email": data[i].email,
                "userId": data[i].userId
            });
        }
        userUniversityList.sort(commonFunProvider.SortByName);
        // this.setState({ refresh: !this.state.refresh });
    }

    //check if any institute has been deleted from admin or user's account from any institute has been deleted 
    //then delete that record from sqlite
    const userUniversityListProcess = (data) => {
        var newIds = [];
        for (var k = 0; k < data.length; k++) {
            if (data[k]["institute"]) {
                newIds.push(data[k]["id"]);
            }
        }

        var toDeleteId = [];
        for (var j = 0; j < userUniversityList.length; j++) {
            if (newIds.indexOf(userUniversityList[j].userId) == -1) {
                toDeleteId.push(userUniversityList[j].userId);
            }
        }
        if (toDeleteId.length != 0) {
            //delete given records from sqlite
            setProvider.deleteUserUniversityList(toDeleteId).then(() => {
                setProvider.getUserUniversitySql().then((resData) => {
                    processUserUniversityList(resData);
                });
            });
        } else {
            setProvider.getUserUniversitySql().then((resData) => {
                processUserUniversityList(resData);
            });
        }
    }



    const closeCallback = () => {
        setisVisible(!isVisible)
    }

    const openServices = () => {
        if (connection.isConnectedFun()) {
            navigation.navigate('Services', { "refScreen": screenNames.Settings });
            let dismissObj = {
                screenName: screenNames.ProfileInstitute,
                fromAutoDismiss: true,
            }
            setProvider.onBoardingGuideShown("showServiceRequest", dismissObj)
        }
        else {
            let props = {
                IsBottomOffset: true,
                type1: toastProvider.TOAST_ERROR,
                title1: translate("PLEASE_CONNECT")
            }
            toastProvider.show(props);
        }
    }

    const openUsagePolicy = () => {
        if (connection.isConnectedFun()) {
            navigation.navigate('UsagePolicy', { isModal: true, "refScreen": screenNames.Settings });
        }
        else {
            let props = {
                IsBottomOffset: true,
                type1: toastProvider.TOAST_ERROR,
                title1: translate("PLEASE_CONNECT")
            }
            toastProvider.show(props);
        }
    }

    const setImage = () => {
        if (coverImage == varProvider.overrideCoverUrl) {
            setCoverImage(varProvider.coverUrl)
        } else {
            setCoverImage(imageJson.placeholder_cover)
        }
    }

    const setLogoImg = () => {
        if (logoImage == varProvider.overrideLogoUrl) {
            setLogoImage(varProvider.logoUrl)
        } else {
            setLogoImage(null)
        }
    }

    const renderCoverView = () => (
        <>
            {typeof (coverImage) == "string" &&
                <FastImage
                    style={[styles.instituteImg]}
                    resizeMode="cover"
                    source={{ uri: coverImage }}
                    onError={() => {
                        setImage();
                    }}
                />
            }
            {(typeof (coverImage) == "number" || coverImage == null) &&
                <FastImage
                    style={[styles.instituteImg]}
                    resizeMode="cover"
                    source={imageJson.placeholder_cover}
                />
            }
        </>
    )

    // to get badge count for shared and announcement notification
    function getNotificationBadge() {
        var totalCount;
        //get the all the badgecount from local storage
        AsyncStorage.getItem("badgeCountJson").then((badgeJsonStr) => {
            var badgeCountJson = JSON.parse(badgeJsonStr);
            if (badgeCountJson && (badgeCountJson["shared"] + badgeCountJson["announcement"]) != 0) {
                varProvider.badgeCount["shared"] = badgeCountJson["shared"];
                varProvider.badgeCount["announcement"] = badgeCountJson["announcement"];
                if (varProvider.currentUserStatus == "APPROVED") {
                    totalCount = varProvider.badgeCount["shared"] + varProvider.badgeCount["announcement"];
                } else {
                    totalCount = varProvider.badgeCount["shared"];
                }
                setBadgeCount(totalCount);
            }
        });
        notProvider.getNotificationBadge().then((data) => {
            if (varProvider.currentUserStatus == "APPROVED") {
                totalCount = data["notification"] + data["announcement"];
            } else {
                totalCount = data["notification"];
            }
            setBadgeCount(totalCount);
        });
    }

    const callbackNotification = (count) => {
        var totalCount;
        if (count != false) {
            if (varProvider.currentUserStatus == "APPROVED") {
                totalCount = count.shared + count.announcement;
            } else {
                totalCount = count.shared;
            }
        }
        setBadgeCount(totalCount);
    }

    function openNotification() {
        if (connection.isConnectedFun()) {
            const { navigate } = navigation;
            let annCount = varProvider.currentUserStatus == "APPROVED" ? varProvider.badgeCount["announcement"] : 0;
            navigate('Notifications', { "refScreen": screenNames.ProfileInstitute, "sharedCount": varProvider.badgeCount["shared"], "announcementCount": annCount, "callbackNotification": callbackNotification });
            let dismissObj = {
                screenName: screenNames.ProfileInstitute,
                fromAutoDismiss: true,
            }
            setProvider.onBoardingGuideShown("showProfileNotification", dismissObj)
        }
        else {
            let props = {
                IsBottomOffset: true,
                type1: toastProvider.TOAST_ERROR,
                title1: translate("PLEASE_CONNECT")
            }
            toastProvider.show(props);
        }
    }

    function toMyInstitutes() {
        if (connection.isConnectedFun()) {
            const { navigate } = navigation;
            navigate('MyInstitutes', { "userUniversityList": userUniversityList, "callbackMyInstitute": callbackMyInstitute });
        }
        else {
            let props = {
                IsBottomOffset: true,
                type1: toastProvider.TOAST_ERROR,
                title1: translate("PLEASE_CONNECT")
            }
            toastProvider.show(props);
        }
    }

    const callbackMyInstitute = () => {
        getUserProfile();
        if (connection.isConnectedFun()) {
            getUserPreference()
            getUserInterest()
        }
        if (connection.isConnectedFun()) {
            insProvider.getUsetAccesIntData();
            insProvider.getUserDomainRuleReactions().then(async (data) => {
                let fetchReactionList = [];
                if (data?.success) {
                    if (data?.data?.length > 0) {
                        fetchReactionList = [...data.data];
                        await AsyncStorage.setItem("domainReaction", JSON.stringify(fetchReactionList))
                    } else {
                        await AsyncStorage.setItem("domainReaction", JSON.stringify(fetchReactionList))
                    }
                }
            })
        }

    }

    const callBacktoDissmiss = (props) => {
        if (varProvider.appState == "active" && localScreenState == "active") {
            varProvider.currentGuideActiveId = "";
            onboardingprovider.modifiedGuideState({ id: props, isShown: false, popModal: true, isOnBoardingGuide: true, screenName: screenNames.ProfileInstitute })
            setProvider.onBoardingGuideShown(props)
            let postHogJson = {
                "id": props,
                "isSeen": true,
                "autoDismiss": false,
                "source": screenNames.ProfileInstitute
            };
            analyticsProvider.logPosthogAnalyticsJson(posthogEvents.OnBoardingGuide, postHogJson);
        } else {
            varProvider.appState = "active"
            localScreenState = "active"
        }
    }

    function checkTabletGuide() {
        if (varProvider.onBoardingHomeGuideVar?.length > 0) {
            for (let index = 0; index < isVisibleGuides?.length; index++) {
                const element = isVisibleGuides[index];
                let existGuide = varProvider.onBoardingHomeGuideVar?.find(obj => obj.id === element.guideId)
                if (existGuide) {
                    checkViewPortShowGuide(element)
                }
            }
        }

    }
    function checkViewPortShowGuide(existGuide) {
        const additionalVisibleArea = height - moderateScale(160);
        var currentVisibleArea = scrollYaxis + additionalVisibleArea;
        var scrollY = existGuide.axis;
        if (scrollY < currentVisibleArea) {
            clearTimeout(visibleGuideTimer)
            if (scrollY > scrollYaxis) {
                isGuideVisible = true;
                visibleGuideTimer = setTimeout(() => {
                    onboardingprovider.modifiedGuideState({ isShown: true, screenName: screenNames.ProfileInstitute })
                }, 1000)
            } else {
                clearTimeout(visibleGuideTimer)
                isGuideVisible = false;
            }
        } else {
            clearTimeout(visibleGuideTimer)
            isGuideVisible = false;
        }
    }

    const onUCSuccess = () => {
        setShowProfiler(false)
        if (connection.isConnectedFun()) {
            if (forProfession) {
                getUserPreference()
            } else {
                getUserInterest()
            }
        }

    }
    const formatProfessions = (item) => {
        if (item) {
            let words = item.split('_'); // Split by underscore
            let formattedSentence = '';
            for (let i = 0; i < words.length; i++) {
                let word = words[i];
                formattedSentence += word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
                if (i < words.length - 1) { // Add space if it's not the last word
                    formattedSentence += ' ';
                }
            }
            return formattedSentence;
        }
        return item;
    };

    const getStatusColor = (status) => {
        switch (status) {
            case "APPROVED":
                return EStyleSheet.value('$membershipstatus1');
            case "PENDING":
                return EStyleSheet.value('$membershipstatus2');
            case "REJECTED":
                return EStyleSheet.value('$rejectdStatus');
            case "ARCHIVED":
                return EStyleSheet.value('$membershipstatus3');
            case "BLOCKED":
                return EStyleSheet.value('$text9');
            case "EXPIRED":
                return EStyleSheet.value('$membershipstatus3');
            default:
                return EStyleSheet.value('$membershipstatus1');
        }
    };


    const getStatusText = (status) => {
        switch (status) {
            case "APPROVED":
                return translate("APPROVED");
            case "PENDING":
                return translate("PENDING");
            case "REJECTED":
                return translate("REJECTED");
            case "ARCHIVED":
                return translate("ARCHIVED");
            case "BLOCKED":
                return translate("BLOCKED");
            case "EXPIRED":
                return translate("EXPIRED");
            default:
                return translate("APPROVED");
        }
    };

    return (
        <LinearGradient style={styles.mainContainer} colors={[EStyleSheet.value("$bgTop"), EStyleSheet.value("$bgBottom")]} useAngle={true} angle={169}>
            <ScrollView
                onScrollEndDrag={event => { setScrollYaxis(event?.nativeEvent?.contentOffset?.y), localScrollYaxis = event?.nativeEvent?.contentOffset?.y }}
                onMomentumScrollEnd={event => { setScrollYaxis(event?.nativeEvent?.contentOffset?.y), localScrollYaxis = event?.nativeEvent?.contentOffset?.y }}
                showsVerticalScrollIndicator={false} bounces={false} style={styles.mainContainer} >
                {renderCoverView()}
                <View style={styles.utilButtonView}
                    ref={settingViewRef}
                    onLayout={() => {
                        settingViewRef.current.measure((x, y, width, height, pageX, pageY) => {
                            let axis = { guideId: 'showSetting', axis: pageY }
                            setIsVisibleGuides(prevState => [...prevState, axis]);
                        });
                    }}>
                    <Tooltip
                        topAdjustment={Platform.OS === 'android' ? -StatusBar.currentHeight : 0}
                        isVisible={isSettingGuideVisible}
                        useReactNativeModal={true}
                        animationType
                        showChildInTooltip={false}
                        disableShadow={true}
                        backgroundColor="transparent"
                        closeOnBackgroundInteraction={false}
                        onDismiss={() => { callBacktoDissmiss("showSetting") }}
                        closeOnContentInteraction={true}
                        contentStyle={{
                            padding: 0, borderRadius: moderateScale(12),
                            width: width - 16,
                            left: -16,
                            backgroundColor: mixColors(EStyleSheet.value("$secondary"), "#00000010", 0.5),

                        }}
                        childContentSpacing={6}
                        arrowSize={styles.arrowSizeStyle}
                        tooltipStyle={styles.tooltipStyle}
                        arrowStyle={{ marginStart: -16 }}
                        content={
                            <OnBoardingGuide onClick={() => {
                                setSettingGuideVisible(false)
                            }}
                                title={translate("SETTING_TITLE_GUIDE")}
                                subtitle={translate("SETTING_DES_GUIDE")}
                                iconName={"icon-settings-line"}
                            />
                        }
                        placement="bottom"
                        onClose={() => {
                            setSettingGuideVisible(false)
                            if (Platform.OS == "android") {
                                callBacktoDissmiss("showSetting")
                            }
                        }}
                    >
                        <View>
                            <UtilButton icon={'icon-settings-line'} onPress={() => {
                                navigation.navigate('SettingNewUI', { refScreen: screenNames.Home, userInterest, callbackUpdatedInterest: onUCSuccess });
                                let dismissObj = {
                                    screenName: screenNames.ProfileInstitute,
                                    fromAutoDismiss: true,
                                }
                                setProvider.onBoardingGuideShown("showSetting", dismissObj)
                            }} />
                        </View>
                    </Tooltip>
                    <View style={styles.topTwoBtnView}>
                        <Tooltip
                            topAdjustment={Platform.OS === 'android' ? -StatusBar.currentHeight : 0}
                            isVisible={isNotifiGuideVisible}
                            useReactNativeModal={true}
                            animationType
                            showChildInTooltip={false}
                            disableShadow={true}
                            backgroundColor="transparent"
                            closeOnBackgroundInteraction={false}
                            onDismiss={() => { callBacktoDissmiss("showProfileNotification") }}
                            closeOnContentInteraction={true}
                            contentStyle={{
                                padding: 0, borderRadius: moderateScale(12),
                                width: width - 16,
                                left: -16,
                                backgroundColor: mixColors(EStyleSheet.value("$secondary"), "#00000010", 0.5),

                            }}
                            childContentSpacing={6}
                            arrowSize={styles.arrowSizeStyle}
                            tooltipStyle={styles.tooltipStyle}
                            arrowStyle={{ marginStart: 20 }}
                            content={
                                <OnBoardingGuide onClick={() => {
                                    setNotifiGuideVisible(false)
                                }}
                                    title={translate("NOTIFI_TITLE_GUIDE")}
                                    subtitle={translate("NOTIFI_DES_GUIDE")}
                                    iconName={"icon-notification-line"}
                                />
                            }
                            placement="bottom"
                            onClose={() => {
                                setNotifiGuideVisible(false)
                                if (Platform.OS == "android") {
                                    callBacktoDissmiss("showProfileNotification")
                                }
                            }}
                        >
                            <UtilButton icon={'icon-notification-line'} onPress={() => openNotification()} />
                            {badgeCount > 0 &&
                                <View style={styles.innerCircle}>
                                    <Pulse repeat={true} />
                                </View>
                            }
                        </Tooltip>
                        <View>
                        </View>
                    </View>
                </View>
                <View style={styles.margin}>
                    <View style={styles.instituteIconMainView}>
                        {
                            <View style={[styles.instituteIconView,
                            {
                                height: moderateScale(64),
                                width: varProvider.profileLogoContainerWidth ? varProvider.profileLogoContainerWidth > 290 ? moderateScale(290) : moderateScale(varProvider.profileLogoContainerWidth) : moderateScale(64),
                            }
                            ]}>
                                {typeof (logoImage) == "string" &&
                                    <FastImage
                                        style={[styles.logo, {
                                            width: varProvider.profileLogoWidth ? (varProvider.profileLogoWidth > varProvider.profileLogoContainerWidth && varProvider.profileLogoContainerWidth != undefined) ?
                                                moderateScale(varProvider.profileLogoContainerWidth) : varProvider.profileLogoContainerWidth == undefined ?
                                                    moderateScale(64) : varProvider.profileLogoWidth > 270 ?
                                                        moderateScale(270) : moderateScale(varProvider.profileLogoWidth) : "100%"
                                        }]}
                                        source={{ uri: logoImage }}
                                        resizeMode='cover'
                                        onError={() => {
                                            setLogoImg();
                                        }}
                                    />
                                }
                                {
                                    (logoImage == null || typeof (logoImage) == "number") &&
                                    <CustomIcon style={styles.logoIcon} name="icon-institute-line" size={moderateScale(20)} color={EStyleSheet.value("$iconOther")} />
                                }

                            </View>

                        }
                    </View>
                    <Text style={[styles.articleTitle, CommonFontStyles.header1_bold]}>{userDetails.instituteName}</Text>
                    <View style={styles.statusTxtMainView}>
                        <View style={styles.statusTxtSubView}>
                            {userDetails?.expiry ?
                                <Text style={[CommonFontStyles.Overline, styles.statusTxtView]}>
                                    {translate("MEMBERSHIP_STATUS")}<Text
                                        style={[CommonFontStyles.Overline, styles.statusTxtInsideView, {
                                            color: getStatusColor(userDetails?.userStatus)
                                        }]}> {getStatusText(userDetails?.userStatus)}</Text> <Text style={{ color: EStyleSheet.value('$stroke2') }}>{'\u25CF'}</Text> {varProvider.currentUserStatus === "EXPIRED" ? translate("EXPIRES") : translate("MEMBERSHIP_UNTIL")} {commonFunProvider.readableDateFormat(userDetails.expiry)}</Text>
                                :
                                <Text style={[CommonFontStyles.Overline, styles.statusTxtView]}>
                                    {translate("MEMBERSHIP_STATUS")}<Text
                                        style={[CommonFontStyles.Overline, styles.statusTxtInsideView,
                                        {
                                            color: getStatusColor(userDetails?.userStatus)
                                        }]}> {getStatusText(userDetails?.userStatus)}</Text></Text>
                            }
                        </View>
                    </View>
                    {isUniversityLoaded && env.APP == "MyLOFT" &&
                        <View>
                            <TouchableOpacity style={styles.viewAllView} onPress={() => toMyInstitutes()}>
                                <Text style={[CommonFontStyles.subTitle1_bold, styles.viewAllTitle]}>{translate("VIEW_ALL")}</Text>
                                <CustomIcon style={styles.icon} name="icon-right-line" />
                            </TouchableOpacity>
                        </View>
                    }
                    <View style={styles.userProfileView}>
                        <View style={styles.userProfileInnerView}>
                            <View style={styles.userProfilePic}>
                                <Text style={styles.profileAvatarText}>{userDetails.initials}</Text>
                            </View>
                            <View style={{ justifyContent: 'center', flex: 1, marginEnd: moderateScale(16) }}>
                                <Text style={[styles.userProfileTitle, CommonFontStyles.header1_bold]}>{userDetails.firstName}</Text>
                                <Text style={[styles.userProfileLightTitle, CommonFontStyles.subTitle2_medium, { marginTop: moderateScale(4), }]}>{userDetails.email}</Text>
                                {
                                    (isProfessionLoading ?
                                        <View style={[styles.placeholderStyle, { marginTop: moderateScale(4) }]}>
                                            <Placeholder Animation={Fade}>
                                                <PlaceholderLine
                                                    height={20} />
                                            </Placeholder>
                                        </View> :
                                        <TouchableOpacity onPress={() => {
                                            setShowProfiler(true)
                                            setforProfession(true)
                                        }} activeOpacity={0.8} style={[styles.flexRow, { marginTop: moderateScale(4) }]}>
                                            <Text numberOfLines={1} ellipsizeMode='tail' style={[CommonFontStyles.subTitle1_bold, styles.professionText]}>{formatProfessions(userProfession)}</Text>
                                            <CustomIcon name='icon-edit-line' size={moderateScale(14)} color={EStyleSheet.value("$iconOther")} />
                                        </TouchableOpacity>)
                                }
                                <View style={styles.marginTop}>
                                    <Text style={[CommonFontStyles.header1_bold, styles.subjectText]}>{translate("SUBJECT_INTEREST") + ":"}</Text>
                                    {
                                        isPreferenceLoading ?
                                            <View style={[styles.placeholderStyle, { marginTop: moderateScale(4) }]}>
                                                <Placeholder Animation={Fade}>
                                                    <PlaceholderLine
                                                        height={20} />
                                                </Placeholder>
                                            </View> :
                                            <TouchableOpacity onPress={() => {
                                                setShowProfiler(true)
                                                setforProfession(false)
                                            }} activeOpacity={0.8} style={[styles.flexRow]}>
                                                <Text numberOfLines={1} ellipsizeMode='tail' style={[CommonFontStyles.header3_regular, styles.professionText]}>{userInterest}</Text>
                                                <CustomIcon name='icon-edit-line' size={moderateScale(14)} color={EStyleSheet.value("$iconOther")} />
                                            </TouchableOpacity>
                                    }
                                </View>
                            </View>
                        </View>
                    </View>
                    <View style={{ flex: 1, justifyContent: 'space-between' }}
                        ref={serviceReqViewRef}
                        onLayout={() => {
                            serviceReqViewRef.current.measure((x, y, width, height, pageX, pageY) => {
                                let axis = { guideId: 'showServiceRequest', axis: pageY }
                                setIsVisibleGuides(prevState => [...prevState, axis]);
                            });
                        }}
                    >
                        <View style={{ marginTop: moderateScale(12), justifyContent: 'flex-start' }}>
                            {
                                varProvider.allowFormSubmission &&
                                <><Tooltip
                                    topAdjustment={Platform.OS === 'android' ? -StatusBar.currentHeight : 0}
                                    isVisible={isServiceRequestGuideVisible}
                                    useReactNativeModal={true}
                                    animationType
                                    showChildInTooltip={false}
                                    disableShadow={true}
                                    backgroundColor="transparent"
                                    closeOnBackgroundInteraction={false}
                                    onDismiss={() => callBacktoDissmiss("showServiceRequest")}
                                    closeOnContentInteraction={true}
                                    contentStyle={{
                                        padding: 0, borderRadius: moderateScale(12),
                                        width: width - 16,
                                        left: -16,
                                        backgroundColor: mixColors(EStyleSheet.value("$secondary"), "#00000010", 0.5),
                                    }}
                                    childContentSpacing={6}
                                    arrowSize={styles.arrowSizeStyle}
                                    tooltipStyle={styles.tooltipStyle}
                                    arrowStyle={{ marginStart: -moderateScale(130) }}
                                    content={<OnBoardingGuide onClick={() => setServiceRequestGuideVisible(false)}
                                        title={translate("PROFILE_GT_02_TITLE")}
                                        subtitle={translate("PROFILE_GT_02_DESC")}
                                        iconName={"icon-service"} />}
                                    placement="bottom"
                                    onClose={() => {
                                        setServiceRequestGuideVisible(false);
                                        if (Platform.OS == "android") {
                                            callBacktoDissmiss("showServiceRequest");
                                        }
                                    }}
                                >
                                    <TouchableOpacity style={styles.flexRow}
                                        hitSlop={styles.hitSlop}
                                        onPress={() => openServices()}>
                                        <CustomIcon size={moderateScale(16)} name="icon-service" color={EStyleSheet.value('$iconOther')} />
                                        <Text style={[CommonFontStyles.subTitle2_medium, styles.commonTitle,]}>{translate("SERVICE_REQUESTS")}</Text>
                                    </TouchableOpacity>
                                </Tooltip><View style={styles.usagePolicyBottom} /></>
                            }
                            <TouchableOpacity style={[styles.flexRow, styles.usagePolicyBottom]}
                                hitSlop={styles.hitSlop}
                                onPress={() => openUsagePolicy()}>
                                <CustomIcon size={moderateScale(16)} name="icon-calendar-line" color={EStyleSheet.value('$iconOther')} />
                                <Text Text style={[CommonFontStyles.subTitle2_medium, styles.commonTitle]} >{translate("USAGE_POLICY")}</Text>
                            </TouchableOpacity>
                        </View>
                        <View style={styles.border} />
                        <View style={styles.afterBorderFeedbackView}
                            ref={helpFeedbackViewRef}
                            onLayout={() => {
                                helpFeedbackViewRef.current.measure((x, y, width, height, pageX, pageY) => {
                                    let axis = { guideId: 'showHelpAndFeedback', axis: pageY }
                                    setIsVisibleGuides(prevState => [...prevState, axis]);
                                });
                            }}>
                            <TouchableOpacity style={styles.flexRowTop}
                                hitSlop={styles.hitSlop}
                                onPress={() => {
                                    setIsHelp(true)
                                    setIsFollowUs(false)
                                    setisVisible(!isVisible)
                                }}>
                                <CustomIcon size={moderateScale(16)} name="icon-help-line" color={EStyleSheet.value('$iconOther')} />
                                <Text Text style={[CommonFontStyles.subTitle2_medium, styles.commonTitle,]} > {translate("HELP")}</Text>
                            </TouchableOpacity>
                            <TouchableOpacity style={styles.flexRowTop}
                                hitSlop={styles.hitSlop}
                                onPress={() => {
                                    setIsFollowUs(true)
                                    setIsHelp(false)
                                    setisVisible(!isVisible)
                                }}>
                                <CustomIcon size={moderateScale(16)} name="icon-thumb-up" color={EStyleSheet.value('$iconOther')} />
                                <Text Text style={[CommonFontStyles.subTitle2_medium, styles.commonTitle,]} > {translate("FOLLOW_US")}</Text>
                            </TouchableOpacity >
                        </View >
                    </View >
                </View >
                <View style={styles.bottomView}>
                    <View style={styles.bottomIntroView}>
                        <Text style={[styles.followTitle, CommonFontStyles.subTitle2_medium]}>{env.APP == "MyLOFT" ? "MyLOFT" : "Powered by MyLOFT"} © {year}.</Text>
                        <Text style={[styles.followTitle, CommonFontStyles.subTitle2_medium]}>{" " + translate("VERSION_UPDATED") + version}</Text>
                    </View>
                </View>
                {
                    isVisible &&
                    <BottomSheetListModal
                        closeCallback={closeCallback}
                        navigation={navigation}
                        isConnected={isConnected}
                        isHelp={isHelp}
                        isFollowUs={isFollowUs}
                        fromLogin={false}
                    />
                }
                {(showProfiler && forProfession) &&
                    <UsersProfessionComponent
                        onUCSuccess={onUCSuccess}
                        skip={false}
                        showModal={true}
                    />
                }
                {(showProfiler && !forProfession) &&
                    <UsersInterestComponent
                        onUCSuccess={onUCSuccess}
                        onUCCancel={onUCSuccess}
                        skip={false}
                        showModal={true}
                    />
                }
            </ScrollView>
            {varProvider.isAiChatbotEnabled && <AIChatBotComponent />}
        </LinearGradient>
    )
}
export default ProfileInstitute

