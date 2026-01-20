import React, { Component } from 'react';
import { LayoutAnimation, Text, View, TouchableOpacity } from 'react-native';
import styles from '../styles/UserCategorySelection';
import { translate } from '../locales/i18n';
import Spinner from 'react-native-spinkit';
import EmptyScreen from '../components/EmptyScreen';
import CustomIcons from './CustomIcon';
import Modal from 'react-native-modal';
import EStyleSheet from 'react-native-extended-stylesheet';
import * as homeProvider from '../utils/HomeProvider';
import * as connection from '../utils/Connection';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as toastProvider from '../utils/ToastProvider';
import * as analyticsProvider from '../utils/AnalyticsProvider';
import screenNames from '../config/screenNames';
import TextBox from './TextBox';
import { CommonFontStyles } from '../fonts';
import { moderateScale } from '../utils/Scaling';
import Toast from "react-native-toast-message";
import LoadingView from '../utils/Loader';
import *as colorUtils from '../utils/colorUtils';
import * as apiProvider from '../utils/ApiProvider';
import * as insProvider from '../utils/InsProvider';
import * as varProvider from '../utils/VarProvider';
import { Fade, Placeholder, PlaceholderMedia } from 'rn-placeholder';
import imageJson from '../config/imageJson';
import posthogEvents from '../config/posthogEvents';
import { FlatList } from 'react-native-gesture-handler';

var selectedProfession = ""
var userProfession;
var selectedSubfield;
var connectedFieldFromApi;
var pagingCount = 50;
var noMoreDataFields;
var searchDelaytimer;
var alreadySelectedFieldApi;
var selectedProfessionFromApi;
export default class UsersInterestComponent extends Component {

    constructor(props) {
        super(props);
        this.userCategoryList = [];
        this.filteredList = [];
        this.subFieldsForUser = []
        this.selectedUC = {};
        this.ucNotFound = false;
        this.graphError = "";
        this.searchText = null;
        this.noMoreData = false;
        this.isInfiniteOn = false;
        this.searchSubFiledText = "";
        selectedProfessionFromApi = "";
        this.state = {
            refresh: false,
            ucLoading: true,
            showUserProfilingView: false,
            showSubFieldsView: false,
            showMoreButton: false,
            isSubFieldsLoading: false,
            isSelectedAdded: false,
            errorSubFieldLoading: false,
            errorProfessionLoading: false,
            isSelectionChanged: false,
            isLoadingMore: false
        }
        userProfession = [];
        selectedSubfield = [];
        connectedFieldFromApi = [];
        alreadySelectedFieldApi = [];
        noMoreDataFields = false;
        this.flatListRef = React.createRef();
    }

    componentDidMount() {
        this.logScreenViewEvent(false);
        analyticsProvider.logPosthogAnalyticsScreenJson(screenNames.UserProfileSelection)
        this.subFieldsForUser = []
        this.setState({ isSubFieldsLoading: true })
        var tempJson = {
            "skip": 0,
            "take": pagingCount,
            "title_contains": ""
        }
        this.fetchGetSubFieldsForUser(tempJson);
        this.setState({ showSubFieldsView: true })
    }

    logScreenViewEvent(isNavigatingBack) {
        let screenViewJson = {
            "name": isNavigatingBack ? varProvider.currentScreen : screenNames.UserProfileSelection,
            "previous": isNavigatingBack ? screenNames.UserProfileSelection : varProvider.currentScreen,
        };
        analyticsProvider.logAnalyticsJson("ScreenView", screenViewJson);
    }


    handleSubFieldsFilters = (text) => {
        if (text) {
            noMoreDataFields = false
            this.setState({ showMoreButton: false })
            var value = text.toLowerCase();
            this.searchSubFiledText = value
            this.setState({ isSubFieldsLoading: true })
            clearTimeout(searchDelaytimer);
            searchDelaytimer = setTimeout(() => {
                this.subFieldsForUser = []
                var tempJson = {
                    "skip": 0,
                    "take": pagingCount,
                    "title_contains": value
                }
                this.fetchGetSubFieldsForUser(tempJson, tempJson.skip);
                // this.flatListRef.scrollToOffset({ animated: true, y: 0 });
            }, 1000);
        }
        else {
            clearTimeout(searchDelaytimer);
            this.subFieldsForUser = []
            this.setState({ showMoreButton: false })
            this.setState({ isSubFieldsLoading: true })
            this.searchSubFiledText = ""
            noMoreDataFields = false
            var tempJson = {
                "skip": 0,
                "take": pagingCount,
                "title_contains": ""
            }
            this.fetchGetSubFieldsForUser(tempJson, tempJson.skip);
        }
    }

    //when user category gets selected

    //when clicked on selected user category


    //when clicked on continue button to proceed with user category selection
    onContinueButton() {
        if (this.state.isUCSelected) {
            this.setState({ isSubmitting: true });
            // graph ql query
            homeProvider.setUserCategory(this.selectedUC.ucId).then(() => {
                this.setState({
                    isSubmitting: false
                });
                setTimeout(() => {
                    let props = {
                        type1: toastProvider.TOAST_SUCCESS,
                        title1: translate("SELECT_UC_SUCCESS")
                    }
                    toastProvider.show(props);
                }, 200);
                this.setState({ ucLoading: true })
                this.props.updateStep("UserCategorySelection")
                if (varProvider.isProfessionSelected && varProvider.isSubFieldSelected) {
                    if (this.props.isFromProfileScreen) {
                        this.props.onUCSuccess();
                    }
                } else {
                    if (varProvider.isOAEnabled) {
                        let screenViewJson = {
                            "name": screenNames.UserProfileSelection,
                            "previous": screenNames.UserCategorySelection
                        };
                        analyticsProvider.logAnalyticsJson("ScreenView", screenViewJson);
                        if (!varProvider.isProfessionSelected) {
                            this.fetchGetUserProfessions();
                        } else if (!varProvider.isSubFieldSelected) {
                            var tempJson = {
                                "skip": 0,
                                "take": pagingCount,
                                "title_contains": value
                            }
                            console.log("2")
                            this.fetchGetSubFieldsForUser(tempJson, tempJson.skip);
                        }
                    } else {
                        if (this.props.isFromProfileScreen) {
                            this.props.onUCSuccess();
                        } else {
                            this.props.updateStep("UserCategorySelection")
                        }
                        // this.props.onUCSuccess();
                    }
                }



            }).catch((error) => {
                this.setState({ isSubmitting: false });
                let props = {
                    type1: toastProvider.TOAST_ERROR,
                    title1: translate("SELECT_UC_FAIL")
                }
                toastProvider.show(props);
            });
        } else {
            let props = {
                type1: toastProvider.TOAST_ERROR,
                title1: translate("SELECT_UC_PROMPT")
            }
            toastProvider.show(props);
        }

    }

    formatProfessions = (item) => {
        if (item) {
            let words = item.split('_'); // Split by underscore
            let formattedSentence = '';
            for (let i = 0; i < words.length; i++) {
                let word = words[i];
                formattedSentence += word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
                if (i < words.length - 1) { // Add space if it's not the last word
                    formattedSentence += ' ';
                }
            }
            return formattedSentence;
        }
        return item;
    };

    fetchGetUserProfessions = () => {
        if (connection.isConnectedFun()) {
            return new Promise((resolve, reject) => {
                //graphql query to get user account profile
                insProvider.getUserProfessions().then((data) => {
                    userProfession.push(...data.professions)
                    selectedProfession = data.selectedProfession;
                    selectedProfessionFromApi = data.selectedProfession;
                    this.setState({ ucLoading: false })
                    this.setState({ showUserProfilingView: true })
                    resolve();
                }).catch((error) => {
                    connection.getGraphError(error).then((data) => {
                        this.graphError = data;
                    })
                    this.setState({ errorProfessionLoading: true, isSubFieldsLoading: false })
                    reject();
                });
            });
        }

    }

    removeDuplicates = (array) => {
        const seenIds = new Set();
        return array.filter(item => {
            if (seenIds.has(item.id)) {
                return false; // Exclude if the ID is already seen
            } else {
                seenIds.add(item.id);
                return true; // Include if it's the first occurrence of the ID
            }
        });
    }

    fetchGetSubFieldsForUser = (props) => {
        insProvider.getSubFieldsForUser(props).then((data) => {
            if (connection.isConnectedFun()) {
                let subFields = [...data?.data?.subFields]
                let selectedFieldApi = [...data?.data?.selectedSubFields]
                this.setState({ isLoadingMore: false })
                if (data?.data?.subFields?.length < pagingCount) {
                    this.setState({ showMoreButton: false })
                    noMoreDataFields = true
                }
                if (selectedFieldApi.length > 0 && this.subFieldsForUser.length == 0 && selectedSubfield.length == 0 && !this.state.isSelectedAdded) {
                    selectedFieldApi.forEach(item => {
                        if (item.id) {
                            const exists = selectedSubfield.find(element => element?.id === item?.id);
                            if (!exists) {
                                selectedSubfield.push(item);
                                connectedFieldFromApi.push(item)
                                alreadySelectedFieldApi.push(item)
                            }
                        }
                    });
                    this.setState({ isSelectionChanged: false })
                    this.setState({ isSelectedAdded: true })
                }

                if (selectedSubfield.length > 0 && this.subFieldsForUser.length > 0) {
                    const idsToRemove = selectedSubfield.map(item => item?.id);
                    const filteredArray1 = subFields.filter(item => !idsToRemove.includes(item?.id))
                    subFields = [...filteredArray1]
                }
                if (selectedSubfield.length > 0) {
                    var finalArray = [];
                    if (this.subFieldsForUser.length == 0) {
                        if (this.searchSubFiledText != "") {
                            const subField1Ids = subFields.map(subField => subField?.id);
                            const filteredSelectedSubfield2 = selectedSubfield.filter(subfield => subField1Ids.includes(subfield?.id));
                            selectedFieldApi = [...filteredSelectedSubfield2]
                            finalArray = selectedFieldApi.concat(subFields);
                        } else {
                            finalArray = selectedSubfield.concat(subFields);
                        }

                    } else {
                        finalArray = [...subFields]
                    }
                    const filteredArray = this.removeDuplicates(finalArray);
                    const newData = filteredArray.map(obj1 => {
                        const isItemSelected = selectedSubfield.some(obj2 => obj2?.id === obj1?.id);
                        if (isItemSelected) {
                            return { ...obj1, selected: true };
                        }
                        return obj1;
                    })
                    this.subFieldsForUser.push(...newData)
                    this.setState({ refresh: true, isSubFieldsLoading: false })
                    if (props.skip > 0) {
                        const skipValue = Math.floor(props.skip / 3)
                        this.flatListRef.scrollToIndex({ index: skipValue, animated: true })
                    }
                    return;
                }
                this.subFieldsForUser.push(...data.data.subFields)
                this.setState({ showSubFieldsView: true, isSubFieldsLoading: false })
                if (props.skip > 0) {
                    const skipValue = Math.floor(props.skip / 3)
                    this.flatListRef.scrollToIndex({ index: skipValue, animated: true })
                }
                // resolve();
            }
        })
            .catch((error) => {
                connection.getGraphError(error).then((data) => {
                    this.graphError = data;
                })
                this.setState({ refresh: !this.state.refresh, errorSubFieldLoading: true, isSubFieldsLoading: false, showSubFieldsView: true, isLoadingMore: false });
                // reject();
            });
    }


    buttonCallbackSubField = () => {
        if (connection.isConnectedFun()) {
            this.setState({ errorSubFieldLoading: false, isSubFieldsLoading: true })
            var tempJson = {
                "skip": 0,
                "take": pagingCount,
                "title_contains": ""
            }
            this.fetchGetSubFieldsForUser(tempJson);
        } else {
            let props = {
                type1: toastProvider.TOAST_INFO,
                title1: translate("PLEASE_CONNECT"),
                IsBottomOffset: true
            }
            toastProvider.show(props);
        }

    }
    //to handle pagination
    handleLoadMoreFields = () => {
        if (this.subFieldsForUser?.length > pagingCount - 1) {
            if (!noMoreDataFields) {
                this.setState({ isLoadingMore: true })
                var skipCount = this.subFieldsForUser?.length;
                var tempJson = {
                    "skip": skipCount,
                    "take": pagingCount,
                    "title_contains": this.searchSubFiledText
                }
                this.fetchGetSubFieldsForUser(tempJson);
            }
        }
        this.setState({ showMoreButton: false })
    }

    renderFooter = () => {
        if (!this.state.footerLoading) return null;

        return (
            <View style={styles.loaderIndicator}>
                <LoadingView />
            </View>
        );
    };
    renderEmptyForProfiling = () => {
        return (
            <View>
                {
                    this.state.errorSubFieldLoading && connection.isConnectedFun() ?
                        <View>
                            <EmptyScreen
                                Title={this.graphError && this.graphError.success == undefined ? this.graphError.shortDesc : translate("TECHNICAL_EMPTY")}
                                Text={this.graphError ? this.graphError.desc : translate("TECHNICAL_EMPTY_DATA1")}
                                isButton={true}
                                buttonText={translate("SU_EMPTY")}
                                buttonCallback={this.buttonCallbackSubField}
                            />
                        </View> :
                        (this.subFieldsForUser.length == 0 && connection.isConnectedFun() ?
                            <View>
                                <EmptyScreen
                                    imagePath={imageJson.no_search_result}
                                    Title={translate("SEARCH_EMPTY")}
                                    Text={translate("SEARCH_EMPTY_DATA1")}
                                />
                            </View>
                            :
                            !connection.isConnectedFun() ?
                                <View>
                                    <EmptyScreen
                                        imagePath={imageJson.no_internet}
                                        Title={translate("INTERNET_EMPTY")}
                                        isButton={true}
                                        buttonText={translate("SU_EMPTY")}
                                        buttonCallback={this.buttonCallbackSubField}
                                    />
                                </View>
                                :
                                null)
                }


            </View>
        );
    }
    performLayoutAnimation() {
        LayoutAnimation.configureNext({
            duration: 300,
            create:
            {
                type: LayoutAnimation.Types.easeInEaseOut,
                property: LayoutAnimation.Properties.opacity,
            },
            update:
            {
                type: LayoutAnimation.Types.easeInEaseOut,
            }
        });
    }
    extractIdsAndFieldIds = (inputArray) => {
        let newArray = [];
        inputArray.forEach(obj => {
            const { id, fieldId } = obj;
            const newObj = { id, fieldId };
            newArray.push(newObj);
        });
        return newArray;
    }

    extractTitle = (inputArray) => {
        let newArray = [];

        inputArray.forEach(obj => {
            const { title } = obj;
            // const newObj = { title};
            newArray.push(title);
        });
        return newArray;
    }
    setUserProfession = (props, isFromSubfield) => {
        var graphQuery;
        if (isFromSubfield) {
            graphQuery = `mutation ($subFields: FieldSubFieldConnectDisconnectInput){
              setUserPreferences(subFields: $subFields){
              success
              msgId
              msg
              }
             }`;
        } else {
            graphQuery = `mutation setUserPreferences($profession: UserPreferenceProfession){
              setUserPreferences(profession:$profession){
              success
              msgId
              msg
              }
             }`;
        }

        var graphHeader = {};
        var graphData;
        if (isFromSubfield) {
            var newSelectedField = this.extractIdsAndFieldIds(selectedSubfield)
            const notInArray2 = connectedFieldFromApi.filter(item => !selectedSubfield.some(elem => elem.id === item.id));
            var newDeselectField = this.extractIdsAndFieldIds(notInArray2)
            graphData = {
                "subFields": { connect: newSelectedField, disconnect: newDeselectField },
            };
        }
        else {
            graphData = {
                "profession": props,
            };
        }
        var otherData = {};
        apiProvider.executeMutation(graphQuery, graphHeader, graphData, otherData, false, true).then(result => {
            let tempResJson = {
                "errorCode": result["data"]["setUserPreferences"]["msgId"],
                "msg": result["data"]["setUserPreferences"]["msg"],
                "success": result["data"]["setUserPreferences"]["success"]
            }
            if (tempResJson.success) {
                if (isFromSubfield) {
                    this.setState({ showSubFieldsView: false })
                    const titles = selectedSubfield?.map(item => item.title);
                    varProvider.selectedInterestList = titles;
                    this.props.onUCSuccess();
                    let postHogJson = {
                        isSkipped: false,
                        type: "Interests",
                        userInterests: this.extractTitle(selectedSubfield).toString(),
                        userInterestsCount: this.extractTitle(selectedSubfield).length,
                        source: varProvider.currentScreen == screenNames.Home ? screenNames.Home : screenNames.Settings
                    };
                    analyticsProvider.logPosthogAnalyticsJson(posthogEvents.UserProfile, postHogJson);
                    if (!this.props.showModal) {
                        this.props.updateStep("SelectSubject")
                    }
                    varProvider.isSubFieldSelected = true;
                    varProvider.isSubFieldSelectedProfi = false;
                    if (!varProvider.isProfessionSelected) {
                        if (this.props.skip) {
                            let postHogJson = {
                                isSkipped: true,
                                type: "Interests",
                                source: varProvider.currentScreen == screenNames.Home ? screenNames.Home : screenNames.Settings
                            };
                            analyticsProvider.logPosthogAnalyticsJson(posthogEvents.UserProfile, postHogJson);
                            this.setTimeStamp();
                        }
                    }
                }


            }
        }).catch(error => {
            let props = {
                type1: toastProvider.TOAST_ERROR,
                title1: translate("SELECT_UC_FAIL"),
                IsBottomOffset: true
            }
            toastProvider.show(props);
        });;
    }

    setTimeStamp = () => {
        let currentTimeStamp = Date.now();
        let milliSecondsForOneMonth = 1000 * 60 * 60 * 24 * 30; // 2592000000 milliseconds 
        let nextMonthTimeStamp = currentTimeStamp + milliSecondsForOneMonth;
        AsyncStorage.getItem("userId").then((userId) => {
            AsyncStorage.getItem('profilingTimeStamp').then((data) => {
                if (data !== null) {
                    // const storedData = JSON.parse(data);
                    // if (storedData.email === email) {
                    //     console.log('Email exists:', email);
                    // } else {
                    AsyncStorage.setItem('profilingTimeStamp', JSON.stringify({ timestamp: nextMonthTimeStamp, userId: userId })).then();
                    // }
                } else {
                    AsyncStorage.setItem('profilingTimeStamp', JSON.stringify({ timestamp: nextMonthTimeStamp, userId: userId })).then();
                }
            })
        })
    }

    compareArrays = (arr1, arr2) => {
        // Convert arrays to sets
        const ids1 = arr1.map(obj => obj.id);
        const ids2 = arr2.map(obj => obj.id);

        // Sort the id arrays
        ids1.sort((a, b) => a - b);
        ids2.sort((a, b) => a - b);

        // Check if the sorted id arrays are equal
        return JSON.stringify(ids1) === JSON.stringify(ids2);
    }

    renderChildrenView = () => {
        return (
            <><View style={this.props.showModal ? styles.userCategoryModalProfile : styles.userCategoryViewProfile}>

                {this.props.showModal &&
                    (<View style={styles.titleContainer}>
                        <Text style={[styles.selctUPTitle, CommonFontStyles.header1_bold_new]}>{translate("SELECT_PROFESSION_HEAD_TWO")}</Text>
                        {
                            this.state.showSubFieldsView &&
                            <Text style={[styles.UpDescription, CommonFontStyles.subTitle2_medium_new]}>{translate("SELECT_ROLE_HEAD_TWO")}</Text>
                        }
                    </View>)
                }
                {this.state.showSubFieldsView &&
                    <View style={[styles.subFieldView, { marginTop: this.props.showModal ? moderateScale(20) : moderateScale(-8) }]}>
                        <TextBox
                            ref={(textInput) => this.searchSubFiledText = textInput}
                            blurOnSubmit={false}
                            disableFullscreenUI={true}
                            autoCorrect={false}
                            placeholder={translate("SEARCH")}
                            onChangeText={(text) => this.handleSubFieldsFilters(text)}
                            underlineColorAndroid="transparent" />
                        {this.state.isSubFieldsLoading &&
                            <View style={styles.placeholderView}>
                                {Array.from({ length: 9 }).map((_, index) => (
                                    <View key={index} style={styles.placeholderStyle}>
                                        <Placeholder Animation={Fade}>
                                            <PlaceholderMedia
                                                style={styles.placeholderStyle}
                                                color={EStyleSheet.value("$bg03")}
                                                size={moderateScale(40)}
                                            />
                                        </Placeholder>
                                    </View>
                                ))}
                            </View>
                        }
                        {!this.state.isSubFieldsLoading &&
                            <FlatList
                                columnWrapperStyle={{ flexWrap: "wrap", justifyContent: "center" }}
                                style={{ marginTop: moderateScale(14) }}
                                ref={(ref) => { this.flatListRef = ref; }}
                                bounces={this.subFieldsForUser?.length == 0 ? false : true}
                                data={this.subFieldsForUser}
                                keyboardShouldPersistTaps="never"
                                ListEmptyComponent={this.renderEmptyForProfiling}
                                onEndReached={() => {
                                    if (!noMoreDataFields && this.subFieldsForUser.length > 0) {
                                        this.setState({ showMoreButton: true });
                                    }
                                }}
                                onEndReachedThreshold={0.3}
                                numColumns={3}
                                // keyExtractor={(item, index) => {item.id}}
                                contentContainerStyle={styles.containerStyle}
                                renderItem={({ item, index }) => <TouchableOpacity key={item.id} activeOpacity={0.8} onPress={() => {
                                    var isItemAvailable = selectedSubfield.some(obj => obj.id === item.id);
                                    if (selectedSubfield.length >= 10 && !isItemAvailable) {
                                        let props = {
                                            type1: toastProvider.TOAST_INFO,
                                            title1: translate("MAX_10_WARNING"),
                                            IsBottomOffset: true
                                        };
                                        toastProvider.show(props);
                                        return;
                                    }
                                    if (!isItemAvailable) {
                                        let obj = {
                                            id: item.id,
                                            fieldId: item.fieldId,
                                            title: item.title
                                        };
                                        selectedSubfield.push(obj);
                                    } else {
                                        let posModal = selectedSubfield?.findIndex(e => e.id === item.id);
                                        selectedSubfield.splice(posModal, 1);
                                    }
                                    const newData = this.subFieldsForUser.map(data => {
                                        if (data.id === item.id) {
                                            return { ...item, selected: !item.selected };
                                        }
                                        return data;
                                    });
                                    this.subFieldsForUser = [...newData];
                                    this.setState({ refresh: true });
                                    const result = this.compareArrays(selectedSubfield, connectedFieldFromApi);
                                    if (result) {
                                        this.setState({ isSelectionChanged: false });
                                    } else {
                                        this.setState({ isSelectionChanged: true });
                                    }
                                }}>
                                    <Text
                                        numberOfLines={1}
                                        style={[,
                                            CommonFontStyles.subTitle2_medium, {
                                                backgroundColor: item.selected ? colorUtils.hexToRgbA(EStyleSheet.value('$primary'), 0.08) : EStyleSheet.value("$white"),
                                                borderColor: item.selected ? EStyleSheet.value("$primary") : EStyleSheet.value("$text5"),
                                                color: item.selected ? EStyleSheet.value("$primary") : EStyleSheet.value("$text11"),
                                                overflow: 'hidden',
                                            }, styles.subTopicStyle]}>{this.formatProfessions(item.title)}</Text>
                                </TouchableOpacity>} />}



                    </View>}
                {(this.state.showMoreButton && !this.state.isLoadingMore) &&
                    <View style={{ alignItems: "center" }}>
                        <TouchableOpacity onPress={() => {
                            this.handleLoadMoreFields();
                        }} style={styles.showMoreButton} activeOpacity={0.8}>
                            <Text style={[styles.showBotton, CommonFontStyles.subTitle1_bold]}>{translate("VIEW_MORE")}</Text>
                            <CustomIcons name="icon-down-line" color={EStyleSheet.value("$primary")} size={moderateScale(16)} />
                        </TouchableOpacity>
                    </View>}
                {this.state.isLoadingMore &&
                    <View style={{ alignItems: "center", marginTop: moderateScale(6), marginBottom: moderateScale(20) }}>
                        <Spinner size={moderateScale(20)} type="Circle" color={EStyleSheet.value("$primary")} />
                    </View>}
                <View style={[{ flexDirection: "row", }, this.state.showMoreButton && { marginTop: moderateScale(16) }, this.props.showModal && { marginBottom: moderateScale(18, 0.3) }]}>
                    <View style={{ flex: 1, }}>


                    </View>
                    {this.props.skip &&
                        <View style={[{ justifyContent: 'center', marginEnd: moderateScale(40), marginTop: moderateScale(4) }]}>
                            <TouchableOpacity onPress={() => {
                                let postHogJson = {
                                    isSkipped: true,
                                    type: "Interests",
                                    source: varProvider.currentScreen == screenNames.Home ? screenNames.Home : screenNames.Settings
                                };
                                analyticsProvider.logPosthogAnalyticsJson(posthogEvents.UserProfile, postHogJson);
                                this.setTimeStamp();
                                this.props.updateStep("SelectSubject")
                            }}>
                                <Text style={[CommonFontStyles.header2_semiBold, styles.skipButton]}>{translate("SKIP")}</Text>
                            </TouchableOpacity>

                        </View>}
                    {!this.props.skip &&
                        <View style={{ justifyContent: 'center', marginEnd: moderateScale(40) }}>
                            <TouchableOpacity activeOpacity={0.6} onPress={() => {
                                this.props.onUCCancel();
                            }}>
                                <Text style={[CommonFontStyles.header2_semiBold, styles.skipButton]}>{translate("CANCEL")}</Text>
                            </TouchableOpacity>

                        </View>}

                    <TouchableOpacity
                        disabled={(((selectedSubfield.length < 2 || !this.state.isSelectionChanged))) ? true : false}
                        activeOpacity={0.8}
                        style={[(((selectedSubfield.length < 2 || !this.state.isSelectionChanged))) ?
                            styles.continueButtonDisable : styles.continueButton]}
                        onPress={() => {
                            if (connection.isConnectedFun()) {
                                if (selectedSubfield.length >= 2) {
                                    this.setUserProfession(selectedSubfield, "isFromSubfield");
                                } else {
                                    let props = {
                                        type1: toastProvider.TOAST_INFO,
                                        title1: translate("SELECT_ROLE_HEAD_TWO"),
                                        IsBottomOffset: true
                                    };
                                    toastProvider.show(props);
                                }
                            }
                        }}>
                        <View style={styles.continueTextContainer}>
                            {this.state.isSubmitting ?
                                <Spinner size={20} type="Circle" color={EStyleSheet.value("$white")} />
                                :
                                <Text style={[styles.continueButtonText, CommonFontStyles.header2_semiBold,]}>{((!this.props.isOnlyStep && !this.props.lastStep) && this.props.showNextText) ? translate("NEXT") : translate("SAVE")}</Text>}
                        </View>
                    </TouchableOpacity>
                </View>


            </View><Toast config={toastProvider.toastConfig} position="bottom" visibilityTime={2000} /></>
        )
    }

    render() {
        return (
            <>
                {this.props.showModal ?
                    <Modal
                        statusBarTranslucent
                        style={styles.modalStyle}
                        isVisible={true}
                        supportedOrientations={['portrait', 'landscape']}
                        useNativeDriver={true}
                        hideModalContentWhileAnimating={true}
                        onBackdropPress={this.props.onBackdropPress}>
                        {
                            this.renderChildrenView()
                        }
                    </Modal> :
                    this.renderChildrenView()
                }

            </>
        );
    }
}

