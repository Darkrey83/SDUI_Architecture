import { View, Text, Dimensions, TouchableOpacity, StatusBar, Platform, useWindowDimensions } from 'react-native'
import React, { memo, useState } from 'react'
import { moderateScale } from '../../utils/Scaling'
import * as apiProvider from '../../utils/ApiProvider';
import { FlatList } from 'react-native-gesture-handler';
import EStyleSheet from 'react-native-extended-stylesheet';
import { CommonFontStyles } from '../../fonts';
import ImgGridWidget from './ImgGridWidget';
import DeviceInfo from 'react-native-device-info';
import { getStatusBarHeight } from '../IPhoneXHelper';
import { translate } from '../../locales/i18n';
import * as varProvider from '../../utils/VarProvider';
import { Placeholder, Fade, PlaceholderMedia } from 'rn-placeholder';
import CustomIcon from '../CustomIcon';

const totalViewHeight = Platform.OS == "ios" ? Dimensions.get('window').height : Dimensions.get('screen').height;
const bottomTabHeight = moderateScale(60, 0.8);
const headerHeight = DeviceInfo.hasDynamicIsland() ?
    moderateScale(44, 0.8) + moderateScale(20, 0.8) + moderateScale(47, 0.8) :
    Platform.OS == "android" ? StatusBar.currentHeight + moderateScale(44, 0.8) + moderateScale(30, 0.8) :
        getStatusBarHeight() + moderateScale(44, 0.8) + moderateScale(46, 0.8);
var imageindex = 0

const ImageGrid = memo(({ props, changeScrollEvent, data, identifier, faviconImageError, isConnected, isVPNConfigAccepted, isVPNOptional, onTap, openDeeplink, componentType, openDesc, titleAvailable, subTitleAvailable, apiType, internalApiId }) => {
    const visibleRows = props.visibleRows ? props.visibleRows : 2;
    const [isExpandable, setIsExpandable] = useState(false)
    const [height, setHeight] = useState(undefined)
    const { width } = useWindowDimensions();
    const layout = props.layout ? props.layout : "IMAGE_WITH_TITLE";
    const isIndependent = props.isIndependent ? props.isIndependent : false;
    const expanded = props.expanded ? props.expanded : (isIndependent ? true : false);
    const scroll = props.scroll && !isIndependent ? props.scroll.toUpperCase() : "VERTICAL";
    const networkDriven = props.networkDriven == undefined ? true : props.networkDriven;
    const userApproval = props.userApproval == undefined ? true : props.userApproval;
    const viewAll = props.viewAll ? props.viewAll : false;
    const snapIntervalHorizontal = layout == "IMAGE_WITH_TITLE" ? moderateScale(162) : moderateScale(284);
    const snapIntervalVertical = layout == "IMAGE_WITH_TITLE" ? moderateScale(212) : moderateScale(154);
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
    const renderItem = ({ item, index }) => {
        if (index < (itemInOneRow * visibleRows) || isExpandable || expanded || scroll == 'HORIZONTAL') {
            if (item.empty === true) {
                return <View style={[styles.item, styles.itemInvisible]} />;
            }
            if (data.length > 0) {
                if (index % 20 == 0) {
                    imageindex = 1
                } else {
                    imageindex++;
                }
            }
            return (
                <View key={index} style={[scroll == 'HORIZONTAL' && !isExpandable && { marginStart: moderateScale(16), paddingVertical: moderateScale(8) }, (scroll == "VERTICAL" || isExpandable) && { width: finalColumnWidth, paddingHorizontal: moderateScale(8), paddingVertical: moderateScale(8) }]}>
                    <ImgGridWidget
                        scroll={scroll}
                        identifier={identifier}
                        componentType={componentType}
                        id={item.id}
                        index={index}
                        grayOut={shouldGrayOut ? 1 : 0}
                        opacity={shouldGrayOut ? 0.3 : 1}
                        onTap={[onTap, () => shouldGrayOut && callBackHide()]}
                        item={item}
                        layout={layout}
                        faviconImageError={faviconImageError}
                        openDesc={openDesc}
                        networkDriven={networkDriven}
                        titleAvailable={titleAvailable}
                        subTitleAvailable={subTitleAvailable}
                        sequelNumber={imageindex}
                        apiType={apiType}
                        internalApiId={internalApiId}
                    />
                </View>
            );
        }
    };

    const getItemInOneRow = () => {
        if (layout == "IMAGE_WITH_TITLE") {
            let tempcol = Math.floor((width - moderateScale(32)) / moderateScale(156))
            return tempcol
        } else {
            let tempcol = Math.floor((width - moderateScale(32)) / moderateScale(278))
            return tempcol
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

    const renderEmptyItem = () => {
        if (scroll == "VERTICAL") {
            return (
                <Placeholder Animation={showError ? null : Fade}>
                    <View style={[isIndependent && { marginTop: moderateScale(14) }, { flexDirection: 'row', flexWrap: 'wrap', justifyContent: "center" }]}>
                        {holderArray.map((temp, index) => (
                            <View key={index} style={[{ width: finalColumnWidth, padding: moderateScale(8) }]}>
                                <PlaceholderMedia
                                    style={[layout == "IMAGE_WITH_TITLE" ? styles.bannerImgTxtView : styles.bannerImgView]}
                                    color={EStyleSheet.value("$bg02")} />
                            </View>
                        ))}
                    </View>
                </Placeholder>)
        }
        else {
            return (
                <Placeholder Animation={showError ? null : Fade}>
                    <View style={[{ flex: 1, flexDirection: 'row', marginStart: moderateScale(16), justifyContent: 'center' }]}>
                        {holderArray.map((temp, index) => (
                            <View key={index} style={[{ marginEnd: moderateScale(16), marginTop: moderateScale(8) }]}>
                                <PlaceholderMedia
                                    style={[layout == "IMAGE_WITH_TITLE" ? styles.bannerImgTxtView : styles.bannerImgView, styles.vertical]}
                                    color={EStyleSheet.value("$bg02")}
                                />
                            </View>
                        ))}
                    </View>
                </Placeholder>)
        }
    }

    const language = apiProvider.getLocales();
    const headerTitle = (props?.['headerTitle'] ? props?.['headerTitle'] : '');
    const title = headerTitle[language] ? headerTitle[language] : headerTitle['en']
    const itemInOneRow = getItemInOneRow();
    const finalColumnWidth = (width - moderateScale(16)) / itemInOneRow
    const holderArray = Array.from({ length: scroll == "HORIZONTAL" ? 10 : (itemInOneRow * visibleRows) });
    const showError = data == "error" || (userApproval && varProvider.currentUserStatus != "APPROVED") || data?.length == 0;
    return (
        <View style={[showError && { opacity: 0.3 }, { paddingBottom: moderateScale(16) }]}>
            <View style={styles.mainContainer}>
                <TouchableOpacity disabled={viewAll ? false : true} onPress={() => openDeeplink(viewAll, isIndependent)} style={{ width: "80%", flexDirection: 'row', justifyContent: 'flex-start', alignItems: 'center' }}>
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
            <View>
                {showError &&
                    <View style={styles.showErrorView}>
                        <CustomIcon style={{ alignSelf: 'center', fontSize: moderateScale(20), paddingBottom: 6 }} name={varProvider.currentUserStatus != "APPROVED" ? "icon-lock-line" : "icon-error-line"} />
                        <Text style={[{ textAlign: 'center' }, CommonFontStyles.subTitle1_bold]}>{selectErrorText()}</Text>
                    </View>
                }
                <FlatList
                    showsHorizontalScrollIndicator={false}
                    bounces={false}
                    pagingEnabled={scroll == 'HORIZONTAL' ? true : false}
                    snapToInterval={scroll == 'HORIZONTAL' && !isExpandable ? snapIntervalHorizontal : undefined}  // Scroll one item at a time
                    decelerationRate={scroll == 'HORIZONTAL' ? "fast" : "normal"}
                    horizontal={(scroll == 'HORIZONTAL' && !isExpandable) ? true : false}
                    data={showError ? [] : data}
                    numColumns={scroll == 'VERTICAL' && itemInOneRow}
                    key={scroll == 'VERTICAL' && itemInOneRow}
                    style={[{ height: height }, isIndependent && { marginTop: moderateScale(10) }]}
                    renderItem={renderItem}
                    keyExtractor={(item) => item?.id}
                    contentContainerStyle={[scroll == "VERTICAL" && { paddingHorizontal: moderateScale(8) }, scroll == "HORIZONTAL" && { paddingEnd: moderateScale(16) }, isExpandable && { paddingBottom: moderateScale(82) }, isIndependent && { marginTop: moderateScale(10) }]}
                    scrollEnabled={(scroll == "HORIZONTAL" || isExpandable || isIndependent) ? true : false}
                    ListEmptyComponent={renderEmptyItem}
                />
            </View>
        </View>


    )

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
})

export default memo(ImageGrid);

const styles = EStyleSheet.create({
    container: {
        flex: 1,
    },
    mainContainer: {
        marginBottom: moderateScale(8),
        paddingHorizontal: moderateScale(16),
        flexDirection: "row",
        justifyContent: 'space-between'
    },
    item: {
        backgroundColor: 'transparent',
        alignItems: 'center',
        justifyContent: 'center',
        flex: 1
    },
    itemInvisible: {
        backgroundColor: 'transparent',
    },
    flex: {
        flex: 1,
        marginHorizontal: moderateScale(16, 0.8),
    },
    headingTxt: {
        color: "$text1",
    },
    moreText: {
        color: '$text1',
    },
    mainView: {
        marginHorizontal: moderateScale(16, 0.8),
        borderRadius: moderateScale(4, 0.8),
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '$white',
        width: moderateScale(194, 0.8),
        height: moderateScale(124, 0.8),
        shadowColor: "$shadow1",
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: 0.23,
        shadowRadius: 2.62,

        elevation: 4,
    },
    iv: {
        height: 60,
        width: 120,
    },
    hitSlop: {
        top: moderateScale(12, 0.8),
        bottom: moderateScale(12, 0.8),
        left: moderateScale(12, 0.8),
        right: moderateScale(12, 0.8)
    },
    diableText: {
        color: "$text9",
    },
    imgGridLoadingList: {
        flex: 1,
        justifyContent: 'space-around',
    },
    bannerImgView: {
        width: '100%',
        borderRadius: moderateScale(4),
        minWidth: moderateScale(268),
        height: moderateScale(138),
    },
    bannerVerticalImgView: {
        borderRadius: moderateScale(4, 0.8),
        width: '80%',
        height: moderateScale(138, 0.8),
    },
    loaderScrollView: {
        height: "100%",
        marginBottom: 8
    },
    bannerImgTxtView: {
        minWidth: moderateScale(146),
        width: '100%',
        height: moderateScale(220),
        borderRadius: moderateScale(4),
    },
    horizontal: {
        marginEnd: moderateScale(12, 0.8),
    },
    vertical: {
        marginTop: moderateScale(8, 0.8),
    },
    bottom: {
        marginBottom: moderateScale(16, 0.8),
    },
    showErrorView: {
        zIndex: 99,
        position: "absolute",
        left: 0,
        right: 0,
        top: 0,
        bottom: 0,
        justifyContent: 'center'
    }
})