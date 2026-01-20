import { View, Text, TouchableOpacity, Platform, FlatList, useWindowDimensions, Pressable, AppState, StatusBar, Keyboard } from 'react-native'
import React, { useEffect, useState, useCallback, useRef } from 'react'
import { moderateScale } from '../utils/Scaling'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import LinearGradient from 'react-native-linear-gradient'
import * as colorUtils from '../utils/colorUtils'
import CustomIcon from '../components/CustomIcon'
import { CommonFontStyles } from '../fonts'
import { translate } from '../locales/i18n'
import styles from '../styles/AICurate'
import * as varProvider from '../utils/VarProvider';
import * as OpenAccessUtil from '../utils/OpenAccessUtil';
import { StackActions, useNavigation, useRoute } from '@react-navigation/native'
import TextBox from '../components/TextBox'
import config from '../config/config'
import * as apiProvider from '../utils/ApiProvider'
import * as setProvider from '../utils/SetProvider'
import * as storageProvider from '../utils/StorageProvider'
import LoadingView from '../utils/Loader'
import EmptyScreen from '../components/EmptyScreen'
import * as connection from '../utils/Connection'
import imageJson from '../config/imageJson'
import FastImage from 'react-native-fast-image'
import staticConfig from '../config/staticConfig'
import moment from 'moment'
import debounce from 'lodash/debounce';
import OpenAccessDetail from '../components/OpenAccessDetail'
import * as homeProvider from "../utils/HomeProvider";
import screenNames from '../config/screenNames'
import * as analyticsProvider from '../utils/AnalyticsProvider';
import * as toastProvider from '../utils/ToastProvider';
import Orientation from 'react-native-orientation-locker'
import AsyncStorage from '@react-native-async-storage/async-storage'
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated'
import Tooltip from 'react-native-walkthrough-tooltip'
import OnBoardingGuide, { mixColors } from '../components/OnBoardingGuide'
import EStyleSheet from 'react-native-extended-stylesheet'
import GradientText from '../utils/GradientText'
import { isTablet } from 'react-native-device-info'
import HTMLView from 'react-native-htmlview';
import * as RefinerProvider from '../utils/RefinerProvider';
import SuggestRecentSearchComponent from '../components/SuggestRecentSearchComponent'
import { decode } from 'html-entities'
import * as suggestRecentSearchProvider from '../utils/SuggestRecentSearchProvider';
import UsersInterestComponent from '../components/UsersInterestComponent'
import AIChatBotComponent from '../components/AIChatBotComponent'
import { messageService } from '../utils/MsgService'
import EResourceFilters from '../components/EResourceFilters'
import * as conProvider from '../utils/ConProvider';

let isOAStatusGuideClicked = false, clickTime, paginationFlagForSearchEvent = true, filterChipList = [], _selectedTypes = [], _selectedOADate = [], _selectedYearText = "", isFromUniversalSearch = false, universalTabObserverEvent = null, sendOpenAccessList = false;
var searchResultJson = {
    "text": "",
    "isResult": false
};
const AICurate = () => {
    const navigation = useNavigation();
    const params = useRoute().params;
    const refScreen = params.refScreen;
    const [clickedIndex, setClickedIndex] = useState(0);
    const [showLikeView, setShowLikeView] = useState(false);
    const [isopenDetail, setIsOpenDetail] = useState(false);
    const [openAccessList, setOpenAccessList] = useState([])
    const insets = useSafeAreaInsets();
    const [isLoading, setLoading] = useState(true)
    const [searchText, setSearchText] = useState("");
    const [isFocused, setIsFocused] = useState(false);
    const [footerLoading, setFooterLoading] = useState(false);
    const [noMoreData, setNoMoreData] = useState(false);
    const pagingCount = config.articleNotifierPagingCount;
    const maxContentCount = 100;
    const paddingBottom = Platform.OS == 'ios' ? insets.bottom : moderateScale(20);
    const [orientation, setOrientation] = useState();
    const [collectionText, setCollectionText] = useState();
    const [errorModal, setErrorModal] = useState(false);
    const [isOAStatusGuide, setIsOAStatusGuide] = useState(false);
    const [imagePath, setImagePath] = useState("");
    const [statusTitle, setStatusTitle] = useState("");
    const [showProfiler, setShowProfiler] = useState(false)
    const [msg, setMsg] = useState("");
    const [isFilterModalHidden, setisFilterModalHidden] = useState(false)
    const [sendSelectedYearText, setSendSelectedYearText] = useState("")
    const textBoxRef = useRef(null);
    const { width } = useWindowDimensions();
    //animation of institute recommended view-------------------------------
    const [isExpanded, setIsExpanded] = useState(false);
    const Instwidth = useSharedValue(moderateScale(22));
    const opacity = useSharedValue(0);
    const currentYear = new Date().getFullYear();
    const OATypeList = [
        {
            title: "article",
            displayTitle: translate("ARTICLE"),
        },
        {
            title: 'book-chapter',
            displayTitle: translate("BOOK_CHAPTER"),
        },
        {
            title: 'preprint',
            displayTitle: translate("PREPRINT"),
        },
        {
            title: 'book',
            displayTitle: translate("BOOK"),
        },
        {
            title: 'reference-entry',
            displayTitle: translate("REFERENCE_ENTRY"),
        },
        {
            title: 'report',
            displayTitle: translate("REPORT"),
        },
        {
            title: 'standard',
            displayTitle: translate("STANDARD"),
        },
    ];

    const getSelectedTitles = (selectedTypes) => {
        return OATypeList
            .filter(item => selectedTypes.includes(item.title))
            .map(item => item.displayTitle);
    };

    const toggleInstIcon = (index) => {
        if (isExpanded) {
            Instwidth.value = withTiming(moderateScale(22), { duration: 300 });
            opacity.value = withTiming(0, { duration: 300 });
        } else {
            Instwidth.value = withTiming(moderateScale(180), { duration: 300 });
            opacity.value = withTiming(1, { duration: 900 });
            setClickedIndex(index)
        }
        setIsExpanded(!isExpanded);
    };
    const animatedStyle = useAnimatedStyle(() => { return { width: Instwidth.value } });

    const textAnimatedStyle = useAnimatedStyle(() => { return { opacity: opacity.value } });

    useEffect(() => {
        if (isExpanded) {
            setTimeout(() => {
                toggleInstIcon(clickedIndex)
            }, 1500);
        }
    }, [isExpanded, clickedIndex])
    //--------------------------------------------------------------------------

    useEffect(() => {
        const appStateListener = AppState.addEventListener('change', handleChange);
        let timer = setTimeout(() => {
            if (varProvider.AICurateSearchActive) {
                focusTextBox()
                varProvider.AICurateSearchActive = false;
            }
        }, 500);
        let subscription, connectionObserver, prevUniversalTabObserver;
        if (varProvider.isUniversalSearchActive) {
            //Receiving continuous msg service 
            subscription = messageService.getMessage().subscribe((data) => {
                if (data != undefined) {
                    if (data.message && data.tab == 1) {
                        setSearchText(data.message);
                        isFromUniversalSearch = true;
                        var bodyData = {
                            limit: 20,
                            offset: 0,
                            keyword: varProvider.searchUniversalText
                        };
                        universalTabObserverEvent = { "currentUniversalTab": "OA Articles", "previousUniversalTab": "", "route": screenNames.UniversalOAArticle }
                        setLoading(true);
                        setOpenAccessList([])
                        filterChipList = [];
                        getOAAccessList(bodyData, true)
                        paginationFlagForSearchEvent = true;
                        clickTime = moment().format('hh:mm:ss a');
                    }
                } else if (varProvider.searchUniversalTab == 1) {
                    setOpenAccessList([])
                    setLoading(false);
                }
            });

            connectionObserver = varProvider.connectionObserver.subscribe(() => {
                let isConnected = connection.isConnectedFun();
                if (!isConnected) {
                    setOpenAccessList([])
                    setFooterLoading(false)
                    setLoading(false)
                    setErrorModal(false)
                }
                if (isConnected && varProvider.searchUniversalText) {
                    setOpenAccessList([])
                    setLoading(true)
                    setSearchText(varProvider.searchUniversalText);
                    let bodyData = filterData(_selectedTypes, _selectedOADate, _selectedYearText);
                    bodyData.limit = pagingCount
                    bodyData.offset = 0
                    getOAAccessList(bodyData);
                }
            });

            prevUniversalTabObserver = varProvider.prevUniversalTabObserver?.subscribe(async (pressEvent) => {
                if (pressEvent.route === screenNames.UniversalOAArticle) {
                    universalTabObserverEvent = pressEvent;
                    // console.log('Previous Tab Index universal OA Article:', pressEvent);
                }
            })

        }
        return () => {
            prevUniversalTabObserver?.remove();
            connectionObserver?.remove();
            if (timer) clearTimeout(timer)
            appStateListener?.remove();
            subscription?.remove();
            _selectedTypes = [];
            _selectedOADate = [];
            _selectedYearText = "";
            universalTabObserverEvent = null;
            sendOpenAccessList = false;
        }
    }, []);

    const handleSearchUniversalText = () => {
        varProvider.searchUniversalTab = 1;
        clickTime = "";
        Orientation.getDeviceOrientation((orientationState) => {
            setOrientation(orientationState);
        });
        logScreenViewEvent(false);
        autoDismissGuide();
        varProvider.currentScreen = screenNames.UniversalOAArticle;
        if (varProvider.searchUniversalText.length > 0) {
            if (searchResultJson["text"] == varProvider.searchUniversalText && searchResultJson["isResult"] && sendOpenAccessList) {
                //same text and result is already fetched
            } else {
                setSearchText(varProvider.searchUniversalText);
                if (filterChipList?.length === 0) {
                    var bodyData = {
                        limit: 20,
                        offset: 0,
                        keyword: varProvider.searchUniversalText
                    };
                    setLoading(true);
                    setOpenAccessList([]);
                    getOAAccessList(bodyData);
                    paginationFlagForSearchEvent = true;
                    clickTime = moment().format('hh:mm:ss a');
                }
                else {
                    getSelectedFilterItem(_selectedTypes, _selectedOADate, _selectedYearText);
                }
            }
        } else {
            searchResultJson["text"] = "";
            searchResultJson["isResult"] = false;
            varProvider.searchUniversalText = "";
            setLoading(false);
            setOpenAccessList([]);
        }
    };

    useEffect(() => {
        if (varProvider.isUniversalSearchActive) {
            const unsubscribe = navigation.addListener('focus', () => {
                checkUserStatus();
                return () => {
                    logScreenViewEvent(true);
                }
            });
            return unsubscribe;
        }
    }, [navigation]);

    useEffect(() => {
        if (navigation.isFocused() && varProvider.isFromUniversalWidget) {
            checkUserStatus();
            return () => {
                logScreenViewEvent(true);
            }
        }
    }, []);

    const handleChange = (newState) => {
        if (isOAStatusGuideClicked) {
            setIsOAStatusGuide(false)
            if (newState === "active") {
                setTimeout(() => {
                    setIsOAStatusGuide(true)
                }, 0);
            }
        }
    }
    const goBack = () => {
        if (isFocused) {
            if (searchText) {
                setSearchText("")
                focusBlur(false)
            }
            Keyboard.dismiss()
        } else {
            navigation.goBack()
        }
    }

    const initAPI = () => {
        if (!varProvider.isUniversalSearchActive) {
            var bodyData = {
                limit: 20,
                offset: 0,
            };
            setLoading(true);
            getOAAccessList(bodyData)
        }
    }

    function checkUserStatus() {
        AsyncStorage.multiGet(["userStatus", "instituteName"]).then((data) => {
            var userStatus = data[0][1];
            var instituteName = data[1][1];
            if (userStatus == "APPROVED") {
                setErrorModal(false)
                handleSearchUniversalText()
                checkOAEventCount();
            }
            else if (userStatus == "BLOCKED") {
                setMsg(translate("USER_ACCOUNT_BLOCKED_ERROR_TITLE", { instituteName: instituteName }) + " " + translate("USER_ACCOUNT_BLOCKED_E_RESOURCE_ERROR_DESCRIPTION"))
                setStatusTitle(translate("MEMBERSHIP_BLOCKED"))
                setImagePath(imageJson.mem_blocked)
                setErrorModal(true)
            }
            else if (userStatus == "ARCHIVED") {
                setMsg(translate("USER_ACCOUNT_ARCHIVED_E_RESOURCE_ERROR_DESCRIPTION"));
                setStatusTitle(translate("MEMBERSHIP_ARCHIVED"));
                setImagePath(imageJson.mem_deleted);
                setErrorModal(true)
            }
            else if (userStatus == "REJECTED") {
                setMsg(translate("USER_ACCOUNT_REJECTED_ERROR_TITLE", { instituteName: instituteName }) + " " + translate("USER_ACCOUNT_REJECTED_E_RESOURCE_ERROR_DESCRIPTION"));
                setStatusTitle(translate("MEMBERSHIP_REJECTED"));
                setImagePath(imageJson.mem_rejected);
                setErrorModal(true)
            }
            else if (userStatus == "PENDING") {
                setMsg(translate("USER_ACCOUNT_PENDING_ERROR_TITLE", { instituteName: instituteName }) + " " + translate("USER_ACCOUNT_PENDING_E_RESOURCE_ERROR_DESCRIPTION"));
                setStatusTitle(translate("MEMBERSHIP_PENDING"));
                setImagePath(imageJson.mem_pending);
                setErrorModal(true)
            }
            else if (userStatus == "EXPIRED") {
                setMsg(translate("USER_ACCOUNT_EXPIRED_ERROR_TITLE", { instituteName: instituteName }) + " " + translate("USER_ACCOUNT_EXPIRED_E_RESOURCE_ERROR_DESCRIPTION"));
                setStatusTitle(translate("MEMBERSHIP_EXPIRED"));
                setImagePath(imageJson.mem_expired);
                setErrorModal(true)
            }
            else if (userStatus == "REVOKED") {
                setMsg(translate("USER_ACCOUNT_REVOKED_ERROR_TITLE", { instituteName: instituteName }) + " " + translate("USER_ACCOUNT_REVOKED_E_RESOURCE_ERROR_DESCRIPTION"));
                setStatusTitle(translate("MEMBERSHIP_REVOKED"));
                setImagePath(imageJson.mem_rejected);
                setErrorModal(true)
            }
        });
    }

    const autoDismissGuide = () => {
        let dismissObj = {
            screenName: screenNames.UniversalOAArticle,
            fromAutoDismiss: true
        }
        setProvider.onBoardingGuideShown("showOpenAccessContent", dismissObj)
    }
    const focusTextBox = () => {
        if (isExpanded) {
            Instwidth.value = withTiming(moderateScale(22), { duration: 300 });
            opacity.value = withTiming(0, { duration: 300 });
            setIsExpanded(false);
        } else {
            textBoxRef?.current?.focus()
            analyticsProvider.openAccessActionPostHogEvent("", staticConfig.EOR)
        }
    };

    const openLink = (url) => {
        if (url == "Interests") {
            onUCOpenClose(true);
        } else {
            focusTextBox()
        }
    }

    function logScreenViewEvent(isNavigatingBack) {
        let screenViewJson = {
            "name": isNavigatingBack ? varProvider.currentScreen : screenNames.UniversalOAArticle,
            "previous": isNavigatingBack ? screenNames.UniversalOAArticle : varProvider.currentScreen
        };
        analyticsProvider.logAnalyticsJson("ScreenView", screenViewJson);
    }

    //get open access content list API
    const getOAAccessList = async (bodyData, isFromHeaderSearch) => {
        if (connection.isConnected) {
            let source = isFromUniversalSearch ? refScreen : staticConfig.Universal;
            storageProvider.getItem('token').then(async tokenValue => {
                var url;
                if (bodyData.keyword?.length > 0) {
                    url = config.oaAccessBaseUrl;
                } else {
                    url = config.oaAccessBaseUrl + config.oaAccessList;
                }
                // console.log('url:-->', url, JSON.stringify(bodyData, null, 2));
                var header = {
                    'X-Language': apiProvider.getLocales(),
                    'Content-Type': 'application/json',
                };

                if (tokenValue) {
                    header['x-authorization'] = tokenValue;
                }
                return await fetch(url, {
                    method: 'POST',
                    headers: header,
                    body: JSON.stringify(bodyData),
                })
                    .then(response => response.json())
                    .then(responseJson => {
                        if (responseJson.success == true) {
                            if (responseJson.data) {
                                if (responseJson.data?.length > 0) {
                                    const newList = responseJson?.data?.map(item => {
                                        const id = item.id;
                                        const title = item.payload?.title;
                                        const subject = item.payload?.subject;
                                        const source_title = item.payload?.source_title;
                                        const publisher = item.payload?.publisher && typeof (item.payload?.publisher) == 'string' ? item.payload?.publisher : "";
                                        const fullDocument = item.payload?.full_document;
                                        let instituteRecommended = bodyData.keyword?.length > 0 ? false : (varProvider.selectedInterestList?.includes(subject) ? false : true);
                                        let author = '', imgUrl = '', landingPageUrl = '', pdfUrl = '', DOI = '', publication_date = '';
                                        if (fullDocument) {
                                            if (JSON.parse(fullDocument)?.primary_location?.landing_page_url) {
                                                landingPageUrl = JSON.parse(fullDocument)?.primary_location?.landing_page_url;
                                            } else if (JSON.parse(fullDocument)?.primary_location?.doi) {
                                                DOI = JSON.parse(fullDocument)?.primary_location?.doi
                                                landingPageUrl = JSON.parse(fullDocument)?.primary_location?.doi
                                            }
                                            if (JSON.parse(fullDocument)?.primary_location?.pdf_url) {
                                                pdfUrl = JSON.parse(fullDocument)?.primary_location?.pdf_url
                                            }

                                            const authors = JSON.parse(fullDocument)?.authors || [];
                                            author = authors.map(a => a.displayName).join(', ');

                                            const issn = JSON.parse(fullDocument)?.locations[0]?.source?.issn_l;
                                            const updatedAt = JSON.parse(fullDocument)?.updated_date;
                                            publication_date = JSON.parse(fullDocument)?.publication_date;
                                            if (issn) {
                                                if (updatedAt) {
                                                    imgUrl = config.coverUrl + staticConfig.journal.toLowerCase() + "/" + issn + ".jpg".concat("?v=" + moment(updatedAt, "YYYY-MM-DDTHH:mm:ssZ").valueOf());
                                                } else {
                                                    imgUrl = config.coverUrl + staticConfig.journal.toLowerCase() + "/" + issn + ".jpg".concat("");
                                                }
                                            }
                                        }
                                        return {
                                            id,
                                            title,
                                            source_title,
                                            publisher,
                                            author,
                                            fullDocument,
                                            imgUrl,
                                            landingPageUrl,
                                            pdfUrl,
                                            DOI,
                                            subject,
                                            instituteRecommended,
                                            publication_date
                                        };
                                    });
                                    if (newList.length > 0) {
                                        setOpenAccessList((prevList) => {
                                            const uniqueNewList = newList.filter(newItem =>
                                                !prevList.some(prevItem => prevItem.id === newItem.id)
                                            );

                                            if (uniqueNewList.length > 0) {
                                                return [...prevList, ...uniqueNewList];
                                            }
                                            return prevList;
                                        });
                                        sendOpenAccessList = true;
                                        setNoMoreData(false);
                                    } else {
                                        setNoMoreData(true);
                                    }

                                    setLoading(false);
                                    setFooterLoading(false);

                                    if (bodyData.keyword) {
                                        searchResultJson["text"] = bodyData.keyword;
                                        searchResultJson["isResult"] = true;
                                    }
                                } else {
                                    setLoading(false);
                                    setFooterLoading(false);
                                    setNoMoreData(true);
                                }
                                let isDataFound = responseJson.data?.length > 0;
                                if (bodyData.keyword?.length > 0 && paginationFlagForSearchEvent && filterChipList?.length === 0) {
                                    analyticsProvider.logPostHogSearchEvent(bodyData.keyword, source, staticConfig.Universal, clickTime, "", isDataFound, universalTabObserverEvent);
                                }
                            } else {
                                setFooterLoading(false);
                                setNoMoreData(true);
                                setLoading(false);
                                if (bodyData.keyword?.length > 0 && paginationFlagForSearchEvent && filterChipList?.length === 0) {
                                    analyticsProvider.logPostHogSearchEvent(bodyData.keyword, source, staticConfig.Universal, clickTime, "", false, universalTabObserverEvent);
                                }
                            }
                        } else {
                            setFooterLoading(false);
                            setLoading(false);
                            setNoMoreData(true);
                            setOpenAccessList([]);
                            setErrorModal(true);
                            setImagePath(imageJson.something_wrong_here);
                            setMsg(translate("TECHNICAL_EMPTY_DATA1"));
                            setStatusTitle(translate("TECHNICAL_EMPTY"));
                        }
                    })
                    .catch(error => {
                        setFooterLoading(false)
                        setLoading(false)
                        setOpenAccessList([]);
                        setErrorModal(true);
                        setImagePath(imageJson.something_wrong_here);
                        setMsg(translate("TECHNICAL_EMPTY_DATA1"));
                        setStatusTitle(translate("TECHNICAL_EMPTY"));
                    })
            })
        } else {
            setFooterLoading(false)
            setLoading(false)
            setErrorModal(false)
        }
    }
    const renderFooter = () => {
        if (!footerLoading) return null;
        return (
            <View style={styles.loaderIndicator}>
                <LoadingView />
            </View>
        );

    };

    const renderFooterImg = () => {
        return (
            <View style={styles.mainCardFooterContainer}>
                <LinearGradient
                    start={{ x: 0.9, y: 0 }}
                    colors={[EStyleSheet.value("$openAccessGradient22"), EStyleSheet.value("$openAccessGradient11")]}
                    style={[styles.mainCardFooterSubContainer]}>
                    <TouchableOpacity
                        activeOpacity={1}
                        style={styles.footerInstituteMainIconView}>
                        <View style={styles.footerInstituteIconView}>
                            <CustomIcon style={styles.footerInstituteIcon} name={"icon-search-ai"} />
                        </View>
                        <Text style={[CommonFontStyles.header1_bold, styles.foolterTitle]}>
                            {translate("OPEN_ACCESS_FOOTER_TITLE")}
                        </Text>
                        <HTMLView
                            value={varProvider.selectedInterestList?.length === 0 ? translate("OPEN_ACCESS_FOOTER_SUBTITLE") : translate("OPEN_ACCESS_FOOTER_SUBTITLE2")}
                            stylesheet={styles}
                            onLinkPress={(url) => { openLink(url) }}
                        />
                    </TouchableOpacity>
                </LinearGradient>
            </View>
        );
    };


    const buttonCallback = () => {
        if (connection.isConnectedFun()) {
            setOpenAccessList([])
            setLoading(true)
            setErrorModal(false);
            setImagePath('');
            setMsg('');
            setStatusTitle('');
            setSearchText(varProvider.searchUniversalText);
            let bodyData = filterData(_selectedTypes, _selectedOADate, _selectedYearText);
            bodyData.limit = pagingCount
            bodyData.offset = 0
            getOAAccessList(bodyData);
        }
    };

    const renderEmpty = () => {
        return (
            <View style={[styles.flex, { marginBottom: paddingBottom }]}>
                {openAccessList?.length == 0 && searchText?.length > 0 &&
                    connection.isConnectedFun() && (
                        <EmptyScreen
                            imagePath={imageJson.no_search_result}
                            Title={varProvider.isUniversalSearchActive ? translate("OA_SEARCH_EMPTY") : translate("SEARCH_EMPTY")}
                            Text={varProvider.isUniversalSearchActive ? translate("OA_SEARCH_EMPTY_DATA1") : translate("SEARCH_EMPTY_DATA1")}
                            shouldCenter={true}
                        />
                    )}
                {openAccessList?.length == 0 && searchText?.length == 0 &&
                    connection.isConnectedFun() && (
                        <EmptyScreen
                            imagePath={imageJson.fav_article_empty}
                            Title={translate("OPEN_ACCESS_EMPTY_DATA_TITLE")}
                            shouldCenter={true}
                            htmlText={translate("OPEN_ACCESS_FOOTER_SUBTITLE")}
                            isFromOpenAccess={true}
                            openLink={openLink}
                        />
                    )}
                {!connection.isConnectedFun() && (
                    <EmptyScreen
                        imagePath={imageJson.no_internet}
                        Title={translate('INTERNET_EMPTY')}
                        Text={translate("INTERNET_EMPTY_DATA1")}
                        shouldCenter={true}
                        buttonText={translate('SU_EMPTY')}
                        buttonCallback={buttonCallback}
                    />
                )}
            </View>
        );
    };

    const handleLoadMore = () => {
        let searchTextCount = searchText?.length > 0 ? 1000 : maxContentCount;
        if (!footerLoading && openAccessList?.length < searchTextCount) {
            if (!noMoreData) {
                paginationFlagForSearchEvent = false;
                setFooterLoading(true);
                var skipCount = openAccessList?.length;
                let bodyData = filterData(_selectedTypes, _selectedOADate, _selectedYearText);
                bodyData.limit = pagingCount
                bodyData.offset = skipCount
                getOAAccessList(bodyData);
            }
        } else {
            setNoMoreData(true)
        }

    }
    const keyExtractor = (item, index) => `${item.id}_${index}`;

    const callbackAddLink = (tempList) => {
        homeProvider.insertBookmarkLink(tempList, 0).then(() => { });
    }

    const callbackOpenDetail = () => {
        setIsOpenDetail(true);
    }

    const showGuide = useCallback((value) => {
        isOAStatusGuideClicked = value;
        setIsOAStatusGuide(value)
    }, [])

    const onUCSuccess = (isOpened) => {
        onUCOpenClose(isOpened)
        setSearchText("")
        setLoading(true);
        setOpenAccessList([])
        initAPI();
        if (params.callbackDataUpdate) params.callbackDataUpdate()
    }

    const onUCCancel = () => { setShowProfiler(false) }

    const onUCOpenClose = (isOpened) => { setShowProfiler(isOpened) }

    const hideDetail = (isFromOpenBrowser, isFromOpenOAURLBrowser, detailItem, index) => {
        setIsOpenDetail(false);
        checkOAEventCount();
        if (isFromOpenBrowser && detailItem.landingPageUrl) {
            analyticsProvider.logOAevents(staticConfig.OPEN, detailItem);
            analyticsProvider.openAccessPostHogEvent(detailItem, index, false, staticConfig.HTML, searchText);
            RefinerProvider.TrackEvent("RecommendedContentOpened")
            if (!varProvider.openAccesssEventCountArr?.includes(detailItem.id)) {
                varProvider.openAccesssEventCount++;
            }
            navigation.navigate("BrowserView", { url: detailItem.landingPageUrl, callbackAddLink, "refScreen": screenNames.UniversalOAArticle, callbackOpenDetail });
        } else if (isFromOpenOAURLBrowser) {
            const OAurl = detailItem.fullDocument && JSON.parse(detailItem.fullDocument)?.open_access?.oa_url;
            if (OAurl) {
                analyticsProvider.logOAevents(staticConfig.OPEN, detailItem);
                analyticsProvider.openAccessPostHogEvent(detailItem, index, false, staticConfig.HTML, searchText);
                RefinerProvider.TrackEvent("RecommendedContentOpened")
                if (!varProvider.openAccesssEventCountArr?.includes(detailItem.id)) {
                    varProvider.openAccesssEventCount++;
                }
                navigation.navigate("BrowserView", { url: OAurl, callbackAddLink, "refScreen": screenNames.UniversalOAArticle, callbackOpenDetail });
            }
        }
    };

    const openDetail = (item, index) => {
        if (isExpanded) {
            Instwidth.value = withTiming(moderateScale(22), { duration: 300 });
            opacity.value = withTiming(0, { duration: 300 });
            setIsExpanded(false);
        } else {
            if (connection.isConnectedFun()) {
                setIsOpenDetail(true);
                setClickedIndex(index);
                analyticsProvider.openAccessPostHogEvent(item, index, true, "", searchText);
            } else {
                let props = {
                    type1: toastProvider.TOAST_ERROR,
                    title1: translate("PLEASE_CONNECT")
                }
                toastProvider.show(props);
            }

        }
    }

    const checkOAEventCount = () => {
        AsyncStorage.getItem('openAccesssEventCount').then((data) => {
            if (data) {
                let storedEventCount = JSON.parse(data);
                setShowLikeView(storedEventCount == varProvider.openAccesssEventCount)
                if (storedEventCount <= varProvider.openAccesssEventCount) {
                    varProvider.openAccesssEventCount = 0;
                    const number = Math.floor(Math.random() * 10) + 1;
                    AsyncStorage.setItem('openAccesssEventCount', JSON.stringify(number))
                }
            }
        });
    }

    const callbackCollection = (colItem) => {
        if (colItem) {
            varProvider.savedInCollectionDetails = {
                "savedInCollectionName": colItem.title,
                "savedInCollectionId": colItem.id
            }
            setCollectionText(colItem.title)
        }
    }

    const openMoveToSavedCollection = () => {
        varProvider.selectedCollectionName = varProvider.savedInCollectionDetails["savedInCollectionName"];
        varProvider.selectedCollectionId = varProvider.savedInCollectionDetails["savedInCollectionId"];
        varProvider.isCollectionTabChanged = true;
        varProvider.fromBroswerView = true;
        navigation.dispatch(StackActions.popToTop());
        navigation.navigate('Collections')
        varProvider.activeTabIndex = 2
    }

    const openMenu = (item) => {
        navigation.navigate('AddTagMoveToSaveArticle', {
            "displayType": "saveToCol",
            "collectionText": collectionText,
            "showDefaultCol": true,
            "orientation": orientation,
            "url": item.pdfUrl,
            'article': { tagList: [] },
            "callbackCollection": callbackCollection.bind(this),
            "openMoveToSavedCollection": openMoveToSavedCollection.bind(this),
            "refScreen": screenNames.UniversalOAArticle
        });
    }

    const sendSaveData = (isSaved, props) => {
        if (varProvider.saveArticleObserver) {
            let tempJson = { "isSaved": isSaved, "props": props, savedData: varProvider.savedInCollectionDetails }
            varProvider.saveArticleObserver.next(tempJson);
        }
    }
    const saveArticle = (item, index) => {
        if (connection.isConnectedFun()) {
            analyticsProvider.openAccessPostHogEvent(item, index, false, staticConfig.PDF, searchText);
            RefinerProvider.TrackEvent("RecommendedContentOpened")
            openMenu(item);
            OpenAccessUtil.downloadPdf(item.pdfUrl, item.title, item.DOI, true).then((props) => {
                sendSaveData(true, props)
            }).catch(() => {
                let props = {
                    type1: toastProvider.TOAST_ERROR,
                    title1: translate("PDF_FAILED")
                }
                toastProvider.show(props);
            });
            if (!varProvider.openAccesssEventCountArr?.includes(item.id)) {
                varProvider.openAccesssEventCount++;
            }
        }
        else {
            let props = {
                type1: toastProvider.TOAST_ERROR,
                title1: translate("PLEASE_CONNECT")
            }
            toastProvider.show(props);
        }
    }

    const filterModal = useCallback((value) => {
        if (connection.isConnected) {
            setisFilterModalHidden(value)
        } else {
            let props = {
                type1: toastProvider.TOAST_ERROR,
                title1: translate("PLEASE_CONNECT")
            }
            toastProvider.show(props);
        }
    }, [])

    const renderDateTitle = (id) => {
        let dateTitle;
        if (id == 1) {
            dateTitle = translate("LAST_MONTH")
        } else if (id == 2) {
            dateTitle = translate("LAST_SIX_MONTH")
        } else if (id == 3) {
            dateTitle = `${translate("SINCE", { year: currentYear })}`
        } else if (id == 4) {
            dateTitle = `${translate("SINCE", { year: currentYear - 5 })}`
        } else if (id == 5) {
            dateTitle = `${translate("SINCE", { year: currentYear - 10 })}`
        } else if (id == 6) {
            dateTitle = `${translate("BEFORE", { year: currentYear - 10 })}`
        }
        return dateTitle;
    }

    const getSelectedFilterItem = (selectedTypes, selectedOADate, selectedYearText) => {
        if (connection.isConnected) {
            let tempPosthogFilterList = [];
            setSendSelectedYearText(selectedYearText);
            const filterChips = [...(getSelectedTitles(selectedTypes) || [])];
            if (selectedOADate && selectedOADate[0]) {
                filterChips.push(renderDateTitle(selectedOADate[0].id));
            } else if (selectedYearText?.length > 0) {
                filterChips.push(`${translate('YEARS')}: ${selectedYearText}`);
            }
            filterChipList = filterChips;
            _selectedTypes = selectedTypes;
            _selectedOADate = selectedOADate;
            _selectedYearText = selectedYearText;

            let bodyData = filterData(selectedTypes, selectedOADate, selectedYearText);
            bodyData.limit = pagingCount;
            bodyData.offset = 0;
            setLoading(true);
            setOpenAccessList([]);
            getOAAccessList(bodyData);
            if (selectedTypes?.length > 0) {
                tempPosthogFilterList.push('Type');
            }
            if (selectedOADate?.length > 0 || selectedYearText) {
                tempPosthogFilterList.push('Date');
            }
            filterChips?.length > 0 && analyticsProvider.logFilterPosthogEvent("Facet", staticConfig.Universal, tempPosthogFilterList, "", "", varProvider.searchUniversalText)
        } else {
            let props = {
                type1: toastProvider.TOAST_ERROR,
                title1: translate("PLEASE_CONNECT")
            };
            toastProvider.show(props);
        }
    };

    const removeAppliedTopFilter = (itemToRemove) => {
        if (connection.isConnected) {
            OATypeList?.forEach((item) => {
                if (itemToRemove === item.displayTitle) {
                    _selectedTypes = _selectedTypes.filter(type => type !== item.title); // Remove item from _selectedTypes
                }
            });
            _selectedOADate?.forEach((item) => {
                if (itemToRemove === item.title) {
                    _selectedOADate = _selectedOADate.filter(date => date.title !== item.title); // Remove item from _selectedOADate
                }
            });
            if (_selectedYearText) {
                _selectedYearText = "";
            }
            getSelectedFilterItem(_selectedTypes, _selectedOADate, _selectedYearText);
        } else {
            let props = {
                type1: toastProvider.TOAST_ERROR,
                title1: translate("PLEASE_CONNECT")
            }
            toastProvider.show(props);
        }
    }

    const filterData = (selectedTypes, selectedOADate, selectedYearText) => {
        let bodyData = {};
        if (selectedTypes?.length > 0) {
            bodyData.type = selectedTypes
        }
        if (selectedOADate && selectedOADate[0]) {
            const formattedDates = conProvider.formattedDates();
            const selectedDate = selectedOADate[0];

            if (formattedDates && selectedDate && formattedDates[selectedDate.id]) {
                const { start, end } = formattedDates[selectedDate.id];
                // console.log('Start Date:', start);
                // console.log('End Date:', end);
                if (selectedDate.id === 6) {
                    bodyData.toDate = end;
                } else if (selectedDate.id === 1 || selectedDate.id === 2) {
                    bodyData.toDate = end;
                    bodyData.fromDate = start;
                } else {
                    bodyData.fromDate = start;
                }
            }

        } else if (selectedYearText?.length > 0) {
            const [startYear, endYear] = selectedYearText.split('-');
            bodyData.fromDate = `${startYear}-01-01T00:00:00`
            bodyData.toDate = endYear ? `${endYear}-12-31T11:59:59` : `${startYear}-12-31T11:59:59`
        }
        if (varProvider.searchUniversalText) {
            bodyData.keyword = varProvider.searchUniversalText
        }
        return bodyData
    }

    const renderFilterItem = ({ item }) => {
        return (
            <TouchableOpacity activeOpacity={0.8}
                onPress={() => { removeAppliedTopFilter(item) }}
                style={styles.chipWrapper}>
                <Text style={[CommonFontStyles.subTitle2_medium, styles.chipText]}>{item}</Text>
                <View style={styles.chipIconWrapper} >
                    <CustomIcon name={'icon-cross-circle-fill'}
                        style={[styles.iconOutlined]}
                    />
                </View>
            </TouchableOpacity>
        )
    }


    const renderContentItem = ({ item, index }) => {
        let imageindex = index % 20 === 0 ? 1 : (index % 20 + 1);
        return (
            <TouchableOpacity activeOpacity={0.96} style={styles.contentItem}
                onPress={() => openDetail(item, index)}>
                <View style={styles.contentImageOuterView}>
                    <FastImage
                        defaultSource={imageJson["imageRectangleVertical" + imageindex]}
                        style={styles.contentRemoteImage}
                        source={(typeof (item.imgUrl) == "string") && item.imgUrl ? { uri: item.imgUrl, priority: FastImage.priority.high } : imageJson["imageRectangleVertical" + imageindex]}
                        resizeMode={FastImage.resizeMode.stretch}
                    />
                </View>
                <View style={styles.titleDescView}>
                    <Text numberOfLines={4} style={[CommonFontStyles.header1_bold, styles.contentTitle, item.instituteRecommended && styles.contentTitleWidth]}>
                        {decode(item.title).replace(/<\/[^>]+(>|$)/g, "")}
                    </Text>
                    {
                        item.publication_date ?
                            <View style={styles.rowCenter}>
                                <CustomIcon size={moderateScale(12)} style={styles.icon} name={"icon-calendar-line-new"} />
                                <Text numberOfLines={1} style={[CommonFontStyles.subTitle2_medium, styles.authorTitle]}>{moment(item.publication_date).format('MMM, YYYY')}</Text>
                            </View>
                            : null
                    }
                    {
                        item.publisher ?
                            <View style={styles.rowCenter}>
                                <CustomIcon size={moderateScale(12)} style={styles.icon} name={"icon-publisher-line"} />
                                <Text numberOfLines={1} style={[CommonFontStyles.subTitle2_medium, styles.authorTitle]}>{item.publisher}</Text>
                            </View>
                            : null
                    }
                    {item.source_title && !item.source_title.includes("Deleted Journal") ?
                        <View style={styles.rowCenter}>
                            <CustomIcon size={moderateScale(12)} style={styles.icon} name={"icon-biblio-line"} />
                            <Text numberOfLines={1} style={[CommonFontStyles.subTitle2_medium, styles.authorTitle]}>
                                {item.source_title}
                            </Text>
                        </View>
                        : null}
                </View>
                {
                    item.instituteRecommended &&
                    <Animated.View style={[styles.infoStyle, clickedIndex == index && animatedStyle]}>
                        <TouchableOpacity onPress={() => toggleInstIcon(index)} hitSlop={10} activeOpacity={0.5}>
                            <View style={styles.subContainer}>
                                <CustomIcon size={moderateScale(12)} style={styles.icon} name={"icon-institute-fill"} />
                                {isExpanded && clickedIndex == index && <Animated.Text style={[CommonFontStyles.subTitle2_medium, styles.insituteRecText, textAnimatedStyle]}>
                                    {translate("INSTITUTE_RECOMMENDED")}
                                </Animated.Text>}
                            </View>
                        </TouchableOpacity>
                    </Animated.View>
                }
                {
                    isopenDetail && clickedIndex == index &&
                    <OpenAccessDetail
                        searchText={searchText}
                        detailItem={item}
                        index={index}
                        clickedIndex={imageindex}
                        closeCallback={hideDetail}
                        openAddTagSaveArticle={saveArticle}
                        showLikeView={showLikeView}
                    />
                }
            </TouchableOpacity>
        )
    }

    const renderUniversalContentItem = ({ item, index }) => {
        let imageindex = index % 20 === 0 ? 1 : (index % 20 + 1);
        return (
            <TouchableOpacity activeOpacity={0.96} style={styles.contentItem}
                onPress={() => openDetail(item, index)}>
                <View style={styles.contentImageOuterView}>
                    <FastImage
                        defaultSource={imageJson["imageRectangleVertical" + imageindex]}
                        style={styles.contentRemoteUniversalImage}
                        source={(typeof (item.imgUrl) == "string") && item.imgUrl ? { uri: item.imgUrl, priority: FastImage.priority.high } : imageJson["imageRectangleVertical" + imageindex]}
                        resizeMode={FastImage.resizeMode.stretch}
                    />
                </View>
                <View style={styles.titleDescView}>
                    <Text numberOfLines={4} style={[CommonFontStyles.header1_bold, styles.contentAICurateTitle, item.instituteRecommended && styles.contentTitleWidth]}>
                        {decode(item.title).replace(/<\/[^>]+(>|$)/g, "")}
                    </Text>
                    {
                        item.publisher ?
                            <View style={styles.rowCenter}>
                                <Text numberOfLines={1} style={[CommonFontStyles.subTitle2_medium, styles.authorAICurateTitle]}>{item.publisher}</Text>
                            </View>
                            : null
                    }
                </View>
                {
                    item.instituteRecommended &&
                    <Animated.View style={[styles.infoStyle, clickedIndex == index && animatedStyle]}>
                        <TouchableOpacity onPress={() => toggleInstIcon(index)} hitSlop={10} activeOpacity={0.5}>
                            <View style={styles.subContainer}>
                                <CustomIcon size={moderateScale(12)} style={styles.icon} name={"icon-institute-fill"} />
                                {isExpanded && clickedIndex == index && <Animated.Text style={[CommonFontStyles.subTitle2_medium, styles.insituteRecText, textAnimatedStyle]}>
                                    {translate("INSTITUTE_RECOMMENDED")}
                                </Animated.Text>}
                            </View>
                        </TouchableOpacity>
                    </Animated.View>
                }
                {
                    isopenDetail && clickedIndex == index &&
                    <OpenAccessDetail
                        searchText={searchText}
                        detailItem={item}
                        index={index}
                        clickedIndex={imageindex}
                        closeCallback={hideDetail}
                        openAddTagSaveArticle={saveArticle}
                        showLikeView={showLikeView}
                    />
                }
            </TouchableOpacity>
        )
    }

    const focusBlur = useCallback((isFocus) => {
        setIsFocused(isFocus)
    }, []);

    const setSearchInputValue = useCallback((text) => {
        setSearchText(text)
    }, []);

    const openBrowserSearch = async (str, source) => {
        if (connection.isConnectedFun()) {
            searchFun(str)
            suggestRecentSearchProvider.addSearchKeyword(str);
            analyticsProvider.logSearchKeywordEvent(str, 'AICurate Search');
            seachTextFun(str);
            if (str) {
                analyticsProvider.logSearchEvent(str, screenNames.UniversalOAArticle);
                Keyboard.dismiss();
            }
        }
        else {
            let props = {
                type1: toastProvider.TOAST_ERROR,
                title1: translate("PLEASE_CONNECT")
            }
            toastProvider.show(props);
        }
    }

    const onSubmitSearch = () => {
        if (searchText?.length > 0) {
            var trimmedText = searchText.trim();
            if (trimmedText) {
                openBrowserSearch(trimmedText, "localSearch");
            }
        }
    }

    const searchFun = (text) => {
        setSearchText(text);
        if (text?.length == 0) {
            seachTextFun("");
            textBoxRef?.current?.focus()
        }
    };

    const seachTextFun = useCallback(
        debounce(searchText => {
            clickTime = moment().format('hh:mm:ss a');
            paginationFlagForSearchEvent = true;
            if (searchText?.length > 0 && connection.isConnectedFun()) {
                var bodyData = {
                    limit: 20,
                    offset: 0,
                    keyword: searchText
                };
                setLoading(true);
                setOpenAccessList([])
                getOAAccessList(bodyData)
            } else if (searchText?.length == 0 && connection.isConnectedFun()) {
                var bodyData = {
                    limit: 20,
                    offset: 0
                };
                setLoading(true);
                setOpenAccessList([])
                getOAAccessList(bodyData)
            }
        }, 500),
        [],
    )

    const renderInteractiveHeader = () => {
        return (
            <View style={styles.subContainer}>
                <View style={styles.subContainer}>
                    <GradientText angle={90} colors={[EStyleSheet.value("$openAccessGradient1"), EStyleSheet.value("$openAccessGradient2")]} style={[CommonFontStyles.header1_bold, styles.lockTitleIcon]}>
                        {translate('OPEN_ACCESS_RECOMMENDED_TITLE')}
                    </GradientText>
                    <Text style={[CommonFontStyles.header1_bold, styles.subHeaderTitle]}>
                        {translate("OPEN_ACCESS_RECOMMENDED_DESC")}
                    </Text>
                    <Pressable hitSlop={10} activeOpacity={0.8} onPress={() => showGuide(true)}>
                        <Tooltip
                            topAdjustment={Platform.OS === 'android' ? -StatusBar.currentHeight : 0}
                            isVisible={isOAStatusGuide}
                            useReactNativeModal={true}
                            animationType
                            showChildInTooltip={false}
                            disableShadow={true}
                            backgroundColor="transparent"
                            closeOnBackgroundInteraction={false}
                            onDismiss={() => { }}
                            contentStyle={{
                                padding: 0,
                                borderRadius: moderateScale(12),
                                width: isTablet() ? width - moderateScale(8) : width - moderateScale(14),
                                left: -16,
                                backgroundColor: mixColors(EStyleSheet.value("$secondary"), "#00000010", 0.5),
                            }}
                            childContentSpacing={6}
                            arrowSize={styles.arrowSizeStyle}
                            arrowStyle={styles.arrowStyle}
                            content={
                                <OnBoardingGuide onClick={() => { }}
                                    subtitle={translate("OPEN_ACCESS_INFO_TOOLTIP_DESC")}
                                />
                            }
                            placement="bottom"
                            onClose={() => { showGuide(false) }}>
                            <View style={styles.lockView}>
                                <GradientText angle={180} colors={[EStyleSheet.value("$openAccessLockIcon1"), EStyleSheet.value("$openAccessLockIcon2")]} style={styles.lockIcon}>
                                    <CustomIcon style={styles.lockIcon} name="icon-oa-line" />
                                </GradientText>
                                <View style={styles.pipview} />
                                <Text style={[CommonFontStyles.header1_bold, styles.betaTxt]}>
                                    {translate("BETA")}
                                </Text>
                            </View>
                        </Tooltip>
                    </Pressable>
                </View>
            </View>
        )
    }
    return (
        <View style={varProvider.isUniversalSearchActive ? styles.mainUniversalContainer : styles.mainContainer}>
            <LinearGradient
                useAngle={true}
                angle={180}
                colors={colorUtils.HeaderBg()}
                style={[styles.flex, { paddingBottom: paddingBottom }]}>
                {
                    !varProvider.isUniversalSearchActive &&
                    <>
                        <View style={[styles.headerView, styles.linearGradientView, styles.paddingHorizontal]}>
                            <TouchableOpacity
                                onPress={goBack}
                                activeOpacity={0.8}
                                hitSlop={styles.headerBtn}>
                                <CustomIcon
                                    name="icon-left-line"
                                    size={moderateScale(16)}
                                    style={styles.headerIcon}
                                />
                            </TouchableOpacity>
                            <View style={styles.flex}>
                                <TextBox
                                    letterSpaceUndefined={true}
                                    value={searchText}
                                    refer={textBoxRef}
                                    searchIcon={true}
                                    returnKeyType="done"
                                    placeholder={translate('SEARCH_AICURATE')}
                                    onChangeText={text => searchFun(text)}
                                    onFocusFun={() => focusBlur(true)}
                                    onBlurFun={() => focusBlur(false)}
                                    disabled={!errorModal}
                                    onSubmitEditing={() => onSubmitSearch()}
                                    isFromOpenAccess={true}
                                />
                            </View>
                        </View>
                        <View style={styles.separatorLine} />

                        {
                            isFocused &&
                            <SuggestRecentSearchComponent
                                searchText={searchText}
                                setSearchInputValue={setSearchInputValue}
                                isVPNConfigAccepted={true}
                                isVPNOptional={true}
                                isTyping={searchText?.length > 0 ? true : false}
                                addBookmarkMode={false}
                                openBrowserSearch={openBrowserSearch}
                                fromHome={false}
                                isDefaultSearchActive={varProvider.isDefaultSearchActive}
                            />
                        }
                        <View style={[styles.headerTitleView, styles.headerContainer]}>
                            {renderInteractiveHeader()}
                        </View>
                    </>
                }

                {
                    filterChipList?.length > 0 &&
                    <View style={{ backgroundColor: colorUtils.hexToRgbA(EStyleSheet.value('$text2'), 0.07), padding: moderateScale(1), paddingBottom: moderateScale(6) }}>
                        <View style={{ marginVertical: moderateScale(8), flexDirection: 'row', justifyContent: 'space-between', marginHorizontal: moderateScale(16) }}>
                            <Text style={[CommonFontStyles.subTitle1_bold, styles.appliedFilterText]}>{translate('APPLIED_FILTER')}</Text>
                            <TouchableOpacity hitSlop={moderateScale(4)} activeOpacity={0.8} onPress={() => { getSelectedFilterItem([]) }}>
                                <Text style={[CommonFontStyles.subTitle1_bold, styles.clearAllText]}>{translate('CLEAR_ALL')}</Text>
                            </TouchableOpacity>
                        </View>
                        <FlatList
                            nestedScrollEnabled={true}
                            horizontal
                            style={styles.chipsContainer}
                            contentContainerStyle={styles.chipsSubContainer}
                            data={filterChipList}
                            showsHorizontalScrollIndicator={false}
                            renderItem={renderFilterItem} />
                    </View>
                }
                {errorModal &&
                    <EmptyScreen
                        shouldCenter={true}
                        imagePath={imagePath}
                        Title={statusTitle}
                        Text={msg}
                        isButton={true}
                        buttonText={translate("SU_EMPTY")}
                        buttonCallback={buttonCallback}
                    />
                }
                {!errorModal && isLoading &&
                    <View style={styles.loadingView}>
                        <LoadingView />
                    </View>
                }
                {!errorModal && !isLoading &&
                    <FlatList
                        data={openAccessList}
                        contentContainerStyle={[openAccessList?.length == 0 && styles.flex, openAccessList?.length !== 0 && styles.listNonEmpty]}
                        showsVerticalScrollIndicator={false}
                        ListFooterComponent={(openAccessList?.length > 0 && searchText?.length == 0 && !footerLoading && noMoreData) ? renderFooterImg : renderFooter}
                        ListEmptyComponent={renderEmpty}
                        onEndReached={handleLoadMore}
                        onEndReachedThreshold={0.5}
                        renderItem={varProvider.isUniversalSearchActive ? renderUniversalContentItem : renderContentItem}
                        keyExtractor={keyExtractor} />
                }
                {showProfiler &&
                    <UsersInterestComponent
                        onUCCancel={onUCCancel}
                        onUCSuccess={onUCSuccess}
                        skip={false}
                        showModal={true}
                    />
                }
            </LinearGradient>
            {varProvider.isAiChatbotEnabled &&
                <View style={!varProvider.isUniversalSearchActive ? { bottom: paddingBottom } : styles.aichatBotbottom}>
                    <AIChatBotComponent />
                </View>
            }
            {
                (!(filterChipList?.length === 0 && openAccessList?.length === 0)) && varProvider.isUniversalSearchActive && connection.isConnected &&
                <TouchableOpacity activeOpacity={0.8} onPress={() => filterModal(true)} style={styles.filterView}>
                    <View style={[styles.filterSubView, styles.filterShadow]}>
                        <CustomIcon name={'icon-sort-line'} style={[styles.filterIcon]} />
                        <Text style={[CommonFontStyles.subTitle1_bold, styles.filterText]}>{translate('FILTERS')}</Text>
                    </View>
                </TouchableOpacity>
            }

            {
                isFilterModalHidden && varProvider.isUniversalSearchActive && connection.isConnected &&
                <EResourceFilters
                    getSelectedFilterItem={getSelectedFilterItem}
                    sendSelectedYearText={sendSelectedYearText}
                    filterChipList={filterChipList}
                    selectedSortValue={1}
                    isFrom={screenNames.UniversalOAArticle}
                    searchText={searchText}
                    closeCallback={() => filterModal(false)}
                />
            }
        </View>
    )
}

export default React.memo(AICurate);