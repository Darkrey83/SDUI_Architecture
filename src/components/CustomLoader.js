import React, { Component } from 'react';
import { View, Text } from 'react-native';
import Modal from 'react-native-modal';
import styles from '../styles/CustomLoader';
import PropTypes from 'prop-types';
import * as Progress from 'react-native-progress';

export default class CustomLoader extends Component {
    constructor(props) {
        super(props);
    }

    render() {
        return (
            <View>
                <Modal
                    avoidKeyboard={true}
                    animationIn="zoomIn"
                    animationOut="zoomOut"
                    isVisible={this.props.isVisible}
                    supportedOrientations={['portrait', 'landscape']}
                    useNativeDriver={true}
                    hideModalContentWhileAnimating={true}
                    style={styles.mainContent}
                    onModalHide={this.props.hideCallback}
                >
                    <View style={[styles.loaderContainer, { width: this.props.swidth * 0.80 }]}>
                        <View style={styles.subLoaderContainer}>
                            <Progress.CircleSnail color={'rgb(67,177,226)'} size={30} />
                            <Text style={styles.title}>{this.props.title}</Text>
                            <Text style={styles.subTitle}>{this.props.subTitle}</Text>
                        </View>
                    </View>
                </Modal>
            </View>
        );
    }
}

CustomLoader.propTypes = {
    isVisible: PropTypes.any
};