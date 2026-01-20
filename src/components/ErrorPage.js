import { View, Text, Platform } from 'react-native'
import React from 'react'
import { moderateScale } from '../utils/Scaling'
import EStyleSheet from 'react-native-extended-stylesheet'
import { CommonFontStyles } from '../fonts';
import { translate } from '../locales/i18n';
import CustomIcon from './CustomIcon';
import ReactNativeModal from 'react-native-modal';
import { isTablet } from 'react-native-device-info';
import EmptyScreen from './EmptyScreen';
import imageJson from '../config/imageJson';


export default function ErrorPage({ isVisible, closeCallback }) {
    return (
        <ReactNativeModal
            statusBarTranslucent
            backdropOpacity={0.5}
            useNativeDriver={true}
            hideModalContentWhileAnimating={true}
            supportedOrientations={['portrait', 'landscape']}
            isVisible={isVisible}
            style={styles.popupMenuContainer}
            onModalHide={closeCallback}
            onBackButtonPress={closeCallback}
            onBackdropPress={closeCallback}
        >
            <View style={[styles.popupMenu]}>
                <EmptyScreen
                    shouldCenter={true}
                    imagePath={imageJson.error_img}
                    Title={translate("ERROR_MSG")}
                    Text={translate("ERROR_DESC")}
                    isButton={true}
                    buttonText={translate("BACK_HOME")}
                    buttonCallback={closeCallback}
                />
            </View>
        </ReactNativeModal>
    )
}

const styles = EStyleSheet.create({
    popupMenu: {
        backgroundColor: "$white",
        flex: 1,
        justifyContent: "center",
        borderTopLeftRadius: moderateScale(12),
        borderTopRightRadius: moderateScale(12),
        paddingHorizontal: moderateScale(16),
        paddingBottom: isTablet() ? moderateScale(10) : Platform.OS === 'ios' ? moderateScale(20) : moderateScale(8),
        paddingTop: moderateScale(20)
    },
    popupMenuContainer: {
        margin: 0,
        flex: 1,
        justifyContent: "center",
    },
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
    }
})