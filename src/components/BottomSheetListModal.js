import React, { useRef } from 'react'
import { View, Text } from 'react-native'
import styles from '../styles/BottomSheetListModal'
import CustomIcon from './CustomIcon';
import { CommonFontStyles } from '../fonts';
import SettingHelpcenter from './SettingHelpCenter';
import BottomListItemLine from './BottomListItemLine';
import { translate } from '../locales/i18n';
import EStyleSheet from 'react-native-extended-stylesheet';
import BottomSheetModal, { BottomSheetBackdrop, BottomSheetScrollView } from '@gorhom/bottom-sheet'
import { Portal } from '@gorhom/portal';
import * as toastProvider from '../utils/ToastProvider';
import * as connection from '../utils/Connection';
import { moderateScale } from '../utils/Scaling';

const BottomSheetListModal = ({ closeCallback, navigation, callBackHide, fromLogin, isHelp, isFollowUs }) => {
    const bottomRef = useRef(null);

    function goBack() {
        bottomRef?.current?.close();
        setTimeout(() => {
            closeCallback();
        }, 0);
    }

    function modalHide(actionFlag) {
        if (connection.isConnected) {
            bottomRef?.current?.close();
            setTimeout(() => {
                callBackHide(actionFlag)
                closeCallback();
            }, 0);
        } else {
            let props = {
                type1: toastProvider.TOAST_ERROR,
                title1: translate("PLEASE_CONNECT")
            }
            toastProvider.show(props);
        }
    }

    return (
        <Portal>
            <BottomSheetModal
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
                    <View style={styles.alertContainer}>
                        <View style={styles.subAlertContainer} >
                            {
                                fromLogin ?
                                    <View style={styles.titleContainer}>
                                        <CustomIcon name={"icon-help-line-new"} size={moderateScale(20)} color={EStyleSheet.value('$primary')} />
                                        <Text style={[CommonFontStyles.subTitle1_bold, styles.helpText]} > {(translate("HELP"))}</Text>
                                    </View>
                                    :
                                    <View style={styles.titleContainer}>
                                        <CustomIcon name={isHelp ? 'icon-help-line' : isFollowUs ? 'icon-thumb-up' : 'icon-headphone-line'} size={moderateScale(16)} color={EStyleSheet.value('$primary')} />
                                        <Text style={[CommonFontStyles.subTitle1_bold, styles.helpText]} > {isHelp ? "Help" : (isFollowUs ? translate("FOLLOW_US") : translate("SUPPORT_AND_FEEDBACK"))}</Text>
                                    </View>
                            }

                            {
                                isHelp || isFollowUs ?
                                    <SettingHelpcenter navigation={navigation} closeCallback={closeCallback} isHelp={isHelp} isFollowUs={isFollowUs} />
                                    :
                                    <>
                                        <BottomListItemLine icon_name={"icon-chat-line"} text={translate("FRESHCHAT")} onPress={() => { modalHide("FRESHCHAT") }} />
                                        <BottomListItemLine icon_name={"icon-help-line"} text={translate("FAQS")} onPress={() => { modalHide("FAQS") }} />
                                        {
                                            !fromLogin &&
                                            <BottomListItemLine icon_name={"icon-comments-line"} text={translate("FEEDBACK")} onPress={() => { modalHide("FEEDBACK") }} />
                                        }
                                        {
                                            fromLogin &&
                                            <BottomListItemLine icon_name={"icon-message"} text={translate("HELP_CENTER")} onPress={() => { modalHide("HELP_CENTER") }} />
                                        }
                                    </>
                            }
                        </View>
                    </View>
                </BottomSheetScrollView>
            </BottomSheetModal>
        </Portal>
    )
}
export default BottomSheetListModal;