import React from 'react';
import { Text, View, TouchableOpacity, Platform } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createMaterialTopTabNavigator } from '@react-navigation/material-top-tabs';
import Login from '../screens/Login';
import OtherSignInProtocol from '../screens/OtherSignInProtocol';
import Tutorial from '../screens/Tutorial';
import Collections from '../screens/Collections';
import Tags from '../screens/Tags';
import Content from '../screens/Content';
import UsagePolicy from '../screens/UsagePolicy';
import ArticleView from '../screens/ArticleView';
import Highlights from '../screens/Highlights';
import AddTagMoveToSaveArticle from '../screens/AddTagMoveToSaveArticle';
import JournalArticles from '../screens/JournalArticles';
import BrowserView from '../screens/BrowserView';
import SimpleBrowserView from '../screens/SimpleBrowserView';
import MoveToCollection from '../screens/MoveToCollection';
import Shared from '../screens/Shared';
import Annoucements from '../screens/Annoucements';
import Services from '../screens/Services';
import NotificationData from '../screens/NotificationData';
import BarcodeScanner from '../screens/BarcodeScanner';
import UniversalSearchContent from '../screens/UniversalSearchContent';
import UniversalSearchSavedArticle from '../screens/UniversalSearchSavedArticle';
import AddInstitute from '../screens/AddInstitute';
import Home from '../screens/Home';
import PrivacyPolicy from '../screens/PrivacyPolicy';
import AcceptTerms from '../screens/AcceptTerms';
import ProfileInstitute from '../screens/ProfileInstitute'
import Maintenance from '../screens/Maintenance';
import ReloadSDUI from '../screens/ReloadSDUI';
import SettingNewUI from '../screens/SettingNewUI'
import Help from '../screens/Help';
import CustomIcon from '../components/CustomIcon';
import { moderateScale } from '../utils/Scaling';
import * as varProvider from '../utils/VarProvider';
import { translate } from '../locales/i18n';
import PdfView from '../screens/PdfView';
import MyInstitutes from '../screens/MyInstitutes';
import SettingHelpCenter from '../screens/SettingHelpCenter';
import TutorialGuide from '../screens/TutorialGuide';
import VpnInfo from '../screens/VpnInfo';
import { TransitionPresets, createStackNavigator } from '@react-navigation/stack';
import * as connection from '../utils/Connection';
import { TabBar } from '../components/BottomTabITem/TabBar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CommonFontStyles } from '../fonts';
import LinearGradient from 'react-native-linear-gradient';
import NotificationTabBar from '../utils/NotificationTabBar';
import DeviceInfo from 'react-native-device-info';
import BrowserViewAlert from '../screens/BrowserViewAlert';
import EStyleSheet from 'react-native-extended-stylesheet';
import UniversalSearchTabBar from '../utils/UniversalSearchTabBar';
import ShareArticle from '../components/ShareArticle';
import InstituteLoader from '../screens/InstituteLoader';
import { PortalProvider } from '@gorhom/portal';
import ArticleNotifier from '../screens/ArticleNotifier';
import * as colorUtils from '../utils/colorUtils';
import screenNames from './screenNames';
import MyOrders from '../screens/MyOrders';
import AICurate from '../screens/AICurate';
import AIChatBot from '../screens/AIChatBot';
import CheckingVerifyIDPModal from '../components/CheckingVerifyIDPModal';
import DynamicViewScreen from '../screens/DynamicViewScreen';
import DynamicLogin from '../screens/DynamicLogin';
import LoggedinDynamicScreen from '../screens/LoggedinDynamicScreen';
// stack navigator for authentication screens, when user is not logged in to the app
const NotLoggedInStack = createStackNavigator();
export function NotLoggedIn() {
  return (
    <PortalProvider>
      <NotLoggedInStack.Navigator
        initialRouteName='Login'
        headerLayoutPreset='left'
      >
        <RootStack.Group
          screenOptions={{
            headerMode: 'screen', ...TransitionPresets.ModalSlideFromBottomIOS,
          }}
        >
          <NotLoggedInStack.Screen
            name="Login"
            component={Login}
            options={{
              headerShown: false,
            }}
          />
          <NotLoggedInStack.Screen
            name="DynamicViewScreen"
            component={DynamicViewScreen}
            options={{
              headerShown: false
            }}
          />
          <NotLoggedInStack.Screen
            name="Tutorials"
            component={Tutorial}
            options={{
              headerShown: false
            }}
          />
          <RootStack.Screen
            name="Maintenance"
            component={Maintenance}
            options={{
              headerShown: false
            }}
          />
          <RootStack.Screen
            name="ReloadSDUI"
            component={ReloadSDUI}
            options={{
              headerShown: false
            }}
          />
          <NotLoggedInStack.Screen
            name="PrivacyPolicy"
            component={PrivacyPolicy}
            options={PrivacyPolicy.navigationOptions}
          />
          <NotLoggedInStack.Screen
            name="UsagePolicy"
            component={UsagePolicy}
            options={{
              headerShown: false,
              navigationBarColor: EStyleSheet.value("$white"),
            }}
          />
          <NotLoggedInStack.Screen
            name="OtherSignInProtocol"
            component={OtherSignInProtocol}
            options={{
              headerShown: false
            }}
          />
          <NotLoggedInStack.Screen
            name="Help"
            component={Help}
            options={{
              headerShown: false,
              navigationBarColor: EStyleSheet.value("$white"),
            }}
          />
          <NotLoggedInStack.Screen
            name="AcceptTerms"
            component={AcceptTerms}
            options={{
              headerShown: false
            }}
          />
          <NotLoggedInStack.Screen
            name="SimpleBrowserView"
            component={SimpleBrowserView}
            options={SimpleBrowserView.navigationOptions}
          />
        </RootStack.Group>
        <RootStack.Group
          screenOptions={{
            headerShown: false,
            presentation: 'transparentModal'
          }}
        >
          <RootStack.Screen
            name="AIChatBot"
            component={AIChatBot}
          />
        </RootStack.Group>
      </NotLoggedInStack.Navigator>
    </PortalProvider>
  );
}

//universal-search top tab navigator
const UniversalSearchStack = createMaterialTopTabNavigator();
export function _UniversalSearch(props) {
  return (
    <LinearGradient style={{ width: "100%", height: "100%", paddingTop: moderateScale(120, 0.2) }} colors={colorUtils.LinearBg()} useAngle={true} angle={169}>
      <UniversalSearchStack.Navigator
        tabBar={(props) => <UniversalSearchTabBar {...props} />}
        initialRouteName={varProvider.isFromUniversalWidget ? screenNames.UniversalOAArticle : props.tabIndDeepLink != null ? (props.tabIndDeepLink === "0" ? screenNames.UniversalSearchContent : screenNames.UniversalSearchSavedArticle)
          : (connection.isConnectedFun() && (props.isVPNConfigAccepted || varProvider.isVPNOptional) ?
            screenNames.UniversalSearchContent :
            screenNames.UniversalSearchSavedArticle)}
        backBehavior={false}
        screenOptions={{
          animationEnabled: Platform.OS == 'ios'
        }}
        sceneContainerStyle={{ backgroundColor: 'transparent' }}
        tabBarPosition='top'
      >
        <UniversalSearchStack.Screen name={screenNames.UniversalSearchContent} component={UniversalSearchContent} initialParams={props} />
        <UniversalSearchStack.Screen name={screenNames.UniversalOAArticle} component={AICurate} initialParams={props} />
        <UniversalSearchStack.Screen name={screenNames.UniversalSearchSavedArticle} component={UniversalSearchSavedArticle} initialParams={props} />
      </UniversalSearchStack.Navigator>
    </LinearGradient>
  );

}

//notification top tab navigator
const NotTabStack = createMaterialTopTabNavigator();
export function NotTabs({ route, navigation }) {
  const insets = useSafeAreaInsets();
  varProvider.badge = { "navigation": navigation, "route": route }
  return (
    <View style={{
      flex: 1,
      paddingBottom: insets.bottom,
      backgroundColor: EStyleSheet.value("$white"),
    }}>
      <LinearGradient
        useAngle={true}
        angle={180}
        colors={colorUtils.HeaderBg()}
        style={{ height: DeviceInfo.hasDynamicIsland() ? moderateScale(100) : moderateScale(90) }}   >
        <View style={{
          flex: 1,
          flexDirection: 'row',
          alignItems: 'center',
          paddingStart: moderateScale(14),
          marginTop: DeviceInfo.hasDynamicIsland() ? moderateScale(40) : moderateScale(30),
        }}>
          <TouchableOpacity activeOpacity={0.9} hitSlop={{ top: moderateScale(10), bottom: moderateScale(10), left: moderateScale(10), right: moderateScale(10) }} onPress={() => navigation.goBack()}>
            <CustomIcon name='icon-left-line' size={moderateScale(16)} style={{
              color: EStyleSheet.value("$primary"),
              paddingRight: moderateScale(16, 0.3),
            }} />
          </TouchableOpacity>
          <Text style={[CommonFontStyles.header1_bold, { color: EStyleSheet.value("$text1") }]}>{translate("NOTIFICATIONS")}</Text>
        </View>
      </LinearGradient>
      <View style={{ backgroundColor: EStyleSheet.value("$bg02"), height: moderateScale(1) }} />
      <NotTabStack.Navigator
        tabBar={(props) => <NotificationTabBar {...props} />}
        backBehavior={false}
        tabBarPosition='top'
        initialRouteName={
          (varProvider.badgeCount.announcement == 0 && varProvider.badgeCount.shared > 0) ?
            'Shared' :
            'Alert'
        }
      >
        <NotTabStack.Screen name="Alerts" component={Annoucements} initialParams={route.params} />
        <NotTabStack.Screen name="Shared" component={Shared} initialParams={route.params} />
      </NotTabStack.Navigator>
    </View>
  );
}

// <============= main bottom tab navigator ==============>
const BottomTabStack = createBottomTabNavigator();
export function BottomTabs() {
  return (
    <>
      <PortalProvider>
        <BottomTabStack.Navigator
          initialRouteName='Home'
          backBehavior='initialRoute'
          tabBar={(props) => !varProvider.isUniversalSearchActive && <TabBar {...props} />} >
          <BottomTabStack.Screen
            name={"Home"}
            component={Home}
            options={{
              headerShown: false,
              tabBarLabel: translate("HOME"),
              tabBarIcon: ({ focused, color }) => (
                <CustomIcon name={"icon_home"} style={{ fontSize: moderateScale(18, 0.1), marginTop: 4 }} color={color} />
              ),
            }} />

          <BottomTabStack.Screen
            name={"Eresources"}
            component={Content}
            options={{
              headerShown: false,
              tabBarLabel: translate("ERESOURCES"),
              tabBarIcon: ({ focused, color }) => (
                <CustomIcon name={"icon_content"} style={{ fontSize: moderateScale(18, 0.1), marginTop: 4 }} color={color} />
              ),
            }} />

          <BottomTabStack.Screen
            name={"Collections"}
            component={Collections}
            options={{
              headerShown: false,
              tabBarLabel: translate("COLLECTIONS"),
              tabBarIcon: ({ focused, color }) => (
                <CustomIcon name={"icon_collections"} style={{ fontSize: moderateScale(18, 0.1), marginTop: 4 }} color={color} />
              ),
            }} />
          <BottomTabStack.Screen
            name={"ProfileInstitute"}
            component={ProfileInstitute}
            options={{
              headerShown: false,
              tabBarLabel: translate("PROFILE"),
              tabBarIcon: ({ color }) => (
                <CustomIcon name={"icon-profile-line"} style={{ fontSize: moderateScale(18, 0.1), marginTop: 4 }} color={color} />
              ),
            }} />

        </BottomTabStack.Navigator>
      </PortalProvider>
    </>
  );
}

/* root stack navigator for all screens, when user has logged in to the app
   this will have root screen as bottom tab navigator 
*/
const RootStack = createStackNavigator();
export function Root({ route, navigation }) {
  if (route.state) {
    navigation.setOptions({
      tabBarVisible: route.state.index > 0 ? false : true,
    });
  }
  return (
    <PortalProvider>
      <RootStack.Navigator
        initialRouteName='Root'
        headerLayoutPreset='left'
        screenOptions={{ headerMode: 'screen', navigationBarColor: "transparent" }}>
        <RootStack.Screen
          name="Root"
          component={BottomTabs}
          options={{
            headerShown: false,
            navigationBarColor: EStyleSheet.value("$secondary")
          }}
        />
        <RootStack.Group
          screenOptions={{ headerMode: 'screen', ...TransitionPresets.ModalSlideFromBottomIOS, navigationBarColor: "transparent" }}
        >
          <RootStack.Screen
            name="SettingHelpCenter"
            component={SettingHelpCenter}
            options={SettingHelpCenter.navigationOptions}
          />
          <RootStack.Screen
            name="Help"
            component={Help}
            options={{
              headerShown: false,
              navigationBarColor: EStyleSheet.value("$white"),
            }}
          />
          <RootStack.Screen
            name="MyInstitutes"
            component={MyInstitutes}
            options={{
              headerShown: false
            }}
          />
          <RootStack.Screen
            name="DynamicViewScreen"
            component={DynamicViewScreen}
            options={{
              headerShown: false
            }}
          />
          <RootStack.Screen
            name="PrivacyPolicy"
            component={PrivacyPolicy}
            options={PrivacyPolicy.navigationOptions}
          />
          <RootStack.Screen
            name="AddInstitute"
            component={AddInstitute}
            options={{
              headerShown: false
            }}
          />
          <RootStack.Screen
            name="TutorialGuide"
            component={TutorialGuide}
            options={TutorialGuide.navigationOptions}
          />
          <RootStack.Screen
            name="BarcodeScanner"
            component={BarcodeScanner}
            options={{
              headerShown: false
            }}
          />
          <RootStack.Screen
            name="BrowserView"
            component={BrowserView}
            options={{
              headerShown: false
            }}
          />
          <RootStack.Screen
            name="ArticleView"
            component={ArticleView}
            options={ArticleView.navigationOptions}
          />
          <RootStack.Screen
            name="Highlights"
            component={Highlights}
            options={Highlights.navigationOptions}
          />
          <RootStack.Screen
            name="MoveToCollection"
            component={MoveToCollection}
            options={MoveToCollection.navigationOptions}
          />
          <RootStack.Screen
            name="Services"
            component={Services}
            options={Services.navigationOptions}
          />
          <RootStack.Screen
            name="UsagePolicy"
            component={UsagePolicy}
            options={{
              headerShown: false,
              navigationBarColor: EStyleSheet.value("$white"),
            }}
          />
          <RootStack.Screen
            name="Notifications"
            component={NotTabs}
            options={{ headerShown: false }}
          />
          <RootStack.Screen
            name="ArticleNotifier"
            component={ArticleNotifier}
            options={{ headerShown: false }}
          />
          <RootStack.Screen
            name="AcceptTerms"
            component={AcceptTerms}
            options={{
              headerShown: false
            }}
          />
          <RootStack.Screen
            name="PDFView"
            component={PdfView}
            options={PdfView.navigationOptions}
          />
          <RootStack.Screen
            name="JournalArticles"
            component={JournalArticles}
            options={{
              headerShown: false
            }}
          />

          <RootStack.Screen
            name="MyOrders"
            component={MyOrders}
            options={{ headerShown: false }} />

          <RootStack.Screen
            name="AICurate"
            component={AICurate}
            options={{ headerShown: false }} />

          <RootStack.Screen
            name="SimpleBrowserView"
            component={SimpleBrowserView}
            options={SimpleBrowserView.navigationOptions}
          />
          <RootStack.Screen
            name="VpnInfo"
            component={VpnInfo}
            options={{
              headerShown: false,
              navigationBarColor: EStyleSheet.value("$white"),
            }}
          />
          <RootStack.Screen
            name="ProfileInstitute"
            component={ProfileInstitute}
            options={{
              headerShown: false
            }}
          />
          <RootStack.Screen
            name="Maintenance"
            component={Maintenance}
            options={{
              headerShown: false
            }}
          />
          <RootStack.Screen
            name="ReloadSDUI"
            component={ReloadSDUI}
            options={{
              headerShown: false
            }}
          />
          <RootStack.Screen
            name="SettingNewUI"
            component={SettingNewUI}
            options={{
              headerShown: false
            }}
          />
          <RootStack.Screen
            name="CheckingVerifyIDPModal"
            component={CheckingVerifyIDPModal}
            options={{
              headerShown: false
            }}
          />
        </RootStack.Group>
        <RootStack.Group screenOptions={{
          headerShown: false,
          presentation: 'transparentModal'
        }}>
          <RootStack.Screen
            name="Tags"
            component={Tags}
          />
          <RootStack.Screen
            name="NotificationData"
            component={NotificationData}
          />
          <RootStack.Screen
            name="BrowserViewAlert"
            component={BrowserViewAlert}
          />
          <RootStack.Screen
            name="AddTagMoveToSaveArticle"
            component={AddTagMoveToSaveArticle}
          />
          <RootStack.Screen
            name="ShareArticle"
            component={ShareArticle}
          />
          <RootStack.Screen
            name="InstituteLoader"
            component={InstituteLoader}
          />
          <RootStack.Screen
            name="AIChatBot"
            component={AIChatBot}
          />
        </RootStack.Group>
      </RootStack.Navigator>
    </PortalProvider>
  );
}

