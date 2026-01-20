import { Platform } from 'react-native';
import EStyleSheet from 'react-native-extended-stylesheet';
import {  moderateScale } from '../utils/Scaling';
import { CommonFontStyles, FONTS } from '../fonts';
import * as colorUtils from '../utils/colorUtils';
const styles = EStyleSheet.create({
  flex: {
    flex: 1
  },
  flexEnd: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  popupMenuContainer: {
    margin: 0,
    flex: 1,
    justifyContent: "flex-end",
  },
  mainContainer: {
    flex: 1,
    backgroundColor: "$white",
    borderTopLeftRadius: moderateScale(20),
    borderTopRightRadius: moderateScale(20),
    paddingHorizontal: moderateScale(16),
    paddingTop: moderateScale(20),
  },
  saveToColContainer: {
    backgroundColor: "$white",
    borderTopLeftRadius: moderateScale(20),
    borderTopRightRadius: moderateScale(20),
    paddingHorizontal: moderateScale(16),
    paddingTop: moderateScale(20),
  },
  inputContainer: {
    ...CommonFontStyles.subTitle2_medium,
    marginTop: moderateScale(16),
    marginBottom: moderateScale(8),
    paddingBottom: Platform.OS == 'ios' ? moderateScale(12) : moderateScale(6),
    paddingTop: Platform.OS == 'ios' ? moderateScale(12) : moderateScale(6),
    paddingHorizontal: moderateScale(8),
    alignItems: 'center',
    flexDirection: 'row',
    backgroundColor: "$white",
    borderRadius: moderateScale(4),
    borderColor: "$primary",
    borderWidth: moderateScale(1),

  },
  color: {
    backgroundColor: colorUtils.hexToRgbA(EStyleSheet.value('#333'), .5),
  },
  viewAnimated: {
    width: '100%',
    height: '100%'
  },
  tagInput: {
    ...CommonFontStyles.subTitle2_medium,
  },
  headerTitle: {
    color: "$text4",
    marginLeft: moderateScale(10)
  },
  saveTitle: {
    color: "$text4"
  },
  dropDownItem: {
    // paddingHorizontal: moderateScale(12),
    // paddingVertical: moderateScale(6)
  },
  subTitle: {
    color: "$text4",
    ...CommonFontStyles.subTitle1_bold,
    marginBottom: moderateScale(10),
    marginTop: moderateScale(12)
  },
  greenTags: {
    justifyContent: "flex-start",
    alignItems: "flex-start",
    marginBottom: 12
  },
  addNewTags: {
    marginHorizontal: 16,
    marginBottom: 12
  },
  addNewTagsText: {
    color: "#333",
    fontSize: moderateScale(16, 0.3)
  },
  allTags: {
    marginTop: moderateScale(12),
    zIndex: -1,
  },
  tagText: {
    ...CommonFontStyles.subTitle2_medium,
    marginTop: moderateScale(8),
    marginBottom: moderateScale(10),
    color: "text3",
  },
  allTagsTextItem: {
    backgroundColor: "#f4f4f4",
    paddingVertical: moderateScale(10, 0.3),
    marginBottom: 8
  },
  allTagsText: {
    color: "#333",
    fontSize: moderateScale(14, 0.3)
  },
  icon: {
    color: "$primary",
    fontSize: moderateScale(16, 0.3),
  },
  tagScrollView: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  tagItem: {
    marginRight: moderateScale(10),
    paddingHorizontal: moderateScale(12),
    paddingVertical: moderateScale(6)
  },
  tagView: {
    borderWidth: moderateScale(1),
    borderColor: "$primary",
    margin: moderateScale(4),
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: "$bg04",
    borderRadius: moderateScale(4),
    paddingHorizontal: moderateScale(12),
    paddingVertical: moderateScale(6),
  },
  bottomBtnView: {
    // flex: 1,
    // zIndex: -1,
    alignItems: 'flex-end',
    justifyContent: 'flex-end',
    flexDirection: 'row',
    marginBottom: Platform.OS == 'android' ? moderateScale(20) : 0
  },
  iconHeaderView: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: moderateScale(16)
  },

  /// chipView styles
  inputAndChipWrapper: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: moderateScale(4),
    backgroundColor: "$white",
    borderRadius: moderateScale(4),
    borderColor: "$stroke2",
    borderWidth: moderateScale(1),
  },
  input: {
    width: '100%',
    paddingStart: moderateScale(6),
    ...CommonFontStyles.subTitle2_medium,
    paddingBottom: Platform.OS == 'ios' ? moderateScale(12) : moderateScale(6),
    paddingTop: Platform.OS == 'ios' ? moderateScale(12) : moderateScale(6),
  },
  chipWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    margin: moderateScale(4),
    backgroundColor: "$bg04",
    borderColor: '$primary',
    borderWidth: moderateScale(1),
    borderRadius: moderateScale(4),
    paddingVertical: moderateScale(6),
    paddingHorizontal: moderateScale(12),
  },
  chipsContainer: {
    flexGrow: 1,
  },
  chipIconWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'column',
    marginLeft: moderateScale(8),
    borderWidth: moderateScale(1),
    borderColor: 'transparent',
  },
  iconOutlined: {
    color: "$primary",
    fontSize: moderateScale(16, .3)
  },
  chipText: {
    ...CommonFontStyles.subTitle2_medium,
    color: "$text3",
  },
  errorText: {
    marginVertical: moderateScale(8),
    ...CommonFontStyles.subTitle2_medium,
    color: "$scarlet",
  },
  dropDown: {
    position: 'absolute',
    top: moderateScale(5),
    right: 0,
    maxHeight: moderateScale(190, .3),
    minHeight: moderateScale(40, .3),
    left: 0,
    backgroundColor: '$white',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.22,
    shadowRadius: 2.22,
    borderRadius: moderateScale(4, .3),
    elevation: 3,
  },
  scrollViewMain: {
    maxHeight: moderateScale(160)
  },
  saveTextView: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  tick: {
    fontSize: moderateScale(18, 0.3),
    color: '$primary',
  },
  arrow: {
    fontSize: moderateScale(14, 0.3),
    color: '$primary',
  },
  circle: {
    position: 'absolute',
    alignItems: "center",
    justifyContent: "center",
    width: moderateScale(22),
    height: moderateScale(22),
    borderRadius: moderateScale(22) / 2,
    backgroundColor: "$white"
  },
  hitSlop: {
    top: moderateScale(12),
    bottom: moderateScale(12),
    left: moderateScale(12),
    right: moderateScale(12)
  },
  collectionText: {
    marginStart: moderateScale(6),
    textDecorationLine: 'underline',
    color: "$primary",
  },
  rowCenter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center'
  },
  bottomViewHeight: {
    height: moderateScale(20),
  },
  marginTop: {
    marginTop: moderateScale(20)
  },
  textBoxView: {
    marginBottom: moderateScale(12, 0.3)
  },
  addNewCollectionBtnView: {
    paddingVertical: moderateScale(8, 0.3),
    paddingHorizontal: moderateScale(12, 0.3),
  },
});

export default styles;