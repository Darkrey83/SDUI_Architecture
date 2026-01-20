import React from 'react';
import { View } from 'react-native';
import { moderateScale } from '../../utils/Scaling';
import EStyleSheet from 'react-native-extended-stylesheet';

const TriangleCorner = (props) => {
    return <View style={[styles.triangleCorner, props.style]} />;
};
const styles = EStyleSheet.create({
    triangleCorner: {
        width: 0,
        height: 0,
        backgroundColor: "transparent",
        borderStyle: "solid",
        borderRightWidth: moderateScale(6),
        borderTopWidth: moderateScale(6),
        borderRightColor: "$green",
        borderBottomRightRadius: moderateScale(14),
        borderTopColor: "$green",
        transform: [{ rotate: "180deg" }],
    }
});

export default TriangleCorner;