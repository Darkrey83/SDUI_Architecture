import React, { useEffect, useState } from "react";
import { Dimensions, LayoutAnimation, Platform, StatusBar, Text, TouchableOpacity, View } from "react-native";
import { Grayscale } from "react-native-color-matrix-image-filters";
import DeviceInfo from "react-native-device-info";
import FastImage from "react-native-fast-image";
import { CommonFontStyles } from "../../fonts";
import { translate } from "../../locales/i18n";
import { moderateScale } from "../../utils/Scaling";
import * as apiProvider from "../../utils/ApiProvider";
import { styles } from "./styles";
import CustomIcon from "../CustomIcon";
import { getStatusBarHeight } from "../IPhoneXHelper";
import EStyleSheet from "react-native-extended-stylesheet";
import { ScrollView } from 'react-native-gesture-handler';
import { Fade, Placeholder, PlaceholderLine } from "rn-placeholder";
import OnBoardingGuide, { mixColors } from "../OnBoardingGuide";
import Tooltip from 'react-native-walkthrough-tooltip';
import * as setProvider from '../../utils/SetProvider';
import screenNames from "../../config/screenNames";
import * as varProvider from '../../utils/VarProvider';

const totalViewHeight = Platform.OS == "ios" ? Dimensions.get('window').height : Dimensions.get('screen').height;
const bottomTabHeight = moderateScale(60);
const headerHeignt = DeviceInfo.hasDynamicIsland() ?
  moderateScale(44) + moderateScale(20) + moderateScale(47) :
  Platform.OS == "android" ? StatusBar.currentHeight + moderateScale(44) + moderateScale(30) :
    getStatusBarHeight() + moderateScale(44) + moderateScale(46)
  ;
const Bookmark = ({ onTap,
  isConnected,
  userBookmarkList,
  changeScrollEvent,
  opendeleteBookmarkModal,
  onFocus,
  identifier,
  content,
  isLoading,
  showBookmarkOnboarding,
  callBacktoDissmiss,
  scrollY,
  scrollYaxis,
  openBrowserSearch
}) => {
  const [isExpandable, setIsExpandable] = useState(false)
  const [libraryHeight, setLibraryHeight] = useState(undefined)
  const language = apiProvider.getLocales();
  const [showPopOver, setshowPopOver] = useState(false)
  const headerTitle = (content?.['headerTitle'] ? content['headerTitle'] : '');
  const title = headerTitle[language] ? headerTitle[language] : headerTitle['en'];

  useEffect(() => {
    if (showBookmarkOnboarding) {
      setshowPopOver(true)
    } else {
      if (showPopOver) {
        setshowPopOver(false)
      }
    }
  }, [showBookmarkOnboarding])

  const handleToggleExpand = () => {
    if (!isExpandable) {
      var value = totalViewHeight - headerHeignt - bottomTabHeight;
      setLibraryHeight(value);
      changeScrollEvent(false, identifier, true);
      setIsExpandable(true);
      let dismissObj = {
        screenName: screenNames.Home,
        fromAutoDismiss: true
      }
      setProvider.onBoardingGuideShown("showSavedBookmarkList", dismissObj)
    } else {
      setLibraryHeight(undefined);
      setIsExpandable(false);
      changeScrollEvent(true, identifier, true);
    }
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
  };

  const handleDismissTooltip = () => {
    setshowPopOver(false);
    if (Platform.OS == "android") {
      callBacktoDissmiss("showSavedBookmarkList")
    }
  };

  const renderPlaceholders = () => {
    return Array.from({ length: 6 }, (_, index) => (
      <View style={styles.placeholderSubView} key={index}>
        <Placeholder Animation={Fade}>
          <PlaceholderLine height={moderateScale(38)} />
        </Placeholder>
      </View>
    ));
  };

  return (
    <>
      <View style={styles.mainPaddingBottom}>
        <View style={styles.rowPaddingbrow}>
          <View style={styles.row}>
            <Tooltip
              topAdjustment={Platform.OS === 'android' ? -StatusBar.currentHeight : 0}
              isVisible={showPopOver}
              useReactNativeModal={true}
              animationType
              showChildInTooltip={false}
              disableShadow={true}
              backgroundColor="transparent"
              closeOnBackgroundInteraction={false}
              onDismiss={() => callBacktoDissmiss("showSavedBookmarkList")}
              closeOnContentInteraction={true}
              contentStyle={{
                padding: 0, borderRadius: moderateScale(12),
                width: Dimensions.get('window').width - 16,
                left: -16,
                backgroundColor: mixColors(EStyleSheet.value("$secondary"), "#00000010", 0.5),
              }}

              childContentSpacing={6}
              arrowSize={styles.arrowSizeStyle}
              content={
                <OnBoardingGuide onClick={() => { }}
                  title={translate("BOOKMARK_TITLE_GUIDE")}
                  subtitle={translate("BOOKMARK_DES_GUIDE")}
                  iconName={"icon-bookmark-line"} />
              }
              placement={(scrollY > 160 && (scrollY - headerHeignt - moderateScale(40)) > scrollYaxis) ? "top" : "bottom"}
              onClose={handleDismissTooltip}>
              <View>
                <Text numberOfLines={1} style={[CommonFontStyles.header1_bold, styles.bookmarkText]}>{title}</Text>
              </View>
            </Tooltip>
          </View>

          <TouchableOpacity hitSlop={styles.hitSlop} style={styles.center} onPress={handleToggleExpand}>
            <Text style={[CommonFontStyles.header3_regular, styles.moreText]}>{isExpandable ? translate("HIDE") : translate("SHOW")}</Text>
          </TouchableOpacity>

        </View>
        {<View style={styles.flex}>
          {userBookmarkList?.length <= 1 && isLoading ?
            <View style={[styles.placeholderMainView]}>
              {renderPlaceholders()}
            </View>
            :
            <ScrollView
              horizontal={!isExpandable ? true : false}
              contentContainerStyle={{ paddingEnd: !isExpandable ? moderateScale(40) : 0, paddingBottom: isExpandable ? moderateScale(120) : 0 }}
              style={{ flex: 1, paddingStart: !isExpandable ? moderateScale(16) : 0, height: libraryHeight }}
              showsHorizontalScrollIndicator={false}>
              <View style={{ flexDirection: !isExpandable ? "row" : "column" }}>
                {isExpandable && userBookmarkList?.find(e => e.title === translate("ADD")) &&
                  <TouchableOpacity key={"add1"} onPress={() => {
                    if (varProvider.isDefaultSearchActive) {
                      openBrowserSearch()
                    } else {
                      onFocus()
                    }
                  }} style={styles.addBookmarkFullView}>
                    <View style={styles.shadowIcon}>
                      <CustomIcon name="icon-add-circle-fill" size={moderateScale(28)} color={EStyleSheet.value('$primary')} />
                    </View>
                    <Text style={[CommonFontStyles.subTitle1_bold, styles.addbookmarkText]}>{translate('ADD_BOOKMARKS')}</Text>
                  </TouchableOpacity>}
                {userBookmarkList?.length > 1 ?
                  userBookmarkList?.map((item, key) => {
                    return (
                      !isExpandable ?
                        <View key={item.id} style={styles.horizontalBookmarkStyle}>
                          {item.faviconPath != "" ?
                            item.title != translate("ADD") &&
                            <Grayscale amount={isConnected ? 0 : 1}>
                              <TouchableOpacity activeOpacity={0.8} onPress={() => onTap(item)} style={[styles.bookImgSqrStyle, { borderRadius: 4, opacity: isConnected ? 1 : 0.5 }]}>
                                <FastImage
                                  style={styles.bookMarkImg}
                                  source={{ uri: item.faviconPath }}
                                  resizeMode={FastImage.resizeMode.contain} />
                              </TouchableOpacity>
                            </Grayscale> :

                            <TouchableOpacity activeOpacity={0.8} onPress={() => onTap(item)} style={styles.bookImgSqrStyle}>
                              <Text style={[CommonFontStyles.subTitle2_medium, styles.initialsTxt]}>{item.initials}</Text>
                            </TouchableOpacity>}
                          {item.title == translate("ADD") &&
                            <TouchableOpacity onPress={() => {
                              if (varProvider.isDefaultSearchActive) {
                                openBrowserSearch()
                              } else {
                                onFocus()
                              }
                            }} activeOpacity={0.8} style={styles.shadowIcon}>
                              <CustomIcon name="icon-add-circle-fill" size={moderateScale(34)} color={EStyleSheet.value('$primary')} />
                            </TouchableOpacity>}
                        </View> :
                        <View key={item.id} style={styles.fullView}>
                          {item.title != translate("ADD") &&
                            <Grayscale amount={isConnected ? 0 : 1}>
                              <TouchableOpacity onPress={() => onTap(item)} activeOpacity={0.8} style={styles.bookMainView}>
                                {item.faviconPath != "" ?
                                  <View style={[styles.bookImgRoundStyle, { opacity: isConnected ? 1 : 0.5 }]}>
                                    <FastImage
                                      style={styles.fullBookImg}
                                      source={{ uri: item.faviconPath }}
                                      resizeMode={FastImage.resizeMode.contain} />
                                  </View> :
                                  <TouchableOpacity activeOpacity={0.8} onPress={() => onTap(item)} style={styles.bookImgRoundStyle}>
                                    <Text style={[CommonFontStyles.subTitle2_medium, styles.initialsTxt]}>{item.initials}</Text>
                                  </TouchableOpacity>}

                                <View style={styles.itemTitleView}>
                                  <Text style={[CommonFontStyles.subTitle1_bold, styles.itemTitleText]}>{item.title}</Text>
                                  <Text numberOfLines={1} style={[CommonFontStyles.caption_01, styles.itemTitleTextsmall]}>{item.url}</Text>
                                </View>
                                <TouchableOpacity hitSlop={styles.hitSlop} onPress={() => { opendeleteBookmarkModal(item) }} style={{ justifyContent: 'center' }}>
                                  <CustomIcon name="icon-delete-line" color={EStyleSheet.value('$iconOther')} size={moderateScale(16)} />
                                </TouchableOpacity>
                              </TouchableOpacity>
                            </Grayscale>}
                        </View>
                    );
                  })
                  :
                  !isExpandable && userBookmarkList?.find(e => e.title === translate("ADD")) && !isLoading &&
                  <TouchableOpacity key={"add"} onPress={() => {
                    if (varProvider.isDefaultSearchActive) {
                      openBrowserSearch()
                    } else {
                      onFocus()
                    }
                  }
                  }
                    activeOpacity={0.8}
                    style={styles.addBookmarkContainer}>
                    <View style={styles.addBookmarkTextContainer}>
                      <Text style={[CommonFontStyles.header2_semiBold, { color: EStyleSheet.value('$text3'), alignSelf: 'center' }]}>{translate('YOU_DONT_HAVE_ANY_BOOKMARK_YET')}</Text>
                    </View>
                    <View style={styles.shadowIconEmpty}>
                      <CustomIcon name="icon-add-circle-fill" size={moderateScale(32)} color={EStyleSheet.value('$primary')} />
                    </View>
                  </TouchableOpacity>}
              </View>
            </ScrollView>}
        </View>}
      </View ></>
  )
}

export default React.memo(Bookmark, (prevProps, nextProps) => {
  // Memoize props to avoid re-renders if props haven't changed
  return (
    prevProps.isLoading === nextProps.isLoading &&
    prevProps.userBookmarkList === nextProps.userBookmarkList &&
    prevProps.isConnected === nextProps.isConnected &&
    prevProps.showBookmarkOnboarding === nextProps.showBookmarkOnboarding
  );
});