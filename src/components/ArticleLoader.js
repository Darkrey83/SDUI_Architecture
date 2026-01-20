import React from "react";
import { ScrollView, View } from "react-native";
import { Placeholder, Fade, PlaceholderLine, PlaceholderMedia } from "rn-placeholder";
import EStyleSheet from 'react-native-extended-stylesheet';
import { moderateScale } from '../utils/Scaling';

const ArticleLoader = ({ isCard, isCollectionTab }) => {
  return (
    <ScrollView style={styles.loaderScrollView}>
      {
        [1, 2, 3, 4, 5].map((num, key) =>
        (
          isCollectionTab ?
            <View key={key} style={styles.loaderView}>
              {
                <Placeholder
                  Left={() => {
                    return (
                      !isCard ?
                        <PlaceholderMedia
                          style={styles.loaderMediaView}
                          color={EStyleSheet.value("$bg03")}
                          size={moderateScale(60)}
                        ></PlaceholderMedia> : null
                    )
                  }}
                  Animation={Fade}>
                  {
                    isCard &&

                    <PlaceholderMedia
                      color={EStyleSheet.value("$bg03")}
                      style={{
                        borderRadius: moderateScale(4),
                        width: "100%",
                        height: moderateScale(120),
                        marginBottom: moderateScale(14)
                      }}

                    ></PlaceholderMedia>

                  }
                  <PlaceholderLine
                    color={EStyleSheet.value("$bg03")}
                    width={30}
                    height={10}
                  >
                  </PlaceholderLine>
                  <PlaceholderLine
                    color={EStyleSheet.value("$bg03")}
                    width={100}
                    height={13}
                  >
                  </PlaceholderLine>
                  <PlaceholderLine
                    color={EStyleSheet.value("$bg03")}
                    width={50}
                    height={11}
                  >
                  </PlaceholderLine>
                </Placeholder>
              }
            </View>
            :
            <View key={key} style={styles.loaderView}>
              {
                <Placeholder
                  Left={() => {
                    return (
                      <PlaceholderMedia
                        style={styles.loaderMediaView}
                        color={EStyleSheet.value("$bg03")}
                        size={isCard ? moderateScale(100) : moderateScale(60)}
                      ></PlaceholderMedia>
                    )
                  }}
                  Animation={Fade}>
                  <PlaceholderLine
                    color={EStyleSheet.value("$bg03")}
                    width={30}
                    height={10}
                  >
                  </PlaceholderLine>
                  <PlaceholderLine
                    color={EStyleSheet.value("$bg03")}
                    width={100}
                    height={13}
                  >
                  </PlaceholderLine>
                  <PlaceholderLine
                    color={EStyleSheet.value("$bg03")}
                    width={50}
                    height={11}
                  >
                  </PlaceholderLine>
                </Placeholder>
              }
            </View>
        ))
      }
    </ScrollView>
  );
};

const styles = EStyleSheet.create({
  loaderImageView: {
    alignItems: 'flex-end',
    width: moderateScale(70, 0.2)
  },
  loaderMediaView: {
    marginLeft: 8,
    marginEnd: moderateScale(10)
  },
  loaderScrollView: {
    height: "100%",
    marginTop: 16,
    paddingHorizontal: 16
  },
  loaderView: {
    marginBottom: 24
  }
});

export default ArticleLoader;