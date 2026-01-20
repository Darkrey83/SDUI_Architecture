import React from 'react';
import { Platform, Text, View, TouchableOpacity, Keyboard, Dimensions } from 'react-native';
import CustomIcons from '../components/CustomIcon';
import EmptyScreen from '../components/EmptyScreen';
import styles from '../styles/MoveToCollection';
import { translate } from '../locales/i18n';
import * as apiProvider from '../utils/ApiProvider';
import * as colProvider from '../utils/ColProvider';
import * as varProvider from '../utils/VarProvider';
import * as homeProvider from '../utils/HomeProvider';
import * as toastProvider from '../utils/ToastProvider';
import * as analyticsProvider from '../utils/AnalyticsProvider'
import screenNames from '../config/screenNames';
import config from '../config/config';
import imageJson from '../config/imageJson';
import { moderateScale } from '../utils/Scaling';
import TextBox from '../components/TextBox';
import AppButton from '../components/UtilsButton/AppButton';
import { CommonFontStyles } from '../fonts';
import Toast from "react-native-toast-message";
import { FlatList } from 'react-native-gesture-handler';
import EStyleSheet from 'react-native-extended-stylesheet';
import * as connection from '../utils/Connection';

var collectionList, filteredColList = [], isHome, isSaveCol, url, defaultCollectionId, refScreen, article, moveToCollectionObserver, saveArticleObserver;
var addNewFlag, addNewCollectionValue, cloneIt, showDefaultCol, collectionListParam, keyboardHeight, screenHeight;

class MoveToCollection extends React.Component {

  constructor(props) {
    super(props);

    this.state = {
      refresh: false,
      openList: false,
      selectedCol: false,
      selectedColTxt: "",
      error: false,
      addTagDropDown: false,
      moveToFocused: false,
      isDefaultCol: false,
    }
    addNewFlag = false;
    addNewCollectionValue = "";
    isHome = props.isHome;
    isSaveCol = props.isSaveCol;
    // console.log("values:-->", varProvider.savedInCollectionDetails)
    article = props.article;

    url = props.url;
    refScreen = props.refScreen;
    showDefaultCol = props.showDefaultCol;
    collectionListParam = props.collectionList;
    // console.log("move to collection article:->", article);
  }

  callback = (colItem) => {
    if (this.props.callbackSaveModal) {
      this.props.callbackSaveModal(colItem);
    }
  }

  componentDidMount() {
    connection.orientationLockForMobile();
    screenHeight = Dimensions.get('screen').height;
    if (isHome || isSaveCol) {
      this.getCollectionOffline();
    } else {
      var tempList = JSON.parse(JSON.stringify(collectionListParam));
      let filterTempList = tempList?.filter(item => {
        if (item?.id == "favoriteArticles") {
          return false
        }
        if (item?.id == article.collectionId) {
          item.selected = true;
        }

        return true
      })
      collectionList = filterTempList;
      filteredColList = collectionList;
    }

    varProvider.currentScreen = refScreen;
    this.logScreenViewEvent(false);

    this.keyboardDidShowListener = Keyboard.addListener('keyboardDidShow', this._keyboardDidShow);
    this.keyboardDidHideListener = Keyboard.addListener('keyboardDidHide', this._keyboardDidHide);

    moveToCollectionObserver = varProvider.moveToCollectionObserver.subscribe((resJson) => {
      // console.log("moveToCollection screen observer :--->", resJson);
      if (resJson?.isFrom == screenNames.AddTags) {
        this.onSelectCollection();
      }
      if (resJson?.screen == screenNames.AddTags && resJson?.addTagDropDown != undefined) {
        // console.log("addTagDropDown:--->", resJson?.addTagDropDown);
        this.setState({ addTagDropDown: !this.state.moveToFocused && resJson?.addTagDropDown })
      }
    });


    if (varProvider.moveToCollectionObserver) {
      let tempJson = { "screen": screenNames.MoveToCollection, "moveToCollectionKeyboardState": this.state.moveToFocused }
      varProvider.moveToCollectionObserver.next(tempJson);
    }

    saveArticleObserver = varProvider.saveArticleObserver.subscribe((resJson) => {
      // console.log('savedData:-->', resJson)
      varProvider.savedInCollectionDetails = resJson?.savedData;
      if (isHome || isSaveCol) {
        this.getCollectionOffline();
      }
    });

  }

  setValues() {
    setTimeout(() => {
      if (varProvider.moveToCollectionObserver) {
        let flag = (this.state.isDefaultCol || addNewFlag || this.state.error || !this.state.selectedCol) ? true : false;
        let tempJson = {
          "isFrom": screenNames.MoveToCollection,
          "moveToButtonDisabled": flag
        }
        // console.log("tempJson->", tempJson);
        varProvider.moveToCollectionObserver.next(tempJson);
      }
    }, 0);
  }

  _keyboardDidShow = (e) => {
    keyboardHeight = e.endCoordinates.height;
    if (isSaveCol && this.state.addTagDropDown) {
      this.setState({ openList: false })
    } else if (this.state.moveToFocused) {
      this.setState({ openList: true })
    }
  }

  _keyboardDidHide = () => {
    if (isSaveCol) this.setState({ openList: addNewFlag ? true : false, moveToFocused: false })
    Keyboard.dismiss();
  }

  componentWillUnmount() {
    this.callback();
    moveToCollectionObserver?.unsubscribe();
    saveArticleObserver?.unsubscribe();
    this.logScreenViewEvent(true);
    varProvider.currentScreen = refScreen;
    addNewFlag = false;
  }

  logScreenViewEvent(isNavigatingBack) {
    let screenViewJson = {
      "name": isNavigatingBack ? refScreen : screenNames.MoveToCollection,
      "previous": isNavigatingBack ? screenNames.MoveToCollection : refScreen
    };
    analyticsProvider.logAnalyticsJson("ScreenView", screenViewJson);
  }

  getCollectionOffline() {
    colProvider.getCollectionSql().then((data) => {

      collectionList = [];
      for (var i = 0; i < data.length; i++) {
        var deafultColFlag = data[i].isDefault == 1 && !showDefaultCol;
        // console.log("data:-->", data[i].isDefault);
        // if (article.collectionId != data[i].id && !deafultColFlag) {
        collectionList.push({
          "id": data[i].id,
          "title": data[i].title,
          "description": data[i].description,
          "isDefault": data[i].isDefault == 1 ? true : false,
          "createdAt": data[i].createdAt,
          "updatedAt": data[i].updatedAt,
          "pressed": false,
          "selected": isSaveCol ? varProvider.savedInCollectionDetails.savedInCollectionId == data[i].id ? true : false : article.collectionId == data[i].id ? true : false,
          "active": data[i].isDefault ? true : false,
          "type": data[i].type
        });
        // }
        if (data[i].isDefault == 1) {
          defaultCollectionId = data[i].id;
        }
      }

      filteredColList = collectionList;

      this.setState({
        refresh: !this.state.refresh
      });
    });
  }

  // to handle filtering of collection list based on input
  getSearchText(e) {
    if (e && e.trim()) {
      this.setState({ selectedColTxt: e })
      var trimmedInput = e.trim();
      let text = trimmedInput.toLowerCase();
      filteredColList = collectionList;

      if (!config.collectionRegex.test(trimmedInput)) {
        addNewFlag = false;
        this.setState({ openList: false, error: true, selectedCol: false });
        filteredColList.map((item) => item.selected = false);
      } else {
        this.setState({ error: false })
      }
      if (text.length != 0) {
      }

      var words = text.split(" ");

      for (var i = 0; i < words.length; i++) {
        filteredColList = filteredColList.filter((v) => {
          if (v.title.toLowerCase().indexOf(words[i].toLowerCase()) > -1) {
            return true;
          }
          return false;
        });
      }

      if (!text || text === '') {
        filteredColList = collectionList;
        this.setState({
          noData: false,
          refresh: !this.state.refresh
        })
      } else if (!filteredColList.length) {
        // set no data flag to true so as to render flatList conditionally
        this.setState({
          noData: true
        });
      } else if (Array.isArray(filteredColList)) {
        this.setState({
          noData: false,
          refresh: !this.state.refresh
        })
      }

      var isExist = false;
      for (var i = 0; i < filteredColList.length; i++) {
        if (filteredColList[i].title.toLowerCase() == text) {
          isExist = true;
          break;
        }
      }

      addNewFlag = !isExist;
      addNewCollectionValue = trimmedInput;
      this.setState({ openList: true })
      this.setValues();
    } else {
      filteredColList.map((item) => item.selected = false);
      this.setState({ openList: isSaveCol ? false : true, selectedColTxt: '', selectedCol: false, error: false })
      cloneIt = "";
      filteredColList = collectionList;
      this.setState({
        noData: false,
        refresh: !this.state.refresh
      });

      addNewFlag = false;
      addNewCollectionValue = "";
      this.setValues();
    }
  }

  renderEmpty = () => {
    return (
      <View>
        {this.state.noData ?
          <EmptyScreen
            imagePath={imageJson.no_search_result}
            Title={translate("SEARCH_EMPTY")}
            Text={translate("SEARCH_EMPTY_DATA1")}
          />
          :
          <EmptyScreen
            imagePath={imageJson.collection_empty_updated}
            Title={translate("COLLECTION_EMPTY")}
            Text={translate("COLLECTION_EMPTY_DATA1")}
          />
        }
      </View>
    );
  }


  // this function gets executed when user clicks on Add new collection suggestion to add that collection
  addNewCollection() {
    var colAlreadyExist = false;
    var selectCol;
    if (addNewCollectionValue) {
      if (config.collectionRegex.test(addNewCollectionValue)) {
        var uuid = apiProvider.generateUUID();
        var title = addNewCollectionValue;
        var updatedAt = new Date().getTime();
        for (var i = 0; i < collectionList.length; i++) {
          if (collectionList[i].title.toLowerCase() == title.toLowerCase()) {
            collectionList[i].selected == true;
            selectCol = collectionList[i];
            colAlreadyExist = true
          }
          else {
            collectionList[i].selected = false;
          }
        }
        if (!colAlreadyExist) {
          var toInsertIndex = colProvider.getSortedIndex(collectionList, title, "title");
          collectionList.splice(toInsertIndex, 0, {
            "id": uuid,
            "title": title,
            "type": "USER_GENERATED",
            "description": "",
            "isDefault": false,
            "createdAt": updatedAt,
            "updatedAt": updatedAt,
            "pressed": false,
            "selected": true,
            "active": false
          });
          cloneIt = collectionList[toInsertIndex];

          this.getSearchText(title);
          setTimeout(() => {
            colProvider.getCollectionSql().then((resData) => {
              if (varProvider.collectionObserver) {
                let tempJson = {
                  "data": resData,
                  "isSetColId": false
                }
                varProvider.collectionObserver.next(tempJson);
              }
            });
          }, 500);
          colProvider.addCollection(uuid, title, updatedAt).subscribe((data) => {
            varProvider.newAddedCollection["oldId"] = data.oldId;
            varProvider.newAddedCollection["newId"] = data.id;
            var colLen = collectionList.length;
            for (var i = 0; i < colLen; i++) {
              if (collectionList[i].id == data["oldId"]) {
                collectionList[i]["id"] = data.id;
                collectionList[i]["updatedAt"] = data.updatedAt;
                cloneIt = collectionList[i];
                break;
              }
            }
            var filColLen = filteredColList.length;
            for (var i = 0; i < filColLen; i++) {
              if (filteredColList[i].id == data["oldId"]) {
                filteredColList[i]["id"] = data.id;
                filteredColList[i]["updatedAt"] = data.updatedAt;
                break;
              }
            }
          });
          analyticsProvider.logCollectionSaveEvent(title);
          this.setState({ selectedCol: true, selectedColTxt: title, openList: false, refresh: !this.state.refresh });
          addNewFlag = false;
          this._keyboardDidHide()
          let props = {
            type1: toastProvider.TOAST_SUCCESS,
            title1: translate("NEW_COLLECTION_ADDED"),
            subTitle1: translate("NEW_COLLECTION_ADDED_SUBTITLE", { colName: title }),
            leftIcon1: true,
          }
          toastProvider.show(props);
        }
        else {
          this.selectCollection(selectCol)
        }
      } else {
        this._keyboardDidHide()
        let props = {
          type1: toastProvider.TOAST_ERROR,
          title1: translate("NC_VALIDATION")
        }
        toastProvider.show(props);
      }
    }
  }



  // to select collection to which user want to move the article
  selectCollection(item) {
    filteredColList.map((item) => item.selected = false);
    collectionList.map((item) => item.selected = false);
    item.selected = true;
    cloneIt = item;
    addNewFlag = false;
    this.setState({ selectedCol: item.selected, selectedColTxt: item.title, openList: false, refresh: !this.state.refresh, error: false, isDefaultCol: item.id == article.collectionId ? true : false });
    this._keyboardDidHide();
    this.setValues();
  }

  // api call to move article to selected collection
  onSelectCollection() {
    var colItem = cloneIt;
    if (url) {
      if (varProvider.saveArticleJson[url]) {
        if (varProvider.saveArticleJson[url]["isArticleSaved"]) {
          //now article can be moved to collection
          let articleId = varProvider.saveArticleJson[url]["articleId"];
          let articleColId = varProvider.saveArticleJson[url]["currentColId"] == "" ? defaultCollectionId : varProvider.saveArticleJson[url]["currentColId"];
          let articleTitle = varProvider.saveArticleJson[url]["articleTitle"]
          this.addToCollection(articleId, colItem, articleColId, articleTitle);
          analyticsProvider.logCollectionChangeEvent(colItem.title, "SaveArticle");

        } else {
          //set isCollectionSaved to true and save default and selected collection id to json
          varProvider.saveArticleJson[url]["isCollectionSaved"] = true;
          varProvider.saveArticleJson[url]["defaultCollectionId"] = defaultCollectionId;
          varProvider.saveArticleJson[url]["selectedCollectionId"] = colItem.id;
          varProvider.saveArticleJson[url]["selectedCollectionName"] = colItem.title;
        }
      } else {
        //nothing to be done since savearticlejson does not have given url
      }
    } else {
      if (isSaveCol) {
        this.addToCollection(article.articleId, colItem, varProvider.savedInCollectionDetails.savedInCollectionId, article.articleTitle);
      }
      else
        this.addToCollection(article.id, colItem, article.collectionId, article.title);
      analyticsProvider.logCollectionChangeEvent(colItem.title, "MoveToCollection");
    }
  }

  addToCollection(articleId, colItem, currentCollectionId, articleTitle) {
    var tempList = {};
    tempList["id"] = articleId;
    tempList["currentCollectionId"] = currentCollectionId;
    tempList["newCollectionId"] = colItem.id;
    tempList["collectionName"] = colItem.title;
    tempList["collectionType"] = colItem.type;
    tempList["url"] = article.url;
    tempList["title"] = articleTitle;
    this.moveArticleToCollectionGraph(tempList, 3);
    if (this.props.callbackCollection) {
      this.props.callbackCollection(colItem);
    }
    if (varProvider.collectionObserver) {
      let tempJson = {
        "data": colItem,
        "isSetColId": true
      }
      varProvider.collectionObserver.next(tempJson);
    }
    this.setValues();
  }

  moveArticleToCollectionGraph = (tempList, retry) => {
    colProvider.editArticleCollection(tempList).subscribe((data) => {
      if (url) {
        varProvider.saveArticleJson[url]["currentColId"] = data["newCollectionId"];
        homeProvider.sendSignalToHomeOrCollection(false);
      }
    }, err => {
      if (err === "SYSTEM_GENERATED_ID" && retry != 0) {
        retry--;
        this.moveArticleToCollectionGraph(tempList, retry)
      }
    });
  }

  listHeaderComponent = () => {
    return (
      <View style={styles.addNewCollectionBtnView}>
        <AppButton
          onPress={() => this.addNewCollection()}
          title={translate("NC_TITLE_UPDATED", { colName: addNewCollectionValue })}
          paddingHorizontal={moderateScale(10, .3)}
          iconColor={EStyleSheet.value("$primary")}
          textColor={EStyleSheet.value("$text2")}
          borderColor={EStyleSheet.value("$primary")}
          backgroundColor={EStyleSheet.value("$white")}
          icon={"icon-add-circle-fill"} />
      </View>
    )
  }
  render() {
    return (
      <View style={styles.mainContainer}>
        <View style={styles.rowCenter}>
          <CustomIcons style={styles.icon} name="icon-move-folder_line" />
          <Text style={[CommonFontStyles.subTitle1_bold, styles.headerTitle]}>{translate("MOVE_TO_COLLECTION_TITLE")}</Text>
        </View>
        <View style={!this.props.isSaveCol ? styles.collectionItemView2 : styles.collectionItemView}>
          {!this.props.isSaveCol && <Text numberOfLines={2} style={[CommonFontStyles.subTitle2_medium, styles.collectionItemName]}>{article.title} </Text>}
        </View>
        <View style={styles.textBoxView}>
          <TextBox
            error={this.state.error}
            value={this.state.selectedColTxt}
            maxLength={config.collectionMax}
            placeholder={translate("MTC_PLACEHOLDER")}
            returnKeyType="done"
            onFocusFun={() => this.setState({ moveToFocused: true, openList: true })}
            onBlurFun={() => this.setState({ moveToFocused: false, openList: addNewFlag ? true : false })} //isSaveCol && false 
            onSubmitEditing={() => { this.addNewCollection() }}
            onChangeText={(text) => this.getSearchText(text)} />
        </View>
        <View style={Platform.OS == 'ios' ? { zIndex: 1 } : null}>
          {this.state.openList && !this.state.error &&
            <View style={styles.dropDown}>
              {
                addNewFlag && this.listHeaderComponent()
              }
              {
                filteredColList.length != 0 &&
                <FlatList
                  keyboardShouldPersistTaps='handled'
                  data={filteredColList}
                  contentContainerStyle={{ paddingBottom: isSaveCol ? 50 : 0 }}
                  extraData={this.state.refresh}
                  renderItem={({ item }) =>
                    <TouchableOpacity activeOpacity={0.5} onPress={() => this.selectCollection(item)}
                      style={[styles.rowCenter, styles.collectionItem]}>
                      <Text style={[CommonFontStyles.subTitle2_medium, styles.collectionItemName]}> {item.title} </Text>
                      {item.selected &&
                        <View style={styles.selectItemView}>
                          <CustomIcons style={styles.icon} name="icon-correct-circle-fill" />
                        </View>
                      }
                    </TouchableOpacity>
                  }
                />
              }
            </View>
          }
        </View>
        <View style={[styles.createColView, styles.rowCenter]}>
          <View style={styles.errorView}>
            {this.state.error &&
              <Text style={[CommonFontStyles.body1, styles.errorTitle]}>{translate("NC_VALIDATION")}</Text>
            }
          </View>
        </View>
        <Toast config={toastProvider.toastConfig} keyboardOffset={keyboardHeight && keyboardHeight - screenHeight} position='bottom' visibilityTime={2000} />
      </View>
    );
  }
}
export default MoveToCollection;