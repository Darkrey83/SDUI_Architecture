import { Platform } from "react-native";
import EStyleSheet from "react-native-extended-stylesheet";

export function hexToRgbA(color, opacity) {
    try {
        if (/^rgba\(/.test(color)) {
            // If color is already in rgba format, return it as is
            return color;
        }
        var c;
        if (/^#([A-Fa-f0-9]{3}){1,2}$/.test(color)) {
            c = color.substring(1).split('');
            if (c.length == 3) {
                c = [c[0], c[0], c[1], c[1], c[2], c[2]];
            }
            c = '0x' + c.join('');
            return 'rgba(' + [(c >> 16) & 255, (c >> 8) & 255, c & 255].join(',') + ',' + opacity + ')';
        }
    } catch (error) {
        console.error('Error converting color:', error);
    }
}


export function LinearBg() {
    let array = [hexToRgbA(EStyleSheet.value('$bgTop'), 0.45), hexToRgbA(EStyleSheet.value('$bgBottom'), 0.45)]
    return array;
}

export function HeaderBg() {
    let array = Platform.OS == "android" ? [EStyleSheet.value('$headerBottom'), EStyleSheet.value('$headerTop')] : [hexToRgbA(EStyleSheet.value('$headerBottom'), 0.45), hexToRgbA(EStyleSheet.value('$headerTop'), 0.45)]
    return array;
}
export function HeaderiOSBg() {
    let array = [hexToRgbA(EStyleSheet.value('$headerBottom'), .45), hexToRgbA(EStyleSheet.value('$headerTop'), .45)]
    return array;
}
export function HeaderAndroidBg() {
    let array = [EStyleSheet.value('$headerBottom'), EStyleSheet.value('$headerTop')]
    return array;
}