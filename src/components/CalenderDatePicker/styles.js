import EStyleSheet from 'react-native-extended-stylesheet';
import { moderateScale } from '../../utils/Scaling';

const styles = EStyleSheet.create({
  mainContent: {
    margin: 0,
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  calenderContainer: {
    backgroundColor: '$white',
    borderTopRightRadius: moderateScale(12),
    borderTopLeftRadius: moderateScale(12),
  },
  subCalenderContainer: {
    marginHorizontal: moderateScale(16),
    marginBottom: moderateScale(10),
  },
  btnContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: moderateScale(20),
  },
  handleIndicatorStyle: {
    display: 'none'
  },
  backdropComponent: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%'
  },
});

export default styles;
