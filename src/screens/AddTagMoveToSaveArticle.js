import React, { useEffect, useRef, useState } from 'react';
import { ScrollView, Text, TextInput, View, Pressable, LayoutAnimation, StyleSheet, TouchableOpacity, TouchableWithoutFeedback, Keyboard, Platform, useWindowDimensions } from 'react-native';
import { CommonActions } from '@react-navigation/native';
import styles from '../styles/AddTagMoveToSaveArticle';
import CustomIcons from '../components/CustomIcon';
import EStyleSheet from 'react-native-extended-stylesheet';
import { translate } from '../locales/i18n';
import config from '../config/config';
import * as colProvider from '../utils/ColProvider';
import * as varProvider from '../utils/VarProvider';
import * as homeProvider from '../utils/HomeProvider';
import * as toastProvider from '../utils/ToastProvider';
import * as analyticsProvider from '../utils/AnalyticsProvider';
import screenNames from '../config/screenNames';
import Orientation, { useDeviceOrientationChange } from 'react-native-orientation-locker';
import * as connection from '../utils/Connection';
import { CommonFontStyles } from '../fonts';
import AppButton from '../components/UtilsButton/AppButton';
import { moderateScale } from '../utils/Scaling';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FlatList } from 'react-native-gesture-handler';
import ReactNativeModal from 'react-native-modal'
import Animated, { useSharedValue, useAnimatedStyle, withTiming, Easing } from 'react-native-reanimated';
import * as Progress from 'react-native-progress';
import MoveToCollection from './MoveToCollection';
import Toast from "react-native-toast-message";
import { isTablet } from 'react-native-device-info';

var initTagList, addNewFlag = false;
var tagList, items = [], filterItems = [], greenTags = [], tagInUseAllTags = [], tagInUserArr = [], saveTagList = [], deleteTags = [], cloneTagList = [], cloneGreenTags = [], cloneItems = [], graphError;
var collectionList = [];
var greenTagFlag = false;
var article, displayType, showDefaultCol, isHome;
var url, refScreen, timeOutForActionSheet;
var keyboardDidShowListener, keyboardDidHideListener, moveToCollectionObserver, saveArticleObserver;

const AddTagMoveToSaveArticle = (props) => {
  const [disabled, setDisabled] = useState(true)
  const [refresh, setRefresh] = useState(false);
  const [openDropDown, setOpenDropDown] = useState(false);
  const scrollView = useRef(null);
  const [keyboardShow, setKeyboardShow] = useState(false);
  const [keyboardHeight, setKeyboardHeight] = useState();
  const [heightSaveToCol, setHeightSaveToCol] = useState();
  const [inputValues, setInputValues] = useState([]);
  const [error, setError] = useState(false);
  const [errorTxt, setErrorTxt] = useState("");
  const [currentInputValue, setCurrentInputValue] = useState('');
  const [modalDismiss, setModalDismiss] = useState(false)
  const [saveToColDisabled, setSaveToColDisabled] = useState(true);
  const [isSaved, setIsSaved] = useState(false);
  const [bgColor, setBgColor] = useState(EStyleSheet.value('$bg05'));
  const [borderBgColor, setBorderBgColor] = useState(EStyleSheet.value('$stroke2'));
  const [orientationState, setOrientationState] = useState(Orientation.getInitialOrientation());
  const { width: sWidth } = useWindowDimensions();
  // we've created some clone arrays that we don't modify so that we can use for comparison 
  // items = []; // list of all tags that are not added to an article
  // cloneItems = []; // clone of items array
  // greenTags = []; // list of tags which are already added to an article or user has added it for saving (will be shown in chip form)
  // cloneGreenTags = []; // clone of greenTags array
  // saveTagList = []; // list of tags that needs to be saved with an article
  // cloneTagList = []; // list of all tags whether it is already added to an article or not
  // deleteTags = []; // list of tags that needs to be removed from an article
  // tagInputValue = ""; // value from tax input
  // addNewTagValue = ""; // value of tag that needs to be added as tag
  // greenTagFlag = false; // whether there are already added tags or not for given article
  // addNewFlag = false; // whether we need to show Add new tag option to user based on tax input value
  graphError = "";

  const { params } = props.route;
  url = params.url; // url of saved article: useful for adding tags at the time of saving an article
  displayType = params.displayType;
  const objectForURL = varProvider.saveArticleJson[url];
  article = displayType != "saveToCol" ? params.article : objectForURL; // all details for given article
  refScreen = params.refScreen;
  let articleTags = article?.tagList != undefined ? article.tagList : []; // existing added tags for given article
  collectionList = params.collectionList
  showDefaultCol = params.showDefaultCol;
  isHome = params.isHome;

  var heightValue = Orientation.getInitialOrientation()?.includes('PORTRAIT') ? useSharedValue(9) : isTablet() ? useSharedValue(12) : useSharedValue(16);

  useDeviceOrientationChange((orientationState) => {
    if (isTablet()) {
      if (orientationState.includes("PORTRAIT")) {
        heightValue.value = withTiming(9);
        setOrientationState('PORTRAIT');
      }
      if (orientationState.includes("LANDSCAPE") || orientationState.includes("UPSIDEDOWN")) {
        heightValue.value = isTablet() ? withTiming(12) : withTiming(16);
        setOrientationState('LANDSCAPE');
      }
    }
  })

  useEffect(() => {
    connection.orientationLockForMobile();
    Orientation.getDeviceOrientation((orientationState) => {
      if (orientationState.includes("PORTRAIT")) {
        heightValue.value = withTiming(9);
        setOrientationState('PORTRAIT');
      }
      if (orientationState.includes("LANDSCAPE") || orientationState.includes("UPSIDEDOWN")) {
        heightValue.value = isTablet() ? withTiming(12) : withTiming(16);
        setOrientationState('LANDSCAPE');
      }
    })
    setIsSaved(params?.isSaved ? true : false)
    openModalBasedOnDisplayType();
    articleTags?.forEach((item) => {
      greenTags.push({ title: item });
      greenTagFlag = true;

      tagInUserArr.push({ title: item });
      tagInUseAllTags.push({ title: item });
    })
    greenTags.sort(SortByName);
    tagInUserArr.sort(SortByName);
    tagInUseAllTags.sort(SortByName);
    cloneGreenTags = JSON.parse(JSON.stringify(greenTags));
    loadTags();
    screenNameBasedOnDisplayType();
    logScreenViewEvent(false);
    moveToCollectionObserver = varProvider.moveToCollectionObserver.subscribe((resJson) => {
      if (resJson.isFrom == screenNames.MoveToCollection) {
        setSaveToColDisabled(resJson?.moveToButtonDisabled)
      }
      if (resJson?.screen == screenNames.MoveToCollection && resJson?.moveToCollectionKeyboardState != undefined) {
        setOpenDropDown(resJson?.moveToCollectionKeyboardState)
      }
    });
    saveArticleObserver = varProvider.saveArticleObserver.subscribe((resJson) => {
      setIsSaved(resJson.isSaved);
      toastProvider.show(resJson?.props);
      varProvider.savedInCollectionDetails = resJson?.savedData;
    });

    // if (refScreen != screenNames.BrowserView)
    //   Orientation.lockToPortrait();
    keyboardDidShowListener = Keyboard.addListener('keyboardDidShow', handleKeyboardShow);
    keyboardDidHideListener = Keyboard.addListener('keyboardDidHide', handleKeyboardHide);

    return () => {
      callback();
      logScreenViewEvent(true);
      // varProvider.currentScreen = refScreen;
      items = []; greenTags = []; saveTagList = []; deleteTags = []; cloneTagList = []; cloneGreenTags = []; cloneItems = []; tagInUserArr = [];
      moveToCollectionObserver?.unsubscribe();
      saveArticleObserver?.unsubscribe();
      // Orientation.unlockAllOrientations();
      keyboardDidHideListener.remove();
      keyboardDidShowListener.remove();
      addNewFlag = false;
    }
  }, []);

  function screenNameBasedOnDisplayType() {
    if (displayType == 'AddTags') {
      varProvider.currentScreen = screenNames.AddTags;
    } else if (displayType == 'saveToCol') {
      varProvider.currentScreen = screenNames.SaveToArticle;
    } else if (displayType == 'moveToCollection') {
      varProvider.currentScreen = screenNames.MoveToCollection;
    }
  }

  useEffect(() => {
    if (displayType == "saveToCol" && isSaved == true) {
      addTimeOutGoBack();
    }
    return () => {
      clearTimeoutGoBack();
    }
  }, [isSaved])


  useEffect(() => {
    setDisabled(inputValues?.length > 0 || deleteTags?.length > 0 ? false : true);
  }, [inputValues?.length, deleteTags?.length])

  const openModalBasedOnDisplayType = () => {
    setTimeout(() => {
      setModalDismiss(true)
    }, 200)
  }

  const handleKeyboardShow = (event) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    const integerValue = Math.round(event.endCoordinates.height);
    const height = Platform.OS == 'android' ? integerValue + 20 : integerValue;
    setKeyboardHeight(height)
    setKeyboardShow(true);
    handleButtonPressAddTagOpen()
    handleButtonPressMoveToOpen();
    if (varProvider.moveToCollectionObserver) {
      let tempJson = { "screen": screenNames.AddTags, "addTagDropDown": true }
      // console.log("tempJson->", tempJson);
      varProvider.moveToCollectionObserver.next(tempJson);
    }
  };

  const handleKeyboardHide = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setKeyboardHeight();
    setKeyboardShow(false);
    handleButtonPressAddTagClose()
    handleButtonPressMoveToClose();
    if (varProvider.moveToCollectionObserver) {
      let tempJson = { "screen": screenNames.AddTags, "addTagDropDown": false }
      // console.log("tempJson->", tempJson);
      varProvider.moveToCollectionObserver.next(tempJson);
    }
  };


  function logScreenViewEvent(isNavigatingBack) {
    let screenViewJson = {
      "name": isNavigatingBack ? refScreen : screenNames.AddTags,
      "previous": isNavigatingBack ? screenNames.AddTags : refScreen
    };
    analyticsProvider.logAnalyticsJson("ScreenView", screenViewJson);
  }


  const callback = () => {
    if (props.route.params.callbackSaveModal) {
      props.route.params.callbackSaveModal();
    }
  }

  // to save all changes: whether user has added some tags or removed some
  const saveTags = () => {
    var resTags = [];
    var tempTagsId = [];
    var randomId = [];
    var analyticsTags = []; // used for to saving analytics event of tagsave

    greenTags?.forEach(item => resTags.push(item.title))
    inputValues?.forEach(item => { resTags.push(item); analyticsTags.push(item); })

    var uniqueTags = new Set(resTags);
    var finalSendArrayToBack = Array.from(uniqueTags);
    // console.log("resTags:===: " + finalSendArrayToBack);

    var tempIndexs = [];
    for (var i = 0; i < inputValues.length; i++) {
      for (var j = 0; j < cloneTagList.length; j++) {
        if (cloneTagList[j].title.toLowerCase() == inputValues[i].toLowerCase()) {
          tempTagsId.push(cloneTagList[j].id);
          tempIndexs.push(i);
        }
      }
    }

    for (var t = tempIndexs.length - 1; t >= 0; t--) {
      inputValues.splice(tempIndexs[t], 1);
    }

    for (var i = 0; i < inputValues.length; i++) {
      randomId.push("");
    }
    // here add tags screen was opened from collection or home screen so we can directly save tags to given article
    if (inputValues.length != 0 || tempTagsId.length != 0) {
      var tempList = {};
      tempList["articleId"] = displayType == 'saveToCol' ? article.articleId : article.id;
      tempList["tagName"] = inputValues;
      tempList["tagNameForPostHog"] = analyticsTags;
      tempList["tagId"] = tempTagsId;
      tempList["url"] = article.url;
      tempList["randomId"] = randomId;
      tempList["title"] = displayType == 'saveToCol' ? article.articleTitle : article.title;
      // console.log("addArticleTags:-->", tempList, article);
      colProvider.addArticleTags(tempList).subscribe(() => {
      });
      logTagSaveEvent(analyticsTags, "AddTags");
    }

    if (deleteTags.length != 0) {
      var arDelete = [], arrDeleteTagName = [];
      for (var d = 0; d < deleteTags.length; d++) {
        arDelete.push(deleteTags[d].id);
        arrDeleteTagName.push(deleteTags[d].title);
      }
      var tempList1 = {};
      tempList1["articleId"] = displayType == 'saveToCol' ? article.articleId : article.id;
      tempList1["tagId"] = arDelete;
      tempList1["tagNameForPostHog"] = arrDeleteTagName;
      tempList1["url"] = article.url;
      tempList1["title"] = displayType == 'saveToCol' ? article.articleTitle : article.title;
      // console.log("deleteArticleTags:-->", tempList1, deleteTags);
      // console.log("deleteTags:-->", deleteTags);
      colProvider.deleteArticleTags(tempList1).subscribe(() => {
      });
    }
    // console.log("finalSendArrayToBack:-->", finalSendArrayToBack);
    if (props.route.params.callbackAddTag) {
      props.route.params.callbackAddTag(finalSendArrayToBack);
    }

    if (props.route.params.callbackCollection) {
      props.route.params.callbackCollection();
    }
  }

  // tagsave analytics event
  const logTagSaveEvent = (name, source) => {
    let tagSaveJson = {
      "name": name.toString(),
      "source": source
    }
    // console.log("tagSaveJson:-->", tagSaveJson);
    analyticsProvider.logAnalyticsJson("TagSave", tagSaveJson);
  }

  // to load the list of all tags
  function loadTags() {
    items = [];
    tagList = [];
    cloneTagList = [];
    initTagList = [];

    colProvider.getTagSql().then((data) => {
      loadTagProcess(data);
    });

    colProvider.getTagListGraph().then((data) => {
      loadTagProcess(data);
      graphError = ""
      setRefresh(!refresh);
    }).catch((error) => {
      connection.getGraphError(error).then((data) => {
        graphError = data
        setRefresh(!refresh);
      })
    });
  }

  // to filter out list of tags after removing already added tags from full list
  const loadTagProcess = (data) => {
    var flag;
    initTagList = [];
    items = [];
    tagList = [];
    for (var m = 0; m < data.length; m++) {
      initTagList.push({
        id: data[m].id,
        title: data[m].title,
        createdAt: data[m].createdAt,
        updatedAt: data[m].updatedAt
      });
    }

    cloneTagList = JSON.parse(JSON.stringify(initTagList));

    for (var i = 0; i < cloneTagList.length; i++) {
      flag = false;
      for (var k = 0; k < greenTags.length; k++) {
        if (cloneTagList[i].title.toLowerCase() == greenTags[k].title.toLowerCase()) {
          flag = true;
          break;
        }
      }
      if (!flag) {
        items.push({
          title: cloneTagList[i].title
        });
        tagList.push({
          title: cloneTagList[i].title
        });
      }
    }
    cloneItems = JSON.parse(JSON.stringify(tagList));
    setRefresh(!refresh);
  }
  const initializeItems = () => {
    items = [];
    items = JSON.parse(JSON.stringify(tagList));
    cloneItems = JSON.parse(JSON.stringify(tagList));
    filterItems == JSON.parse(JSON.stringify(tagList));
  }

  /* - tax input on change listener 
     - if comma key is pressed then we need to get tax value from taxinput and add it as tag
     - show Add new tag suggestion based on value of taxinput
  */
  const getTagText = (inputText) => {
    initializeItems();
    let tempText;
    if (inputText.charAt(inputText.length - 1) == ',') {
      tempText = inputText.substring(0, inputText.length - 1).trim();
      setCurrentInputValue(tempText);
      onDoneButtonPress();
    } else {
      tempText = inputText;
      setCurrentInputValue(tempText);
    }

    if (tempText.length < 2 && tempText.length != 0) {
      setError(true);
      setErrorTxt(translate("TAG_MIN_ERROR"));
    } else if (config.tagRegex.test(tempText)) {
      setError(false);
      setErrorTxt("")
    } else {
      setError(true);
      setErrorTxt(translate("TAG_VALIDATION"))
    }
    if (items.length != 0) {
      items = items.filter((item) => {
        if (item.title.toLowerCase().indexOf(inputText.trim().toLowerCase()) > -1)
          return true;
        else
          return false;
      });
    }
    if (inputText) {
      var isExist = false;
      for (var i = 0; i < items.length; i++) {
        if (items[i].title.toLowerCase() == tempText) {
          isExist = true;
          break;
        }
      }
      addNewFlag = !isExist;
      setOpenDropDown(items?.length > 0 || addNewFlag ? true : false);
    } else {
      addNewFlag = false;
      setOpenDropDown(false);
    }

  };

  // to select tag from all tag list to add it to given article
  function selectTag(tagName) {
    initializeItems();
    var tFlag;
    for (var m = 0; m < cloneGreenTags.length; m++) {
      if (tagName.toLowerCase() == cloneGreenTags[m].title.toLowerCase()) {
        tFlag = true;
        break;
      }
    }
    const includesTitle = tagInUseAllTags.some((item) => item.title === tagName);
    if (includesTitle) {
      saveTagList.push(tagName);
      setInputValues([...inputValues, tagName]);
    }

    if (!tFlag) {
      saveTagList.push(tagName);
      setInputValues([...inputValues, tagName]);
    }
    setDisabled(false);
    addNewFlag = false;
    // console.log("saveTagList:-->", saveTagList);
    removeItem(tagName);
    greenTags.push({
      title: tagName
    });
    greenTagFlag = true;

    setCurrentInputValue(null)
    if (scrollView) {
      setTimeout(() => {
        scrollView.current?.scrollToEnd({ animated: true });
      }, 200)
    }
    setRefresh(!refresh);
    setOpenDropDown(items?.length > 0 || addNewFlag ? true : false);
  }

  // to remove tags that are added
  const removeTags = (tagName) => {
    for (var i = 0; i < cloneTagList.length; i++) {
      if (cloneTagList[i].title.toLowerCase() == tagName.toLowerCase()) {
        tagList.push({ title: tagName });
        items.push({ title: tagName });
        tagList.sort(SortByName);
        items.sort(SortByName);

        for (var m = 0; m < cloneGreenTags.length; m++) {
          if (cloneGreenTags[m].title.toLowerCase() == tagName.toLowerCase()) {
            deleteTags.push({
              "id": cloneTagList[i].id,
              "title": cloneTagList[i].title
            });
            break;
          }
        }

      }
    }

    for (var j = 0; j < tagInUserArr.length; j++) {
      if (tagInUserArr[j].title.toLowerCase() == tagName.toLowerCase()) {
        tagInUserArr.splice(j, 1);
        break;
      }
    }

    if (tagInUserArr.length == 0) {
      greenTagFlag = false;
    }

    for (var j = 0; j < greenTags.length; j++) {
      if (greenTags[j].title.toLowerCase() == tagName.toLowerCase()) {
        greenTags.splice(j, 1);
        break;
      }
    }

    if (greenTags.length == 0) {
      greenTagFlag = false;
    }

    var tempAr = saveTagList.map((value) => {
      return value.toLowerCase();
    })
    var tindex = tempAr.indexOf(tagName.toLowerCase());
    if (tindex > -1) {
      saveTagList.splice(tindex, 1);
    }
    // console.log("saveTagList:->", saveTagList);
    setRefresh(!refresh);
    setDisabled(false);
  }

  // to remove tag from all tag list after it is selected
  function removeItem(tagName) {
    for (var i = 0; i < tagList.length; i++) {
      if (tagList[i].title.toLowerCase() == tagName.toLowerCase()) {
        tagList.splice(i, 1);
        break;
      }
    }
    items = cloneItems;
    for (var j = 0; j < items.length; j++) {
      if (items[j].title.toLowerCase() == tagName.toLowerCase()) {
        items.splice(j, 1);
        break;
      }
    }

    for (var k = 0; k < deleteTags.length; k++) {
      if (deleteTags[k].title.toLowerCase() == tagName.toLowerCase()) {
        deleteTags.splice(k, 1);
        break;
      }
    }
  }

  function SortByName(a, b) {
    var aName = a.title.toLowerCase();
    var bName = b.title.toLowerCase();
    if (aName < bName)
      return -1;
    if (aName > bName)
      return 1;
    return 0;
  }

  const onDoneButtonPress = () => {
    const isChipExistFromDropDown = Boolean(items?.filter(item => item.title === currentInputValue).length);
    const isChipExistFromTagInUse = Boolean(tagInUserArr?.filter(item => item.title === currentInputValue).length);

    if (!currentInputValue) {
      setCurrentInputValue(null);
      Keyboard.dismiss();
    } else {
      if (!inputValues.includes(currentInputValue)) {
        if (currentInputValue?.length < 2 && currentInputValue?.length != 0) {
          setError(true);
          setErrorTxt(translate("TAG_MIN_ERROR"));
        } else if (config.tagRegex.test(currentInputValue)) {
          if (isChipExistFromDropDown) {
            selectTag(currentInputValue)
            setInputValues([...inputValues, currentInputValue]);
            setCurrentInputValue(null);
            setError(false);
            setErrorTxt("");
            setDisabled(false);
            addNewFlag = false;
          } else {
            if (isChipExistFromTagInUse) {
              setError(true);
              setErrorTxt(translate("TAG_EXIST"));
            } else if (inputValues.length === 0) {
              setInputValues([...inputValues, currentInputValue]);
              setCurrentInputValue(null);
              setError(false);
              setDisabled(false);
              setErrorTxt("");
              setOpenDropDown(false)
              addNewFlag = false;
            } else if (inputValues.length > 0) {
              const isChipExist = inputValues.indexOf(currentInputValue);
              if (isChipExist === -1) {
                setInputValues([...inputValues, currentInputValue]);
                setCurrentInputValue(null);
                setError(false);
                setDisabled(false);
                setErrorTxt("");
                setOpenDropDown(false)
                addNewFlag = false;
              } else {
                setError(true);
                setErrorTxt(translate("TAG_EXIST"));
              }
            } else {
              setError(false);
              setDisabled(false);
              setErrorTxt("");
            }
          }
        } else {
          setError(true);
          setErrorTxt(translate("TAG_VALIDATION"))
        }
      } else {
        setError(true);
        setErrorTxt(translate("TAG_EXIST"))
      }
    }
    if (scrollView) {
      setTimeout(() => {
        scrollView.current?.scrollToEnd({ animated: true });
      }, 200)
    }
  }

  const onRemoveValue = (value) => {
    // console.log("onRemoveValue:->", value);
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

  function addTimeOutGoBack() {
    timeOutForActionSheet = setTimeout(() => {
      props.navigation.dispatch(CommonActions.goBack());
    }, 8000);
  }
  function clearTimeoutGoBack() {
    if (timeOutForActionSheet) clearTimeout(timeOutForActionSheet);
  }

  var animatedStyle = useAnimatedStyle(() => {
    return { height: `${heightValue.value}%` };
  });

  const handleButtonPress = () => {
    let targetHeight;
    const isPortrait = orientationState?.includes("PORTRAIT");
    const isTabletSize = isTablet();
    const isIOS = Platform.OS === 'ios';
    if ((isPortrait && heightValue.value === 9) ||
      (!isPortrait && isTabletSize && heightValue.value === 12) ||
      (!isPortrait && !isTabletSize && heightValue.value === 16)) {
      targetHeight = isIOS ? 95 : 90;
    } else {
      targetHeight = isPortrait ? 9 : (isTabletSize ? 12 : 16);
    }
    heightValue.value = withTiming(targetHeight, {
      duration: 400,
      easing: Easing.out(Easing.ease),
    });
    setHeightSaveToCol(heightValue.value);
    if (heightValue.value == 95 || heightValue.value == 90) {
      addTimeOutGoBack();
    } else
      clearTimeoutGoBack();

    Keyboard.dismiss();
  };

  //add tags
  const heightValueAddTag = useSharedValue(50);
  const heightValueMoveTo = useSharedValue(50);
  const animatedStyleAddTag = useAnimatedStyle(() => {
    return {
      height: `${heightValueAddTag.value}%`,
    };
  });
  const animatedStyleMoveTo = useAnimatedStyle(() => {
    return {
      height: `${heightValueMoveTo.value}%`,
    };
  });


  const handleButtonPressMoveToOpen = () => {
    const targetHeight = (Platform.OS == 'ios' ? 95 : 90);
    heightValueMoveTo.value = withTiming(
      targetHeight,
      {
        duration: 200,
        easing: Easing.out(Easing.ease),
      }
    );
  }
  const handleButtonPressMoveToClose = () => {
    const targetHeight = 50;
    heightValueMoveTo.value = withTiming(
      targetHeight,
      {
        duration: 200,
        easing: Easing.out(Easing.ease),
      }
    );
  }
  const handleButtonPressAddTagOpen = () => {
    const targetHeight = (Platform.OS == 'ios' ? 95 : 90);
    heightValueAddTag.value = withTiming(
      targetHeight,
      {
        duration: 200,
        easing: Easing.out(Easing.ease),
      }
    );
  };
  const handleButtonPressAddTagClose = () => {
    const targetHeight = 50;
    heightValueAddTag.value = withTiming(
      targetHeight,
      {
        duration: 200,
        easing: Easing.out(Easing.ease),
      }
    );
  };



  function handleAsPerDisplayType() {
    if (displayType == "moveToCollection") {
      if (varProvider.moveToCollectionObserver) {
        let tempJson = { "isFrom": screenNames.AddTags }
        // console.log("tempJson->", tempJson);
        varProvider.moveToCollectionObserver.next(tempJson);
      }
    } else if (displayType == "AddTags") {
      saveTags();
    } else {
      varProvider.currentScreen = screenNames.SaveToArticle;
      if (!saveToColDisabled)
        if (varProvider.moveToCollectionObserver) {
          let tempJson = { "isFrom": screenNames.AddTags }
          // console.log("tempJson->", tempJson);
          varProvider.moveToCollectionObserver.next(tempJson);
        }

      if (!disabled)
        saveTags();
      homeProvider.sendSignalToHomeOrCollection(isHome);
    }
    goBack();
  }

  const goBack = () => {
    setModalDismiss(false)
    props.navigation.goBack();

  }

  const listHeaderComponent = () => {
    return (
      <View style={styles.addNewCollectionBtnView}>
        <AppButton
          onPress={() => { onDoneButtonPress(), setOpenDropDown(false) }}
          title={translate("ADD_NEW_TAG", { tagName: currentInputValue })}
          paddingHorizontal={moderateScale(10, .3)}
          iconColor={EStyleSheet.value("$primary")}
          textColor={EStyleSheet.value("$text2")}
          borderColor={EStyleSheet.value("$primary")}
          backgroundColor={EStyleSheet.value("$white")}
          icon={"icon-add-circle-fill"} />
      </View>
    )
  }

  return (
    <>
      {displayType == "AddTags" &&
        <View style={styles.flexEnd}>
          <Pressable
            style={[StyleSheet.absoluteFill, styles.color]}
            onPress={goBack} />
          <ReactNativeModal
            statusBarTranslucent
            onBackButtonPress={goBack}
            onBackdropPress={goBack}
            backdropOpacity={0.5}
            useNativeDriver={true}
            hideModalContentWhileAnimating={true}
            supportedOrientations={['portrait', 'landscape']}
            isVisible={modalDismiss}
            style={styles.popupMenuContainer}
          >
            <TouchableWithoutFeedback onPress={() => Keyboard.dismiss()} style={styles.flex} accessible={false}>
              <Animated.View style={[styles.saveToColContainer, animatedStyleAddTag, { paddingBottom: sWidth < 500 ? moderateScale(20) : useSafeAreaInsets().bottom }]}>
                <View style={styles.flex}>
                  <View style={styles.iconHeaderView}>
                    <CustomIcons style={styles.icon} name="icon-tags" />
                    <Text style={[CommonFontStyles.subTitle1_bold, styles.headerTitle]}>{translate("ADD_TAG")}</Text>
                  </View>

                  <View style={[styles.inputAndChipWrapper, { borderColor: error ? EStyleSheet.value('$scarlet') : borderBgColor, backgroundColor: error ? EStyleSheet.value('$lightPink') : bgColor }]}>
                    <View>
                      <ScrollView keyboardShouldPersistTaps='handled' ref={scrollView} showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipsContainer} horizontal={true} >
                        {
                          inputValues.map((value, index) => (
                            <TouchableOpacity key={`${value}-${index}`} activeOpacity={0.8}
                              onPress={() => { removeChipView(value) }}
                              style={styles.chipWrapper}>
                              <Text style={styles.chipText}>{value}</Text>
                              <View style={styles.chipIconWrapper} >
                                <CustomIcons name={'icon-cross-circle-fill'}
                                  style={[styles.iconOutlined]}
                                />
                              </View>
                            </TouchableOpacity>
                          ))
                        }
                      </ScrollView>
                    </View>
                    <TextInput
                      value={currentInputValue}
                      placeholder={translate("SEARCH_TAG_PLACEHOLDER")}
                      autoCapitalize="none"
                      autoCorrect={false}
                      style={styles.input}
                      maxLength={config.tagMax}
                      placeholderTextColor={EStyleSheet.value('$text8')}
                      onKeyPress={e => onBackKeyPress(e)}
                      onChangeText={(value) => { getTagText(value) }}
                      blurOnSubmit={false}
                      returnKeyType="done"
                      onBlur={() => {
                        setOpenDropDown(addNewFlag ? true : false);
                        setKeyboardShow(false);
                        setBgColor(EStyleSheet.value('$bg05'));
                        setBorderBgColor(EStyleSheet.value('$stroke2'));
                      }}
                      onFocus={() => {
                        setOpenDropDown(items?.length > 0 || addNewFlag ? true : false);
                        setKeyboardShow(true);
                        setBgColor(EStyleSheet.value('$bg02'));
                        setBorderBgColor(EStyleSheet.value('$primary'));
                      }}
                      onSubmitEditing={() => { onDoneButtonPress() }}
                    />
                  </View>

                  {
                    error && <Text style={styles.errorText}>{errorTxt}</Text>
                  }

                  <View>
                    {
                      openDropDown && !error &&
                      <View style={styles.dropDown}>
                        {
                          addNewFlag && currentInputValue != null && listHeaderComponent()
                        }
                        {
                          items?.length > 0 &&
                          <FlatList
                            bounces={items.length == 0 ? false : true}
                            data={items}
                            keyboardShouldPersistTaps='handled'
                            extraData={refresh}
                            keyExtractor={(item) => item.title}
                            renderItem={({ item }) =>
                              <View style={styles.dropDownItem}>
                                <TouchableOpacity activeOpacity={0.5} onPress={() => { selectTag(item.title) }} style={styles.tagItem} >
                                  <Text style={styles.tagText}>{item.title}</Text>
                                </TouchableOpacity>
                              </View>
                            }
                          />
                        }
                      </View>
                    }
                    {greenTagFlag && tagInUserArr?.length > 0 &&
                      (
                        <View style={styles.allTags}>
                          <Text style={styles.subTitle}>{translate("TAGS_IN_USE")}</Text>
                          <ScrollView keyboardShouldPersistTaps='handled' style={styles.scrollViewMain} contentContainerStyle={styles.tagScrollView}>
                            {tagInUserArr.map((item, index) =>
                            (
                              <TouchableOpacity key={index} activeOpacity={0.5} style={styles.chipWrapper} onPress={() => removeTags(item.title)}>
                                <Text style={styles.chipText}>{item.title}</Text>
                                <View style={styles.chipIconWrapper}>
                                  <CustomIcons style={styles.iconOutlined} name="icon-cross-circle-fill" />
                                </View>
                              </TouchableOpacity>
                            ))
                            }
                          </ScrollView>
                        </View>
                      )
                    }
                  </View>
                </View>
                <View style={[styles.bottomBtnView, { marginBottom: !keyboardShow ? (Platform.OS == 'android' ? moderateScale(15) : 0) : undefined }, { bottom: keyboardHeight }]}>
                  <AppButton onPress={goBack} title={translate("CANCEL")} textColor={EStyleSheet.value('$text6')} backgroundColor={EStyleSheet.value('$white')} width={moderateScale(125)} />
                  <AppButton onPress={() => handleAsPerDisplayType()} disabled={disabled} title={translate("SAVE")} backgroundColor={!disabled ? EStyleSheet.value('$primary') : EStyleSheet.value('$skyBlue')} width={moderateScale(125)} />
                </View>
              </Animated.View>
            </TouchableWithoutFeedback>
          </ReactNativeModal>
        </View>
      }
      {
        displayType == "moveToCollection" &&
        <View style={styles.flexEnd}>
          <Pressable
            style={[StyleSheet.absoluteFill, styles.color]}
            onPress={goBack} />
          <ReactNativeModal
            statusBarTranslucent
            onBackButtonPress={goBack}
            onBackdropPress={goBack}
            backdropOpacity={0.5}
            useNativeDriver={true}
            hideModalContentWhileAnimating={true}
            supportedOrientations={['portrait', 'landscape']}
            isVisible={modalDismiss}
            style={styles.popupMenuContainer}
          >
            <TouchableWithoutFeedback onPress={() => Keyboard.dismiss()} style={styles.flex} accessible={false}>
              <Animated.View style={[styles.saveToColContainer, animatedStyleMoveTo, { paddingBottom: sWidth < 500 ? moderateScale(20) : useSafeAreaInsets().bottom }]}>
                <MoveToCollection
                  isHome={isHome}
                  showDefaultCol={showDefaultCol}
                  collectionList={collectionList}
                  article={article}
                  callbackCollection={props.route.params.callbackCollection}
                  refScreen={refScreen}
                />
                <View style={[styles.bottomBtnView, , { marginBottom: !keyboardShow ? (Platform.OS == 'android' ? moderateScale(15) : 0) : undefined }, { bottom: keyboardHeight }]}>
                  <AppButton onPress={goBack} title={translate("CANCEL")} textColor={EStyleSheet.value('$text6')} backgroundColor={EStyleSheet.value('$white')} width={moderateScale(125)} />
                  <AppButton onPress={() => handleAsPerDisplayType()} disabled={saveToColDisabled} title={translate("MOVE_TO_COLLECTION")} backgroundColor={!saveToColDisabled ? EStyleSheet.value('$primary') : EStyleSheet.value('$skyBlue')} width={moderateScale(125)} />
                </View>
              </Animated.View>
            </TouchableWithoutFeedback>
          </ReactNativeModal>
        </View>
      }
      {
        displayType == "saveToCol" &&
        <View style={styles.flexEnd}>
          <Pressable
            style={[StyleSheet.absoluteFill, styles.color]}
            onPress={goBack} />
          <ReactNativeModal
            statusBarTranslucent
            onBackButtonPress={goBack}
            onBackdropPress={goBack}
            backdropOpacity={0.1}
            useNativeDriver={true}
            hideModalContentWhileAnimating={true}
            supportedOrientations={['portrait', 'landscape']}
            isVisible={modalDismiss}
            style={styles.popupMenuContainer}>
            <TouchableWithoutFeedback onPress={() => Keyboard.dismiss()} style={styles.flex} accessible={false}>
              <Animated.View style={[styles.saveToColContainer, animatedStyle, { paddingBottom: sWidth < 500 ? moderateScale(20) : useSafeAreaInsets().bottom }]}>
                <View style={styles.flex}>
                  <View style={[styles.rowCenter, styles.bottomViewHeight]}>
                    <View style={styles.saveTextView}>
                      {isSaved ? <CustomIcons style={styles.tick} name="icon-correct-circle-fill" />
                        : <Progress.CircleSnail color={EStyleSheet.value('$primary')} size={moderateScale(22)} />
                      }
                      <View style={[styles.rowCenter]}>
                        <Text style={[CommonFontStyles.subTitle2_medium, styles.headerTitle]}>{isSaved ? translate("SAVED_IN") : translate("SAVING")}</Text>
                        {isSaved && <TouchableOpacity onPress={props.route.params.openMoveToSavedCollection}><Text style={[CommonFontStyles.subTitle1_bold, styles.collectionText]}>{varProvider.savedInCollectionDetails.savedInCollectionName}</Text></TouchableOpacity>}
                      </View>
                    </View>
                    <TouchableOpacity
                      disabled={!isSaved}
                      hitSlop={styles.hitSlop}
                      onPress={handleButtonPress}>
                      <CustomIcons style={styles.arrow} name={heightSaveToCol && heightSaveToCol == (orientationState?.includes('PORTRAIT') ? 9 : isTablet() ? 12 : 16) ? "icon-up-line" : "icon-down-line"} />
                    </TouchableOpacity>
                  </View>
                  <View style={styles.marginTop} />
                  {
                    heightSaveToCol && heightSaveToCol == (orientationState?.includes('PORTRAIT') ? 9 : isTablet() ? 12 : 16) &&
                    <Text style={[CommonFontStyles.subTitle2_medium, styles.saveTitle]}>{article.articleTitle}</Text>
                  }
                  <View style={styles.marginTop} />
                  <View style={styles.iconHeaderView}>
                    <CustomIcons style={styles.icon} name="icon-tags" />
                    <Text style={[CommonFontStyles.subTitle1_bold, styles.headerTitle]}>{translate("ADD_TAG")}</Text>
                  </View>

                  <View style={[styles.inputAndChipWrapper, { borderColor: error ? EStyleSheet.value('$scarlet') : borderBgColor, backgroundColor: error ? EStyleSheet.value('$lightPink') : bgColor }]}>
                    <View>
                      <ScrollView keyboardShouldPersistTaps='handled' ref={scrollView} showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipsContainer} horizontal={true} >
                        {
                          inputValues.map((value, index) => (
                            <TouchableOpacity key={`${value}-${index}`} activeOpacity={0.8}
                              onPress={() => { removeChipView(value) }}
                              style={styles.chipWrapper}>
                              <Text style={styles.chipText}>{value}</Text>
                              <View style={styles.chipIconWrapper} >
                                <CustomIcons name={'icon-cross-circle-fill'}
                                  style={[styles.iconOutlined]}
                                />
                              </View>
                            </TouchableOpacity>
                          ))
                        }
                      </ScrollView>
                    </View>
                    <TextInput
                      value={currentInputValue}
                      placeholder={translate("SEARCH_TAG_PLACEHOLDER")}
                      autoCapitalize="none"
                      autoCorrect={false}
                      style={styles.input}
                      maxLength={config.tagMax}
                      onKeyPress={e => onBackKeyPress(e)}
                      onChangeText={(value) => { getTagText(value) }}
                      blurOnSubmit={false}
                      placeholderTextColor={EStyleSheet.value('$text8')}
                      returnKeyType="done"
                      onBlur={() => {
                        setOpenDropDown(addNewFlag ? true : false);
                        setKeyboardShow(false);
                        setBgColor(EStyleSheet.value('$bg05'));
                        setBorderBgColor(EStyleSheet.value('$stroke2'));
                      }}
                      onFocus={() => {
                        setOpenDropDown(true);
                        setKeyboardShow(true);
                        setBgColor(EStyleSheet.value('$bg02'));
                        setBorderBgColor(EStyleSheet.value('$primary'));
                      }}
                      onSubmitEditing={() => { onDoneButtonPress() }}
                    />
                  </View>
                  {
                    error && <Text style={styles.errorText}>{errorTxt}</Text>
                  }
                  <View style={Platform.OS == 'ios' ? { zIndex: 1 } : null}>
                    {
                      openDropDown && !error &&
                      <View style={[styles.dropDown, { zIndex: openDropDown ? 1 : 0 }]}>
                        {
                          addNewFlag && listHeaderComponent()
                        }
                        {
                          items?.length > 0 &&
                          <FlatList
                            showsVerticalScrollIndicator={false}
                            bounces={items.length == 0 ? false : true}
                            data={items}
                            nestedScrollEnabled={true}
                            keyboardShouldPersistTaps='always'
                            extraData={refresh}
                            keyExtractor={(item) => item.title}
                            renderItem={({ item }) =>
                              <View style={styles.dropDownItem}>
                                <TouchableOpacity activeOpacity={0.5} onPress={() => { selectTag(item.title) }} style={styles.tagItem} >
                                  <Text style={styles.tagText}>{item.title}</Text>
                                </TouchableOpacity>
                              </View>
                            }
                          />
                        }
                      </View>
                    }
                  </View>
                  <View style={styles.marginTop} />
                  <View style={{ zIndex: openDropDown ? 0 : 1, flex: 1 }}>
                    <MoveToCollection
                      isSaveCol={true}
                      showDefaultCol={true}
                      article={article}
                      callbackCollection={props.route.params.callbackCollection}
                      refScreen={screenNames.SaveToArticle}
                    />
                  </View>
                  <View style={[styles.bottomBtnView, { marginBottom: !keyboardShow ? (Platform.OS == 'android' ? moderateScale(15) : 0) : undefined }]}>
                    <AppButton onPress={goBack} title={translate("CANCEL")} textColor={EStyleSheet.value('$text6')} backgroundColor={EStyleSheet.value('$white')} width={moderateScale(125)} />
                    <AppButton onPress={() => handleAsPerDisplayType()} disabled={disabled && saveToColDisabled} title={translate("SAVE")} backgroundColor={(!disabled) || !saveToColDisabled ? EStyleSheet.value('$primary') : EStyleSheet.value('$skyBlue')} width={moderateScale(125)} />
                  </View>
                </View>
              </Animated.View>
            </TouchableWithoutFeedback>
          </ReactNativeModal>
        </View>
      }
      <Toast config={toastProvider.toastConfig} position="bottom" visibilityTime={2000} />
    </>
  );

}
export default React.memo(AddTagMoveToSaveArticle);

