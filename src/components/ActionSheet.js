import React from 'react';
import { Animated, View, Text, ScrollView } from 'react-native';
import Modal from 'react-native-modal';
import PropTypes from 'prop-types';
import { translate } from '../locales/i18n';
import BottomListItemLine from './BottomListItemLine';
import { moderateScale } from '../utils/Scaling';
import { CommonFontStyles } from '../fonts';
import EStyleSheet from 'react-native-extended-stylesheet';
import { isIphoneX } from '../components/IPhoneXHelper';

const ActionSheet = ({
    isVisible,
    data,
    closeCallback,
    hideCallback,
    modalWidth,
    modalHeight,
    regDomainPresent
}) => {
    return (
        <Modal
            backdropOpacity={0.5}
            isVisible={isVisible}
            useNativeDriver={true}
            hideModalContentWhileAnimating={true}
            supportedOrientations={['portrait', 'landscape']}
            style={styles.mainContainer}
            onModalHide={hideCallback}
            onBackButtonPress={closeCallback}
            onBackdropPress={closeCallback}>
            <Animated.View style={[styles.modalContainer, { width: modalWidth }]}>
                {regDomainPresent && (
                    <View>
                        <Text style={[CommonFontStyles.subTitle1_bold, styles.modalItemTextTitle]}>
                            {translate("SF_EMAIL_REG_DOMAIN_ALLOWED")}
                        </Text>
                    </View>
                )}
                <ScrollView bounces={false} style={{ maxHeight: modalHeight }}>
                    {data && data.map((item, index) => (
                        <View key={index}>
                            {regDomainPresent && (
                                <View style={{ marginHorizontal: moderateScale(10) }}>
                                    <BottomListItemLine text={item} />
                                </View>
                            )}
                        </View>
                    ))}
                </ScrollView>
            </Animated.View>
        </Modal>
    );
};

const styles = EStyleSheet.create({
    mainContainer: {
        margin: 0,
        flex: 1,
        justifyContent: "flex-end",
        alignItems: "center"
    },
    modalContainer: {
        backgroundColor: "white",
        flex: 0,
        paddingTop: moderateScale(30),
        paddingBottom: isIphoneX() ? 34 : moderateScale(30),
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
    },
    modalItemTextTitle: {
        fontSize: moderateScale(16, .3),
        marginStart: moderateScale(16),
        color: "$text4",
        marginBottom: moderateScale(16),
    },
});

ActionSheet.propTypes = {
    isVisible: PropTypes.bool,
    data: PropTypes.array,
    closeCallback: PropTypes.func,
    hideCallback: PropTypes.func,
    modalWidth: PropTypes.string,
    modalHeight: PropTypes.any,
    regDomainPresent: PropTypes.any
};
export default ActionSheet;