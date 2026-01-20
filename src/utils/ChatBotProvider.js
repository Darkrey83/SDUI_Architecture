import * as varProvider from './VarProvider';
import DeviceInfo from "react-native-device-info";
import { getLocales, getTimeZone } from "react-native-localize";
import { RSA } from "react-native-rsa-native";
import config from "../config/config";
import { defaultTriggers, TriggerKeys } from "./defaultTriggers";
import { translate } from "../locales/i18n";
import env from 'react-native-config'
import * as connection from '../utils/Connection'

//Error keys with inital counter
const errorCounters = {
  'noInstituteFound': 0,
  'accountNotFound': 0,
  'passwordNotMatch': 0,
  'ssoAuthFailed': 0,
  'genericError': 0,
  'contentNotFound': 0,
  'contentNotLoading': 0,
  'contentAccessDenied': 0,
  "accountAlreadyExists": 0,
  "eResourceNotLoading": 0,
  "eResourceNotAccess": 0
};

//Error questions translations
export const questions = {
  "noInstituteFound": translate("UNABLE_TO_FIND_INST"),
  "accountNotFound": (isSignUpExist) => {
    return isSignUpExist ? translate("UNABLE_TO_FIND_EMAIL_SIGN_UP") : translate("UNABLE_TO_FIND_EMAIL")
  },
  "passwordNotMatch": translate("RESET_PASSWORD_TRIGGER"),
  "ssoAuthFailed": translate("SSO_FAILED_TRIGGER"),
  "genericError": translate("GENERIC_ERROR_TRIGGER"),
  "contentNotFound": translate("NO_CONTENT_FOUND_TRIGGER"),
  "contentNotLoading": translate("NO_CONTENT_LOADING"),
  "contentAccessDenied": translate("USER_CATEGORY_EXPIRED_CONTENT_NOT_ACCESSIBLE"),
  "accountAlreadyExists": translate("ACCOUNT_ALREADY_EXISTS_TRIGGER"),
  "eResourceNotLoading": translate("BROWSER_PUBLISHER_TRIGGER"),
  "eResourceNotAccess": translate("PUBLISHER_SUBSCRIPTION_EXPIRED_TRIGGER"),
}


export async function triggerAIChatBot(props) {
  if (props.screenNames === varProvider.activeScreen && connection.isConnected) {
    await incrementErrorCounter(props);
  }
}

async function incrementErrorCounter(props) {
  const errorCode = props.errorCode;
  if (errorCode) {
    if (props.userClicked || props.reset || props.fullScreenModal) {
      let tempJson = await createTempJson(props);
      runCheckArrayFunc(tempJson);
    } else {
      // Increment the counter for the specific error code
      errorCounters[errorCode]++;
      console.log(`${errorCode} Error Occurred ${errorCounters[errorCode]} time(s)`, defaultTriggers?.triggers[errorCode]?.count);

      // Check if the counter reaches the threshold for this error code
      if (errorCounters[errorCode] >= defaultTriggers?.triggers[errorCode]?.count) {
        let tempJson = await createTempJson(props);
        runCheckArrayFunc(tempJson);

        // Reset the counter after triggering
        errorCounters[errorCode] = 0;
      }
    }
  } else {
    let tempJson = await createTempJson(props);
    runCheckArrayFunc(tempJson);
  }
}

async function encryptAuthId(authId) {
  try {
    const encodedMessage = await RSA.encrypt(authId, config.AIChatBotEncryptKey);
    return encodedMessage;
  } catch (err) {
    // console.error("Encryption failed:", err);
    throw err;
  }
}

async function createTempJson(props) {
  try {
    const userPrompt = defaultTriggers.triggers[props.errorCode]?.showTooltip ?? false;
    const instituteId = varProvider.loginFlag ? varProvider.currentInstituteId : varProvider.instituteId;
    const instituteName = varProvider.loginFlag ? varProvider.currentInstituteName : varProvider.instituteName;
    const deviceId = await DeviceInfo.getUniqueId();
    const authId = varProvider.loginFlag ? `ui_${varProvider.userId}` : `di_${deviceId}`;
    const protocolNames = props.AuthType && props.AuthType
      .filter(item => typeof item === 'object' && item.protocol)
      .map(item => item.protocol.name)
      .join(", ");

    const tempJson = {
      deviceId: deviceId,
      Language: getLocales()[0].languageCode,
      tz: getTimeZone(),
      userPrompt: userPrompt,
      authId: await encryptAuthId(authId),
      ...((varProvider.loginFlag && varProvider.currentUserStatus) && { userStatus: varProvider.currentUserStatus }),
      ...(props.errorCode && { errorCode: props.errorCode }),
      ...(protocolNames && { AuthType: protocolNames }),
      ...((varProvider.userId && varProvider.loginFlag) && { UserId: varProvider.userId }),
      ...(instituteId && { InstituteId: instituteId }),
      ...(instituteName && { instituteName: instituteName }),
      ...(props.userClicked && { userClicked: props.userClicked }),
      ...(props.fullScreenModal && { fullScreenModal: props.fullScreenModal }),
      ...(props.VPNConfigured && { VPNConfigured: props.VPNConfigured }),
      ...(props.currentUrl && { currentUrl: props.currentUrl }),
      ...(!env.DEEPLINK_URL.includes("app.myloft") && { standaloneURL: env.DEEPLINK_URL })
    }
    if (props.errorCode) {
      if (props.errorCode === TriggerKeys.AccountNotFound) {
        tempJson.question = questions[props.errorCode](props.signUpExist);
      } else {
        tempJson.question = questions[props.errorCode]
      }
    }
    return tempJson;
  } catch (error) {
    // console.error("Error creating tempJson:", error);
  }
}

const runCheckArrayFunc = (props) => {
  varProvider.chatBotTriggerObserver?.next(props);
};

export function resetErrorCounters(errorCode = null) {
  if (errorCode) {
    if (errorCounters.hasOwnProperty(errorCode)) {
      errorCounters[errorCode] = 0;
      // console.log(`Error counter for code ${errorCode} has been reset to 0`);
    } else {
      // console.warn(`Error code ${errorCode} does not exist in errorCounters`);
    }
  } else {
    // Reset all error counters if no specific code is provided
    Object.keys(errorCounters).forEach(key => {
      errorCounters[key] = 0;
    });
    // console.log("All error counters have been reset:", errorCounters);
  }
}
