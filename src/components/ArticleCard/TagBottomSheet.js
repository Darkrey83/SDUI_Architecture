import { View, Text, TouchableOpacity } from 'react-native'
import React, { useRef } from 'react'
import DeviceInfo from 'react-native-device-info'
import { moderateScale } from '../../utils/Scaling'
import EStyleSheet from 'react-native-extended-stylesheet'
import CustomIcon from '../CustomIcon'
import PropTypes from 'prop-types';
import { translate } from '../../locales/i18n';
import { CommonFontStyles } from '../../fonts'
import BottomSheet, { BottomSheetBackdrop, BottomSheetScrollView } from '@gorhom/bottom-sheet'
import { Portal } from '@gorhom/portal';

const TagBottomSheet = ({ articleItem, tagList, hideCallback, navigation, addTagPress }) => {
    const bottomRef = useRef(null);
    function goBack() {
        bottomRef?.current?.close();
    }

    return (
        <Portal>
            <BottomSheet
                ref={bottomRef}
                enableDynamicSizing
                enablePanDownToClose
                handleIndicatorStyle={styles.handleIndicatorStyle}
                onClose={() => hideCallback()}
                backdropComponent={(backdropProps) => (
                    <BottomSheetBackdrop {...backdropProps}
                        pressBehavior={"collapse"}
                        onPress={() => goBack()}
                        style={styles.backdropComponent}
                        opacity={0.5} appearsOnIndex={0} disappearsOnIndex={-1} />)}>
                <BottomSheetScrollView scrollEnabled={false} enableFooterMarginAdjustment>
                    <View style={styles.popupMenu}>
                        <View style={styles.tagTitle}>
                            <CustomIcon style={styles.tagIcon} name="icon-tags" />
                            <Text style={[CommonFontStyles.subTitle1_bold, styles.articleTitle]}>{translate("TAGS")}</Text>
                        </View>

                        <View style={styles.row}>
                            {
                                tagList?.map((item, index) => {
                                    return (
                                        <View key={String(index)} style={styles.articleTagContainer} >
                                            <Text style={[CommonFontStyles.caption_01, styles.articleTag]}>{item}</Text>
                                        </View>
                                    )
                                })
                            }
                            <TouchableOpacity activeOpacity={0.5} onPress={() => addTagPress(articleItem, navigation)} style={styles.articleAddTagContainer}>
                                <View style={styles.articleAddTagSubContainer}>
                                    <CustomIcon size={moderateScale(10, 0.3)} style={styles.articleAddTagIcon} name={"icon-add-tag"} />
                                    <Text style={[CommonFontStyles.caption_01, styles.articleAddTag]}>{translate("TAG")}</Text>
                                </View>
                            </TouchableOpacity>
                        </View>
                    </View>
                </BottomSheetScrollView>
            </BottomSheet>
        </Portal>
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
        paddingBottom: DeviceInfo.hasNotch() || DeviceInfo.hasDynamicIsland() ? moderateScale(25) : moderateScale(30),
        borderTopLeftRadius: moderateScale(20),
        borderTopRightRadius: moderateScale(20),
        paddingHorizontal: moderateScale(16),
    },
    backdropComponent: {
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%'
    },
    handleIndicatorStyle: {
        display: 'none'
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
        fontSize: moderateScale(15, .3),
        marginHorizontal: moderateScale(8),
        color: "$text4",
    },
    tagTitle: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: moderateScale(16),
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
        textAlign: 'center',
        color: "$text5",
        paddingHorizontal: moderateScale(12),
        paddingVertical: moderateScale(9),
        fontSize: moderateScale(12, .3)
    },
    articleAddTagSubContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: moderateScale(12),
        paddingVertical: moderateScale(7)
    },
    articleAddTag: {
        color: "$primary",
        fontSize: moderateScale(12, .3)
    },
    articleAddTagIcon: {
        color: "$primary",
        marginRight: moderateScale(2)
    },
})

TagBottomSheet.propTypes = {
    hideCallback: PropTypes.func,
    tagList: PropTypes.array,
    addTagPress: PropTypes.func,
};

export default React.memo(TagBottomSheet);