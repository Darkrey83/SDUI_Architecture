import { View, Text, FlatList, TouchableOpacity } from 'react-native'
import React from 'react'
import ReactNativeModal from 'react-native-modal'
import CustomIcon from '../CustomIcon'
import PropTypes from 'prop-types';
import styles from './styles'
import FastImage from 'react-native-fast-image'
import { CommonFontStyles } from '../../fonts';
import { moderateScale } from '../../utils/Scaling';
import Lottie from 'lottie-react-native';
import imageJson from '../../config/imageJson';

const MultiUrl = ({ closeCallback, articleItem, multiUrlsList, isSDUI }) => {
    const imageurl = isSDUI ? articleItem.imgURL : articleItem.image;
    const renderItem = ({ item }) => {
        return (
            <TouchableOpacity hitSlop={styles.hitSlop} activeOpacity={0.5} style={styles.rowCenter} onPress={item.onPressFun}>
                <View style={styles.flex}>
                    <Text style={[CommonFontStyles.header3_regular, styles.urlTitle]}>{item.title}</Text>
                </View>
                <CustomIcon style={styles.icon} size={moderateScale(16)} name="icon-link-line" />
            </TouchableOpacity>
        )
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
            onModalHide={closeCallback}
            onBackdropPress={closeCallback}
            onBackButtonPress={closeCallback}
        >
            <View style={styles.popupMenu}>
                <View style={styles.subContainer}>
                    {
                        articleItem?.isLottieEnabled ?
                            <View style={styles.contentRemoteImage}>
                                <Lottie style={styles.contentRemoteImageLottie} source={{ uri: imageurl }} autoPlay loop />
                            </View>
                            :
                            <FastImage
                                defaultSource={imageJson["imageRectangleVertical" + articleItem.randomNumber]}
                                style={styles.contentRemoteImage}
                                source={(typeof (imageurl) == "string") ? { uri: imageurl } : imageJson["imageRectangleVertical" + articleItem.randomNumber]}
                                resizeMode={FastImage.resizeMode.stretch}
                            />
                    }
                    <Text style={[CommonFontStyles.header1_bold, styles.headerTitle]}>{articleItem.title}</Text>
                </View>
                <FlatList
                    data={multiUrlsList}
                    renderItem={renderItem}
                    ItemSeparatorComponent={() => <View style={styles.separator} />}
                    contentContainerStyle={styles.padding}
                    keyExtractor={(item) => item.title}
                />
            </View>
        </ReactNativeModal>
    )
};


MultiUrl.propTypes = {
    rightButtonCallback: PropTypes.func,
    closeCallback: PropTypes.func,
    articleItem: PropTypes.any,
    openContent: PropTypes.func,
    multiUrlsList: PropTypes.array,
    onPressFun: PropTypes.func,
};

export default MultiUrl;