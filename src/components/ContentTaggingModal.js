import React, { useRef } from 'react'
import { View, Text, Platform, FlatList } from 'react-native'
import CustomIcon from './CustomIcon';
import { CommonFontStyles } from '../fonts';
import { translate } from '../locales/i18n';
import EStyleSheet from 'react-native-extended-stylesheet';
import BottomSheetModal, { BottomSheetBackdrop, BottomSheetScrollView } from '@gorhom/bottom-sheet'
import { Portal } from '@gorhom/portal';
import { moderateScale } from '../utils/Scaling';
import { isTablet } from 'react-native-device-info';

const ContentTaggingModal = ({ closeCallback, item }) => {
    const bottomRef = useRef(null);
    const { instituteTag } = item;
    // console.log('structuredTag', structuredTag, "===", simpleTag);

    function goBack() {
        bottomRef?.current?.close();
        setTimeout(() => {
            closeCallback();
        }, 100);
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
                    <View style={styles.mainContainer}>
                        <View style={styles.subAlertContainer}>
                            <View style={styles.rowCenter}>
                                <CustomIcon style={styles.icon} name={"icon-tags"} />
                                <Text style={[CommonFontStyles.header1_bold, styles.headerTitle]}>{translate('TAGS')}</Text>
                            </View>
                            <View style={styles.seperator} />
                            {
                                instituteTag && instituteTag?.map((item, index) => {
                                    return (
                                        <Text key={index} style={[CommonFontStyles.subTitle1_bold, styles.subTitle]}>{item.name}</Text>
                                    )
                                })
                            }
                        </View>
                    </View>
                </BottomSheetScrollView>
            </BottomSheetModal>
        </Portal>
    )
}


const styles = EStyleSheet.create({
    mainContainer: {
        backgroundColor: "$white",
        borderTopRightRadius: moderateScale(12),
        borderTopLeftRadius: moderateScale(12),
        paddingBottom: isTablet() ? moderateScale(10) : Platform.OS === 'ios' ? moderateScale(40) : moderateScale(20),
    },
    rowCenter: {
        flexDirection: 'row',
        alignItems: 'center'
    },
    headerTitle: {
        color: "$text4",
        marginLeft: moderateScale(12),
    },
    subAlertContainer: {
        marginHorizontal: moderateScale(16)
    },
    subTitle: {
        color: "$text4",
        marginTop: moderateScale(16),
    },
    titleContainer: {
        flexDirection: "row",
        alignItems: "center",
        marginBottom: moderateScale(20),
        marginStart: moderateScale(6)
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
    seperator: {
        marginBottom: moderateScale(12)
    }
});
export default ContentTaggingModal;