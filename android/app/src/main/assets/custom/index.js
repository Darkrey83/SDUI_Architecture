import EStyleSheet from "react-native-extended-stylesheet";
import { moderateScale } from "../utils/Scaling";

const FONTS = {
    bold: "Mulish-Bold",
    semiBold: "Mulish-SemiBold",
    extraBold: "Mulish-ExtraBold",
    light: "Mulish-Light",
    extraLight: "Mulish-ExtraLight",
    medium: "Mulish-Medium",
    regular: "Mulish-Regular",
    black: "Mulish-Black",
    italic: "Mulish-SemiBoldItalic"
}
const CommonFontStyles = EStyleSheet.create({
    header1_bold: {
        fontFamily: FONTS.bold,
        fontSize: moderateScale(15, 0.3),
        letterSpacing: 0.5
    },
    header1_bold_nav: {
        fontFamily: FONTS.bold,
        fontSize: moderateScale(18, 0.3),
        letterSpacing: 0.5
    },
    header1_bold_new: {
        fontFamily: FONTS.bold,
        fontSize: moderateScale(16),
        letterSpacing: 0.5
    },
    header2_semiBold: {
        fontFamily: FONTS.semiBold,
        fontSize: moderateScale(14, 0.3),
        letterSpacing: 0.5
    },
    header3_regular: {
        fontFamily: FONTS.regular,
        fontSize: moderateScale(14, 0.3),
        letterSpacing: 0.5
    },
    subTitle1_bold: {
        fontFamily: FONTS.bold,
        fontSize: moderateScale(14, 0.3),
        letterSpacing: 0.5
    },
    subTitle2_medium: {
        fontFamily: FONTS.medium,
        fontSize: moderateScale(12, 0.3),
        letterSpacing: 0.5
    },
    subTitle2_italic: {
        fontFamily: FONTS.italic,
        fontSize: moderateScale(12, 0.3),
        letterSpacing: 0.5
    },
    subTitle2_medium_new: {
        fontFamily: FONTS.medium,
        fontSize: moderateScale(14, 0.3),
        letterSpacing: 0.5
    },
    subTitle3_regular: {
        fontFamily: FONTS.regular,
        fontSize: moderateScale(12, 0.3),
        lineHeight: moderateScale(18),
        letterSpacing: 0.5
    },
    body1: {
        fontFamily: FONTS.medium,
        fontSize: moderateScale(12),
        letterSpacing: 0.5
    },
    body2: {
        fontFamily: FONTS.regular,
        fontSize: moderateScale(10, 0.3),
        letterSpacing: 0.5
    },
    body3: {
        fontFamily: FONTS.medium,
        fontSize: moderateScale(12, 0.3),
        letterSpacing: 0.5
    },
    paragraph: {
        fontFamily: FONTS.medium,
        fontSize: moderateScale(14, 0.3),
        letterSpacing: 0.5
    },
    Overline: {
        fontFamily: FONTS.medium,
        fontSize: moderateScale(10, 0.3),
        letterSpacing: 0.5
    },
    caption_01: {
        fontFamily: FONTS.medium,
        fontSize: moderateScale(10, 0.3),
        letterSpacing: 0.5
    },
    caption_02: {
        fontFamily: FONTS.bold,
        fontSize: moderateScale(6, 0.3),
        letterSpacing: 0.5
    },
    caption_03: {
        fontFamily: FONTS.medium,
        fontSize: moderateScale(8, 0.3),
        letterSpacing: 0.5
    },
    caption_01_font_10: {
        fontFamily: FONTS.medium,
        fontSize: moderateScale(10, 0.3),
        letterSpacing: 0.5
    },

})
export { FONTS, CommonFontStyles };