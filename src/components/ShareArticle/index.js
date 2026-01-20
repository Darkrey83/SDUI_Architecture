import { View, Text, TouchableOpacity, TextInput, FlatList, ImageBackground, Keyboard, TouchableWithoutFeedback, Platform } from 'react-native'
import React, { useEffect, useRef, useState } from 'react'
import CustomIcon from '../CustomIcon'
import { CommonFontStyles } from '../../fonts'
import { translate } from '../../locales/i18n'
import styles from './styles';
import AppButton from '../UtilsButton/AppButton';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as colProvider from '../../utils/ColProvider';
import * as varProvider from '../../utils/VarProvider';
import * as analyticsProvider from '../../utils/AnalyticsProvider';
import * as toastProvider from '../../utils/ToastProvider';
import screenNames from '../../config/screenNames';
import EStyleSheet from 'react-native-extended-stylesheet';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import config from '../../config/config';
import * as connection from '../../utils/Connection';
import Toast from "react-native-toast-message";
import BottomSheet, { BottomSheetBackdrop, BottomSheetScrollView, BottomSheetTextInput } from '@gorhom/bottom-sheet'
import { Portal } from '@gorhom/portal';
import { ScrollView } from 'react-native-gesture-handler'
import FastImage from 'react-native-fast-image'
import imageJson from '../../config/imageJson'

var filteredColList = [], friendList = [];
const ShareArticle = (props) => {
    const { params } = props.route;
    const item = params.article;
    const refScreen = params.refScreen;
    const [error, setError] = useState(false);
    const [errorTxt, setErrorTxt] = useState("");
    const [refresh, setRefresh] = useState(false);
    const [disabled, setDisabled] = useState(true)
    const [userEmailId, setUserEmailId] = useState('')
    const scrollView = useRef(null);
    const [bgColor, setBgColor] = useState(EStyleSheet.value('$bg05'));
    const [borderBgColor, setBorderBgColor] = useState(EStyleSheet.value('$stroke2'));
    const [openDropDown, setOpenDropDown] = useState(false);
    const [currentInputValue, setCurrentInputValue] = useState('');
    const [inputValues, setInputValues] = useState([]);
    const [goingBack, setGoingBack] = useState(false);
    const bottomRef = useRef(null);
    const defaultImageSource = imageJson["imageRectangleHorizontal" + item.randomNumber];

    useEffect(() => {
        connection.orientationLockForMobile();
        AsyncStorage.getItem("email").then((value) => {
            if (value) {
                setUserEmailId(value);
            }
        });
        colProvider.getFriendList().subscribe((data) => {
            friendList = data;
            filteredColList = data;
        });
        logScreenViewEvent(false);
        varProvider.refScreenForPostHogEvent = refScreen;

        return () => {
            if (!goingBack) {
                logScreenViewEvent(true);
                varProvider.currentScreen = refScreen;
            }
        };

    }, [])

    const getTagText = (inputText) => {
        setCurrentInputValue(inputText);
        friendList = filteredColList;
        if (inputText) {
            const newData = friendList?.filter(function (item) {
                const itemData = item.email
                    ? item.email.toUpperCase()
                    : ''.toUpperCase();
                const textData = inputText.toUpperCase();
                return itemData.indexOf(textData) > -1;
            });
            friendList = newData;
        } else {
            let filteredResult = inputValues.filter(email => filteredColList.some(obj => obj.email === email));
            filteredColList = filteredColList.filter(obj => !filteredResult.includes(obj.email));
            friendList = filteredColList;
        }
        setRefresh(!refresh);
        setError(false);
        setErrorTxt("")
    };

    function logScreenViewEvent(isNavigatingBack) {
        let screenViewJson = {
            "name": isNavigatingBack ? refScreen : screenNames.ShareArticle,
            "previous": isNavigatingBack ? screenNames.ShareArticle : refScreen
        };
        analyticsProvider.logAnalyticsJson("ScreenView", screenViewJson);
    }

    useEffect(() => {
        setDisabled(inputValues?.length > 0 ? false : true);
    }, [disabled, inputValues?.length]);

    const goBack = () => {
        if (!goingBack) {
            setGoingBack(true);
            bottomRef?.current?.close();
            props.navigation.goBack();
        }
    }

    const onSendPress = () => {
        if (connection.isConnectedFun()) {
            if (inputValues?.length > 0) {
                var tempList = {};
                tempList["userEmail"] = userEmailId;
                tempList["toEmail"] = inputValues;
                tempList["articleURL"] = item.url;
                tempList["articleTitle"] = item.title;
                tempList["articleId"] = item.id;
                //share article graphql query        
                colProvider.shareArticle(tempList).subscribe(() => {
                });
                Keyboard.dismiss();
                let props = {
                    type1: toastProvider.TOAST_INFO,
                    title1: translate("ITEM_SHARED")
                }
                toastProvider.show(props);
                analyticsProvider.logShareEvent(item.url, "MyLOFT");
            }
            setTimeout(() => { goBack() }, 800);
        } else {
            let props = {
                type1: toastProvider.TOAST_ERROR,
                title1: translate("PLEASE_CONNECT")
            }
            toastProvider.show(props);
        }
    };

    // to select tag from all tag list to add it to given article
    function selectTag(tagName) {
        const friendIndex = friendList.findIndex(
            (friend) => friend.email.toLowerCase() === tagName.toLowerCase()
        );
        if (friendIndex !== -1) {
            inputValues.push(tagName);
            removeItem(tagName);
            setCurrentInputValue(null);
            setInputValues([...inputValues]);
            setDisabled(inputValues.length > 0 ? false : true);
            if (scrollView) {
                setTimeout(() => {
                    scrollView.current?.scrollToEnd({ animated: true });
                }, 200);
            }
        }
        setRefresh(!refresh);
        friendList.sort(SortByName);
        getTagText("");
    }

    const removeTags = (tagName) => {
        friendList = [...friendList, { email: tagName }];
        friendList = Array.from(new Set(friendList.map(JSON.stringify))).map(JSON.parse);
        filteredColList = [...filteredColList, { email: tagName }];
        filteredColList = Array.from(new Set(filteredColList.map(JSON.stringify))).map(JSON.parse);
        setDisabled(false);
        friendList.sort(SortByName);
        // console.log("inputValues", inputValues?.length);
        setDisabled(inputValues.length > 0 ? false : true);
        setRefresh(!refresh);
    }

    // to remove tag from all tag list after it is selected
    function removeItem(tagName) {
        const friendIndex = friendList.findIndex(
            (friend) => friend.email.toLowerCase() === tagName.toLowerCase()
        );
        if (friendIndex !== -1) {
            friendList.splice(friendIndex, 1);
        }
        setDisabled(inputValues.length > 0 ? false : true);
    }

    const onRemoveValue = (value) => {
        const filterInputValues = inputValues.filter(item => item !== value);
        setInputValues(filterInputValues);
    };

    const onBackKeyPress = (e) => {
        if (e.nativeEvent.key === "Backspace" && !currentInputValue) {
            const filterInputValues = inputValues.filter(item => item !== inputValues[inputValues.length - 1]);
            if (inputValues.length > 0) {
                removeTags(inputValues[inputValues.length - 1]);
            }
            setInputValues([...filterInputValues]);
        }
    }
    function removeChipView(value) {
        onRemoveValue(value);
        removeTags(value);
    }
    function SortByName(a, b) {
        var aName = a.email.toLowerCase();
        var bName = b.email.toLowerCase();
        if (aName < bName)
            return -1;
        if (aName > bName)
            return 1;
        return 0;
    }
    function shareNativeArticle() {
        if (connection.isConnectedFun()) {
            goBack();
            params.shareNativeArticle();
        } else {
            let props = {
                type1: toastProvider.TOAST_ERROR,
                title1: translate("PLEASE_CONNECT")
            }
            toastProvider.show(props);
        }
    }
    const onDoneButtonPress = () => {
        const isChipExistFromDropDown = Boolean(filteredColList?.filter(item => item.email === currentInputValue).length);

        if (!currentInputValue) {
            setCurrentInputValue(null);
            Keyboard.dismiss();
        } else {
            if (!inputValues.includes(currentInputValue)) {
                if (config.emailRegex.test(currentInputValue)) {
                    if (isChipExistFromDropDown) {
                        selectTag(currentInputValue)
                        setInputValues(Array.from(new Set([...inputValues, currentInputValue])));
                        setCurrentInputValue(null);
                        setError(false);
                        setErrorTxt("");
                        setDisabled(false);
                    } else {
                        if (userEmailId == currentInputValue) {
                            setError(true);
                            setErrorTxt(translate("SELF_EMAIL"));
                            setDisabled(true);
                        } else if (inputValues.length === 0) {
                            setInputValues(Array.from(new Set([...inputValues, currentInputValue])));
                            setCurrentInputValue(null);
                            setError(false);
                            setDisabled(false);
                            setErrorTxt("");
                        } else if (inputValues.length > 0) {
                            const isChipExist = inputValues.indexOf(currentInputValue);
                            if (isChipExist === -1) {
                                setInputValues(Array.from(new Set([...inputValues, currentInputValue])));
                                setCurrentInputValue(null);
                                setError(false);
                                setDisabled(false);
                                setErrorTxt("");
                            } else {
                                setError(true);
                                setDisabled(true);
                                setErrorTxt(translate("EMAIL_ALREADY_ADDED"));
                            }
                        } else {
                            setError(false);
                            setDisabled(false);
                            setErrorTxt("");
                        }
                    }
                } else {
                    setError(true);
                    setErrorTxt(translate("EMAIL_NOT_VALID"))
                }
            } else {
                setError(true);
                setErrorTxt(translate("EMAIL_ALREADY_ADDED"))
            }
        }
        if (scrollView) {
            setTimeout(() => {
                scrollView.current?.scrollToEnd({ animated: true });
            }, 200)
        }
    }

    return (
        <Portal>
            <BottomSheet
                ref={bottomRef}
                enableDynamicSizing
                enablePanDownToClose
                keyboardBlurBehavior='restore'
                handleIndicatorStyle={styles.handleIndicatorStyle}
                onClose={() => goBack()}
                backdropComponent={(backdropProps) => (
                    <BottomSheetBackdrop {...backdropProps}
                        pressBehavior={"collapse"}
                        onPress={() => goBack()}
                        style={styles.backdropComponent}
                        opacity={0.5}
                        appearsOnIndex={0}
                        disappearsOnIndex={-1} />)}>
                <BottomSheetScrollView keyboardShouldPersistTaps='handled' enableFooterMarginAdjustment>
                    <TouchableWithoutFeedback onPress={() => Keyboard.dismiss()} style={styles.flex} accessible={false}>
                        <View style={[styles.saveToColContainer, { paddingBottom: useSafeAreaInsets().bottom }]}>
                            <View style={styles.flex}>
                                <View style={styles.rowCenter}>
                                    <CustomIcon style={styles.titleIcon} name="icon-share-line" />
                                    <Text style={[CommonFontStyles.subTitle1_bold, styles.headerTitle]}>{translate("SHARE")}</Text>
                                </View>
                                <View style={styles.cardSubContainer}>
                                    <View style={styles.articleCardImageContainer}>
                                        <FastImage
                                            defaultSource={defaultImageSource}
                                            style={styles.articleCardImage}
                                            source={typeof (item.image) == "string" ? { uri: item.image } : defaultImageSource}
                                            resizeMode='cover' >
                                            <View style={styles.pdfView}>
                                                <Text style={[CommonFontStyles.caption_03, styles.itemType]}>{item.type}</Text>
                                            </View>
                                        </FastImage>
                                    </View>
                                    <View style={styles.secondSubView}>
                                        <Text numberOfLines={2} ellipsizeMode="tail" style={[CommonFontStyles.subTitle1_bold, styles.articleTitle]}>{item.title}</Text>
                                        <View style={styles.bottomRowCenter}>
                                            <Text style={[CommonFontStyles.caption_01, styles.articleTimeAgo]}>{translate("TIME_AGO", { time: item.timeAgo })}</Text>
                                            <Text style={[CommonFontStyles.caption_01, styles.articleHostname]}>{item.hostname}</Text>
                                        </View>
                                    </View>
                                </View>
                                <Text style={[CommonFontStyles.subTitle1_bold, styles.addPeopleText]}>{translate("ADD_PEOPLE")}</Text>
                                <View style={[styles.inputAndChipWrapper, { borderColor: error ? EStyleSheet.value('$scarlet') : borderBgColor, backgroundColor: error ? EStyleSheet.value('$lightPink') : bgColor }]}>
                                    <View style={styles.flex}>
                                        <ScrollView keyboardShouldPersistTaps='handled' ref={scrollView} showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipsContainer} horizontal={true} >
                                            {
                                                inputValues.map((value, index) => (
                                                    <TouchableOpacity key={`${value}-${index}`} activeOpacity={0.8}
                                                        onPress={() => removeChipView(value)}
                                                        style={styles.chipWrapper}>
                                                        <Text style={styles.chipText}>{value}</Text>
                                                        <View style={styles.chipIconWrapper} >
                                                            <CustomIcon name={'icon-cross-circle-fill'}
                                                                style={[styles.iconOutlined]}
                                                            />
                                                        </View>
                                                    </TouchableOpacity>
                                                ))
                                            }
                                        </ScrollView>
                                        {
                                            Platform.OS == 'android' ?
                                                <TextInput
                                                    disableFullscreenUI={false}
                                                    value={currentInputValue}
                                                    placeholder={translate("SHARE_EMAIL_ARTICLE")}
                                                    autoCapitalize="none"
                                                    style={styles.input}
                                                    autoCorrect={false}
                                                    onKeyPress={e => onBackKeyPress(e)}
                                                    onChangeText={(value) => getTagText(value)}
                                                    blurOnSubmit={false}
                                                    returnKeyType="done"
                                                    onBlur={() => {
                                                        setOpenDropDown(false);
                                                        setBgColor(EStyleSheet.value('$bg05'));
                                                        setBorderBgColor(EStyleSheet.value('$stroke2'));
                                                    }}
                                                    onFocus={() => {
                                                        setOpenDropDown(true);
                                                        setBgColor(EStyleSheet.value('$bg02'));
                                                        setBorderBgColor(EStyleSheet.value('$primary'));
                                                    }}
                                                    onSubmitEditing={() => onDoneButtonPress()}
                                                />
                                                :
                                                <BottomSheetTextInput
                                                    value={currentInputValue}
                                                    placeholder={translate("SHARE_EMAIL_ARTICLE")}
                                                    autoCapitalize="none"
                                                    style={styles.input}
                                                    autoCorrect={false}
                                                    onKeyPress={e => onBackKeyPress(e)}
                                                    onChangeText={(value) => getTagText(value)}
                                                    blurOnSubmit={false}
                                                    returnKeyType="done"
                                                    onBlur={() => {
                                                        setOpenDropDown(false);
                                                        setBgColor(EStyleSheet.value('$bg05'));
                                                        setBorderBgColor(EStyleSheet.value('$stroke2'));
                                                    }}
                                                    onFocus={() => {
                                                        setOpenDropDown(true);
                                                        setBgColor(EStyleSheet.value('$bg02'));
                                                        setBorderBgColor(EStyleSheet.value('$primary'));
                                                    }}
                                                    onSubmitEditing={() => onDoneButtonPress()}
                                                />
                                        }
                                    </View>
                                </View>
                                {
                                    error && <Text style={styles.errorText}>{errorTxt}</Text>
                                }
                                <View style={styles.dropDownMainView}>
                                    {
                                        openDropDown && friendList?.length > 0 &&
                                        <View style={styles.dropDown}>
                                            <FlatList
                                                showsVerticalScrollIndicator={false}
                                                bounces={friendList.length == 0 ? false : true}
                                                data={friendList}
                                                extraData={refresh}
                                                keyboardShouldPersistTaps='handled'
                                                keyExtractor={(item) => item.email}
                                                renderItem={({ item }) =>
                                                    <TouchableOpacity activeOpacity={0.5} onPress={() => selectTag(item.email)} style={styles.tagItem} >
                                                        <Text style={styles.tagText}>{item.email}</Text>
                                                    </TouchableOpacity>
                                                }
                                            />
                                        </View>
                                    }
                                    <View style={styles.shareViaBtn}>
                                        <AppButton disabled={disabled} onPress={() => { onSendPress() }} backgroundColor={!disabled ? EStyleSheet.value('$primary') : EStyleSheet.value('$skyBlue')} title={translate("SHARE_VIA_MYLOFT")} width={'75%'} />
                                    </View>
                                    <View style={styles.rowCenter}>
                                        <View style={styles.separator} />
                                        <View style={styles.shareViaView}>
                                            <Text style={[CommonFontStyles.subTitle2_medium, styles.shareViaText]}>{translate("OR_SHARE_VIA")}</Text>
                                        </View>
                                        <View style={styles.separator} />
                                    </View>
                                    <TouchableOpacity activeOpacity={0.5} onPress={() => shareNativeArticle()} style={styles.bottomView}>
                                        <CustomIcon style={styles.moreIcon} name="icon-more-option-line" />
                                    </TouchableOpacity>
                                    <Text style={[CommonFontStyles.subTitle2_medium, styles.shareViaText]}>{translate("OTHERS")}</Text>
                                </View>
                            </View>
                        </View>
                    </TouchableWithoutFeedback>
                </BottomSheetScrollView>
                <Toast config={toastProvider.toastConfig} position="bottom" visibilityTime={2000} />
            </BottomSheet>
        </Portal>
    )
};
export default React.memo(ShareArticle);