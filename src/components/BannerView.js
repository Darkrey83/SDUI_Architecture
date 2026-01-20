import React, { useRef } from 'react';
import { View, TouchableOpacity, useWindowDimensions, Text, Pressable, StyleSheet, Animated } from 'react-native';
import styles from '../styles/BannerView'
import LinearGradient from 'react-native-linear-gradient';
import { translate } from '../locales/i18n';
import config from '../config/config';
import { CommonFontStyles } from '../fonts';
import FastImage from 'react-native-fast-image';
import { moderateScale } from '../utils/Scaling';
import { useFocusEffect } from '@react-navigation/native';
import { useOrientationChange } from 'react-native-orientation-locker';

const BannerView = (props) => {
    const content = props.content;
    const { width } = useWindowDimensions();
    const carouselRef = useRef(null);
    const scrollX = useRef(new Animated.Value(0)).current;
    const dotPosition = Animated.divide(scrollX, width);
    const interval = content.interval ? content.interval * 1000 : 5000;
    const loop = content.loop ? content.loop : false;
    useFocusEffect(
        React.useCallback(() => {
            if (loop) {
                let index = 0
                if (props.notificationList?.length > 1 && carouselRef?.current) {
                    carouselRef.current.scrollToIndex({ index: 0, animated: true });
                    const intervalId = setInterval(() => {
                        try {
                            if (props.notificationList?.length > 1 && carouselRef.current) {
                                if (index + 1 == props.notificationList?.length) {
                                    index = 0
                                } else {
                                    index = index + 1;
                                }
                                carouselRef.current.scrollToIndex({ index: index, animated: true });
                            }
                        } catch (err) {
                        }
                    }, interval);

                    return () => clearInterval(intervalId);
                }
            }
        }, [props.notificationList?.length])
    );


    const handleOrientationChange = React.useCallback(() => {
        if (carouselRef?.current) {
            const animated = true;
            const index = 0;
            carouselRef?.current?.scrollToIndex({
                index,
                animated,
            });
        }
    }, []);

    useOrientationChange(handleOrientationChange);


    const _renderItem = ({ item, index }) => {
        return (
            <>
                {content.layout == 'CONTENT_WITH_IMAGE' &&
                    <View style={[styles.parentView, { width: width }]}>
                        <Pressable onPress={() => props.onClick(item, carouselRef?.current, index)} style={[styles.mainView, { width: width - moderateScale(32) }]}>
                            <View style={styles.leftView}>
                                <View style={styles.leftSecondaryView}>
                                    <View style={styles.leftSubSecondaryView}>
                                        <Text style={[CommonFontStyles.body1, styles.textTitle]} numberOfLines={item.description ? 2 : 4}>{item.title}</Text>
                                        <Text style={[CommonFontStyles.body1, styles.textdesc]} numberOfLines={2}>{item.description}</Text>
                                    </View>

                                </View>
                                <View style={[styles.rowCenter, styles.btnMargin]}>
                                    <TouchableOpacity onPress={() => props.callBackViewDetailBanner(item, carouselRef?.current, index)} >
                                        <Text style={[CommonFontStyles.body2, styles.viewDetailBtn]}>{translate("VIEW_DETAILS")}</Text>
                                    </TouchableOpacity>
                                    <TouchableOpacity onPress={() => { props.callbackReadStatus(item, carouselRef?.current, index) }} >
                                        <Text style={[CommonFontStyles.body2, styles.markReadBtn]}>{translate("MARK_READ")}</Text>
                                    </TouchableOpacity>
                                </View>
                            </View>
                            <View style={styles.rightView}>
                                <FastImage
                                    style={[styles.imgBgView, styles.imgStyle, { opacity: props.opacity }]}
                                    source={{ uri: item.announcementImage ? item.announcementImage : config.flashPlaceHolderImg }}
                                    resizeMode={FastImage.resizeMode.cover}
                                />
                            </View>
                        </Pressable>
                    </View>
                }
                {content.layout == 'IMAGE_ONLY' &&
                    <View style={[styles.parentView, { width: width }]}>
                        <Pressable onPress={() => props.onClick(item)} style={[styles.mainView, { width: width - moderateScale(32) }]}>
                            <FastImage
                                style={[styles.imgFullView, { opacity: props.opacity }]}
                                source={{ uri: item.announcementImage ? item.announcementImage : config.flashPlaceHolderImg }}
                                resizeMode={FastImage.resizeMode.cover}
                            />
                        </Pressable>
                    </View>}
                {content.layout == 'CONTENT_OVER_IMAGE' &&
                    <View style={[styles.parentView, { width: width }]}>
                        <Pressable onPress={() => props.onClick(item)} style={[styles.sdUIView, { width: width - moderateScale(32) }]}>
                            <View style={styles.rightFullView}>
                                <FastImage
                                    style={[styles.imgFullView, { position: "absolute", top: 0, bottom: 0, left: 0, right: 0, opacity: props.opacity }]}
                                    source={{ uri: item.announcementImage ? item.announcementImage : config.flashPlaceHolderImg }}
                                    resizeMode={FastImage.resizeMode.cover}
                                />
                                <View style={styles.leftSecondaryView}>
                                    <View style={styles.leftSubSecondaryView}>
                                        <Text style={[CommonFontStyles.body1, styles.bannerTextTitle]} numberOfLines={item.description ? 2 : 4}>{item.title}</Text>
                                        <Text style={[CommonFontStyles.body1, styles.bannerTextdesc]} numberOfLines={3}>{item.description}</Text>
                                    </View>
                                </View>
                                <View style={[styles.rowCenter, styles.btnMargin]}>
                                    <TouchableOpacity >
                                        <Text style={styles.exploreBtn}>{translate("EXPLORE")}</Text>
                                    </TouchableOpacity>
                                </View>
                                {/* Overlay LinearGradient */}
                                <LinearGradient
                                    colors={['rgba(0, 0, 0, 0.7)', 'transparent']}
                                    start={{ x: 0.5, y: 0 }}
                                    end={{ x: 0.5, y: 0.9 }}
                                    style={[{ ...StyleSheet.absoluteFillObject, }, styles.fullImgStyle]}
                                />
                            </View>
                        </Pressable>
                    </View>
                }
            </>
        )
    }

    const Dots = (data, dotPosition) => {
        return (
            <Animated.View style={{
                flexDirection: 'row',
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
                            key={item.id}
                            style={[styles.dotPositionView, { opacity: opacity }]}
                        />
                    );
                })}
            </Animated.View>
        )
    }

    return (
        <View View style={styles.carouselView}>
            <Animated.FlatList
                keyExtractor={(item) => item.id.toString()}
                key={props.notificationList}
                showsHorizontalScrollIndicator={false}
                ref={carouselRef}
                horizontal={true}
                data={props.notificationList}
                renderItem={_renderItem}
                pagingEnabled={true}
                disableIntervalMomentum={true}
                decelerationRate={"fast"}
                extraData={props.extraData}
                onScroll={Animated.event(
                    [{ nativeEvent: { contentOffset: { x: scrollX } } }],
                    { useNativeDriver: true }
                )} />

            {props.notificationList?.length > 1 && Dots(props.notificationList, dotPosition)}
        </View>
    )
}
export default BannerView;