import React, { useState } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import styles from './SDUIListViewStyles';
import PropTypes from 'prop-types';
import { CommonFontStyles } from '../../fonts';
import imageJson from '../../config/imageJson';
import { Grayscale } from 'react-native-color-matrix-image-filters';
import FastImage from 'react-native-fast-image';
import { Fade, Placeholder, PlaceholderMedia } from 'rn-placeholder';
import EStyleSheet from 'react-native-extended-stylesheet';
import Lottie from 'lottie-react-native';
import CustomIcon from '../CustomIcon';

const SDUIListView = (props) => {
    const item = props.data;
    const [refreshItem, seTrefreshItem] = useState(false);
    const randomNumber = props.sequelNumber;
    item.imgURL = item.imgURL == null || item.imgURL == undefined || item.imgURL == "" ? imageJson["imageSquare" + randomNumber] : item.imgURL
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
        <TouchableOpacity activeOpacity={1} key={item.id} onPress={() => { props.onTap[0](item, props.networkDriven, props.componentType, props.identifier, props.index, randomNumber, props.apiType, props.internalApiId), props.onTap[1]() }}
            style={styles.articleItem}>
            <View style={[styles.articleCardImageContainer, { backgroundColor: item.bgColor }]}>
                <Grayscale amount={props.grayOut ? 1 : 0} style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                    {item.imageLoading && imagePlaceHolder()}
                    {(item.imgType == "json" || item.isLottieEnabled) && typeof item.imgURL != "number" ?
                        <Lottie onAnimationLoaded={() => successFetchingImage()} onAnimationFailure={() => onErrorLottie()} style={[styles.articleCardImage, { opacity: props.opacity }]} source={{ uri: item.imgURL }} autoPlay loop />
                        :
                        <FastImage
                            defaultSource={imageJson["imageSquare" + randomNumber]}
                            style={[styles.articleCardImage, { opacity: props.opacity }]}
                            source={typeof (item.imgURL) === "number" ? item.imgURL : { uri: item.imgURL }}
                            resizeMode={FastImage.resizeMode.cover}
                            onLoad={() => { successFetchingImage() }}
                            onError={() => { getImage() }}
                        />
                    }
                </Grayscale>
            </View>
            <View style={styles.textAllView}>
                <Text numberOfLines={2} ellipsizeMode="tail" style={[CommonFontStyles.body1, styles.articleTitle, !item.readStatus && { fontWeight: 'bold' }]}>{item.title}</Text>
                <Text numberOfLines={1} style={[CommonFontStyles.caption_01, styles.articleHostname]}>{item.subTitle}</Text>
            </View>
            {item.description &&
                <View style={[styles.infoStyle]}>
                    <TouchableOpacity onPress={() => { props.openDesc(item, props.networkDriven, randomNumber), props.onTap[1]() }} hitSlop={10} activeOpacity={0.5}>
                        <CustomIcon style={styles.contentInfoIcon} name={"icon-info"} />
                    </TouchableOpacity>
                </View>
            }
        </TouchableOpacity>
    );
}

SDUIListView.propTypes = {
    data: PropTypes.object,
};

export default React.memo(SDUIListView)