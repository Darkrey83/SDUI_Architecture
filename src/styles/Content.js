import { Platform } from 'react-native';
import EStyleSheet from 'react-native-extended-stylesheet';
import { moderateScale } from '../utils/Scaling';
import { getStatusBarHeight } from '../components/IPhoneXHelper';
import DeviceInfo from 'react-native-device-info';

const topPadding = Platform.OS == "ios" ?
  DeviceInfo.hasDynamicIsland() ? getStatusBarHeight() + moderateScale(40) + moderateScale(44) + moderateScale(22) :
    getStatusBarHeight() + moderateScale(20) + moderateScale(44) + moderateScale(22) :
  DeviceInfo.hasNotch() ?
    getStatusBarHeight() + moderateScale(24) + moderateScale(44) + moderateScale(22) :
    getStatusBarHeight() + moderateScale(20) + moderateScale(44) + moderateScale(22)

const styles = EStyleSheet.create({
  mainContainer: {
    flex: 1,
  },
  drawerMainContainer: {
    flex: 1,
    paddingTop: topPadding
  },
  rowCenter: {
    flexDirection: 'row',
    alignItems: 'center'
  },
  newHeaderContainer: {
    flexDirection: "row"
  },
  newTopHeaderContainer: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    marginHorizontal: moderateScale(12, 0.3),
    marginVertical: moderateScale(16, 0.3),
  },
  newMenuButtonContainer: {
    justifyContent: "center",
  },
  newMenuButtonIcon: {
    color: "$primary",
    padding: moderateScale(4, 0.3),
    fontSize: moderateScale(18, 0.3)
  },
  menuArrowButtonIcon: {
    color: "$primary",
    padding: moderateScale(4, 0.3),
    fontSize: moderateScale(10, 0.3)
  },
  menuArrowChildButtonIcon: {
    color: "$primary",
    padding: moderateScale(4, 0.3),
    fontSize: moderateScale(10, 0.3),
    marginHorizontal: moderateScale(4, .3),
  },
  newHeaderLeftButtonView: {
    alignItems: 'center',
    flex: 1,
    flexDirection: 'row',
    marginLeft: moderateScale(8, .3),
  },
  marginStartTopBtn: {
    marginStart: moderateScale(16, 0.3)
  },
  marginStartTopBtn: {
    fontSize: moderateScale(16, 0.3),
    color: "$text2",
    paddingBottom: moderateScale(2)
  },
  childLeftButtonText: {
    fontSize: moderateScale(16, 0.3),
    color: "$text2",
    paddingBottom: moderateScale(2)
  },
  newHeaderRightButtonView: {
    alignItems: "flex-end",
    justifyContent: "center",
  },
  newHeaderLeftButtonText: {
    fontSize: moderateScale(16, 0.3),
    color: "$text2",
    paddingBottom: moderateScale(2)
  },
  newHeaderRightButtonIcon: {
    color: "$iconOther",
    padding: moderateScale(4, 0.3),
    fontSize: moderateScale(18, 0.3)
  },
  newHeaderSecondRightButtonView: {
    alignItems: "flex-end",
    justifyContent: "center",
    marginRight: moderateScale(8)
  },
  loaderIndicator: {
    paddingVertical: moderateScale(12),
    alignItems: "center",
  },
  switchLoadingView: {
    flex: 1,
    justifyContent: 'center'
  },
  hitSlop: {
    top: moderateScale(12),
    bottom: moderateScale(12),
    left: moderateScale(12),
    right: moderateScale(12),
  },
  chipWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: "$bg04",
    borderColor: '$primary',
    borderWidth: moderateScale(1),
    borderRadius: moderateScale(4),
    paddingVertical: moderateScale(6),
    paddingHorizontal: moderateScale(6),
    marginEnd: moderateScale(10),
  },
  chipsContainer: {
    flexGrow: 1,
    paddingStart: moderateScale(16),
    marginBottom: moderateScale(10),
  },
  chipsSubContainer: {
    paddingEnd: moderateScale(20)
  },
  chipIconWrapper: {
    // height: moderateScale(18),
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'column',
    marginLeft: moderateScale(8),
    borderWidth: moderateScale(1),
    borderColor: 'transparent',
  },
  iconOutlined: {
    color: "$primary",
    fontSize: moderateScale(14)
  },
  chipText: {
    fontSize: moderateScale(11, 0.3),
    color: "$text3",
  },
  appliedFilterText: {
    fontSize: moderateScale(12, 0.3),
    color: "$text3",
  },
  clearAllText: {
    fontSize: moderateScale(12, 0.3),
    color: "$scarlet",
  },
  floatingView: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    margin: moderateScale(30),
  },
  floatingBg: {
    borderRadius: moderateScale(58) / 2,
    width: moderateScale(58),
    justifyContent: 'center',
    alignItems: 'center',
    height: moderateScale(58),
    backgroundColor: '$primary',
    shadowColor: "$shadow2",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.30,
    shadowRadius: 4.65,
    elevation: 10,
  },
  orderIcon: {
    color: '$white',
    fontSize: moderateScale(24)
  },
  containerStyle: {
    justifyContent: 'center',
    height: "100%"
  },
  filterListStyle: {
    marginTop: moderateScale(10)
  },
  bottomPaddingList: {
    paddingBottom: moderateScale(90)
  },
  loaderView: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center"
  },
  aichatBotbottom: {
    bottom: moderateScale(20)
  }
});

export default styles;