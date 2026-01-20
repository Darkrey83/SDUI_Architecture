import { Text, View, Platform, TouchableOpacity } from 'react-native'
import React, { useState } from 'react'
import { moderateScale } from '../../utils/Scaling'
import EStyleSheet from 'react-native-extended-stylesheet';
import { CommonFontStyles } from '../../fonts';
import imageJson from '../../config/imageJson';
import FastImage from 'react-native-fast-image';
import { Fade, Placeholder, PlaceholderMedia } from 'rn-placeholder';
import Lottie from 'lottie-react-native';
import { Grayscale } from 'react-native-color-matrix-image-filters';
import CustomIcon from '../CustomIcon';

const ImgGridWidget = (props) => {
    const { item, scroll, index, openDesc, sequelNumber } = props;
    const layout = props.layout ? props.layout : "IMAGE_WITH_TITLE";
    const [refreshItem, seTrefreshItem] = useState(false);
    const randomNumber = sequelNumber
    item.imgURL = item.imgURL == null || item.imgURL == undefined || item.imgURL == "" ? imageJson[layout == "IMAGE_WITH_TITLE" ? "imageRectangleVertical" + randomNumber : "imageRectangleHorizontal" + randomNumber] : item.imgURL
    const imageGridtitleAvailable = props.titleAvailable;
    const imageGridSubTitleAvailable = props.subTitleAvailable;
    const image = imageJson[layout == "IMAGE_WITH_TITLE" ? "imageRectangleVertical" + randomNumber : "imageRectangleHorizontal" + randomNumber]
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

    const renderOnlyImageComponent = () => {
        return (
            <>
                <Grayscale amount={props.grayOut} style={styles.imageOnlyView}>
                    {item.imageLoading &&
                        <Placeholder Animation={Fade} style={styles.imageTextSubView}>
                            <PlaceholderMedia
                                style={[styles.bannerImgStyle, { alignSelf: 'center' }]}
                                color={EStyleSheet.value("$bg02")}
                            />
                        </Placeholder>
                    }
                    {(item.imgType == "json" || item.isLottieEnabled) && typeof item.imgURL != "number" ?
                        <Lottie onAnimationLoaded={() => successFetchingImage()} onAnimationFailure={() => onErrorLottie()} style={[styles.bannerImgStyle, { opacity: props.opacity }]} source={{ uri: item.imgURL }} autoPlay loop />
                        :
                        <FastImage
                            defaultSource={image}
                            style={[styles.bannerImgStyle, { opacity: props.opacity }]}
                            source={typeof (item.imgURL) === "number" ? item.imgURL : { uri: item.imgURL }}
                            resizeMode={FastImage.resizeMode.contain}
                            onLoad={() => successFetchingImage()}
                            onError={() => getImage()}
                        />
                    }
                </Grayscale>
            </>
        )
    }

    const renderImageTextComponent = () => {
        return (
            <>
                <Grayscale amount={props.grayOut} style={styles.imageTextView}>
                    {item.imageLoading &&
                        <Placeholder Animation={Fade} style={styles.imageTextSubView}>
                            <PlaceholderMedia
                                style={[styles.bannerImgIconTextImgStyle, { alignSelf: 'center' }]}
                                color={EStyleSheet.value("$bg02")}
                            />
                        </Placeholder>
                    }
                    {(item.imgType == "json" || item.isLottieEnabled) && typeof item.imgURL != "number" ?
                        <Lottie onAnimationLoaded={() => successFetchingImage()} onAnimationFailure={() => onErrorLottie()} style={[styles.bannerImgIconTextImgStyle, { opacity: props.opacity }]} source={{ uri: item.imgURL }} autoPlay loop />
                        :
                        <FastImage
                            defaultSource={image}
                            style={[styles.bannerImgIconTextImgStyle, { opacity: props.opacity }]}
                            source={typeof (item.imgURL) === "number" ? item.imgURL : { uri: item.imgURL }}
                            resizeMode={FastImage.resizeMode.contain}
                            onLoad={() => successFetchingImage()}
                            onError={() => getImage()}
                        />
                    }
                </Grayscale>
            </>
        )
    }

    return (
        <>
            {
                layout == 'ONLY_IMAGE' &&
                <TouchableOpacity key={props.key} activeOpacity={1} onPress={() => { props.onTap[0](item, props.networkDriven, props.componentType, props.identifier, index, randomNumber, props.apiType, props.internalApiId), props.onTap[1]() }} style={[styles.bannerImgIconView, scroll == "HORIZONTAL" && { width: moderateScale(268) }]}>
                    {renderOnlyImageComponent()}
                </TouchableOpacity>
            }
            {
                layout == 'IMAGE_WITH_TITLE' &&
                <>
                    <TouchableOpacity key={props.key} activeOpacity={1} onPress={() => { props.onTap[0](item, props.networkDriven, props.componentType, props.identifier, index, randomNumber, props.apiType, props.internalApiId), props.onTap[1]() }} style={[styles.bannerImgIconTextView,
                    scroll == "HORIZONTAL" && { width: moderateScale(146) }]}>
                        {item.description &&
                            <View style={[styles.infoStyle]}>
                                <TouchableOpacity onPress={() => { props.openDesc(item, props.networkDriven, randomNumber), props.onTap[1]() }} hitSlop={10} activeOpacity={0.5}>
                                    <CustomIcon size={moderateScale(12, 0.3)} style={styles.contentInfoIcon} name={"icon-info"} />
                                </TouchableOpacity>
                            </View>
                        }
                        {renderImageTextComponent()}
                        {
                            (imageGridtitleAvailable || imageGridSubTitleAvailable) &&
                            <View style={(imageGridtitleAvailable && imageGridSubTitleAvailable) ? styles.articleCardMainBottom : styles.articleCardBottom}>
                                {imageGridtitleAvailable &&
                                    <Text numberOfLines={item.subTitle ? 2 : imageGridSubTitleAvailable ? 4 : 2} ellipsizeMode='tail' style={[styles.title, { fontSize: moderateScale(14, 0.3) }]}>
                                        {item.title}
                                    </Text>
                                }
                                {imageGridSubTitleAvailable &&
                                    <Text numberOfLines={2} ellipsizeMode='tail' style={[styles.subTitle, { fontSize: moderateScale(12, 0.3) }]}>
                                        {item.subTitle}
                                    </Text>
                                }
                            </View>
                        }
                    </TouchableOpacity>

                </>
            }
        </>
    )
}

export default React.memo(ImgGridWidget)

const styles = EStyleSheet.create({
    bannerImgIconView: {
        borderRadius: moderateScale(4),
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '$white',
        minWidth: moderateScale(268),
        height: moderateScale(138),
        shadowColor: "$shadow1",
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: 0.23,
        shadowRadius: 2.62,
        elevation: 4,
    },
    bannerImgIconTextView: {
        borderRadius: moderateScale(4),
        backgroundColor: '$white',
        minWidth: moderateScale(146),
        shadowColor: "$shadow1",
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: 0.23,
        shadowRadius: 2.62,
        elevation: 4,
    },
    smallIconView: {
        marginBottom: moderateScale(4),
        borderRadius: moderateScale(4),
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'white',
        width: moderateScale(64),
        height: moderateScale(64),
        shadowColor: "$shadow1",
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: 0.23,
        shadowRadius: 2.62,

        elevation: 4,
    },
    bannerImgStyle: {
        height: moderateScale(120),
        width: moderateScale(240),
    },
    smallIconImgStyle: {
        height: moderateScale(36),
        width: moderateScale(36),
    },
    bannerImgIconTextImgStyle: {
        borderColor: '$stroke1',
        borderRadius: moderateScale(4),
        borderWidth: 1,
        height: moderateScale(116),
        width: moderateScale(88),
        marginVertical: moderateScale(4)
    },
    title: {
        color: '$text4',
        textAlign: 'center',
        paddingBottom: moderateScale(4),
        ...CommonFontStyles.body1,
        letterSpacing: Platform.OS == 'android' ? 0 : 0.5,
        fontWeight: 'bold'
    },
    subTitle: {
        color: '$text9',
        textAlign: 'center',
        ...CommonFontStyles.caption_01,
        letterSpacing: Platform.OS == 'android' ? 0 : 0.5
    },
    contentInfoIcon: {
        color: "$iconOther",
    },
    spaceBetweenAlign: {
        flex: 1,
    },
    infoStyle: {
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '$white',
        height: moderateScale(22),
        width: moderateScale(22),
        borderRadius: moderateScale(22) / 2,
        position: 'absolute',
        right: 0,
        top: 0,
        margin: moderateScale(4),
        padding: moderateScale(4),
        zIndex: 999,
        shadowColor: "$shadow2",
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: 0.23,
        shadowRadius: 2.62,

        elevation: 4,
    },
    flex: {
        flex: 1
    },
    imageTextSubView: {
        flex: 1,
        zIndex: 999,
        alignSelf: 'center',
        position: 'absolute'
    },
    imageTextView: {
        marginVertical: moderateScale(8),
        alignItems: 'center'
    },
    imageOnlyView: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center'
    },
    articleCardMainBottom: {
        paddingHorizontal: moderateScale(10),
        paddingBottom: moderateScale(4),
        height: moderateScale(80, .3)
    },
    articleCardBottom: {
        height: moderateScale(46, .3),
        paddingBottom: moderateScale(4),
        paddingHorizontal: moderateScale(10),
    },
})