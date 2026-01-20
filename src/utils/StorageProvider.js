import { Platform } from 'react-native';
import userDefaults from 'react-native-user-defaults';
import SharedPreferences from 'react-native-shared-preferences';
import env from 'react-native-config'

/*
  Native Storage: useful when we want to store and fetch data from both React Native and Native code(Java, Objective C, Swift)
  Android: SharedPreferences
  iOS: UserDefaults
*/

// to store key-values in native storage
export function setItem(key, value) {
  return new Promise((resolve, reject) => {
    if (Platform.OS == "ios") {
      userDefaults.set(key, value, env.APP_GROUP_SHARE).then((data) => {
        resolve(data);
      }).catch((error) => {
        reject(error);
      });
    } else {
      SharedPreferences.setItem(key, value);
      resolve();
    }
  });
}

// to fetch data from native storage for provided key
export function getItem(key) {
  return new Promise((resolve, reject) => {
    if (Platform.OS == "ios") {
      userDefaults.get(key, env.APP_GROUP_SHARE).then((data) => {
        resolve(data);
      }).catch((error) => {
        resolve();
        // reject(error);
      });
    } else {
      SharedPreferences.getItem(key, (data) => {
        resolve(data);
      });
    }
  });
}

// to clear all items from native storage
export function clearItems() {
  return new Promise((resolve, reject) => {
    if (Platform.OS == "ios") {
      userDefaults.empty(env.APP_GROUP_SHARE).then((data) => {
        resolve(data);
      }).catch((error) => {
        reject(error);
      });
    } else {
      SharedPreferences.clear();
      resolve();
    }
  });
}
