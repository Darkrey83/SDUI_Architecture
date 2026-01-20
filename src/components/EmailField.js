import React, { Component } from 'react';
import { Dimensions, Text, TouchableOpacity, View } from 'react-native';
import { Selectize as ChildEmailField } from 'react-native-material-selectize';
import { moderateScale } from '../utils/Scaling';
import { translate } from '../locales/i18n';
import config from '../config/config';
import Chip from './Chip';
import AsyncStorage from '@react-native-async-storage/async-storage';
import EStyleSheet from 'react-native-extended-stylesheet';
import { CommonFontStyles } from '../fonts';

export default class EmailField extends Component {
    static defaultProps = {
        onChipClose: () => { },
        onSubmitEditing: () => { }
    };

    constructor(props) {
        super(props);
        this.state = {
            error: null
        };
        AsyncStorage.getItem("email").then((value) => {
            this.setState({ email: value });
        });
    }

    focus = () => {
        this._childEmailField.focus();
    };

    blur = () => {
        this._childEmailField.blur();
    };

    getSelectedEmails = () => this._childEmailField.getSelectedItems().result;

    isErrored = () => {
        return !!this.state.error;
    }

    validate = email => {
        const { onSubmitEditing } = this.props;

        if (email === '' && this.getSelectedEmails().length ||
            config.emailRegex.test(email.trim())) {
            if (email == this.state.email) {
                this.setState({ error: translate("SELF_EMAIL") });
                onSubmitEditing(false);
                return false;
            } else {
                this.setState({ error: null });
                onSubmitEditing(true);
            }
        } else {
            if (email) {
                this.setState({ error: translate("EMAIL_NOT_VALID") });
                onSubmitEditing(false);
                return false;
            } else {
                this.setState({ error: translate("EMAIL_EMPTY") });
                onSubmitEditing(false);
                return false;
            }
        }
    };

    onSubmitEditing = email => {
        return this.validate(email);
    };

    onChipClose = onClose => {
        const { onChipClose } = this.props;
        const { error } = this.state;

        onChipClose(!error && this.getSelectedEmails().length > 1);
        onClose();
    }

    render() {
        const { items } = this.props;
        const { error } = this.state;

        return (
            <ChildEmailField
                ref={c => this._childEmailField = c}
                chipStyle={styles.chip}
                chipIconStyle={styles.chipIcon}
                error={error}
                itemId="email"
                items={items}
                inputContainerStyle={styles.inputContainerStyle}
                containerStyle={styles.containerStyle}
                listStyle={styles.list}
                tintColor={EStyleSheet.value('$primary')}
                textInputProps={{
                    onSubmitEditing: this.onSubmitEditing,
                    onBlur: () => this._childEmailField.submit(),
                    placeholder: translate("SHARE_EMAIL_ARTICLE"),
                    style: styles.placeholder,
                    keyboardType: 'email-address'
                }}
                renderRow={(id, onPress, item) => (
                    <TouchableOpacity
                        activeOpacity={0.6}
                        key={id}
                        onPress={onPress}
                        style={styles.listRow}>
                        <View style={styles.listWrapper}>
                            <Text style={[CommonFontStyles.subTitle2_medium, styles.listEmailText]}>{id}</Text>
                        </View>
                    </TouchableOpacity>
                )}
                renderChip={(id, onClose, item, style, iconStyle) => (
                    <Chip
                        rootStyle={styles.chipContainer}
                        chipTitle={id}
                        removeCallback={() => this.onChipClose(onClose)}
                    />
                )}
            />
        );
    }
}

const styles = EStyleSheet.create({
    inputContainerStyle: {
        backgroundColor: "$bg02",
        borderRadius: moderateScale(4),
        borderColor: "$bg04",
        borderWidth: moderateScale(1),
        padding: moderateScale(12)
    },
    containerStyle: {
        zIndex: 1,
    },
    chip: {
        paddingRight: 2
    },
    chipIcon: {
        height: moderateScale(24, 0.3),
        width: moderateScale(24, 0.3),
    },
    list: {
        backgroundColor: '$white',
        position: 'absolute',
        width: "100%",
        maxHeight: Dimensions.get('screen').height / 3.5,
    },
    listRow: {
        flex: 1,
        paddingVertical: moderateScale(10),
        paddingHorizontal: moderateScale(12),
    },
    listWrapper: {
        flexDirection: 'row'
    },
    listEmailText: {
        color: '$text1',
    },

    chipContainer: {
        marginBottom: moderateScale(3, 0.3),
    },
    placeholder: {
        ...CommonFontStyles.subTitle2_medium,
    }
});