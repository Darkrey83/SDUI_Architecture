import React, { Component } from 'react';
import { View, Text, TextInput, TouchableOpacity, Alert, Button, StyleSheet, StatusBar } from 'react-native';
import EStyleSheet from 'react-native-extended-stylesheet';
import Modal from 'react-native-modal';
import styles from '../styles/RadioAlert';
import PropTypes from 'prop-types';
import RadioButton from 'radio-button-react-native';
import { CommonFontStyles } from '../fonts';
import CustomIcon from './CustomIcon';
import AppButton from './UtilsButton/AppButton';
import { moderateScale } from '../utils/Scaling';

var itemList, cloneIt, initSelectedItemTitle = null;

export default class RadioAlert extends Component {
    constructor(props) {
        super(props);
        itemList = props.data;
        cloneIt = null;
        this.state = { itemList: itemList, isAnyItemSelected: false }
        this.getInititalSelectedItem();
    }

    getInititalSelectedItem() {
        for (var i = 0; i < itemList.length; i++) {
            if (itemList[i].selected) {
                initSelectedItemTitle = itemList[i].title;
            }
        }
    }

    selectItem(item) {
        for (var i = 0; i < this.props.data.length; i++) {
            this.props.data[i].temp = "";
            this.props.data[i].selected = false;
        }
        item.temp = item.title;
        item.selected = true;
        cloneIt = item;
        let aIsAnyItemSelected = (item.title != initSelectedItemTitle);
        this.setState({ itemList: itemList, isAnyItemSelected: aIsAnyItemSelected });
    }

    getSelectedItem() {
        this.props.rightButtonCallback(cloneIt);
    }

    render() {
        return (
            <Modal
                statusBarTranslucent
                animationIn="slideInUp"
                animationOut="slideOutDown"
                isVisible={this.props.isVisible}
                supportedOrientations={['portrait', 'landscape']}
                style={styles.mainContent}
                useNativeDriver={true}
                backdropOpacity={0.5}
                hideModalContentWhileAnimating={true}>
                <View style={styles.alertContainer}>
                    <View>
                        <Text style={[CommonFontStyles.header1_bold, styles.title]}>{this.props.title}</Text>
                        {this.props.subTitle &&
                            <Text style={[CommonFontStyles.subTitle2_medium, styles.subTitle, this.props.title && { marginTop: 10 }]}>{this.props.subTitle}</Text>
                        }
                    </View>
                    <View >
                        {this.props.data.map((item, key) =>
                        (
                            <View key={item.title} style={styles.radioItemView}>
                                <TouchableOpacity activeOpacity={0.5} onPress={() => { this.selectItem(item) }} style={styles.radioItemContainer}>
                                    <RadioButton
                                        outerCircleSize={moderateScale(18)}
                                        innerCircleSize={moderateScale(9)}
                                        innerCircleColor={EStyleSheet.value("$primary")}
                                        outerCircleColor={item.selected ? EStyleSheet.value("$primary") : EStyleSheet.value("$stroke2")}
                                        currentValue={item.temp}
                                        value={item.title}
                                        onPress={() => { this.selectItem(item) }} />
                                    <Text style={[CommonFontStyles.header3_regular, styles.radioItemText]}>{item.displayTitle}</Text>
                                </TouchableOpacity>
                            </View>
                        ))
                        }
                    </View>
                    <View style={styles.buttonContainer}>
                        <AppButton onPress={this.props.closeCallback} title={this.props.leftButtonText} textColor={EStyleSheet.value('$text6')} backgroundColor={EStyleSheet.value('$white')} width={moderateScale(125)} />
                        <AppButton disabled={!this.state.isAnyItemSelected} onPress={() => this.getSelectedItem()} backgroundColor={!this.state.isAnyItemSelected && EStyleSheet.value('$stroke2')} title={this.props.rightButtonText} width={moderateScale(125)} />
                    </View>
                </View>
            </Modal>
        );
    }
}

RadioAlert.propTypes = {
    isVisible: PropTypes.any,
    title: PropTypes.string,
    leftButtonText: PropTypes.string,
    rightButtonText: PropTypes.string,
    closeCallback: PropTypes.func,
    rightButtonCallback: PropTypes.func
};