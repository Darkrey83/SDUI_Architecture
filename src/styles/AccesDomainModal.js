import EStyleSheet from 'react-native-extended-stylesheet';
import { moderateScale } from '../utils/Scaling';
import DeviceInfo from 'react-native-device-info';
import { getStatusBarHeight } from '../components/IPhoneXHelper';
import { Dimensions, Platform } from 'react-native';

const styles = EStyleSheet.create({
  mainView: {
    marginTop: Platform.OS == "ios" ? DeviceInfo.hasDynamicIsland() ? moderateScale(60) : getStatusBarHeight() + moderateScale(10) : getStatusBarHeight(),
    borderRadiusTopEnd: 5,
    backgroundColor: 'white',
    paddingBottom: DeviceInfo.hasNotch() || DeviceInfo.hasDynamicIsland() ? moderateScale(15) : 10,
    borderTopRightRadius: moderateScale(12),
    borderTopLeftRadius: moderateScale(12),
    flex: 1,
    paddingBottom: moderateScale(28)
  },
  withoutmodalView: {
    height: '100%',
    width: '100%',
    paddingBottom: moderateScale(12)
  },
  withoutmodalViewPadding: {
    padding: moderateScale(8)
  },
  withmodalViewPadding: {
    padding: moderateScale(16)
  },
  modalStyle: {
    margin: 0,
    flex: 1,
    justifyContent: 'flex-end',

  },
  logo: {
    backgroundColor: "$bg02",
    borderRadius: moderateScale(4),
    height: moderateScale(54),
    width: moderateScale(54),
    marginEnd: moderateScale(12)
  },
  articleTitle: {
    flex: 1,
    color: "$text1",
    fontSize: moderateScale(14),
  },
  flexRow: {
    flexDirection: "row",
    alignItems: 'center',
  },
  border: {
    borderBottomWidth: moderateScale(0.2),
    marginTop: moderateScale(4),
    borderColor: "$text8",
  },
  continueTextContainer: {
    width: moderateScale(140, 0.3),
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: "$primary",
    paddingVertical: moderateScale(10),
    borderRadius: moderateScale(4),
    marginEnd: moderateScale(16)
  },
  continueButtonText: {
    color: '$white',
    textAlign: 'center',

  },
  continueButtonText2: {
    color: '$text11',
    fontSize: moderateScale(13)
  },
  bottomView: {
    paddingVertical: moderateScale(10),
    backgroundColor: "$bg05",
    paddingHorizontal: moderateScale(16),
    marginTop: moderateScale(4)
  },
  borderText: {
    paddingVertical: moderateScale(8),
    width: moderateScale(50),
    borderColor: "$bg08",
    borderWidth: moderateScale(1),
    borderRadius: moderateScale(16),
    marginStart: moderateScale(6),
    paddingVertical: moderateScale(6),
    fontSize: moderateScale(12),
    textAlign: "center",
  },
  itemTitle: {
    marginTop: moderateScale(13),
    margoinBottom: moderateScale(11),
    color: "$text2"
  },
  itemView: {
    borderWidth: 1,
    borderColor: "$bg06",
    width: moderateScale(34),
    height: moderateScale(34),
    justifyContent: "center",
    alignItems: "center",
    borderRadius: moderateScale(18),
    marginEnd: moderateScale(6)
  },
  selectedItemView: {
    borderWidth: 1,
    backgroundColor: "$primary",
    borderColor: "$primary",
    width: moderateScale(34),
    height: moderateScale(34),
    justifyContent: "center",
    alignItems: "center",
    borderRadius: moderateScale(16),
    marginEnd: moderateScale(6)
  },
  domainItemText: {
    color: "$text7"
  },
  selectedDomainItemText: {
    color: "$white"
  },
  mainProgressiveView: {
    width: "100%",
    position: "absolute",
    bottom: 0,
  },
  innerProgressView: {
    width: Dimensions.get('window').width - moderateScale(32),
    backgroundColor: "$primary",
    paddingVertical: moderateScale(6),
    paddingHorizontal: moderateScale(12),
    flexDirection: "row",
  },
  senderIconView: {
    backgroundColor: "$bg02",
    borderRadius: 4
  },
});

export default styles;