import EStyleSheet from 'react-native-extended-stylesheet';
import {moderateScale} from '../../utils/Scaling';

const styles = EStyleSheet.create({
  mainContainer: {
    backgroundColor: '#fff',
    width: '100%',
    height: '100%',
    position: 'absolute',
    top: 0,
  },

  rowCenterSpace: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginHorizontal: moderateScale(16),
    marginVertical: moderateScale(16),
  },

  title: {
    color: '$text1',
    fontWeight: '400',
  },

  clearBtn: {
    color: '$text1',
    fontWeight: '700',
  },

  clearBtnDisabled: {
    color: '$text6',
    fontWeight: '700',
  },

  sectionTitle: {
    color: '$text2',
  },

  dropdownBtn: {
    color: '$primary',
  },

  expandedView: {
    backgroundColor: '$bg05',
    paddingHorizontal: moderateScale(20),
  },

  subview: {
    height: 44,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  subTitleTxt: {
    flex: 1,
    marginHorizontal: 10,
  },

  subTitleTxtCount: {
    marginRight: 5,
  },

  rangeTxt: {
    paddingVertical: moderateScale(8),
    fontSize: moderateScale(11, 0.3),
  },

  sectionBtn: {
    backgroundColor: '#fff',
    height: 34,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: moderateScale(20),
    alignItems: 'center',
  },

  dateBtn: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
    paddingVertical: 10,
  },

  applyBtnContainer:{
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginHorizontal: 16,
    marginBottom: 16
  }
});

export default styles;
