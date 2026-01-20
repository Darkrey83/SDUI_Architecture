import React from "react";
import { View, Text, StyleSheet } from "react-native";
import CustomIcon from "../CustomIcon";
import { CommonFontStyles } from "../../fonts/index"
import { moderateScale } from "../../utils/Scaling";
import EStyleSheet from "react-native-extended-stylesheet";
import { hexToRgbA } from "../../utils/colorUtils";

export const BottomMenuItem = ({ iconName, isCurrent, index }) => {
    const primary = EStyleSheet.value('$primary');
    const iconNAV = EStyleSheet.value('$white');
    return (
        <View style={[styles.mainContainer, { width: index == 0 && isCurrent ? moderateScale(75, 0.2) : index == 1 && isCurrent ? moderateScale(122, 0.2) : index == 2 && isCurrent ? moderateScale(110, 0.2) : index == 3 && isCurrent ? moderateScale(80, 0.2) : null }]}>
            {
                index == 0 ?
                    <CustomIcon name={isCurrent ? "icon-home-fill" : "icon-home-line"}
                        color={isCurrent ? primary : iconNAV}
                        size={moderateScale(14)}
                        style={styles.iconMargin}
                    /> : index == 1 ?
                        <CustomIcon name={isCurrent ? "icon-eresources-fill" : "icon-eresources-line"}
                            color={isCurrent ? primary : iconNAV}
                            size={moderateScale(14)}
                            style={styles.iconMargin}
                        /> : index == 2 ?
                            <CustomIcon name={isCurrent ? "icon-collections-fill" : "icon-collections-line"}
                                color={isCurrent ? primary : iconNAV}
                                size={moderateScale(14)}
                                style={styles.iconMargin}
                            /> : index == 3 ?
                                <CustomIcon name={isCurrent ? "icon-profile-fill" : "icon-profile-line"}
                                    color={isCurrent ? primary : iconNAV}
                                    size={moderateScale(14)}
                                    style={styles.iconMargin}
                                /> : null
            }
            {isCurrent ? <Text style={[{ color: EStyleSheet.value('$white') }, CommonFontStyles.header1_bold]}>{iconName}</Text> : null}

        </View>
    );
};

const styles = StyleSheet.create({
    mainContainer: {
        height: "100%",
        justifyContent: "center",
        alignItems: "center",
        alignContent: "center",
        flexDirection: "row",
    },
    iconMargin: {
        marginEnd: moderateScale(6)
    }
})