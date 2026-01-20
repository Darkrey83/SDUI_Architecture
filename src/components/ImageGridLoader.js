import React from "react";
import { ScrollView, View } from "react-native";
import { Placeholder, Fade, PlaceholderMedia } from "rn-placeholder";
import EStyleSheet from 'react-native-extended-stylesheet';
import { moderateScale } from '../utils/Scaling';

const ImageGridLoader = (props) => {
  const orientation = props.orientation;
  const type = props.type;
  const data = orientation == 'horizontal' ? [1, 1, 1, 1,] : [1, 1,];
  // console.log("orientation", orientation, type);
  return (
    <ScrollView horizontal={orientation == 'horizontal' ? true : false} style={styles.loaderScrollView}>

            {
        data.map((num, key) =>
        (
          <View key={key} style={[styles.item, orientation == "VERTICAL" ? styles.bottom : null]} >
            {
              <Placeholder
                Left={() => {
                  return (
                    <PlaceholderMedia
                      style={[type == "IMAGE_WITH_TITLE" ? styles.bannerImgTxtView : styles.bannerImgView, orientation == "horizontal" ? styles.horizontal : styles.vertical]}
                      color={EStyleSheet.value("$bg02")}
                    />
                  )
                }}
                Animation={Fade}>
              </Placeholder>
            }
          </View>
        ))
      }
    </ScrollView>
  );
};

const styles = EStyleSheet.create({
  item: {
    backgroundColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
    // marginEnd: moderateScale(4),
  },
  bannerImgView: {
    borderRadius: moderateScale(4),
    width: moderateScale(268),
    height: moderateScale(138),
  },
  loaderScrollView: {
    height: "100%",
    marginBottom: 8
  },
  bannerImgTxtView: {
    width: moderateScale(146),
    height: moderateScale(196),
    borderRadius: moderateScale(4),
  },
  horizontal: {
    marginEnd: moderateScale(12),
  },
  vertical: {
    marginBottom: moderateScale(4)
  },
  bottom: {
    marginBottom: moderateScale(16),
  }
});

export default ImageGridLoader;