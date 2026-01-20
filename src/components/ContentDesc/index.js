import { View, Text, Platform } from 'react-native'
import React, { useEffect, useRef, useState, useCallback } from 'react'
import PropTypes from 'prop-types';
import styles from './styles'
import { CommonFontStyles } from '../../fonts'
import CustomWebView from '../../components/CustomWebView';
import IOSWKWebView from '../../components/MLWKWebView.ios';
import hrefScripts from '../../config/hrefScripts';
import fontCSS from '../../config/fontCSS';
import FastImage from 'react-native-fast-image'
import screenNames from '../../config/screenNames';
import * as varProvider from '../../utils/VarProvider';
import * as analyticsProvider from '../../utils/AnalyticsProvider';
import BottomSheet, { BottomSheetBackdrop } from '@gorhom/bottom-sheet';
import { Portal } from '@gorhom/portal';
import Lottie from 'lottie-react-native';
import { isTablet } from 'react-native-device-info';
import imageJson from '../../config/imageJson';

const ContentDesc = ({ closeCallback, articleItem, isFrom }) => {
    const description = isFrom == screenNames.Home ? articleItem.description : articleItem.libDescription;
    const image = isFrom == screenNames.Home ? articleItem.imgURL : articleItem.image
    var htmlString = `<meta name='viewport' content='width=device-width, initial-scale=1.0, minimum-scale=1.0'>` + fontCSS + description + hrefScripts;
    const bottomRef = useRef(null)
    const [sheetIndex, setSheetIndex] = useState(0);
    const dynamicHeight = sheetIndex == 0 ? "50%" : "90%";
    useEffect(() => {
        varProvider.currentScreen = screenNames.ContentDescription;
        logScreenViewEvent(false);
        return () => {
            varProvider.currentScreen = screenNames.Content;
            logScreenViewEvent(true);
        };
    }, [])

    function logScreenViewEvent(isNavigatingBack) {
        let screenViewJson = {
            "name": isNavigatingBack ? screenNames.Content : screenNames.ContentDescription,
            "previous": isNavigatingBack ? screenNames.ContentDescription : screenNames.Content
        };
        analyticsProvider.logAnalyticsJson("ScreenView", screenViewJson);
    }

    function goBack() {
        bottomRef?.current?.close();
    }
    const handleSheetChanges = useCallback((index) => {
        setSheetIndex(index);
    }, []);
    const snapPoint1 = Platform.OS == 'ios' ? "38%" : '35%';
    const snapPoint2 = Platform.OS == 'ios' ? (isTablet() ? '88%' : "86%") : (isTablet() ? "85%" : "86%");


    const onMyLOFTMessage = (event) => {
        if (event && event.nativeEvent && event.nativeEvent.data) {
            try {
                var webJson = JSON.parse(event.nativeEvent.data);
                // console.log("on myloft message", webJson.external_url_open);
                if (webJson.external_url_open) {
                    closeCallback(webJson.external_url_open)
                }
            } catch (error) {
                // console.log("on myloft message error", error);
            }
        }
    }
    return (
        <Portal>
            <BottomSheet
                ref={bottomRef}
                onChange={handleSheetChanges}
                enablePanDownToClose
                onClose={() => closeCallback()}
                snapPoints={[snapPoint1, snapPoint2]}
                enableDynamicSizing={false}
                enableContentPanningGesture={Platform.OS == 'ios' ? true : (sheetIndex == 0 ? true : false)}
                handleIndicatorStyle={styles.bottomIndicatorStyle}
                backdropComponent={(backdropProps) => (
                    <BottomSheetBackdrop {...backdropProps}
                        pressBehavior={"collapse"}
                        onPress={() => goBack()}
                        style={styles.backdropComponent}
                        opacity={0.5} appearsOnIndex={0} disappearsOnIndex={-1} />)}>
                <View style={[styles.popupMenu]}>
                    <View style={styles.subContainer}>
                        {
                            articleItem?.isLottieEnabled ?
                                <View style={styles.contentRemoteImage}>
                                    <Lottie style={styles.contentRemoteImageLottie} source={{ uri: image }} autoPlay loop />
                                </View> :
                                <FastImage
                                    defaultSource={imageJson["imageRectangleVertical" + articleItem.randomNumber]}
                                    style={styles.contentRemoteImage}
                                    source={(typeof (image) == "string") ? { uri: image } : imageJson["imageRectangleVertical" + articleItem.randomNumber]}
                                    resizeMode={FastImage.resizeMode.stretch}
                                />
                        }
                        <Text style={[CommonFontStyles.subTitle2_medium, styles.hintTitle]}>
                            {articleItem.title}
                        </Text>
                    </View>
                    {
                        <View style={[styles.instructionContainer,
                        { height: dynamicHeight }]}>
                            <View style={styles.flex}>
                                {Platform.OS == "ios" ?
                                    <IOSWKWebView
                                        style={styles.webview}
                                        source={{ html: htmlString, setBundleAsBase: true }}
                                        onMyLOFTMessage={(event) => { onMyLOFTMessage(event) }}
                                    />
                                    :
                                    <CustomWebView
                                        style={styles.webview}
                                        source={{ html: htmlString, baseUrl: "file:///android_asset" }}
                                        scalesPageToFit={false}
                                        onChange={(event) => { onMyLOFTMessage(event) }}
                                    />
                                }
                            </View>
                        </View>
                    }
                </View>
            </BottomSheet>
        </Portal>
    )
};




ContentDesc.propTypes = {
    rightButtonCallback: PropTypes.func,
    closeCallback: PropTypes.func,
    articleItem: PropTypes.any,
    showContent: PropTypes.func,
};

export default ContentDesc;