import EStyleSheet from 'react-native-extended-stylesheet';
import { moderateScale } from '../utils/Scaling';

const styles = EStyleSheet.create({
  mainContent: {
    flex: 1,
    alignItems: "center"
  },
  loaderContainer: {
    backgroundColor: "white",
    flex: 0,
    borderRadius: 5,
    maxWidth: moderateScale(400, 0.2)
  },
  subLoaderContainer: {
    marginHorizontal: 16,
    marginVertical: 32,
    justifyContent: 'center',
    alignItems: 'center'
  },
  title: {
    marginTop: moderateScale(16, 0.3),
    fontSize: moderateScale(20, 0.3),
    color: "#555",
    fontWeight: "bold"
  },
  subTitle: {
    fontSize: moderateScale(16, 0.3)
  }
});

export default styles;