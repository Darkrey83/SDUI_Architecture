import EStyleSheet from 'react-native-extended-stylesheet';
import { moderateScale } from '../utils/Scaling';
import { CommonFontStyles } from '../fonts';

const styles = EStyleSheet.create({
  mainContainer: {
    justifyContent: "center",
    paddingHorizontal: moderateScale(30),
    flex: 1
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: moderateScale(18),
  },
  logo: {
    width: "100%",
    height: moderateScale(160, 0.3),
  },
  Title: {
    color: "$text1",
    textAlign: 'center',
    marginBottom: moderateScale(6)
  },
  Text: {
    color: "$text5",
    textAlign: 'center',
    fontSize: moderateScale(13, .3)
  },
  linkTextContainer: {
    flexDirection: 'row',
    flex: 1,
    justifyContent: 'center'
  },
  linkTextView: {
    flexDirection: 'row'
  },
  button: {
    alignSelf: "center",
    marginTop: moderateScale(4, 0.2),
    backgroundColor: "$primary",
    borderRadius: moderateScale(4),
    padding: moderateScale(12),
    justifyContent: "center",
  },
  buttonText: {
    color: '$white',
    textAlign: 'center',
    fontWeight: 'bold',
    fontSize: moderateScale(12, 0.3)
  },
  textLink: {
    flexDirection: 'row',
    color: "$secondary",
    fontSize: moderateScale(18, 0.3),
    fontWeight: "bold",
    textAlign: "center",
  },
  supportTextLink: {
    flexDirection: 'row',
    color: "$secondary",
    fontSize: moderateScale(14, 0.3),
    fontWeight: "bold",
    textAlign: "center",
  },
  supportLinkTextView: {
    flexDirection: 'row',
    justifyContent: 'center',
    paddingTop: moderateScale(16)
  },
  p: {
    ...CommonFontStyles.subTitle2_medium,
    color: '$text4',
    textAlign: 'center',
  },
  a: {
    ...CommonFontStyles.header1_bold,
    color: "$openAccessLink",
    fontSize: moderateScale(12, .3)
  },
});

export default styles;