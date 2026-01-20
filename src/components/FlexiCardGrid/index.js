import { View, Text, Platform, StatusBar, TouchableOpacity, useWindowDimensions } from 'react-native'
import React, { memo, useState } from 'react'
import { moderateScale } from '../../utils/Scaling'
import EStyleSheet from 'react-native-extended-stylesheet';
import { CommonFontStyles } from '../../fonts';
import FlexiLandscapeView from './FlexiLandscapeView'
import * as apiProvider from '../../utils/ApiProvider'
import DeviceInfo, { isTablet } from 'react-native-device-info';
import { getStatusBarHeight } from '../IPhoneXHelper';
import { translate } from '../../locales/i18n';
import { Placeholder, Fade, PlaceholderLine, PlaceholderMedia } from 'rn-placeholder';
import * as varProvider from '../../utils/VarProvider';
import CustomIcon from '../CustomIcon';
import { FlatList } from 'react-native-gesture-handler';
import FlexiSquareView from './FlexiSquareView';
import FlexiPortraitView from './FlexiPortraitView';
var imageIndex = 0;

const FlexiCardGrid = ({ props, data, changeScrollEvent, identifier, isVPNConfigAccepted, isConnected, isVPNOptional, onTap, openDeeplink, componentType, openDesc, titleAvailable, subTitleAvailable, apiType, internalApiId }) => {
    const [isExpandable, setIsExpandable] = useState(false)
    const [height, setHeight] = useState(undefined)
    const { width } = useWindowDimensions();
    const totalViewHeight = Platform.OS == "ios" ? useWindowDimensions().height : useWindowDimensions().height;
    const bottomTabHeight = moderateScale(60);
    const headerHeight = DeviceInfo.hasDynamicIsland() ?
        moderateScale(44) + moderateScale(20) + moderateScale(47) :
        Platform.OS == "android" ? StatusBar.currentHeight + moderateScale(44) + moderateScale(30) :
            getStatusBarHeight() + moderateScale(44) + moderateScale(46);
    const language = apiProvider.getLocales();
    const layout = props.layout ? props.layout : 'SQUARE';
    const defaultWidth = layout == "LANDSCAPE" ? 328 : 156;
    const itemBackground = props.background == false ? false : true;
    const networkDriven = props.networkDriven == undefined ? true : props.networkDriven;
    const userApproval = props.userApproval == undefined ? true : props.userApproval;
    const viewAll = props.viewAll ? props.viewAll : false;
    const isIndependent = props.isIndependent ? props.isIndependent : false;
    const expanded = props.expanded ? props.expanded : (isIndependent ? true : false);
    const scroll = props.scroll && !isIndependent ? props.scroll.toUpperCase() : "VERTICAL";
    const visibleRows = props.visibleRows ? props.visibleRows : 1;
    const headerTitle = (props?.['headerTitle'] ? props?.['headerTitle'] : '');
    const title = headerTitle[language] ? headerTitle[language] : headerTitle['en'];
    const itemWidth = props.width ? props.width : defaultWidth;
    const itemPadding = itemBackground ? props.isPadding == true ? true : false : false;
    const itemInOneRow = Math.round(width / moderateScale(itemWidth));
    const finalColumnWidth = scroll == 'HORIZONTAL' ? moderateScale(itemWidth) : (width - moderateScale(16)) / itemInOneRow;
    const showTitle = props.showTitle == false ? false : true;
    const istitleAvailable = titleAvailable && showTitle ? true : false;

    function getItemHeight() {
        var tempHeight;
        if (layout == "LANDSCAPE") {
            tempHeight = (finalColumnWidth * 9) / 16;
        } else if (layout == "PORTRAIT") {
            tempHeight = finalColumnWidth * 1.3
        } else if (layout == "SQUARE") {
            tempHeight = finalColumnWidth
        }
        return tempHeight;
    }

    const finalColumnHeight = getItemHeight();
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
    function callBackHide() {
        isExpandable && !(varProvider.currentUserStatus == "APPROVED" && (isVPNConfigAccepted || isVPNOptional)) && expandCollapseFun(false);
    }

    const _renderEmptyItem = () => (
        <Placeholder Animation={showError ? null : Fade}>
            <View style={[isIndependent && { marginTop: moderateScale(14) }, { flexDirection: 'row' }, scroll == "VERTICAL" && { flexWrap: 'wrap' }, showError && { justifyContent: 'center' }]}>
                {holderArray.map((temp, index) => (
                    <View key={index}>
                        <View style={[{ width: finalColumnWidth, padding: moderateScale(8), alignItems: 'center' }]}>
                            <Placeholder Animation={showError ? null : Fade}>
                                <PlaceholderMedia
                                    color={EStyleSheet.value("$bg02")}
                                    style={{
                                        width: "100%",
                                        borderRadius: moderateScale(4),
                                        height: layout == "LANDSCAPE" ? finalColumnHeight : finalColumnHeight - moderateScale(16),
                                        marginBottom: moderateScale(16),
                                    }}
                                ></PlaceholderMedia>
                                <PlaceholderLine color={EStyleSheet.value('$bg02')} />
                                <PlaceholderLine color={EStyleSheet.value('$bg02')} />
                            </Placeholder>
                        </View>
                    </View>
                ))
                }
            </View>
        </Placeholder >
    )

    const renderItem = ({ item, index }) => {
        if (data.length > 0) {
            if (index % 20 == 0) {
                imageIndex = 1
            } else {
                imageIndex++;
            }
        }
        if (index < itemInOneRow * visibleRows || isExpandable || expanded || scroll === "HORIZONTAL") {
            return (
                <>
                    {
                        layout == "LANDSCAPE" &&
                        <View key={index} style={[
                            scroll == 'HORIZONTAL' && !isExpandable && { padding: moderateScale(8), width: finalColumnWidth },
                            (scroll == "VERTICAL" || isExpandable) && { width: finalColumnWidth, padding: moderateScale(8) }]}>
                            <FlexiLandscapeView
                                identifier={identifier}
                                componentType={componentType}
                                grayOut={shouldGrayOut ? 1 : 0}
                                opacity={shouldGrayOut ? 0.3 : 1}
                                data={item}
                                onTap={[onTap, () => shouldGrayOut && callBackHide()]}
                                index={index}
                                networkDriven={networkDriven}
                                titleAvailable={istitleAvailable}
                                subTitleAvailable={subTitleAvailable}
                                itemBackground={itemBackground}
                                finalColumnWidth={finalColumnWidth}
                                finalColumnHeight={finalColumnHeight}
                                itemPadding={itemPadding}
                                openDesc={openDesc}
                                showTitle={showTitle}
                                sequelNumber={imageIndex}
                                apiType={apiType}
                                internalApiId={internalApiId}
                            />
                        </View>
                    }
                    {
                        layout == "PORTRAIT" &&
                        <View key={index} style={[
                            scroll == 'HORIZONTAL' && !isExpandable && { padding: moderateScale(8), width: finalColumnWidth },
                            (scroll == "VERTICAL" || isExpandable) && { width: finalColumnWidth, padding: moderateScale(8) }]}>
                            <FlexiPortraitView
                                identifier={identifier}
                                componentType={componentType}
                                grayOut={shouldGrayOut ? 1 : 0}
                                opacity={shouldGrayOut ? 0.3 : 1}
                                data={item}
                                onTap={[onTap, () => shouldGrayOut && callBackHide()]}
                                index={index}
                                networkDriven={networkDriven}
                                titleAvailable={istitleAvailable}
                                subTitleAvailable={subTitleAvailable}
                                itemBackground={itemBackground}
                                finalColumnWidth={finalColumnWidth}
                                finalColumnHeight={finalColumnHeight}
                                itemPadding={itemPadding}
                                openDesc={openDesc}
                                showTitle={showTitle}
                                sequelNumber={imageIndex}
                                apiType={apiType}
                                internalApiId={internalApiId}
                            />
                        </View>
                    }
                    {
                        layout == "SQUARE" &&
                        <View key={index} style={[
                            scroll == 'HORIZONTAL' && !isExpandable && { padding: moderateScale(8), width: finalColumnWidth },
                            (scroll == "VERTICAL" || isExpandable) && { width: finalColumnWidth, padding: moderateScale(8) }]}>
                            <FlexiSquareView
                                identifier={identifier}
                                componentType={componentType}
                                grayOut={shouldGrayOut ? 1 : 0}
                                opacity={shouldGrayOut ? 0.3 : 1}
                                data={item}
                                onTap={[onTap, () => shouldGrayOut && callBackHide()]}
                                index={index}
                                networkDriven={networkDriven}
                                titleAvailable={istitleAvailable}
                                subTitleAvailable={subTitleAvailable}
                                itemBackground={itemBackground}
                                finalColumnWidth={finalColumnWidth}
                                finalColumnHeight={finalColumnHeight}
                                itemPadding={itemPadding}
                                openDesc={openDesc}
                                showTitle={showTitle}
                                sequelNumber={imageIndex}
                                apiType={apiType}
                                internalApiId={internalApiId}
                            />
                        </View>
                    }
                </>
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

    function expandCollapseFun(hideFlahOnClick) {
        if (!isExpandable) {
            var value = totalViewHeight - headerHeight - bottomTabHeight;
            setHeight(value)
            changeScrollEvent(false, identifier, true)
            setIsExpandable(true)
        } else {
            setHeight(undefined)
            setIsExpandable(false)
            changeScrollEvent(true, identifier, hideFlahOnClick)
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
                {scroll == "VERTICAL" && !expanded && data?.length > itemInOneRow * visibleRows && !showError && !isIndependent &&
                    <TouchableOpacity disabled={data ? false : true} hitSlop={styles.hitSlop} style={styles.center} onPress={() => expandCollapseFun(true)}>
                        <Text style={[CommonFontStyles.header3_regular, networkDriven ? (isConnected && (isVPNConfigAccepted || isVPNOptional)) ? styles.moreText : styles.diableText : styles.moreText]}>{isExpandable ? translate("HIDE") : translate("SHOW")}</Text>
                    </TouchableOpacity>
                }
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
                style={[{ height: height }, isIndependent && { marginTop: moderateScale(10) }]}
                scrollEnabled={(scroll == "HORIZONTAL" || isExpandable || isIndependent) ? true : false}
                contentContainerStyle={[{ paddingHorizontal: moderateScale(8) }, isExpandable && { paddingBottom: moderateScale(96) }, isExpandable && { paddingBottom: moderateScale(96) }, isIndependent && { marginTop: moderateScale(10) }]}
            />
        </View>
    )
}

export default memo(FlexiCardGrid);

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
    articleCardItem: {
        marginBottom: moderateScale(16),
        elevation: moderateScale(5),
        backgroundColor: "$white",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        borderRadius: 4,
        shadowColor: "$shadow1"
    },
    articleLoadingList: {
        flex: 1,
        justifyContent: 'space-evenly',
    },
    item: {
        backgroundColor: 'transparent',
        alignItems: 'center',
        justifyContent: 'center',
        margin: moderateScale(8),
    },
    itemInvisible: {
        backgroundColor: 'transparent',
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
    imgStyle: {
        width: moderateScale(56),
        height: moderateScale(56),
        marginEnd: moderateScale(14),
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
    }
})