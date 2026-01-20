import EStyleSheet from 'react-native-extended-stylesheet';
import { moderateScale } from '../utils/Scaling';
import DeviceInfo from 'react-native-device-info';
import { getStatusBarHeight } from '../components/IPhoneXHelper';

const topPadding = Platform.OS == "ios" ?
  DeviceInfo.hasDynamicIsland() ? getStatusBarHeight() + moderateScale(40) + moderateScale(50) :
    getStatusBarHeight() + moderateScale(20) + moderateScale(50) :
  DeviceInfo.hasNotch() ? getStatusBarHeight() + moderateScale(24) + moderateScale(50) : getStatusBarHeight() + moderateScale(20) + moderateScale(50);

const styles = EStyleSheet.create({
  mainContainer: {
    flex: 1,

  },
  innerContiner: {
    flex: 1,
    marginTop: topPadding
  },
  mainTitleContainer: {
    marginTop: moderateScale(8, 0.3),
    marginLeft: moderateScale(16, 0.3),
  },
  mainTitleText: {
    color: "#333",
    fontSize: moderateScale(20, 0.3),
  },
  iconContainer: {
    width: moderateScale(35, 0.3),
  },
  emailIcon: {
    fontSize: moderateScale(16, 0.3),
    padding: moderateScale(5, 0.3),
    // color: "$inputPH"
  },
  emailInput: {
    flex: 1,
    paddingTop: moderateScale(10, 0.3),
    paddingRight: moderateScale(10, 0.3),
    paddingBottom: moderateScale(10, 0.3),
    paddingLeft: 0,
    color: '#333',
    fontWeight: 'bold',
    fontSize: moderateScale(16, 0.3),
  },
  iconInput: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: "$bg08",
    marginLeft: moderateScale(12, 0.3),
    marginRight: moderateScale(12, 0.3),
  },
  instituteListText: {
    marginHorizontal: moderateScale(16, 0.3),
    color: "#333",
    fontSize: moderateScale(16, 0.3)
  },
  instituteList: {
    backgroundColor: "#f4f4f4",
    paddingVertical: moderateScale(8, 0.3),
    marginBottom: moderateScale(8, 0.3),
    marginTop: moderateScale(10, 0.3)
  },

  instituteItem: {
    marginHorizontal: moderateScale(16, 0.3),
    paddingVertical: moderateScale(10, 0.3),
    borderBottomWidth: 1,
    borderBottomColor: "$bg08",
    flexDirection: "row",
    // alignItems: "center"
  },
  instituteName: {
    color: "#333",
    fontWeight: 'bold',
    fontSize: moderateScale(14, 0.3),
    alignItems: "flex-start",
    flex: 1,
    marginRight: moderateScale(24, 0.3),
  },
  selectedInstituteName: {
    color: "$primary",
    fontWeight: 'bold',
    fontSize: moderateScale(14, 0.3),
  },
  selectedIcon: {
    color: "$primary",
    // padding: 4, 
    fontSize: moderateScale(16, 0.3),
    alignItems: "flex-end"
  },
  bottomButtonContainer: {
    backgroundColor: "$primary",
    borderRadius: 6,
    margin: moderateScale(12, 0.3),
    height: moderateScale(45, 0.2),
    justifyContent: "center",
  },
  bottomButtonContainerNext: {
    backgroundColor: "$primary",
  },
  bottomButtonText: {
    color: "white",
    textAlign: "center",
    fontWeight: "bold",
    fontSize: moderateScale(16, 0.3)
  },
  bottomView: {
    width: "100%",
  },
  bottomViewContainer: {
    borderTopWidth: 1,
    borderTopColor: "#eee"
  },
  loadingView: {
    flex: 1,
    alignItems: "center",
    marginTop: moderateScale(16, 0.3),
  },
});

export default styles;