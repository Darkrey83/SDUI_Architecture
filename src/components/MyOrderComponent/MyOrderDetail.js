import { View, Text, TouchableOpacity } from 'react-native'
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
import * as MyOrderUtils from "../../utils/MyOrderUtils";
import { Portal } from '@gorhom/portal';
import * as connection from '../../utils/Connection';
import staticConfig from '../../config/staticConfig';
import CustomIcon from '../CustomIcon';
import Citation from '../Citation';

const MyOrderDetail = ({ closeCallback, orderDetailItem, openAddTagSaveArticle }) => {
    const bottomRef = useRef(null);
    const snapPoints = useMemo(() => ["88%"], []);
    const [checkStatus, setCheckStatus] = useState(false);
    const [showDownload, setShowDownload] = useState(false);
    const [buttonShow, setButtonShow] = useState(false);
    const [citeExpanded, setCiteExpanded] = useState(false);
    const articleDetailsExist = orderDetailItem.orderDetails.articleDetails ? true : false;
    const intendedUseIdListItem = MyOrderUtils.intendedUseIdList()?.find(item => item.id === orderDetailItem.intendedUseId);

    function goBack() {
        bottomRef?.current?.close();
    }

    useEffect(() => {
        setTimeout(() => {
            setButtonShow(true);
        }, 400);
    }, [])


    function checkOrderStatus(item) {
        if (connection.isConnectedFun()) {
            setCheckStatus(true)
            conProvider.checkOrderStatusGraph(parseInt(item.id)).then((response) => {
                // console.log('checkOrderStatusGraph', JSON.stringify(response, null, 2));
                setCheckStatus(false)
                if (response.data == null) {
                    let props = {
                        IsBottomOffset: true,
                        type1: toastProvider.TOAST_ERROR,
                        title1: response.msg,
                    };
                    toastProvider.show(props);
                } else if (response.data != null && response.data.status == "NOT_READY") {
                    let formSubmissionStatus = response.data.ppaOrder.ServiceFormSubmission[0]?.status;
                    let props;
                    if (formSubmissionStatus === staticConfig.PENDING) {
                        props = {
                            IsBottomOffset: true,
                            type1: toastProvider.TOAST_INFO,
                            title1: translate("PENDING_FOR_APPROVAL_TOAST_MSG2"),
                        };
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
                    if (orderDetailItem.orderState == staticConfig.SUCCESS || showDownload) {
                        MyOrderUtils.downloadPdf(response.data.pdfUrl, item.title, item.orderDetails.articleDetails.DOI, true).then(() => {
                            setTimeout(() => {
                                openAddTagSaveArticle(response.data.pdfUrl, item.title);
                                goBack();
                            }, 2000);
                            analyticsProvider.downloadArticlePostHogEvent(true, orderDetailItem.biblioTitle, orderDetailItem.title)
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
            }).catch((error) => {
                setCheckStatus(false);
                if (item.orderState == staticConfig.SUCCESS) {
                    analyticsProvider.downloadArticlePostHogEvent(false, orderDetailItem.biblioTitle, orderDetailItem.title, result["data"]["orderDownloadPPA"]["msg"], result["data"]["orderDownloadPPA"]["msgId"])
                }
            })
        } else {
            let props = {
                IsBottomOffset: true,
                type1: toastProvider.TOAST_ERROR,
                title1: translate("PLEASE_CONNECT")
            }
            toastProvider.show(props);
        }
    }

    const getStatus = () => {
        let tempStatus = "";
        if (showDownload) {
            tempStatus = staticConfig.SUCCESS
        } else if (orderDetailItem?.ServiceFormSubmission?.length > 0 && orderDetailItem?.ServiceFormSubmission[0]?.status) {
            let formSubmissionStatus = orderDetailItem?.ServiceFormSubmission[0].status;
            let orderState = orderDetailItem.orderState;
            if (orderState === staticConfig.SUCCESS && formSubmissionStatus === staticConfig.APPROVED) {
                tempStatus = staticConfig.SUCCESS
            } else if ((orderState === staticConfig.PENDING && formSubmissionStatus === staticConfig.APPROVED) || (orderState === staticConfig.REQUESTED && formSubmissionStatus === staticConfig.PENDING)) {
                tempStatus = staticConfig.REQUESTED
            } else if (formSubmissionStatus === staticConfig.REJECTED || orderState === staticConfig.REJECTED) {
                tempStatus = staticConfig.REJECTED
            } else {
                tempStatus = staticConfig.FAILED
            }
        } else {
            tempStatus = orderDetailItem.orderState
        }
        return tempStatus;
    }

    const renderStatusWiseDescriptions = () => {
        let formSubmissionStatus = orderDetailItem?.ServiceFormSubmission[0]?.status;
        let formSubmissionReason = orderDetailItem?.ServiceFormSubmission[0]?.statusUpdatedReason;
        if (orderDetailItem.orderState === staticConfig.PENDING && formSubmissionStatus === staticConfig.APPROVED) {
            return (
                <>
                    <View style={styles.rowCenterApproved}>
                        <Text style={[CommonFontStyles.subTitle2_italic, styles.titleApproval2Txt, { color: EStyleSheet.value("$membershipstatus2") }]}>
                            {translate("REQUEST_APPROVED_DOWNLOAD_ARTICLE_TXT") + "\n" + translate("REQUEST_APPROVED_DOWNLOAD_NOT_ACCESS_ARTICLE_DESC")}
                        </Text>
                    </View>
                </>
            )
        } else if (orderDetailItem.orderState === staticConfig.SUCCESS && formSubmissionStatus === staticConfig.APPROVED) {
            return (
                <>
                    <View style={styles.rowCenterApproved}>
                        <Text style={[CommonFontStyles.subTitle2_italic, styles.titleApproval2Txt, { color: EStyleSheet.value("$membershipstatus1") }]}>
                            {translate("REQUEST_APPROVED_DOWNLOAD_ARTICLE_TXT") + "\n" + translate("REQUEST_APPROVED_DOWNLOAD_NOW")}
                        </Text>
                    </View>
                </>
            )
        } else if (orderDetailItem.orderState === staticConfig.REQUESTED && formSubmissionStatus === staticConfig.PENDING) {
            return (
                <>
                    <View style={styles.rowCenterApproved}>
                        <Text style={[CommonFontStyles.subTitle2_italic, styles.titleApproval2Txt, { color: EStyleSheet.value("$membershipstatus2") }]}>
                            {translate("PENDING_APPROVAL_TITLE_TXT")}
                        </Text>
                    </View>
                </>
            )
        } else if (orderDetailItem.orderState === staticConfig.REJECTED || formSubmissionStatus === staticConfig.REJECTED) {
            return (
                <>
                    <View style={styles.rowCenterApproved}>
                        <Text style={[CommonFontStyles.subTitle2_italic, styles.titleApproval2Txt, { color: EStyleSheet.value("$membershipstatus3") }]}>
                            {translate("REQUEST_REJECTED_TITLE_TXT")}
                        </Text>
                    </View>
                    {
                        formSubmissionReason &&
                        <View style={[styles.rowCenterApproved, { marginTop: moderateScale(4) }]}>
                            <Text style={[CommonFontStyles.header1_bold, styles.titleApproval2Txt]}>{translate("REASON_HEADER_TXT") + ": "}</Text>
                            <Text style={[CommonFontStyles.header1_bold, styles.detailsTxt]}>{formSubmissionReason}</Text>
                        </View>
                    }
                </>
            )
        } else if (orderDetailItem.orderState === staticConfig.FAILED || formSubmissionStatus === staticConfig.FAILED) {
            return (
                <>
                    <View style={styles.rowCenterApproved}>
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
                enableDynamicSizing={false}
                onClose={() => closeCallback(orderDetailItem, showDownload)}
                handleIndicatorStyle={styles.handleIndicatorStyle}
                backdropComponent={(backdropProps) => (
                    <BottomSheetBackdrop {...backdropProps}
                        pressBehavior={"collapse"}
                        onPress={() => goBack()}
                        opacity={0.5} appearsOnIndex={0} disappearsOnIndex={-1} />)}>
                <BottomSheetScrollView scrollEnabled={true} enableFooterMarginAdjustment>
                    <View style={styles.popupMenu}>
                        <View style={styles.maincontainer}>
                            <Text style={[CommonFontStyles.header1_bold, styles.mainTitle]}>{orderDetailItem.title}</Text>
                        </View>
                        <View style={styles.rowCenter}>
                            <Text style={[CommonFontStyles.header1_bold, styles.titleTxt]}>{translate("FILTER_JOURNAL") + ": "}</Text>
                            <Text style={[CommonFontStyles.header1_bold, styles.detailsTxt]}>{orderDetailItem.biblioTitle}</Text>
                        </View>
                        {
                            articleDetailsExist &&
                            <View style={styles.rowCenter}>
                                <Text style={[CommonFontStyles.header1_bold, styles.titleTxt]}>{translate("PUBLISHER") + ": "}</Text>
                                <Text style={[CommonFontStyles.header1_bold, styles.detailsTxt]}>{orderDetailItem.orderDetails.articleDetails.publisher}</Text>
                            </View>
                        }
                        {
                            articleDetailsExist &&
                            orderDetailItem.orderDetails.articleDetails.issued && (
                                orderDetailItem.orderDetails.articleDetails.issued.dateParts?.[0]?.[0] || orderDetailItem.orderDetails.articleDetails.issued['date-parts']?.[0]?.[0] ? (
                                    <View style={styles.rowCenter}>
                                        <Text style={[CommonFontStyles.header1_bold, styles.titleTxt]}>{translate("ISSUE_YEAR") + ": "}</Text>
                                        <Text style={[CommonFontStyles.header1_bold, styles.detailsTxt]}>
                                            {orderDetailItem.orderDetails.articleDetails.issued.dateParts?.[0]?.[0] || orderDetailItem.orderDetails.articleDetails.issued['date-parts']?.[0]?.[0]}
                                        </Text>
                                    </View>
                                ) : null
                            )
                        }

                        {
                            articleDetailsExist &&
                            <View style={styles.rowCenter}>
                                <Text style={[CommonFontStyles.header1_bold, styles.titleTxt]}>{translate("ISSN") + ": "}</Text>
                                <Text style={[CommonFontStyles.header1_bold, styles.detailsTxt]}>{orderDetailItem.orderDetails.articleDetails.ISSN}</Text>
                            </View>
                        }
                        {
                            orderDetailItem.doi &&
                            <View style={styles.rowCenter}>
                                <Text style={[CommonFontStyles.header1_bold, styles.titleTxt]}>{translate("DOI") + ": "}</Text>
                                <Text style={[CommonFontStyles.header1_bold, styles.detailsTxt]}>
                                    {orderDetailItem.doi}</Text>
                            </View>
                        }
                        <View style={styles.rowCenter}>
                            <Text style={[CommonFontStyles.header1_bold, styles.titleTxt]}>{translate("PAGES") + ": "}</Text>
                            {
                                articleDetailsExist ?
                                    <Text style={[CommonFontStyles.header1_bold, styles.detailsTxt]}>{orderDetailItem.orderDetails.articleDetails.page}</Text>
                                    :
                                    <Text style={[CommonFontStyles.header1_bold, styles.detailsTxt]}>{orderDetailItem.orderDetails.pages}</Text>
                            }
                        </View>

                        {
                            orderDetailItem.orderDetails.volume &&
                            <View style={styles.rowCenter}>
                                <Text style={[CommonFontStyles.header1_bold, styles.titleTxt]}>{translate("VOLUME") + ": "}</Text>
                                <Text style={[CommonFontStyles.header1_bold, styles.detailsTxt]}>{orderDetailItem.orderDetails.volume}</Text>
                            </View>
                        }

                        {
                            orderDetailItem.orderDetails.authors &&
                            <View style={styles.rowCenter}>
                                <Text style={[CommonFontStyles.header1_bold, styles.titleTxt]}>{translate("AUTHORS") + ": "}</Text>
                                <Text style={[CommonFontStyles.header1_bold, styles.detailsTxt]}>{orderDetailItem.orderDetails.authors}</Text>
                            </View>
                        }
                        {
                            orderDetailItem.doi &&
                            <>
                                <View style={styles.separatorLine} />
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
                            <Citation itemDetail={orderDetailItem} DOI={orderDetailItem.doi} />
                        }
                        {
                            intendedUseIdListItem &&
                            <>
                                <View style={styles.separatorLine} />
                                <View style={styles.columnCenter}>
                                    <Text style={[CommonFontStyles.header1_bold, styles.mainTitle]}>{translate("ARTICLE_INTENDED_USE") + ": "}</Text>
                                    <View style={styles.intendedView}>
                                        <Text style={[CommonFontStyles.header1_bold, styles.titleTxt]}>{'\u25CF'} {intendedUseIdListItem?.title}</Text>
                                        <Text style={[CommonFontStyles.header3_regular, styles.intendedDescTxt, styles.intendedDesc2Txt]}>{intendedUseIdListItem?.onSelectedDescription}</Text>
                                    </View>
                                </View>
                            </>
                        }
                        <View style={styles.separatorLine} />
                        <Text style={[CommonFontStyles.header1_bold, styles.mainTitle, styles.rowCenter]}>{translate("ARTICLE_DETAILS") + ": "}</Text>
                        <View style={styles.rowCenter}>
                            <Text style={[CommonFontStyles.header1_bold, styles.titleTxt]}>{translate("ORDER_DATE") + ": "}</Text>
                            <Text style={[CommonFontStyles.header1_bold, styles.detailsTxt]}>{MyOrderUtils.formatDate(orderDetailItem.createdAt)}</Text>
                        </View>
                        {
                            orderDetailItem.orderId &&
                            <View style={styles.rowCenter}>
                                <Text style={[CommonFontStyles.header1_bold, styles.titleTxt]}>{translate("ORDER_ID") + ": "}</Text>
                                <Text style={[CommonFontStyles.header1_bold, styles.detailsTxt]}>{orderDetailItem.orderId}</Text>
                            </View>
                        }
                        {
                            orderDetailItem.ServiceFormSubmission && orderDetailItem.ServiceFormSubmission[0]?.requestReason &&
                            <Text style={[styles.detailsTxt, styles.rowCenter]}>
                                <Text style={[CommonFontStyles.header1_bold, styles.titleTxt]}>{translate("ORDER_JUSTIFICATION") + ": "}</Text>
                                <Text style={[CommonFontStyles.header1_bold, styles.detailsTxt]}>{orderDetailItem.ServiceFormSubmission[0]?.requestReason}</Text>
                            </Text>
                        }
                        <View style={styles.rowCenter}>
                            <Text style={[CommonFontStyles.header1_bold, styles.titleTxt]}>{translate("STATUS") + ": "}</Text>
                            <Text style={[CommonFontStyles.header1_bold, styles.detailsTxt, {
                                color: showDownload ? MyOrderUtils.renderOrderStatusColor(staticConfig.SUCCESS) : MyOrderUtils.renderOrderStatusColor(orderDetailItem.orderState)
                            }]}>{MyOrderUtils.renderOrderStatus(getStatus())}</Text>
                        </View>
                        {
                            orderDetailItem.ServiceFormSubmission && orderDetailItem.ServiceFormSubmission[0]?.status &&
                            renderStatusWiseDescriptions()
                        }
                    </View>
                </BottomSheetScrollView>
                {
                    buttonShow &&
                    <View style={styles.buttonContainer}>
                        <AppButton
                            onPress={() => goBack()}
                            title={translate('CANCEL')}
                            textColor={(orderDetailItem.orderState === staticConfig.FAILED || orderDetailItem.orderState === staticConfig.REJECTED) ? EStyleSheet.value('$white') : EStyleSheet.value('$text6')}
                            backgroundColor={(orderDetailItem.orderState === staticConfig.FAILED || orderDetailItem.orderState === staticConfig.REJECTED) ? EStyleSheet.value('$primary') : EStyleSheet.value('$white')}
                            width={moderateScale(125)} />
                        {
                            (orderDetailItem.orderState != staticConfig.FAILED && orderDetailItem.orderState != staticConfig.REJECTED) ?
                                <TouchableOpacity
                                    activeOpacity={0.6}
                                    onPress={() => checkOrderStatus(orderDetailItem)}
                                    style={styles.checkStatusContainer}>
                                    {checkStatus ?
                                        <Spinner size={moderateScale(16)} type="Circle" color={EStyleSheet.value("$white")} />
                                        :
                                        <Text style={[CommonFontStyles.header1_bold, styles.continueButtonText]}>{(showDownload) || orderDetailItem.orderState == staticConfig.SUCCESS ? translate("DOWNLOAD_ORDER") : translate("CHECK_STATUS")}</Text>
                                    }
                                </TouchableOpacity>
                                :
                                null
                        }
                    </View>
                }
                <Toast config={toastProvider.toastConfig} position="bottom" visibilityTime={2000} />
            </BottomSheet>
        </Portal>
    )
};


const styles = EStyleSheet.create({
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
        paddingHorizontal: moderateScale(16),
        flexDirection: "row",
        marginBottom: moderateScale(10),
        alignItems: "center"
    },
    rowCenter: {
        paddingHorizontal: moderateScale(16),
        flexDirection: "row",
        marginBottom: moderateScale(8)
    },
    rowCenterApproved: {
        paddingHorizontal: moderateScale(16),
        flexDirection: "row",
        marginBottom: moderateScale(2)
    },
    columnCenter: {
        paddingHorizontal: moderateScale(16),
        marginBottom: moderateScale(8)
    },
    textView: {
        paddingBottom: moderateScale(16),
        paddingHorizontal: moderateScale(16)
    },
    separatorLine: {
        backgroundColor: '$stroke1',
        marginVertical: moderateScale(16),
        marginHorizontal: moderateScale(12),
        height: moderateScale(1),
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
        backgroundColor: '$primary',
        borderRadius: moderateScale(4),
        minWidth: moderateScale(139),
        paddingHorizontal: moderateScale(16),
        height: moderateScale(40),
        alignItems: 'center',
        justifyContent: 'center'
    },
    intendedView: {
        marginTop: moderateScale(10),
        marginStart: moderateScale(8)
    },
    titleApproval2Txt: {
        fontSize: moderateScale(14, .3),
        color: '$text2'
    },
    rowOnly: {
        flexDirection: 'row'
    },
    downloadNowTxt: {
        fontSize: moderateScale(14, .3),
        paddingHorizontal: moderateScale(16),
        color: '$membershipstatus1',
    },
    reasonTitleTxt: {
        marginTop: moderateScale(4),
        fontSize: moderateScale(14, .3),
        color: '$text2'
    },
    reasonDetailsTxt: {
        fontSize: moderateScale(14, .3),
        flex: 1,
        color: '$text8'
    },
    rowCenterApproval: {
        flexDirection: "row",
        paddingHorizontal: moderateScale(16),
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
    flex: {
        flex: 1
    },
    onlyRow: {
        flexDirection: 'row'
    },
    citeTxt: {
        fontSize: moderateScale(14, .3),
        color: '$text2',
        textDecorationLine: "underline",
    },
});


MyOrderDetail.propTypes = {
    openAddTagSaveArticle: PropTypes.func,
    orderDetailItem: PropTypes.object,
    closeCallback: PropTypes.func,
};

export default MyOrderDetail;