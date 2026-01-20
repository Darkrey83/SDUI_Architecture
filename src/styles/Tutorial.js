import { Dimensions } from 'react-native';
import EStyleSheet from 'react-native-extended-stylesheet';
import { moderateScale } from '../utils/Scaling';
import { CommonFontStyles } from '../fonts';

const { height } = Dimensions.get('window');

const styles = EStyleSheet.create({
  mainContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-start',
    backgroundColor: "white"
  },
  buttonSkip: {
    ...CommonFontStyles.subTitle2_medium,
    color: "$secondary",
    fontSize: moderateScale(14, 0.3),
    paddingLeft: moderateScale(16, 0.3),
  },
  buttonDone: {
    ...CommonFontStyles.subTitle2_medium,
    color: "$secondary",
    fontSize: moderateScale(14, 0.3),
    paddingRight: moderateScale(16, 0.3),
  },
  buttonWrapper: {
    backgroundColor: 'transparent',
    position: 'absolute',
    width: '100%',
    bottom: 16,
    right: 0,
    padding: 8
  },
  guideModal: {
    flex: 1,
    backgroundColor: '$guideBgColor',
    justifyContent: 'center',
  },
  guideImageView: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-end'
  },
  guideImages: {
    resizeMode: 'contain',
    flex: height > 800 ? 0.8 : 0.9,
    aspectRatio: 1
  },
  guideTextView: {
    height: height > 800 ? moderateScale(200, 0.3) : moderateScale(200, 0.3),
    backgroundColor: "#fff"
  },
  guideTextTitle: {
    ...CommonFontStyles.header1_bold,
    color: '#7C87A9',
    fontSize: moderateScale(18, 0.3),
    paddingTop: moderateScale(24, 0.3),
    paddingBottom: moderateScale(10, 0.3),
    textAlign: 'center'
  },
  guideSubText: {
    ...CommonFontStyles.subTitle2_medium,
    color: '#8692B1',
    fontSize: moderateScale(16, 0.3),
    paddingHorizontal: moderateScale(20, 0.3),
    textAlign: 'center',
  },
  buttonContainer: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between'
  }

});

export default styles;