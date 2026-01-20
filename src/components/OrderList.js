import { View, Text, TouchableOpacity, useWindowDimensions } from 'react-native'
import React, { memo, useState } from 'react'
import { moderateScale } from '../utils/Scaling'
import EStyleSheet from 'react-native-extended-stylesheet';
import { CommonFontStyles } from '../fonts';
import * as apiProvider from '../utils/ApiProvider'
import { isTablet } from 'react-native-device-info';
import { translate } from '../locales/i18n';
import { Placeholder, Fade, PlaceholderMedia } from 'rn-placeholder';
import * as varProvider from '../utils/VarProvider';
import CustomIcon from './CustomIcon';
import { FlatList } from 'react-native-gesture-handler';
import * as colorUtils from '../utils/colorUtils';
import moment from 'moment';
import { OrientationType, useDeviceOrientationChange } from 'react-native-orientation-locker';
import * as MyOrderUtils from "../utils/MyOrderUtils";

const OrderList = ({ props, data, isVPNConfigAccepted, isConnected, isVPNOptional, onTap, openDeeplink, identifier }) => {
    const [isExpandable, setIsExpandable] = useState(false)
    const [itemWidth, setItemWidth] = useState(isTablet() ? 480 : (varProvider?.locale?.languageCode === "tr" || varProvider?.locale?.languageCode === "es") ? 346 : 330)
    const { width } = useWindowDimensions();
    const language = apiProvider.getLocales();
    const networkDriven = props.networkDriven == undefined ? true : props.networkDriven;
    const userApproval = props.userApproval == undefined ? true : props.userApproval;
    const viewAll = props.viewAll ? props.viewAll : false;
    const isIndependent = props.isIndependent ? props.isIndependent : false;
    const expanded = props.expanded ? props.expanded : (isIndependent ? true : false);
    const scroll = data?.length == 1 ? "VERTICAL" : "HORIZONTAL";
    const visibleRows = props.visibleRows ? props.visibleRows : 1;
    const headerTitle = (props?.['headerTitle'] ? props?.['headerTitle'] : '');
    const title = headerTitle[language] ? headerTitle[language] : headerTitle['en'];
    const itemInOneRow = Math.round(width / moderateScale(itemWidth));
    const finalColumnWidth = scroll == 'HORIZONTAL' ? (isTablet() ? moderateScale(itemWidth - 32) : moderateScale(itemWidth)) : (width - moderateScale(16)) / itemInOneRow;
    const snapIntervalHorizontal = finalColumnWidth;

    const holderArray = Array.from({ length: scroll == "HORIZONTAL" ? 8 : (itemInOneRow * visibleRows) });
    function checkifGrayout() {
        if ((!userApproval || varProvider.currentUserStatus == "APPROVED") && isConnected) {
            if (!networkDriven || isVPNConfigAccepted || isVPNOptional) {
                return false
            } else {
                return true
            }
        } else {
            return true
        }
    }
    const shouldGrayOut = checkifGrayout();
    useDeviceOrientationChange((orientation) => {
        if (isTablet()) {
            if (orientation.includes(OrientationType.PORTRAIT)) {
                setItemWidth(480)
            } else {
                setItemWidth(650)
            }
        }
    })

    const renderOrderStatusBgColor = (orderState) => {
        let color;
        switch (orderState) {
            case 'PENDING':
                color = colorUtils.hexToRgbA(EStyleSheet.value('$membershipstatus2'), .2);
                break;
            case 'SUCCESS':
                color = colorUtils.hexToRgbA(EStyleSheet.value('$membershipstatus1'), .2);
                break;
            case 'FAILED':
                color = colorUtils.hexToRgbA(EStyleSheet.value('$membershipstatus3'), .2);
                break;
            case 'REQUESTED':
                color = colorUtils.hexToRgbA(EStyleSheet.value('$membershipstatus2'), .2);
                break;
            case 'REJECTED':
                color = colorUtils.hexToRgbA(EStyleSheet.value('$membershipstatus3'), .2);
                break;
            case 'APPROVED':
                color = colorUtils.hexToRgbA(EStyleSheet.value('$membershipstatus1'), .2);
                break;
            default:
                color = colorUtils.hexToRgbA(EStyleSheet.value('$membershipstatus3'), .2);
                break;
        }
        return color;
    };

    const _renderEmptyItem = () => (
        <Placeholder Animation={showError ? null : Fade}>
            <View style={[isIndependent && { marginTop: moderateScale(14) }, { flexDirection: 'row' }, scroll == "VERTICAL" && { flexWrap: 'wrap' }, showError && { justifyContent: 'center' }]}>
                {holderArray.map((temp, index) => (
                    <View key={index}>
                        <View style={[{ width: finalColumnWidth, padding: moderateScale(8), alignItems: 'center' }]}>
                            <Placeholder Animation={showError ? null : Fade}>
                                <PlaceholderMedia color={EStyleSheet.value('$bg02')}
                                    style={{
                                        borderRadius: moderateScale(4),
                                        width: "100%",
                                        height: moderateScale(120),
                                        marginBottom: moderateScale(14)
                                    }} />
                            </Placeholder>
                        </View>
                    </View>
                ))
                }
            </View>
        </Placeholder >
    )

    const renderItem = ({ item, index }) => {
        if (index < itemInOneRow * visibleRows || isExpandable || expanded || scroll === "HORIZONTAL") {
            return (
                <View key={index} style={[
                    scroll == 'HORIZONTAL' && !isExpandable && { padding: moderateScale(8), width: finalColumnWidth },
                    (scroll == "VERTICAL" || isExpandable) && { width: finalColumnWidth, padding: moderateScale(8) }]}>
                    <TouchableOpacity
                        onPress={() => onTap(item, identifier)}
                        activeOpacity={0.8}
                        style={[styles.mainNotifierCardContainer, shouldGrayOut && styles.shouldGrayOut]}>
                        <View style={styles.container}>
                            <View style={styles.topRowCenter}>
                                <View style={styles.beforeSenderIconView}>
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
                                <View style={[styles.statusContainer, { backgroundColor: renderOrderStatusBgColor(item.orderState) }]}>
                                    <Text style={[CommonFontStyles.header1_bold, styles.statusTxt]}>
                                        {translate("STATUS") + ": "}
                                    </Text>
                                    <Text style={[CommonFontStyles.header1_bold, styles.statusTxt, {
                                        color: MyOrderUtils.renderOrderStatusColor(item.orderState)
                                    }]}>
                                        {MyOrderUtils.renderOrderStatus(item.orderState === "REQUESTED" ? "PENDING" : item.orderState)}
                                    </Text>
                                </View>
                            </View>
                            <Text
                                style={[CommonFontStyles.header1_bold, styles.title]}
                                numberOfLines={3}>
                                {item.title}
                            </Text>
                            <View style={styles.rowCenter}>
                                {
                                    item.orderDetails.orderid &&
                                    <View style={[styles.rowCenter]}>
                                        <Text style={[CommonFontStyles.subTitle2_medium, styles.orderText]}>
                                            {translate("ORDER_ID") + ": "}
                                        </Text>
                                        <Text numberOfLines={1} style={[CommonFontStyles.subTitle2_medium, styles.orderText]}>
                                            {item.orderDetails.orderid}
                                        </Text>
                                    </View>
                                }
                                {item.orderDetails.orderid && <Text style={styles.pipeLineView}>|</Text>}
                                <Text style={[CommonFontStyles.subTitle2_medium, styles.orderText]}>
                                    {translate("ORDER_DATE") + ": "}
                                </Text>
                                <Text numberOfLines={1} style={[CommonFontStyles.subTitle2_medium, styles.orderText]}>
                                    {moment(item.createdAt).format('M/D/YYYY')}
                                </Text>
                            </View>
                        </View>
                    </TouchableOpacity>
                </View>
            );
        }
    }

    const selectErrorText = () => {
        if (!isConnected) {
            return translate("PLEASE_CONNECT")
        } else if (varProvider.currentUserStatus == "ARCHIVED") {
            return translate("ACCOUNT_DELETED")
        } else if (varProvider.currentUserStatus != "APPROVED") {
            return translate("SDUI_ERRO_USER_STATUS")
        } else if (data == "error") {
            return translate("SDUI_ERRO_ERR")
        } else {
            return translate("SDUI_ERRO_NODATA")
        }
    }

    const showError = data == "error" || (userApproval && varProvider.currentUserStatus != "APPROVED") || data?.length == 0;
    return (
        <View style={[showError && { opacity: 0.3 }, { paddingBottom: moderateScale(16) }]}>
            <View style={styles.mainContainer}>
                <TouchableOpacity disabled={viewAll ? false : true} onPress={() => openDeeplink(viewAll, isIndependent)} style={styles.showErrorView}>
                    <View>
                        <Text numberOfLines={1} style={[CommonFontStyles.header1_bold, networkDriven ? ((isConnected && (isVPNConfigAccepted || isVPNOptional)) ? styles.moreText : styles.diableText) : styles.moreText]}>{title}</Text>
                    </View>
                    {viewAll &&
                        <CustomIcon onPress={() => openDeeplink(viewAll, isIndependent)} style={[CommonFontStyles.subTitle1_bold, networkDriven ? ((isConnected && (isVPNConfigAccepted || isVPNOptional)) ? styles.moreText : styles.diableText) : styles.moreText, { maxWidth: "10%", fontSize: moderateScale(10), marginLeft: moderateScale(4) }]} name="icon-right-line" />
                    }
                </TouchableOpacity>
            </View>
            {showError &&
                <View style={styles.showErrorBottomView}>
                    <CustomIcon style={{ fontSize: moderateScale(20), paddingBottom: 6 }} name={varProvider.currentUserStatus != "APPROVED" ? "icon-lock-line" : "icon-error-line"} />
                    <Text style={[{ width: moderateScale(width - 64), textAlign: 'center' }, CommonFontStyles.subTitle1_bold]}>{selectErrorText()}</Text>
                </View>
            }
            <FlatList
                bounces={false}
                showsHorizontalScrollIndicator={false}
                pagingEnabled={scroll == 'HORIZONTAL' ? true : false}
                snapToInterval={scroll == 'HORIZONTAL' && !isExpandable ? snapIntervalHorizontal : undefined}  // Scroll one item at a time
                decelerationRate={scroll == 'HORIZONTAL' ? "fast" : "normal"}
                data={showError ? [] : data}
                numColumns={scroll == 'VERTICAL' && itemInOneRow}
                key={scroll == 'VERTICAL' && itemInOneRow}
                horizontal={(scroll == 'HORIZONTAL' && !isExpandable) ? true : false}
                renderItem={renderItem}
                ListEmptyComponent={_renderEmptyItem}
                keyExtractor={(item, index) => item.id + String(index)}
                style={[isIndependent && { marginTop: moderateScale(10) }]}
                scrollEnabled={(scroll == "HORIZONTAL" || isExpandable || isIndependent) ? true : false}
                contentContainerStyle={[{ paddingHorizontal: moderateScale(8) }, isExpandable && { paddingBottom: moderateScale(96) }, isExpandable && { paddingBottom: moderateScale(96) }, isIndependent && { marginTop: moderateScale(10) }]}
            />
        </View>
    )
}

export default memo(OrderList);

const styles = EStyleSheet.create({
    container: {
        flex: 1,
    },
    mainContainer: {
        justifyContent: 'space-between',
        marginBottom: moderateScale(8),
        paddingHorizontal: moderateScale(16),
        flexDirection: "row",
    },
    flex: {
        flex: 1,
        marginHorizontal: moderateScale(16)
    },
    moreText: {
        color: '$text1',
    },
    diableText: {
        color: "$text9",
    },
    showErrorView: {
        width: "80%",
        flexDirection: 'row',
        justifyContent: 'flex-start',
        alignItems: 'center'
    },
    showErrorBottomView: {
        zIndex: 99,
        position: "absolute",
        justifyContent: 'center',
        alignItems: 'center',
        left: 0,
        right: 0,
        bottom: 0,
        top: 0
    },
    mainNotifierCardContainer: {
        height: isTablet() ? moderateScale(130, .4) : moderateScale(130),
        borderRadius: moderateScale(4),
        paddingVertical: moderateScale(10),
        paddingHorizontal: moderateScale(8),
        backgroundColor: '$white',
        flexDirection: 'row',
    },
    rowCenter: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    topRowCenter: {
        justifyContent: 'space-between',
        flexDirection: 'row',
        alignItems: 'center',
    },
    beforeSenderIconView: {
        alignItems: 'center',
        flex: 1,
        flexDirection: 'row'
    },
    shouldGrayOut: {
        opacity: 0.3
    },
    senderIconView: {
        marginRight: moderateScale(10),
    },
    iconRight: {
        color: '$iconOther'
    },
    instituteTitle: {
        flex: 1,
        fontSize: moderateScale(14, .3),
        marginEnd: moderateScale(10),
        color: '$text8'
    },
    title: {
        color: '$text1',
        paddingTop: moderateScale(8),
        paddingBottom: moderateScale(6),
        width: '100%',
    },
    subTitle: {
        marginTop: moderateScale(2),
        color: '$text9'
    },

    orderDateTxt: {
        fontSize: moderateScale(12, .3),
        color: '$text1',
    },
    statusTxt: {
        fontSize: moderateScale(10, .3),
        color: '$text1',
    },
    domainTxt: {
        fontSize: moderateScale(12, .3),
        color: '$text9',
    },
    orderDetailTxtMargin: {
        marginTop: moderateScale(8)
    },
    statusContainer: {
        borderRadius: moderateScale(20),
        paddingVertical: moderateScale(6),
        paddingHorizontal: moderateScale(12),
        flexDirection: 'row',
        justifyContent: 'flex-end'
    },
    orderText: {
        fontSize: moderateScale(12, .3),
        color: "$text4"
    },
    pipeLineView: {
        marginHorizontal: moderateScale(8),
        color: "$text4"
    }
})