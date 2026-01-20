
import EStyleSheet from 'react-native-extended-stylesheet';
import { moderateScale } from '../utils/Scaling';

const styles = EStyleSheet.create({
  mainContainer: {
    flex: 1,
    backgroundColor: "$white"
  },
  feedbackButtomContainer: {
    // marginBottom: 10,
  },
  feedbackButtom: {
    paddingVertical: moderateScale(12, 0.3),
    paddingHorizontal: moderateScale(12, 0.3),
    backgroundColor: "$primary",
    borderRadius: 30,
    alignSelf: "center",
    elevation: 2
  },
  chatButtom: {
    paddingVertical: moderateScale(12, 0.3),
    paddingHorizontal: moderateScale(12, 0.3),
    backgroundColor: "#00861B",
    borderRadius: 30,
    alignSelf: "center",
    elevation: 2
  },
  faqsButtom: {
    paddingVertical: moderateScale(12, 0.3),
    paddingHorizontal: moderateScale(12, 0.3),
    backgroundColor: "#43BEE2",
    borderRadius: 30,
    alignSelf: "center",
    elevation: 2,
  },
  circleView: {
    flex: 1,
    flexDirection: 'column',
    marginBottom: moderateScale(10, 0.3)
  },
  feedbackButtomOffline: {
    paddingVertical: moderateScale(10, 0.3),
    backgroundColor: "#333",
    borderRadius: 6,
  },
  feedbackButtomText: {
    fontSize: moderateScale(12, 0.3),
    color: "#000",
    marginTop: moderateScale(6, 0.3),
    textAlign: "center"
  },
  contentBottomBorder: {
    height: 1,
    width: "90%",
    backgroundColor: "$iconNAV",
    alignSelf: 'center'
  },
  videoContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  videoText: {
    fontSize: moderateScale(15, .3),
    color: '$text3'
  },
  videoTextOffline: {
    fontSize: moderateScale(15, .3),
    color: '$text3',
    opacity: 0.5
  },
  iconContainer: {
    alignItems: 'center',
    flex: 10
  },
  allVideoContainer: {
    flexDirection: 'row',
    padding: 10
  },
  tutorialTextContainer: {
    backgroundColor: "#f4f4f4"
  },
  tutorialText: {
    textAlign: 'left',
    padding: 16,
    color: "#333"
  },
  loaderIndicator: {
    height: '100%',
    borderColor: "#CED0CE",
    alignItems: "center",
  },
  spinner: {
    marginHorizontal: moderateScale(20, 0.3),
    justifyContent: 'flex-start'
  },
  arrowContainer: {
    justifyContent: 'center'
  },
  arrowIcon: {
    color: "#000",
    opacity: 0.4,
    padding: moderateScale(4, 0.3),
    fontSize: moderateScale(11, 0.3)
  },
  serviceInnerContainerhelp: {
    flexDirection: "row",
    paddingVertical: moderateScale(12, 0.3),
    backgroundColor: "$white",
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: moderateScale(14),
    marginVertical: moderateScale(8),
  },
  serviceInnerContainerFBhelp: {
    flexDirection: "row",
    paddingVertical: moderateScale(12, 0.3),
    backgroundColor: "$white",
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: moderateScale(14),
    marginVertical: moderateScale(8),
    borderRadius: 4
  },
  containerView: {
    paddingHorizontal: moderateScale(16, 0.3),
    marginTop: moderateScale(18)
  }
});

export default styles;