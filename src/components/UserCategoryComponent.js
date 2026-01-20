import React, { Component } from 'react';
import { LayoutAnimation, Text, View, TouchableOpacity } from 'react-native';
import styles from '../styles/UserCategorySelection';
import { translate } from '../locales/i18n';
import Spinner from 'react-native-spinkit';
import EmptyScreen from '../components/EmptyScreen';
import CustomIcons from './CustomIcon';
import config from '../config/config';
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
import { FlatList } from 'react-native-gesture-handler';

var userProfession;
var selectedSubfield;
var connectedFieldFromApi;
var pagingCount = 50;
var noMoreDataFields;
var searchDelaytimer;
var alreadySelectedFieldApi;
var selectedProfessionFromApi;
export default class UserCategoryComponenet extends Component {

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
        analyticsProvider.logPosthogAnalyticsScreenJson(screenNames.UserCategorySelection)
        //fetch user category list
        AsyncStorage.getItem("instituteId").then((instituteId) => {
            this.instituteId = instituteId;
            this.loadUCList(null, 0);
        });
    }

    logScreenViewEvent(isNavigatingBack) {
        let screenViewJson = {
            "name": isNavigatingBack ? screenNames.Home : screenNames.UserCategorySelection,
            "previous": isNavigatingBack ? screenNames.UserCategorySelection : screenNames.Home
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
        // this.performLayoutAnimation();
        this.noMoreData = false;
        this.setState({
            isUCSelected: true
        });
    }

    //when clicked on selected user category
    onPressSelectedUC() {
        this.selectedUC = {};
        // this.performLayoutAnimation();
        this.setState({
            isUCSelected: false
        });
    }

    //when clicked on continue button to proceed with user category selection
    onContinueButton() {
        if (this.state.isUCSelected) {
            this.setState({ isSubmitting: true });
            // graph ql query
            homeProvider.setUserCategory(this.selectedUC.ucId).then(() => {
                this.setState({ isSubmitting: false });
                if (this.props.isOnlyStep || this.props.lastStep) {
                    let props = {
                        type1: toastProvider.TOAST_SUCCESS,
                        title1: translate("SELECT_UC_SUCCESS")
                    }
                    toastProvider.show(props);
                }
                setTimeout(() => {
                    if (this.props.onUCSuccess) {
                        this.props.onUCSuccess()
                    }
                    this.props.updateStep("UserCategorySelection")
                }, 800);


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

    buttonCallback() {
        this.loadUCList(null, 0);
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

    renderItem = ({ item }) => {
        return (
            <TouchableOpacity activeOpacity={0.5} onPress={() => this.onPressUC(item)} style={styles.ucTextContainer} key={item.title}>
                <Text style={[CommonFontStyles.subTitle2_medium, styles.ucText]}>{item.name}</Text>
            </TouchableOpacity>
        )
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
                        <EmptyScreen
                            Title={translate("SEARCH_EMPTY")}
                            Text={translate("SEARCH_EMPTY_DATA1")}
                            shouldCenter={true}
                        />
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

    extractTitle = (inputArray) => {
        let newArray = [];

        inputArray.forEach(obj => {
            const { title } = obj;
            // const newObj = { title};
            newArray.push(title);
        });
        return newArray;
    }


    renderChildrenView = () => {
        return (
            <>
                <View style={[styles.userCategoryViewProfile]}>
                    {(!this.state.isUCSelected) &&
                        <View style={styles.mainContainer}>
                            <View style={styles.iconInput}>
                                <TextBox
                                    ref={(textInput) => this.searchInput = textInput}
                                    blurOnSubmit={false}
                                    disableFullscreenUI={true}
                                    autoCorrect={false}
                                    placeholder={translate("SEARCH_UC_PLACEHOLDER")}
                                    onChangeText={(text) => this.handleFilter(text)}
                                    underlineColorAndroid="transparent" />
                            </View>

                            {this.state.ucLoading &&
                                <View style={styles.loadingView}>
                                    <LoadingView />
                                </View>}
                            {!this.state.ucLoading &&
                                <FlatList
                                    bounces={this.filteredList.length == 0 ? false : true}
                                    data={this.filteredList}
                                    style={styles.listContainer}
                                    keyboardShouldPersistTaps="always"
                                    extraData={this.state.refresh}
                                    ListEmptyComponent={this.renderEmpty}
                                    ListFooterComponent={this.renderFooter}
                                    onEndReached={this.handleLoadMore}
                                    onEndReachedThreshold={0.5}
                                    renderItem={this.renderItem} />}
                        </View>
                    }
                    {
                        this.state.isUCSelected && !this.state.ucLoading &&
                        <View style={styles.selectedUCContainerView}>
                            <TouchableOpacity activeOpacity={0.5} style={styles.selectedUCTextView} onPress={() => this.onPressSelectedUC()}>
                                <Text style={[CommonFontStyles.subTitle2_medium, styles.selectedUCText]}>{this.selectedUC.ucName}</Text>
                                <CustomIcons style={styles.downArrowLine} name="icon-cross-circle" size={moderateScale(18)} />
                            </TouchableOpacity>
                        </View>
                    }

                    <View style={styles.flexRow}>
                        <View style={styles.mainContainer} />
                        <TouchableOpacity
                            disabled={!this.state.isUCSelected ? true : false}
                            activeOpacity={0.8}
                            style={[(!this.state.isUCSelected) ?
                                styles.continueButtonDisable : styles.continueButton]}
                            onPress={() => this.onContinueButton()}>
                            <View style={styles.continueTextContainer}>
                                {this.state.isSubmitting ?
                                    <Spinner size={20} type="Circle" color={EStyleSheet.value("$white")} />
                                    :
                                    <Text style={[CommonFontStyles.header2_semiBold, styles.continueButtonText]}>
                                        {(!this.props.isOnlyStep && !this.props.lastStep) ? translate("NEXT") : translate("SAVE")}
                                    </Text>}
                            </View>
                        </TouchableOpacity>
                    </View>
                </View>
                <Toast config={toastProvider.toastConfig} position="bottom" visibilityTime={2000} />
            </>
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

