import React, { useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, Image, useWindowDimensions, Animated } from 'react-native';
import PropTypes from 'prop-types';
import styles from '../styles/GuideView';
import Modal from 'react-native-modal';
import EStyleSheet from 'react-native-extended-stylesheet';
import * as analyticsProvider from '../utils/AnalyticsProvider';
import screenNames from '../config/screenNames';
import posthogEvents from '../config/posthogEvents';
import { translate } from '../locales/i18n';
import { moderateScale } from '../utils/Scaling';
import { CommonFontStyles } from '../fonts';
import { useOrientationChange } from 'react-native-orientation-locker';

const GuideView = (props) => {
    const { height, width } = useWindowDimensions();
    const newModalHeight = height * 0.85;
    const flatListRef = useRef(null);
    
    useEffect(() => {
        if (props.showGuide) {
            postHogEvent();
        }
    }, [props.showGuide]);

    const handleOrientationChange = React.useCallback(() => {
        if (flatListRef?.current) {
            const animated = true;
            const index = 0;
            flatListRef?.current?.scrollToIndex({
                index,
                animated
            });
        }
    }, []);

    useOrientationChange(handleOrientationChange);

    function postHogEvent() {
        let postHogJson = {
            "source": props.accessfrom == 'helpCenter' ? screenNames.Settings : props.screen,
            "type": screenNames.Tutorials,
            "tutorialType": props.screen
        };
        analyticsProvider.logPosthogAnalyticsJson(posthogEvents.Tutorials, postHogJson);
    }

    const _renderItem = ({ item }) => {
        return (
            <View style={{ flex: 1, alignItems: 'center', width: width }}>
                <View style={[styles.guideImageView]}>
                    <Image style={props.showFullModal ? styles.guideImagesFlex : styles.guideImages} source={item.img} />
                </View>
                <View style={[styles.guideTextView, { width: width }]}>
                    <Text style={styles.guideTextTitle}>{item.title}</Text>
                    <Text style={styles.guideSubText}>{item.subText}</Text>
                </View>
            </View>
        );
    }

    const Dots = (data, dotPosition) => {
        return (
            <Animated.View style={{
                flexDirection: 'row',
                position: 'absolute', bottom: moderateScale(28), zIndex: 999, alignSelf: 'center',
                paddingTop: moderateScale(4),
            }}>
                {data.map((item, index) => {
                    const opacity = dotPosition.interpolate({
                        inputRange: [index - 1, index, index + 1],
                        outputRange: [0.2, 1, 0.2],
                        extrapolate: "clamp"
                    });
                    return (
                        <Animated.View
                            key={index}
                            style={{
                                borderRadius: moderateScale(8,.3)/2,
                                marginHorizontal: moderateScale(2),
                                height: moderateScale(8,.3),
                                width: moderateScale(8,.3),
                                opacity,
                                backgroundColor: EStyleSheet.value('#000')
                            }}
                        />
                    );
                })}
            </Animated.View>
        )
    }

    const scrollX = useRef(new Animated.Value(0)).current;
    const dotPosition = Animated.divide(scrollX, width);
    return (
        <Modal
            statusBarTranslucent
            isVisible={props.showGuide}
            supportedOrientations={['portrait', 'landscape']}
            useNativeDriver={true}
            hideModalContentWhileAnimating={true}
            onBackButtonPress={() => { props.accessfrom === "helpCenter" ? (props.closeGuide()) : null }}
            onBackdropPress={() => props.closeGuide()}
            onModalHide={() => {
                props.hideCallback !== undefined && props.hideCallback(),
                props.onDismiss !== undefined && props.onDismiss()
            }}
            style={{ margin: 0, justifyContent: 'flex-end' }} >
            <View style={[styles.guideModal, { height: newModalHeight }]}>
                <Animated.FlatList
                    ref={flatListRef}
                    showsHorizontalScrollIndicator={false}
                    horizontal={true}
                    data={props.slides}
                    renderItem={_renderItem}
                    pagingEnabled={true}
                    disableIntervalMomentum={true}
                    decelerationRate={"fast"}
                    extraData={props}
                    onScroll={Animated.event(
                        [{ nativeEvent: { contentOffset: { x: scrollX } } }],
                        { useNativeDriver: true }
                    )} />

                {Dots(props.slides, dotPosition)}
                <TouchableOpacity hitSlop={20} activeOpacity={0.5} style={[props.showFullModal ? styles.clearIconContainerLeft : { position: 'absolute', left: width - moderateScale(80), right: 0, top: newModalHeight - moderateScale(60), bottom: 0 }]} onPress={() => { props.closeGuide() }}>
                    <Text style={[CommonFontStyles.header2_semiBold, styles.tutorialSkipText]}>{translate("TUTORIAL_SKIP")}</Text>
                </TouchableOpacity>
            </View>
        </Modal>
    )
}

GuideView.propTypes = {
    data: PropTypes.array,
    showGuide: PropTypes.bool,
    closeGuide: PropTypes.func,
    showFullModal: PropTypes.bool,
    slides: PropTypes.array,
    hideCallback: PropTypes.func,
    accessfrom: PropTypes.string,
    onDismiss: PropTypes.func
};

export default React.memo(GuideView);





