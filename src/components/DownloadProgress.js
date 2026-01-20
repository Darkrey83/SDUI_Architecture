import React, { useRef } from 'react';
import { Platform, View, Text, TouchableOpacity, Linking } from 'react-native';
import styles from '../styles/DownloadProgress';
import CustomIcons from './CustomIcon';
import PropTypes from 'prop-types';
import * as Progress from 'react-native-progress';
import CustomWebView from './CustomWebView';
import IOSWKWebView from './MLWKWebView.ios';
import EStyleSheet from 'react-native-extended-stylesheet';
import { translate } from '../locales/i18n';
import staticConfig from '../config/staticConfig';
import fontCSS from '../config/fontCSS';
import hrefScripts from '../config/hrefScripts';
import * as connection from '../utils/Connection';
import * as toastProvider from '../utils/ToastProvider';
import AppButton from './UtilsButton/AppButton';
import { moderateScale } from '../utils/Scaling';
import BottomSheet, { BottomSheetBackdrop, BottomSheetScrollView } from '@gorhom/bottom-sheet'
import { Portal } from '@gorhom/portal';

const DownloadProgress = ({
    fileDownloadStatus,
    showHelp,
    downloadProgressHeight,
    fileType,
    instructionHtml,
    cancelDownload,
    openDownloadedFile,
    howToOpenFile
}) => {
    
    const downloadStatusStr = {
        [staticConfig.fileDownloadInProgress]: translate("FILE_DOWNLOADING"),
        [staticConfig.fileDownloadCompleted]: translate("FILE_DOWNLOADED"),
        [staticConfig.fileDownloadFailed]: translate("FILE_DOWNLOAD_FAILED")
    };

    const bottomRef = useRef(null);

    function goBack() {
        bottomRef?.current?.close();
        setTimeout(() => { cancelDownload() }, 0);
    }


    // to open link outside webview 
    const onMyLOFTMessage = (event) => {
        if (event && event.nativeEvent && event.nativeEvent.data) {
            var highJson = JSON.parse(event.nativeEvent.data);
            if ('object' == typeof highJson && highJson.external_url_open) {
                // proceed with URL open request
                if (connection.isConnectedFun()) {
                    Linking.openURL(highJson.external_url_open);
                } else {
                    let props = {
                        IsBottomOffset: true,
                        type1: toastProvider.TOAST_ERROR,
                        title1: translate("PLEASE_CONNECT")
                    };
                    toastProvider.show(props);
                }
            }
        }
    };

    var htmlString = `<meta name='viewport' content='width=device-width, initial-scale=1.0, minimum-scale=1.0'>` + fontCSS + instructionHtml + hrefScripts;

    return (
        <Portal>
            <BottomSheet
                ref={bottomRef}
                enableDynamicSizing
                enablePanDownToClose
                handleIndicatorStyle={styles.handleIndicatorStyle}
                onClose={() => goBack()}
                backdropComponent={(backdropProps) => (
                    <BottomSheetBackdrop {...backdropProps}
                        pressBehavior={"collapse"}
                        onPress={() => goBack()}
                        style={styles.backdropComponent}
                        opacity={0.5} appearsOnIndex={0} disappearsOnIndex={-1} />)}>
                <BottomSheetScrollView scrollEnabled={false} enableFooterMarginAdjustment>
                    <View style={[styles.mainContainer]}>
                        <View style={[styles.rootView, showHelp && { height: downloadProgressHeight }]}>
                            <View style={styles.topView}>
                                {fileDownloadStatus === staticConfig.fileDownloadCompleted &&
                                    <View style={styles.progressView}>
                                        <CustomIcons style={styles.markIcon} name="icon-download-line" />
                                    </View>
                                }
                                {fileDownloadStatus === staticConfig.fileDownloadFailed &&
                                    <View style={styles.progressView}>
                                        <CustomIcons style={styles.markRedIcon} name="icon-cross-line" />
                                    </View>
                                }
                                {fileDownloadStatus === staticConfig.fileDownloadInProgress &&
                                    <Progress.CircleSnail thickness={moderateScale(2)} color={EStyleSheet.value("$primary")} size={moderateScale(18)} />
                                }
                                <Text style={styles.progressStatusText}>{downloadStatusStr[fileDownloadStatus]}</Text>
                            </View>
                            <View style={[styles.instructionContainer, { flex: showHelp ? 1 : 0 }]} >
                                <View style={styles.instructionTextView}>
                                    <Text style={styles.instructionText}>{translate("FILE_DOWNLOAD_INSTRUCTION", { fileType })}</Text>
                                    <TouchableOpacity style={styles.learnMoreButtonView} onPress={howToOpenFile}>
                                        <Text style={styles.learnMoreText}>{translate("INSTRUCTIONS_LEARN_MORE")}</Text>
                                    </TouchableOpacity>
                                </View>
                                {showHelp &&
                                    <View style={styles.helpContainer}>
                                        {instructionHtml ?
                                            <View style={styles.webviewContainer}>
                                                {Platform.OS == "ios" ?
                                                    <IOSWKWebView
                                                        style={styles.webView}
                                                        source={{ html: htmlString, setBundleAsBase: true }}
                                                        onMyLOFTMessage={(event) => onMyLOFTMessage(event)}
                                                    />
                                                    :
                                                    <CustomWebView
                                                        style={styles.webview}
                                                        source={{ html: htmlString, baseUrl: "file:///android_asset" }}
                                                        scalesPageToFit={false}
                                                        onChange={(event) => onMyLOFTMessage(event)}
                                                    />
                                                }
                                            </View>
                                            :
                                            <View style={styles.progressContainer}>
                                                <Progress.CircleSnail thickness={moderateScale(2)} color={EStyleSheet.value("$primary")} size={moderateScale(30)} />
                                            </View>
                                        }
                                    </View>
                                }
                            </View>
                            <View style={styles.buttonContainer}>
                                <AppButton
                                    width={moderateScale(125)}
                                    textColor={EStyleSheet.value("$text6")}
                                    backgroundColor={EStyleSheet.value("$white")}
                                    onPress={cancelDownload}
                                    title={translate("FILE_DOWNLOAD_CANCEL")} />
                                <AppButton
                                    disabled={fileDownloadStatus !== staticConfig.fileDownloadCompleted}
                                    width={moderateScale(125)}
                                    backgroundColor={fileDownloadStatus === staticConfig.fileDownloadCompleted ? EStyleSheet.value("$primary") : EStyleSheet.value("$skyBlue")}
                                    onPress={openDownloadedFile}
                                    title={translate("FILE_DOWNLOAD_OPEN")}
                                />
                            </View>
                        </View>
                    </View>
                </BottomSheetScrollView>
            </BottomSheet>
        </Portal>
    );
};

DownloadProgress.propTypes = {
    isVisible: PropTypes.bool,
    backdropColor: PropTypes.string,
    backdropOpacity: PropTypes.number,
    fileDownloadStatus: PropTypes.string,
    showHelp: PropTypes.bool,
    downloadProgressHeight: PropTypes.number,
    fileType: PropTypes.string,
    instructionHtml: PropTypes.string,
    cancelDownload: PropTypes.func,
    openDownloadedFile: PropTypes.func,
    howToOpenFile: PropTypes.func
};

export default React.memo(DownloadProgress);
