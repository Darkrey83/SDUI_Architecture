import { View, Text } from 'react-native'
import React from 'react'
import ReactNativeModal from 'react-native-modal'
import DeviceInfo from 'react-native-device-info'
import { moderateScale } from '../utils/Scaling'
import EStyleSheet from 'react-native-extended-stylesheet'
import PropTypes from 'prop-types';
import { CommonFontStyles } from '../fonts'

const NotificationMoreEmail = ({ moreEmails, isVisible, hideCallback }) => {
    return (
        <ReactNativeModal
            statusBarTranslucent={true}
            backdropOpacity={0.5}
            useNativeDriver={true}
            hideModalContentWhileAnimating={true}
            supportedOrientations={['portrait', 'landscape']}
            isVisible={isVisible}
            style={styles.popupMenuContainer}
            onModalHide={hideCallback}
            onBackdropPress={hideCallback}
            onBackButtonPress={hideCallback}
        >
            <View style={styles.popupMenu}>
                {/* <View style={styles.tagTitle}>
                    <CustomIcon style={styles.tagIcon} name="icon-tags" />
                    <Text style={[CommonFontStyles.subTitle1_bold, styles.articleTitle]}>{translate("TAGS")}</Text>
                </View> */}

                <View style={styles.row}>
                    {
                        moreEmails?.map((item, index) => {
                            return (
                                <View key={String(index)} style={styles.articleTagContainer} >
                                    <Text style={[CommonFontStyles.caption_01, styles.articleTag]}>{item}</Text>
                                </View>
                            )
                        })
                    }
                </View>
            </View>
        </ReactNativeModal>
    )
};

const styles = EStyleSheet.create({
    popupMenuContainer: {
        margin: 0,
        flex: 1,
        justifyContent: "flex-end",
    },
    popupMenu: {
        backgroundColor: "$white",
        flex: 0,
        paddingBottom: DeviceInfo.hasNotch() || DeviceInfo.hasDynamicIsland() ? moderateScale(40) : moderateScale(30),
        borderTopLeftRadius: moderateScale(20),
        borderTopRightRadius: moderateScale(20),
        paddingHorizontal: moderateScale(16),
        paddingTop: moderateScale(16),
    },
    icon: {
        color: "$iconOther",
        padding: moderateScale(4),
        fontSize: moderateScale(12, 0.3)
    },
    hitSlop: {
        bottom: 12, right: 12, top: 12, left: 12
    },
    tagIcon: {
        color: "$primary",
        padding: moderateScale(4),
        fontSize: moderateScale(15, 0.3)
    },
    articleTitle: {
        marginHorizontal: moderateScale(8),
        color: "$text4",
    },
    tagTitle: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: moderateScale(15),
        marginBottom: moderateScale(20),
    },
    row: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        alignItems: 'flex-start'
    },
    articleTagContainer: {
        backgroundColor: "$bg03",
        justifyContent: "center",
        borderRadius: moderateScale(22),
        marginHorizontal: moderateScale(2),
        marginVertical: moderateScale(4),
    },
    tagView: {
        flex: 1,
        flexDirection: 'row',
        marginHorizontal: moderateScale(12),
        marginVertical: moderateScale(16)
    },
    articleAddTagContainer: {
        borderColor: "$primary",
        borderWidth: moderateScale(1),
        justifyContent: "center",
        borderRadius: moderateScale(22),
        marginHorizontal: moderateScale(2),
        marginVertical: moderateScale(4),
    },
    articleTag: {
        color: "$text5",
        paddingHorizontal: moderateScale(8),
        paddingVertical: moderateScale(6)
    },
    articleAddTagSubContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: moderateScale(6),
        paddingVertical: moderateScale(6)
    },
    articleAddTag: {
        color: "$primary",
    },
    articleAddTagIcon: {
        color: "$primary",
        marginRight: moderateScale(2)
    },
})

NotificationMoreEmail.propTypes = {
    hideCallback: PropTypes.func,
    moreEmails: PropTypes.array,
    isVisible: PropTypes.bool
};

export default React.memo(NotificationMoreEmail);