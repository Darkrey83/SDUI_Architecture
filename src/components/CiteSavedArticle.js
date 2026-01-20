import { View, Text, useWindowDimensions } from 'react-native'
import React, { useRef } from 'react'
import CustomIcon from './CustomIcon'
import { CommonFontStyles } from '../fonts'
import Toast from "react-native-toast-message";
import * as toastProvider from "../utils/ToastProvider";
import BottomSheet, { BottomSheetBackdrop, BottomSheetScrollView } from '@gorhom/bottom-sheet'
import { Portal } from '@gorhom/portal';
import { translate } from '../locales/i18n';
import { isTablet } from 'react-native-device-info'
import { moderateScale } from '../utils/Scaling'
import EStyleSheet from 'react-native-extended-stylesheet'
import { Platform } from 'react-native'
import Citation from './Citation';

const CiteSavedArticle = ({ data, closeCallback }) => {
    const bottomRef = useRef(null);
    const { height } = useWindowDimensions()
    const snapPoints = height < 700 ? ['60%'] : ['50%']
    function goBack() {
        bottomRef?.current?.close();
        setTimeout(() => { closeCallback() }, 0);
    }

    return (
        <Portal>
            <BottomSheet
                ref={bottomRef}
                enableDynamicSizing={false}
                snapPoints={snapPoints}
                handleIndicatorStyle={styles.handleIndicatorStyle}
                onClose={() => goBack()}
                backdropComponent={(backdropProps) => (
                    <BottomSheetBackdrop {...backdropProps}
                        pressBehavior={"collapse"}
                        onPress={() => goBack()}
                        style={styles.backdropComponent}
                        opacity={0.5} appearsOnIndex={0} disappearsOnIndex={-1} />)}>
                <BottomSheetScrollView scrollEnabled={true} enableFooterMarginAdjustment>
                    <View style={[styles.rowCenter, { paddingHorizontal: moderateScale(16), }]}>
                        <CustomIcon style={styles.icon} name={"icon-cite-line"} />
                        <Text style={[CommonFontStyles.header1_bold, styles.headerTitle]}>{translate('CITE')}</Text>
                    </View>
                    <Citation DOI={data.doi} itemDetail={data} />
                </BottomSheetScrollView>
                <Toast config={toastProvider.toastConfig} position="bottom" visibilityTime={2000} />
            </BottomSheet>
        </Portal>
    )
};


const styles = EStyleSheet.create({
    rowCenter: {
        flexDirection: 'row',
        alignItems: 'center'
    },
    headerTitle: {
        color: "$text4",
        marginLeft: moderateScale(12),
    },
    subTitle: {
        marginBottom: moderateScale(24),
        color: "$text4",
        marginTop: moderateScale(8),
    },
    backdropComponent: {
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%'
    },
    icon: {
        color: "$primary",
        fontSize: moderateScale(18, 0.3)
    },
    handleIndicatorStyle: {
        display: 'none'
    },
    handleStyle: {
        padding: 0
    },
    popupMenu: {
        backgroundColor: "$white",
        flex: 0,
        borderTopLeftRadius: moderateScale(20),
        borderTopRightRadius: moderateScale(20),
        paddingHorizontal: moderateScale(16),
        paddingBottom: isTablet() ? moderateScale(10) : Platform.OS === 'ios' ? moderateScale(20) : moderateScale(8),
        paddingTop: moderateScale(8)
    },
    backdropComponent: {
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%'
    },
    row: {
        flexDirection: 'row'
    },
})

export default CiteSavedArticle;