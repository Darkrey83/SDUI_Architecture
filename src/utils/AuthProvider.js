import { Linking } from 'react-native';
import * as sqlProvider from './SqlProvider';
import * as apiProvider from './ApiProvider';
import * as varProvider from './VarProvider';
import * as commonFunProvider from './CommonFunProvider';
import SplashScreen from 'react-native-splash-screen'
import AsyncStorage from '@react-native-async-storage/async-storage';
import NativeReachabilityModule from '../components/NativeReachabilityModule';
import env from 'react-native-config'

// Fetch the token from storage then navigate to our appropriate place
export async function _bootstrapAsync() {
  // in case of ios check if device is jail broken or not
  const isJailbroken = Platform.OS === 'ios' ? await NativeReachabilityModule.checkIfJailBroken() : false;
  if (isJailbroken) {
    return "jailBroken"
  }
  const userToken = await AsyncStorage.getItem('isLoggedIn');
  return new Promise(async (resolve, reject) => {
    SplashScreen.hide();
    var flag = (userToken == "true");
    varProvider.loginFlag = flag;
    // This will switch to the App screen or Auth screen and this loading screen will be unmounted and thrown away.
    apiProvider.initApi(); // to initialize apollo client and refreshToken process
    sqlProvider.initDatabase(); // to intialize offline database (sqlite)
    sqlProvider.initAnalyticsDatabase(); // to initialize analytics database (sqlite)
    try {
      const deepUrl = await Linking.getInitialURL();
      if (deepUrl) {
        //parse and check if it is welcome mail url or reset password url or verification email url
        varProvider.deepLinkUrl = decodeURIComponent(deepUrl);
        const redirectUrl = commonFunProvider.extractValue(varProvider.deepLinkUrl).extractedUrl;
        // console.log("Includes BP:", commonFunProvider.extractValue(varProvider.deepLinkUrl).includesBp);
        // console.log("Includes BS:", commonFunProvider.extractValue(varProvider.deepLinkUrl).includesBs);
        // console.log("URL:===>", redirectUrl, "====",);
        if (redirectUrl?.includes(env.DEEPLINK_URL)) {
          varProvider.isPrefixAvailable = false;
        } else {
          varProvider.isPrefixAvailable = true;
        }
      }
      resolve(flag)
    }
    catch (err) {
      // console.log('An error occurred getting initial url: ' + err);
      resolve(flag)
    };
  })
}