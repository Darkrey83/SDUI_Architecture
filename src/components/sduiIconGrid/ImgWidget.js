import { Image, View, Text, TouchableOpacity, Platform } from 'react-native'
import React, { useState } from 'react'
import { moderateScale } from '../../utils/Scaling'
import imageJson from '../../config/imageJson';
import EStyleSheet from 'react-native-extended-stylesheet';
import { CommonFontStyles } from '../../fonts';
import FastImage from 'react-native-fast-image';
import { Grayscale } from 'react-native-color-matrix-image-filters';
import CustomIcon from '../CustomIcon';
import { Fade, Placeholder, PlaceholderMedia } from 'rn-placeholder';
import Lottie from 'lottie-react-native';
const ImgWidget = (props) => {
    const { item, type, width, index } = props;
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
        <>
            {
                type == 'SMALL_ICON' &&
                <TouchableOpacity activeOpacity={1} onPress={() => { props.onTap[0](item, props.networkDriven, props.componentType, props.identifier, index, randomNumber, props.apiType, props.internalApiId), props.onTap[1]() }} style={[styles.extraSmallIconView, { height: width, width: width }]}>
                    <Grayscale amount={props.grayOut} style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                        {item.imageLoading && imagePlaceHolder()}
                        {(item.imgType == "json" || item.isLottieEnabled) && typeof item.imgURL != "number" ?
                            <Lottie onAnimationLoaded={() => successFetchingImage()} onAnimationFailure={() => onErrorLottie()} style={[styles.extraSmallIconImgStyle, { opacity: props.opacity }]} source={{ uri: item.imgURL }} autoPlay loop />
                            :
                            <FastImage
                                defaultSource={imageJson["imageSquare" + randomNumber]}
                                style={[styles.extraSmallIconImgStyle, { opacity: props.opacity }]}
                                source={typeof (item.imgURL) === "number" ? item.imgURL : { uri: item.imgURL }}
                                resizeMode={FastImage.resizeMode.contain}
                                onLoad={() => { successFetchingImage() }}
                                onError={() => { getImage() }}
                            />
                        }
                    </Grayscale>
                </TouchableOpacity>
            }
            {
                type == 'ICON' &&
                <TouchableOpacity activeOpacity={1} onPress={() => { props.onTap[0](item, props.networkDriven, props.componentType, props.identifier, index, randomNumber, props.apiType, props.internalApiId), props.onTap[1]() }} style={[styles.smallIconView, { height: width, width: width }]}>
                    <Grayscale amount={props.grayOut} style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                        {item.imageLoading && imagePlaceHolder()}
                        {(item.imgType == "json" || item.isLottieEnabled) && typeof item.imgURL != "number" ?
                            <Lottie onAnimationLoaded={() => successFetchingImage()} onAnimationFailure={() => onErrorLottie()} style={[styles.smallIconImgStyle, { opacity: props.opacity }]} source={{ uri: item.imgURL }} autoPlay loop />
                            :
                            <FastImage
                                defaultSource={imageJson["imageSquare" + randomNumber]}
                                style={[styles.smallIconImgStyle, { opacity: props.opacity }]}
                                source={typeof (item.imgURL) === "number" ? item.imgURL : { uri: item.imgURL }}
                                resizeMode={FastImage.resizeMode.contain}
                                onLoad={() => { successFetchingImage() }}
                                onError={() => { getImage() }}
                            />
                        }
                    </Grayscale>
                </TouchableOpacity>
            }
            {
                type == 'ICON_WITH_TITLE' &&
                <View>
                    <TouchableOpacity activeOpacity={1} onPress={() => { props.onTap[0](item, props.networkDriven, props.componentType, props.identifier, index, randomNumber, props.apiType, props.internalApiId), props.onTap[1]() }} style={[styles.smallIconView, { height: width, width: width }]}>
                        <Grayscale amount={props.grayOut} style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                            {item.imageLoading && imagePlaceHolder()}
                            {(item.imgType == "json" || item.isLottieEnabled) && typeof item.imgURL != "number" ?
                                <Lottie onAnimationLoaded={() => successFetchingImage()} onAnimationFailure={() => onErrorLottie()} style={[styles.smallIconImgStyle, { opacity: props.opacity }]} source={{ uri: item.imgURL }} autoPlay loop />
                                :
                                <FastImage
                                    defaultSource={imageJson["imageSquare" + randomNumber]}
                                    style={[styles.smallIconImgStyle, { opacity: props.opacity }]}
                                    source={typeof (item.imgURL) === "number" ? item.imgURL : { uri: item.imgURL }}
                                    resizeMode={FastImage.resizeMode.contain}
                                    onLoad={() => { successFetchingImage() }}
                                    onError={() => { getImage() }}
                                />
                            }
                        </Grayscale>
                    </TouchableOpacity>
                    <View style={{ justifyContent: 'center', alignItems: 'center', paddingTop: moderateScale(4) }}>
                        <Text numberOfLines={1} style={[CommonFontStyles.body3, styles.title, { width: width }]}>{item.title}</Text>
                    </View>
                </View>

            }

            {
                type == 'ICON_WITH_LINK' &&
                <TouchableOpacity activeOpacity={1} onPress={() => { props.onTap[0](item, props.networkDriven, props.componentType, props.identifier, index, randomNumber, props.apiType, props.internalApiId), props.onTap[1]() }}>
                    <View style={[styles.outerTextView, { height: width + moderateScale(12), width: width }]}>
                        <View style={{ height: width - moderateScale(34), width: width - moderateScale(34), marginVertical: moderateScale(6) }}>
                            <Grayscale amount={props.grayOut} style={{ flex: 1, alignItems: 'center' }}>
                                {item.imageLoading && imagePlaceHolder()}
                                {(item.imgType == "json" || item.isLottieEnabled) && typeof item.imgURL != "number" ?
                                    <Lottie onAnimationLoaded={() => successFetchingImage()} onAnimationFailure={() => onErrorLottie()} style={[styles.ivOuterText, { opacity: props.opacity }]} source={{ uri: item.imgURL }} autoPlay loop />
                                    :
                                    <FastImage
                                        defaultSource={imageJson["imageSquare" + randomNumber]}
                                        style={[styles.ivOuterText, { opacity: props.opacity }]}
                                        source={typeof (item.imgURL) === "number" ? item.imgURL : { uri: item.imgURL }}
                                        resizeMode={FastImage.resizeMode.contain}
                                        onLoad={() => { successFetchingImage() }}
                                        onError={() => { getImage() }}
                                    />
                                }
                            </Grayscale>
                        </View>
                        <View style={{ alignItems: 'center' }}>
                            <Text numberOfLines={item.subTitle ? 1 : 2} style={[CommonFontStyles.body3, styles.title]}>{item.title}</Text>
                            {item.subTitle &&
                                <Text numberOfLines={1} ellipsizeMode='tail' style={styles.innerSubTitle}>{item.subTitle}</Text>
                            }
                        </View>
                    </View>
                </TouchableOpacity>

            }

            {
                type == 'LIST' &&
                <TouchableOpacity activeOpacity={1} onPress={() => { props.onTap[0](item, props.networkDriven, props.componentType, props.identifier, index, randomNumber, props.apiType, props.internalApiId), props.onTap[1]() }} style={[styles.libMainView, { width: width }]} >
                    <View style={styles.libImageView}>
                        <Grayscale amount={props.grayOut} style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                            {item.imageLoading && imagePlaceHolder()}
                            {(item.imgType == "json" || item.isLottieEnabled) && typeof item.imgURL != "number" ?
                                <Lottie onAnimationLoaded={() => successFetchingImage()} onAnimationFailure={() => onErrorLottie()} style={[styles.libImg, { opacity: props.opacity }]} source={{ uri: item.imgURL }} autoPlay loop />
                                :
                                <FastImage
                                    defaultSource={imageJson["imageSquare" + randomNumber]}
                                    style={[styles.libImg, { opacity: props.opacity }]}
                                    source={typeof (item.imgURL) === "number" ? item.imgURL : { uri: item.imgURL }}
                                    resizeMode={FastImage.resizeMode.contain}
                                    onLoad={() => { successFetchingImage() }}
                                    onError={() => { getImage() }}
                                />
                            }
                        </Grayscale>
                    </View>

                    <View style={{ flex: 1, justifyContent: "center" }}>
                        <Text style={[styles.itemTitleText, CommonFontStyles.subTitle1_bold]} numberOfLines={1}>{item.title}</Text>
                        {item.subTitle &&
                            <Text style={[CommonFontStyles.caption_01, styles.urlText]} numberOfLines={1}>{item.subTitle}</Text>
                        }
                    </View>
                    {item.multiUrls?.length > 1 &&
                        <View style={{ width: moderateScale(14), marginTop: moderateScale(4) }}>
                            <CustomIcon name="icon-down-line" color={EStyleSheet.value("$text9")} />
                        </View>
                    }
                </TouchableOpacity>
            }
        </>
    )
}

export default React.memo(ImgWidget);

const styles = EStyleSheet.create({
    bannerImgIconView: {
        borderRadius: moderateScale(4),
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'white',
        width: moderateScale(156, 0.8),
        height: moderateScale(124, 0.8),
        shadowColor: "$shadow1",
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: 0.23,
        shadowRadius: 2.62,

        elevation: 4,
    },
    extraSmallIconView: {
        flex: 1,
        borderRadius: moderateScale(4),
        justifyContent: 'center',
        backgroundColor: 'white',
        minWidth: moderateScale(32),
        height: moderateScale(32),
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
        borderRadius: moderateScale(4),
        justifyContent: 'center',
        backgroundColor: 'white',
        minWidth: moderateScale(64),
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
    smallIconImgStyle: {
        minHeight: "80%",
        minWidth: "80%",
        alignSelf: 'center'
    },
    extraSmallIconImgStyle: {
        minHeight: "80%",
        minWidth: "80%",
        alignSelf: 'center'
    },

    outerTextMainView: {
        padding: moderateScale(4),
        alignItems: 'center',
    },
    outerTextView: {
        marginBottom: moderateScale(4),
        borderRadius: moderateScale(4),
        alignItems: 'center',
        backgroundColor: '$white',
        minWidth: moderateScale(87),
        height: moderateScale(96),
        shadowColor: "$shadow1",
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: 0.23,
        shadowRadius: 2.62,

        elevation: 4,
    },
    innerTextView: {
        flex: 1,
        borderRadius: moderateScale(4),
        justifyContent: 'center',
        backgroundColor: '$white',
        minWidth: moderateScale(64),
        height: moderateScale(80),
        shadowColor: "$shadow1",
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: 0.23,
        shadowRadius: 2.62,

        elevation: 4,
    },
    ivOuterText: {
        minHeight: "100%",
        minWidth: "100%",
        alignSelf: 'center'
    },
    innerSubTitle: {
        ...CommonFontStyles.caption_02,
        fontSize: moderateScale(10),
        paddingHorizontal: moderateScale(8),
        textAlign: 'center',
        color: "$text9",
        letterSpacing: Platform.OS == 'android' ? 0 : 0.5
    },
    title: {
        ...CommonFontStyles.subTitle1_bold,
        fontSize: moderateScale(12),
        textAlign: 'center',
        paddingHorizontal: moderateScale(8),
        color: "$text4",
        letterSpacing: Platform.OS == 'android' ? 0 : 0.5
    },

    itemTitleText: {
        color: "$text11",
    },
    urlText: {
        fontSize: moderateScale(12),
        color: "$text9",
        marginTop: moderateScale(4),
        fontSize: moderateScale(11)
    },
    libMainView: {
        minWidth: moderateScale(160),
        paddingVertical: moderateScale(7),
        backgroundColor: '$white',
        borderRadius: moderateScale(4),
        shadowColor: "$shadow1",
        shadowOffset: {
            width: 0,
            height: 1,
        },
        shadowOpacity: 0.22,
        shadowRadius: 2.22,
        elevation: 3,
        flexDirection: 'row',
        paddingHorizontal: moderateScale(10),
    },
    libImageView: {
        borderRadius: moderateScale(25),
        width: moderateScale(30),
        height: moderateScale(30),
        marginEnd: moderateScale(8),
        alignItems: 'center',
        justifyContent: "center"
    },
    libImg: {
        height: moderateScale(30),
        width: moderateScale(30),
        borderRadius: moderateScale(25),
    },
    faviconPathNull: {
        backgroundColor: '$white',
        borderRadius: moderateScale(20),
        width: moderateScale(30),
        height: moderateScale(30),
        marginEnd: moderateScale(8),
        justifyContent: "center",
        alignItems: "center",
        borderWidth: moderateScale(1),
        borderColor: "$stroke1"
    },
    initialsTxt: {
        color: "$text5",
    },
})