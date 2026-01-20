import { View, Text, TouchableOpacity, FlatList } from 'react-native'
import React, { useCallback, useRef } from 'react'
import CustomIcon from '../CustomIcon'
import PropTypes from 'prop-types';
import { CommonFontStyles } from '../../fonts'
import styles from './styles'
import Toast from "react-native-toast-message";
import * as toastProvider from "../../utils/ToastProvider";
import BottomSheet, { BottomSheetBackdrop, BottomSheetScrollView } from '@gorhom/bottom-sheet'
import { Portal } from '@gorhom/portal';
import * as connection from '../../utils/Connection'
import { translate } from '../../locales/i18n';

const CollectionActionSheet = ({ hideCallback, data, closeCallback }) => {
    const bottomRef = useRef(null);

    function goBack() {
        bottomRef?.current?.close();
        setTimeout(() => { closeCallback() }, 0);
    }

    function onPress(item) {
        item.onPressFun();
        setTimeout(() => { hideCallback() }, 700);

        if (connection.isConnectedFun()) {
            bottomRef?.current?.close();
        } else {
            let props = {
                type1: toastProvider.TOAST_ERROR,
                title1: translate("PLEASE_CONNECT")
            }
            toastProvider.show(props);
        }
    }

    const renderItem = useCallback(({ item }) => {
        return (
            item.isVisible &&
            <>
                <TouchableOpacity key={item} hitSlop={styles.hitSlop} activeOpacity={0.5} style={styles.tagTitle} onPress={() => onPress(item)}>
                    <CustomIcon style={item.isGrayedOut ? styles.tagOffline : styles.tagIcon} name={item.icon} />
                    <Text style={[CommonFontStyles.header3_regular, item.isGrayedOut ? styles.articleTitleOffline : styles.articleTitle]}>{item.title}</Text>
                </TouchableOpacity>
                <View style={styles.separator} />
            </>
        )
    }, []);

    return (
        <Portal>
            <BottomSheet
                ref={bottomRef}
                enableDynamicSizing
                enablePanDownToClose
                handleIndicatorStyle={{ display: 'none' }}
                onClose={() => goBack()}
                backdropComponent={(backdropProps) => (
                    <BottomSheetBackdrop {...backdropProps}
                        pressBehavior={"collapse"}
                        onPress={() => goBack()}
                        style={styles.backdropComponent}
                        opacity={0.5} appearsOnIndex={0} disappearsOnIndex={-1} />)}>
                <BottomSheetScrollView scrollEnabled={false} enableFooterMarginAdjustment>
                    <View style={[styles.popupMenu]}>
                        <FlatList
                            scrollEnabled={false}
                            bounces={false}
                            showsVerticalScrollIndicator={false}
                            data={data}
                            renderItem={renderItem}
                            keyExtractor={(item, index) => String(index)} />
                    </View>
                    <Toast config={toastProvider.toastConfig} position="bottom" visibilityTime={2000} />
                </BottomSheetScrollView>
            </BottomSheet>
        </Portal>
    )
};



CollectionActionSheet.propTypes = {
    hideCallback: PropTypes.func,
    refScreen: PropTypes.string,
};

export default CollectionActionSheet;