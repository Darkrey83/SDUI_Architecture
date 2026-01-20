import { Platform } from 'react-native';
import EStyleSheet from 'react-native-extended-stylesheet';
import { moderateScale } from '../utils/Scaling';
import { FONTS } from '../fonts';
import * as colorUtils from '../utils/colorUtils';
import { isTablet } from 'react-native-device-info';

const styles = EStyleSheet.create({
  mainContainer: {
    backgroundColor: "$white",
    flex: 1,
  },
  flex: {
    flex: 1
  },
  paddingHorizontal: {
    paddingHorizontal: moderateScale(16),
  },
  rowCenter: {
    flexDirection: 'row',
    alignItems: 'center'
  },
  rowCenterSpace: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  loadingView: {
    flex: 1,
    alignItems: "center",
    marginTop: moderateScale(16)
  },
  tabBar: {
    backgroundColor: "$primary",
    borderColor: "$primary",
    height: 40
  },
  tabText: {
    color: "#ddd",
    fontWeight: "bold"
  },
  activeTab: {
    backgroundColor: "$primary",
    borderBottomWidth: 3,
    borderBottomColor: "white"
  },
  activeTabText: {
    color: "white",
    fontWeight: "bold"
  },
  notificationItem: {
    // margin: 16
    marginTop: 4,
    marginBottom: 4,
    marginHorizontal: 16,
    padding: 12,
    borderRadius: 6,
    elevation: 2,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    backgroundColor: 'white'
  },
  notificationTop: {

  },
  notificationTopLeft: {
    flexDirection: "row",
    alignItems: "center"
  },
  notificationTopLeftIcon: {
    color: "$text5",
    padding: moderateScale(4, 0.3),
    fontSize: moderateScale(14, 0.3)
  },
  notificationTopLeftText: {
    color: "$text5",
    fontSize: moderateScale(14, 0.3),
    flexWrap: 'wrap',
    flex: 1
  },
  notificationTopRight: {
    alignItems: "flex-end",
    marginTop: moderateScale(2, 0.3)
  },
  notificationTopRightText: {
    color: "$text5",
    fontSize: moderateScale(10, 0.3),
  },
  notificationLeft: {
    flexDirection: "row"
  },
  notificationTitleDark: {
    color: "$primary",
    fontSize: moderateScale(16, 0.3),
  },
  notificationSaveIcon: {
    color: "$iconOther",
    paddingLeft: moderateScale(8, 0.3),
    paddingTop: moderateScale(8, 0.3),
    fontSize: moderateScale(16, 0.3)
  },
  notificationSaveIconOffline: {
    color: "$iconOther",
    opacity: 0.5,
    paddingLeft: moderateScale(8, 0.3),
    paddingTop: moderateScale(8, 0.3),
    fontSize: moderateScale(16, 0.3)
  },
  notificationSavedIcon: {
    color: "$text6",
    paddingLeft: moderateScale(8, 0.3),
    paddingTop: moderateScale(8, 0.3),
    fontSize: moderateScale(16, 0.3)
  },
  loaderIndicator: {
    paddingVertical: moderateScale(12),
    borderTopWidth: 1,
    borderColor: "#CED0CE",
    alignItems: "center",
    marginBottom: moderateScale(20),
  },
  footerLoading: {
    marginBottom: Platform.OS == 'android' ? moderateScale(50) : moderateScale(20)
  },
  //new header bar css
  newHeaderContainer: {
    backgroundColor: "$white",
    flexDirection: "row",
    height: Platform.OS == "ios" ? moderateScale(64, 0.2) : moderateScale(56, 0.2),
  },
  newTopHeaderContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: Platform.OS == "ios" ? 20 : 0,
    marginBottom: 0,
    marginHorizontal: 8,
    flex: 1
  },
  newHeaderLeftView: {
    padding: 8
  },
  newHeaderLeftText: {
    flex: 1,
    color: "$iconOther",
    fontWeight: "bold",
    fontSize: moderateScale(16, 0.3),
    marginLeft: 8
  },
  newHeaderRightView: {
    justifyContent: "center",
    padding: 8,
  },
  newHeaderRightIcon: {
    color: "$iconOther",
    padding: moderateScale(4, 0.3),
    fontSize: moderateScale(18, 0.3)
  },
  newHeaderCancelIcon: {
    color: "$iconOther",
    padding: moderateScale(4, 0.3),
    fontSize: moderateScale(14, 0.3)
  },
  filterContainer: {
    backgroundColor: "$white",
    flexDirection: "row",
    height: Platform.OS == "ios" ? moderateScale(64, 0.2) : moderateScale(64, 0.2),
    marginTop: Platform.OS == "ios" ? 0 : 0
  },
  expiryTag1: {
    borderRadius: moderateScale(20),
    backgroundColor: "#FDF6E2",
    paddingVertical: moderateScale(4),
    paddingHorizontal: moderateScale(8),
  },
  expiryTag11: {
    color: "#87651F",
  },

  expiryTag2: {
    borderRadius: moderateScale(20),
    backgroundColor: '$bg06',
    paddingVertical: moderateScale(4),
    paddingHorizontal: moderateScale(8),
  },
  expiryTag22: {
    color: '$text5',
  },
  expiryTag3: {
    borderRadius: moderateScale(20),
    paddingVertical: moderateScale(4),
    paddingHorizontal: moderateScale(8),
    backgroundColor: colorUtils.hexToRgbA(EStyleSheet.value('$scarlet'), .2)
  },
  expiryTag33: {
    color: '$scarlet',
  },
  borderView: {
    borderRadius: moderateScale(20),
  },
  isTestTag: {
    color: "$text3",
    backgroundColor: "$bg03",
    paddingVertical: moderateScale(4, 0.2),
    paddingHorizontal: moderateScale(8, 0.2),
    borderRadius: moderateScale(20),
    marginRight: moderateScale(15, 0.3)
  },
  senderIcon: {
    width: moderateScale(14, 0.3),
    height: moderateScale(14, 0.3),
    backgroundColor: "#FFF6E0",
    margin: moderateScale(4, 0.2)
  },
  senderIconView: {
    backgroundColor: "#F0F0F0",
    borderRadius: 4,
    marginRight: moderateScale(10, 0.3)
  },

  //notification component styles
  mainNotifContainer: {
    backgroundColor: "$white",
    flex: 1,
    flexDirection: 'row'
  },
  textContainer: {
    marginBottom: moderateScale(20),
    paddingHorizontal: moderateScale(16)
  },
  separator: {
    height: moderateScale(1),
    backgroundColor: '$stroke1',
    marginTop: moderateScale(10),
    marginBottom: moderateScale(14),
  },
  iconOther: {
    color: "$iconOther",
  },
  notifDisableSaveIcon: {
    color: "$text7",
  },
  receiverIcon: {
    color: "$green",
  },
  bodyTitle: {
    color: '$text9',
  },
  bodyTitleFontWeight: {
    fontWeight: Platform.OS == 'android' ? '600' : '700',
  },
  emailTitle: {
    textAlign: 'center',
    color: '$text5'
  },
  moreEmailTitle: {
    textAlign: 'center',
    padding: moderateScale(4)
  },
  emailTitleFontWeight: {
    fontWeight: Platform.OS == 'android' ? '600' : '700',
  },
  spaceSeparator: {
    marginHorizontal: moderateScale(3)
  },
  senderNotIcon: {
    width: moderateScale(20),
    height: moderateScale(20),
    padding: moderateScale(1),
  },
  senderNotIconView: {
    backgroundColor: "$bg03",
    borderRadius: moderateScale(4),
  },
  textTitle: {
    color: "$text1",
  },
  flexEnd: {
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  sharedMargin: {
    marginTop: moderateScale(12)
  },
  flexSpace: {
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sharedTextTitle: {
    color: "$text1",
    paddingTop: moderateScale(8),
    paddingBottom: moderateScale(12),
    width: '80%'
  },
  alertTextTitleBold: {
    color: "$text1",
    fontFamily: FONTS.extraBold,
    fontSize: moderateScale(15, 0.3),
    letterSpacing: 0.5,
    paddingTop: moderateScale(8),
  },
  alertTextTitle: {
    color: "$text1",
    fontFamily: FONTS.semiBold,
    fontSize: moderateScale(15, 0.3),
    letterSpacing: 0.5,
    paddingTop: moderateScale(8),
  },
  alertDescTitle: {
    fontSize: moderateScale(12, .3),
    color: "$text4",
    paddingTop: moderateScale(4),
    paddingBottom: moderateScale(12),
  },
  sharedDescTitle: {
    color: "$text4",
    paddingVertical: moderateScale(4),
  },
  sharedTextTitleFontWeight: {
    fontWeight: '800',
  },
  savedNotif: {
    color: '$green'
  },
  hitSlop: {
    top: moderateScale(14),
    left: moderateScale(10),
    bottom: moderateScale(14),
    right: moderateScale(10)
  },
  tagContainer: {
    marginStart: moderateScale(8),
    backgroundColor: "$bg03",
    justifyContent: "center",
    borderRadius: moderateScale(12),
    marginHorizontal: moderateScale(2),
    marginVertical: moderateScale(4),
    paddingHorizontal: moderateScale(6)
  },
  dot: {
    position: 'absolute',
    top: isTablet() ? moderateScale(36) : moderateScale(40, 0.3),
    left: moderateScale(6),
    backgroundColor: '$scarlet',
    borderRadius: moderateScale(6),
    width: moderateScale(6),
    height: moderateScale(6)
  },
  sharedDot: {
    position: 'absolute',
    top: moderateScale(34),
    left: moderateScale(6),
    backgroundColor: '$scarlet',
    borderRadius: moderateScale(6),
    width: moderateScale(6),
    height: moderateScale(6)
  }

});

export default styles;