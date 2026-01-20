import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, Image, useWindowDimensions, Platform, ActionSheetIOS } from 'react-native';
import EStyleSheet from 'react-native-extended-stylesheet';
import { CommonFontStyles } from '../fonts';
import { Menu } from './react-native-material-menu';
import { translate } from '../locales/i18n';
import { moderateScale } from '../utils/Scaling';
import CustomIcon from './CustomIcon';
import { exportAndSaveRIS, exportPlainTextCitation, getCitation, registerAllCSLStyles } from './FetchCitation';
import { ScrollView } from 'react-native-gesture-handler';
import imageJson from '../config/imageJson';
import Clipboard from '@react-native-clipboard/clipboard';
import { Fade, Placeholder, PlaceholderLine } from 'rn-placeholder';
import DownloadProgress from './DownloadProgress';
import allowedDownloadTypes from '../config/exportFileSupport.json';
import staticConfig from '../config/staticConfig';
import env from 'react-native-config'
import RNFetchBlob from 'rn-fetch-blob';
import * as toastProvider from '../utils/ToastProvider';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as connection from '../utils/Connection';

const Citation = ({ itemDetail, DOI }) => {
    const [openMenu, setOpenMenu] = useState(false);
    const [copyState, setCopyState] = useState("");
    const [copyStateEnabled, setCopyStateEnabled] = useState(false);
    const [selectedStyle, setSelectedStyle] = useState('AMA');
    const [selectedCitationData, setSelectedCitationData] = useState();
    const [selectedCitationDataLoaded, setSelectedCitationDataLoaded] = useState(false);
    const [showDownloadProgress, setshowDownloadProgress] = useState(false)
    const [showHelp, setShowHelp] = useState(false)
    const [fileType, setFileType] = useState()
    const [filePath, setfilePath] = useState("")
    const [instructionHtml, setinstructionHtml] = useState("");
    const downloadProgressHeight = useWindowDimensions().height * 0.8
    const menuData = [
        {
            id: 1,
            title: 'AMA',
            styleTitle: 'ama'
        },
        {
            id: 2,
            title: 'APA',
            styleTitle: 'apa'
        },
        {
            id: 3,
            title: 'Chicago',
            styleTitle: 'chicago'
        },
        {
            id: 4,
            title: 'Harvard',
            styleTitle: 'harvard1'
        },
        {
            id: 5,
            title: 'MLA',
            styleTitle: 'mla'
        },
        {
            id: 6,
            title: 'NLM',
            styleTitle: 'nlm'
        },
        {
            id: 7,
            title: 'Vancouver',
            styleTitle: 'vancouver'
        },
        {
            id: 8,
            title: 'ACM',
            styleTitle: 'acm'
        },
        {
            id: 9,
            title: 'ACS',
            styleTitle: 'acs'
        },
        {
            id: 10,
            title: 'ABNT',
            styleTitle: 'abnt'
        },
        {
            id: 11,
            title: 'Turabain',
            styleTitle: 'turabain'
        },
    ]

    const hideCopyState = () => setCopyState("");

    const hideMenu = () => setOpenMenu(false);

    const copyStateCiteFun = useCallback(() => {
        setCopyState(translate("COPIED"));
        setCopyStateEnabled(true)
        Clipboard.setString(selectedCitationData)
        const timeoutId = setTimeout(() => {
            setCopyState("");
        }, 1500);
        const timeoutId2 = setTimeout(() => {
            setCopyStateEnabled(false)
        }, 1800);
        return () => {
            clearTimeout(timeoutId);
            clearTimeout(timeoutId2);
        }
    }, [selectedCitationData]);

    const openMenustylesFun = useCallback(() => {
        setOpenMenu(prev => !prev)
    }, []);

    const handleStyleSelect = useCallback(async (item) => {
        await AsyncStorage.setItem('SelectedCitation', item.title)
        setSelectedStyle(item.title);
        setSelectedCitationDataLoaded(false)
        getCitation(DOI, item.styleTitle.toLowerCase()).then((res) => {
            setSelectedCitationData(res)
            setSelectedCitationDataLoaded(true)
            // console.log('bibliography:===>', item.styleTitle, JSON.stringify(res, null, 2));
        });
        hideMenu();
    }, [DOI]);

    const renderMainMenuView = () => {
        return (
            <ScrollView style={styles.menuList}>
                {
                    menuData.map((item, index) => {
                        return (
                            renderMenuItem(item, index)
                        )
                    })
                }
            </ScrollView>
        )
    }
    const renderMenuItem = (item, index) => {
        const isSelected = selectedStyle === item.title;
        return (
            <>
                <TouchableOpacity
                    key={index}
                    activeOpacity={0.7}
                    onPress={() => handleStyleSelect(item)}
                    style={[styles.menuItemView, (index == 0 || index == menuData.length - 1) && styles.menuItemMargin]}>
                    <View style={styles.menuItemContent}>
                        <Text style={[
                            CommonFontStyles.subTitle1_bold,
                            styles.menuTitle,
                            !isSelected && styles.menuUnSelected
                        ]}>
                            {item.title}
                        </Text>
                        {isSelected && (
                            <CustomIcon
                                style={styles.correctCircle}
                                name={'icon-correct-circle-fill'}
                            />
                        )}
                    </View>
                </TouchableOpacity>
                {(index !== menuData.length - 1) && ItemSeparatorMenuComponent()}
            </>
        )
    }

    const ItemSeparatorMenuComponent = () => {
        return (<View style={styles.seperatorLine} />)
    }

    const getSelectedCitation = async () => {
        try {
            const value = await AsyncStorage.getItem('SelectedCitation');
            if (value) {
                menuData.map((item) => {
                    if (item.title === value) {
                        handleStyleSelect(item)
                    }
                })
            } else {
                await AsyncStorage.setItem('SelectedCitation', menuData[0].title)
            }
        } catch (e) {
            // console.log('error', e);
        }
    };

    useEffect(() => {
        getSelectedCitation();
        setSelectedCitationDataLoaded(false)
        // Register all styles immediately
        registerAllCSLStyles().then(() => {
            getCitation(DOI, menuData[0].styleTitle).then((res) => {
                setSelectedCitationData(res)
                setSelectedCitationDataLoaded(true)
            })
        })
    }, [])

    const exportTxt = () => {
        if (connection.isConnectedFun()) {
            exportPlainTextCitation(DOI, selectedStyle.toLowerCase(), itemDetail).then((file) => {
                // console.log('exportPlainTextCitation:====>', file);
                setFileType("TXT");
                setfilePath(file)
                setshowDownloadProgress(true)
            })
        } else {
            let props = {
                type1: toastProvider.TOAST_ERROR,
                title1: translate("PLEASE_CONNECT")
            }
            toastProvider.show(props);
        }
    }

    const exportRISFun = () => {
        if (connection.isConnectedFun()) {
            exportAndSaveRIS(DOI, itemDetail).then((file) => {
                // console.log('exportRISFun:====>', file);
                setFileType("RIS")
                setfilePath(file)
                setshowDownloadProgress(true)
            })
        } else {
            let props = {
                type1: toastProvider.TOAST_ERROR,
                title1: translate("PLEASE_CONNECT")
            }
            toastProvider.show(props);
        }
    }

    const renderPlaceHolder = () => {
        const placeholderItems = Array.from({ length: 1 }, (_, index) => (
            <View key={index} style={[styles.placeHolderRbView]}>
                <View style={styles.flex}>
                    <PlaceholderLine style={styles.commonPlaceholderLineView} noMargin={true} color={EStyleSheet.value('$bg02')} />
                    <PlaceholderLine style={[styles.commonPlaceholderLineView, styles.commonPlaceholderLineMarginView]} noMargin={true} color={EStyleSheet.value('$bg02')} />
                    <PlaceholderLine style={[styles.commonPlaceholderLineView, styles.commonPlaceholderLineMarginView]} noMargin={true} color={EStyleSheet.value('$bg02')} />
                </View>

            </View>
        ));

        return (
            <Placeholder Animation={Fade}>
                {placeholderItems}
            </Placeholder>
        );
    };

    function fetchHelpInstructions() {
        let allowedTypeJson = allowedDownloadTypes.find((item) => item.fileType == fileType)
        // console.log('fetchHelpInstructions', allowedTypeJson.instructionUrl);
        var url = allowedTypeJson.instructionUrl;
        fetch(url, { method: 'GET' })
            .then((response) => response.json())
            .then((responseJson) => {
                setinstructionHtml(responseJson.content.rendered)
            })
            .catch((error) => { });
    }

    const cancelDownload = () => {
        setshowDownloadProgress(false)
        setShowHelp(false)
        setinstructionHtml("")
    }


    const openDownloadedFile = () => {
        setshowDownloadProgress(false)
        setShowHelp(false)

        if (Platform.OS == "ios") {
            setTimeout(() => {
                var _filePath = `file://${filePath}`
                // console.log(filePath);
                ActionSheetIOS.showShareActionSheetWithOptions({
                    url: _filePath,
                    excludedActivityTypes: [env.BUNDLE_ID_IOS]
                },
                    (error) => console.log(error),
                    (completed, method) => {
                        var text;
                        if (completed) {
                            text = `Shared via ${method}`;
                        } else {
                            text = 'You didn\'t share';
                        }
                        // console.log(text);
                    });
            }, 1000);
        } else {
            let allowedTypeJson = allowedDownloadTypes.find((item) => item.fileType == fileType)
            // console.log('filePath', filePath, allowedTypeJson);
            RNFetchBlob.android.actionViewIntent(filePath, allowedTypeJson.mimeType).then(() => {

            }).catch((err) => {
                // console.log('err', err);
                let props = {
                    IsBottomOffset: true,
                    type1: toastProvider.TOAST_INFO,
                    title1: translate("FILE_NO_SUPPORTED_APP", { fileType: fileType })
                }
                toastProvider.show(props);
            });
        }
    }

    const howToOpenFile = () => {
        fetchHelpInstructions()
        setShowHelp(!showHelp)
    }

    return (
        <>
            <View style={styles.rowCenter}>
                <View style={styles.citationBoxView}>
                    <View style={styles.onlyRowCenter}>
                        <View style={styles.flex}>
                            <Text style={[CommonFontStyles.header1_bold, styles.title, { color: EStyleSheet.value("$primary") }]}>{translate("SELECT_CITATION_FORMAT")}</Text>
                        </View>
                        <View style={styles.onlyRowCenter}>
                            <Text style={[CommonFontStyles.subTitle2_medium, styles.title]}>{translate("STYLE") + ": "}</Text>
                            <TouchableOpacity activeOpacity={0.7} onPress={openMenustylesFun} style={[styles.onlyRowCenter, styles.citationStyleBoxView]}>
                                <Text style={[CommonFontStyles.subTitle2_medium, styles.flex, styles.title]}>{selectedStyle}</Text>
                                <CustomIcon
                                    style={styles.citationStyleIcon}
                                    name={'icon-down-line'}
                                />
                            </TouchableOpacity>
                            <Menu
                                visible={openMenu}
                                anchor={<View />}
                                onRequestClose={hideMenu}>
                                {renderMainMenuView()}
                            </Menu>
                        </View>
                    </View>
                    <View style={[styles.onlyRowCenter]}>
                        <View style={styles.citationTxtBoxView}>
                            <ScrollView nestedScrollEnabled scrollEnabled>
                                {
                                    selectedCitationDataLoaded ?
                                        <Text style={[CommonFontStyles.subTitle2_medium, styles.detailsTxt]}>
                                            {selectedCitationData}
                                        </Text> :
                                        renderPlaceHolder()
                                }

                            </ScrollView>
                            <TouchableOpacity activeOpacity={0.7} onPress={copyStateCiteFun} style={styles.copyCitationView}>
                                <Menu
                                    style={styles.flex}
                                    visible={copyState !== "" ? true : false}
                                    anchor={
                                        <CustomIcon
                                            style={copyStateEnabled ? styles.correctCircle : styles.copyIcon}
                                            name={copyStateEnabled ? 'icon-checkmark-fill' : 'icon-copy-fill'}
                                            size={moderateScale(14, 0.3)}
                                        />
                                    }
                                    onRequestClose={hideCopyState}>
                                    <View style={styles.copiedCitationView}>
                                        <Text style={[CommonFontStyles.subTitle1_bold, styles.title]}>{translate("COPIED")}</Text>
                                    </View>
                                </Menu>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </View>
            <View style={[styles.rowCenter, { marginTop: moderateScale(4) }]}>
                <View style={styles.citationBoxView}>
                    <View style={styles.onlyRowCenter}>
                        <View style={styles.flex}>
                            <Text style={[CommonFontStyles.header1_bold, styles.title, { color: EStyleSheet.value("$primary") }]}>{translate("EXPORT_CITATION")}</Text>
                        </View>
                    </View>
                    <View style={[styles.onlyRow, { marginTop: moderateScale(12) }]}>
                        <Text style={[CommonFontStyles.subTitle2_medium, styles.exportTitle]}>{translate("EXPORT") + ": "}</Text>
                        <View>
                            <View style={styles.onlyRowCenter}>
                                <TouchableOpacity onPress={() => exportTxt()} style={[styles.onlyRowCenter, styles.textExportView]}>
                                    <Image
                                        style={styles.exportImg}
                                        source={imageJson.img_txt}
                                    />
                                    <Text style={[CommonFontStyles.subTitle2_medium, styles.plainTxtTitle]}>{translate("PLAIN_TEXT")}</Text>
                                </TouchableOpacity>
                            </View>
                            <TouchableOpacity onPress={() => exportRISFun()} style={[styles.onlyRowCenter, styles.risExportView]}>
                                <Image
                                    style={styles.exportImg}
                                    source={imageJson.img_ris}
                                />
                                <Text style={[CommonFontStyles.subTitle2_medium, styles.plainTxtTitle]}>{translate("REFERENCE_MANAGER")}</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </View>
            {
                showDownloadProgress &&
                <DownloadProgress
                    cancelDownload={cancelDownload}
                    openDownloadedFile={openDownloadedFile}
                    howToOpenFile={howToOpenFile}
                    instructionHtml={instructionHtml}
                    fileDownloadStatus={staticConfig.fileDownloadCompleted}
                    showHelp={showHelp}
                    downloadProgressHeight={downloadProgressHeight}
                    fileType={fileType}
                />
            }
        </>
    );
};

const styles = EStyleSheet.create({
    flex: {
        flex: 1,
    },
    rowCenter: {
        paddingHorizontal: moderateScale(16),
        flexDirection: "row",
    },
    onlyRow: {
        flexDirection: "row",
    },
    onlyRowCenter: {
        flexDirection: "row",
        alignItems: 'center'
    },
    citationBoxView: {
        flex: 1,
        backgroundColor: '$bg03',
        marginTop: moderateScale(8),
        padding: moderateScale(12),
        borderRadius: moderateScale(4)
    },
    citationStyleIcon: {
        color: '$text2',
        fontSize: moderateScale(10, .3),
    },
    citationStyleBoxView: {
        width: moderateScale(96),
        backgroundColor: '$primary',
        paddingHorizontal: moderateScale(8),
        paddingVertical: moderateScale(6),
        borderTopLeftRadius: moderateScale(4),
        borderTopRightRadius: moderateScale(4),
    },
    citationTxtBoxView: {
        flex: 1,
        backgroundColor: '$white',
        borderTopLeftRadius: moderateScale(4),
        borderBottomLeftRadius: moderateScale(4),
        borderBottomRightRadius: moderateScale(4),
        borderColor: "$stroke1",
        borderWidth: 1,
        paddingVertical: moderateScale(10),
        paddingHorizontal: moderateScale(8),
        height: moderateScale(100),
    },
    copyCitationView: {
        position: 'absolute',
        right: 0,
        bottom: 0,
        borderColor: "$stroke1",
        borderLeftWidth: 1,
        borderTopWidth: 1,
        borderTopLeftRadius: moderateScale(4),
        borderBottomRightRadius: moderateScale(4),
        backgroundColor: '$white',
        padding: moderateScale(8),
        zIndex: 1,
    },
    copiedCitationView: {
        borderRadius: moderateScale(4),
        backgroundColor: '$white',
        paddingVertical: moderateScale(6),
        paddingHorizontal: moderateScale(12),
        zIndex: 1,
    },
    menuItemView: {
        paddingVertical: moderateScale(10),
        paddingHorizontal: moderateScale(12),
    },
    menuItemMargin: {
        marginVertical: moderateScale(2)
    },
    menuItemContent: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        width: '100%'
    },
    menuUnSelected: {
        color: '$text8'
    },
    seperatorLine: {
        backgroundColor: '$stroke1',
        height: moderateScale(1),
    },
    seperatorWithoutLine: {
        marginBottom: moderateScale(4),
    },
    title: {
        color: '$text2'
    },
    menuTitle: {
        color: '$text2',
        fontSize: moderateScale(12, .3),
    },
    correctCircle: {
        color: '$primary',
    },
    menuList: {
        height: moderateScale(200),
        width: moderateScale(120),
    },
    textExportView: {
        borderColor: '$primary',
        borderWidth: moderateScale(1),
        backgroundColor: '$skyBlue',
        paddingVertical: moderateScale(8),
        paddingHorizontal: moderateScale(10),
        borderRadius: moderateScale(4)
    },
    risExportView: {
        borderColor: '$primary',
        borderWidth: moderateScale(1),
        backgroundColor: '$skyBlue',
        paddingVertical: moderateScale(8),
        paddingHorizontal: moderateScale(10),
        borderRadius: moderateScale(4),
        marginTop: moderateScale(8)
    },
    plainTxtTitle: {
        color: '$text2',
        marginStart: moderateScale(4)
    },
    exportTitle: {
        color: '$text2',
        marginTop: moderateScale(8)
    },
    exportImg: {
        height: moderateScale(18),
        width: moderateScale(18)
    },
    scrollView: {
        flex: 1,
        marginBottom: moderateScale(24),
    },
    copyIcon: {
        color: '$text4',
    },
    detailsTxt: {
        color: '$text2',
        paddingRight: moderateScale(32),
    },
    commonPlaceholderLineView: {
        height: moderateScale(8),
    },
    commonPlaceholderLineMarginView: {
        marginTop: moderateScale(8)
    },
    placeHolderRbView: {
        flexDirection: 'row',
        marginTop: moderateScale(12),
    },
});

export default React.memo(Citation);
