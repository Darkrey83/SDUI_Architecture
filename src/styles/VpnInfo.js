
import EStyleSheet from 'react-native-extended-stylesheet';
import { moderateScale } from '../utils/Scaling';

const styles = EStyleSheet.create({
  mainContainer: {
    backgroundColor: "$white",
    flex: 1,
  },
  mainView: {
    margin: 16
  },
  infoText: {
    color: '$text5',
  },
  infoText2: {
    color: '$secondary',
    marginTop: moderateScale(18),
    marginBottom: moderateScale(12),
  },
  domainText: {
    color:"$text5"
  },
  domainListView: {
    marginTop: 4,
    marginBottom: 12
  },
  imgStyle:{
    height: moderateScale(190, 0.3),
    width: moderateScale(168, 0.3),
  }
});

export default styles;