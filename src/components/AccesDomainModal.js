import React, { useEffect } from "react";
import { useState } from "react";
import { Text, View, TouchableOpacity, Pressable, Animated, useWindowDimensions, Image } from 'react-native';
import { translate } from '../locales/i18n';
import Modal from 'react-native-modal';
import EStyleSheet from 'react-native-extended-stylesheet';
import styles from "../styles/AccesDomainModal";
import { moderateScale } from "../utils/Scaling";
import * as varProvider from '../utils/VarProvider';
import { CommonFontStyles } from "../fonts";
import CustomIcon from "./CustomIcon";
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as storageProvider from '../utils/StorageProvider';
import config from '../config/config';
import * as apiProvider from '../utils/ApiProvider';
import AppButton from './UtilsButton/AppButton';
import * as toastProvider from '../utils/ToastProvider';
import Toast from "react-native-toast-message";
import LinearLoader from "./LinearLoader";
import RenderHtml from 'react-native-render-html';
import { ScrollView } from 'react-native-gesture-handler';

var list = [];
var isProgressVisible = false;
var addedViewList = [];
const AccessDomainModal = ({ onCloseCallBack, domainList, fetchDomainApi, isModal }) => {
  const [logoImage, setLogoImage] = useState(varProvider.overrideLogoUrl ? varProvider.overrideLogoUrl : varProvider.logoUrl)
  const [instituteName, setInsName] = useState(varProvider.currentInstituteName)
  const [currentVisibleIndex, setCurrentIndex] = useState(0)
  const [showPaging, setShowPaging] = useState(false)
  const [refreshData, setRefreshData] = useState(false)
  const [showNavigationPopup, setNavigationVisibility] = useState(false)
  const [clickedLink, setLinkclicked] = useState("")
  const [timer, setTimer] = useState(3);
  const lengthList = domainList.length;
  const slideUpAnimation = new Animated.Value(0);
  const MemoizedRenderHtml = React.memo(RenderHtml);
  const width = useWindowDimensions().width;
  useEffect(() => {
    list = [];
    isProgressVisible = false;
    setLogoImage(varProvider.overrideLogoUrl ? varProvider.overrideLogoUrl : varProvider.logoUrl)
    if (domainList.length > 0) {
      list = createArrayOfNumbers(domainList)
      if (list.length > 1) {
        setShowPaging(true)
      }
    }
  }, [refreshData, domainList])

  useEffect(() => {
    var currentVisibleId = domainList[currentVisibleIndex].id
    const isCurrentIdexists = addedViewList.some(obj => obj?.id === currentVisibleId);
    if (!isCurrentIdexists) {
      storageProvider.getItem('token').then(async tokenValue => {
        var url = config.reportingUrl + "domainRules/helpful";
        var customJSON = {};
        customJSON['id'] = currentVisibleId;
        customJSON['event_type'] = "VIEW";
        var header = {
          'X-Language': apiProvider.getLocales(),
          'Content-Type': 'application/json',
        };

        if (tokenValue) {
          header['x-authorization'] = tokenValue;
        }
        return await fetch(url, {
          method: 'POST',
          headers: header,
          body: JSON.stringify(customJSON),
        })
          .then(response => response.json())
          .then(responseJson => {
            if (responseJson.success === true) {
              let obj = {
                id: currentVisibleId
              }
              addedViewList.push(obj);
            }
          })
          .catch(error => {
            // console.log("errorxxx", error)
          });
      });
    }
  }, [currentVisibleIndex])

  useEffect(() => {
    if (showNavigationPopup) {
      Animated.timing(slideUpAnimation, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }).start();
    } else {
      Animated.timing(slideUpAnimation, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }).start();
    }
  }, [showNavigationPopup]);


  useEffect(() => {
    let interval;
    if (showNavigationPopup) {
      interval = setInterval(() => {
        if (timer > 0) {
          setTimer(timer - 1);
        } else {
          if (timer == 0) {
            setNavigationVisibility(false)
            setTimeout(() => {
              onCloseCallBack("", clickedLink)
            }, 500)

          }
        }
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [timer, showNavigationPopup,]);


  function createArrayOfNumbers(array) {
    let length = lengthList > 4 ? 5 : array.length;
    let resultArray = [];
    for (let i = 1; i <= length; i++) {
      resultArray.push(i);
    }
    return resultArray;
  }

  const setLogoImg = () => {
    if (logoImage == varProvider.overrideLogoUrl) {
      setLogoImage(varProvider.logoUrl)
    } else {
      setLogoImage(null)
    }
  }

  const handlePreviousButton = () => {
    if (currentVisibleIndex > 0) {
      const newIndex = currentVisibleIndex - 1;
      setCurrentIndex(newIndex);

      // Calculate the new first element index
      const newFirstElement = Math.max(0, newIndex - 4);

      // Adjust the list array to keep 5 visible elements
      const newList = Array.from({ length: Math.min(5, domainList.length - newFirstElement) }, (_, index) => newFirstElement + index + 1);
      // Update the local list variable
      list = newList;
    }
  };

  const handleNextButton = () => {
    if (currentVisibleIndex < domainList.length - 1) {
      const newIndex = currentVisibleIndex + 1;
      setCurrentIndex(newIndex);

      // Calculate the new first element index
      const newFirstElement = Math.max(0, newIndex - 4);

      // Adjust the list array to keep 5 visible elements
      const newList = Array.from({ length: Math.min(5, domainList.length - newFirstElement) }, (_, index) => newFirstElement + index + 1);
      // Update the local list variable
      list = newList;
    }
  };


  const addToBlacklistDomain = async () => {
    const currentTimeStamp = Date.now();
    let currentItemId = domainList[currentVisibleIndex]?.id;
    let value = {
      id: currentItemId,
      time: currentTimeStamp
    }
    AsyncStorage.getItem("blackListedAccessDomain").then((data) => {
      let blackListDomain = [];
      if (data != null) {
        const previousValue = JSON.parse(data);
        blackListDomain = [...previousValue]
        blackListDomain.push(value)
        AsyncStorage.setItem("blackListedAccessDomain", JSON.stringify(blackListDomain))
        onCloseCallBack("fromDontShow")
      } else {
        blackListDomain.push(value)
        AsyncStorage.setItem("blackListedAccessDomain", JSON.stringify(blackListDomain))
        onCloseCallBack("fromDontShow")
      }
    })
  }

  const onHelpfullSubmission = (props) => {
    var currentVisibleId = domainList[currentVisibleIndex].id
    storageProvider.getItem('token').then(async tokenValue => {
      var url = config.reportingUrl + "domainRules/helpful";
      var customJSON = {};
      customJSON['id'] = currentVisibleId;
      customJSON['reaction'] = props == "YES" ? true : false;
      customJSON['event_type'] = "REACTION";
      var header = {
        'X-Language': apiProvider.getLocales(),
        'Content-Type': 'application/json',
      };

      if (tokenValue) {
        header['x-authorization'] = tokenValue;
      }
      // console.log(customJSON)
      return await fetch(url, {
        method: 'POST',
        headers: header,
        body: JSON.stringify(customJSON),
      })
        .then(response => response.json())
        .then(responseJson => {
          if (responseJson.success === true) {
            let props = {
              type1: toastProvider.TOAST_SUCCESS,
              title1: translate("ARTICLE_DATA_REPORTED"),
              IsBottomOffset: true
            }
            toastProvider.show(props);
            let obj = {
              domainRuleId: currentVisibleId
            }
            AsyncStorage.getItem("domainReaction").then((data) => {
              let blackListDomain = [];
              if (data != null) {
                let previousValue = JSON.parse(data);
                blackListDomain = [...previousValue]
                blackListDomain.push(obj)
                AsyncStorage.setItem("domainReaction", JSON.stringify(blackListDomain))
              } else {
                blackListDomain.push(obj)
                AsyncStorage.setItem("domainReaction", JSON.stringify(blackListDomain))
              }
              const index = domainList.findIndex(item => item.id == currentVisibleId);
              if (index !== -1) {
                domainList[index].isSubmited = true;
              }
              fetchDomainApi()
              setRefreshData(!refreshData)
            })

          } else if (responseJson.msgId == "RECEXISTS003") {
            let props = {
              type1: toastProvider.TOAST_SUCCESS,
              title1: translate("ARTICLE_DATA_REPORTED"),
              IsBottomOffset: true
            }
            toastProvider.show(props);
            let obj = {
              domainRuleId: currentVisibleId
            }
            AsyncStorage.getItem("domainReaction").then((data) => {
              let blackListDomain = [];
              if (data != null) {
                let previousValue = JSON.parse(data);
                blackListDomain = [...previousValue]
                blackListDomain.push(obj)
                AsyncStorage.setItem("domainReaction", JSON.stringify(blackListDomain))
              } else {
                blackListDomain.push(obj)
                AsyncStorage.setItem("domainReaction", JSON.stringify(blackListDomain))
              }
              const index = domainList.findIndex(item => item.id == currentVisibleId);
              if (index !== -1) {
                domainList[index].isSubmited = true;
              }
              fetchDomainApi()
              setRefreshData(!refreshData)
            })
          }
        })
        .catch(error => {
          // console.log("errorxxx", error)
        });
    });
  }

  const onLinkPressFunc = (urevent, url, htmlAttribs, targetl) => {
    setTimer(3)
    setLinkclicked(url)
    if (!isProgressVisible) {
      setNavigationVisibility(true)
      isProgressVisible = true
    } else {
      isProgressVisible = false
      setNavigationVisibility(false)
      setTimeout(() => {
        isProgressVisible = true
        setNavigationVisibility(true)
      })
    }
  }

  const onPressCrossButton = () => {
    setNavigationVisibility(false);
  }
  const source = { html: domainList[currentVisibleIndex]?.value };

  const renderersProps = {
    a: { onPress: onLinkPressFunc }
  };

  const ContentView = ({ title, source, renderersProps, width }) => (
    <View style={{ flex: 1, marginHorizontal: moderateScale(16) }}>
      <Text style={[CommonFontStyles.header1_bold_new, styles.itemTitle]}>{title}</Text>
      <ScrollView
        style={{ marginVertical: moderateScale(12) }}
        showsVerticalScrollIndicator={false}>
        <MemoizedRenderHtml
          source={source}
          contentWidth={width}
          renderersProps={renderersProps}
        />
      </ScrollView>
    </View>
  );

  return (
    !isModal ?
      <>
        <View style={styles.withoutmodalView}>
          <View style={styles.withoutmodalViewPadding}>
            <View style={styles.flexRow}>
              {typeof (logoImage) == "string" &&
                <Image
                  style={styles.logo}
                  source={{ uri: logoImage }}
                  resizeMode='cover'
                  onError={() => setLogoImg()}
                />
              }
              <Text style={[CommonFontStyles.header1_bold, styles.articleTitle]}>{instituteName}</Text>
            </View>
          </View>
          <View style={styles.border} />
          <ContentView
            title={domainList[currentVisibleIndex]?.name}
            source={source}
            renderersProps={renderersProps}
            width={width}
          />
          {
            !domainList[currentVisibleIndex]?.isSubmited &&
            <View style={[styles.bottomView, styles.flexRow]}>
              <Text style={[CommonFontStyles.header1_bold_nav, styles.continueButtonText2]}>{translate("WAS_IT_HELPFUL")}</Text>
              <TouchableOpacity onPress={() => {
                onHelpfullSubmission("YES")
              }} activeOpacity={0.8}>
                <Text style={[CommonFontStyles.header1_bold_nav, styles.borderText]}>{translate("YES")}</Text>
              </TouchableOpacity>

              <TouchableOpacity onPress={() => {
                onHelpfullSubmission("NO")
              }} activeOpacity={0.8}>
                <Text style={[CommonFontStyles.header1_bold_nav, styles.borderText]}>{translate("NO")}</Text>
              </TouchableOpacity>

            </View>
          }
          {
            showPaging ?
              <View style={{ flexDirection: "row", justifyContent: "center", marginTop: moderateScale(21), marginBottom: moderateScale(25), marginHorizontal: moderateScale(40) }}>
                <TouchableOpacity disabled={currentVisibleIndex == 0 ? true : false} activeOpacity={0.8} onPress={() => {
                  handlePreviousButton()
                }} style={[styles.itemView, currentVisibleIndex == 0 && { backgroundColor: EStyleSheet.value("$bg06") }]}>
                  <CustomIcon name="icon-left-line" color={currentVisibleIndex == 0 ? EStyleSheet.value("$text7") : EStyleSheet.value("$text6")} />
                </TouchableOpacity>
                {
                  list?.map((item, index) => {
                    return (
                      <Pressable onPress={() => {
                        setCurrentIndex(Number(item) - 1)
                      }}
                        activeOpacity={0.8} style={currentVisibleIndex == Number(item) - 1 ? styles.selectedItemView : styles.itemView}>
                        <Text style={[CommonFontStyles.subTitle1_bold, currentVisibleIndex == Number(item) - 1 ? styles.selectedDomainItemText : styles.domainItemText]}>{item}</Text>
                      </Pressable>
                    )
                  })
                }
                <TouchableOpacity
                  disabled={currentVisibleIndex == domainList.length - 1 ? true : false}
                  onPress={() => {
                    handleNextButton()
                  }} activeOpacity={0.8} style={[styles.itemView, currentVisibleIndex == domainList.length - 1 && { backgroundColor: EStyleSheet.value("$bg06") }]}>
                  <CustomIcon name="icon-right-line" color={EStyleSheet.value("$text7")} />
                </TouchableOpacity>
              </View> : <View style={{ marginBottom: moderateScale(16) }}></View>
          }
          <View style={{ flexDirection: "row", justifyContent: 'flex-end' }}>
            <TouchableOpacity activeOpacity={0.6} onPress={() => {
              addToBlacklistDomain()
            }}>
              <Text style={[CommonFontStyles.header2_semiBold, styles.continueButtonText2, { color: EStyleSheet.value('$text6'), marginTop: moderateScale(10), marginEnd: moderateScale(20), }]}>{translate("DONT_SHOW_AGAIN")}</Text>
            </TouchableOpacity>
            <View style={{ marginEnd: moderateScale(16) }}>
              <AppButton
                onPress={onCloseCallBack}
                title={translate("CLOSE")}
                textColor={EStyleSheet.value('$white')}
                backgroundColor={EStyleSheet.value('$primary')}
                width={moderateScale(125)} />
            </View>
            {
              showNavigationPopup &&
              <><View style={styles.mainProgressiveView}>
                <Animated.View style={{
                  alignItems: "center", transform: [{
                    translateY: slideUpAnimation.interpolate({
                      inputRange: [0, 1],
                      outputRange: [50, 0], // Adjust this value to control the slide-up distance
                    }),
                  }],
                }}>
                  <View style={styles.innerProgressView}>
                    <View style={{ flex: 1 }}>
                      <Text style={[CommonFontStyles.header2_semiBold, {
                        color: EStyleSheet.value('$white'),
                      }]}>{translate("REDIRECT_TIMER", { timer: timer })}</Text>

                      <Text numberOfLines={1} style={[CommonFontStyles.subTitle2_medium, {
                        color: EStyleSheet.value('$white'),
                      }]}>{clickedLink}</Text>
                    </View>
                    <TouchableOpacity onPress={() => {
                      onPressCrossButton()
                    }} activeOpacity={0.6} style={{ justifyContent: "center", marginStart: moderateScale(24) }}>
                      <CustomIcon name="icon-cross-line" color={EStyleSheet.value("$white")} size={moderateScale(18)} />
                    </TouchableOpacity>
                    <View style={{ position: "absolute", bottom: 0 }}>
                      <LinearLoader color={EStyleSheet.value("$secondary")} />
                    </View>

                  </View>

                </Animated.View>

              </View>
              </>
            }
          </View>
        </View>
        <Toast config={toastProvider.toastConfig} position="bottom" visibilityTime={2000} />
      </>
      :
      (
        <Modal
          statusBarTranslucent
          style={styles.modalStyle}
          isVisible={true}
          supportedOrientations={['portrait', 'landscape']}
          useNativeDriver={true}
          hideModalContentWhileAnimating={true}>
          <View style={styles.mainView}>
            <View style={styles.withmodalViewPadding}>
              <View style={styles.flexRow}>
                {typeof (logoImage) == "string" &&
                  <Image
                    style={styles.logo}
                    source={{ uri: logoImage }}
                    resizeMode='cover'
                    onError={() => setLogoImg()}
                  />
                }
                <Text style={[CommonFontStyles.header1_bold, styles.articleTitle]}>{instituteName}</Text>
              </View>
            </View>
            <View style={styles.border} />
            <ContentView
              title={domainList[currentVisibleIndex]?.name}
              source={source}
              renderersProps={renderersProps}
              width={width}
            />
            {
              !domainList[currentVisibleIndex]?.isSubmited &&
              <View style={[styles.bottomView, styles.flexRow]}>
                <Text style={[CommonFontStyles.header1_bold_nav, styles.continueButtonText2]}>{translate("WAS_IT_HELPFUL")}</Text>
                <TouchableOpacity onPress={() => {
                  onHelpfullSubmission("YES")
                }} activeOpacity={0.8}>
                  <Text style={[CommonFontStyles.header1_bold_nav, styles.borderText]}>{translate("YES")}</Text>
                </TouchableOpacity>

                <TouchableOpacity onPress={() => {
                  onHelpfullSubmission("NO")
                }} activeOpacity={0.8}>
                  <Text style={[CommonFontStyles.header1_bold_nav, styles.borderText]}>{translate("NO")}</Text>
                </TouchableOpacity>

              </View>
            }
            {
              showPaging ?
                <View style={{ flexDirection: "row", justifyContent: "center", marginTop: moderateScale(21), marginBottom: moderateScale(25), marginHorizontal: moderateScale(40) }}>
                  <TouchableOpacity disabled={currentVisibleIndex == 0 ? true : false} activeOpacity={0.8} onPress={() => {
                    handlePreviousButton()
                  }} style={[styles.itemView, currentVisibleIndex == 0 && { backgroundColor: EStyleSheet.value("$bg06") }]}>
                    <CustomIcon name="icon-left-line" color={currentVisibleIndex == 0 ? EStyleSheet.value("$text7") : EStyleSheet.value("$text6")} />
                  </TouchableOpacity>
                  {
                    list?.map((item, index) => {
                      return (
                        <Pressable onPress={() => {
                          setCurrentIndex(Number(item) - 1)
                        }}
                          activeOpacity={0.8} style={currentVisibleIndex == Number(item) - 1 ? styles.selectedItemView : styles.itemView}>
                          <Text style={[CommonFontStyles.subTitle1_bold, currentVisibleIndex == Number(item) - 1 ? styles.selectedDomainItemText : styles.domainItemText]}>{item}</Text>
                        </Pressable>
                      )
                    })
                  }
                  <TouchableOpacity
                    disabled={currentVisibleIndex == domainList.length - 1 ? true : false}
                    onPress={() => {
                      handleNextButton()
                    }} activeOpacity={0.8} style={[styles.itemView, currentVisibleIndex == domainList.length - 1 && { backgroundColor: EStyleSheet.value("$bg06") }]}>
                    <CustomIcon name="icon-right-line" color={EStyleSheet.value("$text7")} />
                  </TouchableOpacity>
                </View> : <View style={{ marginBottom: moderateScale(16) }}></View>
            }
            <View style={{ flexDirection: "row", justifyContent: 'flex-end' }}>
              <TouchableOpacity activeOpacity={0.6} onPress={() => {
                addToBlacklistDomain()
              }}>
                <Text style={[CommonFontStyles.header2_semiBold, styles.continueButtonText2, { color: EStyleSheet.value('$text6'), marginTop: moderateScale(10), marginEnd: moderateScale(20), }]}>{translate("DONT_SHOW_AGAIN")}</Text>
              </TouchableOpacity>
              <View style={{ marginEnd: moderateScale(16) }}>
                <AppButton
                  onPress={onCloseCallBack}
                  title={translate("CLOSE")}
                  textColor={EStyleSheet.value('$white')}
                  backgroundColor={EStyleSheet.value('$primary')}
                  width={moderateScale(125)} />
              </View>
              {
                showNavigationPopup &&
                <>
                  <View style={styles.mainProgressiveView}>
                    <Animated.View style={{
                      alignItems: "center", transform: [{
                        translateY: slideUpAnimation.interpolate({
                          inputRange: [0, 1],
                          outputRange: [50, 0], // Adjust this value to control the slide-up distance
                        }),
                      }],
                    }}>
                      <View style={styles.innerProgressView}>
                        <View style={{ flex: 1 }}>
                          <Text style={[CommonFontStyles.header2_semiBold, {
                            color: EStyleSheet.value('$white'),
                          }]}>{translate("REDIRECT_TIMER", { timer: timer })}</Text>
                          <Text numberOfLines={1} style={[CommonFontStyles.subTitle2_medium, {
                            color: EStyleSheet.value('$white'),
                          }]}>{clickedLink}</Text>
                        </View>
                        <TouchableOpacity onPress={() => {
                          onPressCrossButton()
                        }} activeOpacity={0.6} style={{ justifyContent: "center", marginStart: moderateScale(24) }}>
                          <CustomIcon name="icon-cross-line" color={EStyleSheet.value("$white")} size={moderateScale(18)} />
                        </TouchableOpacity>
                        <View style={{ position: "absolute", bottom: 0 }}>
                          <LinearLoader color={EStyleSheet.value("$secondary")} />
                        </View>
                      </View>
                    </Animated.View>
                  </View>
                </>
              }
            </View>
          </View>
          <Toast config={toastProvider.toastConfig} position="bottom" visibilityTime={2000} />
        </Modal>
      )
  )
}

export default AccessDomainModal