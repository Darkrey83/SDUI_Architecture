import React, { memo } from 'react';
import { View, Text, TouchableOpacity, Platform } from 'react-native';
import CustomIcons from './CustomIcon';
import styles from '../styles/Collections';
import cardStyles from '../components/ArticleCard/styles'
import PropTypes from 'prop-types';
import { translate } from '../locales/i18n';
import { moderateScale } from '../utils/Scaling';
import { CommonFontStyles } from '../fonts';
import imageJson from '../config/imageJson';
import TriangleCorner from './ArticleCard/TriangleCorner';
import * as varProvider from '../utils/VarProvider';
import TagViewHorizontal from './TagViewHorizontal';
import DeviceInfo from 'react-native-device-info';
import FastImage from 'react-native-fast-image';

const ArticleCardView = (props) => {
  const item = props.data;
  const { randomNumber, numberOfCards, cardWidth, navigation,
    openArticleView, shouldDisplayCollection, favoriteArticle,
    openAddTag, openTagModal, openModal } = props
  return (
    <TouchableOpacity activeOpacity={0.96} onPress={() => { openArticleView(item) }}
      style={[!item.readStatus ? styles.articleCardItemCorner : styles.articleCardItem,
      { width: cardWidth }, numberOfCards > 1 ? { marginHorizontal: moderateScale(8) } : { marginLeft: moderateScale(16) }]}>
      <View>
        {
          (!item.readStatus)
            ?
            <TriangleCorner style={styles.triangleCorner} />
            : null
        }
        <View style={[!item.readStatus ? styles.articleCardImageContainerCorner : styles.articleCardImageContainer]}>
          <FastImage
            defaultSource={imageJson["imageRectangleHorizontal" + randomNumber]}
            style={styles.articleCardImage}
            source={typeof (item.image) == "string" ? { uri: item.image } : imageJson["imageRectangleHorizontal" + randomNumber]}>
            <Text style={[styles.htmlTag, CommonFontStyles.caption_01]}>
              {!item.isReadable && item.type === "HTML" ? translate("URL") : item.type}
            </Text>
          </FastImage>
        </View>
      </View>

      <View style={[styles.articleCardBottom, !item.isImageAvailable && styles.articleCardBottomWhenNoImage]}>
        {varProvider.selectedCollectionName == translate("FAVOURITES") || shouldDisplayCollection ?
          <View style={styles.mainContainer}>
            <View style={cardStyles.firstFavSubView}>
              <View style={cardStyles.rowCenter}>
                <CustomIcons size={moderateScale(10, 0.3)} style={cardStyles.articleMoreIcon} name={item.collectionName === "General Collection" ? "icon-collections-line" : "icon-collection-folder-line"} />
                <Text numberOfLines={1} ellipsizeMode='tail' style={[CommonFontStyles.caption_03, cardStyles.colName, { maxWidth: DeviceInfo.isTablet() ? (!item.pushType ? moderateScale(140) : moderateScale(80)) : (!item.pushType ? 'auto' : moderateScale(150)) }]}>{item.collectionName.toUpperCase()}</Text>
                {item.pushType ?
                  <View style={cardStyles.articleTagHeaderContainer}>
                    <Text style={[CommonFontStyles.caption_03, cardStyles.pushType]}>{item.pushType}</Text>
                  </View>
                  : null}
              </View>
              <View style={cardStyles.articleBottomRight} >
                <TouchableOpacity activeOpacity={0.5} hitSlop={cardStyles.hitSlop} style={cardStyles.articleMoreIconContainer} onPress={() => favoriteArticle(item)}>
                  <CustomIcons size={moderateScale(16, 0.3)} style={item.isFavorite ? cardStyles.articleLikeIcon : cardStyles.articleDisLikeIcon} name={item.isFavorite ? "icon-heart-fill" : "icon-heart-line"} />
                </TouchableOpacity>
                <TouchableOpacity activeOpacity={0.5} hitSlop={cardStyles.hitSlop} style={cardStyles.articleMoreIconContainer} onPress={() => openModal(item, randomNumber)}>
                  <CustomIcons size={moderateScale(14, 0.3)} style={cardStyles.articleMoreIcon} name="icon-more-option-line" />
                </TouchableOpacity>
              </View>
            </View>
            <Text numberOfLines={2} ellipsizeMode="tail" style={[CommonFontStyles.subTitle1_bold, cardStyles.articleTitle, !item.readStatus && { fontWeight: '800' }]}>{item.title}</Text>
            <View style={cardStyles.rowCenterSpace}>
              <Text numberOfLines={1} style={[CommonFontStyles.caption_01, cardStyles.articleHostname, { maxWidth: "80%", }]}>{item.hostname}</Text>
              <View style={cardStyles.bulletPoint} />
              <Text style={[CommonFontStyles.caption_01, cardStyles.articleTimeAgo]}>{translate("TIME_AGO", { time: item.timeAgo })}</Text>
            </View>
          </View>
          :
          <View style={cardStyles.flex}>
            <View style={cardStyles.rowSpace}>
              <View style={cardStyles.textTitleView}>
                <View style={cardStyles.rowCenter}>
                  {
                    item.pushType ?
                      <View style={cardStyles.articleWithoutFavTagHeaderContainer}>
                        <Text style={[CommonFontStyles.caption_01, cardStyles.articleHostname]}>{item.pushType}</Text>
                      </View>
                      :
                      <View style={cardStyles.flex}>
                        <Text numberOfLines={2} ellipsizeMode="tail" style={[CommonFontStyles.subTitle1_bold, cardStyles.articleTitle, !item.readStatus && { fontWeight: '800' }]}>{item.title}</Text>
                        <View style={cardStyles.rowCenterSpace}>
                          <Text numberOfLines={1} style={[CommonFontStyles.caption_01, cardStyles.articleHostname, { maxWidth: "80%" }]}>{item.hostname}</Text>
                          <View style={cardStyles.bulletPoint} />
                          <Text style={[CommonFontStyles.caption_01, cardStyles.articleTimeAgo]}>{translate("TIME_AGO", { time: item.timeAgo })}</Text>
                        </View>
                      </View>
                  }
                </View>
              </View>
              <View style={[cardStyles.row, { marginTop: moderateScale(2) }]}>
                <TouchableOpacity activeOpacity={0.5} hitSlop={cardStyles.hitSlop} style={cardStyles.articleFavIconContainer} onPress={() => { favoriteArticle(item) }}>
                  <CustomIcons size={moderateScale(14)} style={item.isFavorite ? cardStyles.articleLikeIcon : cardStyles.articleDisLikeIcon} name={item.isFavorite ? "icon-heart-fill" : "icon-heart-line"} />
                </TouchableOpacity>
                <TouchableOpacity activeOpacity={0.5} hitSlop={cardStyles.hitSlop} style={cardStyles.articleMoreIconContainer} onPress={() => { openModal(item, randomNumber) }}>
                  <CustomIcons size={moderateScale(14)} style={cardStyles.articleMoreIcon} name="icon-more-option-line" />
                </TouchableOpacity>
              </View>
            </View>
            {
              item.pushType &&
              <View style={cardStyles.pushTypeBelowView2}>
                <Text numberOfLines={2} ellipsizeMode="tail" style={[CommonFontStyles.subTitle1_bold, cardStyles.articleTitle, !item.readStatus && { fontWeight: '800' }]}>{item.title}</Text>
                <View style={cardStyles.rowCenterSpace}>
                  <Text numberOfLines={1} style={[CommonFontStyles.caption_01, cardStyles.articleHostname, { maxWidth: "80%" }]}>{item.hostname}</Text>
                  <View style={cardStyles.bulletPoint} />
                  <Text style={[CommonFontStyles.caption_01, cardStyles.articleTimeAgo]}>{translate("TIME_AGO", { time: item.timeAgo })}</Text>
                </View>
              </View>
            }
          </View>
        }
        <TagViewHorizontal
          tagList={item.tagList}
          callOpenAddTag={() => { openAddTag(item, navigation) }}
          callOpenTagModal={() => { openTagModal(item) }}
          cardWidth={cardWidth - moderateScale(12, 0.3) * 2}
        />
      </View>
    </TouchableOpacity>
  );
}

ArticleCardView.propTypes = {
  data: PropTypes.object,
  shouldDisplayCollection: PropTypes.bool,
  openArticleView: PropTypes.func,
  openModal: PropTypes.func,
  favoriteArticle: PropTypes.func,
  cardWidth: PropTypes.number,
  numberOfCards: PropTypes.number,
  openTagModal: PropTypes.func
};

export default memo(ArticleCardView)