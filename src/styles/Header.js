import { Platform } from 'react-native';
import EStyleSheet from 'react-native-extended-stylesheet';
import { moderateScale } from '../utils/Scaling';
import { isTablet } from 'react-native-device-info';

const headerStyles = EStyleSheet.create({
  mainShadow: {
    backgroundColor: "$white",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    borderBottomWidth: 0,
  },
  mainNoShadow: {
    backgroundColor: "$white",
    elevation: 0,
    borderBottomWidth: 0
  },
  title: {
    fontSize: (Platform.OS == 'ios' && isTablet) ? moderateScale(20, 0.2) : moderateScale(20, 0.3)
  },
  leftButton: {
    marginLeft: moderateScale(8),
    padding: moderateScale(8),
  },
  rightButton: {
    marginLeft: moderateScale(8),
    padding: moderateScale(8),
  },
  cancelIcon: {
    color: "$iconOther",
    padding: moderateScale(4, 0.3),
    fontSize: moderateScale(14, 0.3)
  },
  icon: {
    color: "$iconOther",
    padding: (Platform.OS === 'ios' && isTablet) ? 0 : moderateScale(4, 0.3),
    fontSize: (Platform.OS == 'ios' && isTablet) ? moderateScale(18, 0.2) : moderateScale(18, 0.3)
  },
  disableIcon: {
    color: "$stroke2",
    padding: (Platform.OS === 'ios' && isTablet) ? 0 : moderateScale(4, 0.3),
    fontSize: (Platform.OS == 'ios' && isTablet) ? moderateScale(18, 0.2) : moderateScale(18, 0.3)
  },
  customHeaderIcon: {
    color: "$iconOther",
    padding: moderateScale(4, 0.3),
    paddingLeft: moderateScale(16, 0.3),
    fontSize: moderateScale(18, 0.3)
  }

});

export default headerStyles;