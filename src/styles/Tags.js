import EStyleSheet from 'react-native-extended-stylesheet';
import { moderateScale } from '../utils/Scaling';
import { isTablet } from 'react-native-device-info';
import { Platform } from 'react-native';
import { CommonFontStyles } from '../fonts';
import * as colorUtils from '../utils/colorUtils';

const styles = EStyleSheet.create({
  mainView: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modal: {
    margin: 0,
    justifyContent: 'flex-end'
  },
  container: {
    flex: 1,
    justifyContent: "center",
  },
  subContainer: {
    flexDirection: "row",
    marginTop: moderateScale(12, 0.3)
  },
  color: {
    backgroundColor: colorUtils.hexToRgbA(EStyleSheet.value('#333'), .5),
  },
  viewAnimated: {
    width: '100%',
    height: '100%'
  },
  mainContainer: {
    flex: 1,
    backgroundColor: "$white",
    borderTopLeftRadius: moderateScale(20),
    borderTopRightRadius: moderateScale(20),
    paddingHorizontal: moderateScale(16),
    paddingTop: moderateScale(20),
  },
  textContainer: {
    width: '100%',
    marginTop: moderateScale(8)
  },
  rowCenter: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  listContainer: {
    flex: 1,
  },
  icon: {
    color: "$primary",
    padding: (Platform.OS === 'ios' && isTablet) ? 0 : moderateScale(4, 0.3),
    fontSize: moderateScale(18, 0.3)
  },
  headerTitle: {
    ...CommonFontStyles.header1_bold,
    color: "$text4",
    marginLeft: moderateScale(12),
  },
  headerSubTitle: {
    ...CommonFontStyles.header1_bold,
    color: "$text4",
    marginTop: moderateScale(24),
    marginBottom: moderateScale(16)
  },
  borderItemContainer: {
    marginHorizontal: moderateScale(20, 0.3),
    borderBottomWidth: 1,
    borderBottomColor: "$bg08",
  },
  tagItem: {
    paddingBottom: Platform.OS == 'ios' ? 0 : moderateScale(6),
    paddingTop: Platform.OS == 'ios' ? 0 : moderateScale(6),
    borderWidth: 1,
    paddingStart: moderateScale(8),
    paddingEnd: moderateScale(12),
    borderColor: "$stroke2",
    marginBottom: moderateScale(12),
    borderRadius: moderateScale(4),
    flexDirection: "row",
    alignItems: "center"
  },
  textInput: {
    marginBottom: moderateScale(12),
  },
  tagNameContainer: {
    alignItems: "flex-start",
    flex: 1,
  },
  tagName: {
    ...CommonFontStyles.subTitle2_medium,
    fontSize: moderateScale(15, .3),
    color: "$text2",
    paddingBottom: Platform.OS == 'ios' ? moderateScale(12) : moderateScale(6),
    paddingTop: Platform.OS == 'ios' ? moderateScale(12) : moderateScale(6),
  },
  tagIconContainer: {
    alignItems: "flex-end",
    flexDirection: "row",
  },
  tagIcon: {
    fontSize: moderateScale(16, 0.3),
    color: "$iconOther"
  },
  tagIconItem: {
    paddingHorizontal: moderateScale(10),
  },
  tagRightIconItem: {
    marginRight: 4,
    padding: 8,
  },
  deleteTag: {
    padding: 8
  },
  loadingView: {
    height: '100%',
    alignItems: "center",
    marginTop: 16
  },
  hitSlop: {
    top: moderateScale(5),
    bottom: moderateScale(5),
    left: moderateScale(5),
    right: moderateScale(5),
  },
});

export default styles;