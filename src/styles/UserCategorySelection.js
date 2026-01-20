import { Dimensions, Platform } from 'react-native';
import EStyleSheet from 'react-native-extended-stylesheet';
import { moderateScale } from '../utils/Scaling';
import { getStatusBarHeight } from '../components/IPhoneXHelper';
import DeviceInfo from 'react-native-device-info';
import * as colorUtils from '../utils/colorUtils';

const placeholderWidth = (Dimensions.get('window').width - moderateScale(64)) / 3;

const styles = EStyleSheet.create({
  mainContainer: {
    flex: 1
  },
  flexRow: {
    flexDirection: "row"
  },
  userCategoryView: {
    borderRadiusTopEnd: 5,
    justifyContent: 'center',
    backgroundColor: 'white',
    flex: 1
  },
  userCategoryViewProfile: {
    borderRadiusTopEnd: 5,
    justifyContent: 'center',
    backgroundColor: 'white',
    borderTopRightRadius: moderateScale(12),
    borderTopLeftRadius: moderateScale(12),
    flex: 1,
  },
  userCategoryModalProfile: {
    marginTop: Platform.OS == "ios" ? DeviceInfo.hasDynamicIsland() ? moderateScale(60) : getStatusBarHeight() + moderateScale(10) : getStatusBarHeight(),
    borderRadiusTopEnd: 5,
    justifyContent: 'center',
    backgroundColor: 'white',
    paddingBottom: DeviceInfo.hasNotch() || DeviceInfo.hasDynamicIsland() ? moderateScale(15) : 10,
    borderTopRightRadius: moderateScale(12),
    borderTopLeftRadius: moderateScale(12),
    paddingHorizontal: moderateScale(16),
    flex: 1,
  },
  modalStyle: {
    margin: 0,
    flex: 1,
    justifyContent: 'flex-end',
  },
  ucTitleContainer: {
    marginTop: moderateScale(18)
  },
  titleContainer: {
    marginTop: moderateScale(23),
    alignItems: 'center',
  },
  selctUCTitle: {
    color: '$text4',
    textAlign: "center"
  },
  selctUPTitle: {
    color: '$text4',
    textAlign: "center"
  },
  selectUCDescription: {
    color: '$text1',
    marginTop: moderateScale(12),
    textAlign: "center"
  },
  UpDescription: {
    color: '$text6',
    marginTop: moderateScale(4),
    textAlign: 'center'
  },
  iconContainer: {
    width: moderateScale(40, 0.3),
    alignItems: 'center'
  },
  searchUCIcon: {
    fontSize: moderateScale(16, 0.3),
    padding: moderateScale(10, 0.3),
    color: "$text6"
  },
  searchUCInput: {
    flex: 1,
    paddingTop: moderateScale(10, 0.3),
    paddingRight: moderateScale(10, 0.3),
    paddingBottom: moderateScale(10, 0.3),
    paddingLeft: 0,
    color: '#000',
    fontSize: moderateScale(16, 0.3),
  },
  clearIcon: {
    color: "$text6",
    padding: moderateScale(4, 0.3),
    fontSize: moderateScale(16, 0.3),
  },
  ucTextContainer: {
    flexDirection: "row",
    alignItems: "center"
  },
  ucText: {
    color: "$text5",
    textAlign: "left",
    fontSize: moderateScale(14, 0.3),
    paddingVertical: moderateScale(12)
  },
  selectedUCContainerView: {
    flex: 1
  },
  selectedUCTextView: {
    paddingVertical: moderateScale(10, 0.3),
    paddingHorizontal: moderateScale(12),
    flexDirection: "row",
    backgroundColor: "#fff",
    borderWidth: 1,
    borderRadius: moderateScale(4),
    marginBottom: 10,
    borderColor: "$primary"
  },
  listContainer: {
    flex: 1,
    marginVertical: moderateScale(10),
    paddingHorizontal: moderateScale(12),
  },
  iconUC: {
    color: "#000",
    fontSize: moderateScale(16, 0.3),
    paddingHorizontal: moderateScale(14, 0.3),
    opacity: 1,
    paddingTop: moderateScale(4, 0.3),
  },
  selectedUCText: {
    color: "$text2",
    flex: 1,
    includeFontPadding: false
  },
  downArrowLine: {
    color: "$primary",
  },
  continueButton: {
    alignSelf: "flex-end",
    backgroundColor: "$primary",
    borderRadius: 6,
    height: moderateScale(40, 0.2),
    justifyContent: "center",
  },
  continueButtonDisable: {
    alignSelf: "flex-end",
    backgroundColor: colorUtils.hexToRgbA(EStyleSheet.value('$primary'), 0.4),
    borderRadius: 6,
    height: moderateScale(40, 0.2),
    justifyContent: "center",
  },
  continueTextContainer: {
    flex: 1,
    width: moderateScale(140, 0.3),
    alignItems: 'center',
    justifyContent: 'center'
  },
  continueButtonText: {
    color: '$white',
    textAlign: 'center',
  },
  loaderIndicator: {
    paddingVertical: 12,
    borderTopWidth: 1,
    borderColor: "#CED0CE",
    alignItems: "center",
  },
  topicStyle: {
    borderWidth: 1,
    paddingVertical: moderateScale(8),
    paddingHorizontal: moderateScale(12),
    marginBottom: moderateScale(12),
    borderRadius: moderateScale(15),
    marginEnd: moderateScale(12),
    overflow: 'hidden',
  },
  subTopicStyle: {
    borderWidth: 1,
    paddingVertical: moderateScale(8),
    paddingHorizontal: moderateScale(12),
    marginBottom: moderateScale(12),
    borderRadius: moderateScale(18),
    marginEnd: moderateScale(12),
    overflow: 'hidden',
    fontSize: moderateScale(13)
  },
  showMoreButton: {
    backgroundColor: "white",
    paddingVertical: moderateScale(10),
    paddingHorizontal: moderateScale(16),
    borderRadius: moderateScale(18),
    shadowColor: "$shadow1",
    shadowOffset: {
      width: 0,
      height: 10,
    },
    shadowOpacity: 0.53,
    shadowRadius: 13.97,

    elevation: 21,
    flexDirection: "row",
    alignItems: "center"
  },
  showBotton: {
    color: "$primary",
    marginEnd: moderateScale(6)
  },
  containerStyle: {
    flexDirection: 'column',
    paddingBottom: moderateScale(20),
  },
  subFieldView: {
    flex: 1,
    marginBottom: moderateScale(20),

  },
  skipButton: {
    color: "$text6",
    fontSize: moderateScale(14),
  },
  placeholderStyle: {
    width: placeholderWidth,
    height: moderateScale(35),
    marginBottom: moderateScale(16),
    borderRadius: moderateScale(18)
  },
  placeholderView: {
    flexDirection: "row",
    flexWrap: 'wrap',
    marginTop: moderateScale(14),
    justifyContent: 'space-evenly',
    alignItems: 'center',
  },
  loadingView: {
    flex: 1,
    justifyContent: 'center',
    alignItems: "center"
  }
});

export default styles;