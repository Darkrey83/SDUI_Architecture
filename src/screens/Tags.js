import React, { useEffect, useState } from 'react';
import { Text, View, FlatList, TouchableOpacity, StyleSheet, Pressable, Animated, useWindowDimensions, Keyboard } from 'react-native';
import CustomIcons from '../components/CustomIcon';
import EmptyScreen from '../components/EmptyScreen';
import styles from '../styles/Tags';
import config from '../config/config';
import { translate } from '../locales/i18n';
import * as colProvider from '../utils/ColProvider';
import * as varProvider from '../utils/VarProvider';
import * as analyticsProvider from '../utils/AnalyticsProvider';
import screenNames from '../config/screenNames';
import * as connection from '../utils/Connection';
import imageJson from '../config/imageJson';
import * as toastProvider from '../utils/ToastProvider';
import TextBox from '../components/TextBox';
import { useCardAnimation } from '@react-navigation/stack';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import LoadingView from '../utils/Loader';

var initial, cloneIt, refScreen, tagList = [], modalObserver, graphError;


const Tags = (props) => {
  const [refresh, setRefresh] = useState(false);
  const [tagLoading, setTagLoading] = useState(false);
  const [errorLoading, setErrorLoading] = useState(false);
  const [noData, setNoData] = useState();
  const [searchInput, setSearchInput] = useState('');
  const [editTagInput, setEditTagInput] = useState('');
  const [selectedItem, setSelectedItem] = useState();
  const { params } = props.route;
  refScreen = params.refScreen;
  const { height } = useWindowDimensions();
  const { current } = useCardAnimation();

  useEffect(() => {
    if (props.tagList) {
      tagList = props.tagList;
      initial = tagList;
    } else {
      setRefresh(false);
      setTagLoading(true);
      getTags();
    }
    modalObserver = varProvider.modalClosedObserver.subscribe((data) => {
      if (varProvider.currentScreen === screenNames.Tags && data.other) {
        if (varProvider.modalClosedObserver) {
          let resJson = {
            "home": true,
            "other": false,
            "screen": screenNames.Tags,
          }
          varProvider.modalClosedObserver.next(resJson);
        }
      }
    });
    varProvider.currentScreen = screenNames.Tags;
    logScreenViewEvent(false);
    connection.orientationLockForMobile();
    return () => {
      logScreenViewEvent(true);
      varProvider.currentScreen = refScreen;
      modalObserver.unsubscribe();
    };
  }, []);

  function logScreenViewEvent(isNavigatingBack) {
    let screenViewJson = {
      "name": isNavigatingBack ? refScreen : screenNames.Tags,
      "previous": isNavigatingBack ? screenNames.Tags : refScreen
    };
    analyticsProvider.logAnalyticsJson("ScreenView", screenViewJson);
  }

  // to fetch the list of tags
  function getTags() {
    colProvider.getTagSql().then((data) => {
      // console.log("data:-->", data?.length);
      insertTags(data);
      if (connection.isConnectedFun()) {
        colProvider.getTagListGraph().then((data) => {
          insertTags(data);
          setRefresh(!refresh)
          setTagLoading(false)
          setErrorLoading(false)
          graphError = ""
        }).catch((error) => {
          connection.getGraphError(error).then((data) => {
            graphError = data;
            setRefresh(!refresh)
            setErrorLoading(true)
          })
        });
      }
      else {
        setTagLoading(false);
      }
    });
  }

  // prepare array to populate the list on UI
  const insertTags = (data) => {
    tagList = [];
    for (var i = 0; i < data.length; i++) {
      tagList.push({
        id: data[i].id,
        title: data[i].title,
        createdAt: data[i].createdAt,
        updatedAt: data[i].updatedAt,
      });
    }
    initial = tagList;
    setRefresh(!refresh)
  }

  // to handle filter of tags
  function getSearchText(e) {
    if (e) {
      setSearchInput(e)
      let text = e.toLowerCase();
      tagList = initial;

      var words = text.split(" ");

      for (var i = 0; i < words.length; i++) {
        tagList = tagList.filter((v) => {
          if (v.title.toLowerCase().indexOf(words[i].toLowerCase()) > -1) {
            return true;
          }
          return false;
        });
      }

      if (!text || text === '') {
        tagList = initial;
        setNoData(false)
        setRefresh(!refresh);
      } else if (!tagList.length) {
        // set no data flag to true so as to render flatlist conditionally
        setNoData(true)
      } else if (Array.isArray(tagList)) {
        setNoData(false)
        setRefresh(!refresh);
      }
    }
    else {
      setSearchInput("");
      tagList = initial;
      setNoData(false)
      setRefresh(!refresh);
    }
  }

  const buttonCallback = () => {
    getTags();
    setErrorLoading(false)
    setTagLoading(true);
    graphError = ""
  }

  const renderEmpty = () => {
    return (
      <View>
        {errorLoading ?
          <View>
            <EmptyScreen
              imagePath={!connection.isConnectedFun() ? imageJson.no_internet : (graphError && graphError.success == undefined ? imageJson.httpError_img : imageJson.something_wrong_here)}
              Title={!connection.isConnectedFun() ? translate("INTERNET_EMPTY") : (graphError ? graphError.shortDesc : translate("TECHNICAL_EMPTY"))}
              Text={!connection.isConnectedFun() ? translate("INTERNET_EMPTY_DATA1") : (graphError ? graphError.desc : translate("TECHNICAL_EMPTY_DATA1"))}
              isButton={true}
              buttonText={translate("SU_EMPTY")}
              buttonCallback={buttonCallback}
            />
          </View>
          :
          noData ?
            <View style={styles.container}>
              <EmptyScreen
                shouldCenter={true}
                imagePath={imageJson.no_search_result}
                Title={translate("TAGS_FILTER_EMPTY")}
                Text={translate("TAGS_FILTER_EMPTY_DATA1")}
              />
            </View>
            :
            tagLoading ?
              <View style={styles.loadingView}>
                <LoadingView />
              </View>
              :
              < View >
                <EmptyScreen
                  imagePath={imageJson.tag_empty}
                  Title={translate("TAGS_EMPTY")}
                  Text={translate("TAGS_EMPTY_DATA1")}
                />
              </View>
        }
      </View>
    );

  }


  // rename tag custom alert event
  function onSaveEditTitle() {
    if (!editTagInput) {
      let props = {
        type1: toastProvider.TOAST_ERROR,
        title1: translate("RT_EMPTY")
      }
      toastProvider.show(props);
    }
    else {
      var trimmedTitle = editTagInput.trim();
      if (trimmedTitle) {
        if (config.tagRegex.test(trimmedTitle)) {
          var flagTag = false;
          var tlist = tagList;
          for (var i = 0; i < tlist.length; i++) {
            if (tlist[i].title.toLowerCase() == trimmedTitle.toLowerCase()) {
              if (tlist[i].title == cloneIt.title) {
                if (trimmedTitle == cloneIt.title) {
                  flagTag = true;
                }
              }
              else {
                flagTag = true;
              }
            }
          }

          if (flagTag) {
            let props = {
              type1: toastProvider.TOAST_ERROR,
              title1: translate("RT_EXIST")
            }
            toastProvider.show(props);
            setSelectedItem(null);
          } else if (trimmedTitle.length == 1) {
            let props = {
              type1: toastProvider.TOAST_ERROR,
              title1: translate("TAG_MIN_ERROR")
            }
            toastProvider.show(props);
            setSelectedItem(null);
          }
          else {
            var oldTitle = cloneIt.title;
            cloneIt.title = trimmedTitle;

            colProvider.editTag(cloneIt).subscribe(() => {
            });
            setRefresh(!refresh)

            // if (props.route.params.callbackTag) {
            //   var tagJson = {
            //     "isUpdate": true,
            //     "oldTitle": oldTitle,
            //     "title": cloneIt.title
            //   };
            //   props.route.params.callbackTag(tagJson);
            // }
            let resJson = {};
            resJson["isUpdatedManageTag"] = true;
            // console.log("resJson:--->", resJson)
            varProvider.manageTagObserver.next(resJson);
            Keyboard.dismiss();
            setSelectedItem(null);
          }

        } else {
          let props = {
            type1: toastProvider.TOAST_ERROR,
            title1: translate("RT_VALIDATION")
          }
          toastProvider.show(props);
        }
      } else {
        let props = {
          type1: toastProvider.TOAST_ERROR,
          title1: translate("RT_EMPTY")
        }
        toastProvider.show(props);
      }
    }
  }

  // delete tag custom alert event
  function onDeleteTag(item) {
    // console.log("delete:-->", item, initial?.length);
    cloneIt = item;
    for (var i = 0; i < initial.length; i++) {
      if (initial[i].title == item.title) {
        initial.splice(i, 1);
        break;
      }
    }


    for (var i = 0; i < tagList.length; i++) {
      if (tagList[i].title == item.title) {
        tagList.splice(i, 1);
        break;
      }
    }

    colProvider.deleteTag(cloneIt).subscribe(() => {
    });

    setRefresh(!refresh);

    let resJson = {};
    resJson["isUpdatedManageTag"] = true;
    // console.log("resJson:--->", resJson)
    varProvider.manageTagObserver.next(resJson);
  }

  const editTag = (item) => {
    cloneIt = item;
    setSelectedItem(item);
    setEditTagInput(item.title);
  }

  const renderTagItem = ({ item }) => {
    return (
      selectedItem === item ?
        <View style={styles.textInput}>
          <TextBox
            autoFocus
            rightIcon={true}
            value={editTagInput}
            placeholder={translate("EDIT")}
            maxLength={config.tagMax}
            rightIconAction={(text) => onSaveEditTitle()}
            onChangeText={(text) => setEditTagInput(text)}
            onSubmitEditing={(text) => onSaveEditTitle()}
            onBlurFun={() => setSelectedItem(null)}
          />
        </View>
        :
        <TouchableOpacity activeOpacity={0.8} onPress={() => setSelectedItem(null)} style={styles.tagItem}>
          <View style={styles.tagNameContainer}>
            <Text style={styles.tagName}> {item.title} </Text>
          </View>
          <View style={styles.tagIconContainer}>
            <TouchableOpacity activeOpacity={0.8} hitSlop={styles.hitSlop} onPress={() => editTag(item)} style={styles.tagIconItem}>
              <CustomIcons style={styles.tagIcon} name="icon-edit-line" />
            </TouchableOpacity>
            <TouchableOpacity activeOpacity={0.8} hitSlop={styles.hitSlop} onPress={() => onDeleteTag(item)} style={styles.tagIconItem}>
              <CustomIcons style={styles.tagIcon} name="icon-delete-line" />
            </TouchableOpacity>
          </View>

        </TouchableOpacity>
    )
  }

  return (
    <View
      style={styles.mainView}>
      <Pressable
        style={[StyleSheet.absoluteFill, styles.color]}
        onPress={props.navigation.goBack}
      />
      <Animated.View
        style={[
          {
            height: height,
            transform: [
              {
                translateY: current.progress.interpolate({
                  inputRange: [0, 1],
                  outputRange: [height, height * 0.12],
                  extrapolate: 'clamp',
                }),
              },
            ],
          },
          styles.viewAnimated,
        ]}>
        <View style={styles.mainContainer}>
          <TouchableOpacity activeOpacity={1} onPress={() => setSelectedItem(null)} style={{ height: '100%' }}>
            <View style={styles.rowCenter}>
              <CustomIcons style={styles.icon} name="icon-tags" />
              <Text style={styles.headerTitle}>{translate("MANAGE_TAGS")}</Text>
            </View>
            <View style={styles.subContainer}>
              <View style={styles.textContainer}>
                <TextBox
                  value={searchInput}
                  placeholder={translate("SEARCH_TAG")}
                  onChangeText={(text) => getSearchText(text)}
                  onFocusFun={() => setSelectedItem(null)}
                />
              </View>
            </View>
            <Text style={styles.headerSubTitle}>{translate("ALL_TAGS")}</Text>
            <TouchableOpacity activeOpacity={1} onPress={() => { Keyboard.dismiss(), setSelectedItem(null) }} style={styles.listContainer}>
              <KeyboardAwareScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="always" enableOnAndroid={true} >
                <FlatList
                  showsVerticalScrollIndicator={false}
                  keyboardShouldPersistTaps='always'
                  bounces={tagList.length == 0 ? false : true}
                  data={tagList}
                  contentContainerStyle={[tagList?.length == 0 && styles.container, { paddingBottom: height / 6.5 }]}
                  extraData={refresh}
                  keyExtractor={(item) => item.id}
                  ListEmptyComponent={renderEmpty}
                  renderItem={renderTagItem}
                />
              </KeyboardAwareScrollView>
            </TouchableOpacity>
          </TouchableOpacity>
        </View>
      </Animated.View>
    </View>
  );
}

export default Tags;
