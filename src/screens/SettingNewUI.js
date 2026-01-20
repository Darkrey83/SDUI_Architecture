import React, { useCallback, useEffect, useState } from 'react'
import { Text, View, TouchableOpacity, Platform } from 'react-native'
import LinearGradient from 'react-native-linear-gradient'
import styles from '../styles/SettingNewUI'
import { CommonFontStyles } from '../fonts'
import CustomIcon from '../components/CustomIcon'
import AsyncStorage from '@react-native-async-storage/async-storage'
import * as varProvider from '../utils/VarProvider';
import * as setProvider from '../utils/SetProvider';
import { translate } from '../locales/i18n'
import ToggleSwitch from '../components/CustomSwitch'
import { moderateScale } from '../utils/Scaling'
import HeaderNavigation from '../components/HeaderNavigation'
import screenNames from '../config/screenNames'
import EStyleSheet from 'react-native-extended-stylesheet'
import RadioButton from 'radio-button-react-native';
import * as storageProvider from '../utils/StorageProvider';
import config from '../config/config'
import * as apiProvider from '../utils/ApiProvider';
import * as toastProvider from '../utils/ToastProvider';
import * as  homeProvider from '../utils/HomeProvider';
import * as analyticsProvider from '../utils/AnalyticsProvider'
import * as connection from '../utils/Connection'
import * as conProvider from '../utils/ConProvider';
import NativeReachabilityModule from '../components/NativeReachabilityModule'
import VPNModule from '../components/VPNModule';
import GradientText from '../utils/GradientText'
import { useRoute } from '@react-navigation/native'
import { getSubFieldsForUser } from '../utils/InsProvider'
import UsersInterestComponent from '../components/UsersInterestComponent'
import { ScrollView } from 'react-native-gesture-handler'
import posthogEvents from '../config/posthogEvents'
import staticConfig from '../config/staticConfig'
import RNFadedScrollView from '../components/FadedScrollView/index'

const SettingNewUI = ({ navigation }) => {
  const route = useRoute().params;
  const [onlyWifi, setOnlyWifi] = useState(false);
  const [allowUserstoManageValue, setAllowUserstoManageValue] = useState(false);
  const [vpnSwitchEnabled, setVpnSwitchEnabled] = useState(false);
  const [isArticleNotifierSettingsVisible, setIsArticleNotifierSettingsVisible] = useState(varProvider.articleNotifierInstituteAccess);
  const [appNotifierRadioList, setAppNotifierRadioList] = useState([
    {
      title: translate("NEVER"),
      value: "NEVER",
      isSelected: false,
    },
    {
      title: translate("WEEKLY"),
      value: "WEEKLY",
      isSelected: false,
    },
    {
      title: translate("MONTHLY"),
      value: "MONTHLY",
      isSelected: false,
    },
  ]);
  const [oaEnableToggle, setOAEnableToggle] = useState(varProvider.isAICurateEnabled)
  const [userInterest, setUserInterest] = useState(route.userInterest ? route.userInterest : translate('SELECT_INTEREST_MESSAGE'))
  const [showProfiler, setShowProfiler] = useState(false);

  const logScreenViewEvent = (isNavigatingBack) => {
    let screenViewJson = {
      "name": isNavigatingBack ? screenNames.ProfileInstitute : screenNames.SettingNewUI,
      "previous": isNavigatingBack ? screenNames.SettingNewUI : screenNames.ProfileInstitute
    };
    analyticsProvider.logAnalyticsJson("ScreenView", screenViewJson);
  }

  useEffect(() => {
    connection.orientationLockForMobile();
    logScreenViewEvent(false)
    return () => {
      logScreenViewEvent(true)
    };
  }, [])

  const getArticleNotifierAccess = async () => {
    var remoteJson = await homeProvider.checkArticleNotifierInstituteAccess();
    if (remoteJson?.data) {
      await homeProvider.getUserArticleNotifierPreference();
      setAppNotifierRadioList(prevList => prevList.map(item => ({
        ...item,
        isSelected: item.value === varProvider.articleNotifierPreference,
      })));
    }
  }

  useEffect(() => {
    AsyncStorage.multiGet(["onlyWifi", "allowFormSubmission"]).then((value) => {
      let onlyWifi = (value[0][1] == "true");
      varProvider.isOnlyWifi = onlyWifi;
      setOnlyWifi(onlyWifi)
    })
    getArticleNotifierAccess();
    setIsArticleNotifierSettingsVisible(varProvider.articleNotifierInstituteAccess)

    setVPNdata();
    const vpnObserver = varProvider.vpnObserver.subscribe(async (res) => {
      if (varProvider.currentScreen == screenNames.ProfileInstitute) {
        const shouldCheckVPN = await conProvider.useShouldCheckVPNFlag();
        if (shouldCheckVPN) {
          setVpnSwitchEnabled(res);
          const VPNConfigDefaultStatus = res ? "ON" : "OFF";
          varProvider.vpnDefaultStatus = VPNConfigDefaultStatus;
          AsyncStorage.setItem("vpnDefaultStatus", VPNConfigDefaultStatus);
        } else {
          setVpnSwitchEnabled(false);
          varProvider.vpnDefaultStatus = "OFF";
          AsyncStorage.setItem("vpnDefaultStatus", "OFF");
        }
      }
    })

    return (() => {
      vpnObserver?.unsubscribe();
    })
  }, [])

  useEffect(() => {
    setAppNotifierRadioList(prevList => prevList.map(item => ({
      ...item,
      isSelected: item.value === varProvider.articleNotifierPreference,
    })));
  }, [isArticleNotifierSettingsVisible])


  const onlyWififunc = () => {
    var tempValue = !onlyWifi;
    varProvider.isOnlyWifi = tempValue;
    setOnlyWifi(tempValue);
    AsyncStorage.setItem("onlyWifi", tempValue.toString());
  }

  async function vpnSwitchfunc() {
    var tempValue = !vpnSwitchEnabled;
    setVpnSwitchEnabled(tempValue);
    let VPNConfigDefaultStatus = tempValue ? "ON" : "OFF";
    varProvider.vpnDefaultStatus = VPNConfigDefaultStatus
    await AsyncStorage.setItem("vpnDefaultStatus", VPNConfigDefaultStatus);
    if (tempValue) {
      if (Platform.OS == "ios") {
        await conProvider.updateProxyDetailsForIos(true);
      } else {
        // trun off proxy here
        // setTimeout(() => {
        //   conProvider.updateProxyDetailsForAndroid(true);
        // }, 400);
      }
    } else {
      if (Platform.OS == "ios") {
        NativeReachabilityModule.updateProxyDetailAndToken(null, null, null, true);
      }
      // else {
      //   VPNModule.stopVPN();
      // }
    }
  }

  async function setVPNdata() {
    setAllowUserstoManageValue(varProvider.allowUserstoManageValue);
    if (varProvider.allowUserstoManageValue && varProvider.vpnDefaultStatus == "ON") {
      if (varProvider.isVPNConfigured) {
        setVpnSwitchEnabled(true);
      }
    }
  }

  function logout() {
    varProvider.autoRedirectURL = "";
    varProvider.deepLinkUrl = "";
    varProvider.isPrefixAvailable = false
    setProvider.logout();
  }

  const selectRadioItem = (selectedIndex) => {
    setUserArticleNotifierPreference(appNotifierRadioList[selectedIndex].value, selectedIndex)
  }

  function manageTag() {
    const { navigate } = navigation;
    navigate('Tags', { "refScreen": screenNames.Settings });
  }

  function setUserArticleNotifierPreference(preference, selectedIndex) {
    return new Promise(async (resolve, reject) => {
      storageProvider.getItem('token').then(tokenValue => {
        var url =
          config.articleNotifierBaseUrl + config.articleNotifierUrlPreference + "/" + preference;
        var header = {
          'X-Language': apiProvider.getLocales(),
        };
        if (tokenValue) {
          header['x-authorization'] = tokenValue;
        }
        fetch(url, {
          method: 'POST',
          headers: header,
        })
          .then(response => response.json())
          .then(responseJson => {
            if (responseJson.success == true) {
              const updatedRadioList = appNotifierRadioList.map((radio, index) => ({
                ...radio,
                isSelected: index === selectedIndex,
              }));
              setAppNotifierRadioList(updatedRadioList);
              homeProvider.getUserArticleNotifierPreference().then(() => { })
              storageProvider.setItem(
                'ArticleNotifierPreference',
                preference
              );
              let props = {
                type1: toastProvider.TOAST_SUCCESS,
                title1: responseJson.msg
              }
              toastProvider.show(props);
            } else {
              let props = {
                type1: toastProvider.TOAST_ERROR,
                title1: responseJson.msg
              }
              toastProvider.show(props);
            }
            resolve(responseJson);
          })
          .catch(error => {
            reject();
          });
      });
    });
  }

  const oaEnablefunc = () => {
    if (!varProvider.isSubFieldSelected) {
      openInterest(true)
    } else {
      conProvider.oaEnablefunc(!oaEnableToggle).then((result) => {
        setOAEnableToggle(!oaEnableToggle);
        let postHogJson = {
          type: !oaEnableToggle ? 'Enable' : "Disable",
          source: staticConfig.PREFERENCES,
        }
        analyticsProvider.logPosthogAnalyticsJson(posthogEvents.RecommendedContentAction, postHogJson);

        let reportingJson = {
          action: !oaEnableToggle ? 'Enable' : "Disable",
          source: staticConfig.PREFERENCES,
        }
        analyticsProvider.logAnalyticsJson("AICurate", reportingJson);

      }).catch((error) => {
        let props = {
          type1: toastProvider.TOAST_ERROR,
          title1: error,
          IsBottomOffset: true
        }
        toastProvider.show(props);
      })
    }
  }

  const openInterest = useCallback((value) => {
    setShowProfiler(value)
  }, [])

  const getUserInterest = () => {
    openInterest(false)
    let props = { "skip": 0, "take": 50, "title_contains": "" }
    getSubFieldsForUser(props).then((data) => {
      if (data) {
        if (data?.data?.selectedSubFields.length > 0) {
          const titles = data.data.selectedSubFields.map(item => item.title);
          const titlesString = titles.join(", ");
          setUserInterest(titlesString);
          if (route.callbackUpdatedInterest) {
            route.callbackUpdatedInterest();
          }
          varProvider.isSubFieldSelectedProfi = true;
        } else {
          setUserInterest(translate("SELECT_INTEREST_MESSAGE"))
          varProvider.isSubFieldSelectedProfi = false;
        }

      } else {
        setUserInterest(translate("SELECT_INTEREST_MESSAGE"))
        varProvider.isSubFieldSelectedProfi = false;
      }
    }).catch((error) => {
      setUserInterest(translate("SELECT_INTEREST_MESSAGE"))
      varProvider.isSubFieldSelectedProfi = false;
    });
  }

  const showRadioBtn = (item, index) => {
    return (
      <View key={item.title} style={styles.radioItemView}>
        <TouchableOpacity activeOpacity={0.5} onPress={() => { selectRadioItem(index) }} style={styles.radioItemContainer}>
          <RadioButton
            outerCircleSize={moderateScale(14)}
            innerCircleSize={moderateScale(6)}
            innerCircleColor={EStyleSheet.value("$primary")}
            outerCircleColor={item.isSelected ? EStyleSheet.value("$primary") : "gray"}
            currentValue={item.isSelected && item.title}
            value={item.title}
            onPress={() => { selectRadioItem(index) }} />
          <Text style={[styles.radioItemText, CommonFontStyles.header3_regular]}>{item.title}</Text>
        </TouchableOpacity>
      </View>
    )
  }

  return (
    <LinearGradient
      colors={[EStyleSheet.value('$bgTop'), EStyleSheet.value('$bgBottom')]}
      useAngle={true}
      angle={170}
      style={styles.mainContainer}>
      <HeaderNavigation
        name={translate('SETTINGS')}
        navigation={() => navigation.goBack()}
        absolute={false}
      />
      <RNFadedScrollView
        fadeSize={16}
        bounces={false} 
        containerStyle={styles.container}>
        <Text style={[CommonFontStyles.header1_bold, styles.headText]}>
          {translate('PREFERENCE')}
        </Text>
        <View style={styles.preferenceView}>
          <View style={styles.row}>
            <GradientText angle={90} colors={[EStyleSheet.value("$openAccessGradient1"), EStyleSheet.value("$openAccessGradient2")]}
              style={[CommonFontStyles.header2_semiBold, styles.autoDownloadText]}>
              {translate('AICURATE')}
            </GradientText>
            {
              !varProvider.isOAEnabled &&
              <View style={styles.vpnSwitchView}>
                <ToggleSwitch
                  isOn={oaEnableToggle}
                  onToggle={oaEnablefunc}
                  onColor={EStyleSheet.value('$primary')}
                  hitSlop={styles.hitSlop}
                />
              </View>
            }
          </View>
          <Text style={[CommonFontStyles.body2, styles.lightTextStyle]}>
            {varProvider.isOAEnabled ? translate("INSTITUTE_ENABLED_AICURATED_PREF_DESC") :
              varProvider.isAICurateEnabled ? translate("ENABLED_AICURATED_PREF_DESC") :
                translate('ENABLE_AICURATED_PREF_DESC')}
          </Text>
          <View style={styles.separator} />
          <View style={styles.row}>
            <Text style={[CommonFontStyles.header2_semiBold, styles.autoDownloadText]}>
              {translate('SUBJECT_INTEREST')}
            </Text>
            <TouchableOpacity onPress={openInterest} style={styles.vpnSwitchView}>
              <CustomIcon name='icon-edit-line' size={moderateScale(14)} color={EStyleSheet.value("$iconOther")} />
            </TouchableOpacity>
          </View>
          <Text style={[CommonFontStyles.body2, styles.lightTextStyle]} numberOfLines={1}>
            {userInterest}
          </Text>
          <View style={styles.separator} />

          {varProvider.currentUserStatus == "APPROVED" && isArticleNotifierSettingsVisible ? (
            <>
              <Text style={[CommonFontStyles.header2_semiBold, styles.autoDownloadText]}>
                {translate('ARTICLE_NOTIFIER')}
              </Text>
              <Text style={[CommonFontStyles.body2, styles.lightTextStyle]}>
                {translate('ARTICLE_NOTIFIER_DISCRIPTION')}
              </Text>
              {appNotifierRadioList.map((item, index) => {
                return showRadioBtn(item, index);
              })}
              <View style={styles.separator} />
            </>
          ) : null}
          <View style={styles.row}>
            <Text style={[CommonFontStyles.header2_semiBold, styles.autoDownloadText]}>
              {translate('AUTO_DOWNLOAD')}
            </Text>
            <View style={styles.flexEnd}>
              <ToggleSwitch
                isOn={onlyWifi}
                onToggle={onlyWififunc}
                onColor={EStyleSheet.value('$primary')}
                hitSlop={styles.hitSlop}
              />
            </View>
          </View>
          <Text style={[CommonFontStyles.body2, styles.lightTextStyle]}>
            {translate('AUTO_DOWNLOAD_DISCRIPTION')}
          </Text>
          {
            allowUserstoManageValue && (varProvider.currentUserStatus == "APPROVED") &&
            <>
              <View style={styles.separator} />
              <View style={styles.row}>
                <Text style={[CommonFontStyles.header2_semiBold, styles.autoDownloadText]}>
                  {translate(Platform.OS === "ios" ? 'VPN' : 'PROXY')}
                </Text>
                <View style={styles.vpnSwitchView}>
                  <ToggleSwitch
                    isOn={vpnSwitchEnabled}
                    onToggle={vpnSwitchfunc}
                    onColor={EStyleSheet.value('$primary')}
                    hitSlop={styles.hitSlop}
                  />
                </View>
              </View>
              <Text style={[CommonFontStyles.body2, styles.lightTextStyle]}>
                {translate(Platform.OS === "ios" ? 'VPN_CONFIG_SETTING' : 'PROXY_CONFIG_SETTING')}
              </Text>
            </>
          }
          <View style={styles.separator} />
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => manageTag()}
            style={styles.manageTagView}
            hitSlop={styles.hitSlop}>
            <Text style={[CommonFontStyles.header2_semiBold, styles.autoDownloadText]}>
              {translate('MANAGE_TAGS')}
            </Text>
          </TouchableOpacity>
        </View>
      </RNFadedScrollView>
      {showProfiler &&
        <UsersInterestComponent
          onUCSuccess={getUserInterest}
          onUCCancel={() => openInterest(false)}
          skip={false}
          showModal={true}
        />
      }
      <TouchableOpacity
        activeOpacity={0.8}
        style={styles.logoutView}
        onPress={() => logout()}>
        <View style={styles.row}>
          <Text style={[CommonFontStyles.header2_semiBold, styles.logoutText]}>
            {translate('LOGOUT')}
          </Text>
          <CustomIcon
            name="icon-logout"
            color={EStyleSheet.value('$white')}
            size={moderateScale(20)}
          />
        </View>
      </TouchableOpacity>
    </LinearGradient>
  );
}

export default SettingNewUI