import { TouchableOpacity, Text, View, Platform } from 'react-native'
import React, { useCallback, useEffect, useState } from 'react'
import LinearGradient from 'react-native-linear-gradient'
import styles from './styles'
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view'
import CustomIcons from '../CustomIcon'
import * as varProvider from '../../utils/VarProvider'
import * as homeProvider from '../../utils/HomeProvider'
import * as suggestRecentSearchProvider from '../../utils/SuggestRecentSearchProvider'
import { moderateScale } from '../../utils/Scaling'
import PropTypes from 'prop-types';
import * as connection from '../../utils/Connection';
import { CommonFontStyles } from '../../fonts'
import { translate } from '../../locales/i18n'
import screenNames from '../../config/screenNames'
import * as colorUtils from '../../utils/colorUtils';
import * as toastProvider from '../../utils/ToastProvider';
import debounce from 'lodash/debounce';


const SuggestRecentSearchComponent = ({ currentTitle, isVPNConfigAccepted, isVPNOptional, searchText, addBookmarkMode, isTyping, setSearchInputValue, openBrowserSearch, isKeywordSearchAvailable, fromHome }) => {
    const [keywordRefreshValue, setKeywordRefreshValue] = useState(false);
    const [keywordList, setKeywordList] = useState([])
    const [suggestedList, setSuggestedList] = useState([])
    const isConnected = connection.isConnectedFun();


    const searchSuggestionFunction = useCallback(
        debounce(searchText => {
            if (searchText?.length > 0 && isConnected) {
                suggestRecentSearchProvider.getSuggestedList(searchText).then((data) => {
                    // console.log("suggestedList data:--->", data?.length)
                    if (data?.length > 0) setSuggestedList(data);
                }).catch((error) => {
                    setSuggestedList([])
                    // console.log('getSuggestedList error:--->',error);
                })
            } else {
                setSuggestedList([]);
            }
        }, 500),
        [],
    )

    useEffect(() => {
        searchSuggestionFunction(searchText);
    }, [searchText?.length]);

    useEffect(() => {
        suggestRecentSearchProvider.getSearchKeywordsOffline().then((data) => {
            if (data?.length > 0) setKeywordList(data);
        })
        let tempJson = {};
        tempJson["hideBottomTabs"] = true;
        if (varProvider.hideBottomTabsObserver)
            varProvider.hideBottomTabsObserver.next(tempJson);
        return (() => {
            let tempJson = {};
            tempJson["hideBottomTabs"] = false;
            if (varProvider.hideBottomTabsObserver)
                varProvider.hideBottomTabsObserver.next(tempJson);
        })
    }, [])


    function deleteKeywordFromSQL(item, tempList) {
        homeProvider.deleteSearchKeywordsSql(tempList).then(() => {
            for (var i = 0; i < keywordList.length; i++) {
                if (keywordList[i].id == item.id) {
                    keywordList.splice(i, 1);
                    break;
                }
            }
            setKeywordRefreshValue(!keywordRefreshValue);
        }).catch(() => { });
    }

    const headerRecentSearch = () => {
        return (
            keywordList?.length > 0 &&
            <>
                {suggestedList?.length > 0 && <View style={styles.headerSeparator} />}
                <View style={[styles.rowCenter]}>
                    <Text style={[CommonFontStyles.body3, styles.recentSearchHeaderText]}>
                        {translate("HOME_RECENT_SEARCHES")}
                    </Text>
                    <TouchableOpacity activeOpacity={0.5} onPress={() => deleteAllSearchKeyword()}>
                        <Text style={[CommonFontStyles.subTitle1_bold, styles.primaryColor]}>{translate("HOME_CLEAR_ALL")}</Text>
                    </TouchableOpacity>
                </View>
            </>
        )
    }

    // to delete search keywords
    function deleteSearchKeyword(item) {
        let tempJson = [];
        tempJson.push({ id: item.id });
        let tempList = [];
        tempList.push(item.id);
        homeProvider.deleteKeywordGraph(tempJson).then(() => {
            deleteKeywordFromSQL(item, tempList)
        }).catch((error) => {
            if (!error.data.deleteLinks.success && error.data.deleteLinks.msgId == "DELLINK003") {
                deleteKeywordFromSQL(item, tempList)
            }
        });
    }

    function deleteAllKeywordSQL(tempList) {
        homeProvider.deleteSearchKeywordsSql(tempList).then(() => {
            setKeywordList([]);
            setKeywordRefreshValue(!keywordRefreshValue);
        }).catch(() => { });
    }
    // to delete all search keywords at once
    function deleteAllSearchKeyword() {
        var tempJson = [], tempList = [];
        for (var i = 0; i < keywordList?.length; i++) {
            tempJson.push({ id: keywordList[i].id });
            tempList.push(keywordList[i].id);
        }
        // console.log("tempJson:-->", tempJson);
        homeProvider.deleteKeywordGraph(tempJson).then(() => {
            deleteAllKeywordSQL(tempList)
        }).catch((error) => {
            if (!error.data.deleteLinks.success && error.data.deleteLinks.msgId == "DELLINK003") {
                deleteAllKeywordSQL(tempList)
            }
        });
    }
    function showLocalSearch(type) {
        if (type == "SuggestedList" || type == "RecentSearch")
            if (varProvider.currentScreen == screenNames.Collections || varProvider.activeScreen == 'Eresources') {
                varProvider.isLocalSearchActive = true;
            }
    }

    const handleSearchPress = async () => {
        varProvider.isLocalSearchActive = false;
        if (varProvider.isDefaultSearchActive) {
            openBrowserSearch(searchText, "MyLOFT");
        } else {
            openBrowserSearch(searchText, varProvider.searchEngine)
        }
    }

    const handleSuggestedPress = async (item) => {
        if (varProvider.isDefaultSearchActive && fromHome) {
            openBrowserSearch(item, "MyLOFT");
        } else {
            openBrowserSearch(item, "SuggestedList"),
                showLocalSearch("SuggestedList")
        }
    }

    const handleRecentPress = async (title) => {
        // let isDefaultSearchActive = await AsyncStorage.getItem("isDefaultSearchActive")
        if (varProvider.isDefaultSearchActive && fromHome) {
            openBrowserSearch(title, "MyLOFT");
        } else {
            openBrowserSearch(title, "RecentSearch"),
                showLocalSearch("RecentSearch")
        }

    }
    const showSeparator = () => {
        if (varProvider.currentScreen !== screenNames.OpenAccessContent) {
            if (varProvider.isUniversalSearchActive) {
                if ((isVPNConfigAccepted || isVPNOptional) && !varProvider.isDefaultSearchActive) {
                    return <View style={styles.separator} />
                } else {
                    return null;
                }
            } else {
                if ((!addBookmarkMode && (!fromHome || !varProvider.isDefaultSearchActive) && searchText.length > 0)) {
                    return <View style={styles.separator} />
                }
            }
        }
    }

    return (
        <LinearGradient
            useAngle={true}
            style={styles.renderSuggestedListViewMainStyle}
            colors={colorUtils.LinearBg()}
            angle={200}>
            <KeyboardAwareScrollView contentContainerStyle={{ paddingBottom: Platform.OS == "ios" ? moderateScale(120) : moderateScale(30) }}
                nestedScrollEnabled={true}
                keyboardShouldPersistTaps='handled'
                enableOnAndroid={true}
                style={[styles.scrollViewPadding, varProvider.currentScreen == screenNames.OpenAccessContent && !varProvider.isUniversalSearchActive && { paddingTop: 0 }]}>
                {isTyping && <View style={styles.column} >
                    {(varProvider.isUniversalSearchActive && !varProvider.isDefaultSearchActive) && (!fromHome || !varProvider.isDefaultSearchActive) && (isVPNConfigAccepted || isVPNOptional) &&
                        <TouchableOpacity onPress={() => { varProvider.isLocalSearchActive = false, openBrowserSearch(searchText.trim(), "MyLOFT") }} activeOpacity={0.5} style={styles.suggestedListViewItem}>
                            <CustomIcons size={moderateScale(16, 0.3)} style={styles.commonIcon} name="icon-search-line" />
                            <Text style={[CommonFontStyles.body3, styles.searchText]}>{searchText}</Text>
                            <View style={styles.searchEngineView}>
                                <Text style={[CommonFontStyles.caption_01_font_10, styles.secondaryColor]}>{translate("IN_MYLOFT_UPDATED")}</Text>
                                <TouchableOpacity activeOpacity={0.5} style={styles.enterIcon}>
                                    <CustomIcons size={moderateScale(10, 0.3)} style={styles.searchEngineIconColor} name="icon-export-line" />
                                </TouchableOpacity>
                            </View>
                        </TouchableOpacity>
                    }
                    {(currentTitle && searchText.length > 0) && !varProvider.isUniversalSearchActive && varProvider.currentScreen !== screenNames.OpenAccessContent &&
                        <TouchableOpacity activeOpacity={0.5} onPress={() => {
                            if (isKeywordSearchAvailable) {
                                varProvider.isLocalSearchActive = true,
                                    openBrowserSearch(searchText, "localSearch")
                            } else {
                                let props = {
                                    type1: toastProvider.TOAST_ERROR,
                                    title1: translate("SEARCH_NOTAVAIBALE_IN_MENUITEM", { menu_name: currentTitle })
                                }
                                toastProvider.show(props);
                            }
                        }}
                            style={styles.suggestedListViewItem}>
                            <CustomIcons size={moderateScale(16, 0.3)} style={styles.commonIcon} name="icon-search-line" />
                            <Text style={[CommonFontStyles.body3, styles.searchText]}>{searchText}</Text>
                            <View style={isKeywordSearchAvailable ? styles.searchEngineView : styles.searchEngineViewDisable}>
                                <Text style={[CommonFontStyles.caption_01_font_10, isKeywordSearchAvailable ? styles.secondaryColor : styles.disableText]}>{translate("IN") + ` ${currentTitle}`}</Text>
                                <TouchableOpacity activeOpacity={0.5} style={styles.enterIcon}>
                                    <CustomIcons size={moderateScale(10, 0.3)} style={styles.searchEngineIconColor} name="icon-export-line" />
                                </TouchableOpacity>
                            </View>
                        </TouchableOpacity>
                    }
                    {isConnected && (isVPNConfigAccepted || isVPNOptional) && searchText.trim() && !addBookmarkMode && (!fromHome || !varProvider.isDefaultSearchActive) && (!varProvider.isDefaultSearchActive || !varProvider.isUniversalSearchActive) && !varProvider.isDefaultSearchActive && varProvider.currentScreen !== screenNames.OpenAccessContent &&
                        <TouchableOpacity activeOpacity={0.5} onPress={handleSearchPress} style={styles.suggestedListViewItem}>
                            <CustomIcons size={moderateScale(16, 0.3)} style={styles.commonIcon} name="icon-search-line" />
                            <Text style={[CommonFontStyles.body3, styles.searchText]}>{searchText}</Text>
                            <View style={styles.searchEngineView}>
                                <Text style={[CommonFontStyles.caption_01_font_10, styles.secondaryColor]}>{!varProvider.isDefaultSearchActive ? translate("IN") + ` ${varProvider.searchEngine}` : translate("IN_MYLOFT_UPDATED")}</Text>
                                <TouchableOpacity activeOpacity={0.5} style={styles.enterIcon}>
                                    <CustomIcons size={moderateScale(10, 0.3)} style={styles.searchEngineIconColor} name="icon-export-line" />
                                </TouchableOpacity>
                            </View>
                        </TouchableOpacity>
                    }
                    {searchText.trim() && !addBookmarkMode && (!fromHome || !varProvider.isDefaultSearchActive) && !varProvider.isUniversalSearchActive && varProvider.currentScreen !== screenNames.OpenAccessContent &&
                        <TouchableOpacity onPress={() => { varProvider.isLocalSearchActive = false, openBrowserSearch(searchText.trim(), "MyLOFT") }} activeOpacity={0.5} style={styles.suggestedListViewItem}>
                            <CustomIcons size={moderateScale(16, 0.3)} style={styles.commonIcon} name="icon-search-line" />
                            <Text style={[CommonFontStyles.body3, styles.searchText]}>{searchText}</Text>
                            <View style={styles.searchEngineView}>
                                <Text style={[CommonFontStyles.caption_01_font_10, styles.secondaryColor]}>{translate("IN_MYLOFT_UPDATED")}</Text>
                                <TouchableOpacity activeOpacity={0.5} style={styles.enterIcon}>
                                    <CustomIcons size={moderateScale(10, 0.3)} style={styles.searchEngineIconColor} name="icon-export-line" />
                                </TouchableOpacity>
                            </View>
                        </TouchableOpacity>
                    }
                    {
                        showSeparator()
                    }
                </View>}
                {isConnected && suggestedList.length > 0 &&
                    <Text style={[CommonFontStyles.body3, styles.recentSearchHeaderText]}>{translate('SUGGESTIONS')}</Text>
                }
                {isConnected && suggestedList.map((item, index) =>
                    <View key={`suggested_${index}`}>
                        <View style={[styles.rowCenter, { marginBottom: moderateScale(4) }]} >
                            <TouchableOpacity activeOpacity={0.5} onPress={() => {
                                handleSuggestedPress(item)
                            }} style={styles.recentSearchView}>
                                <CustomIcons size={moderateScale(16, 0.3)} style={styles.commonIcon} name="icon-search-line" />
                                <Text style={[CommonFontStyles.body3, styles.searchText]}>{item}</Text>
                            </TouchableOpacity>
                            <TouchableOpacity activeOpacity={0.5} onPress={() => { setSearchInputValue(item) }}>
                                <CustomIcons size={moderateScale(12, 0.3)} style={styles.clearIcon} name="icon-arrow-up-left" />
                            </TouchableOpacity>
                        </View>
                    </View>
                )}
                {/* to render suggested keyword list based on typed text */}

                {keywordList?.length > 0 &&
                    <>
                        {headerRecentSearch()}
                        {keywordList?.map((item, index) =>
                            <View key={`recent_keyword_${index}`} style={[styles.rowCenter, { marginBottom: moderateScale(4) }]}>
                                <TouchableOpacity activeOpacity={0.5} onPress={() => {
                                    handleRecentPress(item.title)
                                }} style={styles.recentSearchView}>
                                    <CustomIcons size={moderateScale(16, 0.3)} style={styles.commonIcon} name="icon-clock-line" />
                                    <Text style={[CommonFontStyles.body3, styles.searchText]}>{item.title}</Text>
                                </TouchableOpacity>
                                <TouchableOpacity activeOpacity={0.5} onPress={() => { deleteSearchKeyword(item) }}>
                                    <CustomIcons size={moderateScale(12, 0.3)} style={styles.clearIcon} name="icon-cross-line" />
                                </TouchableOpacity>
                            </View>
                        )}
                    </>
                }



            </KeyboardAwareScrollView>
        </LinearGradient >
    )
}


// to render recently searched keyword list


SuggestRecentSearchComponent.propTypes = {
    openBrowserSearch: PropTypes.func,
    addBookmarkMode: PropTypes.bool,
    searchText: PropTypes.string,
    isVPNConfigAccepted: PropTypes.any,
    isVPNOptional: PropTypes.any,
    isTyping: PropTypes.any,
    setSearchInputValue: PropTypes.func,
    currentTitle: PropTypes.string,

};

export default SuggestRecentSearchComponent