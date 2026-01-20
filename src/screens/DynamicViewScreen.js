import { Pressable, StyleSheet, View, SectionList } from 'react-native';
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import * as sduiDataProvider from '../utils/SDUIDataProvider';
import * as varProvider from '../utils/VarProvider';
import ImageGrid from '../components/SduiImageGrid';
import * as chatBotProvider from '../utils/ChatBotProvider';
import env from 'react-native-config';
import { TriggerKeys } from '../utils/defaultTriggers';
import { useNavigation } from '@react-navigation/native';
import screenNames from '../config/screenNames';
import { SafeAreaView } from 'react-native-safe-area-context';
import IconGrid from '../components/sduiIconGrid/IconGrid';
import CardGrid from '../components/sduiCardGrid';
import FlexiCardGrid from '../components/FlexiCardGrid/index';
import SDUIBannerView from '../components/SDUIBannerView';
import OpenAccessListWidget from '../components/OpenAccessListWidget';
import * as colProvider from '../utils/ColProvider';
import * as homeProvider from '../utils/HomeProvider';
import * as MD5 from '../utils/MD5';
import RNFetchBlob from 'rn-fetch-blob';
import HTMLContentComponent from '../components/HTMLContentComponent/HTMLContentComponent.js';
import DynamicLogin from './DynamicLogin';
import Login from './Login.js';

var isLiboading = false;
var isConnected = true;
var isVPNConfigAccepted = true;
var isVPNOptional = true;
var requiredFormat = [];
var componentYaxis = {};
var scrollYaxis = 0;
var isIndependent = false;
var libBookmarkList = [];
var flattened;


const DynamicViewScreen = ({ route }) => {
  const layout = route?.params?.layout;
  const componentMapping = {
    row: () => View,
    col: () => View,
    'flexi-card-grid': props => renderFlexiCardGrid(props),
    'card-grid': props => renderCardGrid(props),
    'icon-grid': props => renderIconGrid(props),
    'image-card-grid': props => renderImgGrid(props),
    'banner-list': props => renderSDUIBannerView(props),
    "html-content-card": props => renderHTMLContent(props),
    'open-access-article-list': props => renderOpenAccessArticle(props),
  };

  const [keywordList, setKeywordList] = useState([]);
  const [cardGridData, setCardGridData] = useState({});
  const [cardGridTitleAndSubtitle, setCardGridTitleAndSubtitle] = useState({});
  const [cardGridReportingData, setCardGridReportingData] = useState({});
  const [isModal, setIsModal] = useState(false);


  const socialMediaLinks = [
    'whatsapp.com',
    'telegram.org',
    'instagram.com',
    'zoom.us',
    'meet.google.com',
    'facebook.com'
  ];
  const navigation = useNavigation();
  const bottomSheetRef = useRef(null);
  const scrollListReftop = useRef(null);
  const componentPositionsRef = useRef({});
  const scrollYaxisRef = useRef(0);
  const scrollValueRef = useRef(0);
  const onLayoutHandlers = useRef({});

  useEffect(() => {
    getHomeScreenData();
  }, []);

  // useFocusEffect(
  //   useCallback(() => {
  //     setIsModal(false);
  //   }, [])
  // );


  const flattenSDUILayout = layout => {
    return layout.flatMap((item, index) => {
      if (item.type === 'row' && item.props?.type) {
        return [{ type: item.props.type, props: item.props }];
      }
      if (typeof componentMapping[item.type] !== 'undefined') {
        if (item.cols?.length === 1 && item.cols[0]?.content) {
          const content = item.cols[0].content;
          return [{ type: content.type || item.type, props: content }];
        }
        if (item.cols?.length > 1) {
          return flattenSDUILayout(item.cols);
        }
        if (item.rows?.length > 0) {
          return flattenSDUILayout(item.rows);
        }
      }
      return [];
    });
  };

  useEffect(() => {
    if (layout) {
      flattened = flattenSDUILayout(layout);
      requiredFormat = convertToRequiredFormat(layout);
      loadHomeJson(flattened);
      getLibLinksOffline(false);
    }
  }, []);


  const loadLibRecDataInSDUI = (libBookmark) => {
    if (!libBookmark) {
      return;
    }
    const templibBookmark = JSON.parse(JSON.stringify(libBookmark));
    for (let j = 0; j < flattened?.length; j++) {
      const apiId = flattened[j].props?.dataSource?.internalApiId;
      if (apiId === "getLibraryRecommends") {
        const content = flattened[j].props;
        const componentId = content?.componentIdentifier;
        sduiDataProvider
          .buildDataSource(content, templibBookmark)
          .then((res) => {
            loadIntoSDUIComponent(content, componentId, res);
          });
      }
    }
  };

  async function loadHomeJson(flattened) {
    try {
      for (const item of flattened) {
        if (componentMapping[item.type] || item.type == 'bottom-sheet') {
          if (
            [
              'card-grid',
              'flexi-card-grid',
              'image-card-grid',
              'icon-grid',
              'banner-list',
              'bottom-sheet',
              'recently-ordered-article',
              'open-access-article-list',
              'html-content-card',
            ].includes(item.type)
          ) {
            if (
              item?.props?.dataSource?.internalApiId !== 'getLibraryRecommends'
            ) {
            }
          }
        }
        {
          // console.log("item.propss", JSON.stringify(item.props));
          sduiDataProvider
            .buildDataSource(item.props)
            .then(res => {
              loadIntoSDUIComponent(
                item.props,
                item.props['componentIdentifier'],
                res,
              );
            })
            .catch(error => {
              setTimeout(() => {
                if (
                  varProvider.isOAEnabled &&
                  item.type === 'open-access-article-list' &&
                  varProvider.currentUserStatus == 'APPROVED'
                ) {
                  chatBotProvider.triggerAIChatBot({
                    errorCode: TriggerKeys.GenericError,
                    screenNames: screenNames.Home,
                  });
                } else if (
                  item.type !== 'open-access-article-list' &&
                  varProvider.currentUserStatus == 'APPROVED'
                ) {
                  chatBotProvider.triggerAIChatBot({
                    errorCode: TriggerKeys.GenericError,
                    screenNames: screenNames.Home,
                  });
                }
              }, 1000);
              cardGridData[item.props['componentIdentifier']] = 'error';
            });
        }
      }
    } catch (err) {
    }
  }

  const loadIntoSDUIComponent = async (content, componetId, res) => {
    // console.log("contentttttttt", content, "+++++++++++++++", res);

    try {
      const originalRes = JSON.parse(JSON.stringify(res));
      const updatedRes = await Promise.all(
        originalRes.map(async (item) => {
          let updatedItem = { ...item };
          if (updatedItem.imgURL && content?.props?.isLottieAvailable) {
            updatedItem.imageLoading = true;
            try {
              updatedItem.imgType = await sduiDataProvider.gets3ContentType(updatedItem.imgURL);
            } catch (e) {
            }
            updatedItem.imageLoading = false;
          } else {
            updatedItem.imageLoading = false;
          }
          return updatedItem;
        })
      );
      setCardGridData(prev => ({ ...prev, [componetId]: updatedRes }));
      const reportingPayload = content?.dataSource?.reportingPayload;
      if (reportingPayload) {
        const reportingData = getServerDrivenReportingData(updatedRes, reportingPayload);
        setCardGridReportingData(prev => ({ ...prev, [componetId]: reportingData }));
      }
      let titleAvailable = false, subTitleAvailable = false;
      updatedRes.forEach(element => {
        if (element.title) titleAvailable = true;
        if (element.subTitle) subTitleAvailable = true;
      });
      setCardGridTitleAndSubtitle(prev => ({
        ...prev,
        [componetId]: { titleAvailable, subTitleAvailable }
      }));
    } catch (error) {
    }
  };

  const processLibBookmarkLinkList = (bookmarkList, localList) => {
    if (bookmarkList) {
      if (bookmarkList.length !== 0) {
        const newlinkId = bookmarkList.map(link => link.id);
        const toDeleteId = localList
          .filter(link => newlinkId.indexOf(link.id) === -1 && link.id !== 'addId')
          .map(link => link.id);
        if (toDeleteId.length !== 0) {
          homeProvider.deleteLinkSql(toDeleteId).then(() => {
            getLibLinksOffline(true);
          });
        } else {
          getLibLinksOffline(true);
        }
      } else {
        const toDeleteId = localList
          .filter(link => link.id !== 'addId')
          .map(link => link.id);

        if (toDeleteId.length !== 0) {
          homeProvider.deleteLinkSql(toDeleteId).then(() => {
            getLibLinksOffline(true);
          });
        } else {
          getLibLinksOffline(true);
        }
      }
    } else {
      getLibLinksOffline(true);
    }
  };

  const cacheAndLoadLBImage = (favUrl, id) => {
    for (var i = 0; i < libBookmarkList.length; i++) {
      if (libBookmarkList[i].id == id) {
        libBookmarkList[i].faviconPath = favUrl;
        libBookmarkList[i].isFetched = true;
      }
    }
  }

  const initLBImage = (url, id) => {
    let md5Url = MD5.MD5(url);
    var favImageName = 'fav_' + md5Url;
    checkImage(favImageName).then(exist => {
      if (exist) {
        loadLBFavImage(favImageName, id);
      } else {
        getFaviconUrl(url).then(favUrl => {
          if (favUrl) {
            saveImage(favUrl, md5Url, 'fav', false).then(path => {
              loadLBFavImage(favImageName, id);
            });
          }
        });
      }
    });
  }

  const checkImage = (id) => {
    return new Promise(resolve => {
      var path = RNFetchBlob.fs.dirs.DocumentDir + '/' + id + '.jpg';
      RNFetchBlob.fs
        .exists(path)
        .then(exist => {
          resolve(exist);
        })
        .catch(() => {
          resolve(false);
        });
    });
  }

  const saveImage = (url, id, imageName, needToCheckIfExist) => {
    return new Promise((resolve, reject) => {
      var temporaryPath, targetPath;
      if (imageName) {
        temporaryPath =
          RNFetchBlob.fs.dirs.DocumentDir +
          '/temp_' +
          imageName +
          '_' +
          id +
          '.jpg';
        targetPath =
          RNFetchBlob.fs.dirs.DocumentDir + '/' + imageName + '_' + id + '.jpg';
      } else {
        temporaryPath =
          RNFetchBlob.fs.dirs.DocumentDir + '/temp_' + id + '.jpg';
        targetPath = RNFetchBlob.fs.dirs.DocumentDir + '/' + id + '.jpg';
      }
      RNFetchBlob.config({
        fileCache: true,
        path: temporaryPath,
      })
        .fetch('GET', url, {})
        .then(async res => {
          if (res['respInfo'] && res['respInfo']['headers']) {
            var types = colProvider.findValueOfProperty(
              res['respInfo']['headers'],
              'content-type',
            );
            if (types.length != 0) {
              var ctype = types[0];
              if (ctype.indexOf('xml') == -1 && ctype.indexOf('html') == -1) {
                if (needToCheckIfExist) {
                  let isExist = await RNFetchBlob.fs.exists(targetPath);
                  if (isExist) {
                    await RNFetchBlob.fs.unlink(targetPath).catch(error => { });
                  }
                }
                RNFetchBlob.fs
                  .mv(temporaryPath, targetPath)
                  .then(data => {
                    var resolvedPath = 'file://' + targetPath;
                    resolve(resolvedPath);
                  })
                  .catch(err => {
                    reject();
                    RNFetchBlob.fs.unlink(targetPath).catch(error => { });
                  });
              } else {
                reject();
              }
            } else {
              reject();
            }
          } else {
            reject();
          }
        })
        .catch(err => {
          reject(err);
        });
    });
  }

  const getFaviconUrl = (url) => {
    return new Promise(resolve => {
      homeProvider
        .getFaviconUrl(url)
        .then(data => {
          var iconArray = data['icons'];
          var faviconUrl;
          if (iconArray && iconArray.length != 0) {
            faviconUrl = iconArray[0]['url'];
          }
          resolve(faviconUrl);
        })
        .catch(() => {
          resolve();
        });
    });
  }

  const loadLBFavImage = (imageName, id) => {
    var path =
      'file://' + RNFetchBlob.fs.dirs.DocumentDir + '/' + imageName + '.jpg';
    for (var i = 0; i < libBookmarkList.length; i++) {
      if (libBookmarkList[i].id == id) {
        libBookmarkList[i].faviconPath = path;
        libBookmarkList[i].isFetched = true;
      }
    }
  }

  const getHomeScreenData = () => {
    homeProvider
      .getHomeScreenDataGraph()
      .then(data => {
        var links = data.links;
        var libLinks = data.libLinks;
        var aKeywords = data.searchKeywords;
        const oldKeywordsList = keywordList;
        setKeywordList([]);
        var newKeywordIds = [];
        for (var n = 0; n < aKeywords.length; n++) {
          newKeywordIds.push(aKeywords[n].id);
        }
        getDeletedKeywordIds(newKeywordIds, oldKeywordsList);
        homeProvider.insertBookmarkLink(libLinks, 1).then(() => {
          processLibBookmarkLinkList(libLinks, libBookmarkList);
        });
      })
      .catch(err => {
        getLibLinksOffline(false);
      });
  };

  const getDeletedKeywordIds = (newKeywordIds, oldKeywordsList) => {
    const deletedIds = [];
    for (let i = 0; i < oldKeywordsList.length; i++) {
      if (newKeywordIds.indexOf(oldKeywordsList[i].id) === -1) {
        deletedIds.push(oldKeywordsList[i].id);
      }
    }
    if (deletedIds.length !== 0) {
      homeProvider.deleteSearchKeywordsSql(deletedIds).then(() => {
      });
    }
  };


  function getServerDrivenReportingData(data, reportingPayload) {
    try {
      const reportingKeys = Object.keys(reportingPayload);
      let finalReportData = [];
      for (let index = 0; index < data.length; index++) {
        let tempData = {};
        for (let key of reportingKeys) {
          if (data[index][reportingPayload[key]['key']]) {
            tempData[key] = data[index][reportingPayload[key]['key']];
          } else {
            tempData[key] = reportingPayload[key]?.['value'];
          }
        }
        finalReportData[index] = tempData;
      }
      return finalReportData;
    } catch (err) {
    }
  }

  const convertToRequiredFormat = (inputArray) => {
    if (!Array.isArray(inputArray)) {
      console.warn("convertToRequiredFormat: input is not an array", inputArray);
      return [];
    }
    return inputArray.map(({ type, cols }) => ({
      title: type,
      data: Array.isArray(cols) ? cols.map(col => col.content) : [],
    }));
  };

  const changeScrollEvent = (enable, identifier, enableScroll) => {
    if (!enableScroll) {
      return;
    }
    const itemPosotion = requiredFormat.findIndex(
      item => item.data[0].componentIdentifier === String(identifier)
    );
    if (itemPosotion === -1) return;
    requestAnimationFrame(() => {
      const offset = enable
        ? scrollValueRef.current - scrollYaxisRef.current
        : 0;
      scrollListReftop?.current?.scrollToLocation({
        sectionIndex: itemPosotion,
        itemIndex: 1,
        animated: true,
        viewPosition: 0,
        viewOffset: offset,
      });
    });
  };

  const onSDUIComponentTap = async () => {
    let item = { "id": "clk7vpp4s004wyx0137bcr5eo", "title": "SDUI Test Institute - Default View", "shortName": "", "protocol": [{ "__typename": "InstAuthProtocol", "id": "clmohlu4b006pwv01tod823f8", "protocol": { "__typename": "MasterInstAuthProtocol", "id": "cjp3zzbou3b7o06023s7p5h0n", "name": "Google" }, "displayName": null }, { "__typename": "InstAuthProtocol", "id": "clmohlxpi0020ws0149hyjoo8", "protocol": { "__typename": "MasterInstAuthProtocol", "id": "cjp3zzgbv3b7t0602stvoawyo", "name": "Email" }, "displayName": null }, { "__typename": "InstAuthProtocol", "id": "clmq6k9mu000uz201dwld2bhb", "protocol": { "__typename": "MasterInstAuthProtocol", "id": "ck4wn49sm4j5o09987rti8l6c", "name": "SAML 2.0" }, "displayName": "Single Sign On" }, { "__typename": "InstAuthProtocol", "id": "clmt7xws700f3w5013j6yhvkd", "protocol": { "__typename": "MasterInstAuthProtocol", "id": "ck4wn49sm4j5o09987rti8l6c", "name": "SAML 2.0" }, "displayName": "SSO with SAMLTEST.ID" }], "allowUserRegistration": true, "requireUserLibNumber": false, "hasRegInstructions": false, "regDomains": [], "isAiChatbotEnabled": true, "standaloneURL": null };
    navigation.push("Login", {
      isModal: true,
      item: item,
    });
  };

  const getLibLinksOffline = (isGraph) => {
    let libBookmarkLen = libBookmarkList.length;
    let loadedUrls = [];
    for (let k = 0; k < libBookmarkLen; k++) {
      if (libBookmarkList[k].isFetched) {
        loadedUrls.push(libBookmarkList[k].url);
      }
    }
    homeProvider.getLinkSql(true).then((links) => {
      libBookmarkList = [];
      for (let i = 0; i < links.length; i++) {
        let isFetched = false;
        if (loadedUrls.length !== 0) {
          if (loadedUrls.indexOf(links[i].url) !== -1) {
            isFetched = true;
          }
        }
        let initials = "";
        if (links[i].title) {
          initials = links[i].title.charAt(0).toUpperCase();
        }
        let favPath = "";
        if (isFetched) {
          let md5Url = MD5.MD5(links[i].url);
          let favImageName = "fav_" + md5Url;
          favPath = "file://" + RNFetchBlob.fs.dirs.DocumentDir + "/" + favImageName + ".jpg";
        }
        if (links[i].faviconUrl) {
          favPath = links[i].faviconUrl;
        }
        let domain = links[i].url.replace(/^https?:\/\//, "");
        libBookmarkList.push({
          id: links[i].id,
          title: links[i].title,
          url: links[i].url,
          faviconUrl: links[i].faviconUrl,
          isLibrary: links[i].isLibrary,
          isFetched: isFetched,
          faviconPath: favPath,
          inactive: false,
          initials: initials,
          createdAt: links[i].createdAt,
          updatedAt: links[i].updatedAt,
          imgLoadRetry: 1,
          type: links[i].type,
          eResourceId: links[i].eResourceId,
          multiUrls: JSON.parse(links[i].multiUrl),
          hostName: domain,
          isLottieEnabled: links[i].isLottieEnabled == 1 ? true : false,
        });
        let favUrl = links[i].faviconUrl;
        if (!isFetched) {
          if (favUrl) {
            cacheAndLoadLBImage(favUrl, links[i].id);
          } else {
            initLBImage(links[i].url, links[i].id);
          }
        }
      }
      loadLibRecDataInSDUI(libBookmarkList);
      if (isGraph) {
      }
    });
  };

  const onTap = async () => {
    console.log("errrrrrrrrrrrrrrrrrr");

    navigation.navigate("Login", {
      isModal: true,
    });
  };

  const openDeeplink = (url, isIndependent) => {
    if (url?.includes(env.DEEPLINK_URL)) {
      varProvider.deepLinkUrl = url;
      // deepLinkUrlHandle();
    } else {
      const { navigate } = props.navigation;
      navigate('BrowserView', {
        url: url,
        isHome: true,
        callbackAddLink: callbackAddLink,
        refScreen: screenNames.Home,
      });
    }
  };

  const openDescription = (item, networkDriven, randomNumber) => {
    if (isVPNConfigAccepted || isVPNOptional || !networkDriven) {
    } else {
      addVPNPopup = true;
      varProvider.contentClicked = true;
      scrollListReftop?.current?.scrollTo({ x: 0, y: -20000, animated: true });
      bottomSheetRef?.current?.current?.collapse();
    }
  };


  const callbackAddLink = tempList => {
    homeProvider.insertBookmarkLink(tempList, 0).then(() => {
      getUserBookMarksOffline(true);
    });
  };

  const renderHTMLContent = content => {
    const { HTMLString, HTMLUrl, height } = content?.props || {};
    const componentIdentifier = content?.componentIdentifier;
    const headerTitle = content?.props?.headerTitle.en;
    const isLibrary =
      content?.dataSource?.internalApiId == 'getLibraryRecommends';
    const data =
      cardGridData[componentIdentifier]?.length === 0 && isLibrary && isLiboading ? undefined : cardGridData[componentIdentifier];
    return (
      <Pressable
        onPress={() => {
          navigation.navigate('Home');
        }}
        style={{ flex: 1 }}>
        <View style={{ flex: 1 }} pointerEvents="none">
          <HTMLContentComponent
            htmlString={HTMLString}
            htmlUrl={HTMLUrl}
            componentIdentifier={componentIdentifier}
            height={height}
            headerTitle={headerTitle}
            content={content}
            data={data}
          />
        </View>
      </Pressable>
    );
  };

  const callbackOpenUCDialog = () => {
  };

  const isOpenedAcceesssDetail = isOpened => {
  };

  const renderOpenAccessArticle = content => {
    const data = cardGridData[content['componentIdentifier']];
    if (data === undefined || data === 'error' || data?.length > 0) {
      return (
        <OpenAccessListWidget
          props={content.props}
          componentType={content['type']}
          data={data}
          identifier={content['componentIdentifier']}
          isConnected={isConnected}
          openDeeplink={openDeeplink}
          callbackAddLinks={callbackAddLink}
          callbackOpenUCDialog={callbackOpenUCDialog}
          scrollY={componentYaxis[content['componentIdentifier']]}
          scrollYaxis={scrollYaxis}
          callbackHomeOpenDetail={isOpenedAcceesssDetail}
        />
      );
    } else {
      return null;
    }
  };

  const renderSDUIBannerView = content => {
    const isLibrary = content?.dataSource?.internalApiId === 'getLibraryRecommends';
    const data = cardGridData[content['componentIdentifier']]?.length === 0 &&
      isLibrary && isLiboading
      ? undefined
      : cardGridData[content['componentIdentifier']];
    if (data === undefined || data === 'error' || data?.length > 0) {
      return (
        <SDUIBannerView
          isConnected={isConnected}
          isVPNConfigAccepted={true}
          isVPNOptional={isVPNOptional}
          componentType={content['type']}
          data={data}
          identifier={content['componentIdentifier']}
          props={content.props}
          onClick={
            content?.dataSource?.internalApiId === 'getLibraryRecommends'
              ? onTap
              : onSDUIComponentTap
          }
          apiType={content.dataSource.type}
          internalApiId={content.dataSource.internalApiId}
        />
      );
    } else {
      return null;
    }
  };

  const renderFlexiCardGrid = content => {
    const isLibrary =
      content?.dataSource?.internalApiId === 'getLibraryRecommends';
    const data =
      cardGridData[content.componentIdentifier]?.length === 0 &&
        isLibrary &&
        content.isLiboading
        ? undefined
        : cardGridData[content.componentIdentifier];
    const componentId = content?.componentIdentifier;
    if (data === undefined || data === 'error' || data?.length > 0) {
      const titleAvailable =
        cardGridTitleAndSubtitle[componentId]?.titleAvailable;
      const subTitleAvailable =
        cardGridTitleAndSubtitle[componentId]?.subTitleAvailable;
      const cardGridProps = {
        props: content.props,
        componentType: content.type,
        data: data,
        identifier: content.componentIdentifier,
        changeScrollEvent: changeScrollEvent,
        isConnected: isConnected,
        isVPNConfigAccepted: isVPNConfigAccepted,
        isVPNOptional: isVPNOptional,
        apiType: content.dataSource.type,
        internalApiId: content.dataSource.internalApiId,
        onTap: isLibrary ? onTap : onSDUIComponentTap,
        openDeeplink: openDeeplink,
        openDesc: openDescription,
        ...(titleAvailable && { titleAvailable }),
        ...(subTitleAvailable && { subTitleAvailable }),
      };
      return <FlexiCardGrid {...cardGridProps} />;
    } else {
      return null;
    }
  };

  const renderCardGrid = content => {
    const isLibrary =
      content?.dataSource?.internalApiId === 'getLibraryRecommends';
    const data =
      cardGridData[content.componentIdentifier]?.length === 0 &&
        isLibrary &&
        isLiboading
        ? undefined
        : cardGridData[content.componentIdentifier];
    const isCardGrid = content.props.layout === 'CARD';
    const componentId = content?.componentIdentifier;
    if (data === undefined || data === 'error' || data?.length > 0) {
      const titleAvailable =
        isCardGrid && cardGridTitleAndSubtitle[componentId]?.titleAvailable;
      const subTitleAvailable =
        isCardGrid && cardGridTitleAndSubtitle[componentId]?.subTitleAvailable;
      const cardGridProps = {
        props: content.props,
        componentType: content.type,
        data: data,
        identifier: content.componentIdentifier,
        changeScrollEvent: changeScrollEvent,
        isConnected: isConnected,
        isVPNConfigAccepted: isVPNConfigAccepted,
        isVPNOptional: isVPNOptional,
        apiType: content.dataSource.type,
        internalApiId: content.dataSource.internalApiId,
        onTap: isLibrary ? onTap : onSDUIComponentTap,
        openDeeplink: openDeeplink,
        openDesc: openDescription,
        ...(titleAvailable && { titleAvailable }),
        ...(subTitleAvailable && { subTitleAvailable }),
      };
      return <CardGrid {...cardGridProps} />;
    } else {
      return null;
    }
  };

  const renderIconGrid = content => {
    const isLibrary =
      content?.dataSource?.internalApiId === 'getLibraryRecommends';

    const data =
      cardGridData[content.componentIdentifier]?.length === 0 &&
        isLibrary &&
        isLiboading
        ? undefined
        : cardGridData[content.componentIdentifier];
    if (data === undefined || data === 'error' || data?.length > 0) {
      return (
        <IconGrid
          props={content.props}
          componentType={content.type}
          data={data}
          apiType={content.dataSource.type}
          internalApiId={content.dataSource.internalApiId}
          changeScrollEvent={changeScrollEvent}
          identifier={content.componentIdentifier}
          isConnected={isConnected}
          isVPNConfigAccepted={isVPNConfigAccepted}
          isVPNOptional={isVPNOptional}
          onTap={isLibrary ? onTap : onSDUIComponentTap}
          openDeeplink={openDeeplink}
        />
      );
    } else {
      return null;
    }
  };

  const renderImgGrid = content => {
    const isLibrary =
      content?.dataSource?.internalApiId == 'getLibraryRecommends';
    const data = cardGridData[content.componentIdentifier];
    const isImageCardGrid = content.props.layout === 'IMAGE_WITH_TITLE';
    const componetId = content?.componentIdentifier;
    if (data == undefined || data == 'error' || data?.length > 0) {
      const titleAvailable =
        isImageCardGrid && cardGridTitleAndSubtitle[componetId]?.titleAvailable;
      const subTitleAvailable =
        isImageCardGrid &&
        cardGridTitleAndSubtitle[componetId]?.subTitleAvailable;
      const imgGridProps = {
        props: content.props,
        componentType: content.type,
        data: data,
        changeScrollEvent: changeScrollEvent,
        identifier: content.componentIdentifier,
        isConnected: isConnected,
        isVPNConfigAccepted: isVPNConfigAccepted,
        isVPNOptional: isVPNOptional,
        apiType: content.dataSource.type,
        internalApiId: content.dataSource.internalApiId,
        onTap: isLibrary ? onTap : onSDUIComponentTap,
        openDeeplink: openDeeplink,
        openDesc: openDescription,
        ...(titleAvailable && { titleAvailable }),
        ...(subTitleAvailable && { subTitleAvailable }),
      };
      return <ImageGrid {...imgGridProps} />;
    } else {
      return null;
    }
  };

  const getSectionsFromConfig = (config) => {
    try {
      if (!Array.isArray(config)) return [];
      return config.map((item) => ({
        title: item?.props?.componentIdentifier,
        data: [item],
      }));
    } catch (error) {
    }
  };

  const getOnLayoutHandler = useCallback((id) => {
    if (!onLayoutHandlers.current[id]) {
      onLayoutHandlers.current[id] = (e) => {
        const layoutY = e?.nativeEvent?.layout?.y;
        if (layoutY != null) {
          componentPositionsRef.current[id] = layoutY;
        }
      };
    }
    return onLayoutHandlers.current[id];
  }, []);

  const renderItem = useCallback(({ item }) => {
    const ComponentRenderer = componentMapping[item.type];
    if (!ComponentRenderer) return null;
    const id = item.props['componentIdentifier'];
    return (
      <View
        onLayout={getOnLayoutHandler(id)}
        collapsable={true}
        removeClippedSubviews={true}
      >
        {ComponentRenderer(item.props)}
      </View>
    );
  }, [componentMapping, isIndependent, getOnLayoutHandler]);

  return (
    <SafeAreaView>
      <SectionList
        ref={scrollListReftop}
        sections={getSectionsFromConfig(flattened || [])}
        keyExtractor={(item) => item.props?.componentIdentifier}
        renderItem={renderItem}
        scrollEventThrottle={32}
        initialNumToRender={25}
        maxToRenderPerBatch={10}
        windowSize={10}
        removeClippedSubviews={false}
        updateCellsBatchingPeriod={50}
        maintainVisibleContentPosition={{
          minIndexForVisible: 0,
          autoscrollToTopThreshold: 10
        }}
        onScroll={event => {
          scrollValueRef.current = event?.nativeEvent?.contentOffset?.y;
        }}
        onScrollEndDrag={event => {
          scrollYaxisRef.current = event?.nativeEvent?.contentOffset?.y;
        }}
        onMomentumScrollEnd={event => {
          scrollYaxisRef.current = event?.nativeEvent?.contentOffset?.y;
        }}
      />
    </SafeAreaView>
  );
};

export default DynamicViewScreen;

const styles = StyleSheet.create({
  main: {
    flex: 1,
  },
});
