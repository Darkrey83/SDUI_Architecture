import React, { useRef } from 'react';
import { View, useWindowDimensions, Text, Animated, Dimensions, Image } from 'react-native';
import EStyleSheet from 'react-native-extended-stylesheet';
import { CommonFontStyles } from '../../fonts';
import { moderateScale } from '../../utils/Scaling';
import imageJson from '../../config/imageJson';
import { translate } from '../../locales/i18n';
const swidth = Dimensions.get('window').width;

const BannerWebHook = (props) => {
  const { width } = useWindowDimensions();
  const carouselRef = useRef(null);
  const scrollX = useRef(new Animated.Value(0)).current;
  const dotPosition = Animated.divide(scrollX, width);
  const renderImg = (item) => {
    let image;
    if (item?.status === "BLOCKED") {
      image = imageJson.mem_blocked
    } else {
      image = imageJson.mem_warning
    }
    return image;
  }

  const _renderItem = ({ item, index }) => {
    return (
      <>
        {
          <View style={[styles.userStatusWarningBoxView, {
            backgroundColor: EStyleSheet.value('$white'),
            borderColor: item?.status === "BLOCKED" ? EStyleSheet.value('$statusBorderBlock') :
              EStyleSheet.value('$statusBorderWarn'), borderWidth: 0.5
          }]}>
            <View style={styles.flex}>
              <Text style={[CommonFontStyles.header1_bold_nav, styles.title, {
                color:
                  item?.status === "BLOCKED" ? EStyleSheet.value('$statusBorderBlock') :
                    EStyleSheet.value('$statusBorderWarn')
              }]}>{item?.status === "BLOCKED" ? translate("BROWSERVIEW_ALERT") : translate("WEBHOOK_WARNING")}</Text>
              <Text
                ellipsizeMode='tail'
                style={[CommonFontStyles.subTitle2_medium, styles.warningTitle, styles.marginTop]}>{item?.showCustomMessage}</Text>
            </View>
            <Image source={renderImg(item)} resizeMode='contain' style={styles.memImg} />
          </View>
        }
      </>
    )
  }

  const Dots = (data, dotPosition) => {
    return (
      <Animated.View style={styles.dotMainView}>
        {data.map((item, index) => {
          const opacity = dotPosition.interpolate({
            inputRange: [index - 1, index, index + 1],
            outputRange: [0.2, 1, 0.2],
            extrapolate: "clamp"
          });
          return (
            <Animated.View
              style={[styles.dotView, { opacity: opacity }]}
            />
          );
        })}
      </Animated.View>
    )
  }

  return (
    <View View style={styles.carouselView}>
      <Animated.FlatList
        keyExtractor={(item) => item?.type?.toString()}
        key={props.notificationList}
        showsHorizontalScrollIndicator={false}
        ref={carouselRef}
        horizontal={true}
        data={props.notificationList}
        renderItem={_renderItem}
        pagingEnabled={true}
        disableIntervalMomentum={true}
        decelerationRate={"fast"}
        contentContainerStyle={{ paddingHorizontal: moderateScale(8) }}
        snapToInterval={width - moderateScale(16)}
        extraData={props.extraData}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { x: scrollX } } }],
          { useNativeDriver: true }
        )} />

      {props.notificationList?.length > 1 && Dots(props.notificationList, dotPosition)}
    </View>
  )
}
export default BannerWebHook;

const styles = EStyleSheet.create({
  carouselView: {
    paddingBottom: moderateScale(4),
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: moderateScale(18)
  },
  userStatusWarningBoxView: {
    flexDirection: 'row',
    justifyContent: 'center',
    overflow: 'hidden',
    borderRadius: moderateScale(4),
    paddingHorizontal: moderateScale(16),
    paddingVertical: moderateScale(16),
    marginBottom: moderateScale(2),
    marginHorizontal: moderateScale(8),
    width: swidth - moderateScale(32),
  },
  flex: {
    flex: 1,
  },
  warningTitle: {
    color: '$text3',
    fontSize: moderateScale(14, 0.3)
  },
  primary: {
    color: '$text3',
    fontSize: moderateScale(12),
  },
  memImg: {
    height: moderateScale(122),
    width: moderateScale(122),
  },
  title: {
    color: "$secondary",
    fontSize: moderateScale(16)
  },
  marginTop: {
    marginTop: moderateScale(8)
  },
  dotMainView: {
    flexDirection: 'row',
    paddingTop: moderateScale(4),
  },
  dotView: {
    borderRadius: 5,
    marginHorizontal: 2,
    height: 6,
    width: 6,
    backgroundColor: '$primary'
  }
});
