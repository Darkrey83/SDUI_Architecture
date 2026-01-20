//  Created by react-native-create-bridge
import { NativeModules, NativeEventEmitter, Platform } from 'react-native'

const { NativeReachabilityModule } = NativeModules;
this.eventEmitter = new NativeEventEmitter(NativeReachabilityModule);
export default {
  eventEmitter,
  initReachabilityWithHost(strHost) {
    return NativeReachabilityModule.initReachabilityWithHost(strHost);
  },
  clearWebCache() {
    return NativeReachabilityModule.clearWebCache();
  },
  updateCampusStatus(isOnCampus) {
    return NativeReachabilityModule.updateCampusStatus(isOnCampus);
  },
  updateProxyDetailAndToken(refreshToken, whitelistDomains, proxyDetail, isLoggedOut, shouldAddAutomatically) {
    shouldAddAutomatically = shouldAddAutomatically ? shouldAddAutomatically : false;
    return NativeReachabilityModule.updateProxyDetailAndToken(refreshToken, whitelistDomains, proxyDetail, isLoggedOut, shouldAddAutomatically);
  },
  checkVPNAvailability() {
    return NativeReachabilityModule.checkVPNAvailability();
  },
  async checkIfVPNCreated() {
    return await NativeReachabilityModule.checkIfVPNCreated();
  },
  async isDebugMode() {
    return await NativeReachabilityModule.isDebugMode();
  },
  async checkIfJailBroken() {
    return await NativeReachabilityModule.checkIfJailBroken();
  },
  async checkIfVPNConnected() {
    return await NativeReachabilityModule.checkIfVPNConnected();
  },
  async checkExistFile(path, fileName) {
    let file;
    await NativeReachabilityModule.checkFile(path, fileName)
      .then((res) => {
        file = res;
      });
    return file;
  }
}
