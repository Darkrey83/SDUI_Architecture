import React, { useState } from "react"
import { Linking, Platform, Text } from "react-native"
import { CommonFontStyles } from "../fonts"
import EStyleSheet from "react-native-extended-stylesheet"
import { moderateScale } from "../utils/Scaling"
import PropTypes from 'prop-types';
import { SafeAreaView } from "react-native-safe-area-context"
import { useNavigation } from "@react-navigation/native"
import screenNames from "../config/screenNames"
import { useWindowDimensions } from 'react-native';
import RenderHtml from 'react-native-render-html';
import FastImage from "react-native-fast-image"


const InstituteAnnounctment = ({ data, announcHeight, props }) => {
  const MemoizedRenderHtml = React.memo(RenderHtml);
  const { width } = useWindowDimensions();
  const [image, setImage] = useState(true);
  const navigation = useNavigation();
  const socialMediaLinks = [
    'whatsapp.com',
    'telegram.org',
    'instagram.com',
    'zoom.us',
    'meet.google.com',
    'facebook.com'
  ];
  function onPress(event, url, htmlAttribs, target) {
    if (url) {
      // Check if the URL contains any of the specified social media links
      const isSocialMediaLink = socialMediaLinks.some((link) => url.includes(link));
      if (isSocialMediaLink) {
        Linking.openURL(url)
      } else {
        navigation.navigate('SimpleBrowserView', { "url": url, "refScreen": screenNames.Login });
      }
    }
  }

  const source = {
    html: props?.HTMLString ? props.HTMLString : ""
  };

  const renderersProps = {
    a: {
      onPress: onPress
    }
  };

  const setImageStatus = () => {
    setImage(false)
  }

  if (data) {
    return (
      <SafeAreaView onLayout={(e) => announcHeight(e?.nativeEvent?.layout?.height)}
        style={[styles.mainView, props?.backgroundColor && { backgroundColor: props.backgroundColor }]} edges={['bottom']}>
        {data?.imgURL && image &&
          <FastImage
            style={[props?.imageWidth && { width: moderateScale(props.imageWidth, 0.3) }, props?.imageHeight && { height: moderateScale(props.imageHeight, 0.3) }, { alignSelf: props?.imagePosition == "left" ? "flex-start" : props?.imagePosition == "right" ? "flex-end" : "center", marginBottom: moderateScale(10, 0.3) }]}
            source={{ uri: data.imgURL }}
            resizeMode={FastImage.resizeMode.cover}
            onError={() => { setImageStatus() }}
          />
        }
        {data.title && !props?.HTMLString &&
          <Text style={[CommonFontStyles.header2_semiBold, styles.title]}>
            {data.title}
          </Text>
        }
        {data.description && !props?.HTMLString &&
          <Text style={[CommonFontStyles.body2, styles.description]} >
            {data.description}
          </Text>
        }
        {props?.HTMLString &&
          <MemoizedRenderHtml
            contentWidth={width}
            source={source}
            renderersProps={renderersProps}
          />
        }
      </SafeAreaView>
    )
  } else {
    return null
  }
}

export default InstituteAnnounctment

const styles = EStyleSheet.create({
  mainView: {
    position: "absolute",
    bottom: 0,
    backgroundColor: "$secondary",
    borderTopRightRadius: 12,
    borderTopLeftRadius: 12,
    zIndex: 1,
    paddingHorizontal: moderateScale(16, 0.3),
    paddingTop: moderateScale(12, 0.3),
    paddingBottom: Platform.OS == 'android' ? moderateScale(12, .3) : 0,
    width: "100%"
  },
  title: {
    color: "$white",
    paddingBottom: moderateScale(10, 0.3),
    fontSize: moderateScale(14, 0.4),
  },
  description: {
    color: "$white",
    paddingBottom: moderateScale(4, 0.3),
    fontSize: moderateScale(13, 0.4),
    lineHeight: moderateScale(14)
  }
})

InstituteAnnounctment.propTypes = {
  title: PropTypes.string,
  description: PropTypes.string,
}