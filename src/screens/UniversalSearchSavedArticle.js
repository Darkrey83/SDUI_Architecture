import React from 'react';
import { View, Platform, FlatList, Dimensions, BackHandler, TouchableOpacity, Text } from 'react-native';
import styles from '../styles/UniversalSearch'
import { translate } from '../locales/i18n';
import { moderateScale } from '../utils/Scaling';
import * as colProvider from '../utils/ColProvider';
import * as varProvider from '../utils/VarProvider';
import * as connection from '../utils/Connection';
import * as homeProvider from '../utils/HomeProvider';
import * as apiProvider from '../utils/ApiProvider';
import staticConfig from '../config/staticConfig';
import imageJson from '../config/imageJson';
import AIChatBotComponent from '../components/AIChatBotComponent';
import config from '../config/config';
import screenNames from '../config/screenNames';
import AsyncStorage from '@react-native-async-storage/async-storage';
import humanize from 'tiny-human-time';
import * as MD5 from '../utils/MD5';
import RNFetchBlob from 'rn-fetch-blob';
import { messageService } from '../utils/MsgService';
import EmptyScreen from '../components/EmptyScreen';
import * as analyticsProvider from '../utils/AnalyticsProvider';
import MVMyloftPDFViewerNativeModuleIos from '../components/MVMyloftPDFViewerNativeModule.ios';
import CollectionActionSheet from '../components/CollectionActionSheet';
import ArticleLoader from '../components/ArticleLoader';
import TagBottomSheet from '../components/ArticleCard/TagBottomSheet';
import EditTitle from '../components/EditTitle';
import * as toastProvider from '../utils/ToastProvider';
import CustomBottomModal from '../components/CustomBottomModal';
import LoadingView from '../utils/Loader';
import ArticleCardView from '../components/ArticleCardView';
import ArticleList from '../components/ArticleList';
import EStyleSheet from 'react-native-extended-stylesheet';
import moment from 'moment';
import posthogEvents from '../config/posthogEvents';
import EResourceFilters from '../components/EResourceFilters';
import { CommonFontStyles } from '../fonts';
import CustomIcon from '../components/CustomIcon';
import * as colorUtils from '../utils/colorUtils';
import CiteSavedArticle from '../components/CiteSavedArticle';

var noMoreData, isInfiniteOn, isVPNConfigAccepted, graphError, cloneIt, selectedSortValue = 2, filterTypeList = [],
  closeFlag, numberOfCards, cardWidth, cardLeftWidth, asList = [], pagingCount = config.contentPagingCount, searchResultJson;
var currentRandomId, articleList = [], clickTime, refScreen, isSearchActive, paginationFlagForSearchEvent = true;
var imageindex = 0, facetCountList, isFromUniversalSearch = false, filterApply = false;
var tabIndDeepLink;
class UniversalSearchSavedArticle extends React.PureComponent {
  constructor(props) {
    super(props);
    this.state = {
      isCardView: varProvider.isCardView,
      modalVisible: false,
      articleLoading: true,
      articleLength: 0,
      footerLoading: false,
      errorLoading: false,
      deleteModal: false,
      asList: [],
      activeFilters: [],
      refreshCollection: false,
      loadHint: false,
      articleType: "",
      scroll: false,
      openCloseCitation: false
    };
    graphError = "";
    searchResultJson = {
      "text": "",
      "isResult": false
    };
    isInfiniteOn = false;
    articleList = [];
    filterTypeList = [];
    isFromUniversalSearch = false;
    this.universalTabObserverEvent = null;
    //this function is here because it just creates array for action sheet
    this.initActionSheetList();
    this.openModal = this.openModal.bind(this);
    this.favoriteArticle = this.favoriteArticle.bind(this);
    varProvider.currentScreen = screenNames.UniversalSearchSavedArticle;
    const { params } = this.props.route;
    isVPNConfigAccepted = params.isVPNConfigAccepted;
    refScreen = params.refScreen;
    clickTime = params.clickTime;
    isSearchActive = params.isSearchActive;
    tabIndDeepLink = params.tabIndDeepLink;
  }

  componentDidMount() {
    this.initMaxHeight();
    this.dimensionEventListner = Dimensions.addEventListener("change", this.initMaxHeight);
    BackHandler.addEventListener('hardwareBackPress', this.handleBackPress);
    asList[2].isGrayedOut = connection.isConnectedFun() ? false : true;
    if ((varProvider.searchUniversalText && (!connection.isConnected || !isVPNConfigAccepted)) || (varProvider.searchUniversalText && tabIndDeepLink != null && tabIndDeepLink === "1")) {
      if (varProvider.currentScreen === screenNames.UniversalSearchSavedArticle) {
        varProvider.searchUniversalTab = 2;
      }
      if (!tabIndDeepLink) {
        this.searchAPI();
      }
      //direct start this third tab SavedArticle from headerSearch then load data from here 
    }

    this._unsubscribe = this.props.navigation.addListener('focus', () => {
      varProvider.currentScreen = screenNames.UniversalSearchSavedArticle;
      if (varProvider.currentScreen === screenNames.UniversalSearchSavedArticle) {
        varProvider.searchUniversalTab = 2;
      }
      isSearchActive = false;
      clickTime = "";
      if (varProvider.searchUniversalText.length > 0) {
        if (searchResultJson["text"] == varProvider.searchUniversalText && searchResultJson["isResult"] && articleList.length != 0) {
          //same text and result is already fetched
        } else {
          clickTime = moment().format('hh:mm:ss a');
          this.searchAPI();
        }
      } else {
        searchResultJson["text"] = "";
        searchResultJson["isResult"] = false;
        articleList = [];
        this.setState({ articleLoading: false })
      }

      asList[2].isGrayedOut = connection.isConnectedFun() ? false : true
      this.setState({ refresh: !this.state.refresh })
      connection.orientationLockForMobile();
    });
    //Receiving continuous msg service 
    this.subscription = messageService.getMessage().subscribe((data) => {
      if (data != undefined) {
        if (data.message && data.tab == 2) {
          isFromUniversalSearch = true;
          filterApply = false;
          this.universalTabObserverEvent = { "currentUniversalTab": "Saved Article", "previousUniversalTab": "", "route": screenNames.UniversalSearchSavedArticle }
          this.searchAPI(data.message);
          isSearchActive = true;
          paginationFlagForSearchEvent = true;
          clickTime = moment().format('hh:mm:ss a');
        }
      } else if (varProvider.searchUniversalTab == 2) {
        articleList = [];
        this.setState({ articleLoading: false })
      }
    });
    AsyncStorage.getItem("SortEResource").then((value) => {
      selectedSortValue = value ? value : 2;
    });
    this.filterListener = this.props.navigation.addListener('universalFilterPress', (pressEvent) => {
      if (pressEvent.data.selectedTab == screenNames.UniversalSearchSavedArticle) {
        this.openCloseEResourceFilter(true);
      }
    })
    prevUniversalTabObserver = varProvider.prevUniversalTabObserver?.subscribe(async (pressEvent) => {
      if (pressEvent.route === screenNames.UniversalSearchSavedArticle) {
        this.universalTabObserverEvent = pressEvent;
        // console.log('Previous Tab Index universal Saved Article:', pressEvent);
      }
    })

  }

  componentWillUnmount() {
    this.filterListener();
    this.dimensionEventListner?.remove();
    this.subscription.unsubscribe();
    this._unsubscribe();
    BackHandler.removeEventListener('hardwareBackPress', this.handleBackPress);
    varProvider.currentScreen = refScreen;
  }

  handleBackPress = () => {
    if (this.state.actionSheetModal) {
      this.setState({ actionSheetModal: false });
      return true;
    } else {
      return false;
    }
  }

  openCloseEResourceFilter(value) {
    this.setState({ isFilterModalHidden: value });
  }

  sortEResource = (type, _filterTypeList) => {
    filterApply = true;
    filterTypeList = _filterTypeList;
    selectedSortValue = type;
    this.searchAPI();
    _filterTypeList?.length > 0 && analyticsProvider.logFilterPosthogEvent("Facet", staticConfig.Universal, "Type", "", "", varProvider.searchUniversalText)
  }

  //initialize all required values when switched between portrait and landscape
  initMaxHeight = () => {
    var swidth = Dimensions.get('window').width;
    if (swidth < 480) {
      numberOfCards = 1;
      cardWidth = swidth - moderateScale(32);
    }
    else {
      numberOfCards = 2;
      cardWidth = (swidth - moderateScale(48)) / 2;
    }
    var tempCardWidth = cardWidth - moderateScale(94, 0.2);
    cardLeftWidth = tempCardWidth;
    this.setState({ refresh: !this.state.refresh });
  }

  searchAPI(searchText) {
    let tempJson = {};
    tempJson["isFilter"] = true;
    tempJson["searchText"] = searchText ? searchText : varProvider.searchUniversalText;
    tempJson["first"] = pagingCount;
    tempJson["skip"] = 0;
    this.setState({ articleLoading: true })
    this.loadContentList(tempJson)
  }

  //load institute content
  loadContentList(tempJson) {
    currentRandomId = apiProvider.generateUUID();
    var localRandomId = currentRandomId;
    this.getSavedArticle(tempJson, localRandomId);
  }

  removeAppliedTopFilter = (itemToRemove) => {
    const updatedFilterList = filterTypeList?.filter(item => item !== itemToRemove);
    this.sortEResource(selectedSortValue, updatedFilterList)
  }

  renderFilterItem = ({ item }) => {
    return (
      <TouchableOpacity activeOpacity={0.8}
        onPress={() => this.removeAppliedTopFilter(item)}
        style={styles.chipWrapper}>
        <Text style={[CommonFontStyles.subTitle2_medium, styles.chipText]}>{item}</Text>
        <View style={styles.chipIconWrapper} >
          <CustomIcon name={'icon-cross-circle-fill'}
            style={[styles.iconOutlined]}
          />
        </View>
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

  // here we get callback that action sheet/share action sheet is closed, now we can perform action according to value of closeFlag 
  hideActionSheetModal = () => {
    if (closeFlag == "editArticle") {
      this.setState({ editTitleModal: true });
    }
    else if (closeFlag == "deleteArticle") {
      this.setState({ deleteArticleModal: true });
    }
    else if (closeFlag == "actionSheet") {
      this.sendTo();
    }
    else if (closeFlag == "externalPdfOpen") {
      colProvider.onOpenWithExternalView(this.props.navigation, cloneIt)
    }
    else if (closeFlag == "moveToCollection") {
      const { navigate } = this.props.navigation;
      navigate('AddTagMoveToSaveArticle', { displayType: 'moveToCollection', "isModal": true, collectionList: [], article: cloneIt, "callbackCollection": this.callbackCollection.bind(this), "isHome": true, "refScreen": screenNames.UniversalSearchSavedArticle, "showDefaultCol": true });
    }
    else if (closeFlag == "shareVia") {
      setTimeout(() => {
        colProvider.ShareAction(false, cloneIt.title, cloneIt.url);
      }, 400)
      this.logShareEvent(cloneIt.url, "Other");
    } else if (closeFlag == "citation") {
      this.openCloseCitation(true)
    }
    closeFlag = "";
  }

  closeActionSheetModal() {
    this.setState({ actionSheetModal: false });
  }

  // open/export pdf function view
  onOpenWithExternalView() {
    closeFlag = "externalPdfOpen";
    this.closeActionSheetModal();
  }

  shareArticle() {
    if (connection.isConnectedFun()) {
      this.closeActionSheetModal();
      closeFlag = "actionSheet"
    } else {
      let props = {
        type1: toastProvider.TOAST_ERROR,
        title1: translate("PLEASE_CONNECT")
      }
      toastProvider.show(props);
    }
  }

  sendTo() {
    const { navigate } = this.props.navigation;
    if (connection.isConnectedFun()) {
      navigate('ShareArticle', { "article": cloneIt, isCardView: this.state.isCardView, "isModal": true, "refScreen": screenNames.UniversalSearchSavedArticle, "shareNativeArticle": this.shareNativeArticle });
    } else {
      let props = {
        type1: toastProvider.TOAST_ERROR,
        title1: translate("PLEASE_CONNECT")
      }
      toastProvider.show(props);
    }
  }

  shareNativeArticle = () => {
    if (connection.isConnectedFun()) {
      closeFlag = "shareVia"
      this.hideActionSheetModal();
    }
    else {
      let props = {
        type1: toastProvider.TOAST_ERROR,
        title1: translate("PLEASE_CONNECT")
      }
      toastProvider.show(props);
    }
  }

  closeTagBottomSheet = () => {
    this.setState({ openTagModal: false });
  }

  logShareEvent(url, medium) {
    let shareJson = {
      "medium": medium,
      "url": url
    };
    analyticsProvider.logAnalyticsJson("Share", shareJson);
  }

  getEditTitleText = (e) => {
    this.setState({ editTitleText: e });
  }

  onSaveEditTitle = () => {
    if (!this.state.editTitleText) {
      this.setState({ editTitleValid: true, editTitleValidationText: translate("ARTICLE_RENAME_VALIDATION") });
    } else {
      var trimmedTitle = this.state.editTitleText.trim();
      if (trimmedTitle) {
        cloneIt.title = trimmedTitle;

        colProvider.editArticle(cloneIt).subscribe(() => {
        });

        this.setState({ editTitleValid: false, refresh: !this.state.refresh });
        this.closeEditTitleModal();
        homeProvider.sendSignalToHomeOrCollection(true);
      } else {
        this.setState({ editTitleValid: true, editTitleValidationText: translate("ARTICLE_RENAME_VALIDATION") });
      }
    }
  }

  closeEditTitleModal = () => {
    this.setState({ editTitleModal: false })
  }

  closeDeleteArticleModal = () => {
    this.setState({ deleteArticleModal: false })
  }

  openCitationFun() {
    closeFlag = "citation";
    this.closeActionSheetModal();
  }

  openCloseCitation = (val) => {
    this.setState({ openCloseCitation: val })
  }

  initActionSheetList() {
    asList = [
      {
        title: translate("FILE_DOWNLOAD_OPEN"),
        icon: "icon-doc-line",
        isVisible: true,
        isGrayedOut: false,
        onPressFun: this.onOpenWithExternalView.bind(this)
      },
      {
        title: translate("EDIT_TITLE"),
        icon: "icon-edit-line",
        isVisible: true,
        isGrayedOut: false,
        onPressFun: this.editTitleArticle.bind(this)
      },
      {
        title: translate("SHARE"),
        icon: "icon-share-line",
        isVisible: true,
        isGrayedOut: false,
        onPressFun: this.shareArticle.bind(this)
      },
      {
        title: translate("MOVE_TO_COLLECTION"),
        icon: "icon-move-folder_line",
        isVisible: true,
        isGrayedOut: false,
        onPressFun: this.moveToCollection.bind(this)
      },
      {
        title: translate("CITE"),
        icon: "icon-cite-line",
        isVisible: true,
        isGrayedOut: false,
        onPressFun: this.openCitationFun.bind(this)
      },
      {
        title: translate("MARK_AS") + translate("UNREAD"),
        icon: "icon-eye-off-line",
        isVisible: true,
        isGrayedOut: false,
        onPressFun: this.markAsRead.bind(this)
      },
      {
        title: translate("DELETE"),
        icon: "icon-delete-line",
        isVisible: true,
        isGrayedOut: false,
        onPressFun: this.deleteArticle.bind(this)
      }
    ]
  }

  buttonCallback = () => {
    this.searchAPI();
  }

  _renderListView = ({ item, index }) => {
    if (articleList.length > 0) {
      if (index % 20 == 0) {
        imageindex = 1
      } else {
        imageindex++;
      }
      // console.log("_renderCardView", imageindex)
    }
    return (
      <View style={{ marginHorizontal: moderateScale(16), paddingBottom: moderateScale(8) }}>
        <ArticleList
          data={item}
          openArticleView={this.openArticleView.bind(this, item, index)}
          favoriteArticle={this.favoriteArticle}
          openModal={this.openModal}
          openTagModal={this.openTagModal}
          openAddTag={this.addTags}
          navigation={this.props.navigation}
          randomNumber={imageindex}
        />
      </View>
    )
  };

  _renderCardView = ({ item, index }) => {
    if (articleList.length > 0) {
      if (index % 20 == 0) {
        imageindex = 1
      } else {
        imageindex++;
      }
    }
    return (
      <ArticleCardView
        shouldDisplayCollection={true}
        cardWidth={cardWidth}
        numberOfCards={numberOfCards}
        data={item}
        openArticleView={this.openArticleView.bind(this, item, index)}
        favoriteArticle={this.favoriteArticle}
        openModal={this.openModal}
        navigation={this.props.navigation}
        openTagModal={this.openTagModal}
        openAddTag={this.addTags}
        randomNumber={imageindex}
      />
    );
  }

  openTagModal = (item) => {
    cloneIt = item;
    this.setState({ openTagModal: true })
  }

  renderEmpty = () => {
    var title, text = "";
    if (varProvider.searchUniversalText == "") {
      title = "";
      text = "";
    }
    else {
      title = translate("COL_FILTER_EMPTY");
      text = translate("UNIVERSAL_ARTICLE_FILTER_EMPTY_DATA");
    }

    return (
      <View>
        {this.state.errorLoading ?
          <View>
            <EmptyScreen
              imagePath={graphError && graphError.success == undefined ? imageJson.httpError_img : imageJson.something_wrong_here}
              Title={graphError ? graphError.shortDesc : translate("TECHNICAL_EMPTY")}
              Text={graphError ? graphError.desc : translate("TECHNICAL_EMPTY_DATA1")}
              isButton={true}
              buttonText={translate("SU_EMPTY")}
              buttonCallback={this.buttonCallback}
            />
          </View>
          :
          <View>
            <EmptyScreen
              imagePath={imageJson.no_search_result}
              Title={title}
              Text={text}
            />
          </View>
        }
      </View>
    );
  }

  //if filter is applied
  getSavedArticle = (tempJson) => {
    graphError = "";
    this.setState({ articleLoading: true, errorLoading: false, articleLength: 0 });

    var isFilter = false;
    var appliedFilter = [];

    isFilter = true;
    var topKey, bottomKey, dataKey, dataValue, sqlKey, sqlValue;
    //filter by search text
    topKey = "$searchText: String";
    bottomKey = "title_contains: $searchText ";
    dataKey = "searchText";
    dataValue = tempJson.searchText
    sqlKey = "al.title LIKE ?";
    sqlValue = "%" + tempJson.searchText + "%";

    appliedFilter.push({
      "topKey": topKey,
      "bottomKey": bottomKey,
      "dataKey": dataKey,
      "dataValue": dataValue,
      "sqlKey": sqlKey,
      "sqlValue": sqlValue
    });

    //if internet is connected load article list from api
    //else load article list from sqlite
    if (connection.isConnectedFun()) {
      var tempJson = {
        "isFilter": isFilter,
        "appliedFilter": appliedFilter,
        "first": pagingCount,
        "skip": 0,
        "isUniversalSearch": true,
        "searchText": dataValue,
        "orderBy": selectedSortValue == 2 ? staticConfig.TITLE_ASC : staticConfig.CREATEDAT_DESC,
        "filterTypeList": filterTypeList
      };

      articleList = [];
      noMoreData = false;
      //graphql query to filter article list
      this.loadGraphArticle(tempJson);
    } else {
      if (appliedFilter.length != 0) {
        var tempJson = {
          "isFilter": isFilter,
          "appliedFilter": appliedFilter,
          "limit": pagingCount,
          "offset": 0,
          "isUniversalSearch": true,
          "searchText": dataValue,
          "orderBy": selectedSortValue == 2 ? staticConfig.TITLE_ASC : staticConfig.CREATEDAT_DESC,
          "filterTypeList": filterTypeList
        };

        articleList = [];
        noMoreData = false;
        //sql query to filter article list      
        this.loadSqlArticle(tempJson);
        if (filterTypeList?.length === 0) {
          colProvider.getArticleTypeCounts(tempJson).then((data) => {
            facetCountList = data;
          }).catch((error) => {
            // console.log('error', error);
          });
        }
      }
    }

    if (appliedFilter.length == 0) {
      this.setState({ "isFilter": false, appliedFilter: appliedFilter });
    } else {
      this.setState({ "isFilter": true, appliedFilter: appliedFilter });
    }
  }

  //load article list from api
  loadGraphArticle(tempJson) {
    colProvider.getArticleListGraph(tempJson).then((result) => {
      // console.log("load graph article data");
      const data = result.resultData;
      const facets = result.facets;
      if (filterTypeList?.length == 0) {
        facetCountList = JSON.parse(facets)
      }
      if (data.length < pagingCount) {
        noMoreData = true;
      }
      if (data.length != 0) {
        var articleCount = articleList.length;
        for (var i = 0; i < data.length; i++) {
          var tagList = [];
          if (data[i]["tags"].length != 0) {
            var arrTag = data[i]["tags"];
            for (var m = 0; m < arrTag.length; m++) {
              tagList.push(arrTag[m].name);
            }
          }
          tagList.sort(colProvider.SortByNameArray);
          var collectionName = "", collectionId = "", collectionType = "";
          if (data[i]["collection"].length != 0) {
            collectionId = data[i]["collection"][0]["id"];
            collectionName = data[i]["collection"][0]["title"];
            collectionType = data[i]["collection"][0]["type"];
          }
          var currentTimestamp = new Date();
          var articleTimestamp = new Date(data[i].createdAt);
          var timeAgo = humanize(currentTimestamp, articleTimestamp);
          var articleType = data[i].isPushed ? data[i].refArticle.type : data[i].type;
          var phImage = colProvider.getPlaceholderImage(articleType);
          articleList.push({
            "id": data[i].id,
            "title": data[i].isPushed ? data[i].refArticle.title : data[i].title,
            "url": data[i].isPushed ? data[i].refArticle.url : data[i].url,
            "timeAgo": timeAgo.time + translate(staticConfig[timeAgo.timeUnit]),
            "imageURL": data[i].isPushed ? data[i].refArticle.imageURL : data[i].imageURL,
            "image": phImage,
            "collectionName": collectionName,
            "collectionId": collectionId,
            "collectionType": collectionType,
            "type": articleType,
            "hostname": colProvider.getHostname(data[i].url),
            "highlightData": [],
            "tagList": tagList,
            "isReadable": data[i].isPushed ? data[i].refArticle.isScraped : data[i].isReadable,
            "viaTemplate": data[i].viaTemplate,
            "isImageAvailable": data[i].isPushed ? data[i].refArticle.isImageAvailable : data[i].isImageAvailable,
            "isFavorite": data[i].isFavorite,
            "readStatus": data[i].readStatus,
            "isImageFailed": false,
            "isDataFailed": false,
            "createdAt": new Date(data[i].createdAt).getTime(),
            "updatedAt": new Date(data[i].updatedAt).getTime(),
            "contentURL": data[i].isPushed ? data[i].refArticle.contentURL : data[i].contentURL,
            "isPushed": data[i].isPushed,
            "pushType": data[i].isPushed ? data[i].refArticle.pushType : "",
            "doi": data[i].doi,

          });
          if (articleList[articleCount].isImageAvailable && !articleList[articleCount].isImageFailed) {
            this.loadArticleImage(articleList[articleCount]);
          }
          if (articleList[articleCount].type == "PDF") {
            this.loadPDFFileStatus(articleList[articleCount]);
          }
          articleCount++;
        }
        searchResultJson["text"] = varProvider.searchUniversalText;
        searchResultJson["isResult"] = true;
        this.setState({ refresh: !this.state.refresh, articleLoading: false, footerLoading: false, articleLength: articleList.length });
        (paginationFlagForSearchEvent && !filterApply) && analyticsProvider.logPostHogSearchEvent(varProvider.searchUniversalText, isFromUniversalSearch ? staticConfig.Universal : refScreen, staticConfig.Universal, clickTime, "", true, this.universalTabObserverEvent)
      } else {
        (paginationFlagForSearchEvent && !filterApply) && analyticsProvider.logPostHogSearchEvent(varProvider.searchUniversalText, isFromUniversalSearch ? staticConfig.Universal : refScreen, staticConfig.Universal, clickTime, "", false, this.universalTabObserverEvent)
        this.setState({ refresh: !this.state.refresh, articleLoading: false, footerLoading: false, articleLength: articleList.length });
      }
      setTimeout(() => {
        isInfiniteOn = false;
      }, 400);
    }).catch((error) => {
      // console.log(error);
      connection.getGraphError(error.error).then((data) => {
        graphError = data;
        this.setState({ refresh: !this.state.refresh, articleLoading: false, footerLoading: false, errorLoading: true, articleLength: articleList.length });

      })
      isInfiniteOn = false;
      (paginationFlagForSearchEvent && !filterApply) && analyticsProvider.logPostHogSearchEvent(varProvider.searchUniversalText, refScreen, staticConfig.Universal, clickTime, "", false)
    });
  }

  //load article list from sqlite
  loadSqlArticle(tempJson) {
    colProvider.getUniversalArticleSql(tempJson).then((data) => {
      if (data.length < pagingCount) {
        noMoreData = true;
      }
      if (data.length != 0) {
        var articleCount = articleList.length;
        this.processArticleList(data, articleCount, tempJson);
      } else {
        this.setState({ refresh: !this.state.refresh, articleLoading: false, footerLoading: false, articleLength: articleList.length });
      }
      isInfiniteOn = false;
    });
  }

  processArticleList(data, articleCount) {
    for (var i = 0; i < data.length; i++) {
      var tagList = [];
      if (data[i]["tagList"]) {
        tagList = data[i]["tagList"].split("*");
      }
      tagList.sort(colProvider.SortByNameArray);
      var currentTimestamp = new Date();
      var articleTimestamp = new Date(data[i].createdAt);
      var timeAgo = humanize(currentTimestamp, articleTimestamp);
      var articleType = data[i].type;
      var phImage = colProvider.getPlaceholderImage(articleType);
      articleList.push({
        "id": data[i].id,
        "title": data[i].title,
        "url": data[i].url,
        "timeAgo": timeAgo.time + translate(staticConfig[timeAgo.timeUnit]),
        "imageURL": data[i].imageURL,
        "image": phImage,
        "collectionName": data[i].collectionName,
        "collectionId": data[i].collectionId,
        "collectionType": data[i].collectionType,
        "type": articleType,
        "hostname": colProvider.getHostname(data[i].url),
        "highlightData": [],
        "tagList": tagList,
        "isReadable": data[i].isReadable == 1 ? true : false,
        "viaTemplate": data[i].viaTemplate == 1 ? true : false,
        "isImageAvailable": data[i].isImageAvailable == 1 ? true : false,
        "isFavorite": data[i].isFavorite == 1 ? true : false,
        "readStatus": data[i].readStatus == 1 ? true : false,
        "isImageFailed": data[i].isImageFailed == 1 ? true : false,
        "isDataFailed": data[i].isDataFailed == 1 ? true : false,
        "createdAt": data[i].createdAt,
        "updatedAt": data[i].updatedAt,
        // "bgColor": bgColor,
        "contentURL": data[i].contentURL,
        "isPushed": data[i].isPushed == 1 ? true : false,
        "pushType": data[i].pushType,
        "doi": data[i].doi,
      });

      if (articleList[articleCount].isImageAvailable && !articleList[articleCount].isImageFailed) {
        this.loadArticleImage(articleList[articleCount]);
      }
      if (articleList[articleCount].type == "PDF") {
        this.loadPDFFileStatus(articleList[articleCount]);
      }

      articleCount++;
    }
    searchResultJson["text"] = varProvider.searchUniversalText;
    searchResultJson["isResult"] = true;
    // console.log(articleList);
    this.setState({ refresh: !this.state.refresh, articleLoading: false, footerLoading: false, articleLength: articleList.length });
  }

  //load the article image from file storage
  loadArticleImage(articleItem, failureCount) {
    var urlMD = MD5.MD5(articleItem.url);
    var path = RNFetchBlob.fs.dirs.DocumentDir + "/" + urlMD + ".jpg";
    RNFetchBlob.fs.exists(path).then((exist) => {
      if (exist) {
        for (var i = 0; i < articleList.length; i++) {
          if (articleList[i].id == articleItem.id) {
            articleList[i].image = "file://" + path;
            break;
          }
        }
        this.setState({ refresh: !this.state.refresh });
      }
      else {
        AsyncStorage.getItem("accountId").then((accountId) => {
          var path = accountId + "/" + urlMD + "/" + urlMD + ".jpg";
          if (articleItem.isPushed) {
            if (!failureCount) {
              failureCount = 3;
            }
            this.writeArticleImage(articleItem.imageURL, urlMD, articleItem, failureCount);
          }
          else {
            colProvider.getArticleImageGraph(path).then((data) => {
              if (!failureCount) {
                failureCount = 3;
              }
              this.writeArticleImage(data, urlMD, articleItem, failureCount);
            });
          }
        });
      }
    });
  }

  //download the article image to file storage
  writeArticleImage(data, urlMD, articleItem, failureCount) {
    var path = RNFetchBlob.fs.dirs.DocumentDir + "/" + urlMD + ".jpg";
    RNFetchBlob
      .config({
        fileCache: true,
        path: path
      })
      .fetch('GET', data, {
      })
      .then((res) => {
        if (res["respInfo"] && res["respInfo"]["headers"]) {
          var types = colProvider.findValueOfProperty(res["respInfo"]["headers"], "content-type");
          if (types.length != 0) {
            var ctype = types[0];
            if (res["respInfo"]["status"] == 200) {
              if (ctype.indexOf("xml") == -1 && ctype.indexOf("html") == -1) {
                // content type is neither 'xml' nor 'html', so save and set the image
                var aPath = "file://" + res.path();
                for (var i = 0; i < articleList.length; i++) {
                  if (articleList[i].id == articleItem.id) {
                    articleList[i].image = aPath;
                    break;
                  }
                }
                this.setState({ refresh: !this.state.refresh });
              } else {
                // content type is either 'xml' or 'html', so set imageFailed to true and remove the image file
                this.updateImageFailedArticle(articleItem, res.path(), failureCount);
              }
            } else if (res["respInfo"]["status"] == 404) {
              // image file not found on server
              this.updateImageFailedArticle(articleItem, res.path(), failureCount);
            } else {
              // some other status code, so remove the image file(it will be retried on next app launch or sync)
              RNFetchBlob.fs.unlink(res.path()).catch((error) => { });
            }
          } else {
            //content type is application/xml
            this.updateImageFailedArticle(articleItem, res.path(), failureCount);
          }
        }
      })
  }

  async updateImageFailedArticle(articleItem, filePath, failureCount) {
    let isExist = await RNFetchBlob.fs.exists(filePath).catch((error) => { });
    if (failureCount <= 1) {
      var queryArg = "isImageFailed = 1";
      var queryData = [articleItem.id];
      colProvider.updateSingleArticleSql(queryArg, queryData);
    } else {
      failureCount--;
      setTimeout(() => {
        this.loadArticleImage(articleItem, failureCount);
      }, 3000);
    }
    if (isExist) {
      RNFetchBlob.fs.unlink(filePath).catch((error) => { });
    }
  }
  async loadPDFFileStatus(articleItem) {
    var isExist = await colProvider.checkIfPDFFileAvailable(articleItem);
    var isExistStr = isExist.toString();
    articleItem.isPDFAvailable = isExistStr;
    this.setState({ refresh: !this.state.refresh });
  }

  // to handle scroll pagination to load more articles
  handleLoadMoreArticle = (calledFrom) => {
    if (articleList.length > pagingCount - 1 || calledFrom.distanceFromEnd == "NeedToFetch") {
      var tempOffset = articleList.length;

      if (!noMoreData) {
        if (!isInfiniteOn) {
          this.setState({ footerLoading: true });
          isInfiniteOn = true;
          paginationFlagForSearchEvent = false;
          //load favorite articles if favorite articles is selected
          //and add search filter if already applied
          if (this.state.isFilter && connection.isConnectedFun()) {
            //filter is applied
            var tempSkip = articleList.length;

            var tempJson = {
              "isFilter": this.state.isFilter,
              "appliedFilter": this.state.appliedFilter,
              "first": pagingCount,
              "skip": tempSkip,
              "isUniversalSearch": true,
              "searchText": varProvider.searchUniversalText
            };
            this.loadGraphArticle(tempJson);
          } else {
            //no filter 
            var tempOffset = articleList.length;

            var tempJson = {
              "isFilter": this.state.isFilter,
              "appliedFilter": this.state.appliedFilter,
              "limit": pagingCount,
              "offset": tempOffset,
              "isUniversalSearch": true,
              "searchText": varProvider.searchUniversalText
            };
            this.loadSqlArticle(tempJson);
          }
        }
      } else {
        // console.log("no more data else");
      }
    } else {
      noMoreData = true;
    }
  };


  iosPdfEvent(pdfObject) {

    const getAllTagSubscription = pdfObject.addListener(
      'GetAllTags',
      (getAllTagObject) => {
        colProvider.getTagList().subscribe((data) => {
          MVMyloftPDFViewerNativeModuleIos.refreshAllTagList(data);
        });
      }
    );

    const getTagSubscription = pdfObject.addListener(
      'GetTags',
      (getTagObject) => {
        MVMyloftPDFViewerNativeModuleIos.refreshTagList(cloneIt.tagList);
      }
    );

    const getHighlightSubscription = pdfObject.addListener(
      'GetHighlights',
      (getHighlightObject) => {

        var tempList = {};
        tempList["articleId"] = cloneIt.id;
        colProvider.getArticleHighlightList(tempList).subscribe((data) => {
          var aNewData = [];
          for (var key in data) {
            let aData = data[key];
            aData.text = aData.highlightText;
            aData.rangyid = aData.rangyId;
            aData.createdAt = new Date(aData.createdAt).toISOString();
            aNewData.push(aData);
          }
          MVMyloftPDFViewerNativeModuleIos.refreshHighlightList(aNewData);
        });
      }
    );

    const addTagSubscription = pdfObject.addListener(
      'AddTags',
      (addTagObject) => {
        this.addTagToPdf(addTagObject);
      }
    );

    const highlightAddSubscription = pdfObject.addListener(
      'HighlightAdded',
      (highlightObject) => {
        this.addHighlightToPdf(highlightObject);
        this.logArticleHighlightEvent();
      }
    );

    const highlightDelSubscription = pdfObject.addListener(
      'HighlightDeleted',
      (highlightObject) => {
        this.deleteHighlightFromPdf(highlightObject);
      }
    );

    const ttsSubscription = pdfObject.addListener(
      'TTSAction',
      (highlightObject) => {
        let postHogJson = { "id": highlightObject?.TTSAction, "articleType": "PDF" }
        analyticsProvider.logPosthogAnalyticsJson(posthogEvents.ArticleTTSAction, postHogJson);
      }
    );
    const viewerDismissedSubscription = pdfObject.addListener(
      'ViewerWillDismiss',
      (highlightObject) => {
        // console.log("ViewerWillDismiss Collection screen");
        // console.log(highlightObject);
        varProvider.isPDFOpen = false;
        getAllTagSubscription.remove();
        getTagSubscription.remove();
        getHighlightSubscription.remove();
        addTagSubscription.remove();
        highlightAddSubscription.remove();
        highlightDelSubscription.remove();
        viewerDismissedSubscription.remove();
        deletePDFSubscription.remove();
        ttsSubscription.remove();
        this.logPdfScreenViewEvent(true);
        varProvider.currentScreen = screenNames.UniversalSearchSavedArticle;
      }
    );

    const deletePDFSubscription = pdfObject.addListener(
      'DeletePDFArticle',
      (highlightObject) => {
        MVMyloftPDFViewerNativeModuleIos.closeViewer();
        setTimeout(() => {
          this.onDeleteArticle();
        }, 100)
      }
    );
  }

  logArticleHighlightEvent() {
    let articleHighlightJson = {
      "type": "PDF"
    };
    analyticsProvider.logAnalyticsJson("ArticleHighlight", articleHighlightJson)
  }

  addTagToPdf(addTagObject) {
    if (addTagObject && addTagObject["AddTags"]) {
      var tagNames = addTagObject["AddTags"]["tagNames"];
      var tagIds = addTagObject["AddTags"]["tags"];
      var articleTagNames = addTagObject["AddTags"]["articleTags"];

      var analyticsTags = [];
      if (cloneIt && cloneIt.tagList && cloneIt.tagList.length != 0) {
        var existingTags = cloneIt.tagList;
        for (var k = 0; k < articleTagNames.length; k++) {
          if (existingTags.indexOf(articleTagNames[k]) == -1) {
            analyticsTags.push(articleTagNames[k]);
          }
        }
      } else {
        analyticsTags = articleTagNames;
      }

      this.callbackAddTag(articleTagNames);

      if (tagNames.length != 0 || tagIds.length != 0) {
        var randomId = [];
        for (var i = 0; i < tagNames.length; i++) {
          randomId.push("");
        }
        var tempList = {};
        tempList["articleId"] = cloneIt.id;
        tempList["tagName"] = tagNames;
        tempList["tagId"] = tagIds;
        tempList["randomId"] = randomId;
        // console.log(tempList);
        colProvider.addArticleTags(tempList).subscribe((data) => {
        });
        this.logTagSaveEvent(analyticsTags, "AddTags");
      }
      var deleteIds = addTagObject["AddTags"]["deletedTags"];
      if (deleteIds.length != 0) {
        var tempList1 = {};
        tempList1["articleId"] = cloneIt.id;
        tempList1["tagId"] = deleteIds;
        // console.log(tempList1);
        colProvider.deleteArticleTags(tempList1).subscribe((data) => {
        });
      }
    }
  }

  logTagSaveEvent(name, source) {
    let tagSaveJson = {
      "name": name.toString(),
      "source": source
    }
    analyticsProvider.logAnalyticsJson("TagSave", tagSaveJson);
  }

  addHighlightToPdf(highlightObject) {
    if (highlightObject && highlightObject["HighlightAdded"]) {
      var hjson = highlightObject["HighlightAdded"];
      var jsonData = [];
      jsonData.push({
        "start": 0,
        "end": 0,
        "root": hjson["root"],
        "text": hjson["text"],
        "class": "myloft_highlight",
        "rangyid": hjson["rangyid"]
      });

      var highId = apiProvider.generateUUID();
      var randomId = [];
      randomId.push(highId);
      var tempList = {};
      tempList["articleId"] = cloneIt.id;
      tempList["highlightData"] = jsonData;
      tempList["randomId"] = randomId;
      tempList["articleType"] = cloneIt?.type;
      tempList["source"] = screenNames.PDFView;
      colProvider.addArticleHighlight(tempList).subscribe((data) => {
        MVMyloftPDFViewerNativeModuleIos.refreshHighlightList(data);
      });
    }

  }

  deleteHighlightFromPdf(highlightObject) {
    if (highlightObject && highlightObject["HighlightDeleted"]) {
      var hjson = highlightObject["HighlightDeleted"];
      var tempList = {};
      var hid = [];
      hid.push(hjson.id);
      tempList["articleId"] = cloneIt.id;
      tempList["highlightId"] = hid;
      tempList["articleType"] = cloneIt?.type;
      tempList["source"] = screenNames.PDFView;

      colProvider.deleteArticleHighlight(tempList).subscribe(() => {
      });
    }
  }


  openArticleView = async (item, index) => {
    cloneIt = item;
    cloneIt["randomNumber"] = index + 1;
    const { navigate } = this.props.navigation;
    if (item.type == "PDF") {
      var urlMD = MD5.MD5(item.url);
      var path = RNFetchBlob.fs.dirs.DocumentDir + "/" + urlMD + ".pdf";
      RNFetchBlob.fs.exists(path).then((exist) => {
        if (exist) {
          if (Platform.OS == "android") {
            navigate("PDFView", { "article": item, "path": path, "isModal": true, "callbackAddTag": this.callbackAddTag, "callbackDeleteArticle": this.callbackDeleteArticle, "refScreen": screenNames.UniversalSearchSavedArticle });
          } else {
            // let aPDFpath = urlMD + ".pdf"
            var colorTheme = {
              "headerGradientColor1": EStyleSheet.value("$headerTop"),
              "headerGradientColor2": EStyleSheet.value("$headerBottom"),
              "primaryBtnColor": EStyleSheet.value("$primary"),
              "primaryBtnDisableColor": EStyleSheet.value("$primary"),
              "primaryTagBGColor": EStyleSheet.value("$primary"),
              "txtFieldBlurBGColor": EStyleSheet.value("$bg05"),
              "txtFieldBlurBorderColor": EStyleSheet.value("$stroke2"),
              "txtFieldErrorBGColor": EStyleSheet.value("$lightPink"),
              "txtFieldErrorBorderColor": EStyleSheet.value("$scarlet"),
              "tagTxtColor": EStyleSheet.value("$text1"),
              "btnTxtColor": EStyleSheet.value("$white"),
              "iconColor": EStyleSheet.value("$iconOther"),
            }
            MVMyloftPDFViewerNativeModuleIos.populateThemeData(colorTheme)
            var pdfObject = MVMyloftPDFViewerNativeModuleIos.openViewer(item.url, item.id, item.title);
            this.iosPdfEvent(pdfObject);
          }
          varProvider.currentScreen = screenNames.PDFView;
          this.logPdfScreenViewEvent(false);
          this.updateReadStatus(item);
          this.logArticleReadEvent(item);
          this.openArticlePostHog(item, index);
        }
        else {
          let props = {
            type1: toastProvider.TOAST_INFO,
            title1: translate("PDF_NA")
          }
          toastProvider.show(props);
        }
      });
    } else {
      if (item.isReadable) {
        navigate('ArticleView', { "article": item, "callbackAddTag": this.callbackAddTag, "callbackDeleteArticle": this.callbackDeleteArticle, "callbackRead": this.callbackRead, "isModal": true, "refScreen": screenNames.UniversalSearchSavedArticle });
        this.openArticlePostHog(item, index);
      }
      else {
        if (connection.isConnectedFun()) {
          if ((varProvider.halfAlertViewShown == null && varProvider.halfAlertViewShown != true) || (varProvider.halfAlertViewShown != true && varProvider.checkIf24HoursPassed)) {
            navigate("BrowserViewAlert", { "refScreen": screenNames.UniversalSearchSavedArticle, "callBackOpenBrowser": this.callBackOpenBrowser.bind(this, item, index) });
          } else {
            this.callBackOpenBrowser(item, index)
          }
        }
        else {
          let props = {
            type1: toastProvider.TOAST_ERROR,
            title1: translate("PLEASE_CONNECT")
          }
          toastProvider.show(props);
        }
      }
    }
  }

  callBackOpenBrowser = (item, index) => {
    const { navigate } = this.props.navigation;
    navigate("BrowserView", { url: item.url, "refScreen": screenNames.UniversalSearchSavedArticle });
    this.updateReadStatus(item);
    this.openArticlePostHog(item, index);
  }

  openArticlePostHog(item, index) {
    analyticsProvider.logOpenArticlePostHogEvent(item, index, staticConfig.Universal);
  }

  logPdfScreenViewEvent(isNavigatingBack) {
    let screenViewJson = {
      "name": isNavigatingBack ? screenNames.UniversalSearchSavedArticle : screenNames.PDFView,
      "previous": isNavigatingBack ? screenNames.PDFView : screenNames.UniversalSearchSavedArticle
    };
    analyticsProvider.logAnalyticsJson("ScreenView", screenViewJson);
    if (Platform.OS == "ios") {
      let screen = isNavigatingBack ? screenNames.UniversalSearchSavedArticle : screenNames.PDFView
      analyticsProvider.logPosthogAnalyticsScreenJson(screen)
    }
  }

  logArticleReadEvent(item) {
    let articleReadJson = {
      "name": item.title,
      "url": item.url,
      "type": item.type,
      "source": "Collections"
    };
    analyticsProvider.logAnalyticsJson("ArticleRead", articleReadJson);
  }

  scrollHandler = (flag) => {
    this.setState({ scroll: flag })
  }

  updateReadStatus(articleItem) {
    if (!articleItem.readStatus) {
      articleItem.readStatus = true;
      colProvider.readArticle(articleItem).subscribe(() => {
      });
      this.setState({ refresh: !this.state.refresh });
    }
  }

  onDeleteArticle = () => {
    this.closeDeleteArticleModal();
    //added timeout to remove lag in UI
    setTimeout(() => {
      for (var i = 0; i < articleList.length; i++) {
        if (articleList[i].id == cloneIt.id) {
          articleList.splice(i, 1);
          if (articleList.length < pagingCount && !noMoreData) {
            setTimeout(() => {
              this.handleLoadMoreArticle({ distanceFromEnd: "NeedToFetch" });
            }, 1000);
          }
          break;
        }
      }
      let props = {
        type1: toastProvider.TOAST_INFO,
        title1: translate("ARTICLE_DELETED")
      }
      toastProvider.show(props);
      var tempList = [];
      tempList.push(cloneIt);
      colProvider.deleteArticle(tempList).subscribe(() => {
      });
      this.setState({ refresh: !this.state.refresh });
      homeProvider.sendSignalToHomeOrCollection(true);
    }, 500);
  }

  favoriteArticle = (item) => {
    if (item.isFavorite) {
      item.isFavorite = false;
    }
    else {
      item.isFavorite = true;
    }
    //if favorite articles is selected then remove the unfavorite article from list
    colProvider.favoriteArticle(item).subscribe(() => {
    });
    this.setState({ refresh: !this.state.refresh });
    homeProvider.sendSignalToHomeOrCollection(true);
  }

  // to open action sheet modal
  openModal = (item, index) => {
    if (item?.isPDFAvailable == 'false') {
      asList[0].isGrayedOut = true;
    } else {
      asList[0].isGrayedOut = false;
    }

    if (item.readStatus) {
      asList[5].title = translate("MARK_AS") + translate("UNREAD")
      asList[5].icon = "icon-eye-off-line";
    }
    else {
      asList[5].title = translate("MARK_AS") + translate("READ");
      asList[5].icon = "icon-eye-line";
    }

    if (item.type === "PDF") {
      asList[2].isVisible = false;
      asList[0].isVisible = true; //check type is pdf then we will show open with option
    } else {
      asList[2].isVisible = true;
      asList[0].isVisible = false;
    }
    asList[4].isVisible = item.doi ? true : false;
    this.setState({ asList: asList, actionSheetModal: true });
    cloneIt = item;
    cloneIt["randomNumber"] = index;
  }


  callbackAddTag = (tagList) => {
    tagList.sort(colProvider.SortByNameArray);
    cloneIt.tagList = tagList;
    this.setState({ refresh: !this.state.refresh });
    homeProvider.sendSignalToHomeOrCollection(true);
  }

  callbackDeleteArticle = () => {
    this.onDeleteArticle();
  }

  callbackRead() {
    cloneIt.readStatus = true;
    this.setState({ refresh: !this.state.refresh });
    homeProvider.sendSignalToHomeOrCollection(true);
  }

  callbackCollection = (colItem) => {
    if (colItem) {
      cloneIt.collectionName = colItem.title;
      cloneIt.collectionId = colItem.id;
      cloneIt.collectionType = colItem.type;
    }
    this.setState({ refresh: !this.state.refresh });
    homeProvider.sendSignalToHomeOrCollection(true);
  }

  addTags = (item) => {
    cloneIt = item;
    const { navigate } = this.props.navigation;
    navigate('AddTagMoveToSaveArticle', { displayType: 'AddTags', article: item, "callbackAddTag": this.callbackAddTag, "isModal": true, "refScreen": screenNames.UniversalSearchSavedArticle });
  }
  addTagsFromList = (item) => {
    cloneIt = item;
    this.closeTagBottomSheet();
    const { navigate } = this.props.navigation;
    navigate('AddTagMoveToSaveArticle', { displayType: 'AddTags', article: item, "callbackAddTag": this.callbackAddTag, "isModal": true, "refScreen": screenNames.UniversalSearchSavedArticle });
  }

  editTitleArticle() {
    this.closeActionSheetModal();
    if (Platform.OS == "ios") {
      this.setState({ initialValue: cloneIt.title, editTitleText: cloneIt.title, editTitleValid: false });
    }
    else {
      this.setState({ editTitleModal: true, initialValue: cloneIt.title, editTitleText: cloneIt.title, editTitleValid: false });
    }
    closeFlag = "editArticle";
  }

  moveToCollection() {
    closeFlag = "moveToCollection";
    this.closeActionSheetModal();
  }

  deleteArticle() {
    this.closeActionSheetModal();
    if (Platform.OS == "ios") {
    }
    else {
      this.setState({ deleteArticleModal: true });
    }
    closeFlag = "deleteArticle";
  }

  markAsRead() {
    this.closeActionSheetModal();
    var alertMsg;
    if (cloneIt.readStatus) {
      cloneIt.readStatus = false;
      alertMsg = translate("UNREAD");
    }
    else {
      cloneIt.readStatus = true;
      alertMsg = translate("READ");
    }

    colProvider.readArticle(cloneIt).subscribe(() => {
    });
    this.setState({ refresh: !this.state.refresh });
    homeProvider.sendSignalToHomeOrCollection(true);
  }

  render() {
    return (
      <View style={styles.mainContainer}>
        {this.state.articleLoading &&
          <ArticleLoader isCard={this.state.isCardView} />
        }
        {!this.state.articleLoading && numberOfCards && this.state.isCardView &&
          <FlatList
            columnWrapperStyle={numberOfCards > 1 && styles.articleLoadingList}
            bounces={articleList.length == 0 ? false : true}
            data={articleList}
            extraData={this.state.refresh}
            numColumns={numberOfCards}
            key={numberOfCards}
            ListFooterComponent={this.renderFooter}
            ListEmptyComponent={this.renderEmpty}
            onEndReached={this.handleLoadMoreArticle}
            onEndReachedThreshold={0.5}
            renderItem={this._renderCardView}
            onScrollBeginDrag={() => this.scrollHandler(true)}
            onMomentumScrollBegin={() => this.scrollHandler(true)}
            onMomentumScrollEnd={() => this.scrollHandler(false)}
            onScrollEndDrag={() => this.scrollHandler(false)}
            contentContainerStyle={[
              varProvider.isAiChatbotEnabled && styles.bottomPaddingList,
              articleList.length == 0 ? styles.contentListEmpty : styles.contentListNonEmpty]}
            keyExtractor={(item, index) => String(index)}
          />
        }

        {
          filterTypeList?.length > 0 && !this.state.articleLoading &&
          <View style={{ backgroundColor: colorUtils.hexToRgbA(EStyleSheet.value('$text2'), 0.03), padding: moderateScale(1) }}>
            <View style={{ marginVertical: moderateScale(8), flexDirection: 'row', justifyContent: 'space-between', marginHorizontal: moderateScale(16) }}>
              <Text style={[CommonFontStyles.subTitle1_bold, styles.appliedFilterText]}>{translate('APPLIED_FILTER')}</Text>
              <TouchableOpacity hitSlop={moderateScale(4)} activeOpacity={0.8} onPress={() => this.sortEResource(selectedSortValue, [])}>
                <Text style={[CommonFontStyles.subTitle1_bold, styles.clearAllText]}>{translate('CLEAR_ALL')}</Text>
              </TouchableOpacity>
            </View>
            <FlatList
              nestedScrollEnabled={true}
              horizontal
              style={styles.chipsContainer}
              contentContainerStyle={styles.chipsSubContainer}
              data={filterTypeList}
              showsHorizontalScrollIndicator={false}
              renderItem={this.renderFilterItem} />
          </View>
        }
        {!this.state.articleLoading && !this.state.isCardView &&
          <FlatList
            bounces={articleList.length == 0 ? false : true}
            contentContainerStyle={[
              varProvider.isAiChatbotEnabled && styles.bottomPaddingList,
              articleList.length == 0 ? styles.contentListEmpty : styles.contentListNonEmpty]}
            data={articleList}
            extraData={this.state.refresh}
            ListFooterComponent={this.renderFooter}
            ListEmptyComponent={this.renderEmpty}
            onEndReached={this.handleLoadMoreArticle}
            onEndReachedThreshold={0.5}
            keyExtractor={(item, index) => String(index)}
            onScrollBeginDrag={() => this.scrollHandler(true)}
            onMomentumScrollBegin={() => this.scrollHandler(true)}
            onMomentumScrollEnd={() => this.scrollHandler(false)}
            onScrollEndDrag={() => this.scrollHandler(false)}
            renderItem={this._renderListView}
          />
        }
        {
          this.state.actionSheetModal &&
          <CollectionActionSheet
            closeCallback={this.closeActionSheetModal.bind(this)}
            hideCallback={this.hideActionSheetModal.bind(this)}
            data={this.state.asList} />
        }

        {/* to render alert box for renaming article */}
        {this.state.editTitleModal &&
          <EditTitle
            inputTextCallback={this.getEditTitleText.bind(this)}
            closeCallback={this.closeEditTitleModal.bind(this)}
            hideCallback={this.closeEditTitleModal.bind(this)}
            initialValue={this.state.initialValue}
            rightButtonCallback={this.onSaveEditTitle.bind(this)}
          />
        }
        {/* to render alert box for deleting article */}
        {this.state.deleteArticleModal &&
          <CustomBottomModal
            title={translate("DELETE_ARTICLE")}
            subTitle={translate("DELETE_ARTICLE_DATA")}
            item={cloneIt}
            closeCallback={this.closeDeleteArticleModal.bind(this)}
            rightButtonCallback={this.onDeleteArticle.bind(this)}
          />
        }
        {this.state.openTagModal ?
          <TagBottomSheet
            navigation={this.props.navigation}
            articleItem={cloneIt}
            tagList={cloneIt.tagList}
            addTagPress={this.addTagsFromList}
            hideCallback={this.closeTagBottomSheet} /> : null}

        {
          this.state.isFilterModalHidden &&
          <EResourceFilters
            sortEResource={this.sortEResource}
            selectedSortValue={selectedSortValue}
            isFrom={screenNames.UniversalSearchSavedArticle}
            facetCountList={facetCountList}
            filterChipList={filterTypeList}
            closeCallback={() => this.openCloseEResourceFilter(false)}
          />
        }
        {varProvider.isAiChatbotEnabled &&
          <View style={styles.aichatBotbottom}>
            <AIChatBotComponent scroll={this.state.scroll} />
          </View>
        }
        {
          articleList?.length > 0 &&
          <TouchableOpacity activeOpacity={0.8} onPress={() => this.openCloseEResourceFilter(true)} style={styles.filterView}>
            <View style={[styles.filterSubView, styles.filterShadow]}>
              <CustomIcon name={'icon-sort-line'} style={[styles.filterIcon]} />
              <Text style={[CommonFontStyles.subTitle1_bold, styles.filterText]}>{translate('FILTERS')}</Text>
            </View>
          </TouchableOpacity>
        }

        {
          this.state.openCloseCitation && cloneIt &&
          <CiteSavedArticle
            data={cloneIt}
            closeCallback={() => this.openCloseCitation(false)} />
        }
      </View>
    );
  }

}

export default UniversalSearchSavedArticle;
