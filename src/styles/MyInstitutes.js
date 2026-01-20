
import { Platform } from 'react-native';
import EStyleSheet from 'react-native-extended-stylesheet';
import { moderateScale } from '../utils/Scaling';
import DeviceInfo from 'react-native-device-info';
import { getStatusBarHeight } from '../components/IPhoneXHelper';

const topPadding = Platform.OS == "ios" ?
  DeviceInfo.hasDynamicIsland() ? getStatusBarHeight() + moderateScale(40) + moderateScale(50) :
    getStatusBarHeight() + moderateScale(20) + moderateScale(50) :
  DeviceInfo.hasNotch() ? getStatusBarHeight() + moderateScale(24) + moderateScale(50) : getStatusBarHeight() + moderateScale(20) + moderateScale(50);

const styles = EStyleSheet.create({
  mainContainer: {
    flex: 1
  },
  profileContainer: {
    flex: 1,
    paddingVertical: moderateScale(8, 0.3),
    flexDirection: "row",
    // backgroundColor: "$profileBg"
  },
  containerStyle: {
    paddingTop: topPadding
  },
  instituteItem: {
    flexDirection: 'row',
    // paddingHorizontal: 16,
    marginHorizontal: moderateScale(16, 0.3),
    // backgroundColor: '$profileBg',
    paddingVertical: moderateScale(10, 0.3),
    borderBottomWidth: 0.5,
    borderBottomColor: "$iconNAV"
  },
  lastInstituteItem: {
    borderBottomWidth: 0
  },
  instituteItemLeft: {
    alignItems: "flex-start",
    flex: 1,
  },
  instituteItemRight: {
    alignItems: "flex-end",
    // width: "30%",
    justifyContent: 'flex-start',
    // textAlign: "right"
  },
  instituteName: {
    fontSize: moderateScale(14, 0.3),
    fontWeight: 'bold',
    color: "#333"
  },
  instituteNameOffline: {
    fontSize: moderateScale(14, 0.3),
    fontWeight: 'bold',
    color: "#333",
    opacity: 0.5
  },
  selInstituteName: {
    color: "$primary"
  },
  userStatus: {
    fontSize: moderateScale(12, 0.3),
    fontWeight: 'bold',
    color: "grey"
  },
  userStatusOffline: {
    fontSize: moderateScale(12, 0.3),
    fontWeight: 'bold',
    color: "grey",
    opacity: 0.5,
  },
  selectedIcon: {
    color: "$primary",
    padding: moderateScale(4, 0.3),
    fontSize: moderateScale(14)
  },
  selectedIconOffline: {
    color: "$primary",
    opacity: 0.5,
    padding: moderateScale(4, 0.3),
    fontSize: moderateScale(14)
  },
  noInstituteView: {
    paddingHorizontal: moderateScale(16, 0.3),
    paddingVertical: moderateScale(12, 0.3)
  },
  noInstituteText: {
    fontSize: moderateScale(14, 0.3),
    fontWeight: 'bold',
    color: "grey"
  },
  switchLoadingView: {
    flex: 1,
    justifyContent: 'center'
  },
  switchLoading: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    opacity: 0.5,
    backgroundColor: 'grey',
  },
  aichatBotbottom: {
    bottom: moderateScale(20)
  }
});

export default styles;