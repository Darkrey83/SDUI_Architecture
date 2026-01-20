import EStyleSheet from 'react-native-extended-stylesheet';
import { moderateScale } from '../utils/Scaling';
import { CommonFontStyles } from '../fonts';

const expiryStyles = EStyleSheet.create({
    p: {
        ...CommonFontStyles.subTitle2_medium,
        color: '$text11',
        fontSize: moderateScale(14, .3),
    },
    a: {
        ...CommonFontStyles.header1_bold,
        color: '$text11',
        fontSize: moderateScale(14, .3),
    },
});

export default expiryStyles;