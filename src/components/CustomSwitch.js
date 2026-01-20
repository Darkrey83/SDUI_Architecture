import React from "react";
import {
    StyleSheet,
    Text,
    View,
    TouchableOpacity,
    Animated,
    Platform,
    I18nManager,
} from "react-native";

import PropTypes from "prop-types";
import { moderateScale } from "../utils/Scaling";
import EStyleSheet from "react-native-extended-stylesheet";

export default class ToggleSwitch extends React.Component {
    static calculateDimensions(size) {
        switch (size) {
            case "small":
                return {
                    width: moderateScale(40),
                    padding: moderateScale(10),
                    circleWidth: moderateScale(15),
                    circleHeight: moderateScale(15),
                    translateX: moderateScale(22),
                };
            case "large":
                return {
                    width: moderateScale(70),
                    padding: moderateScale(20),
                    circleWidth: moderateScale(30),
                    circleHeight: moderateScale(30),
                    translateX: moderateScale(38),
                };
            default:
                return {
                    width: moderateScale(26),
                    padding: moderateScale(12),
                    circleWidth: moderateScale(8),
                    circleHeight: moderateScale(8),
                    translateX: moderateScale(15),
                };
        }
    }

    static propTypes = {
        isOn: PropTypes.bool.isRequired,
        label: PropTypes.string,
        labelPosition: PropTypes.string,
        onColor: PropTypes.string,
        offColor: PropTypes.string,
        size: PropTypes.string,
        labelStyle: PropTypes.oneOfType([PropTypes.array, PropTypes.object, PropTypes.number]),
        thumbOnStyle: PropTypes.oneOfType([PropTypes.array, PropTypes.object, PropTypes.number]),
        thumbOffStyle: PropTypes.oneOfType([PropTypes.array, PropTypes.object, PropTypes.number]),
        trackOnStyle: PropTypes.oneOfType([PropTypes.array, PropTypes.object, PropTypes.number]),
        trackOffStyle: PropTypes.oneOfType([PropTypes.array, PropTypes.object, PropTypes.number]),
        onToggle: PropTypes.func,
        icon: PropTypes.object,
        disabled: PropTypes.bool,
        animationSpeed: PropTypes.number,
        useNativeDriver: PropTypes.bool,
        circleColor: PropTypes.string,
        hitSlop: PropTypes.oneOfType([
            PropTypes.shape({
                top: PropTypes.number,
                bottom: PropTypes.number,
                left: PropTypes.number,
                right: PropTypes.number
            }),
            PropTypes.number
        ]),
    };

    static defaultProps = {
        isOn: false,
        size: "medium",
        labelStyle: {},
        labelPosition: 'left',
        thumbOnStyle: {},
        thumbOffStyle: {},
        trackOnStyle: {},
        trackOffStyle: {},
        icon: null,
        disabled: false,
        animationSpeed: 300,
        useNativeDriver: true,
        circleColor: EStyleSheet.value("$white") ,
    };

    offsetX = new Animated.Value(0);
    dimensions = ToggleSwitch.calculateDimensions(this.props.size);

    createToggleSwitchStyle = () => [
        {
            justifyContent: "center",
            width: this.dimensions.width,
            borderRadius: Platform.OS == "windows" || Platform.OS == "macos" ? moderateScale(10) : moderateScale(20),
            height: moderateScale(14),
            backgroundColor: this.props.isOn
                ? this.props.onColor
                : null,
            borderWidth: this.props.isOn ? null : 0.5,
            borderColor: EStyleSheet.value("$iconOther"),
        },
        this.props.isOn ? this.props.trackOnStyle : this.props.trackOffStyle,
    ];

    createInsideCircleStyle = () => [
        {
            alignItems: "center",
            justifyContent: "center",
            margin: Platform.OS === "web" ? 0 : moderateScale(4),
            left: Platform.OS === "web" ? moderateScale(4) : 0,
            position: "absolute",
            backgroundColor: this.props.isOn ? this.props.circleColor : EStyleSheet.value("$iconOther"),
            transform: [{ translateX: this.offsetX }],
            width: this.dimensions.circleWidth,
            height: this.dimensions.circleHeight,
            borderRadius: this.dimensions.circleWidth / 2,
            shadowColor: "#000",
            shadowOffset: {
                width: 0,
                height: 2,
            },
            shadowOpacity: 0.2,
            shadowRadius: 2.5,
            elevation: 1.5,
        },
        this.props.isOn ? this.props.thumbOnStyle : this.props.thumbOffStyle,
    ];

    render() {
        const {
            animationSpeed,
            useNativeDriver,
            isOn,
            onToggle,
            disabled,
            labelStyle,
            labelPosition,
            label,
            icon,
            hitSlop,
        } = this.props;

        let toValue;
        if (!I18nManager.isRTL && isOn) {
            toValue = this.dimensions.width - this.dimensions.translateX;
        } else if (I18nManager.isRTL && isOn) {
            toValue = -this.dimensions.width + this.dimensions.translateX;
        } else {
            toValue = -1;
        }

        Animated.timing(this.offsetX, {
            toValue,
            duration: animationSpeed,
            useNativeDriver: useNativeDriver,
        }).start();

        return (
            <View style={styles.container} {...this.props}>
                {label && labelPosition === 'left' ? (
                    <Text style={[styles.labelStyle, labelStyle]}>{label}</Text>
                ) : null}
                <TouchableOpacity
                    style={this.createToggleSwitchStyle()}
                    activeOpacity={0.8}
                    hitSlop={moderateScale(16)}
                    onPress={() => (disabled ? null : onToggle(!isOn))}
                >
                    <Animated.View style={this.createInsideCircleStyle()}>
                        {icon}
                    </Animated.View>
                </TouchableOpacity>
                {label && labelPosition === 'right' ? (
                    <Text style={[styles.labelStyle, labelStyle]}>{label}</Text>
                ) : null}
            </View>
        );
    }
}

const styles = StyleSheet.create({
    container: {
        flexDirection: "row",
        alignItems: "center",
    },
    labelStyle: {
        marginHorizontal: moderateScale(10),
    },
});
