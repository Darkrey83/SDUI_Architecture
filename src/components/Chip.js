import React, { Component } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import PropTypes from 'prop-types';
import styles from '../styles/Chip';
import CustomIcons from './CustomIcon';
import { CommonFontStyles } from '../fonts';

export default class Chip extends Component {
    constructor(props) {
        super(props);
        this.state = {};
    }

    render() {
        return (
            <View key={this.props.chipTitle} style={this.props.rootStyle}>
                <TouchableOpacity activeOpacity={0.5} onPress={this.props.removeCallback} style={styles.chipItem}>
                    <Text style={[CommonFontStyles.body1, styles.chipItemText]}>{this.props.chipTitle}</Text>
                    <View style={styles.chipItemIconContainer}>
                        <CustomIcons style={styles.chipItemIcon} name="icon-cross-circle-fill" />
                    </View>
                </TouchableOpacity>
            </View>
        );
    }
}

Chip.propTypes = {
    rootStyle: PropTypes.any,
    chipTitle: PropTypes.string,
    removeCallback: PropTypes.func
};
