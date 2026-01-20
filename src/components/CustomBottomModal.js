import { View, Text, Platform } from 'react-native'
import React, { useRef } from 'react'
import { moderateScale } from '../utils/Scaling'
import CustomIcon from './CustomIcon'
import PropTypes from 'prop-types';
import AppButton from './UtilsButton/AppButton'
import { translate } from '../locales/i18n'
import { CommonFontStyles } from '../fonts'
import EStyleSheet from 'react-native-extended-stylesheet';
import { isTablet } from 'react-native-device-info';
import BottomSheet, { BottomSheetBackdrop, BottomSheetScrollView } from '@gorhom/bottom-sheet'
import { Portal } from '@gorhom/portal';
import * as varProvider from '../utils/VarProvider';

const CustomBottomModal = ({ closeCallback, rightButtonCallback, title, subTitle, item, hideIcon, customIcon, leftButtonText, rightButtonText, isFromPrefix }) => {
    const bottomRef = useRef(null);
    function goBack() {
        bottomRef?.current?.close();
    }

    return (
        <Portal>
            <BottomSheet
                ref={bottomRef}
                enableDynamicSizing
                enablePanDownToClose
                handleIndicatorStyle={styles.handleIndicatorStyle}
                onClose={() => closeCallback()}
                backdropComponent={(backdropProps) => (
                    <BottomSheetBackdrop {...backdropProps}
                        pressBehavior={"collapse"}
                        onPress={() => {
                            if (isFromPrefix) {
                                varProvider.autoRedirectURL = "";
                                varProvider.deepLinkUrl = "";
                            }
                            goBack()
                        }}
                        style={styles.backdropComponent}
                        opacity={0.5} appearsOnIndex={0} disappearsOnIndex={-1} />)}>
                <BottomSheetScrollView scrollEnabled={false} enableFooterMarginAdjustment>
                    <View style={styles.popupMenu}>
                        {hideIcon ? null :
                            <View style={[styles.rowCenter, !item && {
                                marginBottom: moderateScale(12)
                            }]}>
                                <CustomIcon style={styles.icon} name={customIcon ? customIcon : "icon-delete-line"} />
                                <Text style={[isFromPrefix ? CommonFontStyles.header1_bold : CommonFontStyles.subTitle1_bold, styles.headerTitle]}>{title}</Text>
                            </View>}
                        {
                            item && item.title && <Text style={[CommonFontStyles.subTitle2_medium, styles.itemTitle]}>{item.title}</Text>
                        }
                        {
                            subTitle && <Text style={[isFromPrefix ? CommonFontStyles.subTitle2_medium_new : CommonFontStyles.header1_bold, styles.hintTitle]}>{subTitle}</Text>
                        }
                        <View style={styles.bottomBtnView}>
                            <AppButton
                                onPress={() => {
                                    if (isFromPrefix) {
                                        varProvider.autoRedirectURL = "";
                                        varProvider.deepLinkUrl = "";
                                    }
                                    goBack()
                                }}
                                title={leftButtonText ? leftButtonText : translate("NO")}
                                textColor={EStyleSheet.value('$text6')}
                                backgroundColor={EStyleSheet.value('$white')}
                                width={moderateScale(125)} />
                            {
                                item ?
                                    <AppButton
                                        onPress={() => { rightButtonCallback(item), goBack() }}
                                        title={translate("YES")}
                                        backgroundColor={EStyleSheet.value('$primary')}
                                        width={moderateScale(125)} /> :
                                    <AppButton
                                        onPress={() => { rightButtonCallback(); goBack() }}
                                        title={rightButtonText ? rightButtonText : translate("YES")}
                                        backgroundColor={EStyleSheet.value('$primary')}
                                        width={moderateScale(125)} />
                            }

                        </View>
                    </View>
                </BottomSheetScrollView>
            </BottomSheet>
        </Portal>
    )
};


CustomBottomModal.propTypes = {
    rightButtonCallback: PropTypes.func,
    closeCallback: PropTypes.func,
    subTitle: PropTypes.string,
    title: PropTypes.string,
    item: PropTypes.any,
    customIcon: PropTypes.any,
    hideIcon: PropTypes.any,
    leftButtonText: PropTypes.string,
    rightButtonText: PropTypes.string
};

const styles = EStyleSheet.create({
    popupMenuContainer: {
        margin: 0,
        flex: 1,
        justifyContent: "flex-end",
    },
    rowCenter: {
        flexDirection: 'row',
        alignItems: 'center'
    },
    popupMenu: {
        backgroundColor: "$white",
        flex: 0,
        borderTopLeftRadius: moderateScale(20),
        borderTopRightRadius: moderateScale(20),
        paddingHorizontal: moderateScale(16),
        paddingBottom: moderateScale(16),
        paddingTop: isTablet() ? moderateScale(10) : 0
    },
    handleIndicatorStyle: {
        display: 'none'
    },
    headerTitle: {
        color: "$text4",
        marginLeft: moderateScale(12),
        fontSize: moderateScale(16, .3)
    },
    title: {
        color: "$text3",
        marginTop: moderateScale(16)
    },
    hintTitle: {
        marginBottom: isTablet() ? 0 : moderateScale(16),
        color: "$text4"
    },
    itemTitle: {
        marginTop: moderateScale(12),
        marginBottom: moderateScale(16),
        color: "$text4",
    },
    icon: {
        color: "$primary",
        padding: (Platform.OS === 'ios' && isTablet) ? 0 : moderateScale(4, 0.3),
        fontSize: (Platform.OS == 'ios' && isTablet) ? moderateScale(18, 0.2) : moderateScale(18, 0.3)
    },
    bottomBtnView: {
        flexDirection: 'row',
        justifyContent: 'flex-end',
        marginTop: isTablet() ? moderateScale(16) : moderateScale(32),
        marginBottom: isTablet() ? moderateScale(10) : moderateScale(20)
    },
    backdropComponent: {
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%'
    },
})


export default CustomBottomModal;