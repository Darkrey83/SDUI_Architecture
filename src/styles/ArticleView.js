import { Platform } from 'react-native';
import EStyleSheet from 'react-native-extended-stylesheet';
import { moderateScale } from '../utils/Scaling';
import { getStatusBarHeight } from '../components/IPhoneXHelper';
import DeviceInfo, { isTablet } from 'react-native-device-info';
var statusBarHeight = getStatusBarHeight();

const styles = EStyleSheet.create({
  mainContainer: {
    flex: 1,
  },
  safeAreaContainer: {
    flex: 1,
  },
  webViewContainer: {
    flex: 1,
  },
  webview: {
    marginHorizontal: moderateScale(16),
    backgroundColor: 'transparent'
  },
  shareVia: {
    marginLeft: 30,
    textAlign: "left",
    fontSize: moderateScale(18, 0.3),
    color: '#333',
  },
  shareViaContainer: {
    flexBasis: 0,
    flexGrow: 1,
    paddingVertical: 10
  },
  grayScaleImage: {
    opacity: 0.5
  },
  ssoheaderContainer: {
    backgroundColor: "#fff",
    flexDirection: "row",
    height: 60,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
    marginTop: 0,
  },
  headerContainer: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    backgroundColor: "$white",
    flexDirection: "row",
    // height: Platform.OS == "ios" ? moderateScale(DeviceInfo.hasDynamicIsland() ? 65 + statusBarHeight : 44 + statusBarHeight, 0.2) : moderateScale(56 + statusBarHeight, 0.2),
    zIndex: 2,
    borderBottomWidth: 1,
    borderBottomColor: "$bg02"
  },
  pdfHeaderContainer: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    backgroundColor: "$white",
    flexDirection: "row",
    height: Platform.OS == "ios" ? moderateScale(44 + statusBarHeight, 0.2) : moderateScale(56 + statusBarHeight, 0.2),
    paddingTop: statusBarHeight,
    elevation: 4,
    shadowOpacity: Platform.OS == 'ios' ? 0.1 : 0.2,
    shadowRadius: 3,
    shadowColor: "black",
    zIndex: 2,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingTop: Platform.OS == "ios" ?
      DeviceInfo.hasDynamicIsland() ? getStatusBarHeight() + moderateScale(32) :
        getStatusBarHeight() + moderateScale(8) :
      DeviceInfo.hasNotch() ? getStatusBarHeight() + moderateScale(8) : getStatusBarHeight() + moderateScale(8),
    marginHorizontal: 8,
  },
  leftButtonContainer: {
    alignItems: "flex-start",
    flex: 1
  },
  leftButton: {
    alignItems: "center",
    justifyContent: "center",
    padding: 8
    // marginHorizontal: moderateScale(8, 0.3)
  },
  buttonIcon: {
    color: "$iconOther",
    padding: moderateScale(4, 0.3),
    fontSize: moderateScale(18, 0.3),
    // margin: 8
  },
  cancelButtonIcon: {
    color: "$iconOther",
    padding: moderateScale(4, 0.3),
    fontSize: moderateScale(14, 0.3),
    // margin: 8
  },
  backButtonIcon: {
    color: "$iconOther",
    padding: moderateScale(4, 0.3),
    fontSize: moderateScale(14, 0.3),
    // margin: 8
  },
  rightButton: {
    alignItems: "center",
    justifyContent: "center",
    marginRight: 8,
    padding: 8
  },
  lastRightButton: {
    marginRight: 0
  },
  popupMenuContainer: {
    margin: 0,
    flex: 1,
    justifyContent: "flex-end",
    alignItems: "center",
  },
  popupMenu: {
    backgroundColor: "$white",
    paddingBottom: moderateScale(10),
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    width: "100%"
  },
  firstItemGrid: {
    flexDirection: "row",
    alignItems: "center",
    borderBottomWidth: 1,
    borderBottomColor: "$bg08",
    paddingBottom: moderateScale(8)
  },
  leftItemContainer: {
    paddingVertical: moderateScale(8, 0.3)
  },
  leftItemText: {
    textAlign: "center",
    fontSize: moderateScale(12, 0.3)
  },
  rightItemContainer: {
    paddingVertical: moderateScale(8, 0.3)
  },
  rightItemText: {
    textAlign: "center",
    fontSize: moderateScale(16, 0.3)
  },
  itemContainer: {
    // borderBottomWidth: 1,
    // borderBottomColor: "$bg08",
    // paddingVertical: moderateScale(8, 0.3)
  },
  popoverItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: moderateScale(8, 0.3),
    marginLeft: 10
  },
  popoverShareItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: moderateScale(15, 0.3)
  },
  popoverIconContainer: {
    alignItems: 'center',
    width: moderateScale(48, 0.3)
  },
  popoverShareIconContainer: {
    marginLeft: 30,
    width: moderateScale(35, 0.3)
  },
  popoverIcon: {
    color: "#3a3a3c",
    fontSize: moderateScale(18, 0.3),
    padding: 5
  },
  popoverIconOffline: {
    color: "#3a3a3c",
    fontSize: moderateScale(18, 0.3),
    padding: 5,
    opacity: 0.5
  },
  popoverText: {
    fontSize: moderateScale(16, 0.3),
    color: "#333",
    marginLeft: 8
  },
  popoverTextOffline: {
    fontSize: moderateScale(16, 0.3),
    color: "#333",
    marginLeft: 8,
    opacity: 0.5
  },
  popoverShareText: {
    fontSize: moderateScale(16, 0.3),
    color: "$text5",
    paddingLeft: moderateScale(15, 0.3),
    fontWeight: 'bold'
  },
  popoverShareTextOffline: {
    fontSize: moderateScale(16, 0.3),
    color: "#333",
    opacity: 0.5,
    paddingLeft: moderateScale(15, 0.3),
    fontWeight: 'bold'
  },
  secondItemGrid: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: moderateScale(20)
  },
  colorItemContainer: {
    alignItems: "center"
  },
  colorItem: {
    width: moderateScale(20, 0.3),
    height: moderateScale(20, 0.3),
    borderRadius: 50,
    borderWidth: 1,
    borderColor: "#dedede",
    marginHorizontal: moderateScale(8)
  },
  colorItemSepia: {
    width: moderateScale(20, 0.3),
    height: moderateScale(20, 0.3),
    borderRadius: 50,
    borderWidth: 1,
    borderColor: "#dedede",
    marginStart: moderateScale(8)
  },
  colorWhite: {
    backgroundColor: "white"
  },
  colorTan: {
    backgroundColor: "#E3D6B7"
  },
  colorBlack: {
    backgroundColor: "#50535C"
  },
  colorBlue: {
    backgroundColor: "#2D3F68"
  },
  ttsModal: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center"
  },
  sliderContainer: {
    flexDirection: "row",
    position: "absolute",
    backgroundColor: "white",
    bottom: moderateScale(100, 0.2) + moderateScale(76, 0.2),
    right: 0,
    left: 0,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 10,
    height: moderateScale(40, 0.2),
    width: moderateScale(200, 0.2),
    elevation: 8,
    shadowOpacity: Platform.OS == 'ios' ? 0.2 : 1,
    shadowRadius: 12,
    shadowColor: "black",
    transform: [{ rotate: '-90deg' }, { translateY: -(moderateScale(70, 0.2)) }]
  },
  ttsContainer: {
    elevation: 8,
    backgroundColor: "$white",
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: moderateScale(58, 0.3),
    borderTopLeftRadius: moderateScale(12),
    borderTopRightRadius: moderateScale(12),
    shadowOpacity: Platform.OS == 'ios' ? 0.1 : 0.3,
    shadowRadius: 3,
    shadowColor: "black",
    justifyContent: 'center',
    zIndex: 2,
    paddingHorizontal: moderateScale(32)
  },
  ttsSpeechRateIconContainer: {
    position: 'absolute',
    zIndex: 2,
    left: moderateScale(32)
  },
  ttsCloseButton: {
    position: 'absolute',
    zIndex: 2,
    right: moderateScale(32)
  },
  ttsSpeechRateIcon: {
    fontSize: moderateScale(18, 0.3),
    color: "$text5"
  },
  ttsCrossIcon: {
    fontSize: moderateScale(14, 0.3),
    color: "$primary"
  },
  ttsSpeechRateIcons: {
    fontSize: moderateScale(16, 0.3),
    transform: [{ rotate: '90deg' }],
    color: "$text5"
  },
  ttsTitleContainer: {
    marginHorizontal: 16,
    alignItems: "center",
    justifyContent: "center"
  },
  spinner: {
    width: "100%",
    alignItems: "center",
    justifyContent: "center"
  },
  ttsTitleText: {
    textAlign: "center",
    color: "#595959",
    fontSize: moderateScale(16, 0.3),
    fontWeight: "bold"
  },
  ttsButtons: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  ttsSmallIconPrev: {
    fontSize: moderateScale(16, 0.3),
    color: "$primary",
  },
  ttsSmallIconNext: {
    fontSize: moderateScale(16, 0.3),
    color: "$primary",
  },
  ttsBigIcon: {
    color: "$primary"
  },
  ttsBigIconPlay: {
    color: "$primary",
    // marginLeft: 3
  },
  ttsSmallIconContainer: {
    justifyContent: "center",
    alignItems: "center",
    // elevation: 8,
    // shadowOpacity: Platform.OS == 'ios' ? 0.2 : 0.5,
    // shadowRadius: 3,
    // shadowColor: "#000",
    // shadowOffset: { width: 0, height: 3 },
    zIndex: 99,
    // padding: 8
  },
  ttsBigIconContainer: {
    marginHorizontal: moderateScale(22),
    // backgroundColor: "$secondary",
    // width: moderateScale(44, 0.3),
    // height: moderateScale(44, 0.3),
    // borderRadius: 50,
    // justifyContent: "center",
    // alignItems: "center",
    // shadowOpacity: Platform.OS == 'ios' ? 0.2 : 0.5,
    // shadowRadius: 3,
    // shadowColor: "black",
    // shadowOffset: { width: 0, height: 3 },
  },
  ttsRate: {
    alignItems: "center",
    justifyContent: "center",
    marginVertical: 12
  },
  ttsRateText: {
    fontSize: moderateScale(16, 0.3),
    color: "#333",
  },
  ttsRateSlider: {
    width: "70%",
  },
  errorTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "$primary",
    textAlign: 'center',
  },
  errorText: {
    fontSize: 14,
    color: "$text5",
    textAlign: 'center',
    fontWeight: "bold"
  },
  errorTextButton: {
    fontSize: 14,
    color: "$secondary",
    textAlign: 'center',
    fontWeight: "bold"
  },
  errorButton: {
    alignSelf: "center",
    marginTop: 30,
    width: "40%",
    backgroundColor: "$primary",
    borderRadius: 50,
    height: moderateScale(40, 0.2),
    justifyContent: "center",
  },
  errorButtonText: {
    color: '#fff',
    textAlign: 'center',
    fontWeight: 'bold',
    fontSize: moderateScale(14, 0.3),
    paddingHorizontal: 20
  },
  errorModalFrontView: {
    alignItems: 'center',
    marginHorizontal: 30,
    marginBottom: 20
  },
  logo: {
    width: moderateScale(280, 0.3),
    height: moderateScale(280, 0.3)
  },
  headerTitle: {
    paddingHorizontal: moderateScale(16),
    paddingTop: moderateScale(18),
    paddingBottom: moderateScale(16),
    backgroundColor: "transparent",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: moderateScale(20)
  },
  optionText: {
    color: "$text1",
    marginStart: moderateScale(6),
    fontSize: moderateScale(15, .3)
  },
  bottomContainer: {
    marginHorizontal: moderateScale(16),
    marginBottom: isTablet() ? 0 : moderateScale(20),
    marginTop: moderateScale(20),
  },
  titleInfo: {
    color: "$text5",
    flex: 1,
    marginStart: moderateScale(14)
  },
  circleborder: {
    borderColor: "$primary",
    borderRadius: moderateScale(50),
    borderWidth: moderateScale(1),
    padding: moderateScale(4)
  },
  zoomText: {
    color: "$text3",
    marginHorizontal: moderateScale(14),
    width: moderateScale(45),
    textAlign: "center"
  },
  bottomBtnView: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: moderateScale(32),
    marginBottom: moderateScale(20)
  },
  rowCenter: {
    flexDirection: 'row',
    alignItems: 'center'
  },
  icon: {
    color: "$primary",
    padding: (Platform.OS === 'ios' && isTablet) ? 0 : moderateScale(4, 0.3),
    fontSize: (Platform.OS == 'ios' && isTablet) ? moderateScale(18, 0.2) : moderateScale(18, 0.3)
  },
  highlightView: {
    position: "absolute",
    bottom: 0,
    right: 0,
    left: 0,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: -10,
    },
    shadowOpacity: 0.08,
    shadowRadius: 4.65,
    elevation: 7,
    backgroundColor: "$white",
    borderTopLeftRadius: 8,
    borderTopRightRadius: 8,
  },
  sliderText: {
    position: 'absolute',
    left: 10,
    zIndex: 2,
    color: "$white"
  },
  sliderTextdark: {
    position: 'absolute',
    left: 10,
    zIndex: 2,
    color: "$text4"
  },
  sliderSpeedContainer: {
    justifyContent: "center",
    alignItems: "center",
    position: "absolute",
    bottom: moderateScale(68),
    left: 0,
    right: 0,
    zIndex: 1,
    height: moderateScale(48),
    marginHorizontal: moderateScale(16)
  },
  sliderContainer: {
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
    transform: [{ rotate: '90deg' }],
  },
  articleLikeIcon: {
    color: "$like",
    fontSize: moderateScale(16, .3)
  },
  articleDisLikeIcon: {
    color: "$iconOther",
    fontSize: moderateScale(16, .3)
  },
  speedRateText: {
    color: "$text4"
  },
  hitSlop: {
    top: moderateScale(12),
    bottom: moderateScale(12),
    left: moderateScale(12),
    right: moderateScale(12),
  },
  headlinecontainer: {
    flexDirection: "row",
    marginBottom: moderateScale(30),
    alignItems: "center"
  },
  themeText: {
    color: "$text4",
    marginStart: moderateScale(8)
  }
});

export default styles;