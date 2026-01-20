import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import BottomSheet from "@gorhom/bottom-sheet";
import { moderateScale } from '../utils/Scaling';
import EStyleSheet from 'react-native-extended-stylesheet';
import { Image, Platform, Pressable, Text, View } from 'react-native';
import { CommonFontStyles } from '../fonts';
import AppButton from './UtilsButton/AppButton';
import { translate } from '../locales/i18n';
import imageJson from '../config/imageJson';
import BrowserOrderDetail from './MyOrderComponent/BrowserOrderDetail';
import * as MyOrderUtils from '../utils/MyOrderUtils'
import * as homeProvider from '../utils/HomeProvider'
import * as conProvider from '../utils/ConProvider'
import * as varProvider from '../utils/VarProvider'
import { StackActions, useNavigation } from '@react-navigation/native';
import { isTablet } from 'react-native-device-info';
import Orientation from 'react-native-orientation-locker';
import * as toastProvider from "../utils/ToastProvider";
import screenNames from '../config/screenNames';
import { Fade, Placeholder, PlaceholderLine } from 'rn-placeholder';
import * as connection from '../utils/Connection';
import * as analyticsProvider from "../utils/AnalyticsProvider";
import staticConfig from '../config/staticConfig';

const OrderReprintBottomSheet = ({ closeCallback, itemDetail, _isError }) => {
    const bottomRef = useRef(null);
    const [openDetailVisible, setopenDetailVisible] = useState(false);
    const navigation = useNavigation();
    const [orientation, setOrientation] = useState(Orientation.getInitialOrientation());
    const snapPoints = useMemo(() => Platform.OS === 'android' ? ['19%'] : ['20%']);
    const [checkStatus, setCheckStatus] = useState(false);
    const [showDownload, setShowDownload] = useState(false);
    const [orderState, setOrderState] = useState(null);
    const [dataLoaded, setDataLoaded] = useState(false);
    const [isError, setIsError] = useState(false);
    const [ppaOrderId, setPPAOrderId] = useState();
    const [totalPrice, setTotalPrice] = useState()
    const title = itemDetail['title'][0];
    const journal = itemDetail['container-title'][0];
    const year = parseInt(itemDetail['issued']["date-parts"][0][0]);
    const DOI = itemDetail['DOI'];
    const totalPage = itemDetail['page'];
    const ISSN = itemDetail['ISSN'][0];
    const allRequredFieldExist = year && DOI && ISSN ? true : false;

    const openCloseDetail = useCallback((value, detailOrderState) => {
        setopenDetailVisible(value);
        if (!value && detailOrderState !== orderState) {
            setDataLoaded(false);
            checkPriceEstimateAPI();
        }
    }, [orderState])

    useEffect(() => {
        Orientation.getDeviceOrientation((orientationState) => {
            setOrientation(orientationState);
        })
        checkPriceEstimateAPI();
    }, [])


    function showError() {
        let props = {
            IsBottomOffset: true,
            type1: toastProvider.TOAST_ERROR,
            title1: translate('ARTICLE_ORDER_ERROR'),
        };
        toastProvider.show(props);
    }

    const getStatus = () => {
        let tempStatus = ""
        if (orderState == null) {
            tempStatus = translate("ORDER")
        } else {
            if (showDownload || orderState == staticConfig.SUCCESS || orderState === staticConfig.APPROVED) {
                tempStatus = translate("DOWNLOAD_ORDER")
            } else if (orderState === staticConfig.REQUEST || orderState === staticConfig.REJECTED) {
                tempStatus = translate("REQUESTPPA")
            } else {
                tempStatus = translate("CHECK_STATUS")
            }
        }
        return tempStatus;
    }

    function checkPriceEstimateAPI(_checkOrderStatus) {
        if (allRequredFieldExist) {
            const pageDifference = totalPage ? (totalPage?.split('-')[1] - totalPage?.split('-')[0]) + 1 : null;
            let tempJson = {
                issn: ISSN,
                doi: DOI,
                year: year,
                totalPages: pageDifference,
                priceTypeId: 1
            }
            setCheckStatus(true)
            // console.log('tempJson', tempJson);
            conProvider.getPriceEstimatePPAGraph(tempJson)
                .then((data) => {
                    // console.log('getPriceEstimatePPAGraph', data);
                    setCheckStatus(false)
                    setDataLoaded(true);
                    if (data != null) {
                        if (!data.orderState && data.overPriceCap) {
                            setOrderState(staticConfig.REQUEST);
                        } else {
                            setOrderState(data.orderState);
                        }
                        setPPAOrderId(data.ppaOrderId);
                        if (data.priceEstimate) {
                            if (data.priceEstimate.copyrightCharge > -1 && data.priceEstimate.serviceCharge > -1) {
                                setTotalPrice(
                                    parseFloat(data.priceEstimate.copyrightCharge) +
                                    parseFloat(data.priceEstimate.serviceCharge)
                                );
                            } else if (data.priceEstimate.serviceCharge < 0) {
                                showError()
                            } else if (data.priceEstimate.serviceCharge > -1 && data.priceEstimate.copyrightCharge < 0) {
                                setTotalPrice();
                            }
                        } else {
                            showError()
                            setTotalPrice();
                        }
                    } else {
                        setIsError(true)
                        showError()
                        setTotalPrice();
                    }
                    if (_checkOrderStatus) {
                        checkOrderStatus()
                    }
                })
                .catch(() => {
                    setDataLoaded(true)
                    setIsError(true)
                    _isError()
                    setCheckStatus(false)
                });
        } else {
            showError()
            setIsError(true)
            setDataLoaded(true);
            setCheckStatus(false);
            _isError()
        }
    }

    function openAddTag(url, title) {
        navigation.navigate('AddTagMoveToSaveArticle', {
            "displayType": "saveToCol",
            "isSaved": true,
            "collectionText": title,
            "showDefaultCol": true,
            "orientation": isTablet() ? orientation : "PORTRAIT",
            "url": url,
            'article': { tagList: [] },
            "callbackCollection": callbackCollection.bind(this),
            "openMoveToSavedCollection": openMoveToSavedCollection.bind(this),
            "refScreen": screenNames.BrowserView
        });
    }
    const callbackCollection = (colItem) => {
        if (colItem) {
            varProvider.savedInCollectionDetails = {
                "savedInCollectionName": colItem.title,
                "savedInCollectionId": colItem.id
            }
        }
    }

    const openMoveToSavedCollection = () => {
        varProvider.selectedCollectionName = varProvider.savedInCollectionDetails["savedInCollectionName"];
        varProvider.selectedCollectionId = varProvider.savedInCollectionDetails["savedInCollectionId"];
        varProvider.isCollectionTabChanged = true;
        varProvider.fromBroswerView = false;
        varProvider.activeScreen = screenNames.Collections;
        navigation.dispatch(StackActions.popToTop());
        navigation.navigate('Collections')
        varProvider.activeTabIndex = 2
    }
    const openAddTagSaveArticle = (pdfUrl, title) => {
        homeProvider.sendSignalToHomeOrCollection(true);
        openAddTag(pdfUrl, title)
    }


    function checkOrderStatus() {
        if (connection.isConnectedFun()) {
            if (isError || !allRequredFieldExist) {
                showError()
            } else {
                if (orderState == null) {
                    openCloseDetail(true)
                } else {
                    setCheckStatus(true)
                    conProvider.checkOrderStatusGraph(ppaOrderId).then((response) => {
                        setCheckStatus(false)
                        setDataLoaded(true)
                        // console.log('response.data', response.data);
                        let formSubmissionStatus = response.data?.ppaOrder?.ServiceFormSubmission[0]?.status;
                        if (response.data == null) {
                            let props = {
                                IsBottomOffset: true,
                                type1: toastProvider.TOAST_ERROR,
                                title1: response.msg,
                            };
                            toastProvider.show(props);
                        } else if (response.data != null && response.data.status == "NOT_READY") {

                            let props;
                            if (formSubmissionStatus === staticConfig.PENDING) {
                                props = {
                                    IsBottomOffset: true,
                                    type1: toastProvider.TOAST_INFO,
                                    title1: translate("PENDING_FOR_APPROVAL_TOAST_MSG2"),
                                };
                            } else if (formSubmissionStatus === staticConfig.REJECTED) {
                                props = {
                                    IsBottomOffset: true,
                                    type1: toastProvider.TOAST_INFO,
                                    title1: translate("REQUEST_PPA_REJECTEFD"),
                                };
                                setOrderState(staticConfig.REQUEST)
                            } else if (formSubmissionStatus === staticConfig.APPROVED) {
                                props = {
                                    IsBottomOffset: true,
                                    type1: toastProvider.TOAST_INFO,
                                    title1: translate("ORDER_PROCESS"),
                                };
                                setOrderState(staticConfig.PENDING)
                                setFormSubmission({ status: staticConfig.APPROVED })
                            } else {
                                props = {
                                    IsBottomOffset: true,
                                    type1: toastProvider.TOAST_INFO,
                                    title1: translate("ORDER_PROCESS"),
                                };
                            }
                            toastProvider.show(props);
                        } else if (response.data != null && response.data.status == "READY") {
                            setShowDownload(true);
                            if (formSubmissionStatus === staticConfig.APPROVED) {
                                setOrderState(staticConfig.SUCCESS)
                                setFormSubmission({ status: staticConfig.APPROVED })
                            }
                            if (showDownload || orderState == staticConfig.SUCCESS || orderState === staticConfig.APPROVED) {
                                MyOrderUtils.downloadPdf(response.data.pdfUrl, title, DOI, true).then(() => {
                                    setTimeout(() => {
                                        openAddTagSaveArticle(response.data.pdfUrl, title);
                                        // goBack();
                                    }, 2000);
                                    analyticsProvider.downloadArticlePostHogEvent(true, journal, title)
                                }).catch(() => {
                                    let props = {
                                        IsBottomOffset: true,
                                        type1: toastProvider.TOAST_ERROR,
                                        title1: translate("PDF_FAILED")
                                    }
                                    toastProvider.show(props);
                                });
                            }

                        }
                    }).catch((result) => {
                        showError()
                        setDataLoaded(true)
                        setCheckStatus(false)
                        if (orderState == staticConfig.SUCCESS || orderState === staticConfig.APPROVED) {
                            analyticsProvider.downloadArticlePostHogEvent(false, journal, title, result["data"]["orderDownloadPPA"]["msg"], result["data"]["orderDownloadPPA"]["msgId"])
                        }
                    })
                }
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
    const onPressOrder = () => {
        if (orderState === null || orderState === staticConfig.REQUEST) {
            openCloseDetail(true)
        } else {
            checkPriceEstimateAPI(true);
        }
    }

    const articleDetailPricePlaceholder = () => {
        const placeholderItems = Array.from({ length: 2 }, (_, index) => (
            <View key={index} style={styles.placeHolderFeeView}>
                <PlaceholderLine
                    style={styles.feeTitlePlaceholderView}
                    noMargin={true}
                    color={EStyleSheet.value('$bg02')} />
                <PlaceholderLine
                    style={styles.feeTitleValPlaceholderView}
                    noMargin={true}
                    color={EStyleSheet.value('$bg02')} />
            </View>
        ));

        return (
            <Placeholder Animation={Fade}>
                {placeholderItems}
            </Placeholder>
        )
    }
    return (
        <>
            <BottomSheet
                ref={bottomRef}
                index={0}
                snapPoints={snapPoints}
                onClose={() => closeCallback()}
                enableDynamicSizing={false}
                handleComponent={null}
                style={styles.shadow}
                backgroundStyle={styles.backgroundStyle}>
                <Pressable onPress={() => openCloseDetail(true)} style={styles.detailView}>
                    <Image
                        style={styles.contentRemoteImage}
                        source={imageJson.placeholder_logo}
                        resizeMode={'cover'}
                    />
                    {
                        (dataLoaded && orderState !== null && orderState !== staticConfig.REQUEST) &&
                        <View style={styles.flex}>
                            <Text style={[CommonFontStyles.header1_bold, styles.articleTitle]}>{translate("ORDER_DETAILS") + ": "}</Text>
                            <View style={styles.rowCenter}>
                                <Text style={[CommonFontStyles.subTitle1_bold, styles.statusTitle]}>{translate("STATUS") + ": "}</Text>
                                {
                                    <Text style={[CommonFontStyles.subTitle1_bold, {
                                        color: MyOrderUtils.renderOrderStatusColor(orderState)
                                    }]}>{MyOrderUtils.renderOrderStatus(orderState === staticConfig.REQUESTED ? staticConfig.PENDING : orderState)}</Text>
                                }
                            </View>
                        </View>
                    }
                    {
                        ((dataLoaded && orderState === null) || (dataLoaded && orderState === staticConfig.REQUEST)) &&
                        <View style={styles.flex}>
                            <Text style={[CommonFontStyles.subTitle1_bold, styles.articleTitle]}>{translate("PLACE_ORDER_VIA_MYLOFT")}</Text>
                            {
                                ((orderState == null && allRequredFieldExist) || (orderState === staticConfig.REQUEST && allRequredFieldExist)) &&
                                    totalPrice >= 0 ?
                                    <Text style={[CommonFontStyles.subTitle1_bold, styles.articleFeeTitle]}>{translate("ARTICLE_FEE") + ": "} {'\u0024'}{parseFloat(totalPrice.toFixed(2))}</Text>
                                    :
                                    <Text style={[CommonFontStyles.subTitle1_bold, styles.articleFeeTitle]}>{translate("ARTICLE_FEE") + ": "}{translate("PPA_PRICE_NA")} </Text>
                            }
                        </View>
                    }
                    {
                        dataLoaded && orderState !== staticConfig.FAILED && orderState != staticConfig.REJECTED &&
                        <AppButton
                            onPress={onPressOrder}
                            title={getStatus()}
                            textColor={EStyleSheet.value('$white')}
                            backgroundColor={EStyleSheet.value('$primary')}
                            paddingHorizontal={moderateScale(16)}
                            height={moderateScale(30)}
                        />
                    }
                    {!dataLoaded && articleDetailPricePlaceholder()}
                </Pressable>
            </BottomSheet>
            {
                openDetailVisible &&
                <BrowserOrderDetail
                    itemDetail={itemDetail}
                    closeCallback={(orderState) => openCloseDetail(false, orderState)}
                    openAddTagSaveArticle={openAddTagSaveArticle}
                />
            }
        </>
    )
}

const styles = EStyleSheet.create({
    flex: {
        flex: 1
    },
    contentRemoteImage: {
        width: moderateScale(44),
        height: moderateScale(44),
        borderRadius: moderateScale(4),
        borderWidth: 0.5,
        borderColor: '$stroke1'
    },
    backgroundStyle: {
        backgroundColor: '$white',
        elevation: 20,
        shadowColor: '$shadow1',
        shadowOffset: {
            width: 0,
            height: 10,
        },
        shadowOpacity: 0.51,
        shadowRadius: 13.16,
    },
    articleTitle: {
        marginHorizontal: moderateScale(8),
        color: "$text1",
    },
    articleFeeTitle: {
        marginTop: moderateScale(4),
        marginHorizontal: moderateScale(8),
        color: "$membershipstatus4",
    },
    statusTitle: {
        marginStart: moderateScale(8),
        color: "$text1",
    },
    rowCenter: {
        alignItems: 'center',
        flexDirection: "row",
    },
    placeHolderFeeView: {
        flexDirection: 'row',
        alignItems: 'center',
        maxHeight: (moderateScale(38) * 5),
        marginTop: moderateScale(8),
        marginHorizontal: moderateScale(16),
        width: '50%'
    },
    feeTitlePlaceholderView: {
        width: moderateScale(60),
        height: moderateScale(12),
        marginStart: moderateScale(8)
    },
    feeTitleValPlaceholderView: {
        height: moderateScale(12),
        marginStart: moderateScale(8)
    },
    detailView: {
        paddingVertical: moderateScale(10),
        flexDirection: 'row',
        alignItems: 'center',
        marginHorizontal: moderateScale(16)
    },
    shadow: {
        borderTopLeftRadius: moderateScale(20),
        borderTopRightRadius: moderateScale(20),
        shadowColor: '$shadow2',
        shadowOffset: {
            width: 0,
            height: 5,
        },
        shadowOpacity: 0.36,
        shadowRadius: 6.68,
        elevation: 11,
        backgroundColor: '$white',
    }
})

export default React.memo(OrderReprintBottomSheet, (prevProps, nextProps) => {
    // Memoize props to avoid re-renders if props haven't changed
    return (
        prevProps.itemDetail === nextProps.itemDetail
    );
});