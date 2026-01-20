import React from 'react';
import { View, Text, BackHandler } from 'react-native';
import PropTypes from 'prop-types';
import Modal from 'react-native-modal';
import { moderateScale } from '../utils/Scaling';
import { translate } from '../locales/i18n';

export default class JailBreakModal extends React.PureComponent {

    exitApp() {
        BackHandler.exitApp()
    }

    render() {
        data = this.props
        return (
            <Modal
                animationIn="zoomIn"
                animationOut="zoomOut"
                isVisible={data.isJailBreak}
                supportedOrientations={['portrait']}
                useNativeDriver={true}
                hideModalContentWhileAnimating={true}
                style={{ margin: 0 }}
            >
                <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.6)' }}>
                    <Text style={{ color: "white", fontSize: moderateScale(18, 0.3), fontWeight: 'bold', padding: 6 }}>{translate("DEVICE_COMPLIANT_TITLE")}</Text>
                    <Text style={{ textAlign: 'center', color: "white", fontSize: moderateScale(16, 0.3), paddingHorizontal: moderateScale(40, 0.3) }}>{translate("DEVICE_COMPLIANT_DESC")}</Text>
                </View>
            </Modal>
        )
    }
}

JailBreakModal.propTypes = {
    isJailBreak: PropTypes.bool,
};






