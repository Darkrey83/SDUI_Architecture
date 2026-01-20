import { View, Text, KeyboardAvoidingView } from 'react-native'
import React, { useEffect, useState } from 'react'
import ReactNativeModal from 'react-native-modal'
import { moderateScale } from '../../utils/Scaling'
import CustomIcon from '../CustomIcon'
import PropTypes from 'prop-types';
import AppButton from '../UtilsButton/AppButton'
import styles from './styles'
import { translate } from '../../locales/i18n'
import TextBox from '../TextBox/index'
import config from '../../config/config'
import { CommonFontStyles } from '../../fonts'
import HideKeyboard from '../../utils/HideKeyboard'
import EStyleSheet from 'react-native-extended-stylesheet'

const AddEditDeleteCollection = ({ collectionList, title, collectionName, inputTextCallback, hideCallback, closeCallback, initialValue, rightButtonCallback, placeholder }) => {
    const [disableAddBtn, setDisableAddBtn] = useState(initialValue ? false : true);
    const [addButtonColor, setAddButtonColor] = useState(initialValue ? EStyleSheet.value('$primary') : EStyleSheet.value('$skyBlue'));
    const [error, setError] = useState(false);
    const [errorTxt, setErrorTxt] = useState('');

    useEffect(() => {
        setError(config.collectionRegex.test(initialValue) ? false : true);
        setDisableAddBtn(config.collectionRegex.test(initialValue) ? false : true)
        setAddButtonColor(config.collectionRegex.test(initialValue) ? EStyleSheet.value('$primary') : EStyleSheet.value('$skyBlue'));
    }, []);

    const handleTextChange = (inputText) => {
        if (inputText?.length > 0) {
            if (!config.collectionRegex.test(inputText.trim())) {
                setError(true)
                setDisableAddBtn(true);
                setAddButtonColor(EStyleSheet.value('$skyBlue'));
            } else {
                var flagCollection = false;
                for (var i = 0; i < collectionList?.length; i++) {
                    if (collectionList[i].title.toLowerCase() == inputText.trim().toLowerCase()) {
                        flagCollection = true;
                    }
                }
                if (inputText.trim().toLowerCase() == translate("FAVORITE_ARTICLES").toLowerCase()) {
                    flagCollection = true;
                }
                if (flagCollection) {
                    setError(true);
                    setDisableAddBtn(true);
                    setAddButtonColor(EStyleSheet.value('$skyBlue'));
                    setErrorTxt(translate("NC_EXIST"));
                } else {
                    setDisableAddBtn(false);
                    setAddButtonColor(EStyleSheet.value('$primary'));
                    setError(false)
                }
            }
        } else {
            setDisableAddBtn(true);
            setAddButtonColor(EStyleSheet.value('$skyBlue'))
            setError(false)
        }
    };

    const renderTitleIcon = () => {
        let icon;
        if (title == translate("NC_TITLE")) {
            icon = "icon-collections-fill";
        } else if (title == translate("RENAME_COLLECTION")) {
            icon = "icon-edit-line";
        } else if (title == translate("DELETE_COLLECTION")) {
            icon = "icon-delete-line"
        }
        return icon;
    }
    return (
        <ReactNativeModal
            statusBarTranslucent={true}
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
                <KeyboardAvoidingView enabled behavior={Platform.OS === "android" ? 'padding' : "position"}>
                    <View style={styles.popupMenu}>
                        <View style={styles.rowCenter}>
                            <CustomIcon style={styles.icon} name={renderTitleIcon()} />
                            <Text style={[CommonFontStyles.subTitle1_bold, styles.headerTitle]}>{title}</Text>
                        </View>
                        <View style={styles.textBoxView}>
                            {
                                renderTitleIcon() == 'icon-delete-line' ?
                                    <>
                                        <Text style={[CommonFontStyles.subTitle2_medium, styles.hintTitle]}>{collectionName.title}</Text>
                                        <Text style={[CommonFontStyles.header1_bold, styles.title]}>{translate("DELETE_COLLECTION_DATA")}</Text>
                                    </>
                                    :
                                    <TextBox
                                        error={error}
                                        defaultValue={initialValue}
                                        maxLength={config.collectionMax}
                                        placeholder={placeholder}
                                        onSubmitEditing={() => rightButtonCallback()}
                                        autoCorrect={false}
                                        autoCapitalize={"sentences"}
                                        onChangeText={(text) => { inputTextCallback(text), handleTextChange(text) }} />
                            }
                        </View>
                        <View style={styles.errorView}>
                            {error ?
                                <Text style={[CommonFontStyles.body1, styles.errorTitle]}>{errorTxt ? errorTxt : translate("NC_VALIDATION")}</Text>
                                : null}
                        </View>

                        <View style={styles.bottomBtnView}>
                            {
                                renderTitleIcon() == 'icon-delete-line' ?
                                    <>
                                        <AppButton onPress={hideCallback} title={translate("NO")} textColor={EStyleSheet.value('$text6')} backgroundColor={EStyleSheet.value('$white')} width={moderateScale(125)} />
                                        <AppButton onPress={rightButtonCallback} title={translate("YES")} backgroundColor={EStyleSheet.value('$primary')} width={moderateScale(125)} />
                                    </>
                                    :
                                    <>
                                        <AppButton onPress={hideCallback} title={translate("CANCEL")} textColor={EStyleSheet.value('$text6')} backgroundColor={EStyleSheet.value('$white')} width={moderateScale(125)} />
                                        <AppButton disabled={disableAddBtn} onPress={rightButtonCallback} title={translate("SAVE")} backgroundColor={addButtonColor} width={moderateScale(125)} />
                                    </>
                            }
                        </View>
                    </View>
                </KeyboardAvoidingView>
            </HideKeyboard>
        </ ReactNativeModal>
    )
};

AddEditDeleteCollection.propTypes = {
    hideCallback: PropTypes.func,
    closeCallback: PropTypes.func,
    rightButtonCallback: PropTypes.func,
    inputTextCallback: PropTypes.func,
    placeholder: PropTypes.string,
    initialValue: PropTypes.string,
    title: PropTypes.string,
    error: PropTypes.string,
    collectionList: PropTypes.array,
};

export default AddEditDeleteCollection;