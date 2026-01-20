import { View, Text, Platform } from 'react-native'
import React from 'react'
import { moderateScale } from '../utils/Scaling'
import EStyleSheet from 'react-native-extended-stylesheet'
import { CommonFontStyles } from '../fonts';
import { translate } from '../locales/i18n';
import CustomIcon from './CustomIcon';
import ReactNativeModal from 'react-native-modal';
import { isTablet } from 'react-native-device-info';

const FavJournalArticleAlert = ({ closeCallback, isVisible }) => {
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
            onBackdropPress={closeCallback}>
            <View style={[styles.popupMenu]}>
                <View style={styles.rowCenter}>
                    <CustomIcon style={styles.icon} name={"icon-article-alert-line"} />
                    <Text style={[CommonFontStyles.header1_bold, styles.headerTitle]}>{translate('SUBSCRIBE_TO_ARTICLE_UPDATES')}</Text>
                </View>
                <Text style={[CommonFontStyles.header2_semiBold, styles.subTitle]}>{translate('SUBSCRIBE_TO_ARTICLE_UPDATES_DESC')}</Text>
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

export default FavJournalArticleAlert;
