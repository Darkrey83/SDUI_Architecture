import { View, Text, Platform } from 'react-native'
import React from 'react'
import { moderateScale } from '../utils/Scaling'
import EStyleSheet from 'react-native-extended-stylesheet'
import { CommonFontStyles } from '../fonts';
import { isTablet } from 'react-native-device-info';
import * as MyOrderUtils from '../utils/MyOrderUtils';
import ReactNativeModal from 'react-native-modal';

const OrderIntendedInfo = ({ closeCallback, orderDetailItem, isVisible }) => {
    let intendedid = orderDetailItem?.intendedUseId;
    const filteredItem = MyOrderUtils.intendedUseIdList()?.find(item => item.id === intendedid);

    return (
        <ReactNativeModal
            statusBarTranslucent
            backdropOpacity={0.5}
            useNativeDriver={true}
            hideModalContentWhileAnimating={true}
            supportedOrientations={['portrait', 'landscape']}
            isVisible={isVisible}
            style={styles.popupMenuContainer}
            onModalHide={() => closeCallback(orderDetailItem)}
            onBackButtonPress={() => closeCallback(orderDetailItem)}
            onBackdropPress={() => closeCallback(orderDetailItem)}>
            <View style={[styles.popupMenu]}>
                <View style={styles.rowCenter}>
                    <Text style={[CommonFontStyles.header1_bold, styles.headerTitle]}>{filteredItem?.title}</Text>
                </View>
                <Text style={[CommonFontStyles.header2_semiBold, styles.subTitle]}>{filteredItem?.onSelectedDescription}</Text>
            </View>
        </ReactNativeModal>
    );
};

const styles = EStyleSheet.create({
    popupMenu: {
        backgroundColor: "$white",
        flex: 0,
        borderTopLeftRadius: moderateScale(12),
        borderTopRightRadius: moderateScale(12),
        paddingHorizontal: moderateScale(16),
        paddingBottom: isTablet() ? moderateScale(10) : Platform.OS === 'ios' ? moderateScale(20) : moderateScale(8),
        paddingTop: moderateScale(20)
    },
    backdropComponent: {
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%'
    },
    popupMenuContainer: {
        margin: 0,
        flex: 1,
        justifyContent: "flex-end",
    },
    rowCenter: {
        flexDirection: 'row',
        alignItems: 'center'
    },
    headerTitle: {
        color: "$text4",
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
    }
})

export default OrderIntendedInfo;
