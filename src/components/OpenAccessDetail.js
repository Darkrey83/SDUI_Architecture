import { View, Text, useWindowDimensions, Pressable, AppState, Platform, StatusBar } from 'react-native'
import React, { useRef, useState, useEffect, useCallback } from 'react'
import { CommonFontStyles } from '../fonts'
import BottomSheet, { BottomSheetBackdrop, BottomSheetScrollView, TouchableOpacity } from '@gorhom/bottom-sheet'
import { translate } from '../locales/i18n';
import { moderateScale } from '../utils/Scaling';
import Toast from 'react-native-toast-message';
import * as toastProvider from "../utils/ToastProvider";
import { Portal } from '@gorhom/portal';
import FastImage from 'react-native-fast-image';
import imageJson from '../config/imageJson';
import CustomIcon from './CustomIcon';
import * as OpenAccessUtil from '../utils/OpenAccessUtil';
import styles from '../styles/OpenAccessDetail';
import * as analyticsProvider from '../utils/AnalyticsProvider';
import * as connection from '../utils/Connection';
import staticConfig from '../config/staticConfig';
import PropTypes from 'prop-types';
import Animated, { useSharedValue, useAnimatedStyle, withTiming } from 'react-native-reanimated';
import * as varProvider from '../utils/VarProvider';
import OnBoardingGuide, { mixColors } from './OnBoardingGuide';
import Tooltip from 'react-native-walkthrough-tooltip';
import EStyleSheet from 'react-native-extended-stylesheet';
import { decode } from 'html-entities';
import moment from 'moment';
import Citation from './Citation';

let isOAStatusGuideClicked = false;
const OpenAccessDetail = ({ closeCallback, detailItem, clickedIndex, openAddTagSaveArticle, showLikeView, index, searchText }) => {
    const bottomRef = useRef(null);
    const [isExpanded, setIsExpanded] = useState(false);
    const [isOAStatusGuide, setIsOAStatusGuide] = useState(false);
    const [isFromOpenBrowser, setIsFromOpenBrowser] = useState(false)
    const [isFromOpenOAURLBrowser, setIsFromOAURLOpenBrowser] = useState(false)
    const [numberOfLines, setNumberOfLines] = useState(0);
    const [isLiked, setIsLiked] = useState();
    const { height, width } = useWindowDimensions();
    const [likeView, setLikeView] = useState(showLikeView);
    const OAStatus = detailItem.fullDocument && JSON.parse(detailItem.fullDocument)?.open_access?.oa_status;
    const [citeExpanded, setCiteExpanded] = useState(false);

    const anyRepositoryFullTextAvailable = JSON.parse(detailItem.fullDocument)?.open_access?.hasOwnProperty('any_repository_has_fulltext');
    const openInBrowserShow = JSON.parse(detailItem.fullDocument)?.open_access?.any_repository_has_fulltext;
    const oaUrlAvailable = JSON.parse(detailItem.fullDocument)?.open_access?.hasOwnProperty('oa_url');
    const oaUrl = JSON.parse(detailItem.fullDocument)?.open_access?.oa_url;
    const DOI = JSON.parse(detailItem.fullDocument)?.doi;
    // console.log('detail:==>', OAStatus, openInBrowserShow, anyRepositoryFullTextAvailable);

    // Animation values
    const translateY = useSharedValue(height);
    const opacity = useSharedValue(0);

    useEffect(() => {
        if (likeView) {
            translateY.value = withTiming(0, { duration: 800 });
            opacity.value = withTiming(1, { duration: 800 });
        } else {
            translateY.value = withTiming(height, { duration: 800 });
            opacity.value = withTiming(0, { duration: 800 });
        }
    }, [likeView]);

    useEffect(() => {
        const appStateListener = AppState.addEventListener('change', handleChange);
        return () => {
            appStateListener?.remove();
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

    const animatedStyle = useAnimatedStyle(() => {
        return {
            transform: [{ translateY: translateY.value }],
            opacity: opacity.value,
        };
    });


    function goBack() {
        bottomRef?.current?.close();
    }

    const prepareAbstract = () => {
        if (detailItem.fullDocument) {
            const titleObj = JSON.parse(detailItem.fullDocument)?.abstract_inverted_index;
            const titleKey = Object.keys(titleObj);
            const titleArr = Array(titleKey?.length).fill('');
            for (let key of titleKey) {
                for (let index of titleObj[key]) {
                    titleArr[index] = key;
                }
            }
            return titleArr.join(' ');
        }
        return '';
    }

    const handleTextLayout = (event) => {
        setNumberOfLines(event.nativeEvent.lines.length);
    };

    const openBrowser = () => {
        if (connection.isConnectedFun()) {
            goBack();
            setIsFromOpenBrowser(true)
        } else {
            let props = {
                type1: toastProvider.TOAST_ERROR,
                title1: translate("PLEASE_CONNECT")
            }
            toastProvider.show(props);
        }
    }

    const openOAUrlBrowser = () => {
        if (connection.isConnectedFun()) {
            goBack();
            setIsFromOAURLOpenBrowser(true)
        } else {
            let props = {
                type1: toastProvider.TOAST_ERROR,
                title1: translate("PLEASE_CONNECT")
            }
            toastProvider.show(props);
        }
    }
    const checkIfOAUrlExist = () => {
        if (connection.isConnectedFun()) {
            if (oaUrlAvailable && oaUrl) {
                openOAUrlBrowser()
            } else {
                openBrowser()
            }
        } else {
            let props = {
                type1: toastProvider.TOAST_ERROR,
                title1: translate("PLEASE_CONNECT")
            }
            toastProvider.show(props);
        }
    }

    const favFun = (type, flag, isFromToolTip) => {
        if (connection.isConnectedFun()) {
            setIsLiked(flag);
            analyticsProvider.logOAevents(type, detailItem);
            let sendType = type == staticConfig.LIKE ? "Like" : "Dislike";
            analyticsProvider.openAccessActionPostHogEvent(detailItem, sendType, likeView)
            if (!varProvider.openAccesssEventCountArr?.includes(detailItem.id)) {
                varProvider.openAccesssEventCountArr?.push(detailItem.id)
                varProvider.openAccesssEventCount = 0;
            }
            if (isFromToolTip) {
                setLikeView(false)
            }
        } else {
            let props = {
                type1: toastProvider.TOAST_ERROR,
                title1: translate("PLEASE_CONNECT")
            }
            toastProvider.show(props);
        }
    }

    const downloadPDF = () => {
        if (connection.isConnectedFun()) {
            goBack();
            openAddTagSaveArticle(detailItem, index);
        } else {
            let props = {
                type1: toastProvider.TOAST_ERROR,
                title1: translate("PLEASE_CONNECT")
            }
            toastProvider.show(props);
        }
    }
    const showGuide = useCallback((value) => {
        isOAStatusGuideClicked = value;
        setIsOAStatusGuide(value)
    }, [])

    const renderOtherStatus = () => {
        return (
            <>
                <TouchableOpacity activeOpacity={0.8} onPress={openBrowser} style={[styles.openInBrowserPdfView, styles.row]}>
                    <Text style={[CommonFontStyles.header1_bold, styles.openInPdfText]}>
                        {translate("OPEN_IN_BROWSER")}
                    </Text>
                    <CustomIcon size={moderateScale(10)} style={styles.openInIcon} name={"icon-export-line"} />
                </TouchableOpacity>
                {
                    detailItem.pdfUrl ?
                        <TouchableOpacity activeOpacity={0.8} onPress={downloadPDF} style={[styles.openInBrowserPdfView2, styles.row]}>
                            <CustomIcon size={moderateScale(12)} style={styles.downloadOpenInIcon} name={"icon-pdf-line"} />
                        </TouchableOpacity>
                        : null
                }
            </>
        )
    }
    const renderGreen = () => {
        return (
            anyRepositoryFullTextAvailable && openInBrowserShow != null ?
                openInBrowserShow === true ?
                    <>
                        <TouchableOpacity activeOpacity={0.8} onPress={checkIfOAUrlExist} style={[styles.openInBrowserPdfView, styles.row]}>
                            <Text style={[CommonFontStyles.header1_bold, styles.openInPdfText]}>
                                {translate("OPEN_IN_BROWSER")}
                            </Text>
                            <CustomIcon size={moderateScale(10)} style={styles.openInIcon} name={"icon-export-line"} />
                        </TouchableOpacity>
                        {oaUrlAvailable && oaUrl ? <TouchableOpacity activeOpacity={0.8} onPress={openBrowser} style={[styles.openInBrowserPdfView2, styles.row]}>
                            <CustomIcon size={moderateScale(12)} style={styles.downloadOpenInIcon} name={"icon-publisher-link-line"} />
                        </TouchableOpacity> : null}
                        {
                            detailItem.pdfUrl ?
                                <TouchableOpacity activeOpacity={0.8} onPress={downloadPDF} style={[styles.openInBrowserPdfView2, styles.row]}>
                                    <CustomIcon size={moderateScale(12)} style={styles.downloadOpenInIcon} name={"icon-pdf-line"} />
                                </TouchableOpacity>
                                : null
                        }
                    </>
                    :
                    <>
                        <TouchableOpacity activeOpacity={0.8} onPress={openBrowser} style={[styles.openInBrowserPdfView2, styles.row]}>
                            <CustomIcon size={moderateScale(12)} style={styles.downloadOpenInIcon} name={"icon-publisher-link-line"} />
                        </TouchableOpacity>
                        {
                            detailItem.pdfUrl ?
                                <TouchableOpacity activeOpacity={0.8} onPress={downloadPDF} style={[styles.openInBrowserPdfView2, styles.row]}>
                                    <CustomIcon size={moderateScale(12)} style={styles.downloadOpenInIcon} name={"icon-pdf-line"} />
                                </TouchableOpacity>
                                : null
                        }
                    </>
                :
                renderOtherStatus()
        )
    }

    const citeExpandedFun = useCallback(() => {
        setCiteExpanded(prev => !prev)
    }, []);

    return (
        <Portal>
            <BottomSheet
                ref={bottomRef}
                enableDynamicSizing
                onClose={() => closeCallback(isFromOpenBrowser, isFromOpenOAURLBrowser, detailItem, index)}
                enablePanDownToClose
                maxDynamicContentSize={height - moderateScale(70)}
                handleIndicatorStyle={styles.handleIndicatorStyle}
                backdropComponent={(backdropProps) => (
                    <BottomSheetBackdrop {...backdropProps}
                        pressBehavior={"collapse"}
                        onPress={() => goBack()}
                        opacity={0.5} appearsOnIndex={0} disappearsOnIndex={-1} />)}>
                <BottomSheetScrollView scrollEnabled={true} contentContainerStyle={[styles.popupMenu]} enableFooterMarginAdjustment>
                    <View style={styles.paddingHorizontal}>
                        <View style={styles.row}>
                            <View style={styles.contentImageOuterView}>
                                <FastImage
                                    defaultSource={imageJson["imageRectangleVertical" + clickedIndex]}
                                    style={styles.contentRemoteImage}
                                    source={(typeof (detailItem.imgUrl) == "string") && detailItem.imgUrl ? { uri: detailItem.imgUrl, priority: FastImage.priority.high } : imageJson["imageRectangleVertical" + clickedIndex]}
                                    resizeMode={FastImage.resizeMode.stretch}
                                />
                            </View>
                            <View style={styles.flex}>
                                <View style={styles.rowInstView}>
                                    {
                                        detailItem.instituteRecommended &&
                                        <View style={styles.instituteRecTxtBg1}>
                                            <CustomIcon size={moderateScale(12)} style={styles.primaryIcon} name={"icon-institute-line"} />
                                            <Text style={[CommonFontStyles.header1_bold, styles.instituteRecTxt]}>  {translate("INSTITUTE_RECOMMENDED")}</Text>
                                        </View>
                                    }
                                    {
                                        OAStatus ?
                                            <Pressable onPress={() => showGuide(true)} style={[styles.instituteRecTxtBg2,
                                            !detailItem.instituteRecommended && styles.instituteRecOAMargin,
                                            { backgroundColor: OpenAccessUtil.getStatusBgColor(OAStatus) }]}>
                                                <Text style={[CommonFontStyles.header1_bold, styles.status1Txt, detailItem.instituteRecommended && styles.status3Txt]}>
                                                    {translate("OA_STATUS") + ": "} </Text>
                                                <Text style={[CommonFontStyles.header1_bold, styles.status2Txt, detailItem.instituteRecommended && styles.status3Txt, {
                                                    color: OpenAccessUtil.getStatusColor(OAStatus)
                                                }]}>{OpenAccessUtil.capitalizeFirstLetter(OAStatus)}</Text>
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
                                                        padding: 0, borderRadius: moderateScale(12),
                                                        width: width - 16,
                                                        left: -16,
                                                        backgroundColor: mixColors(EStyleSheet.value("$secondary"), "#00000010", 0.5),
                                                    }}
                                                    childContentSpacing={6}
                                                    arrowSize={styles.arrowSizeStyle}
                                                    arrowStyle={{ marginStart: detailItem.instituteRecommended ? moderateScale(16) : moderateScale(4) }}
                                                    content={
                                                        <OnBoardingGuide onClick={() => { }}
                                                            title={translate("OA_STATUS") + ": " + OpenAccessUtil.capitalizeFirstLetter(OAStatus)}
                                                            subtitle={OpenAccessUtil.getStatusGuideText(OAStatus)}
                                                        />
                                                    }
                                                    placement="bottom"
                                                    onClose={() => { showGuide(false) }}>
                                                    <CustomIcon style={[styles.infoIconMargin, { color: OpenAccessUtil.getStatusColor(OAStatus) }]} size={moderateScale(12)} name={"icon-info-line"} />
                                                </Tooltip>
                                            </Pressable>
                                            : null}
                                </View>
                                <Text numberOfLines={4} style={[CommonFontStyles.header1_bold, styles.mainTitle]}>
                                    {decode(detailItem.title).replace(/<\/[^>]+(>|$)/g, "")}
                                </Text>
                            </View>
                        </View>
                        <View style={[styles.likeView, styles.row]}>
                            <View style={styles.row}>
                                {
                                    OAStatus === "green" ?
                                        renderGreen()
                                        :
                                        renderOtherStatus()
                                }
                            </View>
                            <View style={styles.row}>
                                <TouchableOpacity disabled={isLiked == true} activeOpacity={0.8} style={[styles.likeDisLikeBg1, styles.row]}
                                    onPress={() => favFun(staticConfig.LIKE, true)}>
                                    <CustomIcon size={moderateScale(14)} style={styles.primaryIcon} name={isLiked == true ? "icon-like-fill" : "icon-thumb-up"} />
                                </TouchableOpacity>
                                <TouchableOpacity disabled={isLiked == false} activeOpacity={0.8} style={styles.likeDisLikeBg2}
                                    onPress={() => favFun(staticConfig.DISLIKE, false)}>
                                    <CustomIcon size={moderateScale(14)} style={styles.disLikeIcon} name={isLiked == false ? "icon-dislike-fill" : "icon-thumb-down"} />
                                </TouchableOpacity>
                            </View>
                        </View>
                    </View>
                    {
                        (prepareAbstract() || detailItem.publisher || detailItem.source_title || detailItem.author || (detailItem.subject && searchText?.length > 0)) &&
                        <View style={styles.separator} />
                    }
                    <View style={[styles.paddingHorizontal]}>
                        {
                            prepareAbstract() ?
                                <>
                                    <Text
                                        onTextLayout={handleTextLayout}
                                        numberOfLines={isExpanded ? undefined : 4}
                                        style={[CommonFontStyles.header1_bold, styles.title]}>
                                        {translate("ABSTRACT") + ": "}
                                        <Text numberOfLines={isExpanded ? undefined : 4} style={[CommonFontStyles.header3_regular, styles.detailTitle]}>
                                            {prepareAbstract()}
                                        </Text>
                                    </Text>
                                    {numberOfLines > 3 && (
                                        <TouchableOpacity activeOpacity={0.8} onPress={() => setIsExpanded(!isExpanded)}>
                                            <Text style={[CommonFontStyles.header1_bold, styles.showMoreLessText]}>
                                                {isExpanded ? translate("OPEN_ACCESS_LESS") : translate("OPEN_ACCESS_MORE")}
                                            </Text>
                                        </TouchableOpacity>
                                    )}
                                </>
                                : null
                        }

                        {detailItem.publication_date ?
                            <View style={styles.rowCenter}>
                                <Text style={[CommonFontStyles.header1_bold, styles.title, styles.commonMarginVertical]}>
                                    <CustomIcon size={moderateScale(14)} style={styles.instIcon} name={"icon-calendar-line-new"} />
                                    {" " + translate("OPEN_ACCESS_PUBLISHED_YEAR") + ": "}
                                    <Text style={[CommonFontStyles.header3_regular, styles.detailTitle]}>
                                        {moment(detailItem.publication_date).format('MMM, YYYY')}
                                    </Text>
                                </Text>
                            </View>
                            : null}
                        {detailItem.publisher ?
                            <View style={styles.rowCenter}>
                                <Text style={[CommonFontStyles.header1_bold, styles.title, styles.commonMarginVertical]}>
                                    <CustomIcon size={moderateScale(14)} style={styles.instIcon} name={"icon-publisher-line"} />
                                    {" " + translate("PUBLISHER") + ": "}
                                    <Text style={[CommonFontStyles.header3_regular, styles.detailTitle]}>
                                        {detailItem.publisher}
                                    </Text>
                                </Text>
                            </View>
                            : null}

                        {
                            detailItem.source_title && !detailItem.source_title.includes("Deleted Journal") ?
                                <View style={styles.rowCenter}>
                                    <Text style={[CommonFontStyles.header1_bold, styles.title, styles.commonMarginVertical]}>
                                        <CustomIcon size={moderateScale(14)} style={styles.instIcon} name={"icon-biblio-line"} />
                                        {" " + translate("BIBLIO_TITLE") + ": "}
                                        <Text style={[CommonFontStyles.header3_regular, styles.detailTitle]}>
                                            {detailItem.source_title}
                                        </Text>
                                    </Text>
                                </View>
                                : null
                        }

                        {detailItem.author ?
                            <View style={styles.rowCenter}>
                                <Text style={[CommonFontStyles.header1_bold, styles.title, styles.commonMarginVertical]}>
                                    <CustomIcon size={moderateScale(14)} style={styles.instIcon} name={"icon-author-line"} />
                                    {" " + translate("AUTHORS") + ": "}
                                    <Text style={[CommonFontStyles.header3_regular, styles.detailTitle]}>
                                        {detailItem.author}
                                    </Text>
                                </Text>
                            </View>
                            : null}

                        {detailItem.subject && searchText?.length > 0 ?
                            <View style={styles.rowCenter}>
                                <Text style={[CommonFontStyles.header1_bold, styles.title, styles.commonMarginVertical]}>
                                    <CustomIcon size={moderateScale(14)} style={styles.instIcon} name={"icon-types-line"} />
                                    {" " + translate("SUBJECT_INTEREST") + ": "}
                                    <Text style={[CommonFontStyles.header3_regular, styles.detailTitle]}>
                                        {detailItem.subject}
                                    </Text>
                                </Text>
                            </View>
                            : null}

                        {
                            likeView &&
                            <Animated.View style={[styles.shadowWrapper, animatedStyle]}>
                                <View style={styles.arrowDown2} />
                                <View style={styles.arrowDown} />
                                <View style={styles.backgroundMarkerView}>
                                    <Text style={[CommonFontStyles.header1_bold, styles.mainTitle]}>
                                        {translate("OPEN_ACCESS_ARTICLE_TOOLTIP_TITLE")}
                                    </Text>
                                    <Text style={[CommonFontStyles.header3_regular, styles.detailTitle]}>
                                        {translate("OPEN_ACCESS_ARTICLE_TOOLTIP_DESC")}
                                    </Text>

                                    <View style={[styles.row, styles.bottomLikedislikeMargin]}>
                                        <TouchableOpacity disabled={isLiked == true} activeOpacity={0.8} style={[styles.likeDisLikeBg1, styles.row]}
                                            onPress={() => favFun(staticConfig.LIKE, true, true)}>
                                            <Text style={[CommonFontStyles.header3_regular, styles.liketxt]}>
                                                {translate("OPEN_ACCESS_LIKE")}
                                            </Text>
                                            <CustomIcon size={moderateScale(14)} style={styles.primaryIcon} name={isLiked == true ? "icon-like-fill" : "icon-thumb-up"} />
                                        </TouchableOpacity>
                                        <TouchableOpacity disabled={isLiked == false} activeOpacity={0.8} style={[styles.likeDisLikeBg1, styles.row, { marginStart: moderateScale(10) }]}
                                            onPress={() => favFun(staticConfig.DISLIKE, false, true)}>
                                            <Text style={[CommonFontStyles.header3_regular, styles.disLikeTxt]}>
                                                {translate("OPEN_ACCESS_DISLIKE")}
                                            </Text>
                                            <CustomIcon size={moderateScale(14)} style={styles.disLikeIcon} name={isLiked == false ? "icon-dislike-fill" : "icon-thumb-down"} />
                                        </TouchableOpacity>
                                    </View>
                                </View>
                            </Animated.View>
                        }
                    </View>
                    {
                        DOI &&
                        <>
                            <View style={[styles.separator, likeView && styles.citationLikeSeperator]} />
                            <TouchableOpacity onPress={citeExpandedFun} activeOpacity={0.7} style={styles.rowCenterApproval}>
                                <View style={[styles.flex, styles.onlyRow]}>
                                    <CustomIcon
                                        style={[styles.iconArrow, styles.iconCite]}
                                        name={'icon-cite-fill'}
                                    />
                                    <Text style={[CommonFontStyles.header1_bold, styles.citeTxt]}>{translate("CITE")}</Text>
                                </View>
                                <CustomIcon
                                    style={styles.iconArrow}
                                    name={citeExpanded ? 'icon-up-line' : 'icon-down-line'}
                                />
                            </TouchableOpacity>
                        </>
                    }
                    {
                        citeExpanded &&
                        <Citation itemDetail={detailItem} DOI={DOI} />
                    }
                </BottomSheetScrollView>
                <Toast config={toastProvider.toastConfig} position="bottom" visibilityTime={2000} />
            </BottomSheet>
        </Portal >
    )
};

OpenAccessDetail.propTypes = {
    closeCallback: PropTypes.func,
    detailItem: PropTypes.object,
    openAddTagSaveArticle: PropTypes.func,
    clickedIndex: PropTypes.number,
    showLikeView: PropTypes.bool,
    index: PropTypes.number,
    searchText: PropTypes.string
};

export default React.memo(OpenAccessDetail);