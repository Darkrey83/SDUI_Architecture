import React, { useCallback, useEffect, useState } from 'react';
import { Platform, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { moderateScale } from '../../utils/Scaling';
import CustomIcon from '../CustomIcon';
import { CommonFontStyles, FONTS } from '../../fonts';
import EStyleSheet from 'react-native-extended-stylesheet';
import GradientText from '../../utils/GradientText';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated'
import { translate } from '../../locales/i18n';
import { isTablet } from 'react-native-device-info';

const TextBox = ({
    onChange,
    value,
    keyboardType,
    textContentType,
    feedbackHeight,
    error,
    disabled,
    onChangeText,
    placeholder,
    defaultValue,
    maxLength,
    isSecure,
    onBlurFun,
    onFocusFun,
    searchIcon,
    rightIcon,
    rightIconAction,
    regDomains,
    regDomainOnPress,
    onSubmitEditing,
    clearAll,
    errorText,
    letterSpaceUndefined,
    isFromArticleNotifier,
    isFromOpenAccess,
    ...props
}) => {
    const [secure, setIsSecure] = useState(isSecure ? isSecure : false);
    const [text, setText] = useState(defaultValue);
    const [bgColor, setBgColor] = useState(defaultValue ? EStyleSheet.value('$bg02') : EStyleSheet.value('$bg05'));
    const [borderBgColor, setBorderBgColor] = useState(defaultValue ? EStyleSheet.value('$primary') : EStyleSheet.value('$stroke2'));
    const [numOfLines, setNumOfLines] = useState(0);


    //animation of institute recommended view-------------------------------
    const [isExpanded, setIsExpanded] = useState(false);
    const instituteRecWidth = useSharedValue(moderateScale(22));
    const opacity = useSharedValue(0);

    const toggleInstIcon = () => {
        if (isExpanded) {
            instituteRecWidth.value = withTiming(moderateScale(22), { duration: 300 });
            opacity.value = withTiming(0, { duration: 300 });
        } else {
            instituteRecWidth.value = withTiming(isTablet() ? moderateScale(150) : moderateScale(170), { duration: 300 });
            opacity.value = withTiming(1, { duration: 900 });
        }
        setIsExpanded(!isExpanded);
    };
    const animatedStyle = useAnimatedStyle(() => { return { width: instituteRecWidth.value } });

    useEffect(() => {
        if (value) setText(value);
    }, [value]);

    useEffect(() => {
        if (isExpanded) {
            setTimeout(() => {
                toggleInstIcon()
            }, 1500);
        }
    }, [isExpanded]);
    //animation of institute recommended end-------------------------------
    const onTextLayout = useCallback(e => {
        if (numOfLines == 0)
            setNumOfLines(e.nativeEvent.lines.length);
    });

    const handleSecurePassword = (props) => {
        setIsSecure(props)
    }
    const clearText = () => {
        if (clearAll) {
            clearAll();
        }
        setText("");
        onChangeText("");
    }
    return (
        <>
            <View style={{
                alignItems: 'center',
                overflow: 'hidden',
                flexDirection: 'row',
                backgroundColor: error ? EStyleSheet.value('$lightPink') : bgColor,
                borderRadius: moderateScale(4),
                borderColor: error ? EStyleSheet.value('$scarlet') : borderBgColor,
                borderWidth: moderateScale(1),
                marginBottom: error ? numOfLines >= 2 ? (numOfLines == 2 ? moderateScale(18) : moderateScale(26)) : moderateScale(8) : undefined
            }}>
                {
                    searchIcon ?
                        <TouchableOpacity hitSlop={{ bottom: 10, right: 10, top: 10, left: 10 }} activeOpacity={0.8} onPress={() => clearText()}>
                            <CustomIcon style={{
                                color: EStyleSheet.value('$text9'),
                                paddingStart: moderateScale(12),
                                paddingEnd: moderateScale(8),
                                fontSize: moderateScale(12)
                            }} name="icon-search-line" />
                        </TouchableOpacity>
                        : null}
                <TextInput
                    ref={props.refer}
                    defaultValue={text}
                    onChange={onChange}
                    value={value}
                    editable={disabled}
                    textAlignVertical="center"
                    autoCapitalize="none"
                    autoCorrect={false}
                    maxLength={maxLength}
                    keyboardType={keyboardType}
                    onSubmitEditing={onSubmitEditing}
                    secureTextEntry={secure}
                    onChangeText={(text) => { setText(text), onChangeText(text) }}
                    placeholder={placeholder}
                    placeholderTextColor={EStyleSheet.value('$text8')}
                    onFocus={() => {
                        setBgColor(EStyleSheet.value('$bg02'));
                        setBorderBgColor(EStyleSheet.value('$primary'));
                        if (onFocusFun) onFocusFun();
                    }}
                    onBlur={() => {
                        if (isFromArticleNotifier == true && text && text.length != 0) {
                            setBgColor(EStyleSheet.value('$bg02'));
                            setBorderBgColor(EStyleSheet.value('$primary'));
                        } else {
                            setBgColor(EStyleSheet.value('$bg05'));
                            setBorderBgColor(EStyleSheet.value('$stroke2'));
                        }
                        if (onBlurFun) onBlurFun();
                    }}
                    style={[{
                        flex: 1,
                        fontFamily: FONTS.medium,
                        fontSize: moderateScale(15, 0.3),
                        paddingStart: !searchIcon ? moderateScale(12) : 0,
                        paddingEnd: moderateScale(12),
                        paddingBottom: Platform.OS == 'ios' ? moderateScale(12) : moderateScale(6),
                        paddingTop: Platform.OS == 'ios' ? moderateScale(12) : moderateScale(6),
                        letterSpacing: letterSpaceUndefined ? undefined : 0.5,
                    }]}
                    textContentType={textContentType}
                    {...props}
                />
                {
                    regDomains && regDomains.length != 0 &&
                    <TouchableOpacity hitSlop={{ bottom: 10, right: 10, top: 10, left: 10 }}
                        activeOpacity={0.8}
                        onPress={regDomainOnPress}>
                        <CustomIcon style={{
                            paddingEnd: moderateScale(12),
                            color: error ? EStyleSheet.value('$scarlet') : borderBgColor,
                            paddingHorizontal: !isSecure && text ? 0 : moderateScale(12),
                            fontSize: moderateScale(18, 0.3)
                        }} name="icon-info-line" />
                    </TouchableOpacity>
                }
                {
                    !isSecure && text ?
                        <TouchableOpacity
                            hitSlop={{ bottom: 10, right: 10, top: 10, left: 0 }}
                            activeOpacity={0.8}
                            style={{ height: '100%', paddingEnd: rightIcon ? moderateScale(6) : 0, alignSelf: "flex-start" }}
                            disabled={disabled == undefined ? false : !disabled}
                            onPress={() => clearText()}>
                            <CustomIcon style={{
                                color: error ? EStyleSheet.value('$scarlet') : borderBgColor,
                                paddingEnd: isFromOpenAccess ? moderateScale(40) : moderateScale(12),
                                paddingTop: Platform.OS == 'android' ? moderateScale(10) : moderateScale(12),
                                fontSize: moderateScale(18, 0.3)
                            }} name="icon-cross-circle" />
                        </TouchableOpacity>

                        : null}
                {
                    rightIcon && text &&
                    <TouchableOpacity hitSlop={{ bottom: 10, right: 10, top: 10, left: 10 }} activeOpacity={0.8} onPress={() => rightIconAction(text)}>
                        <CustomIcon style={{
                            color: borderBgColor,
                            paddingEnd: moderateScale(20),
                            fontSize: moderateScale(18, 0.3)
                        }} name="icon-correct-circle" />
                    </TouchableOpacity>
                }
                {
                    isFromOpenAccess &&
                    <Animated.View style={[{
                        right: !isExpanded ? moderateScale(10) : 0,
                        position: 'absolute',
                        justifyContent: 'center',
                        alignItems: 'center',
                        height: moderateScale(18),
                        backgroundColor: bgColor,
                        width: moderateScale(18),
                    }, animatedStyle]}>
                        <TouchableOpacity disabled={text?.length > 0} onPress={() => toggleInstIcon()} hitSlop={10} activeOpacity={0.5}>
                            <View style={{ flexDirection: 'row' }}>
                                <GradientText style={{ paddingEnd: moderateScale(6), }} angle={90} colors={[EStyleSheet.value("$openAccessGradient1"), EStyleSheet.value("$openAccessGradient2")]}>
                                    <CustomIcon style={{ fontSize: moderateScale(16, .3), color: EStyleSheet.value("$iconOther") }} name="icon-ai-fill" />
                                </GradientText>
                                {isExpanded &&
                                    <GradientText style={[CommonFontStyles.subTitle1_bold, { fontSize: moderateScale(12, .3), color: EStyleSheet.value("$iconOther") }]} angle={90} colors={[EStyleSheet.value("$openAccessGradient1"), EStyleSheet.value("$openAccessGradient2")]}>
                                        {translate("OPEN_ACCESS_POWERED_BY_AICURATE")}
                                    </GradientText>
                                }
                            </View>
                        </TouchableOpacity>
                    </Animated.View>
                }
                {
                    isSecure ?
                        <TouchableOpacity hitSlop={{ bottom: 10, right: 10, top: 10, left: 10 }}
                            activeOpacity={0.8}
                            onPressOut={() => handleSecurePassword(true)}
                            onPressIn={() => {
                                handleSecurePassword(false)
                            }}
                        >
                            <CustomIcon style={{
                                color: error ? EStyleSheet.value('$scarlet') : borderBgColor,
                                paddingEnd: moderateScale(12),
                                fontSize: moderateScale(18, 0.3)
                            }} name={secure ? "icon-eye-off-line" : "icon-eye-line"} />
                        </TouchableOpacity>
                        : null}
            </View >
            {
                error &&
                <Text style={[CommonFontStyles.Overline, {
                    position: "absolute",
                    bottom: numOfLines >= 2 ? (numOfLines == 2 ? -moderateScale(10) : -moderateScale(16)) : -moderateScale(7),
                    marginStart: moderateScale(6),
                    fontSize: moderateScale(11, 0.3),
                    color: EStyleSheet.value('$scarlet'),
                }]}
                    onTextLayout={onTextLayout}
                >{errorText}</Text>
            }
        </>
    );
};

export default TextBox;