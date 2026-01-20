import { Dimensions } from 'react-native';
const { width, height } = Dimensions.get('window');

//Guideline sizes are based on standard ~5" screen mobile device
const guidelineBaseWidth = 360;
const guidelineBaseHeight = 800;

// three function to apply some level of scaling to dimensions so that UI looks good on both mobile and tablet
var scale = size => width / guidelineBaseWidth * size;
var verticalScale = size => height / guidelineBaseHeight * size;
var moderateScale = (size, factor = 0.5) => size + (scale(size) - size) * factor;


var sheight = Dimensions.get("window").height;
var swidth = Dimensions.get("window").width;

if (swidth < sheight) {
    //portrait
    scale = size => width / guidelineBaseWidth * size;
    verticalScale = size => height / guidelineBaseHeight * size;
    moderateScale = (size, factor = 0.5) => size + (scale(size) - size) * factor;
}
else {
    //landscape
    scale = size => height / guidelineBaseWidth * size;
    verticalScale = size => height / guidelineBaseWidth * size;
    moderateScale = (size, factor = 0.5) => size + (scale(size) - size) * factor;
}

// var scale = size => size;
// var verticalScale = size => size;
// var moderateScale = (size, factor = 0.5) => size;

export { scale, verticalScale, moderateScale };