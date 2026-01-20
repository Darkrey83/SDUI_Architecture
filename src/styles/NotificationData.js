import EStyleSheet from 'react-native-extended-stylesheet';
import { Platform } from 'react-native';
import { moderateScale } from '../utils/Scaling';
import * as colorUtils from '../utils/colorUtils';

const styles = EStyleSheet.create({
  topContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mainContainer: {
    backgroundColor: "$white",
    borderTopLeftRadius: moderateScale(20),
    borderTopRightRadius: moderateScale(20),
    flex: 1,
  },
  container: {
    flex: 1,
    justifyContent: "center",
  },
  color: {
    backgroundColor: colorUtils.hexToRgbA(EStyleSheet.value('#333'), .5),
  },
  viewAnimated: {
    width: '100%',
  },
  subContainer: {
    margin: moderateScale(16),
  },
  rightButton: {
    margin: moderateScale(16),
    alignItems: 'flex-end'
  },
  notificationData: {
    color: "#333",
    fontSize: moderateScale(16, 0.3)
  },
  loadingView: {
    flex: 1,
    justifyContent: 'center',
    alignItems: "center",
    marginTop: 16
  },
  notificationInstituteText: {
    color: "$text5",
    fontSize: moderateScale(14),
  },
  notificationTopRightText: {
    color: "$text9",
    fontSize: moderateScale(12),
  },
  notificationTopLeftIcon: {
    margin: moderateScale(4, 0.2),
    width: moderateScale(20, 0.3),
    height: moderateScale(20, 0.3),
  },
  notificationExpiryIcon: {
    fontSize: moderateScale(14, 0.3),
    width: moderateScale(16, 0.3),
    height: moderateScale(16, 0.3),
    color: '$iconOther'
  },
  iconCheckLink: {
    color: "$iconOther",
    fontSize: moderateScale(16, 0.3),
  },
  notificationTitleDark: {
    color: "$text1",
    marginTop: moderateScale(30, 0.3),
    marginBottom: moderateScale(8, 0.3),
    marginHorizontal: moderateScale(16),
  },
  notificationHeaderView: {
    flexDirection: 'row',
    marginTop: moderateScale(20),
    marginHorizontal: moderateScale(16),
    alignItems: 'center'
  },
  notificationLowerHeaderView: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: moderateScale(12),
    marginHorizontal: moderateScale(16),
  },
  hitSlop: {
    top: moderateScale(10),
    left: moderateScale(10),
    bottom: moderateScale(10),
    right: moderateScale(10)
  },
  sharedfromText: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: moderateScale(14, 0.3)
  },
  timeExpireTextView: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingStart: moderateScale(10, 0.3)
  },
  proceedNowView: {
    flexDirection: 'row', justifyContent: 'flex-end'
  },
  proceedNowButton: {
    marginLeft: Platform.OS === "ios" ? moderateScale(14, 0.2) : moderateScale(16, 0.2),
    backgroundColor: "$primary",
    borderRadius: 4,
  },
  proceedNowButtonText: {
    color: "white",
    padding: moderateScale(6, 0.3),
    paddingHorizontal: moderateScale(10, 0.3),
    fontWeight: 'bold'
  },
  margin: {
    marginHorizontal: moderateScale(8)
  },
  senderIconView: {
    backgroundColor: "$bg02",
    borderRadius: 4
  },
});

export default styles;