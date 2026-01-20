import EStyleSheet from 'react-native-extended-stylesheet';
import { moderateScale } from '../utils/Scaling';
import { CommonFontStyles } from '../fonts';

const styles = EStyleSheet.create({
  mainContainer: {
    flex: 1,
  },
  subContainer: {
    flex: 1,
  },
  allCenter: {
    alignItems: 'center',
  },
  flexEnd: {
    alignItems: 'flex-end',
  },
  logo: {
    width: moderateScale(154),
    height: moderateScale(154),
    marginBottom: moderateScale(30),
  },
  logoScreen: {
    width: moderateScale(200),
    height: moderateScale(200),
    marginBottom: moderateScale(50)
  },
  mainTitle: {
    color: "$secondary",
  },
  allText: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    marginTop: 5,
  },
  htmlView: {
  },
  p: {
    ...CommonFontStyles.subTitle2_medium,
    fontSize: moderateScale(13, .3),
    marginTop: moderateScale(12),
  },
  a: {
    textDecorationLine: 'none',
    ...CommonFontStyles.subTitle1_bold,
    fontSize: moderateScale(13, .3),
    color: "$primary",
  },
  authLoadingView: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  authLoading: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    opacity: 0.5,
    backgroundColor: 'stroke2',
  },
});

export default styles;