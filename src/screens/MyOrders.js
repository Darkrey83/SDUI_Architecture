import { View, FlatList, Text, TouchableOpacity, Platform } from 'react-native'
import React, { useCallback, useEffect, useState } from 'react'
import { moderateScale } from '../utils/Scaling'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import LinearGradient from 'react-native-linear-gradient'
import * as colorUtils from '../utils/colorUtils'
import CustomIcon from '../components/CustomIcon'
import { CommonFontStyles } from '../fonts'
import { translate } from '../locales/i18n'
import styles from '../styles/MyOrders'
import * as conProvider from '../utils/ConProvider';
import * as analyticsProvider from '../utils/AnalyticsProvider';
import * as toastProvider from '../utils/ToastProvider';
import * as homeProvider from '../utils/HomeProvider';
import * as varProvider from '../utils/VarProvider';
import EStyleSheet from 'react-native-extended-stylesheet'
import LoadingView from '../utils/Loader'
import * as connection from '../utils/Connection'
import EmptyScreen from '../components/EmptyScreen'
import imageJson from '../config/imageJson'
import { StackActions, useNavigation, useRoute } from '@react-navigation/native'
import Spinner from 'react-native-spinkit'
import TextBox from '../components/TextBox'
import MyOrderSort from '../components/MyOrderComponent/MyOrderSort'
import MyOrderDetail from '../components/MyOrderComponent/MyOrderDetail'
import staticConfig from '../config/staticConfig'
import debounce from 'lodash/debounce';
import * as MyOrderUtils from '../utils/MyOrderUtils'
import moment from 'moment';
import config from '../config/config'
import screenNames from '../config/screenNames'
import Orientation, { useDeviceOrientationChange } from 'react-native-orientation-locker'
import { isTablet } from 'react-native-device-info'
import AsyncStorage from '@react-native-async-storage/async-storage'
import UserStatus from '../components/UserStatus'
import AIChatBotComponent from '../components/AIChatBotComponent'
import OrderIntendedInfo from '../components/OrderIntendedInfo'

var clickTime;
const MyOrders = () => {
    const navigation = useNavigation();
    const params = useRoute().params;
    const [orderList, setOrderList] = useState([])
    const insets = useSafeAreaInsets();
    const [isOrderLoading, setOrderLoading] = useState(true)
    const [isSortOpen, setIsSortOpen] = useState(false)
    const [checkStatusIndex, setCheckStatusIndex] = useState(-1);
    const [checkStatus, setCheckStatus] = useState(false);
    const [showOrderDetails, setShowOrderDetails] = useState(false);
    const [orderDetailItem, setOrderDetailItem] = useState();
    const [selectedDateFilterFromOrder, setSelectedDateFilterFromOrder] = useState(true);
    const [searchText, setSearchText] = useState("");
    const [startdate, setStartdate] = useState("");
    const [endDate, setEndDate] = useState("");
    const [footerLoading, setFooterLoading] = useState(false);
    const [noMoreData, setNoMoreData] = useState(false);
    const [isVPNConfigAccepted, setIsVPNConfigAccepted] = useState(params.isVPNConfigAccepted);
    const [errorModal, setErrorModal] = useState(false);
    const [imagePath, setImagePath] = useState("");
    const [statusTitle, setStatusTitle] = useState("");
    const [msg, setMsg] = useState("");
    const [scroll, setScroll] = useState(false)
    const [orderInfoVisible, setOrderInfoVisible] = useState(false)
    const [orientation, setOrientation] = useState(Orientation.getInitialOrientation());
    const paddingBottom = Platform.OS == 'ios' ? insets.bottom : moderateScale(20);
    const pagingCount = config.articleNotifierPagingCount;
    const refScreen = params.refScreen;
    const intendedUseList = MyOrderUtils.intendedUseIdList();

    //inital api call
    useEffect(() => {
        let tempJson = {
            "orderby": staticConfig.CREATEDAT_DESC,
            "skip": 0,
            "take": pagingCount,
        }
        getOrderList(tempJson);
        Orientation.getDeviceOrientation((orientationState) => {
            setOrientation(orientationState);
        })
        varProvider.currentScreen = screenNames.MyOrders;
        logScreenViewEvent(false);

        const conVPNObserver = varProvider.vpnObserver.subscribe(async (res) => {
            if (varProvider.currentScreen == screenNames.MyOrders) {
                const shouldCheckVPN = await conProvider.useShouldCheckVPNFlag();
                if (!shouldCheckVPN || (shouldCheckVPN && varProvider.allowUserstoManageValue)) {
                    setIsVPNConfigAccepted(true);
                    if (!res) {
                        varProvider.vpnDefaultStatus = "OFF";
                        AsyncStorage.setItem("vpnDefaultStatus", "OFF");
                    }
                } else {
                    setIsVPNConfigAccepted(res);
                }
            }
        });
        checkUserStatus()
        return () => {
            conVPNObserver?.unsubscribe();
            logScreenViewEvent(true)
        }
    }, [])

    function checkUserStatus() {
        AsyncStorage.multiGet(["userStatus", "instituteName"]).then((data) => {
            var userStatus = data[0][1];
            var instituteName = data[1][1];
            if (userStatus == "APPROVED") {
                setErrorModal(false)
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

    function logScreenViewEvent(isNavigatingBack) {
        let screenViewJson = {
            "name": isNavigatingBack ? refScreen : screenNames.MyOrders,
            "previous": isNavigatingBack ? screenNames.MyOrders : refScreen
        };
        analyticsProvider.logAnalyticsJson("ScreenView", screenViewJson);
    }

    useDeviceOrientationChange((orientationState) => {
        if (isTablet())
            setOrientation(orientationState);
    })

    const proceedWithVPNPermission = (vpnFlag) => {
        setIsVPNConfigAccepted(vpnFlag)
    }
    const openVpnInfo = () => {
        navigation.navigate('VpnInfo', { "isModal": true, "shouldShowDNSSetting": false, "callbackVpnInfo": callbackVpnInfo, "refScreen": screenNames.MyOrders });
    }
    const callbackVpnInfo = () => {
        setIsVPNConfigAccepted(false)
    }

    function getOrderList(tempJson) {
        // console.log('tempJson', tempJson);
        conProvider.getOrderHistoryPPAGraph(tempJson).then((data) => {
            // console.log('data:-->', data?.length);
            setFooterLoading(false)
            setOrderLoading(false)
            if (data.length != 0) {
                setNoMoreData(false);
                // setOrderList(prevOrders => {
                //     // Append new data to existing order list
                //     return [...prevOrders, ...data];
                // });
                setOrderList([...orderList, ...data])
            } else {
                // setOrderList([]);
                setNoMoreData(true);
            }
        }).catch((error) => {
            setFooterLoading(false)
            setOrderLoading(false)
            // console.log('error', error);
        })
    }

    const separator = () => <View style={styles.separator} />
    const handleLoadMore = () => {
        if (orderList?.length > pagingCount - 1) {
            if (!noMoreData) {
                setFooterLoading(true);
                var skipCount = orderList?.length;
                let tempJson = {
                    "orderby": selectedDateFilterFromOrder ? staticConfig.CREATEDAT_DESC : staticConfig.CREATEDAT_ASC,
                    "skip": skipCount,
                    "take": pagingCount,
                }
                if (startdate && endDate) {
                    let byDateObj = { "fromDate": startdate, "untilDate": endDate }
                    tempJson["byDate"] = byDateObj
                }
                if (searchText) tempJson["searchKeyword"] = searchText
                getOrderList(tempJson);
            }
        } else {
            setNoMoreData(true)
        }
    }

    const openAddTagSaveArticle = (pdfUrl, title) => {
        homeProvider.sendSignalToHomeOrCollection(true);
        openAddTag(pdfUrl, title)
    }

    function checkOrderStatus(item, index) {
        if (connection.isConnectedFun()) {
            setCheckStatusIndex(index);
            setCheckStatus(true)
            conProvider.checkOrderStatusGraph(parseInt(item.id)).then((response) => {
                // console.log('checkOrderStatusGraph', JSON.stringify(response, null, 2));
                setCheckStatus(false)
                let formSubmissionStatus = response.data?.ppaOrder?.ServiceFormSubmission[0]?.status;
                if (response.data == null) {
                    let props = {
                        type1: toastProvider.TOAST_ERROR,
                        title1: response.msg,
                    };
                    toastProvider.show(props);
                } else if (response.data != null && response.data.status == "NOT_READY") {
                    let props;
                    if (formSubmissionStatus === staticConfig.PENDING) {
                        props = {
                            type1: toastProvider.TOAST_INFO,
                            title1: translate("PENDING_FOR_APPROVAL_TOAST_MSG2"),
                        };
                    } else if (formSubmissionStatus === staticConfig.REJECTED) {
                        props = {
                            type1: toastProvider.TOAST_INFO,
                            title1: translate("REQUEST_PPA_REJECTEFD"),
                        };
                        updateStatusData(item, staticConfig.REJECTED)
                    } else if (formSubmissionStatus === staticConfig.APPROVED) {
                        props = {
                            type1: toastProvider.TOAST_INFO,
                            title1: translate("ORDER_PROCESS"),
                        };
                        updateStatusData(item, staticConfig.PENDING)
                    } else {
                        props = {
                            type1: toastProvider.TOAST_INFO,
                            title1: translate("ORDER_PROCESS"),
                        };
                    }
                    toastProvider.show(props);
                } else if (response.data != null && response.data.status == "READY") {
                    updateSuccessData(item, true)
                    if (formSubmissionStatus === staticConfig.APPROVED) {
                        updateStatusData(item, staticConfig.SUCCESS)
                    }
                    if (item.orderState == staticConfig.SUCCESS || item.orderState == staticConfig.APPROVED) {
                        MyOrderUtils.downloadPdf(response.data.pdfUrl, item.title, item.orderDetails.articleDetails.DOI, false).then(() => {
                            setTimeout(() => {
                                openAddTag(response.data.pdfUrl, item.title);
                            }, 2000);
                            homeProvider.sendSignalToHomeOrCollection(true);
                            analyticsProvider.downloadArticlePostHogEvent(true, item.biblioTitle, item.title)
                        }).catch(() => {
                            let props = {
                                type1: toastProvider.TOAST_ERROR,
                                title1: translate("PDF_FAILED")
                            }
                            toastProvider.show(props);
                        });
                    }
                }
            }).catch((result) => {
                setCheckStatus(false);
                if (item.orderState == staticConfig.SUCCESS || item.orderState == staticConfig.APPROVED) {
                    analyticsProvider.downloadArticlePostHogEvent(false, item.biblioTitle, item.title, result["data"]["orderDownloadPPA"]["msg"], result["data"]["orderDownloadPPA"]["msgId"])
                }
            })
        } else {
            let props = {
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
            "refScreen": screenNames.MyOrders
        });
    }
    function openOrderDetails(item) {
        varProvider.contentClicked = true;
        setOrderDetailItem(item);
        if (isVPNConfigAccepted) {
            setShowOrderDetails(true);
        }
    }
    const closeCallback = (item, isSuccess) => {
        setShowOrderDetails(false);
        updateSuccessData(item, isSuccess)
    }

    function updateSuccessData(item, isSuccess) {
        try {
            if (isSuccess) {
                setOrderList(prevOrderList => {
                    return prevOrderList.map(order => {
                        if (order.id === item.id) {
                            return { ...order, orderState: staticConfig.SUCCESS };
                        }
                        return order;
                    });
                });
            }
        } catch (error) {
        }
    }

    function updateStatusData(item, status) {
        try {
            setOrderList(prevOrderList => {
                return prevOrderList.map(order => {
                    if (order.id === item.id) {
                        return { ...order, orderState: status };
                    }
                    return order;
                });
            });
        } catch (error) {
        }
    }

    const keyExtractor = (item, index) => `${item.id}_${index}`;

    const scrollHandler = (flag) => {
        setScroll(flag)
    }

    const renderOrderItem = ({ item, index }) => {
        return (
            <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => openOrderDetails(item)}
                style={styles.mainNotifierCardContainer}>
                <View style={styles.flex}>
                    <View style={styles.rowCenter}>
                        <View style={[styles.flex, styles.rowCenter]}>
                            <View style={styles.senderIconView}>
                                <CustomIcon
                                    style={styles.iconRight}
                                    name={'icon-journals-line'}
                                    size={moderateScale(16)}
                                />
                            </View>
                            <Text style={[CommonFontStyles.body1, styles.instituteTitle]} numberOfLines={1}>
                                {item.biblioTitle}
                            </Text>
                        </View>
                    </View>
                    <Text
                        style={[CommonFontStyles.header1_bold, styles.title]}
                        numberOfLines={3}>
                        {item.title}
                    </Text>
                    <View style={styles.rowCenter}>
                        <Text style={[CommonFontStyles.header1_bold, styles.orderDateTxt]}>
                            {translate("ORDER_DATE") + ": "}
                        </Text>
                        <Text numberOfLines={1} style={[CommonFontStyles.header1_bold, styles.domainTxt]}>
                            {MyOrderUtils.formatDate(item.createdAt)}
                        </Text>
                    </View>
                    {
                        item.orderDetails.orderid &&
                        <View style={[styles.rowCenter, styles.orderDetailTxtMargin]}>
                            <Text style={[CommonFontStyles.header1_bold, styles.orderDateTxt]}>
                                {translate("ORDER_ID") + ": "}
                            </Text>
                            <Text numberOfLines={1} style={[CommonFontStyles.header1_bold, styles.domainTxt]}>
                                {item.orderDetails.orderid}
                            </Text>
                        </View>
                    }
                    <View style={[styles.rowCenter, styles.orderDetailTxtMargin]}>
                        <Text style={[CommonFontStyles.header1_bold, styles.orderDateTxt]}>
                            {translate("STATUS") + ": "}
                        </Text>
                        <Text style={[CommonFontStyles.header1_bold, styles.statusTxt, {
                            color: MyOrderUtils.renderOrderStatusColor(item.orderState)
                        }]}>
                            {/* We are showing PENDING when status is REQUESTED in MyOrder listing */}
                            {MyOrderUtils.renderOrderStatus(item.orderState === staticConfig.REQUESTED ? staticConfig.PENDING : item.orderState)}
                        </Text>
                        {
                            item.intendedUseId != null && item.intendedUseId === intendedUseList?.find(i => i.id === item.intendedUseId)?.id &&
                            <View style={styles.infoStyle}>
                                <TouchableOpacity disabled={!isVPNConfigAccepted} onPress={() => openInfo(true, item)} hitSlop={10} activeOpacity={0.5}>
                                    <CustomIcon size={moderateScale(10, 0.3)} style={styles.contentInfoIcon} name={"icon-info"} />
                                </TouchableOpacity>
                            </View>
                        }
                    </View>
                </View>
                {
                    (item.orderState != staticConfig.FAILED && item.orderState != staticConfig.REJECTED) &&
                    <TouchableOpacity
                        activeOpacity={0.5}
                        disabled={!isVPNConfigAccepted}
                        onPress={() => checkOrderStatus(item, index)}
                        style={styles.checkStatusContainer}>
                        {checkStatus && checkStatusIndex === index ?
                            <Spinner size={moderateScale(16)} type="Circle" color={EStyleSheet.value("$white")} />
                            :
                            <Text style={[CommonFontStyles.header1_bold, styles.continueButtonText]}>
                                {(item.orderState == staticConfig.SUCCESS) ? translate("DOWNLOAD_ORDER") : translate("CHECK_STATUS")}
                            </Text>
                        }
                    </TouchableOpacity>
                }
            </TouchableOpacity>
        )
    }

    const openInfo = (value, item) => {
        try {
            setOrderDetailItem(item);
            setOrderInfoVisible(value);
        } catch (error) {
            console.log('Error in openInfo:', error);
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

    const buttonCallback = () => {
        if (connection.isConnectedFun()) {
            clearAll()
        }
    };

    const renderEmpty = useCallback(() => {
        return (
            <View style={{ flex: 1, }}>
                {orderList?.length == 0 && searchText?.length > 0 &&
                    connection.isConnectedFun() && (
                        <EmptyScreen
                            imagePath={imageJson.no_search_result}
                            Title={translate("RECENT_ORDERS_FILTER_EMPTY")}
                            Text={translate("RECENT_ORDERS_FILTER_EMPTY_DATA1")}
                            shouldCenter={true}
                        />
                    )}
                {orderList?.length == 0 && searchText?.length == 0 &&
                    connection.isConnectedFun() && (
                        <EmptyScreen
                            imagePath={imageJson.img_empty_order}
                            Title={translate("RECENT_ORDERS_EMPTY")}
                            Text={translate("RECENT_ORDERS_EMPTY_DESC")}
                            shouldCenter={true}
                        />
                    )}
                {!connection.isConnectedFun() && (
                    <EmptyScreen
                        imagePath={imageJson.no_internet}
                        Title={translate('INTERNET_EMPTY_DATA1')}
                        isButton={true}
                        buttonText={translate('SU_EMPTY')}
                        buttonCallback={buttonCallback}
                    />
                )}
            </View>
        );
    }, []);

    function sortPosthogEvent(sortBy) {
        let posthogTempJson = {
            "sortBy": sortBy ? 1 : 0,
            "source": screenNames.MyOrders,
        };
        analyticsProvider.sortPosthogEvent(posthogTempJson)
    }
    const hideOrderPopup = (selectedDateFilterFromOrder, selectedForPosthog, _startDate, endDate) => {
        setOrderLoading(true);
        setSelectedDateFilterFromOrder(selectedDateFilterFromOrder);
        setStartdate(_startDate);
        setEndDate(endDate);

        let tempJson = {
            "orderby": selectedDateFilterFromOrder ? staticConfig.CREATEDAT_DESC : staticConfig.CREATEDAT_ASC,
            "skip": 0,
            "take": pagingCount
        }
        if (_startDate && endDate) {
            let byDateObj = { "fromDate": _startDate, "untilDate": endDate }
            tempJson["byDate"] = byDateObj;

            analyticsProvider.logFilterPosthogEvent("DataType", screenNames.MyOrders, "Date")
        }

        if (selectedForPosthog != undefined) {
            sortPosthogEvent(selectedDateFilterFromOrder)
        }

        if (searchText) tempJson["searchKeyword"] = searchText;
        // console.log('hideOrderPopup tempJson', tempJson);
        conProvider.getOrderHistoryPPAGraph(tempJson).then((data) => {
            // console.log('data:-->', data);
            setOrderLoading(false)
            setOrderList(data);
            setNoMoreData(false);
        }).catch((error) => {
            setFooterLoading(false)
            setOrderLoading(false)
            // console.log('error', error);
        })
    }

    const clearAll = () => {
        setStartdate("");
        setEndDate("");
        setOrderLoading(true);
        setOrderList([]);
        let tempJson = {
            "orderby": selectedDateFilterFromOrder ? staticConfig.CREATEDAT_DESC : staticConfig.CREATEDAT_ASC,
            "skip": 0,
            "take": pagingCount,
        }
        if (searchText) tempJson["searchKeyword"] = searchText
        conProvider.getOrderHistoryPPAGraph(tempJson).then((data) => {
            // console.log('data:-->', data);
            setOrderLoading(false)
            setOrderList(data);
            setNoMoreData(false);
        }).catch((error) => {
            setFooterLoading(false)
            setOrderLoading(false)
            // console.log('error', error);
        });
    }

    function seachTextFun(text) {
        if (text.length > 2) {
            searchFilterFunction(text)
        } else if (text.length == 0) {
            searchFilterFunction("")
        }
    }
    const searchFilterFunction = debounce(text => {
        clickTime = moment().format('hh:mm:ss a');
        let tempJson = {
            "orderby": selectedDateFilterFromOrder ? staticConfig.CREATEDAT_DESC : staticConfig.CREATEDAT_ASC,
            "skip": 0,
            "take": pagingCount,
        }
        if (text) tempJson["searchKeyword"] = text
        if (startdate && endDate) {
            let byDateObj = { "fromDate": startdate, "untilDate": endDate }
            tempJson["byDate"] = byDateObj
        }
        // console.log('searchFilterFunction tempJson', tempJson);
        conProvider.getOrderHistoryPPAGraph(tempJson).then((data) => {
            // console.log('data:-->', data?.length);
            if (data.length != 0) {
                setOrderLoading(false)
                setFooterLoading(false)
                setNoMoreData(false);
                setOrderList(data);
            } else {
                setOrderList([]);
                setFooterLoading(false)
                setNoMoreData(true);
            }
            setSearchText(text);
            let isDataFound = data?.length > 0 ? true : false;
            (text?.length > 0 && tempJson.skip == 0) &&
                analyticsProvider.logPostHogSearchEvent(text, screenNames.MyOrders, "Local", clickTime, "", isDataFound);
        }).catch((error) => {
            (text?.length > 0 && tempJson.skip == 0) &&
                analyticsProvider.logPostHogSearchEvent(searchArticleTxt, screenNames.MyOrders, "Local", clickTime, "", false);
            setOrderLoading(false)
            setFooterLoading(false);
            setNoMoreData(true);
        })
    }, 500);

    function goBack() {
        if (params.callbackMyOrders) {
            params.callbackMyOrders();
        }
        navigation.goBack();
    }
    return (
        <View style={[styles.mainContainer, { paddingBottom: paddingBottom }]}>
            <LinearGradient
                useAngle={true}
                angle={180}
                colors={colorUtils.HeaderBg()}
                style={styles.linearGradientView}>
                <View style={styles.headerView}>
                    <TouchableOpacity
                        onPress={() => goBack()}
                        activeOpacity={0.9}
                        hitSlop={styles.headerBtn}>
                        <CustomIcon
                            name="icon-left-line"
                            size={moderateScale(16)}
                            style={styles.headerIcon}
                        />
                    </TouchableOpacity>
                    <View style={styles.flex}>
                        <Text style={[CommonFontStyles.header1_bold, styles.headerTitle]}>
                            {translate('MY_ORDER')}
                        </Text>
                    </View>
                    <TouchableOpacity
                        style={styles.filterBtn}
                        activeOpacity={0.5}
                        // disabled={orderList?.length == 0}
                        onPress={() => {
                            varProvider.contentClicked = true;
                            if (isVPNConfigAccepted && !errorModal) {
                                setIsSortOpen(true)
                            }
                        }}
                        hitSlop={styles.headerBtn}>
                        <CustomIcon
                            name={'icon-sort-line'}
                            size={moderateScale(18)}
                            // style={orderList?.length > 0 ? styles.iconColor : styles.disableIconColor}
                            style={styles.iconColor}
                        />
                    </TouchableOpacity>
                </View>
            </LinearGradient>
            <View style={styles.separatorLine} />

            {!isVPNConfigAccepted &&
                <UserStatus
                    displayType={"VPN"}
                    openVpnInfo={() => { openVpnInfo() }}
                    contentClicked={varProvider.contentClicked}
                    proceedWithVPNPermission={(vpnFlag) => { proceedWithVPNPermission(vpnFlag) }}
                />
            }
            <View style={styles.textContainer}>
                <TextBox
                    searchIcon={true}
                    returnKeyType="done"
                    placeholder={translate('SEARCH')}
                    onChangeText={text => seachTextFun(text)}
                    isFromArticleNotifier={true}
                    disabled={isVPNConfigAccepted && !errorModal}
                />
                {
                    startdate && endDate &&
                    <View style={styles.startEndDateContainer}>
                        <Text
                            style={[CommonFontStyles.subTitle3_regular, styles.dateAppliedTxt]}>
                            {translate('APPLIED_FILTER')}
                        </Text>
                        <TouchableOpacity activeOpacity={0.6} style={styles.filterTxtContainer}
                            onPress={clearAll} >
                            <Text
                                style={[CommonFontStyles.subTitle3_regular, styles.dateAppliedTxt]}>
                                {startdate} {translate("TO")} {endDate}
                            </Text>
                            <View style={styles.chipIconWrapper}>
                                <CustomIcon style={styles.iconOutlined} name="icon-cross-circle-fill" />
                            </View>
                        </TouchableOpacity>
                    </View>
                }

            </View>
            {
                !errorModal && !isOrderLoading &&
                <FlatList
                    contentContainerStyle={[styles.paddingHorizontal, orderList?.length == 0 && styles.flex]}
                    data={orderList}
                    showsVerticalScrollIndicator={false}
                    ListFooterComponent={renderFooter}
                    ListEmptyComponent={renderEmpty}
                    onEndReached={handleLoadMore}
                    onEndReachedThreshold={0.5}
                    extraData={orderList}
                    ItemSeparatorComponent={separator}
                    renderItem={renderOrderItem}
                    keyExtractor={keyExtractor}
                    onScrollBeginDrag={() => scrollHandler(true)}
                    onMomentumScrollBegin={() => scrollHandler(true)}
                    onMomentumScrollEnd={() => scrollHandler(false)}
                    onScrollEndDrag={() => scrollHandler(false)}
                />
            }
            {errorModal &&
                <EmptyScreen
                    shouldCenter={true}
                    imagePath={imagePath}
                    Title={statusTitle}
                    Text={msg}
                />
            }

            {isOrderLoading && (
                <View style={styles.loadingView}>
                    <LoadingView />
                </View>
            )}
            {isSortOpen && <MyOrderSort
                startdate={startdate}
                endDate={endDate}
                selectedDateFilterFromOrder={selectedDateFilterFromOrder}
                closeCallback={() => setIsSortOpen(false)}
                hideCallback={hideOrderPopup}
            />}

            {
                showOrderDetails &&
                <MyOrderDetail
                    orderDetailItem={orderDetailItem}
                    closeCallback={closeCallback}
                    openAddTagSaveArticle={openAddTagSaveArticle} />
            }
            {varProvider.isAiChatbotEnabled &&
                <View>
                    <AIChatBotComponent scroll={scroll} />
                </View>
            }
            {
                orderInfoVisible &&
                <OrderIntendedInfo
                    orderDetailItem={orderDetailItem}
                    isVisible={orderInfoVisible}
                    closeCallback={(item) => openInfo(false, item)}
                />
            }

        </View>
    )
}

export default React.memo(MyOrders);