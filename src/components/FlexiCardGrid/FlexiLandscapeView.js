import React, { memo, useState } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import styles from './styles';
import { CommonFontStyles } from '../../fonts';
import imageJson from '../../config/imageJson';
import { Grayscale } from 'react-native-color-matrix-image-filters';
import FastImage from 'react-native-fast-image';
import { moderateScale } from '../../utils/Scaling';
import { Fade, Placeholder, PlaceholderMedia } from 'rn-placeholder';
import EStyleSheet from 'react-native-extended-stylesheet';
import Lottie from 'lottie-react-native';
import CustomIcon from '../CustomIcon';

const FlexiLandscapeView = (props) => {
    const item = props.data;
    const cardGridTitleAvailable = props.titleAvailable;
    const cardGridSubTitleAvailable = props.subTitleAvailable;
    const itemBackground = props.itemBackground;
    const itemPadding = props.itemPadding;
    const finalColumnHeight = props.finalColumnHeight - moderateScale(16);
    const finalColumnWidth = props.finalColumnWidth - moderateScale(16);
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
        <Placeholder Animation={Fade} style={styles.imagePlaceHolderView}>
            <PlaceholderMedia
                style={{ width: finalColumnWidth, height: finalColumnHeight }}
                color={EStyleSheet.value("$bg02")}
            />
        </Placeholder>
    )

    return (
        <>
            <View style={styles.articleCardItem}>
                <TouchableOpacity activeOpacity={1} onPress={() => { props.onTap[0](item, props.networkDriven, props.componentType, props.identifier, props.index, randomNumber, props.apiType, props.internalApiId), props.onTap[1]() }}>
                    <Grayscale amount={props.grayOut} style={[styles.imageMainView, { height: finalColumnHeight, }, itemPadding && styles.itemPadding]}>
                        {item.imageLoading && imagePlaceHolder()}
                        {(item.imgType == "json" || item.isLottieEnabled) && typeof item.imgURL != "number" ?
                            <Lottie
                                onAnimationLoaded={() => successFetchingImage()}
                                onAnimationFailure={() => onErrorLottie()}
                                style={[styles.articleCardImage, itemPadding && { borderRadius: moderateScale(4) }, { width: finalColumnWidth, height: finalColumnHeight, opacity: props.opacity }]}
                                source={{ uri: item.imgURL }}
                                autoPlay
                                loop />
                            :
                            <FastImage
                                defaultSource={imageJson["imageRectangleHorizontal" + randomNumber]}
                                style={[styles.articleCardImage, { opacity: props.opacity, }, itemPadding && { borderRadius: moderateScale(4) }]}
                                source={typeof (item.imgURL) === "number" ? item.imgURL : { uri: item.imgURL }}
                                resizeMode={FastImage.resizeMode.cover}
                                onLoad={() => { successFetchingImage() }}
                                onError={() => { getImage() }}
                            />
                        }
                        {
                            item.description &&
                            <View style={[styles.infoStyle, { margin: itemPadding ? moderateScale(16) : moderateScale(6) }]}>
                                <TouchableOpacity onPress={() => { props.openDesc(item, props.networkDriven, randomNumber), props.onTap[1]() }} hitSlop={10} activeOpacity={0.5}>
                                    <CustomIcon size={moderateScale(12, 0.3)} style={styles.contentInfoIcon} name={"icon-info"} />
                                </TouchableOpacity>
                            </View>
                        }
                    </Grayscale>
                    {
                        ((cardGridTitleAvailable || cardGridSubTitleAvailable) && itemBackground) &&
                        <View style={[(cardGridTitleAvailable && cardGridSubTitleAvailable) ? styles.articleCardMainBottom : styles.articleCardBottom,
                        styles.itemBackgroundTrueView]}>
                            {cardGridTitleAvailable &&
                                <Text numberOfLines={item.subTitle ? 2 : cardGridSubTitleAvailable ? 4 : 2} ellipsizeMode='tail'
                                    style={[CommonFontStyles.subTitle1_bold, styles.title, { textAlign: 'center' }]}>
                                    {item.title}
                                </Text>
                            }
                            {cardGridSubTitleAvailable &&
                                <View style={styles.subTitleView}>
                                    <Text numberOfLines={2} style={[CommonFontStyles.caption_01, styles.subTitle, { textAlign: 'center' }]}>
                                        {item.subTitle}
                                    </Text>
                                </View>
                            }
                        </View>
                    }
                </TouchableOpacity>
            </View>
            {(cardGridTitleAvailable || cardGridSubTitleAvailable) && !itemBackground &&
                <View style={[(cardGridTitleAvailable && cardGridSubTitleAvailable) ? styles.articleCardMainBottom : styles.articleCardBottom,
                styles.itemBackgroundFalseView]}>
                    {cardGridTitleAvailable &&
                        <Text numberOfLines={2} ellipsizeMode='tail'
                            style={[CommonFontStyles.subTitle1_bold, styles.title]}>
                            {item.title}
                        </Text>
                    }
                </View>
            }
        </>
    );
}
export default memo(FlexiLandscapeView);

