import React, { useState } from "react";
import { View, Text, TouchableOpacity, Linking } from 'react-native';
import { ReactNativeModal } from 'react-native-modal';
import EStyleSheet from "react-native-extended-stylesheet";
import { moderateScale } from "../utils/Scaling";
import CustomIcon from "./CustomIcon";
import { CommonFontStyles } from "../fonts";
import AppButton from "./UtilsButton/AppButton";
import Video from 'react-native-video'
import { translate } from "../locales/i18n";
import config from "../config/config";

const ForceUpdate = ({ isVisible, swidth, rightButtonText, leftButtonText, rightButtonCallback, leftButtonCallback, title, list, isChina, videoUrl, onDismiss }) => {
  const [count, setCount] = useState(3)
  const [play, setPlay] = useState(false)

  return (
    <ReactNativeModal
      statusBarTranslucent
      avoidKeyboard={true}
      animationIn="fadeInUp"
      animationOut="fadeOutDown"
      isVisible={isVisible}
      supportedOrientations={['portrait', 'landscape']}
      useNativeDriver={true}
      hideModalContentWhileAnimating={true}
      style={styles.mainContent}
      onModalHide={onDismiss}>
      <View style={[styles.alertContainer, { width: swidth }]}>
        <View style={styles.rowDownloadView}>
          <CustomIcon name="icon-download-line" size={moderateScale(20)} color={EStyleSheet.value("$primary")} />
          <Text style={[CommonFontStyles.subTitle1_bold, styles.downloadText]}>{translate("DOWNLOAD")}</Text>
        </View>
        {
          videoUrl &&
          <>
            <Video
              source={{ uri: videoUrl }}
              paused={play}
              style={styles.backgroundVideo}
              repeat={true}
              setControls={true}
              controls={true}
              fullscreen={false}
              resizeMode={'contain'}
              fullscreenOrientation="portrait"
            />
          </>
        }
        <Text style={[CommonFontStyles.subTitle1_bold, styles.subtitle]}>{title}</Text>

        {list &&
          <View style={listView}>
            {
              list.map((item, index) => {
                return (
                  <>
                    {
                      (list.length > 3 && index < count) &&
                      <View style={[styles.row, { marginVertical: moderateScale(2) }]}>
                        <View style={styles.dots}></View>
                        <Text style={[CommonFontStyles.subTitle2_medium, styles.skipText]}>{item.title}</Text>
                      </View>
                    }
                    {
                      list.length > 3 && count == undefined &&
                      <View style={[styles.row, { marginVertical: moderateScale(2) }]}>
                        <View style={styles.dots}></View>
                        <Text style={[CommonFontStyles.subTitle2_medium, styles.skipText]}>{item.title}</Text>
                      </View>
                    }
                  </>
                )
              })
            }
            {
              list.length > 3 && count == 3 &&
              <TouchableOpacity onPress={() => { setCount(undefined) }}>
                <Text style={[CommonFontStyles.subTitle1_bold, styles.subtitle]}>{translate("READ_MORE")}</Text>
              </TouchableOpacity>
            }
          </View>}
        {
          isChina &&
          <>
            <Text style={[CommonFontStyles.paragraph, styles.content]}>{translate("NEW_VERSION_AVAILABLE_DATA_CHINA")}{'\n'}</Text>
            <Text style={[CommonFontStyles.subTitle1_bold, styles.linkText]} onPress={() => { Linking.openURL(config.MIUIStoreUrl); }}>MIUI app store</Text>
            <Text style={[CommonFontStyles.subTitle1_bold, styles.linkText, { marginTop: moderateScale(10) }]} onPress={() => { Linking.openURL(config.BiaduStoreUrl); }}>Baidu Mobile Assistant</Text>
          </>
        }

        <View style={styles.bottomContainer}>
          {
            leftButtonText &&
            <TouchableOpacity onPress={() => { leftButtonCallback() }}>
              <Text style={[CommonFontStyles.header2_semiBold, styles.skipText, {
                marginEnd: rightButtonCallback && moderateScale(46)
              }]}>{leftButtonText}</Text>
            </TouchableOpacity>}
          {
            rightButtonText &&
            <AppButton onPress={() => { rightButtonCallback() }} title={rightButtonText} textColor={EStyleSheet.value("$white")} width={moderateScale(125)} />
          }
        </View>
        <View>

        </View>
      </View>
    </ReactNativeModal>
  )
}

export default ForceUpdate

const styles = EStyleSheet.create({
  mainContent: {
    flex: 1,
    justifyContent: 'flex-end',
    margin: 0,
  },
  alertContainer: {
    backgroundColor: "$white",
    borderTopLeftRadius: moderateScale(12),
    borderTopRightRadius: moderateScale(12),
    paddingHorizontal: moderateScale(16),
    paddingTop: moderateScale(16),
    paddingBottom: moderateScale(24)
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  rowDownloadView: {
    flexDirection: 'row',
    marginBottom: moderateScale(8),
  },
  listView: {
    marginVertical: moderateScale(8),
    marginHorizontal: moderateScale(6)
  },
  downloadText: {
    color: "$text4",
    marginStart: moderateScale(8),
    marginBottom: moderateScale(8),
  },
  instructionText: {

  },
  linkText: {
    color: "$secondary",
  },
  subtitle: {
    color: "$text1",
    marginTop: moderateScale(8)
  },
  content: {
    color: "$text1",
    marginTop: moderateScale(8)
  },
  dots: {
    backgroundColor: "$text6",
    height: moderateScale(6),
    width: moderateScale(6),
    borderRadius: moderateScale(3),
    marginEnd: moderateScale(8),
    alignSelf: 'center',
    marginTop: moderateScale(4)
  },
  skipText: {
    color: "$text6",
  },
  bottomContainer: {
    justifyContent: 'flex-end',
    marginTop: moderateScale(24),
    flexDirection: "row",
    alignItems: "center"
  },
  backgroundVideo: {
    height: moderateScale(180),
    width: "100%",
    borderRadius: moderateScale(12),
    marginVertical: moderateScale(8)
  },
  playButtonContainer: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0, top: 0,
    backgroundColor: "#00000080",
    height: moderateScale(180),
    borderRadius: moderateScale(12),
    marginVertical: moderateScale(8),
    justifyContent: "center",
    alignItems: "center"
  }
})
