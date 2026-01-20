import { View, Text, TouchableOpacity, Keyboard } from 'react-native'
import React, { useRef, useState, useEffect, useMemo, useCallback } from 'react'
import PropTypes from 'prop-types';
import { CommonFontStyles } from '../../fonts'
import BottomSheet, { BottomSheetBackdrop, BottomSheetScrollView } from '@gorhom/bottom-sheet'
import { translate } from '../../locales/i18n';
import EStyleSheet from 'react-native-extended-stylesheet';
import { moderateScale } from '../../utils/Scaling';
import { isTablet } from 'react-native-device-info';
import AppButton from '../UtilsButton/AppButton';
import Spinner from 'react-native-spinkit';
import * as conProvider from '../../utils/ConProvider';
import Toast from 'react-native-toast-message';
import * as toastProvider from "../../utils/ToastProvider";
import * as analyticsProvider from "../../utils/AnalyticsProvider";
import { Portal } from '@gorhom/portal';
import * as MyOrderUtils from '../../utils/MyOrderUtils'
import * as connection from '../../utils/Connection';
import RadioButton from 'radio-button-react-native';
import { Fade, Placeholder, PlaceholderLine, PlaceholderMedia } from 'rn-placeholder';
import BottomSheetTextBox from '../BottomSheetTextBox';
import staticConfig from '../../config/staticConfig';
import CustomIcon from '../CustomIcon';
import Citation from '../Citation';

const JournalDetail = ({ closeCallback, journalItemDetail, journalItem, openAddTagSaveArticle }) => {
    const bottomRef = useRef(null);
    const scrollViewRef = useRef(null);
    const snapPoints = useMemo(() => ["88%"], []);
    const [checkStatus, setCheckStatus] = useState(false);
    const [showDownload, setShowDownload] = useState(false);
    const [orderState, setOrderState] = useState(null);
    const [formSubmission, setFormSubmission] = useState(
        {
            status: "",
            reason: "",
        }
    );

    const [dataLoaded, setDataLoaded] = useState(false);
    const [ppaOrderId, setPPAOrderId] = useState();
    const [totalPrice, setTotalPrice] = useState();
    const [isError, setIsError] = useState(false);
    const [requestReasonTxt, setRequestReasonTxt] = useState("");
    const [estimateAPIdata, setestimateAPIdata] = useState();
    const [citeExpanded, setCiteExpanded] = useState(false);
    const [intendedItem, setintendedItem] = useState();
    const [intendedUseIdList, setintendedUseIdList] = useState(() => {
        const list = MyOrderUtils.intendedUseIdList();
        return list.map((item, index) => ({
            ...item,
            isSelected: index === 0,
        }));
    });
    const selectedIntendedUse = intendedUseIdList?.find(item => item.isSelected);

    function goBack() {
        bottomRef?.current?.close();
    }
    // console.log('journalDetail:-->', journalItemDetail);
    // console.log('journalItem:-->', journalItem);

    const publisher = journalItemDetail.publisher;
    const year = journalItemDetail.crContent_year;
    const DOI = journalItemDetail.crContent_doi;
    const totalPage = journalItemDetail.page;
    const ISSN = journalItemDetail.ISSN[0];
    const allRequredFieldExist = year && DOI && ISSN ? true : false;

    function checkPriceEstimateAPI() {
        if (allRequredFieldExist) {
            const pageDifference = totalPage ? (totalPage?.split('-')[1] - totalPage?.split('-')[0]) + 1 : null;
            let tempJson = {
                issn: ISSN,
                doi: DOI,
                year: parseInt(year),
                totalPages: pageDifference,
                priceTypeId: 1
            }
            setCheckStatus(true)
            // console.log('tempJson', tempJson);
            conProvider.getPriceEstimatePPAGraph(tempJson)
                .then((data) => {
                    // console.log('getPriceEstimatePPAGraph', JSON.stringify(data, null, 2));
                    if (!data.orderState && data.overPriceCap) {
                        setOrderState(staticConfig.REQUEST);
                    } else {
                        setOrderState(data.orderState);
                    }
                    setFormSubmission({ status: data.formSubmissionStatus, reason: data.formSubmissionUpdatedReason })
                    setPPAOrderId(data.ppaOrderId);
                    setestimateAPIdata(data);
                    const intendedUseIdListItem = MyOrderUtils.intendedUseIdList()?.find(item => item.id === data.intendedUseId);
                    if (intendedUseIdListItem) {
                        setintendedItem(intendedUseIdListItem)
                    }
                    setCheckStatus(false)
                    if (data != null) {
                        setDataLoaded(true);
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
                })
                .catch((error) => {
                    setIsError(true)
                    setCheckStatus(false)
                    setDataLoaded(true)
                    // console.log('getPriceEstimatePPAGraph error:-->', error);
                });
        } else {
            showError();
            setIsError(true)
            setDataLoaded(true);
            setCheckStatus(false)
        }
    }

    useEffect(() => {
        checkPriceEstimateAPI()
        const keyboardDidShowListener = Keyboard.addListener('keyboardDidShow', () => {
            scrollViewRef.current?.scrollToEnd({ animated: true }); // Scroll to the bottom when keyboard shows
        });

        return () => {
            keyboardDidShowListener.remove(); // Clean up the listener
        };
    }, [])

    function showError() {
        let props = {
            IsBottomOffset: true,
            type1: toastProvider.TOAST_ERROR,
            title1: translate('ARTICLE_ORDER_ERROR'),
        };
        toastProvider.show(props);
    }

    function placeOrderAPI() {
        let placeOrderInput;
        if (totalPrice == 0) {
            placeOrderInput = {
                "biblioTitle": journalItem.title,
                "doi": journalItemDetail.crContent_doi,
                "title": journalItemDetail.title,
                "intendedUseId": selectedIntendedUse.id,
            }
        } else {
            placeOrderInput = {
                "biblioTitle": journalItem.title,
                "doi": journalItemDetail.crContent_doi,
                "estimatedPrice": totalPrice,
                "title": journalItemDetail.title,
                "intendedUseId": selectedIntendedUse.id,
            }
        }
        if (requestReasonTxt && orderState === staticConfig.REQUEST) {
            placeOrderInput["requestReason"] = requestReasonTxt;
        }
        setCheckStatus(true)
        let isRequested = orderState === staticConfig.REQUEST ? true : false;
        conProvider.placeOrderGraph(placeOrderInput, journalItemDetail, isRequested)
            .then((data) => {
                // console.log('placeOrderGraph', data);
                setDataLoaded(true);
                setCheckStatus(false)
                setPPAOrderId(data.data.orderData.id);
                setOrderState(data.data.orderData.orderState);

                if (data.data.orderData.orderState === staticConfig.REQUESTED) {
                    setFormSubmission({ status: staticConfig.PENDING })
                }
                setestimateAPIdata({ ...data.data.orderData, requestReason: requestReasonTxt });
                const intendedUseIdListItem = MyOrderUtils.intendedUseIdList()?.find(item => item.id === data.data.orderData.intendedUseId);
                if (intendedUseIdListItem) {
                    setintendedItem(intendedUseIdListItem)
                }
                let props;
                if (data.data.orderData.orderState === staticConfig.REQUESTED) {
                    props = {
                        IsBottomOffset: true,
                        type1: toastProvider.TOAST_INFO,
                        title1: translate("ARTICLE_REQUEST_SUBMITTED_TOAST"),
                    };
                } else {
                    props = {
                        IsBottomOffset: true,
                        type1: toastProvider.TOAST_SUCCESS,
                        title1: translate("ORDER_PLACED_SUCCESSFULLY"),
                    };
                }
                toastProvider.show(props);
            })
            .catch((error) => {
                // console.log('error', error);
                let props;
                if (orderState === staticConfig.REQUEST) {
                    props = {
                        IsBottomOffset: true,
                        type1: toastProvider.TOAST_ERROR,
                        title1: translate("ARTICLE_REQUEST_SUBMIT_FAILED_TOAST"),
                    };
                } else {
                    props = {
                        IsBottomOffset: true,
                        type1: toastProvider.TOAST_ERROR,
                        title1: error.msg,
                    };
                }
                toastProvider.show(props);
                setDataLoaded(true);
                setCheckStatus(false)
                // console.log('placeOrderGraph error:-->', error);
            });
    }

    function checkOrderStatus() {
        if (connection.isConnectedFun()) {
            if (isError || !allRequredFieldExist) {
                showError()
            } else {
                if (orderState == null || orderState === staticConfig.REQUEST) {
                    placeOrderAPI()
                } else {
                    setCheckStatus(true)
                    conProvider.checkOrderStatusGraph(ppaOrderId).then((response) => {
                        // console.log('checkOrderStatusGraph', JSON.stringify(response, null, 2));
                        setCheckStatus(false)
                        setDataLoaded(true)
                        let formSubmissionStatus = response.data.ppaOrder.ServiceFormSubmission[0]?.status;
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
                            if (showDownload || orderState == staticConfig.SUCCESS || orderState == staticConfig.APPROVED) {
                                MyOrderUtils.downloadPdf(response.data.pdfUrl, journalItemDetail.title, journalItemDetail.crContent_doi, true).then(() => {
                                    setTimeout(() => {
                                        openAddTagSaveArticle(response.data.pdfUrl, journalItemDetail.title);
                                        goBack();
                                    }, 2000);
                                    analyticsProvider.downloadArticlePostHogEvent(true, journalItem.title, journalItemDetail.title)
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
                        setCheckStatus(false)
                        setDataLoaded(true)
                        if (orderState == staticConfig.SUCCESS || orderState == staticConfig.APPROVED) {
                            analyticsProvider.downloadArticlePostHogEvent(false, journalItem.title, journalItemDetail.title, result["data"]["orderDownloadPPA"]["msg"], result["data"]["orderDownloadPPA"]["msgId"])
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

    const selectRadioItem = (index) => {
        const updatedCheckData = intendedUseIdList.map((item, i) => ({
            ...item,
            isSelected: i === index,
        }));
        setintendedUseIdList(updatedCheckData);
    };

    const getStatus = () => {
        let tempStatus = ""
        if (orderState == null) {
            tempStatus = translate("BUY_ORDER")
        } else {
            if (showDownload || orderState == staticConfig.SUCCESS || orderState == staticConfig.APPROVED) {
                tempStatus = translate("DOWNLOAD_ORDER")
            } else if (orderState === staticConfig.REQUEST || orderState == staticConfig.REJECTED) {
                tempStatus = translate("REQUEST_ARTICLE_PPA")
            } else {
                tempStatus = translate("CHECK_STATUS")
            }
        }
        return tempStatus;
    }
    const renderPlaceHolder = () => {
        const placeholderItems = Array.from({ length: 1 }, (_, index) => (
            <View key={index} style={[styles.placeHolderRbView]}>
                <PlaceholderMedia
                    color={EStyleSheet.value("$bg02")}
                    style={styles.bulletpointView}
                />
                <View style={styles.flex}>
                    <PlaceholderLine style={styles.commonPlaceholderLineView} noMargin={true} color={EStyleSheet.value('$bg02')} />
                    <PlaceholderLine style={[styles.commonPlaceholderLineView, styles.commonPlaceholderLineMarginView]} noMargin={true} color={EStyleSheet.value('$bg02')} />
                    <PlaceholderLine style={[styles.commonPlaceholderLineView, styles.commonPlaceholderLineMarginView]} noMargin={true} color={EStyleSheet.value('$bg02')} />
                </View>

            </View>
        ));

        return (
            <Placeholder Animation={Fade}>
                {placeholderItems}
            </Placeholder>
        );
    };

    const articleDetailPricePlaceholder = () => {
        const placeholderItems = Array.from({ length: 3 }, (_, index) => (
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

    const renderStatusWiseDescriptions = () => {
        if (orderState === staticConfig.PENDING && formSubmission.status === staticConfig.APPROVED) {
            return (
                <>
                    <View style={styles.rowCenter}>
                        <Text style={[CommonFontStyles.subTitle2_italic, styles.titleApproval2Txt, { color: EStyleSheet.value("$membershipstatus2") }]}>
                            {translate("REQUEST_APPROVED_DOWNLOAD_ARTICLE_TXT") + "\n" + translate("REQUEST_APPROVED_DOWNLOAD_NOT_ACCESS_ARTICLE_DESC")}
                        </Text>
                    </View>
                </>
            )
        } else if (orderState === staticConfig.SUCCESS && formSubmission.status === staticConfig.APPROVED) {
            return (
                <>
                    <View style={styles.rowCenter}>
                        <Text style={[CommonFontStyles.subTitle2_italic, styles.titleApproval2Txt, { color: EStyleSheet.value("$membershipstatus1") }]}>
                            {translate("REQUEST_APPROVED_DOWNLOAD_ARTICLE_TXT") + "\n" + translate("REQUEST_APPROVED_DOWNLOAD_NOW")}
                        </Text>
                    </View>
                </>
            )
        } else if (orderState === staticConfig.REQUESTED && formSubmission.status === staticConfig.PENDING) {
            return (
                <>
                    <View style={styles.rowCenter}>
                        <Text style={[CommonFontStyles.subTitle2_italic, styles.titleApproval2Txt, { color: EStyleSheet.value("$membershipstatus2") }]}>
                            {translate("PENDING_APPROVAL_TITLE_TXT")}
                        </Text>
                    </View>
                </>
            )
        } else if (orderState === staticConfig.REJECTED || formSubmission.status === staticConfig.REJECTED) {
            return (
                <>
                    <View style={styles.rowCenter}>
                        <Text style={[CommonFontStyles.subTitle2_italic, styles.titleApproval2Txt, { color: EStyleSheet.value("$membershipstatus3") }]}>
                            {translate("REQUEST_REJECTED_TITLE_TXT")}
                        </Text>
                    </View>
                    <View style={styles.rowCenter}>
                        <Text style={[CommonFontStyles.header1_bold, styles.titleTxt]}>{translate("REASON_HEADER_TXT") + ": "}</Text>
                        <Text style={[CommonFontStyles.header1_bold, styles.detailsTxt]}>{formSubmission.reason}</Text>
                    </View>
                </>
            )
        } else if (orderState === staticConfig.FAILED || formSubmission.status === staticConfig.FAILED) {
            return (
                <>
                    <View style={styles.rowCenter}>
                        <Text style={[CommonFontStyles.subTitle2_italic, styles.titleApproval2Txt, { color: EStyleSheet.value("$membershipstatus3") }]}>
                            {translate("REQUEST_PPA_FAILED")}
                        </Text>
                    </View>
                </>
            )
        }
    }

    const citeExpandedFun = useCallback(() => {
        setCiteExpanded(prev => !prev)
    }, []);

    return (
        <Portal>
            <BottomSheet
                ref={bottomRef}
                snapPoints={snapPoints}
                handleIndicatorStyle={styles.handleIndicatorStyle}
                keyboardBlurBehavior='restore'
                android_keyboardInputMode={'adjustResize'}
                enableDynamicSizing={false}
                onClose={() => closeCallback()}
                backdropComponent={(backdropProps) => (
                    <BottomSheetBackdrop {...backdropProps}
                        pressBehavior={"collapse"}
                        onPress={() => goBack()}
                        opacity={0.5} appearsOnIndex={0} disappearsOnIndex={-1} />)}>
                <BottomSheetScrollView ref={scrollViewRef} scrollEnabled={true} enableFooterMarginAdjustment keyboardShouldPersistTaps="handled">
                    <View style={styles.popupMenu}>
                        <View style={styles.maincontainer}>
                            <Text style={[CommonFontStyles.header1_bold, styles.mainTitle]}>{journalItemDetail.title}</Text>
                        </View>
                        <View style={styles.rowCenter}>
                            <Text style={[CommonFontStyles.header1_bold, styles.titleTxt]}>{translate("FILTER_JOURNAL") + ": "}</Text>
                            <Text style={[CommonFontStyles.header1_bold, styles.detailsTxt]}>{journalItem.title}</Text>
                        </View>
                        {
                            publisher &&
                            <View style={styles.rowCenter}>
                                <Text style={[CommonFontStyles.header1_bold, styles.titleTxt]}>{translate("PUBLISHER") + ": "}</Text>
                                <Text style={[CommonFontStyles.header1_bold, styles.detailsTxt]}>{publisher}</Text>
                            </View>
                        }
                        {
                            year &&
                            <View style={styles.rowCenter}>
                                <Text style={[CommonFontStyles.header1_bold, styles.titleTxt]}>{translate("ISSUE_YEAR") + ": "}</Text>
                                <Text style={[CommonFontStyles.header1_bold, styles.detailsTxt]}>{year}</Text>
                            </View>
                        }
                        {
                            ISSN &&
                            <View style={styles.rowCenter}>
                                <Text style={[CommonFontStyles.header1_bold, styles.titleTxt]}>{translate("ISSN") + ": "}</Text>
                                <Text style={[CommonFontStyles.header1_bold, styles.detailsTxt]}>{ISSN}</Text>
                            </View>
                        }
                        {
                            DOI &&
                            <View style={styles.rowCenter}>
                                <Text style={[CommonFontStyles.header1_bold, styles.titleTxt]}>{translate("DOI") + ": "}</Text>
                                <Text style={[CommonFontStyles.header1_bold, styles.detailsTxt]}>{DOI}</Text>
                            </View>
                        }
                        {
                            totalPage &&
                            <View style={styles.rowCenter}>
                                <Text style={[CommonFontStyles.header1_bold]}>{translate("PAGES") + ": "}</Text>
                                <Text style={[CommonFontStyles.header1_bold, styles.detailsTxt]}>{totalPage}</Text>
                            </View>
                        }
                        {
                            journalItemDetail.filter &&
                            <View style={styles.rowCenter}>
                                <Text style={[CommonFontStyles.header1_bold, styles.titleTxt]}>{translate("VOLUME") + ": "}</Text>
                                <Text style={[CommonFontStyles.header1_bold, styles.detailsTxt]}>{journalItemDetail.filter}</Text>
                            </View>
                        }
                        {
                            journalItemDetail.crContent_author &&
                            <View style={styles.rowCenter}>
                                <Text style={[CommonFontStyles.header1_bold, styles.titleTxt]}>{translate("AUTHORS") + ": "}</Text>
                                <Text style={[CommonFontStyles.header1_bold, styles.detailsTxt]}>{journalItemDetail.crContent_author}</Text>
                            </View>
                        }
                        {
                            ((!intendedItem && (orderState == null || orderState === staticConfig.REQUEST)) || (intendedItem && orderState)) &&
                            <View style={styles.separatorLine} />
                        }

                        {
                            DOI &&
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
                        }
                        {
                            citeExpanded &&
                            <Citation itemDetail={journalItemDetail} DOI={DOI} />
                        }
                        <View style={styles.separatorLine} />
                        <View style={styles.columnCenter}>
                            {
                                intendedItem &&
                                <>
                                    <Text style={[CommonFontStyles.header1_bold, styles.mainTitle]}>{translate("ARTICLE_INTENDED_USE") + ": "}</Text>
                                    <View style={styles.intendedView}>
                                        <Text style={[CommonFontStyles.header1_bold, styles.titleTxt]}>{'\u25CF'} {intendedItem.title}</Text>
                                        <Text style={[CommonFontStyles.header3_regular, styles.intendedDescTxt, styles.intendedDesc2Txt]}>{intendedItem.onSelectedDescription}</Text>
                                    </View>
                                </>
                            }
                            {
                                !dataLoaded && renderPlaceHolder()
                            }
                            {
                                (dataLoaded && !intendedItem && (orderState == null || orderState === staticConfig.REQUEST)) &&
                                <>
                                    {
                                        intendedUseIdList?.length === 1 ?
                                            <>
                                                <Text style={[CommonFontStyles.header1_bold, styles.mainTitle]}>{translate("ARTICLE_INTENDED_USE") + ": "}</Text>
                                                <View style={styles.intendedView}>
                                                    <Text style={[CommonFontStyles.header1_bold, styles.titleTxt]}>{'\u25CF'} {intendedUseIdList[0].title}</Text>
                                                    <Text style={[CommonFontStyles.header3_regular, styles.intendedDescTxt, styles.intendedDesc2Txt]}>{intendedUseIdList[0].description}</Text>
                                                </View>
                                            </>
                                            :
                                            <>
                                                <Text style={[CommonFontStyles.header1_bold, styles.mainTitle]}>{translate("ARTICLE_INTENDED_USE") + ": "}</Text>
                                                {intendedUseIdList.map((item, index) => (
                                                    <TouchableOpacity
                                                        activeOpacity={0.5} hitSlop={moderateScale(5)} key={index}
                                                        onPress={() => selectRadioItem(index)}
                                                        style={[styles.radiosubView, index == 0 && { paddingTop: moderateScale(8) }]}>
                                                        <RadioButton
                                                            key={item.title}
                                                            outerCircleSize={moderateScale(18)}
                                                            innerCircleSize={moderateScale(9)}
                                                            innerCircleColor={EStyleSheet.value('$primary')}
                                                            outerCircleColor={item.isSelected ? EStyleSheet.value('$primary') : EStyleSheet.value("$iconNAV")}
                                                            value={item.title}
                                                            onPress={() => selectRadioItem(index)}
                                                            currentValue={item.isSelected && item.title}
                                                        />
                                                        <View>
                                                            <Text style={[CommonFontStyles.subTitle1_bold, styles.containerItemRight, item.isSelected && styles.containerItemRightSelected]}>{item.title}</Text>
                                                            {
                                                                item.isSelected &&
                                                                <Text style={[CommonFontStyles.header3_regular, styles.intendedDescTxt, styles.intendedDesc2Txt]}>{item.description}</Text>
                                                            }
                                                        </View>
                                                    </TouchableOpacity>
                                                ))}
                                            </>
                                    }
                                </>
                            }
                        </View>
                        <View>
                            {
                                (dataLoaded && orderState && allRequredFieldExist && orderState !== staticConfig.REQUEST) &&
                                <>
                                    <View style={styles.separatorLine} />
                                    <Text style={[CommonFontStyles.header1_bold, styles.mainTitle, styles.rowCenter]}>{translate("ARTICLE_DETAILS") + ": "}</Text>
                                    <View style={styles.rowCenter}>
                                        <Text style={[CommonFontStyles.header1_bold, styles.titleTxt]}>{translate("ORDER_DATE") + ": "}</Text>
                                        <Text style={[CommonFontStyles.header1_bold, styles.detailsTxt]}>
                                            {MyOrderUtils.formatDate(estimateAPIdata?.createdAt)}
                                        </Text>
                                    </View>
                                    {
                                        estimateAPIdata?.requestReason &&
                                        <Text style={[styles.detailsTxt, styles.rowCenter]}>
                                            <Text style={[CommonFontStyles.header1_bold, styles.titleTxt]}>{translate("ORDER_JUSTIFICATION") + ": "}</Text>
                                            <Text style={[CommonFontStyles.header1_bold, styles.detailsTxt]}>{estimateAPIdata.requestReason}</Text>
                                        </Text>
                                    }
                                    {
                                        estimateAPIdata?.orderId &&
                                        <View style={styles.rowCenter}>
                                            <Text style={[CommonFontStyles.header1_bold, styles.titleTxt]}>{translate("ORDER_ID") + ": "}</Text>
                                            <Text style={[CommonFontStyles.header1_bold, styles.detailsTxt]}>{estimateAPIdata?.orderId}</Text>
                                        </View>
                                    }
                                    <View style={styles.rowCenter}>
                                        <Text style={[CommonFontStyles.header1_bold, styles.titleTxt]}>{translate("STATUS") + ": "}</Text>
                                        {
                                            <Text style={[CommonFontStyles.header1_bold, styles.detailsTxt, {
                                                color: showDownload ? MyOrderUtils.renderOrderStatusColor(staticConfig.SUCCESS) : MyOrderUtils.renderOrderStatusColor(orderState)
                                            }]}>{showDownload ? MyOrderUtils.renderOrderStatus(staticConfig.SUCCESS) : MyOrderUtils.renderOrderStatus(orderState)}</Text>
                                        }
                                    </View>
                                    {
                                        orderState && formSubmission.status &&
                                        renderStatusWiseDescriptions()
                                    }
                                </>
                            }
                            {((dataLoaded && orderState == null && allRequredFieldExist) || (dataLoaded && allRequredFieldExist && orderState === staticConfig.REQUEST)) &&
                                <>
                                    <View style={styles.separatorLine} />
                                    <Text style={[CommonFontStyles.header1_bold, styles.mainTitle, styles.rowCenter]}>{translate("ARTICLE_FEE") + ": "}</Text>
                                    <View style={styles.rowCenter}>
                                        <Text style={[CommonFontStyles.header1_bold, styles.titleTxt]}>{'\u25CF'} {translate("BUY_ARTICLE") + ": "}</Text>
                                        {
                                            (orderState == null || orderState === staticConfig.REQUEST) &&
                                                totalPrice >= 0 ?
                                                <Text style={[CommonFontStyles.header1_bold, styles.detailsTxt]}> {'\u0024'}{parseFloat(totalPrice.toFixed(2))}</Text>
                                                :
                                                <Text style={[CommonFontStyles.header1_bold, styles.detailsTxt]}>{translate("PPA_PRICE_NA_FULL_TEXT")}</Text>
                                        }
                                    </View>
                                    {
                                        orderState === staticConfig.REQUEST &&
                                        <>
                                            <View style={styles.rowCenterApproval}>
                                                <Text style={[CommonFontStyles.header1_bold, styles.approvalColor]}>{'\u25CF'} </Text>
                                                <Text style={[styles.titleApproval3Txt]}>
                                                    <Text style={[CommonFontStyles.header1_bold]}>{translate("NOTE") + ": "}</Text>
                                                    <Text style={[CommonFontStyles.subTitle2_medium, styles.titleApproval2Txt]}>
                                                        {totalPrice ? translate("REQUEST_ARTICLE_PPA_APPROVAL_TITLE_1") : translate("REQUEST_PRICE_NOT_AVAILABLE")}
                                                    </Text>
                                                </Text>
                                            </View>

                                            <View style={styles.separatorWithoutLine} />
                                            <Text style={[CommonFontStyles.header1_bold, styles.mainTitle, styles.rowCenter]}>{translate("PURPOSE_REQUEST")}</Text>
                                            <View style={styles.textContainer}>
                                                <BottomSheetTextBox
                                                    multiline={true}
                                                    returnKeyType="next"
                                                    placeholder={translate('REQUEST_ARTICLE_PPA_PLACEHOLDER')}
                                                    onChangeText={text => setRequestReasonTxt(text)}
                                                    maxLength={500}
                                                />
                                            </View>
                                        </>
                                    }
                                </>
                            }
                            {
                                !dataLoaded &&
                                <>
                                    <View style={styles.separatorLine} />
                                    {articleDetailPricePlaceholder()}
                                </>
                            }
                        </View>
                    </View>
                </BottomSheetScrollView>
                {
                    dataLoaded &&
                    <View style={styles.buttonContainer}>
                        {
                            <>
                                <AppButton
                                    onPress={() => goBack()}
                                    title={translate('CANCEL')}
                                    textColor={(orderState === staticConfig.FAILED || orderState === staticConfig.REJECTED) ? EStyleSheet.value('$white') : EStyleSheet.value('$text6')}
                                    backgroundColor={(orderState === staticConfig.FAILED || orderState === staticConfig.REJECTED) ? EStyleSheet.value('$primary') : EStyleSheet.value('$white')}
                                    width={moderateScale(125)} />
                                {
                                    orderState !== staticConfig.FAILED && orderState !== staticConfig.REJECTED &&
                                    <TouchableOpacity
                                        activeOpacity={0.6}
                                        onPress={() => checkOrderStatus()}
                                        style={[styles.checkStatusContainer,
                                        { backgroundColor: (isError && !allRequredFieldExist) ? EStyleSheet.value('$skyBlue') : EStyleSheet.value('$primary') }]}>

                                        {checkStatus ?
                                            <Spinner size={moderateScale(16)} type="Circle" color={EStyleSheet.value("$white")} />
                                            :
                                            dataLoaded &&
                                            <Text style={[CommonFontStyles.header1_bold, styles.continueButtonText]}>
                                                {getStatus()}
                                            </Text>
                                        }
                                    </TouchableOpacity>
                                }
                            </>
                        }
                    </View>
                }
                <Toast config={toastProvider.toastConfig} position="bottom" visibilityTime={2000} />
            </BottomSheet>
        </Portal>
    )
};


const styles = EStyleSheet.create({
    fullContainer: {
        height: '100%'
    },
    handleIndicatorStyle: {
        display: 'none'
    },
    popupMenu: {
        backgroundColor: "$white",
        borderTopLeftRadius: moderateScale(20),
        borderTopRightRadius: moderateScale(20),
        paddingBottom: isTablet() ? moderateScale(20) : moderateScale(30)
    },
    mainTitle: {
        fontSize: moderateScale(15, .3),
        color: '$text2'
    },
    titleTxt: {
        fontSize: moderateScale(14, .3),
        color: '$text2'
    },
    detailsTxt: {
        fontSize: moderateScale(14, .3),
        flex: 1,
        color: '$text8'
    },
    backdropComponent: {
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%'
    },
    containerItemRight: {
        color: '$text10',
        marginStart: moderateScale(10)
    },
    maincontainer: {
        flexDirection: "row",
        marginBottom: moderateScale(10, .3),
        alignItems: "center",
        paddingHorizontal: moderateScale(16),
    },
    rowCenter: {
        flexDirection: "row",
        marginBottom: moderateScale(8),
        paddingHorizontal: moderateScale(16),
    },
    textView: {
        paddingBottom: moderateScale(16),
        paddingHorizontal: moderateScale(16)
    },
    separatorLine: {
        backgroundColor: '$stroke1',
        marginVertical: moderateScale(22),
        height: moderateScale(1),
        marginHorizontal: moderateScale(12),
    },
    separatorWithoutLine: {
        marginVertical: moderateScale(8),
        marginHorizontal: moderateScale(12),
    },
    buttonContainer: {
        marginBottom: moderateScale(30),
        height: moderateScale(40),
        flexDirection: "row",
        justifyContent: "flex-end",
        marginTop: moderateScale(20),
        paddingHorizontal: moderateScale(16),
    },
    continueButtonText: {
        fontSize: moderateScale(14, .3),
        color: '$white',
        textAlign: 'center',
    },
    checkStatusContainer: {
        borderRadius: moderateScale(4),
        minWidth: moderateScale(139),
        paddingHorizontal: moderateScale(16),
        height: moderateScale(40),
        alignItems: 'center',
        justifyContent: 'center'
    },
    columnCenter: {
        paddingHorizontal: moderateScale(16),
        marginBottom: moderateScale(8)
    },
    containerItemRightSelected: {
        color: '$text1',
        fontSize: moderateScale(14, .3),
        marginStart: moderateScale(8),
    },
    radiosubView: {
        width: '95%',
        flexDirection: 'row',
        paddingTop: moderateScale(12)
    },
    intendedDescTxt: {
        marginTop: moderateScale(4),
        fontSize: moderateScale(13, .3),
        flex: 1,
        color: '$text8'
    },
    intendedDesc2Txt: {
        marginStart: moderateScale(12),
        fontSize: moderateScale(13, .3),
        flex: 1,
        color: '$text2'
    },
    intendedView: {
        marginTop: moderateScale(10),
        marginStart: moderateScale(8)
    },
    placeHolderRbView: {
        flexDirection: 'row',
        marginHorizontal: moderateScale(12),
        maxHeight: (moderateScale(38) * 5),
        marginTop: moderateScale(12),
        width: '85%'
    },
    placeHolderFeeView: {
        flexDirection: 'row',
        alignItems: 'center',
        maxHeight: (moderateScale(38) * 5),
        marginTop: moderateScale(8),
        marginHorizontal: moderateScale(16),
        width: '50%'
    },
    bulletpointView: {
        height: moderateScale(6),
        width: moderateScale(6),
        borderRadius: moderateScale(6 / 2)
    },
    flex: {
        flex: 1
    },
    commonPlaceholderLineView: {
        height: moderateScale(12),
        marginStart: moderateScale(8)
    },
    commonPlaceholderLineMarginView: {
        marginTop: moderateScale(8)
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
    textContainer: {
        marginHorizontal: moderateScale(16),
    },
    titleApproval2Txt: {
        fontSize: moderateScale(14, .3),
        color: '$scarlet',
    },
    rowCenterApproval: {
        flexDirection: "row",
        paddingHorizontal: moderateScale(16),
    },
    onlyRow: {
        flexDirection: 'row'
    },
    approvalColor: {
        color: '$scarlet',
    },
    bulletpointColor: {
        color: '$membershipstatus1',
    },
    titleApproval3Txt: {
        width: '95%',
        fontSize: moderateScale(14, .3),
        color: '$scarlet',
    },
    downloadNowTxt: {
        fontSize: moderateScale(14, .3),
        paddingHorizontal: moderateScale(30),
        color: '$membershipstatus1',
    },
    iconArrow: {
        color: '$text4',
        fontSize: moderateScale(12, .3),
    },
    iconCite: {
        fontSize: moderateScale(14, .3),
        marginTop: moderateScale(4),
        marginEnd: moderateScale(6)
    },
    citeTxt: {
        fontSize: moderateScale(14, .3),
        color: '$text2',
        textDecorationLine: "underline",
    },
});


JournalDetail.propTypes = {
    openAddTagSaveArticle: PropTypes.func,
    hideCallback: PropTypes.func,
    journalItemDetail: PropTypes.object,
    closeCallback: PropTypes.func
};

export default JournalDetail;