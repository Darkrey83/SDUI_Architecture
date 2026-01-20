import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, Platform, useWindowDimensions, StatusBar, Dimensions } from 'react-native';
import { CommonFontStyles } from '../fonts';
import { FlatList } from 'react-native-gesture-handler';
import { moderateScale } from '../utils/Scaling';
import * as apiProvider from '../utils/ApiProvider';
import ArticleCardView from './ArticleCardView';
import ArticleList from './ArticleList/index';
import EStyleSheet from 'react-native-extended-stylesheet';
import CustomIcon from './CustomIcon';
import { Fade, Placeholder, PlaceholderLine, PlaceholderMedia } from 'rn-placeholder';
import DeviceInfo from 'react-native-device-info';
import { translate } from '../locales/i18n';
import imageJson from '../config/imageJson';
import EmptyScreen from './EmptyScreen';
import { getStatusBarHeight } from './IPhoneXHelper';
import OnBoardingGuide, { mixColors } from './OnBoardingGuide';
import Tooltip from 'react-native-walkthrough-tooltip';
var imageindex = 0

const SavedArticle = ({ props, data, openDeeplink, openEResources, openWeb, identifier, changeScrollEvent, openArticleView, favoriteArticle, openModal, openTagModal, openAddTag, navigation, articleLoading, showSavedArticlesOnboarding, callBacktoDissmiss }) => {
    const { width, height } = useWindowDimensions();
    const [isExpandable, setIsExpandable] = useState(false)
    const [_height, setHeight] = useState(undefined)
    const isIndependent = props?.isIndependent ? props?.isIndependent : false;
    const language = apiProvider.getLocales();
    const headerTitle = (props?.['headerTitle'] ? props?.['headerTitle'] : '');
    const title = headerTitle[language] ? headerTitle[language] : headerTitle['en'];
    const viewAll = props?.viewAll ? props?.viewAll : false;
    const scroll = props?.scroll ? props.scroll : "VERTICAL";
    const layout = props?.layout ? props.layout : "CARD";
    const visibleRows = props?.visibleRows ? props.visibleRows : 2;
    const expanded = props?.expanded ? props.expanded : false;
    const [showPopup, setshowPopup] = useState(false)
    const bottomTabHeight = moderateScale(60);
    let cardLeftWidth, cardWidth, numberOfCards;
    const headerHeight = DeviceInfo.hasDynamicIsland() ?
        moderateScale(44) + moderateScale(20) + moderateScale(47) :
        Platform.OS == "android" ? StatusBar.currentHeight + moderateScale(44) + moderateScale(30) :
            getStatusBarHeight() + moderateScale(44) + moderateScale(46);

    useEffect(() => {
        if (showSavedArticlesOnboarding) {
            setshowPopup(true)
        } else {
            setshowPopup(false)
        }
    }, [showSavedArticlesOnboarding])

    function initMaxHeight() {
        if (width < 480) {
            numberOfCards = 1;
            cardWidth = width - moderateScale(32);
        }
        else {
            numberOfCards = 2;
            cardWidth = (width - moderateScale(48)) / 2;
        }
        var tempCardWidth = cardWidth - moderateScale(94, 0.2);
        cardLeftWidth = tempCardWidth;
    }
    initMaxHeight();

    const _renderListView = ({ item, index }) => {
        if (data.length > 0) {
            if (index % 20 == 0) {
                imageindex = 1
            } else {
                imageindex++;
            }
        }
        if (index < (numberOfCards * visibleRows) || isExpandable || expanded || scroll == 'HORIZONTAL' || isExpandable) {
            return (
                <View style={[styles.articleListMainView, { width: width }]}>
                    <ArticleList
                        data={item}
                        openArticleView={() => openArticleView(item, index, false)}
                        favoriteArticle={favoriteArticle}
                        openModal={openModal}
                        openTagModal={openTagModal}
                        navigation={navigation}
                        randomNumber={imageindex}
                    />
                </View>
            );
        }
    }
    const _renderCardView = ({ item, index }) => {
        if (data.length > 0) {
            if (index % 20 == 0) {
                imageindex = 1
            } else {
                imageindex++;
            }
        }
        if (index < (numberOfCards * visibleRows) || isExpandable || expanded || scroll == 'HORIZONTAL' || isExpandable) {
            return (
                <ArticleCardView
                    data={item}
                    openArticleView={() => openArticleView(item, index, false)}
                    favoriteArticle={favoriteArticle}
                    openModal={openModal}
                    openTagModal={openTagModal}
                    openAddTag={openAddTag}
                    navigation={navigation}
                    randomNumber={imageindex}
                    numberOfCards={numberOfCards}
                    shouldDisplayCollection={true}
                    cardWidth={cardWidth}
                />
            )
        }
    }

    const _renderEmpty = () => {
        var imagePath = imageJson.collection_empty_updated;
        var title = translate("ARTICLES_EMPTY1")
        var links = [{ name: "eResources", onPressFun: openEResources }, { name: "web", onPressFun: openWeb }];
        var isLink = true;
        return (
            <View>
                {!articleLoading &&
                    <EmptyScreen
                        imagePath={imagePath}
                        Title={title}
                        Links={links}
                        isLink={isLink}
                    />
                }
            </View>
        );
    }

    function expandCollapseFun(hideFlahOnClick) {
        if (!isExpandable) {
            var value = height - headerHeight - bottomTabHeight;
            setHeight(value)
            changeScrollEvent(false, identifier, true)
            setIsExpandable(true)
        } else {
            setHeight(undefined)
            setIsExpandable(false)
            changeScrollEvent(true, identifier, hideFlahOnClick)
        }
    }

    return (

        <View>
            <View style={styles.mainView}>
                <TouchableOpacity
                    disabled={viewAll || isIndependent ? false : true}
                    onPress={() => openDeeplink(viewAll, isIndependent)}
                    style={styles.titleView}>
                    <Tooltip
                        topAdjustment={Platform.OS === 'android' ? -StatusBar.currentHeight : 0}
                        isVisible={showPopup}
                        useReactNativeModal={true}
                        animationType
                        showChildInTooltip={false}
                        disableShadow={true}
                        backgroundColor="transparent"
                        closeOnBackgroundInteraction={false}
                        onDismiss={() => {
                            callBacktoDissmiss("showSavedArticleList");
                        }}
                        closeOnContentInteraction={true}
                        contentStyle={{
                            padding: 0, borderRadius: moderateScale(12),
                            width: Dimensions.get('window').width - 16,
                            left: -16,
                            backgroundColor: mixColors(EStyleSheet.value("$secondary"), "#00000010", 0.5),
                        }}

                        childContentSpacing={6}
                        arrowSize={{ width: moderateScale(32), height: moderateScale(10) }}
                        content={
                            <OnBoardingGuide onClick={() => {
                                // setshowPopOver(false);
                            }}
                                title={translate("ARTICLE_TITLE_GUIDE")}
                                subtitle={translate("ARTICLE_DES_GUIDE")}
                                iconName={"icon-doc-line"} />
                        }
                        placement="top"
                        onClose={() => {
                            setshowPopup(false);
                            if (Platform.OS == "android") {
                                callBacktoDissmiss("showSavedArticleList");
                            }
                        }}
                    >
                        <Text numberOfLines={1} style={[CommonFontStyles.header1_bold, styles.suggestarticleTitle]}>{title}</Text>
                    </Tooltip>
                    {viewAll &&
                        <CustomIcon onPress={() => openDeeplink(viewAll, isIndependent)} style={[CommonFontStyles.subTitle1_bold, styles.moreText, styles.viewAllStyle]} name="icon-right-line" />
                    }
                </TouchableOpacity>
                {scroll == "VERTICAL" && !expanded && data?.length > numberOfCards * visibleRows && !isIndependent &&
                    <TouchableOpacity disabled={data ? false : true} hitSlop={styles.hitSlop} style={styles.center} onPress={() => expandCollapseFun(true)}>
                        <Text style={[CommonFontStyles.header3_regular, styles.moreText]}>{isExpandable ? translate("HIDE") : translate("SHOW")}</Text>
                    </TouchableOpacity>
                }

            </View>

            <View style={isIndependent && styles.isIndependent1Style}>
                {articleLoading &&
                    <View style={[isIndependent && styles.isIndependent2Style, styles.articleLoading]}>
                        <Placeholder Animation={Fade}>
                            <PlaceholderMedia
                                color={EStyleSheet.value("$bg03")}
                                style={styles.PlaceholderMediaView}

                            ></PlaceholderMedia>
                            <PlaceholderLine width={40} color={EStyleSheet.value('$bg02')} />
                            <PlaceholderLine color={EStyleSheet.value('$bg02')} />
                            <PlaceholderLine width={70} color={EStyleSheet.value('$bg02')} />
                        </Placeholder>

                    </View>
                }
                {
                    numberOfCards && !articleLoading &&
                    <FlatList
                        columnWrapperStyle={layout == "CARD" && scroll.toUpperCase() == "VERTICAL" && numberOfCards > 1 && styles.articleLoadingList}
                        showsHorizontalScrollIndicator={false}
                        showsVerticalScrollIndicator={false}
                        data={data}
                        style={[{ height: _height, marginTop: isIndependent ? moderateScale(18) : moderateScale(16) }]}
                        contentContainerStyle={[data?.length == 0 && { height: height - moderateScale(90), justifyContent: 'center', }, (isExpandable || isIndependent) && { paddingBottom: moderateScale(90) }, scroll.toUpperCase() == "HORIZONTAL" && layout == "CARD" && { paddingRight: 16 }]}
                        numColumns={layout == "CARD" && scroll.toUpperCase() == "VERTICAL" && numberOfCards}
                        key={layout == "CARD" && scroll.toUpperCase() == "VERTICAL" && numberOfCards}
                        horizontal={scroll.toUpperCase() == "HORIZONTAL" && layout == "CARD" ? true : false}
                        renderItem={layout == "CARD" ? _renderCardView : _renderListView}
                        keyExtractor={(item) => item.id}
                        ListEmptyComponent={_renderEmpty}
                        scrollEnabled={(scroll.toUpperCase() == "HORIZONTAL" || isExpandable || isIndependent || isExpandable) ? true : false}
                    />
                }
            </View>
        </View>
    )
}

export default React.memo(SavedArticle)

const styles = EStyleSheet.create({
    mainView: {
        flexDirection: "row",
        marginHorizontal: moderateScale(16),
        justifyContent: 'space-between'
    },
    titleView: {
        width: "80%",
        flexDirection: 'row',
        justifyContent: 'flex-start',
        alignItems: 'center'
    },
    viewAllStyle: {
        fontSize: moderateScale(10),
        marginLeft: moderateScale(4)
    },
    isIndependent1Style: {
        marginTop: moderateScale(6)
    },
    isIndependent2Style: {
        marginTop: moderateScale(14)
    },
    PlaceholderMediaView: {
        borderRadius: moderateScale(4),
        width: "100%",
        height: moderateScale(120),
        marginBottom: moderateScale(14)
    },
    articleListMainView: {
        paddingHorizontal: moderateScale(16, 0.8)
    },
    suggestarticleTitle: {
        color: '$text1',
    },
    articleLoadingList: {
        flex: 1,
        marginHorizontal: moderateScale(8),
        justifyContent: 'flex-start',
    },
    moreText: {
        color: '$text1',
    },
    articleLoading: {
        flex: 1,
        paddingHorizontal: 16,
        marginTop: 8,
        marginBottom: 16
    },
})