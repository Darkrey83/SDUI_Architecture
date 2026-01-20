import { View, Text, TouchableOpacity, useWindowDimensions } from 'react-native'
import React, { useEffect, useRef, useState } from 'react'
import { moderateScale } from '../utils/Scaling'
import EStyleSheet from 'react-native-extended-stylesheet';
import { CommonFontStyles } from '../fonts';
import { isTablet } from 'react-native-device-info';
import { translate } from '../locales/i18n';
import { Placeholder, Fade, PlaceholderMedia, PlaceholderLine } from 'rn-placeholder';
import * as varProvider from '../utils/VarProvider';
import CustomIcon from './CustomIcon';
import { FlatList } from 'react-native-gesture-handler';
import Orientation, { OrientationType, useDeviceOrientationChange } from 'react-native-orientation-locker';
import config from '../config/config'
import staticConfig from '../config/staticConfig';
import * as connection from '../utils/Connection'
import * as OpenAccessUtil from '../utils/OpenAccessUtil'
import * as toastProvider from '../utils/ToastProvider'
import * as analyticsProvider from '../utils/AnalyticsProvider'
import * as RefinerProvider from '../utils/RefinerProvider'
import OpenAccessDetail from './OpenAccessDetail';
import moment from 'moment';
import { StackActions, useNavigation } from '@react-navigation/native';
import screenNames from '../config/screenNames';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated'
import styles from '../styles/OpenAccessListUniversalWidget';
import { decode } from 'html-entities';
import AsyncStorage from '@react-native-async-storage/async-storage';
import FastImage from 'react-native-fast-image';
import imageJson from '../config/imageJson';
import env from 'react-native-config'
import ToggleSwitch from './CustomSwitch';
import * as conProvider from '../utils/ConProvider'
import { getOAContentList } from '../utils/SDUIDataProvider';
import GradientText from '../utils/GradientText';
import posthogEvents from '../config/posthogEvents';
import LinearGradient from 'react-native-linear-gradient';
import HTMLView from 'react-native-htmlview';

const OpenAccessListUniversalWidget = ({
    isConnected,
    openDeeplink,
    callbackAddLinks,
    callbackOpenUCDialog,
}) => {
    const navigation = useNavigation();
    const [itemWidth, setItemWidth] = useState(isTablet() ? 480 : 348)
    const { width } = useWindowDimensions();
    const scroll = "HORIZONTAL";
    const visibleRows = 1;
    const itemInOneRow = Math.round(width / moderateScale(itemWidth));
    const finalColumnWidth = isTablet() ? moderateScale(itemWidth - 32) : moderateScale(itemWidth);
    const snapIntervalHorizontal = finalColumnWidth;
    const [openAccessList, setOpenAccessList] = useState([])
    const holderArray = Array.from({ length: 8 });
    const showError = varProvider.currentUserStatus != "APPROVED" || !isConnected;
    const [collectionText, setCollectionText] = useState()
    const [clickedIndex, setClickedIndex] = useState(0);
    const [isopenDetail, setisopenDetail] = useState(false);
    const [showLikeView, setShowLikeView] = useState(false);
    const [orientation, setOrientation] = useState();
    const listRef = useRef(null);
    //animation of institute recommended view-------------------------------
    const [isExpanded, setIsExpanded] = useState(false);
    const instituteRecWidth = useSharedValue(moderateScale(22));
    const opacity = useSharedValue(0);
    const [oaEnableToggle, setOAEnableToggle] = useState(varProvider.isAICurateEnabled)
    const [toggleChanged, setToggleChanged] = useState(false)

    const toggleInstIcon = (index) => {
        if (isExpanded) {
            instituteRecWidth.value = withTiming(moderateScale(22), { duration: 300 });
            opacity.value = withTiming(0, { duration: 300 });
        } else {
            instituteRecWidth.value = withTiming(moderateScale(180), { duration: 300 });
            opacity.value = withTiming(1, { duration: 900 });
            setClickedIndex(index)
        }
        setIsExpanded(!isExpanded);
    };
    const animatedStyle = useAnimatedStyle(() => { return { width: instituteRecWidth.value } });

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
        Orientation.getDeviceOrientation((orientationState) => {
            setOrientation(orientationState);
        })
    }, [])

    useEffect(() => {
        if (oaEnableToggle) {
            getOAContent()
        }
    }, [toggleChanged]);

    const getOAContent = () => {
        setOpenAccessList([])
        const getOAAccessList = async () => {
            let content = {
                "dataSource": {
                    "apiParams": {
                        "limit": 20,
                        "offset": 0,
                        "keyword": varProvider.searchUniversalText
                    }
                }
            }
            getOAContentList(content).then((res) => {
                if (toggleChanged) {
                    varProvider.toggleAICurateObserver?.next({ toggleAPIData: JSON.stringify(res) })
                }
                if (res === "USERPROFILING100") {
                    let newList = []
                    const anotherDummyItem = {
                        id: 'USERPROFILING100',
                        title: 'footerBanner',
                        source_title: '',
                        publisher: '',
                        author: '',
                        fullDocument: null,
                        imgUrl: '',
                        landingPageUrl: '',
                        pdfUrl: '',
                        DOI: '',
                        subject: '',
                        instituteRecommended: false,
                        publication_date: ''
                    };
                    newList.push(anotherDummyItem);
                    setOpenAccessList(newList);
                } else {
                    prepareData(res);
                }
            }).catch((error) => {
                // console.log('error', error);
            });
        }
        getOAAccessList();
    }
    const prepareData = (data) => {
        const newList = data?.map(item => {
            const id = item.id;
            const title = item.payload?.title;
            const subject = item.payload?.subject;
            const source_title = item.payload?.source_title;
            const publisher = item.payload?.publisher && typeof (item.payload?.publisher) == 'string' ? item.payload?.publisher : "";
            const fullDocument = item.payload?.full_document;
            let instituteRecommended = varProvider.selectedInterestList?.includes(subject) ? false : true;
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
                publication_date = JSON.parse(fullDocument)?.publication_date;
                const issn = JSON.parse(fullDocument)?.locations[0]?.source?.issn_l;
                const updatedAt = JSON.parse(fullDocument)?.updated_date;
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
        setOpenAccessList(newList);
        const anotherDummyItem = {
            id: 'footerBanner',
            title: 'footerBanner',
            source_title: '',
            publisher: '',
            author: '',
            fullDocument: null,
            imgUrl: '',
            landingPageUrl: '',
            pdfUrl: '',
            DOI: '',
            subject: '',
            instituteRecommended: false,
            publication_date: ''
        };
        newList.push(anotherDummyItem);
        setOpenAccessList(newList);
    }
    useEffect(() => {
        if (isConnected) {
            if (!varProvider.isOAEnabled && !varProvider.isAICurateEnabled) {
                let newList = []
                const dummyItem = {
                    id: 'OpenAccessDisabled',
                    title: '',
                    source_title: '',
                    publisher: '',
                    author: '',
                    fullDocument: null,
                    imgUrl: '',
                    landingPageUrl: '',
                    pdfUrl: '',
                    DOI: '',
                    subject: '',
                    instituteRecommended: false,
                    publication_date: ''
                };
                newList.push(dummyItem);

                const anotherDummyItem = {
                    id: 'AnotherOpenAccessDisabled',
                    title: 'No Access Available',
                    source_title: '',
                    publisher: '',
                    author: '',
                    fullDocument: null,
                    imgUrl: '',
                    landingPageUrl: '',
                    pdfUrl: '',
                    DOI: '',
                    subject: '',
                    instituteRecommended: false,
                    publication_date: ''
                };
                newList.push(anotherDummyItem);
                setOpenAccessList(newList);
            } else {
                getOAContent(true)
            }
        }
    }, []);

    useEffect(() => {
        try {
            if (data?.length == 0 && listRef?.current) {
                listRef.current.scrollToIndex({ index: 0, animated: true });
            }
        } catch (error) {
            // console.log('error:-->', error);
        }
    }, [])

    useDeviceOrientationChange((orientation) => {
        if (isTablet()) {
            if (orientation.includes(OrientationType.PORTRAIT)) {
                setItemWidth(480)
            } else {
                setItemWidth(650)
            }
        }
    })
    const _renderEmptyItem = () => (
        <Placeholder Animation={showError ? null : Fade}>
            <View style={[{ flexDirection: 'row' }, scroll == "VERTICAL" && { flexWrap: 'wrap' }, showError && { justifyContent: 'center' }]}>
                {holderArray.map((temp, index) => (
                    <View key={index}>
                        <View style={[{ width: finalColumnWidth, padding: moderateScale(8), alignItems: 'center' }]}>
                            <Placeholder Animation={showError ? null : Fade}>
                                <PlaceholderMedia color={EStyleSheet.value('$bg02')}
                                    style={styles._renderEmptyItemInsideView} />
                            </Placeholder>
                        </View>
                    </View>
                ))
                }
            </View>
        </Placeholder>
    )

    const onTap = (item, index) => {
        if (connection.isConnectedFun()) {
            if (isExpanded) {
                instituteRecWidth.value = withTiming(moderateScale(22), { duration: 300 });
                opacity.value = withTiming(0, { duration: 300 });
                setIsExpanded(false);
            } else {
                setisopenDetail(true);
                setClickedIndex(index);
                analyticsProvider.openAccessPostHogEvent(item, index, true, "", "");
            }
        } else {
            let props = {
                IsBottomOffset: true,
                type1: toastProvider.TOAST_ERROR,
                title1: translate("PLEASE_CONNECT")
            }
            toastProvider.show(props);
        }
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
        varProvider.isUniversalSearchActive = false;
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
            "refScreen": screenNames.OpenAccessContent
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
            openMenu(item);
            analyticsProvider.openAccessPostHogEvent(item, index, false, staticConfig.PDF, "");
            RefinerProvider.TrackEvent("RecommendedContentOpened")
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
                IsBottomOffset: true,
                type1: toastProvider.TOAST_ERROR,
                title1: translate("PLEASE_CONNECT")
            }
            toastProvider.show(props);
        }
    }

    const onTapFooter = (item) => {
        if (connection.isConnectedFun()) {
            callbackOpenUCDialog()
            analyticsProvider.openAccessActionPostHogEvent(item, staticConfig.EOR)
        } else {
            let props = {
                IsBottomOffset: true,
                type1: toastProvider.TOAST_ERROR,
                title1: translate("PLEASE_CONNECT")
            }
            toastProvider.show(props);
        }
    }

    const oaEnablefunc = () => {
        if (!varProvider.isSubFieldSelected) {
            callbackOpenUCDialog()
        } else {
            conProvider.oaEnablefunc(!oaEnableToggle).then((result) => {
                setOAEnableToggle(!oaEnableToggle);
                setToggleChanged(true)
                let postHogJson = {
                    type: !oaEnableToggle ? staticConfig.ENABLE : staticConfig.DISABLE,
                    source: staticConfig.Universal
                }
                analyticsProvider.logPosthogAnalyticsJson(posthogEvents.RecommendedContentAction, postHogJson);

                let reportingJson = {
                    action: !oaEnableToggle ? staticConfig.ENABLE : staticConfig.DISABLE,
                    source: staticConfig.PREFERENCES,
                }
                analyticsProvider.logAnalyticsJson("AICurate", reportingJson);
            }).catch((error) => {
                let props = {
                    type1: toastProvider.TOAST_ERROR,
                    title1: error,
                }
                toastProvider.show(props);
            })
        }
    }

    const openLink = (url) => {
        if (connection.isConnectedFun()) {
            if (url == "Interests") {
                onTapFooter("");
            } else {
                varProvider.AICurateSearchActive = true;
                openDeeplink(`${env.DEEPLINK_URL}/browse/open-access`, false);
            }
        } else {
            let props = {
                IsBottomOffset: true,
                type1: toastProvider.TOAST_ERROR,
                title1: translate("PLEASE_CONNECT")
            }
            toastProvider.show(props);
        }
    }
    const renderItem = ({ item, index }) => {
        let imageindex = index % 20 === 0 ? 1 : (index % 20 + 1);
        if (index < itemInOneRow * visibleRows || scroll === "HORIZONTAL") {
            return (
                <View key={index} style={[
                    openAccessList?.length === 1 && { height: moderateScale(110) },
                    {
                        padding: moderateScale(8),
                        width: openAccessList?.length === 1 ? width - moderateScale(16) : finalColumnWidth,
                    }]}>
                    {
                        item.id === "OpenAccessDisabled" || item.id === "AnotherOpenAccessDisabled" || item.id === "footerBanner" || item.id === "USERPROFILING100" ?
                            <TouchableOpacity
                                activeOpacity={isExpanded ? 1 : 0.8}
                                style={[styles.mainCardContainer, (item.id === "footerBanner" || item.id === "USERPROFILING100") && styles.footerBannerContainer,
                                openAccessList?.length === 1 && item.id === "footerBanner" && { height: moderateScale(110) }
                                ]}>
                                {
                                    item.id === "AnotherOpenAccessDisabled" &&
                                    <>
                                        <View style={styles.lockPlaceholderMainView}>
                                            <View style={styles.lockPlaceholderView}>
                                                <CustomIcon size={moderateScale(20)} style={styles.icon} name={"icon-lock-line"} />
                                            </View>
                                        </View>
                                        <View style={styles.lockPlaceholderSubView}>
                                            <View style={[styles.contentImageOuterView, styles.contentRemoteUniversalImagePlaceholder]} />
                                            <View>
                                                <PlaceholderLine style={{ height: moderateScale(12), marginStart: moderateScale(8), width: finalColumnWidth / 2 }} noMargin={true} color={EStyleSheet.value('$openAccessGradient11')} />
                                                <PlaceholderLine style={{ height: moderateScale(12), marginTop: moderateScale(8), marginStart: moderateScale(8), width: finalColumnWidth / 2 }} noMargin={true} color={EStyleSheet.value('$openAccessGradient11')} />
                                                <PlaceholderLine style={{ height: moderateScale(12), marginTop: moderateScale(8), marginStart: moderateScale(8), width: finalColumnWidth / 3 }} noMargin={true} color={EStyleSheet.value('$openAccessGradient11')} />
                                                <PlaceholderLine style={{ height: moderateScale(12), marginTop: moderateScale(8), marginStart: moderateScale(8), width: finalColumnWidth / 3 }} noMargin={true} color={EStyleSheet.value('$openAccessGradient11')} />
                                                <PlaceholderLine style={{ height: moderateScale(12), marginTop: moderateScale(8), marginStart: moderateScale(8), width: finalColumnWidth / 4 }} noMargin={true} color={EStyleSheet.value('$openAccessGradient11')} />
                                                <PlaceholderLine style={{ height: moderateScale(12), marginTop: moderateScale(8), marginStart: moderateScale(8), width: finalColumnWidth / 4 }} noMargin={true} color={EStyleSheet.value('$openAccessGradient11')} />
                                            </View>
                                        </View>
                                    </>
                                }
                                {
                                    item.id === "OpenAccessDisabled" &&
                                    <View style={styles.container}>
                                        <View>
                                            <View style={styles.beforeSenderIconView}>
                                                <Text style={[CommonFontStyles.header1_bold, styles.oaDisbledTitle]}>
                                                    {translate("AICURATE")}
                                                </Text>
                                            </View>
                                            <Text style={[CommonFontStyles.subTitle1_bold, styles.oaDisbledDesc]}>
                                                {translate("OA_RECOMMENDED_PREF_DESC")}
                                            </Text>
                                        </View>
                                        <View style={styles.toggleView}>
                                            <ToggleSwitch
                                                isOn={oaEnableToggle}
                                                onToggle={oaEnablefunc}
                                                onColor={EStyleSheet.value('$primary')}
                                                hitSlop={10}
                                            />
                                            <Text style={[CommonFontStyles.subTitle1_bold, styles.oaEnableRecDesc, styles.container]}>
                                                {translate("ENABLE_RECOMMENDATIONS")}
                                            </Text>
                                        </View>
                                    </View>
                                }
                                {
                                    (item.id === "footerBanner" || item.id === "USERPROFILING100") &&
                                    <View style={styles.container}>
                                        <LinearGradient
                                            start={{ x: 0.9, y: 0 }}
                                            colors={[EStyleSheet.value("$openAccessGradient22"), EStyleSheet.value("$openAccessGradient11")]}
                                            style={[styles.mainCardFooterSubContainer]}>
                                            <TouchableOpacity
                                                disabled={!connection.isConnectedFun()}
                                                style={styles.footerInstituteMainIconView}
                                                activeOpacity={0.8}>
                                                {
                                                    item.id === "USERPROFILING100" &&
                                                    <Text style={[CommonFontStyles.header1_bold, styles.foolterTitle, openAccessList?.length == 1 && { marginHorizontal: moderateScale(10) }]}>
                                                        {openAccessList?.length == 1 ? translate("OPEN_ACCESS_EMPTY_DATA_TITLE") : translate("OPEN_ACCESS_FOOTER_TITLE")}
                                                    </Text>
                                                }
                                                <HTMLView
                                                    value={varProvider.selectedInterestList?.length === 0 ? item.id === "USERPROFILING100" ? translate("OPEN_ACCESS_NO_INTEREST_INSITUTE_FOOTER_SUBTITLE") : translate("OPEN_ACCESS_UNIVERSAL_NO_INTEREST_FOOTER_SUBTITLE") : translate("OPEN_ACCESS_UNIVERSAL_FOOTER_SUBTITLE")}
                                                    stylesheet={(item.id === "USERPROFILING100") ? htmlViewStyles : item.id === "footerBanner" ? styles : styles}
                                                    onLinkPress={(url) => { openLink(url) }}
                                                />
                                            </TouchableOpacity>
                                        </LinearGradient>
                                    </View>
                                }
                            </TouchableOpacity>
                            :
                            <TouchableOpacity
                                onPress={() => onTap(item, index)}
                                activeOpacity={isExpanded ? 1 : 0.8}
                                style={[styles.mainCardContainer]}>
                                <View style={styles.contentImageOuterView}>
                                    <FastImage
                                        defaultSource={imageJson["imageRectangleVertical" + imageindex]}
                                        style={styles.contentRemoteUniversalImage}
                                        source={(typeof (item.imgUrl) == "string") && item.imgUrl ? { uri: item.imgUrl, priority: FastImage.priority.high } : imageJson["imageRectangleVertical" + imageindex]}
                                        resizeMode={FastImage.resizeMode.stretch}
                                    />
                                </View>
                                <View style={styles.container}>
                                    <View>
                                        <View style={styles.beforeSenderIconView}>
                                            <Text style={[CommonFontStyles.header1_bold, styles.instituteTitle, item.instituteRecommended && styles.contentTitleWidth]} numberOfLines={3}>
                                                {decode(item.title).replace(/<\/[^>]+(>|$)/g, "")}
                                            </Text>
                                            {
                                                item.instituteRecommended &&
                                                <Animated.View style={[styles.infoStyle, clickedIndex == index && animatedStyle]}>
                                                    <TouchableOpacity disabled={!connection.isConnectedFun()} onPress={() => toggleInstIcon(index)} hitSlop={10} activeOpacity={0.5}>
                                                        <View style={styles.rowCenter}>
                                                            <CustomIcon size={moderateScale(12)} style={styles.icon} name={"icon-institute-fill"} />
                                                            {isExpanded && clickedIndex == index && <Animated.Text style={[CommonFontStyles.subTitle2_medium, styles.insituteRecText, textAnimatedStyle]}>
                                                                {translate("INSTITUTE_RECOMMENDED")}
                                                            </Animated.Text>}
                                                        </View>
                                                    </TouchableOpacity>
                                                </Animated.View>
                                            }
                                        </View>
                                    </View>
                                    <View style={styles.bottomRowCenter}>
                                        {item.publication_date ?
                                            <View style={styles.rowCenter}>
                                                <CustomIcon size={moderateScale(12)} style={styles.icon} name={"icon-calendar-line-new"} />
                                                <Text
                                                    style={[CommonFontStyles.subTitle2_medium, styles.authorTitle]}
                                                    numberOfLines={1}>
                                                    {moment(item.publication_date).format('MMM, YYYY')}
                                                </Text>
                                            </View>
                                            : null}
                                        {item.publisher ?
                                            <View style={styles.rowCenter}>
                                                <CustomIcon size={moderateScale(12)} style={styles.icon} name={"icon-publisher-line"} />
                                                <Text
                                                    style={[CommonFontStyles.subTitle2_medium, styles.authorTitle]}
                                                    numberOfLines={1}>
                                                    {item.publisher}
                                                </Text>
                                            </View>
                                            : null}
                                        {item.source_title && !item.source_title.includes("Deleted Journal") ?
                                            <View style={styles.rowCenter}>
                                                <CustomIcon size={moderateScale(12)} style={styles.icon} name={"icon-biblio-line"} />
                                                <Text
                                                    style={[CommonFontStyles.subTitle2_medium, styles.authorTitle, { marginVertical: moderateScale(2) }]}
                                                    numberOfLines={1}>
                                                    {item.source_title}
                                                </Text>
                                            </View>
                                            : null}
                                    </View>
                                </View>
                            </TouchableOpacity>
                    }
                    {
                        isopenDetail && clickedIndex == index &&
                        <OpenAccessDetail
                            detailItem={item}
                            index={index}
                            clickedIndex={imageindex}
                            closeCallback={hideDetail}
                            openAddTagSaveArticle={saveArticle}
                            showLikeView={showLikeView}
                        />
                    }
                </View >
            );
        }
    }

    const callbackAddLink = (tempList) => {
        callbackAddLinks(tempList)
    }

    const callbackOpenDetail = () => { setisopenDetail(true) }

    const hideDetail = (isFromOpenBrowser, isFromOpenOAURLBrowser, detailItem, index) => {
        setisopenDetail(false)
        checkOAEventCount();
        if (isFromOpenBrowser && detailItem.landingPageUrl) {
            analyticsProvider.logOAevents(staticConfig.OPEN, detailItem);
            RefinerProvider.TrackEvent("RecommendedContentOpened")
            if (!varProvider.openAccesssEventCountArr?.includes(detailItem.id)) {
                varProvider.openAccesssEventCount++;
            }
            analyticsProvider.openAccessPostHogEvent(detailItem, index, false, staticConfig.HTML, "");
            navigation.navigate("BrowserView", { url: detailItem.landingPageUrl, isHome: true, "callbackAddLink": callbackAddLink, "refScreen": screenNames.Home, callbackOpenDetail });
        } else if (isFromOpenOAURLBrowser) {
            const OAurl = detailItem.fullDocument && JSON.parse(detailItem.fullDocument)?.open_access?.oa_url;
            if (OAurl) {
                analyticsProvider.logOAevents(staticConfig.OPEN, detailItem);
                RefinerProvider.TrackEvent("RecommendedContentOpened")
                if (!varProvider.openAccesssEventCountArr?.includes(detailItem.id)) {
                    varProvider.openAccesssEventCount++;
                }
                analyticsProvider.openAccessPostHogEvent(detailItem, index, false, staticConfig.HTML, "");
                navigation.navigate("BrowserView", { url: OAurl, isHome: true, "callbackAddLink": callbackAddLink, "refScreen": screenNames.Home, callbackOpenDetail });
            }
        }
    };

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

    return (
        <View style={[showError && styles.errorOpacity, styles.mainContainer]}>
            <View style={[styles.rowCenter, styles.oaHeader]}>
                <Text style={[CommonFontStyles.header1_bold, styles.foolterTitle]}>
                    {translate("OA_RECOMMENDATIONS")}
                </Text>
                <View style={[styles.lockView, !isConnected && { opacity: 0.5 }]}>
                    <GradientText angle={180} colors={[EStyleSheet.value("$openAccessLockIcon1"), EStyleSheet.value("$openAccessLockIcon2")]} style={styles.lockIcon}>
                        <CustomIcon style={styles.betaLockIcon} name="icon-oa-line" />
                    </GradientText>
                    <View style={styles.pipview} />
                    <Text style={[CommonFontStyles.header1_bold, styles.betaTxt]}>
                        {translate("BETA")}
                    </Text>
                </View>
            </View>
            <FlatList
                ref={listRef}
                bounces={false}
                showsHorizontalScrollIndicator={false}
                pagingEnabled={true}
                snapToInterval={snapIntervalHorizontal}  // Scroll one item at a time
                decelerationRate={"fast"}
                data={showError ? [] : openAccessList}
                numColumns={scroll == 'VERTICAL' && itemInOneRow}
                key={scroll == 'VERTICAL' && itemInOneRow}
                horizontal={true}
                renderItem={renderItem}
                ListEmptyComponent={_renderEmptyItem}
                keyExtractor={(item, index) => item.id + String(index)}
                scrollEnabled={true}
                contentContainerStyle={[styles.contentContainerStyle]}
            />
        </View >
    )
}

const htmlViewStyles = EStyleSheet.create({
    p: {
        ...CommonFontStyles.subTitle2_medium,
        color: '$text4',
        textAlign: 'center',
        marginTop: moderateScale(2),
        marginHorizontal: moderateScale(10),
    },
    a: {
        ...CommonFontStyles.header1_bold,
        color: "$openAccessLink",
        textAlign: 'center',
        fontSize: moderateScale(12, .3)
    },
})

export default React.memo(OpenAccessListUniversalWidget, (prevProps, nextProps) => {
    // Memoize props to avoid re-renders if props haven't changed
    return prevProps.isConnected === nextProps.isConnected;
});
