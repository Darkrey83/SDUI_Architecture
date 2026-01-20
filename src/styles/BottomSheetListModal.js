import EStyleSheet from 'react-native-extended-stylesheet';
import { moderateScale } from '../utils/Scaling';
import { hasDynamicIsland, hasNotch, isTablet } from 'react-native-device-info';
import { Platform } from 'react-native';

const styles = EStyleSheet.create({
  alertContainer: {
    backgroundColor: "$white",
    borderTopRightRadius: moderateScale(12),
    borderTopLeftRadius: moderateScale(12),
    paddingBottom: isTablet() ? moderateScale(10) : Platform.OS === 'ios' ? moderateScale(20) : moderateScale(8),
    paddingTop: moderateScale(8)
  },
  subAlertContainer: {
    marginHorizontal: moderateScale(16)
  },
  helpText: {
    color: "$text4",
    fontSize: moderateScale(15, .3),
    marginStart: moderateScale(8),
  },
  titleContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: moderateScale(20),
    marginStart: moderateScale(6)
  },
  backdropComponent: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%'
  },
  handleIndicatorStyle: {
    display: 'none'
  },
});

export default styles;