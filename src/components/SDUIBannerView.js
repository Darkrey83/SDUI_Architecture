import React, { useState, useRef, memo } from 'react';
import { View, TouchableOpacity, useWindowDimensions, Text, Animated } from 'react-native';
import styles from '../styles/BannerView'
import LinearGradient from 'react-native-linear-gradient';
import { translate } from '../locales/i18n';
import EStyleSheet from 'react-native-extended-stylesheet';
import { CommonFontStyles } from '../fonts';
import { Fade, Placeholder, PlaceholderMedia } from 'rn-placeholder';
import { moderateScale } from '../utils/Scaling';
import * as varProvider from '../utils/VarProvider';
import * as apiProvider from '../utils/ApiProvider';
import FastImage from 'react-native-fast-image';
import imageJson from '../config/imageJson';
import CustomIcon from './CustomIcon';
import { Grayscale } from 'react-native-color-matrix-image-filters';
import { useFocusEffect } from '@react-navigation/native';
import { useOrientationChange } from 'react-native-orientation-locker';

var imageindex = 0
const SDUIBannerView = ({ props, data, isConnected, isVPNConfigAccepted, isVPNOptional, componentType, identifier, onExplore, onClick, apiType, internalApiId }) => {
  const interval = props.interval ? props.interval * 1000 : 5000;
  const loop = props.loop ? props.loop : false;
  const userApproval = props.userApproval == undefined ? true : props.userApproval;
  const showError = varProvider.loginFlag ? (data == "error" || (userApproval && varProvider.currentUserStatus != "APPROVED") || data?.length == 0) : false;
  useFocusEffect(
    React.useCallback(() => {
      if (loop) {
        let index = 0
        if (!showError && data?.length > 1 && carouselRef?.current) {
          carouselRef.current.scrollToIndex({ index: 0, animated: true });
          const intervalId = setInterval(() => {
            try {
              if (data?.length > 1 && carouselRef.current) {
                if (index + 1 == data?.length) {
                  index = 0;
                } else {
                  index = index + 1;
                }
                carouselRef.current.scrollToIndex({ index: index, animated: true });
              }
            } catch (err) {
            }
          }, interval);
          return () => clearInterval(intervalId);
        }
      }
    }, [data?.length, showError])
  );

  const networkDriven = props.networkDriven == undefined ? true : props.networkDriven;
  const layout = props.layout ? props.layout : "CONTENT_WITH_IMAGE"
  const isClickable = props.isClickable ? false : true
  const isCallToAction = props.isCallToAction ? true : false;
  const { width } = useWindowDimensions();
  const carouselRef = useRef(null);
  const [refreshItem, seTrefreshItem] = useState(false)
  const language = apiProvider.getLocales();
  const headerTitle = (props?.['headerTitle'] ? props?.['headerTitle'] : '');
  const title = headerTitle[language] ? headerTitle[language] : headerTitle['en'];

  const handleOrientationChange = React.useCallback(() => {
    if (!showError && data?.length > 1 && carouselRef?.current) {
      const animated = true;
      const index = 0;
      carouselRef?.current?.scrollToIndex({
        index,
        animated,
      });
    }
  }, []);

  useOrientationChange(handleOrientationChange);

  const _renderEmptyItem = () => {
    return (
      <View style={styles._renderItemMarginView}>
        <Placeholder Animation={showError ? null : Fade}>
          <View style={[showError && { justifyContent: 'center' }]}>
            {showError &&
              <View style={styles._renderItemView}>
                <CustomIcon style={styles._renderEmptyIconView} name={varProvider.currentUserStatus != "APPROVED" ? "icon-lock-line" : "icon-error-line"} />
                <Text style={[{ width: moderateScale(width - 64), textAlign: 'center' }, CommonFontStyles.subTitle1_bold]}>{selectErrorText()}</Text>
              </View>
            }
            <PlaceholderMedia
              color={EStyleSheet.value("$bg02")}
              style={{
                height: moderateScale(110),
                borderRadius: moderateScale(4),
                width: width - moderateScale(32)
              }}
            ></PlaceholderMedia>
          </View>
        </Placeholder>
      </View>
    )
  }

  const _renderItem = ({ item, index }) => {
    if (data.length > 0) {
      if (index % 20 == 0) {
        imageindex = 1
      } else {
        imageindex++;
      }
    }
    const randomNumber = imageindex;
    item.imgURL = item.imgURL == null || item.imgURL == undefined || item.imgURL == "" ? imageJson[layout == "CONTENT_WITH_IMAGE" ? "imageSquare" + randomNumber : "imageRectangleHorizontal" + randomNumber] : item.imgURL

    function getImage() {
      item.imgURL = imageJson[layout == "CONTENT_WITH_IMAGE" ? "imageSquare" + randomNumber : "imageRectangleHorizontal" + randomNumber]
      seTrefreshItem(!refreshItem);
    }

    function successFetchingImage() {
      item.imageLoading = false;
      seTrefreshItem(!refreshItem);
    }

    const imagePlaceHolder = () => (
      <Placeholder Animation={Fade} style={[styles.imagePlaceHolderStyle, layout == 'CONTENT_WITH_IMAGE' && { padding: moderateScale(10) }]}>
        <PlaceholderMedia
          style={styles.imagePlaceHolderSubStyle}
          color={EStyleSheet.value("$bg02")}
        />
      </Placeholder>
    )

    function checkifGrayout() {
      if ((!varProvider.loginFlag) || ((!userApproval || varProvider.currentUserStatus == "APPROVED") && isConnected)) {
        if (!networkDriven || isVPNConfigAccepted || isVPNOptional) {
          return false
        } else {
          return true
        }
      } else {
        return true
      }
    }

    const shouldGrayOut = checkifGrayout();
    return (
      <>
        {layout == 'CONTENT_WITH_IMAGE' &&
          <View style={[styles.parentView, { width: width }]}>
            <TouchableOpacity activeOpacity={1} disabled={isClickable} onPress={() => { item.url && onClick(item, networkDriven, componentType, identifier, index, apiType, internalApiId) }} style={[styles.mainView, { width: width - moderateScale(32) }]}>
              <View style={styles.leftView}>
                <View style={styles.leftSecondaryView}>
                  <View style={styles.leftSubSecondaryView}>
                    <Text style={[CommonFontStyles.body1, styles.textTitle]} numberOfLines={item.description ? 2 : 4}>{item.title}</Text>
                    <Text style={[CommonFontStyles.body1, styles.textdesc]} numberOfLines={2}>{item.description}</Text>
                  </View>

                </View>
                {isCallToAction &&
                  <View style={[styles.rowCenter, styles.btnMargin]}>
                    <TouchableOpacity onPress={() => onExplore(item)} >
                      <Text style={[CommonFontStyles.body2, styles.viewDetailBtn]}>{translate("EXPLORE")}</Text>
                    </TouchableOpacity>
                  </View>
                }
              </View>
              <View style={styles.rightView}>
                <Grayscale amount={shouldGrayOut ? 1 : 0} >
                  <View style={{ flex: 1 }}>
                    {item.imageLoading && imagePlaceHolder()}

                    <FastImage
                      style={[styles.imgBgView, , styles.imgStyle, { opacity: shouldGrayOut ? 0.5 : 1 }]}
                      source={typeof (item.imgURL) === "number" ? item.imgURL : { uri: item.imgURL }}
                      resizeMode={FastImage.resizeMode.cover}
                      onLoad={() => successFetchingImage()}
                      onError={() => getImage()}
                    />
                  </View>
                </Grayscale>
              </View>
            </TouchableOpacity>
          </View>
        }
        {layout == 'IMAGE_ONLY' &&
          <View style={[styles.parentView, { width: width }]}>
            <TouchableOpacity activeOpacity={1} disabled={isClickable}
              onPress={() => { item.url && onClick(item, networkDriven, componentType, identifier, index, apiType, internalApiId) }}
              style={[styles.mainView, { width: width - moderateScale(32) }]}>
              <Grayscale amount={shouldGrayOut ? 1 : 0} style={{ flex: 1 }}>
                {item.imageLoading && imagePlaceHolder()}
                <FastImage
                  style={[styles.imgFullView, { opacity: shouldGrayOut ? 0.5 : 1 }]}
                  source={typeof (item.imgURL) === "number" ? item.imgURL : { uri: item.imgURL }}
                  resizeMode={FastImage.resizeMode.cover}
                  onLoad={() => successFetchingImage()}
                  onError={() => getImage()}
                />
              </Grayscale>
            </TouchableOpacity>
          </View>
        }
        {layout == 'CONTENT_OVER_IMAGE' &&
          <View style={[styles.parentView, { width: width }]}>
            <TouchableOpacity activeOpacity={1} disabled={isClickable} onPress={() => { item.url && onClick(item, networkDriven, componentType, identifier, index, apiType, internalApiId) }} style={[styles.mainView, { width: width - moderateScale(32) }]}>
              <View style={styles.rightFullView}>
                <Grayscale amount={shouldGrayOut ? 1 : 0} style={{ position: 'absolute', top: 0, bottom: 0, left: 0, right: 0 }}>
                  {item.imageLoading && imagePlaceHolder()}
                  <FastImage
                    style={[styles.imgFullView, { position: "absolute", top: 0, bottom: 0, left: 0, right: 0, opacity: shouldGrayOut ? 0.5 : 1 }]}
                    source={typeof (item.imgURL) === "number" ? item.imgURL : { uri: item.imgURL }}
                    resizeMode={FastImage.resizeMode.cover}
                    onLoad={() => successFetchingImage()}
                    onError={() => getImage()}
                  />
                </Grayscale>
                <View style={styles.leftSecondaryView}>
                  <View style={styles.leftSubSecondaryView}>
                    <Text style={[CommonFontStyles.body1, styles.bannerTextTitle]} numberOfLines={item.description ? 2 : 4}>{item.title}</Text>
                    <Text style={[CommonFontStyles.body1, styles.bannerTextdesc]} numberOfLines={3}>{item.description}</Text>
                  </View>
                  {isCallToAction &&
                    <View style={[styles.rowCenter, styles.btnMargin, { zIndex: 999, marginHorizontal: moderateScale(0) }]}>
                      <TouchableOpacity onPress={() => onExplore(item)}>
                        <Text style={styles.exploreBtn}>{translate("EXPLORE")}</Text>
                      </TouchableOpacity>
                    </View>
                  }
                </View>

                {/* Overlay LinearGradient */}
                <LinearGradient
                  style={styles.OverlayView}
                  colors={['rgba(0, 0, 0, 0.5)', 'transparent']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                />
              </View>
            </TouchableOpacity>
          </View>
        }
      </>
    )
  }

  const Dots = (data, dotPosition) => {
    return (
      <Animated.View style={{
        flexDirection: 'row',
        paddingTop: moderateScale(4),
      }}>
        {data?.map((item, index) => {
          const opacity = dotPosition.interpolate({
            inputRange: [index - 1, index, index + 1],
            outputRange: [0.2, 1, 0.2],
            extrapolate: "clamp"
          });

          return (
            <Animated.View
              key={index}
              style={[styles.dotPositionView, { opacity: opacity }]}
            />
          );
        })}
      </Animated.View>
    )
  }

  const selectErrorText = () => {
    if (!isConnected) {
      return translate("PLEASE_CONNECT")
    } else if (varProvider.currentUserStatus == "ARCHIVED") {
      return translate("ACCOUNT_DELETED")
    } else if (varProvider.currentUserStatus != "APPROVED") {
      return translate("SDUI_ERRO_USER_STATUS")
    } else if (data == "error") {
      return translate("SDUI_ERRO_ERR")
    } else {
      return translate("SDUI_ERRO_NODATA")
    }
  }

  const scrollX = useRef(new Animated.Value(0)).current;
  const dotPosition = Animated.divide(scrollX, width);
  return (
    <View View style={[styles.carouselView, showError && { opacity: 0.3 }]}>
      {headerTitle && title &&
        <View style={{ paddingBottom: moderateScale(16), width: width, paddingHorizontal: moderateScale(16) }}>
          <Text numberOfLines={1} style={[CommonFontStyles.header1_bold, networkDriven ? ((isConnected && (isVPNConfigAccepted || isVPNOptional)) ? styles.moreText : styles.diableText) : styles.moreText]}>{title}</Text>
        </View>
      }

      <Animated.FlatList
        showsHorizontalScrollIndicator={false}
        ref={carouselRef}
        horizontal={true}
        data={showError ? [] : data}
        ListEmptyComponent={_renderEmptyItem}
        renderItem={_renderItem}
        pagingEnabled={true}
        disableIntervalMomentum={true}
        decelerationRate={"fast"}
        extraData={props}
        keyExtractor={(item) => item.id}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { x: scrollX } } }],
          { useNativeDriver: true }
        )} />

      {data && !showError && data?.length > 1 && Dots(data, dotPosition)}
    </View>
  )
}
export default memo(SDUIBannerView);