import EStyleSheet from 'react-native-extended-stylesheet';
import { moderateScale } from '../utils/Scaling';
import { isIphoneX } from '../components/IPhoneXHelper';

const styles = EStyleSheet.create({
  mainContainer: {
    backgroundColor: "$white",
    flex: 1,
  },
  subContainer: {
    marginTop: 12,
    flex: 1
  },
  topContainer: {
    flexDirection: "row",
  },
  titleText: {
    fontSize: moderateScale(16, 0.3),
    color: "$text2",
    flex: 1,
  },
  urlText: {
    fontSize: moderateScale(14, 0.3),
    color: "$text5"
  },
  bottomContainer: {
    paddingVertical: 0,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-end"
  },
  buttonIcon: {
    fontSize: moderateScale(18),
    padding: moderateScale(4),
    color: "$primary"
  },
  bottomLeft: {
    alignSelf: "flex-end",
    color: "$text9",
    marginTop: moderateScale(4)
  },
  bottomRight: {
    flexDirection: "row",

  },
  highlightItem: {
    marginHorizontal: moderateScale(16),
    marginVertical: moderateScale(6),
    paddingHorizontal: moderateScale(10),
    paddingVertical: moderateScale(12),
    backgroundColor: "$white",
    borderColor: "$stroke1",
    borderBottomWidth: 1,
    elevation: moderateScale(5),
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    borderRadius: 4,
    shadowColor: "$shadow1"
  },

  copyButton: {
    marginRight: 8,
    padding: 8
  },
  shareButton: {
    padding: moderateScale(8)
  },
  popupMenuContainer: {
    margin: 0,
    flex: 1,
    justifyContent: "flex-end",
    alignItems: "center"
  },
  popupMenu: {
    backgroundColor: "white",
    flex: 0,
    paddingTop: 8,
    paddingBottom: isIphoneX() ? 34 : moderateScale(20),
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    width: "100%",
    alignItems: "center",
  },
  hitSlop: { top: moderateScale(20), bottom: moderateScale(20), left: moderateScale(20), right: moderateScale(20) },
  aichatBotbottom: {
    bottom: moderateScale(20)
  }
});

export default styles;