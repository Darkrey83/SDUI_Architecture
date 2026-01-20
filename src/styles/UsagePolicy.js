import { Platform } from 'react-native';
import EStyleSheet from 'react-native-extended-stylesheet';
import { moderateScale } from '../utils/Scaling';

const styles = EStyleSheet.create({
  mainContainer: {
    backgroundColor: "$white",
    flex: 1,
  },
  //new header bar css
  newHeaderContainer: {
    backgroundColor: "$white",
    flexDirection: "row",
    height: Platform.OS == "ios" ? moderateScale(64, 0.2) : moderateScale(56, 0.2),
    elevation: 4,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
  },
  webView: {
    flex: 1,
    marginHorizontal: moderateScale(16),
    marginBottom: 0,
  },
  newTopHeaderContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: Platform.OS == "ios" ? 20 : 0,
    marginBottom: 0,
    marginHorizontal: 8,
    flex: 1,
  },
  newHeaderLeftText: {
    flex: 1,
    color: "$iconOther",
    fontWeight: "bold",
    fontSize: moderateScale(16, 0.3),
    marginLeft: 8
  },
  newHeaderLeftView: {
    padding: 8
  },
  newHeaderRightView: {
    justifyContent: "center",
  },
});

export default styles;