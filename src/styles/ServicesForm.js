import { Platform } from 'react-native';
import EStyleSheet from 'react-native-extended-stylesheet';
import { moderateScale } from '../utils/Scaling';

const styles = EStyleSheet.create({
  mainContainer: {
    backgroundColor: "$white",
    flex: 1,
  },
  inputContainer: {
    marginVertical: Platform.OS == "ios" ? moderateScale(12, 0.3) : moderateScale(8, 0.3)
  },
  inputText: {
    fontSize: moderateScale(16, 0.3)
  },
  invalidInputContainer: {
    borderBottomColor: "red",
  },
  validInputContainer: {
    borderBottomColor: "green"
  },
  buttonContainer: {
    paddingVertical: moderateScale(10, 0.3),
    backgroundColor: "$primary",
    borderRadius: 6,
    marginTop: moderateScale(8),
    marginBottom: (16)
  },
  bottomButtonContainer: {
    paddingVertical: moderateScale(10, 0.3),
    marginTop: moderateScale(8),
    marginBottom: (16)
  },
  buttonText: {
    fontSize: moderateScale(16, 0.3),
    color: "white",
    textAlign: "center"
  },
  selectContainer: {
    flexDirection: "row",
    alignItems: 'center',
    paddingVertical: Platform.OS == "ios" ? 0 : moderateScale(12, 0.3)
  },
  dropDownText: {
    color: "$text8",
    alignItems: "flex-start",
    flex: 1,
    fontSize: moderateScale(15, 0.3)
  },
  dropDownValue: {
    color: "$primary",
    fontSize: moderateScale(16, 0.3)
  },
  dropDownIcon: {
    color: "$text5",
    fontSize: moderateScale(12, 0.3),
    padding: moderateScale(4, 0.3)
  },
  selectedDateValue: {
    fontSize: moderateScale(15, 0.3),
    color: "black",
    alignItems: "flex-start",
    flex: 1
  },
  borderView: {
    paddingHorizontal: moderateScale(12),
    paddingVertical: moderateScale(12),
    backgroundColor: '$bg05',
    borderRadius: 4,
    borderColor: '$stroke2',
    borderWidth: moderateScale(1),
    color: '$text8',
    flexDirection: "row",
    alignItems: "center"
  },
  errorBorderView: {
    paddingHorizontal: moderateScale(12),
    paddingVertical: moderateScale(12),
    backgroundColor: '$lightPink',
    borderRadius: 4,
    borderColor: '$scarlet',
    borderWidth: moderateScale(1),
    color: "$text8",
    flexDirection: "row",
    alignItems: "center"
  },
  innerContainer: {
    flexDirection: "row",
    paddingVertical: moderateScale(5, 0.3),
    paddingHorizontal: moderateScale(16, 0.3),
    backgroundColor: '$bg05',
    alignItems: 'center',
    justifyContent: 'center',
  },
  requestContainer: {
    backgroundColor: "$white",
    elevation: 4,
    shadowColor: '#A9B3CB',
    paddingHorizontal: moderateScale(12),
    marginVertical: moderateScale(8),
    borderRadius: 4
  },

});

export default styles;