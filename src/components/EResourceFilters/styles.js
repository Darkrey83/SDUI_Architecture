import EStyleSheet from 'react-native-extended-stylesheet';
import { moderateScale } from '../../utils/Scaling';
import { Platform } from 'react-native';
import { hasDynamicIsland, hasNotch, isTablet } from 'react-native-device-info';

const styles = EStyleSheet.create({
  mainContainer: {
    backgroundColor: '$white',
    flex: 1,
  },
  backdropComponent: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%'
  },
  popupMenu: {
    backgroundColor: "$white",
    flex: 1,
    borderTopLeftRadius: moderateScale(20),
    borderTopRightRadius: moderateScale(20),
    paddingHorizontal: moderateScale(16),
  },
  sectionExpandedListView: {
    maxHeight: (moderateScale(38) * 5)
  },
  placeHoldersectionExpandedListView: {
    flexDirection: 'row',
    alignItems: 'center',
    maxHeight: (moderateScale(38) * 5),
    marginBottom: moderateScale(16),
  },
  subjectSectionExpandedListView: {
    maxHeight: (moderateScale(38) * 10)
  },
  rowCenterSpace: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginHorizontal: moderateScale(16),
  },

  sortView: {
    marginHorizontal: moderateScale(16),
    marginTop: moderateScale(20),
  },
  radioView: {
    marginBottom: moderateScale(12),
    marginHorizontal: moderateScale(16),
  },
  sortUniversalView: {
    marginTop: moderateScale(20),
  },
  radioUniversalView: {
    marginBottom: moderateScale(12),
    marginHorizontal: moderateScale(16),
  },
  radiosubView: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: moderateScale(20)
  },
  centerView: {
    flex: 1,
    paddingHorizontal: moderateScale(16),
    marginVertical: moderateScale(16)
  },
  title: {
    color: '$text2',
  },
  clearBtn: {
    color: '$text2',
  },

  clearBtnDisabled: {
    color: '$text6',
  },

  dropdownBtn: {
    color: '$primary',
  },
  sectionBtn: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: moderateScale(16),
  },
  sectionTitle: {
    color: '$text2',
  },
  sectionOtherTitle: {
    marginStart: moderateScale(4),
    color: '$text5',
    fontSize: moderateScale(13, .3),
  },
  sectionItemView: {
    flexDirection: 'row',
    alignItems: 'center'
  },
  subview: {
    marginBottom: moderateScale(16),
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  subTitleTxt: {
    flex: 1,
    color: '$text5',
    fontSize: moderateScale(13, .3),
    marginHorizontal: moderateScale(10),
  },
  subTitleTxtCount: {
    marginRight: 5,
  },
  applyBtnContainer: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginHorizontal: moderateScale(16),
    marginBottom: !(hasNotch() || hasDynamicIsland()) ? isTablet() ? 0 : moderateScale(16) : 0
  },
  seperator: {
    marginTop: moderateScale(16),
    height: 0.5,
    backgroundColor: '$text8'
  },
  bottomSeperator: {
    marginBottom: moderateScale(16),
    height: 0.5,
    backgroundColor: '$text8'
  },
  containerItemRight: {
    color: '$text5',
    fontSize: moderateScale(14, .3),
    marginStart: moderateScale(8),
  },
  containerItemRightSelected: {
    color: '$text1',
    fontSize: moderateScale(14, .3),
    marginStart: moderateScale(8),
  },
  seperator2: {
    height: 1,
    backgroundColor: '$stroke1'
  },
  loaderIndicator: {
    paddingVertical: moderateScale(12),
    alignItems: "center",
  },
  dateRangeTxt: {
    marginTop: moderateScale(8),
    color: '$text5',
    fontSize: moderateScale(13, .3),
    marginHorizontal: moderateScale(48),
  },
  yearPlaceholder: {
    marginTop: moderateScale(4)
  },
  errorYear: {
    color: "$scarlet"
  },
  textBox: {
    color: '$text5',
    fontSize: moderateScale(13, .3),
    paddingHorizontal: moderateScale(12),
    width: moderateScale(120),
    height: Platform.OS === 'ios' ? moderateScale(30) : moderateScale(40),
    borderColor: "$stroke2",
    borderWidth: 1,
    borderRadius: moderateScale(4)
  }
});

export default styles;
