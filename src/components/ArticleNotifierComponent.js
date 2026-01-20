import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import styles from '../styles/ArticleNotifier';
import { moderateScale } from '../utils/Scaling';
import { CommonFontStyles } from '../fonts';
import CustomIcon from '../components/CustomIcon';
import * as conProvider from '../utils/ConProvider'
import * as toastProvider from '../utils/ToastProvider';
import * as analyticsProvider from '../utils/AnalyticsProvider';
import { translate } from '../locales/i18n';
import { Fade, Placeholder, PlaceholderMedia } from 'rn-placeholder';
import EStyleSheet from 'react-native-extended-stylesheet';
import ArticleNotifierDetail from './MyOrderComponent/ArticleNotifierDetail';
import Spinner from 'react-native-spinkit';
import * as MyOrderUtils from '../utils/MyOrderUtils'
import Orientation, { useDeviceOrientationChange } from 'react-native-orientation-locker';
import * as homeProvider from '../utils/HomeProvider';
import * as varProvider from '../utils/VarProvider';
import { StackActions, useNavigation } from '@react-navigation/native'
import screenNames from '../config/screenNames';
import { isTablet } from 'react-native-device-info';
import { Menu } from '../components/react-native-material-menu';
import * as connection from '../utils/Connection';
import staticConfig from '../config/staticConfig';

const ArticleNotifierComponent = (props) => {
  const item = props.data;
  const [visible, setVisible] = useState(false);
  const [orderState, setOrderState] = useState(null);
  const [openArticleTitleDetail, setOpenArticleTitleDetail] = useState(false)
  const [showPlaceHolder, setShowPlaceHolder] = useState(false)
  const [totalPrice, setTotalPrice] = useState()
  const [checkStatus, setCheckStatus] = useState(false);
  const [showDownload, setShowDownload] = useState(false);
  const [dataLoaded, setDataLoaded] = useState(false);
  const [ppaOrderId, setPPAOrderId] = useState();
  const [orientation, setOrientation] = useState(Orientation.getInitialOrientation());
  const isVPNConfigAccepted = props.isVPNConfigAccepted;
  const showReprintDeskUI = MyOrderUtils.showReprintDeskUI() ? true : false;
  const title = item.title[0];
  const year = item.issued?.dateParts[0][0];
  const journal = item.containerTitle[0];
  const DOI = item.DOI;
  const totalPage = item.page;
  const ISSN = item.ISSN[0];
  const allRequredFieldExist = year && DOI && ISSN ? true : false;
  const navigation = useNavigation();
  useEffect(() => {
    Orientation.getDeviceOrientation((orientationState) => {
      setOrientation(orientationState);
    })
  }, [])

  const hideMenu = () => setVisible(false);

  useDeviceOrientationChange((orientationState) => {
    if (isTablet())
      setOrientation(orientationState);
  })
  useEffect(() => {
    if (visible) {
      if (allRequredFieldExist) {
        const pageDifference = totalPage ? (totalPage?.split('-')[1] - totalPage?.split('-')[0]) + 1 : null;
        let tempJson = {
          issn: ISSN,
          doi: DOI,
          year: year,
          totalPages: pageDifference,
          priceTypeId: 1
        }
        conProvider
          .getPriceEstimatePPAGraph(tempJson)
          .then((data) => {
            setOrderState(data.orderState);
            setDataLoaded(true);
            if (!data.orderState && data.overPriceCap) {
              setOrderState(staticConfig.REQUEST);
            } else {
              setOrderState(data.orderState);
            }
            setPPAOrderId(data.ppaOrderId);
            if (data && data.priceEstimate) {
              if (data.priceEstimate.copyrightCharge > -1 && data.priceEstimate.serviceCharge > -1) {
                setTotalPrice(
                  parseFloat(data.priceEstimate.copyrightCharge) +
                  parseFloat(data.priceEstimate.serviceCharge)
                );
              } else if (data.priceEstimate.serviceCharge < 0) {
                showError()
              } else if (data.priceEstimate.serviceCharge > -1 && data.priceEstimate.copyrightCharge < 0) {
                setTotalPrice();
              }
            } else {
              showError()
              setTotalPrice();
            }
            setShowPlaceHolder(false);
          })
          .catch((error) => {
            showError()
          });
      } else {
        showError()
      }
    }
  }, [visible]);

  function showError() {
    let props = {
      type1: toastProvider.TOAST_ERROR,
      title1: translate('ARTICLE_ORDER_ERROR'),
    };
    toastProvider.show(props);
    setShowPlaceHolder(false);
    setVisible(false)
  }

  const toggleVisibility = () => {
    if (connection.isConnectedFun()) {
      if (allRequredFieldExist) {
        setShowPlaceHolder(true);
        if (visible) {
          setVisible(false);
        } else {
          setVisible(true);
        }
      } else {
        showError()
      }
    } else {
      let props = {
        type1: toastProvider.TOAST_ERROR,
        title1: translate("PLEASE_CONNECT")
      }
      toastProvider.show(props);
    }
  };

  const hideModal = () => {
    if (connection.isConnectedFun()) {
      if (showReprintDeskUI && isVPNConfigAccepted) {
        if (visible) {
          setVisible(false);
        } else {
          setOpenArticleTitleDetail(true)
        }
      } else {
        props.onPressCard(item);
      }
    } else {
      let props = {
        type1: toastProvider.TOAST_ERROR,
        title1: translate("PLEASE_CONNECT")
      }
      toastProvider.show(props);
    }
  }

  const imagePlaceHolder = () => (
    <Placeholder Animation={Fade}>
      <PlaceholderMedia
        style={styles.placeHolderCard}
        color={EStyleSheet.value("$bg02")}
      />
    </Placeholder>
  )

  const renderStatusButton = () => {
    let str;
    if (orderState == null) {
      str = translate("ORDER")
    } else {
      if (orderState == staticConfig.PENDING || orderState == staticConfig.REQUESTED) {
        str = translate("CHECK_STATUS")
      } else if (orderState == staticConfig.SUCCESS || orderState == staticConfig.APPROVED) {
        str = translate("DOWNLOAD_ORDER")
      } else if (orderState == staticConfig.REQUEST || orderState == staticConfig.REJECTED) {
        str = translate("REQUESTPPA")
      }
    }
    return str;
  }

  const checkOrderStatus = () => {
    if (connection.isConnectedFun()) {
      if (orderState == null || orderState === staticConfig.REQUEST) {
        hideMenu();
        setOpenArticleTitleDetail(true);
      } else {
        setCheckStatus(true)
        conProvider.checkOrderStatusGraph(ppaOrderId).then((response) => {
          setCheckStatus(false)
          setDataLoaded(true)
          let formSubmissionStatus = response.data.ppaOrder.ServiceFormSubmission[0]?.status;
          if (response.data == null) {
            let props = {
              type1: toastProvider.TOAST_ERROR,
              title1: response.msg,
            };
            toastProvider.show(props);
          } else if (response.data != null && response.data.status == "NOT_READY") {
            let props;
            if (formSubmissionStatus === staticConfig.PENDING) {
              props = {
                type1: toastProvider.TOAST_INFO,
                title1: translate("PENDING_FOR_APPROVAL_TOAST_MSG2"),
              };
            } else if (formSubmissionStatus === staticConfig.REJECTED) {
              props = {
                type1: toastProvider.TOAST_INFO,
                title1: translate("REQUEST_PPA_REJECTEFD"),
              };
              setOrderState(staticConfig.REQUEST)
            } else if (formSubmissionStatus === staticConfig.APPROVED) {
              props = {
                type1: toastProvider.TOAST_INFO,
                title1: translate("ORDER_PROCESS"),
              };
              setOrderState(staticConfig.PENDING)
            } else {
              props = {
                type1: toastProvider.TOAST_INFO,
                title1: translate("ORDER_PROCESS"),
              };
            }
            toastProvider.show(props);
          } else if (response.data != null && response.data.status == "READY") {
            setShowDownload(true);
            if (formSubmissionStatus === staticConfig.APPROVED) {
              setOrderState(staticConfig.SUCCESS)
            }
            if (showDownload || orderState == staticConfig.SUCCESS || orderState === staticConfig.APPROVED) {
              MyOrderUtils.downloadPdf(response.data.pdfUrl, item.title[0], item.DOI, false).then(() => {
                setTimeout(() => {
                  setVisible(false);
                  openAddTag(response.data.pdfUrl, item.title[0]);
                }, 2000);
                homeProvider.sendSignalToHomeOrCollection(true);
                analyticsProvider.downloadArticlePostHogEvent(true, journal, item.title[0])
              }).catch(() => {
                let props = {
                  type1: toastProvider.TOAST_ERROR,
                  title1: translate("PDF_FAILED")
                }
                toastProvider.show(props);
              });
            }
          }
        }).catch((result) => {
          setCheckStatus(false);
          setDataLoaded(true);
          if (orderState == staticConfig.SUCCESS || orderState === staticConfig.APPROVED) {
            analyticsProvider.downloadArticlePostHogEvent(false, journal, item.title[0], result["data"]["orderDownloadPPA"]["msg"], result["data"]["orderDownloadPPA"]["msgId"])
          }
        })
      }
    } else {
      let props = {
        type1: toastProvider.TOAST_ERROR,
        title1: translate("PLEASE_CONNECT")
      }
      toastProvider.show(props);
    }
  }

  function openAddTag(url, title) {
    navigation.navigate('AddTagMoveToSaveArticle', {
      "displayType": "saveToCol",
      "isSaved": true,
      "collectionText": title,
      "showDefaultCol": true,
      "orientation": isTablet() ? orientation : "PORTRAIT",
      "url": url,
      'article': { tagList: [] },
      "callbackCollection": callbackCollection.bind(this),
      "openMoveToSavedCollection": openMoveToSavedCollection.bind(this),
      "refScreen": screenNames.ArticleNotifier
    });
  }
  const callbackCollection = (colItem) => {
    if (colItem) {
      varProvider.savedInCollectionDetails = {
        "savedInCollectionName": colItem.title,
        "savedInCollectionId": colItem.id
      }
    }
  }

  const openMoveToSavedCollection = () => {
    varProvider.selectedCollectionName = varProvider.savedInCollectionDetails["savedInCollectionName"];
    varProvider.selectedCollectionId = varProvider.savedInCollectionDetails["savedInCollectionId"];
    varProvider.isCollectionTabChanged = true;
    varProvider.fromBroswerView = false;
    varProvider.activeScreen = screenNames.Collections;
    navigation.dispatch(StackActions.popToTop());
    navigation.navigate('Collections')
    varProvider.activeTabIndex = 2
  }

  const openAddTagSaveArticle = (pdfUrl, title) => {
    homeProvider.sendSignalToHomeOrCollection(true);
    openAddTag(pdfUrl, title)
  }

  return (
    <TouchableOpacity
      activeOpacity={0.96}
      onPress={hideModal}
      style={styles.mainNotifierCardContainer}>
      <View style={styles.flex}>
        <View style={styles.rowCenter}>
          <View style={[styles.flex, styles.rowCenter]}>
            <View style={styles.senderIconView}>
              <CustomIcon
                style={styles.icon}
                name={'icon-journals-line'}
                size={moderateScale(16, 0.3)}
              />
            </View>
            <Text style={[CommonFontStyles.body1, styles.instituteTitle]} numberOfLines={1}>
              {journal}
            </Text>
            {
              showReprintDeskUI &&
              <Menu
                visible={visible}
                anchor={
                  <TouchableOpacity disabled={!isVPNConfigAccepted} onPress={toggleVisibility} style={[styles.infoStyle]} hitSlop={10} activeOpacity={0.5}>
                    <CustomIcon size={moderateScale(12)} style={styles.icon} name={"icon-order-fill"} />
                  </TouchableOpacity>
                }
                onRequestClose={hideMenu}>
                <View style={styles.card}>
                  {(showPlaceHolder) ? imagePlaceHolder() :
                    <>
                      {
                        ((orderState == null && allRequredFieldExist) || (allRequredFieldExist && orderState === staticConfig.REQUEST)) &&
                        <View style={styles.rowCenter}>
                          <Text style={[CommonFontStyles.header1_bold, styles.cardText, styles.fontSmall]}>
                            {translate("ARTICLE_FEE") + ": "}
                            {
                              totalPrice >= 0 ?
                                <Text style={[CommonFontStyles.header1_bold, styles.cardPriceText, styles.fontSmall]}>
                                   {'\u0024'}{parseFloat(totalPrice.toFixed(2))}
                                </Text>
                                :
                                <Text style={[CommonFontStyles.header1_bold, styles.cardPriceText, styles.fontSmall]}>
                                  {translate("PPA_PRICE_NA")}
                                </Text>
                            }
                          </Text>
                        </View>
                      }
                      {
                        (orderState != null && orderState !== staticConfig.REQUEST) &&
                        <View style={styles.rowCenter}>
                          <Text style={[CommonFontStyles.subTitle2_medium, styles.statusText]}>
                            {translate("STATUS") + ": "}
                            <Text style={[CommonFontStyles.subTitle2_medium, styles.statusText, {
                              color: showDownload ? MyOrderUtils.renderOrderStatusColor(staticConfig.SUCCESS) : MyOrderUtils.renderOrderStatusColor(orderState)
                            }]}>
                              {/* We are showing PENDING when status is REQUESTED in MyOrder listing */}
                              {MyOrderUtils.renderOrderStatus(orderState === staticConfig.REQUESTED ? staticConfig.PENDING : orderState)}
                            </Text>
                          </Text>
                        </View>
                      }

                      {
                        (orderState != staticConfig.FAILED && orderState != staticConfig.REJECTED) &&
                        <TouchableOpacity onPress={checkOrderStatus} style={styles.orderBtn} hitSlop={10} activeOpacity={0.5}>
                          {checkStatus ?
                            <Spinner size={moderateScale(16)} type="Circle" color={EStyleSheet.value("$white")} />
                            :
                            dataLoaded &&
                            <Text style={[CommonFontStyles.subTitle1_bold, styles.orderBtnText]}>
                              {showDownload ? translate("DOWNLOAD_ORDER") : renderStatusButton()}
                            </Text>
                          }
                        </TouchableOpacity>
                      }
                    </>
                  }
                </View>
              </Menu>
            }
          </View>
        </View>
        <View>
          <Text
            style={[CommonFontStyles.header1_bold, styles.title]}
            numberOfLines={3}>
            {title}
          </Text>
        </View>
        <View style={styles.rowCenterSpace}>
          <Text style={[CommonFontStyles.body1, styles.domainTxt]}>
            {item.publisher}
          </Text>
        </View>
      </View>
      {
        openArticleTitleDetail &&
        <ArticleNotifierDetail
          itemDetail={item}
          closeCallback={() => { setOpenArticleTitleDetail(false) }}
          openAddTagSaveArticle={openAddTagSaveArticle}
        />
      }
    </TouchableOpacity >
  );
};

export default React.memo(ArticleNotifierComponent);
