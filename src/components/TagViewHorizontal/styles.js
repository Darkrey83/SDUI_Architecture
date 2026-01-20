import EStyleSheet from 'react-native-extended-stylesheet';
import { moderateScale } from '../../utils/Scaling';
import { FONTS } from '../../fonts';

const styles = EStyleSheet.create({
  mainContainer: {
    flexDirection: 'row',
    marginTop: moderateScale(16),
  },
  flatlistContainer: {
    flexGrow: 0,
    flexDirection: 'row',
  },
  tagContainer: {
    backgroundColor: '$bg03',
    borderRadius: moderateScale(22),
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: moderateScale(2),
    marginEnd: moderateScale(2),
  },
  addTagContainer: {
    borderColor: '$primary',
    borderWidth: moderateScale(1),
    justifyContent: 'center',
    borderRadius: moderateScale(22),
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: moderateScale(2),
  },
  addTagSubContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: moderateScale(6),
    paddingVertical: moderateScale(6),
  },
  tagText: {
    color: '$text5',
    paddingHorizontal: moderateScale(8),
    paddingVertical: moderateScale(6),
    fontFamily: FONTS.medium,
    fontSize: moderateScale(10, 0.3),
    letterSpacing: 0.5,
  },
  addTagText: {
    color: '$primary',
  },
  addTagIcon: {
    color: '$primary',
    marginRight: moderateScale(2),
  },
  row: {
    flexDirection: 'row'
  }
});

export default styles;