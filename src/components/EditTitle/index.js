import { View, Text, Platform, KeyboardAvoidingView } from 'react-native'
import React, { useState } from 'react'
import ReactNativeModal from 'react-native-modal'
import { moderateScale } from '../../utils/Scaling'
import CustomIcon from '../CustomIcon'
import PropTypes from 'prop-types';
import AppButton from '../UtilsButton/AppButton'
import styles from './styles'
import { translate } from '../../locales/i18n'
import TextBox from '../TextBox/index'
import config from '../../config/config'
import HideKeyboard from '../../utils/HideKeyboard'
import { CommonFontStyles } from '../../fonts'
import EStyleSheet from 'react-native-extended-stylesheet'

const EditTitle = ({ inputTextCallback, hideCallback, closeCallback, initialValue, rightButtonCallback }) => {
    const [disableAddBtn, setDisableAddBtn] = useState(initialValue ? false : true);
    const [addButtonColor, setAddButtonColor] = useState(initialValue ? EStyleSheet.value('$primary') : EStyleSheet.value('$skyBlue'));
    const [error, setError] = useState(false);

    const handleTextChange = (inputText) => {
        if (inputText?.length > 0) {
            if (!config.collectionRegex.test(inputText.trim())) {
                setError(true)
                setDisableAddBtn(true);
                setAddButtonColor(EStyleSheet.value('$skyBlue'));
            } else {
                setDisableAddBtn(false);
                setAddButtonColor(EStyleSheet.value('$primary'));
                setError(false)
            }
        } else {
            setDisableAddBtn(true);
            setAddButtonColor(EStyleSheet.value('$skyBlue'))
            setError(false)
        }
    };

    return (
        <ReactNativeModal
            backdropOpacity={0.5}
            useNativeDriver={true}
            hideModalContentWhileAnimating={true}
            supportedOrientations={['portrait', 'landscape']}
            isVisible={true}
            style={styles.popupMenuContainer}
            onModalHide={hideCallback}
            onBackButtonPress={closeCallback}
            onBackdropPress={closeCallback}>
            <HideKeyboard>
                <KeyboardAvoidingView enabled behavior={Platform.OS === "android" ? undefined : "position"}>
                    <View style={styles.popupMenu}>
                        <View style={styles.rowCenter}>
                            <CustomIcon style={styles.icon} name="icon-edit-line" />
                            <Text style={[CommonFontStyles.subTitle1_bold, styles.headerTitle]}>{translate("EDIT_TITLE")}</Text>
                        </View>
                        <View style={styles.textBoxView}>
                            <TextBox
                                error={error}
                                defaultValue={initialValue}
                                maxLength={config.articleTitleMax}
                                placeholder={translate("ARTICLE_RENAME_DATA")}
                                onSubmitEditing={() => rightButtonCallback()}
                                autoCorrect={false}
                                autoCapitalize={"sentences"}
                                onChangeText={(text) => { inputTextCallback(text), handleTextChange(text) }} />
                            <View style={styles.errorView}>
                                {error ?
                                    <Text style={[CommonFontStyles.body1, styles.errorTitle]}>{translate("NC_VALIDATION")}</Text>
                                    : null}
                            </View>
                        </View>
                        <View style={styles.bottomBtnView}>
                            <AppButton onPress={hideCallback} title={translate("CANCEL")} textColor={EStyleSheet.value('$text6')} backgroundColor={EStyleSheet.value('$white')} width={moderateScale(125)} />
                            <AppButton disabled={disableAddBtn} onPress={rightButtonCallback} title={translate("SAVE")} backgroundColor={addButtonColor} width={moderateScale(125)} />
                        </View>
                    </View>
                </KeyboardAvoidingView>
            </HideKeyboard>
        </ ReactNativeModal>
    )
};

EditTitle.propTypes = {
    hideCallback: PropTypes.func,
    closeCallback: PropTypes.func,
    rightButtonCallback: PropTypes.func,
    inputTextCallback: PropTypes.func,
};

export default React.memo(EditTitle);