import React, { memo } from 'react';
import { View, Text, TouchableOpacity, Platform } from 'react-native';
import CustomIcons from '../CustomIcon';
import styles from './styles';
import PropTypes from 'prop-types';
import { translate } from '../../locales/i18n';
import TriangleCorner from '../../components/ArticleCard/TriangleCorner'
import { CommonFontStyles } from '../../fonts';
import imageJson from '../../config/imageJson';
import { moderateScale } from '../../utils/Scaling';
import * as varProvider from '../../utils/VarProvider';
import DeviceInfo from 'react-native-device-info';
import FastImage from 'react-native-fast-image';

const ArticleList = (props) => {
    const item = props.data;
    const randomNumber = props.randomNumber
    
    return (
        <TouchableOpacity key={item.id}
            activeOpacity={0.96}
            onPress={() => { props.openArticleView(item) }}
            onLongPress={() => { props.openModal(item, randomNumber) }}
            style={[(!item.readStatus) ? styles.articleItemCorner : styles.articleItem]}>
            {
                (!item.readStatus)
                    ?
                    <TriangleCorner style={styles.triangleCorner} />
                    : null
            }
            <View>
                <View style={styles.articleCardImageContainer}>
                    <FastImage style={styles.articleCardImage} defaultSource={imageJson["imageRectangleVertical" + randomNumber]} source={typeof (item.image) == "string" ? { uri: item.image } : imageJson["imageRectangleVertical" + randomNumber]} resizeMode='cover' >
                        <View style={styles.pdfView} >
                            <Text style={[CommonFontStyles.caption_03, styles.itemType, { fontSize: moderateScale(6, 0.3), }]}>
                                {!item.isReadable && item.type === "HTML" ? translate("URL") : item.type}
                            </Text>
                        </View>
                    </FastImage>
                </View>
            </View>
            {
                varProvider.selectedCollectionName == translate("FAVOURITES") || props.shouldDisplayCollection == true ?
                    <View style={styles.flex}>
                        <View style={styles.subView}>
                            <View style={[styles.rowCenter, { flex: 0 }]}>
                                <CustomIcons size={moderateScale(10, 0.3)} style={styles.articleMoreIcon} name={item.collectionName === "General Collection" ? "icon-collections-line" : "icon-collection-folder-line"} />
                                <Text numberOfLines={1} style={[CommonFontStyles.caption_03, styles.colName, !item.pushType ? !DeviceInfo.isTablet() && styles.colNameSingle : { maxWidth: DeviceInfo.isTablet() ? moderateScale(200) : Platform.OS == 'android' ? (item.pushType.length > 5 ? moderateScale(80) : moderateScale(130)) : (item.pushType.length > 6 ? moderateScale(86) : moderateScale(130)) }]}>{item.collectionName?.toUpperCase()}</Text>
                            </View>
                            {
                                item.pushType ?
                                    <View style={styles.articleTagHeaderContainer}>
                                        <Text numberOfLines={1} style={[CommonFontStyles.caption_03, styles.articlePushType]}>{item.pushType}</Text>
                                    </View>
                                    : null}
                            <View style={styles.flexRowEnd}>
                                <TouchableOpacity activeOpacity={0.5} hitSlop={styles.hitSlop} onPress={() => { props.openTagModal(item) }}>
                                    <CustomIcons size={moderateScale(16)} style={styles.articleMoreIcon} name="icon-tags" />
                                </TouchableOpacity>
                                <TouchableOpacity activeOpacity={0.5} hitSlop={styles.hitSlop} style={styles.articleMoreIconContainer} onPress={() => { props.favoriteArticle(item) }}>
                                    <CustomIcons size={moderateScale(16)} style={item.isFavorite ? styles.articleLikeIcon : styles.articleDisLikeIcon} name={item.isFavorite ? "icon-heart-fill" : "icon-heart-line"} />
                                </TouchableOpacity>
                                <TouchableOpacity activeOpacity={0.5} hitSlop={styles.hitSlop} style={styles.articleMoreIconContainer} onPress={() => { props.openModal(item, randomNumber) }}>
                                    <CustomIcons size={moderateScale(16)} style={styles.articleMoreIcon} name="icon-more-option-line" />
                                </TouchableOpacity>
                            </View>
                        </View>
                        <View style={styles.bottomView}>
                            <Text numberOfLines={2} ellipsizeMode="tail" style={[CommonFontStyles.body1, styles.articleTitle, !item.readStatus && { fontWeight: 'bold' }]}>{item.title}</Text>
                            <View style={styles.rowCenterSpace}>
                                <Text numberOfLines={1} style={[CommonFontStyles.caption_01, styles.articleHostname, { maxWidth: "60%" }]}>{item.hostname}</Text>
                                <View style={styles.bulletPoint} />
                                <Text style={[CommonFontStyles.caption_01, styles.articleTimeAgo]}>{translate("TIME_AGO", { time: item.timeAgo })}</Text>
                            </View>
                        </View>
                    </View>
                    :
                    <View style={styles.flex}>
                        <View style={styles.rowSpace}>
                            <View style={styles.textTitleView}>
                                <View style={styles.rowCenter}>
                                    {
                                        item.pushType ?
                                            <View style={styles.articleWithoutFavTagHeaderContainer}>
                                                <Text numberOfLines={1} style={[CommonFontStyles.caption_01, styles.articleHostname]}>{item.pushType}</Text>
                                            </View>
                                            :
                                            <View style={styles.secondView}>
                                                <Text numberOfLines={2} ellipsizeMode="tail" style={[CommonFontStyles.body1, styles.articleTitle, !item.readStatus && { fontWeight: 'bold', }]}>{item.title}</Text>
                                                <View style={styles.rowCenterSpace}>
                                                    <Text numberOfLines={1} style={[CommonFontStyles.caption_01, styles.articleHostname, { maxWidth: "60%" }]}>{item.hostname}</Text>
                                                    <View style={styles.bulletPoint} />
                                                    <Text style={[CommonFontStyles.caption_01, styles.articleTimeAgo]}>{translate("TIME_AGO", { time: item.timeAgo })}</Text>
                                                </View>
                                            </View>
                                    }
                                </View>
                            </View>
                            <View style={styles.rowEnd}>
                                <TouchableOpacity activeOpacity={0.5} hitSlop={styles.hitSlop} onPress={() => { props.openTagModal(item) }}>
                                    <CustomIcons size={moderateScale(14)} style={styles.articleMoreIcon} name="icon-tags" />
                                </TouchableOpacity>
                                <TouchableOpacity activeOpacity={0.5} hitSlop={styles.hitSlop} style={styles.articleMoreIconContainer} onPress={() => { props.favoriteArticle(item) }}>
                                    <CustomIcons size={moderateScale(14)} style={item.isFavorite ? styles.articleLikeIcon : styles.articleDisLikeIcon} name={item.isFavorite ? "icon-heart-fill" : "icon-heart-line"} />
                                </TouchableOpacity>
                                <TouchableOpacity activeOpacity={0.5} hitSlop={styles.hitSlop} style={styles.articleMoreIconContainer} onPress={() => { props.openModal(item, randomNumber) }}>
                                    <CustomIcons size={moderateScale(14)} style={styles.articleMoreIcon} name="icon-more-option-line" />
                                </TouchableOpacity>
                            </View>
                        </View>
                        {
                            item.pushType &&
                            <View style={{ marginHorizontal: moderateScale(6), marginTop: moderateScale(4) }}>
                                <Text numberOfLines={2} ellipsizeMode="tail" style={[CommonFontStyles.body1, styles.articleTitle, !item.readStatus && { fontWeight: 'bold' }]}>{item.title}</Text>
                                <View style={styles.rowCenterSpace}>
                                    <Text numberOfLines={1} style={[CommonFontStyles.caption_01, styles.articleHostname, { maxWidth: "60%" }]}>{item.hostname}</Text>
                                    <View style={styles.bulletPoint} />
                                    <Text style={[CommonFontStyles.caption_01, styles.articleTimeAgo]}>{translate("TIME_AGO", { time: item.timeAgo })}</Text>
                                </View>
                            </View>
                        }
                    </View>
            }
        </TouchableOpacity>
    );
}

ArticleList.propTypes = {
    data: PropTypes.object,
    openArticleView: PropTypes.func,
    openModal: PropTypes.func,
    favoriteArticle: PropTypes.func,
    openTagModal: PropTypes.func,
    shouldDisplayCollection: PropTypes.bool,
};

export default memo(ArticleList)