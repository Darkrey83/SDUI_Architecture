import EStyleSheet from 'react-native-extended-stylesheet';
import { moderateScale } from '../utils/Scaling';

const styles = EStyleSheet.create({
  mainContent: {
    flex: 1,
    justifyContent: 'flex-end',
    margin: 0,
  },
  alertContainer: {
    backgroundColor: "$white",
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
    paddingHorizontal: moderateScale(16),
    paddingTop: moderateScale(16),
    paddingBottom: moderateScale(24)
  },
  hitSlop: {
    bottom: 12,
    left: 12,
    top: 0,
    right: 0
  },
  title: {
    color: "$text4",
    paddingHorizontal: moderateScale(6)
  },
  subTitle: {
    color: "$tag2"
  },
  textInput: {
    marginTop: 10,
    fontSize: moderateScale(14, 0.3)
  },
  validationText: {

  },
  buttonContainer: {
    flexDirection: "row",
    justifyContent: "flex-end",
  },
  leftButtonContainer: {

  },
  leftButtonText: {
    color: "$text6",
    fontSize: moderateScale(16, 0.2),
    fontWeight: "bold",
    paddingVertical: 8,
    paddingHorizontal: 4
  },
  rightButtonContainer: {
    marginLeft: 14
  },
  rightButtonText: {
    color: "$primary",
    fontSize: moderateScale(16, 0.2),
    fontWeight: "bold",
    paddingVertical: 8,
    paddingHorizontal: 4
  },
  radioItemView: {
    justifyContent: "center",
    borderBottomColor: "$stroke1",
    paddingHorizontal: moderateScale(6)
  },
  radioItemContainer: {
    flexDirection: "row",
    paddingBottom: moderateScale(20),
    alignItems: "center",
  },
  radioItemText: {
    fontSize: moderateScale(15, .3),
    marginLeft: moderateScale(10),
    color: "$tag2",
  },
  crossIconStyle: {
    alignSelf: "flex-end",
    marginEnd: moderateScale(20),
    marginTop: moderateScale(16)
  }
});

export default styles;