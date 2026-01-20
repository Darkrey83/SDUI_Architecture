import { Platform } from 'react-native';
import DeviceInfo from 'react-native-device-info';
import EStyleSheet from 'react-native-extended-stylesheet';
import { moderateScale } from '../utils/Scaling';
import { getStatusBarHeight } from '../components/IPhoneXHelper';

export const libViewHeignt = Platform.OS == "ios" ?
  DeviceInfo.hasDynamicIsland() ? getStatusBarHeight() + moderateScale(40) + moderateScale(44) + moderateScale(36) :
    getStatusBarHeight() + moderateScale(20) + moderateScale(44) + moderateScale(36) :
  DeviceInfo.hasNotch() ?
    getStatusBarHeight() + moderateScale(24) + moderateScale(44) + moderateScale(36) :
    getStatusBarHeight() + moderateScale(20) + moderateScale(44) + moderateScale(36)
const styles = EStyleSheet.create({
  scrollViewMain: {
    paddingTop: libViewHeignt - 8,
    paddingBottom: moderateScale(80)
  },
  mainContainer: {
    flex: 1,
  },
  forceUpdatesubTitleStyle: {
    fontSize: moderateScale(15, 0.3),
    color: "$text5",
    fontWeight: "bold"
  },
  storeLink: {
    color: '$secondary'
  },
  rowCenter: {
    flexDirection: 'row',
    alignItems: 'center'
  },
  row: {
    flexDirection: 'row'
  },
  switchLoadingView: {
    flex: 1,
    justifyContent: 'center'
  },
  aichatBotbottom: {
    bottom: moderateScale(20)
  }
});

export default styles;