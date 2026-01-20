import React, { useEffect, useState, useRef } from 'react';
import { View, Text, Dimensions, TouchableOpacity, Platform, useWindowDimensions, Pressable } from 'react-native';
import FastImage from 'react-native-fast-image';
import styles from '../styles/FlashMsgView';
import Modal from 'react-native-modal';
import CustomIcons from './CustomIcon';
import { translate } from '../locales/i18n';
import Carousel from 'react-native-snap-carousel';
import config from '../config/config';


const FlashMsgView = (props) => {
    const { height, width } = useWindowDimensions();
    const [modalHeight, setmodalHeight] = useState();
    const [activeIndex, setactiveIndex] = useState(0);
    const [swidth, setswidth] = useState(width * 0.9);
    const carouselRef = useRef(null);
    useEffect(() => {
        initMaxHeight();
        let dimensionEventListner = Dimensions.addEventListener("change", initMaxHeight);
        return () => {
            dimensionEventListner.remove();
        };
    }, [props.flashMsgList]);

    function initMaxHeight() {
        let swidth = width * 0.9;
        setswidth(swidth);
        if (height > 800) {
            setmodalHeight(Platform.OS == 'android' ? height * 0.48 : height * 0.46)
        }
        else {
            setmodalHeight(height * .68)
        }
    }

    const _renderItem = ({ item }) => {
        return (
            <>
                <Pressable onPress={() => props.callBackCta(item)} style={{ ...styles.guideImageView, height: modalHeight }}>
                    <View style={styles.container}>
                        <FastImage key={(new Date()).getTime()} style={styles.image} source={{ uri: item.announcementImage ? item.announcementImage : config.flashPlaceHolderImg }} />
                    </View>
                    <View style={styles.markReadProceedView}>
                        {
                            item.callToAction &&
                            <View style={styles.checkMarkBgView}>
                                <TouchableOpacity hableOpacity activeOpacity={0.8} onPress={() => props.callBackCta(item)} style={styles.checkMarkView}>
                                    <CustomIcons style={styles.tipPinIconWithImg} name="icon_open_link_crl" color={"#3a3a3c"} />
                                </TouchableOpacity>
                            </View>
                        }
                    </View>
                    <View style={styles.textGuideView}>
                        <Text numberOfLines={2} ellipsizeMode='tail' style={styles.guideTextTitle}>{item.title} </Text>
                        <Text numberOfLines={4} ellipsizeMode='tail' style={styles.guideSubText}>{item.description}</Text>
                    </View>
                    <View style={styles.viewBtns}>
                        <TouchableOpacity onPress={() => markRead(item)} activeOpacity={0.8}>
                            <Text style={styles.txtMarkRead}>{translate("MARK_READ")}</Text>
                        </TouchableOpacity>
                        <TouchableOpacity onPress={() => props.callBackViewDetail(item)} activeOpacity={0.8}>
                            <Text style={styles.txtViewDetail}>{translate("VIEW_DETAILS")}</Text>
                        </TouchableOpacity>
                    </View>
                </Pressable>
            </>
        );
    }
    function markRead(item) {
        if (Platform.OS == 'android') {
            carouselRef.current?.snapToItem(activeIndex - 1);
            setTimeout(() => {
                props.callBackMarkAsRead(item);
            }, 400);
        } else {
            props.callBackMarkAsRead(item);
        }

    }
    return (
        <Modal
            animationIn="fadeIn"
            animationOut="fadeOut"
            isVisible={true}
            supportedOrientations={['portrait']}
            useNativeDriver={true}
            hideModalContentWhileAnimating={true}
            onBackButtonPress={props.callbackVisibleHideFlash}
            onBackdropPress={props.callbackVisibleHideFlash}
            style={{ margin: 0 }}
            useNativeDriverForBackdrop={true}>
            <View style={styles.carouselView}>
                <Carousel
                    ref={carouselRef}
                    layout={"default"}
                    data={props.flashMsgList}
                    sliderWidth={width}
                    itemWidth={swidth - 24}
                    renderItem={_renderItem}
                    enableMomentum={true}
                    onBeforeSnapToItem={(index) => Platform.OS == 'android' && setactiveIndex(index)}
                    enableSnap={true}
                    useScrollView={true}
                />
            </View>
        </Modal>
    )
}

export default FlashMsgView