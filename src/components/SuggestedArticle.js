import React, { memo, useState } from "react";
import { Text, View, TouchableOpacity } from "react-native";
import { moderateScale } from "../utils/Scaling";
import { CommonFontStyles } from "../fonts";
import imageJson from "../config/imageJson";
import EStyleSheet from "react-native-extended-stylesheet";
import { Grayscale } from "react-native-color-matrix-image-filters";
import FastImage from "react-native-fast-image";
import { Fade, Placeholder, PlaceholderMedia } from "rn-placeholder";
import Lottie from 'lottie-react-native';
import CustomIcon from "./CustomIcon";

const SuggestedArticle = (props) => {
  const { item, grayOut, length, index } = props;
  const [refreshItem, seTrefreshItem] = useState(false);
  const randomNumber = props.sequelNumber;
  item.imgURL = item.imgURL == null || item.imgURL == undefined || item.imgURL == "" ? imageJson["imageSquare" + randomNumber] : item.imgURL
  function getImage() {
    item.imageLoading = false;
    seTrefreshItem(!refreshItem);
  }
  function onErrorLottie() {
    item.isLottieEnabled = false;
    getImage();
  }
  function successFetchingImage() {
    item.imageLoading = false;
    seTrefreshItem(!refreshItem);
  }

  const imagePlaceHolder = () => (
    <Placeholder Animation={Fade} style={{ position: 'absolute', zIndex: 999, top: 0, bottom: 0, left: 0, right: 0 }}>
      <PlaceholderMedia
        style={{ width: "100%", height: "100%" }}
        color={EStyleSheet.value("$bg02")}
      />
    </Placeholder>
  )

  return (

    <TouchableOpacity activeOpacity={1} onPress={() => { props.onTap[0](item, props.networkDriven, props.componentType, props.identifier, index, randomNumber, props.apiType, props.internalApiId), props.onTap[1]() }} style={[styles.itemView]}>
      <View style={styles.articleCardImageContainer}>
        <Grayscale amount={props.grayOut ? 1 : 0} style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          {item.imageLoading && imagePlaceHolder()}
          {(item.imgType == "json" || item.isLottieEnabled) && typeof item.imgURL != "number" ?
            <View style={styles.lottieImage}>
              <Lottie onAnimationLoaded={() => successFetchingImage()} onAnimationFailure={() => onErrorLottie()} style={[styles.articleCardImage, { opacity: props.opacity }]} source={{ uri: item.imgURL }} autoPlay loop />
            </View>
            :
            <FastImage
              defaultSource={imageJson["imageSquare" + randomNumber]}
              style={[styles.articleCardImage, { opacity: props.opacity }]}
              source={typeof (item.imgURL) === "number" ? item.imgURL : { uri: item.imgURL }}
              resizeMode={FastImage.resizeMode.cover}
              onLoad={() => { successFetchingImage() }}
              onError={() => { getImage() }}
            />
          }
        </Grayscale>
      </View>
      <View style={styles.mainView}>
        <View style={styles.subView}>
          <Text numberOfLines={2} ellipsizeMode='tail' style={[CommonFontStyles.subTitle1_bold, styles.titleStyle]}>{item?.title}</Text>
          {item.description &&
            <View style={[styles.infoStyle]}>
              <TouchableOpacity onPress={() => { props.openDesc(item, props.networkDriven, randomNumber), props.onTap[1]() }} hitSlop={10} activeOpacity={0.5}>
                <CustomIcon size={moderateScale(12, 0.3)} style={styles.contentInfoIcon} name={"icon-info"} />
              </TouchableOpacity>
            </View>
          }
        </View>
        <Text numberOfLines={1} style={[CommonFontStyles.caption_01, styles.urlText]}>{item?.subTitle}</Text>
        <View style={styles.borderContainer}>
          {
            length - 1 != index &&
            <View
              style={styles.stroke}></View>
          }
        </View>
      </View>
    </TouchableOpacity>

  )
}

export default memo(SuggestedArticle)

const styles = EStyleSheet.create({
  imgStyle: {
    width: moderateScale(56),
    height: moderateScale(56),
    marginEnd: moderateScale(14),
    marginBottom: moderateScale(6),
  },
  articleCardImageContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    marginEnd: moderateScale(14),
    marginBottom: moderateScale(6),
    overflow: "hidden",
  },
  articleCardImage: {
    width: moderateScale(56),
    height: moderateScale(56),
    borderRadius: moderateScale(4),
    backgroundColor: '$white',
  },
  lottieImage: {
    width: moderateScale(56),
    height: moderateScale(56),
    borderRadius: moderateScale(4),
    backgroundColor: '$white',
    overflow: 'hidden',
  },
  itemView: {
    flex: 1,
    justifyContent: 'center',
    flexDirection: "row",
  },
  titleStyle: {
    maxWidth: '90%',
    color: "$text4",
  },
  disableText: {
    color: '$text9',
  },
  urlText: {
    fontSize: moderateScale(12),
    color: "$text3",
    paddingTop: moderateScale(4),
  },
  stroke: {
    height: 1,
    backgroundColor: '$stroke2'
  },
  htmlTag: {
    backgroundColor: '$white',
    textAlign: "center",
    position: "absolute",
    bottom: moderateScale(4),
    left: moderateScale(4),
    borderRadius: moderateScale(2),
    paddingHorizontal: moderateScale(2, 0.2),
    paddingVertical: moderateScale(2, 0.2),
    shadowColor: '$shadow1',
    shadowOffset: {
      width: 0,
      height: 3,
    },
    shadowOpacity: 0.27,
    shadowRadius: 4.65,
    elevation: 6,
  },
  htmlText: {
    color: "$tag2",
    fontSize: moderateScale(6, 0.2)
  },
  borderContainer: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  contentInfoIcon: {
    color: "$iconOther",
  },
  mainView: {
    flex: 1,
    justifyContent: 'flex-start'
  },
  subView: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between'
  },
  infoStyle: {
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '$white',
    height: moderateScale(22),
    width: moderateScale(22),
    borderRadius: moderateScale(22) / 2,
    position: 'absolute',
    right: 0,
    top: 0,
    padding: moderateScale(4),
    zIndex: 999,
    shadowColor: "$shadow2",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.23,
    shadowRadius: 2.62,
    elevation: 4,
  },
}
)