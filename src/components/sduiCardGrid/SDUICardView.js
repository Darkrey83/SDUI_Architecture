import React, { memo, useState } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import styles from './styles';
import PropTypes from 'prop-types';
import { CommonFontStyles } from '../../fonts';
import imageJson from '../../config/imageJson';
import { Grayscale } from 'react-native-color-matrix-image-filters';
import FastImage from 'react-native-fast-image';
import { moderateScale } from '../../utils/Scaling';
import { Fade, Placeholder, PlaceholderMedia } from 'rn-placeholder';
import EStyleSheet from 'react-native-extended-stylesheet';
import Lottie from 'lottie-react-native';

const SDUICardView = (props) => {
    const item = props.data;
    const cardGridTitleAvailable = props.titleAvailable;
    const cardGridSubTitleAvailable = props.subTitleAvailable;
    const [refreshItem, seTrefreshItem] = useState(false);
    const randomNumber = props.sequelNumber;
    item.imgURL = item.imgURL == null || item.imgURL == undefined || item.imgURL == "" ? imageJson["imageRectangleHorizontal" + randomNumber] : item.imgURL
    function getImage() {
        item.imageLoading = false;
        seTrefreshItem(!refreshItem);
    }
    function onErrorLottie() {
        item.isLottieEnabled = false;
        getImage();
    }
    function successFetchingImage() {
        item.imageLoading = false;
        seTrefreshItem(!refreshItem);
    }

    const imagePlaceHolder = () => (
        <Placeholder Animation={Fade} style={{ position: 'absolute', zIndex: 999, top: 0, bottom: 0, left: 0, right: 0 }}>
            <PlaceholderMedia
                style={{ width: "100%", height: "100%" }}
                color={EStyleSheet.value("$bg02")}
            />
        </Placeholder>
    )

    return (
        <TouchableOpacity activeOpacity={1} onPress={() => { props.onTap[0](item, props.networkDriven, props.componentType, props.identifier, props.index, randomNumber, props.apiType, props.internalApiId), props.onTap[1]() }}
            style={[styles.articleCardItem]}>
            <Grayscale amount={props.grayOut ? 1 : 0} style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                {item.imageLoading && imagePlaceHolder()}
                {(item.imgType == "json" || item.isLottieEnabled) && typeof item.imgURL != "number" ?
                    <Lottie onAnimationLoaded={() => successFetchingImage()} onAnimationFailure={() => onErrorLottie()} style={[styles.articleCardImage, { height: props.finalColumnHeight, opacity: props.opacity }]} source={{ uri: item.imgURL }} autoPlay loop />
                    :
                    <FastImage
                        defaultSource={imageJson["imageRectangleHorizontal" + randomNumber]}
                        style={[styles.articleCardImage, { height: props.finalColumnHeight, opacity: props.opacity },
                        !cardGridTitleAvailable && !cardGridSubTitleAvailable && { borderRadius: moderateScale(4) }]}
                        source={typeof (item.imgURL) === "number" ? item.imgURL : { uri: item.imgURL }}
                        resizeMode={FastImage.resizeMode.cover}
                        onLoad={() => { successFetchingImage() }}
                        onError={() => { getImage() }}
                    />
                }
            </Grayscale>

            {
                (cardGridTitleAvailable || cardGridSubTitleAvailable) &&
                <View style={(cardGridTitleAvailable && cardGridSubTitleAvailable) ? styles.articleCardMainBottom : styles.articleCardBottom}>
                    {cardGridTitleAvailable &&
                        <Text numberOfLines={item.subTitle ? 2 : cardGridSubTitleAvailable ? 4 : 2} ellipsizeMode='tail' style={[!item.readStatus ? CommonFontStyles.subTitle1_bold : (CommonFontStyles.subTitle3_regular, styles.articleSemiBold), styles.articleTitleDark]}>
                            {item.title}
                        </Text>
                    }
                    {cardGridSubTitleAvailable &&
                        <View style={styles.subTitleView}>
                            <Text numberOfLines={2} style={[CommonFontStyles.caption_01, styles.articleHostname]}>{item.subTitle}</Text>
                        </View>
                    }
                </View>
            }
        </TouchableOpacity>
    );
}
export default memo(SDUICardView);

SDUICardView.propTypes = {
    data: PropTypes.object,
};
