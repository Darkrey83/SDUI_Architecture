import EStyleSheet from 'react-native-extended-stylesheet';
import { moderateScale } from '../../utils/Scaling';
import { CommonFontStyles } from '../../fonts';
import { Platform } from 'react-native';
import *as colorUtils from '../../utils/colorUtils';
const styles = EStyleSheet.create({
  modalContainer: {
    height: '100%',
    width: '100%',
  },
  carouselBackgroundBtn: {
    flex: 1,
    width: '100%',
    backgroundColor: colorUtils.hexToRgbA('#333', .5),
  },
  cardContainerBtn: {
    height: '100%',
    width: '100%',
    justifyContent: 'center',
    paddingHorizontal: moderateScale(16),
    paddingTop: moderateScale(20)
  },
  cardContainer: {
    backgroundColor: '$white',
    position: 'absolute',
    borderTopLeftRadius: moderateScale(12),
    borderTopRightRadius: moderateScale(12),
    elevation: 12,
    shadowColor: colorUtils.hexToRgbA(EStyleSheet.value('$shadow1'), 0.4),
    shadowOffset: { width: 0, height: -8 },
    shadowOpacity: 1,
    shadowRadius: 10,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    bottom: 0,
    borderWidth: Platform.OS == 'ios' ? 0 : 1,
    borderColor: "rgba(0, 0, 0, 0.02)"
  },
  titleContainer: {
    flex: 1,
    marginEnd: moderateScale(8),
  },
  descriptionStyle: {
    marginTop: moderateScale(8),
    marginRight: moderateScale(8),
  },
  btnContainer: {
    flexDirection: 'row',
    marginTop: moderateScale(10),
    marginBottom: moderateScale(30),
  },
  hitSlop: {
    top: moderateScale(10),
    bottom: moderateScale(10),
    left: moderateScale(5),
    right: moderateScale(5),
  },
  img: {
    height: moderateScale(80),
    width: moderateScale(160),
    borderRadius: moderateScale(4),
  },
  textDesc: {
    ...CommonFontStyles.body1,
    marginTop: moderateScale(4),
    fontSize: moderateScale(12, 0.3),
    color: "$text4",
  },
  textTitle: {
    ...CommonFontStyles.subTitle1_bold,
    fontSize: moderateScale(14, 0.3),
    color: "$text1",
  },
  viewDetailBtn: {
    color: '$primary',
    ...CommonFontStyles.subTitle1_bold,
    fontSize: moderateScale(12, 0.3),
  },
  markReadBtn: {
    marginStart: moderateScale(16),
    color: '$text6',
    ...CommonFontStyles.subTitle1_bold,
    fontSize: moderateScale(12, 0.3),
  },
});
export default styles;