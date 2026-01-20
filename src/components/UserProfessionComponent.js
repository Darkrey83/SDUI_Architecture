import React, { Component } from 'react';
import { LayoutAnimation, Text, View, TouchableOpacity } from 'react-native';
import styles from '../styles/UserCategorySelection';
import { translate } from '../locales/i18n';
import Spinner from 'react-native-spinkit';
import EmptyScreen from '../components/EmptyScreen';
import config from '../config/config';
import Modal from 'react-native-modal';
import EStyleSheet from 'react-native-extended-stylesheet';
import * as homeProvider from '../utils/HomeProvider';
import * as connection from '../utils/Connection';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as toastProvider from '../utils/ToastProvider';
import * as analyticsProvider from '../utils/AnalyticsProvider';
import screenNames from '../config/screenNames';
import { CommonFontStyles } from '../fonts';
import { moderateScale } from '../utils/Scaling';
import Toast from "react-native-toast-message";
import LoadingView from '../utils/Loader';
import *as colorUtils from '../utils/colorUtils';
import * as apiProvider from '../utils/ApiProvider';
import * as insProvider from '../utils/InsProvider';
import * as varProvider from '../utils/VarProvider';
import imageJson from '../config/imageJson';
import posthogEvents from '../config/posthogEvents';
import { ScrollView } from 'react-native-gesture-handler';

var selectedProfession = ""
var userProfession;
var selectedSubfield;
var connectedFieldFromApi;
var pagingCount = 50;
var noMoreDataFields;
var searchDelaytimer;
var alreadySelectedFieldApi;
var selectedProfessionFromApi;
export default class UsersProfessionComponent extends Component {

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
        this.setState({ ucLoading: true })
        this.fetchGetUserProfessions();
    }


    logScreenViewEvent(isNavigatingBack) {
        let screenViewJson = {
            "name": isNavigatingBack ? varProvider.currentScreen : screenNames.UserProfileSelection,
            "previous": isNavigatingBack ? screenNames.UserProfileSelection : varProvider.currentScreen,
        };
        analyticsProvider.logAnalyticsJson("ScreenView", screenViewJson);
    }

    //function which handles fetching of user category list according to params
    loadUCList(searchText, skip) {
        var tempJson = { instituteId: this.instituteId, first: config.userCategoryPagingCount, skip: skip, searchText: searchText };
        homeProvider.getUserCategoryList(tempJson).then((data) => {
            if (skip == 0) {
                this.filteredList = [];
                // if it is not search query then set initial user category list using the received data
                if (!this.searchText) {
                    this.userCategoryList = data;
                } else {
                    this.ucNotFound = (data.length == 0);
                }
            }
            this.filteredList.push(...data);
            let aErrorLoading = (data.length == 0 && !searchText);
            this.noMoreData = (data.length < config.userCategoryPagingCount);
            this.isInfiniteOn = false;
            this.setState({
                refresh: !this.state.refresh,
                ucLoading: false,
                errorLoading: aErrorLoading,
                footerLoading: false,
            });
        }).catch((error) => {
            this.isInfiniteOn = false;
            connection.getGraphError(error).then((data) => {
                this.graphError = data
                this.setState({
                    refresh: !this.state.refresh,
                    ucLoading: false,
                    errorLoading: true,
                    footerLoading: false,
                });
            })
        });
    }

    //filter user category list
    handleFilter(e) {
        if (e) {
            var text = e.toLowerCase();
            this.searchText = text;
            if (text.length != 0) {
                this.ucNotFound = false;
                this.setState({ clearIcon: true });
            }

            clearTimeout(this.delayTime);
            this.delayTime = setTimeout(() => {
                if (this.filteredList.length == 0) {
                    this.setState({ errorLoading: false, footerLoading: false, refresh: !this.state.refresh, });
                }

                this.loadUCList(text, 0);
            }, 1000);
        }
        else {
            clearTimeout(this.delayTime);
            this.setState({
                clearIcon: false
            });
            if (this.searchInput) {
                this.searchInput.clear();
            }
            this.searchText = null;
            this.filteredList = JSON.parse(JSON.stringify(this.userCategoryList));
            this.noMoreData = false;
            this.setState({
                errorLoading: false,
                footerLoading: false,
                refresh: !this.state.refresh,
            });
        }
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
    onPressUC(item) {
        this.selectedUC = {
            ucName: item.name,
            ucId: item.ucId
        }
        // reset everything to intial state
        this.handleFilter();
        this.performLayoutAnimation();
        this.noMoreData = false;
        this.setState({
            isUCSelected: true
        });
    }

    //when clicked on selected user category
    onPressSelectedUC() {
        this.selectedUC = {};
        this.performLayoutAnimation();
        this.setState({
            isUCSelected: false
        });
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


    buttonCallback() {
        this.loadUCList(null, 0);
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
    buttonCallbackProfession = () => {
        if (connection.isConnectedFun()) {
            this.setState({ errorProfessionLoading: false, ucLoading: true })
            this.fetchGetUserProfessions();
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
    handleLoadMore = () => {
        if (this.filteredList.length > config.userCategoryPagingCount - 1) {
            if (!this.noMoreData) {
                if (!this.isInfiniteOn) {
                    this.setState({ footerLoading: true });
                    this.isInfiniteOn = true;
                    var skipCount = this.filteredList.length;

                    this.loadUCList(this.searchText, skipCount)
                }
            }
        } else {
            this.noMoreData = true;
        }
    };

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

    renderEmpty = () => {
        return (
            <View>
                {this.state.errorLoading && connection.isConnectedFun() ?
                    <View>
                        <EmptyScreen
                            Title={this.graphError && this.graphError.success == undefined ? this.graphError.shortDesc : translate("TECHNICAL_EMPTY")}
                            Text={this.graphError ? this.graphError.desc : translate("TECHNICAL_EMPTY_DATA1")}
                            isButton={true}
                            buttonText={translate("SU_EMPTY")}
                            buttonCallback={this.buttonCallback.bind(this)}
                        />
                    </View>
                    :
                    (this.ucNotFound ?
                        <View>
                            <EmptyScreen
                                Title={translate("SEARCH_EMPTY")}
                                Text={translate("SEARCH_EMPTY_DATA1")}
                            />
                        </View>
                        :
                        !connection.isConnectedFun() ?
                            <View>
                                <EmptyScreen
                                    Title={translate("INTERNET_EMPTY")}
                                    Text={translate("INTERNET_EMPTY_DATA1")}
                                    isButton={true}
                                    buttonText={translate("SU_EMPTY")}
                                    buttonCallback={this.buttonCallback.bind(this)}
                                />
                            </View>
                            :
                            null
                    )
                }
            </View>
        );
    }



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
        var graphQuery = `mutation setUserPreferences($profession: UserPreferenceProfession){
              setUserPreferences(profession:$profession){
              success
              msgId
              msg
              }
             }`;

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
                this.props.onUCSuccess();
                if (!this.props.showModal) {
                    this.props.updateStep("SelectProfession")
                }

                let postHogJson = {
                    isSkipped: false,
                    type: "Profession",
                    userProfession: selectedProfession,
                    source: varProvider.currentScreen == screenNames.Home ? screenNames.Home : screenNames.Settings
                };
                analyticsProvider.logPosthogAnalyticsJson(posthogEvents.UserProfile, postHogJson);
                varProvider.isProfessionSelected = true;
                varProvider.isProfessionSelectedProfi = false;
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
                    //     // console.log('Email exists:', email);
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
                {
                    this.props.showModal &&
                    <View style={styles.titleContainer}>
                        <Text style={[styles.selctUPTitle, CommonFontStyles.header1_bold_new]}>{translate("SELECT_PROFESSION_HEAD_ONE")}</Text>
                    </View>
                }

                {
                    <View style={{ flex: 1 }}>
                        {<ScrollView style={[{ flex: 1 }, this.props.showModal && { marginTop: moderateScale(24, 0.3) }]} showsVerticalScrollIndicator={false}>
                            {<View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center' }}>
                                {this.state.errorProfessionLoading && connection.isConnectedFun() ?
                                    <View>
                                        <EmptyScreen
                                            imagePath={this.graphError && this.graphError.success == undefined ? imageJson.httpError_img : imageJson.something_wrong_here}
                                            Title={this.graphError ? this.graphError.shortDesc : translate("TECHNICAL_EMPTY")}
                                            Text={this.graphError ? this.graphError.desc : translate("TECHNICAL_EMPTY_DATA1")}
                                            isButton={true}
                                            buttonText={translate("SU_EMPTY")}
                                            buttonCallback={this.buttonCallbackProfession} />
                                    </View>
                                    :
                                    (
                                        !connection.isConnectedFun() ?
                                            <View>
                                                <EmptyScreen
                                                    imagePath={imageJson.no_internet}
                                                    Title={translate("INTERNET_EMPTY")}
                                                    isButton={true}
                                                    buttonText={translate("SU_EMPTY")}
                                                    buttonCallback={this.buttonCallbackProfession} />
                                            </View> : userProfession.map((item, index) => {
                                                return (
                                                    <TouchableOpacity key={index} onPress={() => {
                                                        selectedProfession = item;
                                                        this.setState({ refresh: true });
                                                    }}>
                                                        <Text style={[CommonFontStyles.subTitle2_medium, {
                                                            backgroundColor: selectedProfession === item ? colorUtils.hexToRgbA(EStyleSheet.value('$primary'), 0.08) : EStyleSheet.value("$white"),
                                                            borderColor: selectedProfession === item ? EStyleSheet.value("$primary") : EStyleSheet.value("$text5"),
                                                            color: selectedProfession === item ? EStyleSheet.value("$primary") : EStyleSheet.value("$text11"),
                                                            overflow: 'hidden',
                                                        }, styles.subTopicStyle
                                                        ]}>{this.formatProfessions(item)}</Text>
                                                    </TouchableOpacity>

                                                );
                                            })
                                    )}
                            </View>}
                        </ScrollView>}
                        {this.state.ucLoading &&
                            <View style={{ flex: 1, alignItems: "center", marginTop: moderateScale(16) }}>
                                <LoadingView />
                            </View>}

                    </View>}
                <View style={[{ flexDirection: "row" }, this.props.showModal && { marginBottom: moderateScale(18, 0.3) }]}>
                    <View style={{ flex: 1, }}>

                    </View>
                    {this.props.skip &&
                        <View style={{ justifyContent: 'center', marginEnd: moderateScale(40), marginTop: moderateScale(12) }}>
                            <TouchableOpacity onPress={() => {
                                this.props.updateStep("SelectProfession")
                                this.setState({ showUserProfilingView: false })
                                let postHogJson = {
                                    isSkipped: true,
                                    type: "Profession",
                                    source: varProvider.currentScreen == screenNames.Home ? screenNames.Home : screenNames.Settings
                                };
                                analyticsProvider.logPosthogAnalyticsJson(posthogEvents.UserProfile, postHogJson);
                                if (varProvider.isSubFieldSelected) {
                                    this.setTimeStamp()
                                }
                            }}>
                                <Text style={[CommonFontStyles.header2_semiBold, styles.skipButton]}>{translate("SKIP")}</Text>
                            </TouchableOpacity>

                        </View>}

                    {!this.props.skip &&
                        <View style={{ justifyContent: 'center', marginEnd: moderateScale(40), marginTop: moderateScale(14) }}>
                            <TouchableOpacity activeOpacity={0.6} onPress={() => {
                                this.props.onUCSuccess();
                            }}>
                                <Text style={[CommonFontStyles.header2_semiBold, styles.skipButton]}>{translate("CANCEL")}</Text>
                            </TouchableOpacity>

                        </View>}

                    <TouchableOpacity
                        disabled={(selectedProfession == "" || (selectedProfession === selectedProfessionFromApi)) ? true : false}
                        activeOpacity={0.8}
                        style={[(selectedProfession == "" || (selectedProfession === selectedProfessionFromApi)) ?
                            styles.continueButtonDisable : styles.continueButton, { marginTop: moderateScale(12) }]}
                        onPress={() => {
                            if (connection.isConnectedFun()) {
                                if (selectedProfession == "" || selectedProfession == null) {
                                    let props = {
                                        type1: toastProvider.TOAST_INFO,
                                        title1: translate("SELECT_PROFESSION_HEAD_ONE"),
                                        IsBottomOffset: true
                                    };
                                    toastProvider.show(props);
                                } else {
                                    this.setUserProfession(selectedProfession);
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


            </View>

                <Toast config={toastProvider.toastConfig} position="bottom" visibilityTime={2000} /></>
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

