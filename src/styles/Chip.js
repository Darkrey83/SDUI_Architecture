import EStyleSheet from 'react-native-extended-stylesheet';
import { moderateScale } from '../utils/Scaling';

const styles = EStyleSheet.create({
  chipItem: {
    flexDirection: "row",
    marginRight: moderateScale(8),
    borderRadius: moderateScale(4),
    padding: moderateScale(8),
    alignItems: "center",
    backgroundColor: "$white"
  },
  chipItemText: {
    alignItems: "flex-start",
    marginRight: moderateScale(8),
    marginLeft: moderateScale(2),
  },
  chipItemIconContainer: {
    alignItems: "flex-end"
  },
  chipItemIcon: {
    fontSize: moderateScale(14, 0.3),
    color: "$primary"
  },
});

export default styles;