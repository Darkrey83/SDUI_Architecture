import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, TouchableOpacity, useWindowDimensions } from 'react-native';
import CustomIcons from '../../components/CustomIcon';
import { moderateScale } from '../../utils/Scaling';
import styles from './styles';
import FastImage from 'react-native-fast-image';
import staticConfig from '../../config/staticConfig';
import { Grayscale } from 'react-native-color-matrix-image-filters';
import { CommonFontStyles } from '../../fonts/index';
import Lottie from 'lottie-react-native';
import imageJson from '../../config/imageJson';
import FavJournalArticleAlert from '../FavJournalArticleAlert';
import screenNames from '../../config/screenNames';
import ContentTaggingModal from '../ContentTaggingModal';
import { Fade, Placeholder, PlaceholderMedia } from 'rn-placeholder';
import EStyleSheet from 'react-native-extended-stylesheet';
import { isTablet } from 'react-native-device-info';

const ContentList = (props) => {
    const [favJournalAlertOpen, setfavJournalAlertOpen] = useState(false)
    const [taggingModalOpen, setTaggingModalOpen] = useState(false)
    const [totalTagWidth, setTotalTagWidth] = useState(0);
    const [isLoadingInstituteTags, setLoadingInstituteTags] = useState(true)
    const [tagWidths, setTagWidths] = useState({}); // Stores measured widths of tags
    let item = props.data;
    const randomNumber = props.randomNumber
    useEffect(() => {
        // console.log('item.instituteTag', item.instituteTag, "==", props.searchText);

        // Sort the instituteTag based on whether the name includes props.searchText
        if (props.searchText && item.instituteTag) {
            item.instituteTag.sort((a, b) => {
                const aIncludes = a.name.toLowerCase().includes(props.searchText.toLowerCase());
                const bIncludes = b.name.toLowerCase().includes(props.searchText.toLowerCase());
                return (bIncludes - aIncludes); // Sort matched results first
            });
        }

        setTimeout(() => {
            setLoadingInstituteTags(false)
        }, 600);
    }, [props.data, props.searchText]);

    const favJournalAlert = useCallback((flag) => {
        setfavJournalAlertOpen(flag)
    }, []);

    const taggingModal = useCallback((flag) => {
        setTaggingModalOpen(flag);
    }, []);

    const renderLoadingView = () => {
        const placeholderCount = 3;
        const renderPlaceholder = () => (
            <PlaceholderMedia
                color={EStyleSheet.value("$bg02")}
                style={{
                    height: moderateScale(24),
                    width: moderateScale(50),
                }}
            />
        );

        return (
            <Placeholder Animation={Fade}>
                <View style={{ flexDirection: 'row' }}>
                    {Array.from({ length: placeholderCount }).map((_, index) => (
                        <View key={index} style={{ marginEnd: moderateScale(4) }}>
                            {renderPlaceholder()}
                        </View>
                    ))}
                </View>
            </Placeholder>
        );
    };

    const truncateTagName = (name) => {
        let maxLength = isTablet() ? 30 : 15;
        if (name.length > maxLength) {
            return name.substring(0, maxLength) + '...';
        }
        return name;
    };

    return (
        // ---------------------------------- content card view ---------------------------------
        item &&
            props.isCardViewContent ?
            <>
                <TouchableOpacity activeOpacity={0.96} style={styles.contentItem} onPress={() => props.openContent(item)}>
                    <View style={styles.rowCenter}>
                        <View style={styles.contentImageOuterView}>
                            {
                                item.isLottieEnabled && item.image ?
                                    <View style={styles.contentRemoteImage}>
                                        <Lottie style={[styles.contentRemoteImageLottie, { opacity: props.isVPNConfigAccepted ? 1 : 0.4 }]} source={{ uri: item.image }} autoPlay loop />
                                    </View>
                                    :
                                    <Grayscale amount={props.isVPNConfigAccepted ? 0 : 1}>
                                        <FastImage
                                            defaultSource={imageJson["imageRectangleVertical" + randomNumber]}
                                            style={styles.contentRemoteImage}
                                            source={(typeof (item.image) == "string") ? { uri: item.image, priority: FastImage.priority.high } : imageJson["imageRectangleVertical" + randomNumber]}
                                            resizeMode={props.type == staticConfig.database ? FastImage.resizeMode.contain : FastImage.resizeMode.cover}
                                        />
                                    </Grayscale>
                            }
                        </View>
                    </View>
                    {
                        props.currentType == "FAV_CONTENT" || props.currentType == "FAV_LINK_AND_FILE" || props.isFrom === screenNames.UniversalSearchContent ?
                            <>
                                <View style={styles.favSubView}>
                                    <View style={styles.firstFavSubView}>
                                        <View style={styles.row}>
                                            <CustomIcons style={styles.smallImg} name={item.smallImage} />
                                            <Text style={[CommonFontStyles.caption_01, styles.typeTitle, { opacity: props.isVPNConfigAccepted ? 1 : 0.5 }]}>{props.type}</Text>
                                        </View>
                                        <View style={styles.rowEnd}>
                                            {item.libDescription && item.libDescription.trim() &&
                                                <TouchableOpacity disabled={!props.isVPNConfigAccepted} activeOpacity={0.5} onPress={() => { props.viewDetails(item, randomNumber) }}>
                                                    <CustomIcons size={moderateScale(16, 0.3)} style={[styles.contentInfoIcon, { opacity: props.isVPNConfigAccepted ? 1 : 0.5 }]} name={"icon-info-line"} />
                                                </TouchableOpacity>
                                            }
                                            {
                                                item.parent && item.type == staticConfig.journal &&
                                                <TouchableOpacity disabled={!props.isVPNConfigAccepted} activeOpacity={0.5} onPress={() => { favJournalAlert(true) }}>
                                                    <CustomIcons size={moderateScale(16, 0.3)} style={[item.libDescription ? styles.favAlertIcon : styles.contentInfoIcon, { opacity: props.isVPNConfigAccepted ? 1 : 0.5 }]} name={"icon-article-alert-line"} />
                                                </TouchableOpacity>
                                            }
                                            {item.type != "API" &&
                                                <TouchableOpacity disabled={!props.isVPNConfigAccepted} activeOpacity={0.5} onPress={() => { props.favoriteContent(item) }}>
                                                    <CustomIcons size={moderateScale(16, 0.3)} style={[item.isFavorite ? styles.contentActiveFavIcon : styles.contentFavIcon, { opacity: props.isVPNConfigAccepted ? 1 : 0.5 }]} name={item.isFavorite ? "icon-heart-fill" : "icon-heart-line"} />
                                                </TouchableOpacity>
                                            }
                                        </View>
                                    </View>
                                    <Text style={[CommonFontStyles.subTitle1_bold, styles.contentTitle, { opacity: props.isVPNConfigAccepted ? 1 : 0.5 }]}>{item.title}</Text>
                                    {props.type != staticConfig.database &&
                                        <Text style={[CommonFontStyles.body1, styles.contentHostname, { opacity: props.isVPNConfigAccepted ? 1 : 0.5 }]}>{item.publisherName}</Text>
                                    }
                                    {(isLoadingInstituteTags && item.instituteTag && item.instituteTag.length > 0) && renderLoadingView()}
                                    {
                                        !isLoadingInstituteTags &&
                                        item.instituteTag &&
                                        item.instituteTag.length > 0 && (
                                            <View
                                                style={styles.instituteTagMainview}
                                                onLayout={(event) => {
                                                    setTotalTagWidth(event.nativeEvent.layout.width - moderateScale(50));
                                                }}
                                            >
                                                {(() => {
                                                    let cumulativeWidth = 0;
                                                    let visibleTags = [];
                                                    let remainingTags = 0;

                                                    item.instituteTag.forEach((tag, index) => {
                                                        const tagWidth = tagWidths[index] || 0; // Get measured width
                                                        // console.log('taagwidth======>', tagWidth, "==", cumulativeWidth, "==", totalTagWidth);

                                                        if (cumulativeWidth + tagWidth < totalTagWidth) {
                                                            visibleTags.push({ ...tag, index });
                                                            cumulativeWidth += tagWidth;
                                                        } else {
                                                            remainingTags++;
                                                        }
                                                    });

                                                    return (
                                                        <>
                                                            {visibleTags.map((tag) => (
                                                                <TouchableOpacity
                                                                    key={tag.index}
                                                                    style={tag.name.includes(':') ? styles.structuredTagView : styles.simpleTagView}
                                                                    activeOpacity={0.5}
                                                                    onPress={() => taggingModal(true)}
                                                                    onLayout={(event) => {
                                                                        const width = event.nativeEvent.layout.width;
                                                                        setTagWidths((prev) => ({ ...prev, [tag.index]: width })); // Store width dynamically
                                                                    }}
                                                                >
                                                                    <Text
                                                                        style={[
                                                                            CommonFontStyles.subTitle1_bold,
                                                                            styles.textLink,
                                                                            { opacity: props.isVPNConfigAccepted ? 1 : 0.5 },
                                                                        ]}
                                                                    >
                                                                        {truncateTagName(tag.name)}
                                                                    </Text>
                                                                </TouchableOpacity>
                                                            ))}

                                                            {remainingTags > 0 && (
                                                                <TouchableOpacity
                                                                    style={styles.simpleTagView}
                                                                    activeOpacity={0.5}
                                                                    onPress={() => taggingModal(true)}
                                                                >
                                                                    <Text
                                                                        style={[
                                                                            CommonFontStyles.subTitle1_bold,
                                                                            styles.textTag,
                                                                            { opacity: props.isVPNConfigAccepted ? 1 : 0.5 },
                                                                        ]}
                                                                    >
                                                                        +{remainingTags}
                                                                    </Text>
                                                                </TouchableOpacity>
                                                            )}
                                                        </>
                                                    );
                                                })()}
                                            </View>
                                        )
                                    }
                                </View>
                            </>
                            :
                            <>
                                <View style={styles.titleDescView}>
                                    {
                                        props.currentType == "FAV_CONTENT" || props.currentType == "FAV_LINK_AND_FILE" || props.isFrom === screenNames.UniversalSearchContent &&
                                        <View style={[styles.rowCenter, { marginBottom: moderateScale(10) }]}>
                                            <CustomIcons size={moderateScale(12, 0.3)} style={styles.smallImg} name={item.smallImage} />
                                            <Text style={[CommonFontStyles.caption_01, styles.typeTitle, { opacity: props.isVPNConfigAccepted ? 1 : 0.5 }]}>{props.type}</Text>
                                        </View>}
                                    <Text style={[CommonFontStyles.subTitle1_bold, styles.contentTitle, { opacity: props.isVPNConfigAccepted ? 1 : 0.5 }]}>{item.title}</Text>
                                    {props.type != staticConfig.database &&
                                        <Text style={[CommonFontStyles.body1, styles.contentHostname, { opacity: props.isVPNConfigAccepted ? 1 : 0.5 }]}>{item.publisherName}</Text>
                                    }
                                    {(isLoadingInstituteTags && item.instituteTag && item.instituteTag.length > 0) && renderLoadingView()}
                                    {
                                        !isLoadingInstituteTags &&
                                        item.instituteTag &&
                                        item.instituteTag.length > 0 && (
                                            <View
                                                style={styles.instituteTagMainview}
                                                onLayout={(event) => {
                                                    setTotalTagWidth(event.nativeEvent.layout.width - moderateScale(10));
                                                }}
                                            >
                                                {(() => {
                                                    let cumulativeWidth = 0;
                                                    let visibleTags = [];
                                                    let remainingTags = 0;

                                                    item.instituteTag.forEach((tag, index) => {
                                                        const tagWidth = tagWidths[index] || 0; // Get measured width

                                                        if (cumulativeWidth + tagWidth < totalTagWidth) {
                                                            visibleTags.push({ ...tag, index });
                                                            cumulativeWidth += tagWidth;
                                                        } else {
                                                            remainingTags++;
                                                        }
                                                    });

                                                    return (
                                                        <>
                                                            {visibleTags.map((tag) => (
                                                                <TouchableOpacity
                                                                    key={tag.index}
                                                                    style={tag.name.includes(':') ? styles.structuredTagView : styles.simpleTagView}
                                                                    activeOpacity={0.5}
                                                                    onPress={() => taggingModal(true)}
                                                                    onLayout={(event) => {
                                                                        const width = event.nativeEvent.layout.width;
                                                                        setTagWidths((prev) => ({ ...prev, [tag.index]: width })); // Store width dynamically
                                                                    }}
                                                                >
                                                                    <Text
                                                                        style={[
                                                                            CommonFontStyles.subTitle1_bold,
                                                                            styles.textLink,
                                                                            { opacity: props.isVPNConfigAccepted ? 1 : 0.5 },
                                                                        ]}
                                                                    >
                                                                        {truncateTagName(tag.name)}
                                                                    </Text>
                                                                </TouchableOpacity>
                                                            ))}

                                                            {remainingTags > 0 && (
                                                                <TouchableOpacity
                                                                    style={styles.simpleTagView}
                                                                    activeOpacity={0.5}
                                                                    onPress={() => taggingModal(true)}
                                                                >
                                                                    <Text
                                                                        style={[
                                                                            CommonFontStyles.subTitle1_bold,
                                                                            styles.textTag,
                                                                            { opacity: props.isVPNConfigAccepted ? 1 : 0.5 },
                                                                        ]}
                                                                    >
                                                                        +{remainingTags}
                                                                    </Text>
                                                                </TouchableOpacity>
                                                            )}
                                                        </>
                                                    );
                                                })()}
                                            </View>
                                        )
                                    }
                                </View>

                                <View style={styles.likeInfoView}>
                                    {
                                        item.libDescription && item.libDescription.trim() &&
                                        <TouchableOpacity disabled={!props.isVPNConfigAccepted} activeOpacity={0.5} onPress={() => { props.viewDetails(item, randomNumber) }}>
                                            <CustomIcons size={moderateScale(16, 0.3)} style={[styles.contentInfoIcon, { opacity: props.isVPNConfigAccepted ? 1 : 0.5 }]} name={"icon-info-line"} />
                                        </TouchableOpacity>
                                    }
                                    {
                                        item.parent && item.type == staticConfig.journal &&
                                        <TouchableOpacity disabled={!props.isVPNConfigAccepted} activeOpacity={0.5} onPress={() => { favJournalAlert(true) }}>
                                            <CustomIcons size={moderateScale(16, 0.3)} style={[styles.favAlertIcon, { opacity: props.isVPNConfigAccepted ? 1 : 0.5 }]} name={"icon-article-alert-line"} />
                                        </TouchableOpacity>
                                    }

                                    {item.type != "API" &&
                                        <TouchableOpacity disabled={!props.isVPNConfigAccepted} activeOpacity={0.5} onPress={() => { props.favoriteContent(item) }}>
                                            <CustomIcons size={moderateScale(16, 0.3)} style={[item.isFavorite ? styles.contentActiveFavIcon : styles.contentFavIcon, { opacity: props.isVPNConfigAccepted ? 1 : 0.5 }]} name={item.isFavorite ? "icon-heart-fill" : "icon-heart-line"} />
                                        </TouchableOpacity>
                                    }
                                </View>
                            </>
                    }
                    <FavJournalArticleAlert
                        isVisible={favJournalAlertOpen}
                        closeCallback={() => favJournalAlert(false)}
                    />
                    {
                        taggingModalOpen ?
                            <ContentTaggingModal
                                item={item}
                                closeCallback={() => taggingModal(false)}
                            />
                            : null
                    }
                </TouchableOpacity>
            </>
            :
            // ----------------------------------content list view ---------------------------------
            <>
                <TouchableOpacity activeOpacity={0.96} style={styles.contentItemList} onPress={() => props.openContent(item)}>
                    <>
                        <View style={styles.contentImageOuterView}>
                            {
                                item.isLottieEnabled && item.image ?
                                    <View style={styles.contentRemoteImageList}>
                                        <Lottie style={[styles.contentRemoteImageListLottie, { opacity: props.isVPNConfigAccepted ? 1 : 0.3 }]} source={{ uri: item.image }} autoPlay loop />
                                    </View>
                                    :
                                    <Grayscale amount={props.isVPNConfigAccepted ? 0 : 1}>
                                        <FastImage
                                            defaultSource={imageJson["imageRectangleVertical" + randomNumber]}
                                            style={styles.contentRemoteImageList}
                                            source={(typeof (item.image) == "string") ? { uri: item.image, priority: FastImage.priority.high } : imageJson["imageRectangleVertical" + randomNumber]}
                                            resizeMode={props.type == staticConfig.database ? FastImage.resizeMode.contain : FastImage.resizeMode.stretch}
                                        />
                                    </Grayscale>
                            }
                        </View>
                    </>
                    {
                        props.currentType == "FAV_CONTENT" || props.currentType == "FAV_LINK_AND_FILE" || props.isFrom === screenNames.UniversalSearchContent ?
                            <>
                                <View style={styles.favSubView}>
                                    <View style={styles.firstFavSubView}>
                                        <View style={{ flexDirection: 'row', }}>
                                            <CustomIcons size={moderateScale(12, 0.3)} style={styles.smallImg} name={item.smallImage} />
                                            <Text style={[CommonFontStyles.caption_01, styles.typeTitle, { opacity: props.isVPNConfigAccepted ? 1 : 0.5 }]}>{props.type}</Text>
                                        </View>
                                        <View style={styles.rowEnd}>
                                            {
                                                (item.instituteTag.length > 0) &&
                                                <TouchableOpacity disabled={!props.isVPNConfigAccepted} activeOpacity={0.5} onPress={() => { taggingModal(true) }}>
                                                    <CustomIcons size={moderateScale(16, 0.3)} style={[styles.contentInfoIcon, { opacity: props.isVPNConfigAccepted ? 1 : 0.5 }]} name={"icon-filter-line"} />
                                                </TouchableOpacity>
                                            }
                                            {item.libDescription && item.libDescription.trim() &&
                                                <TouchableOpacity disabled={!props.isVPNConfigAccepted} activeOpacity={0.5} onPress={() => { props.viewDetails(item, randomNumber) }}>
                                                    <CustomIcons size={moderateScale(16, 0.3)} style={[styles.contentInfoIcon, { opacity: props.isVPNConfigAccepted ? 1 : 0.5 }]} name={"icon-info-line"} />
                                                </TouchableOpacity>

                                            }
                                            {
                                                item.parent && item.type == staticConfig.journal &&
                                                <TouchableOpacity disabled={!props.isVPNConfigAccepted} activeOpacity={0.5} onPress={() => { favJournalAlert(true) }}>
                                                    <CustomIcons size={moderateScale(16, 0.3)} style={[item.libDescription ? styles.favAlertIcon : styles.contentInfoIcon, { opacity: props.isVPNConfigAccepted ? 1 : 0.5 }]} name={"icon-article-alert-line"} />
                                                </TouchableOpacity>
                                            }
                                            {item.type != "API" &&
                                                <TouchableOpacity disabled={!props.isVPNConfigAccepted} activeOpacity={0.5} onPress={() => { props.favoriteContent(item) }}>
                                                    <CustomIcons size={moderateScale(16, 0.3)} style={[item.isFavorite ? styles.contentActiveFavIcon : styles.contentFavIcon, { opacity: props.isVPNConfigAccepted ? 1 : 0.5 }]} name={item.isFavorite ? "icon-heart-fill" : "icon-heart-line"} />
                                                </TouchableOpacity>
                                            }
                                        </View>
                                    </View>
                                    <Text style={[CommonFontStyles.subTitle1_bold, styles.contentTitle, { opacity: props.isVPNConfigAccepted ? 1 : 0.5 }]}>{item.title}</Text>
                                    {props.type != staticConfig.database &&
                                        <Text style={[CommonFontStyles.body1, styles.contentHostname, { opacity: props.isVPNConfigAccepted ? 1 : 0.5 }]}>{item.publisherName}</Text>
                                    }
                                </View>
                            </>
                            :
                            <>
                                <View style={styles.titleDescViewList}>
                                    <Text style={[CommonFontStyles.subTitle1_bold, styles.contentTitle, { opacity: props.isVPNConfigAccepted ? 1 : 0.5 }]}>{item.title}</Text>
                                    {props.type != staticConfig.database &&
                                        <Text style={[CommonFontStyles.body1, styles.contentHostname, { opacity: props.isVPNConfigAccepted ? 1 : 0.5 }]}>{item.publisherName}</Text>
                                    }
                                </View>

                                <View style={styles.likeInfoView}>
                                    {
                                        (item.instituteTag.length > 0) &&
                                        <TouchableOpacity disabled={!props.isVPNConfigAccepted} activeOpacity={0.5} onPress={() => { taggingModal(true) }}>
                                            <CustomIcons size={moderateScale(16, 0.3)} style={[styles.contentInfoIcon, { opacity: props.isVPNConfigAccepted ? 1 : 0.5 }]} name={"icon-filter-line"} />
                                        </TouchableOpacity>
                                    }
                                    {
                                        item.libDescription && item.libDescription.trim() ?
                                            <TouchableOpacity disabled={!props.isVPNConfigAccepted} activeOpacity={0.5} onPress={() => { props.viewDetails(item, randomNumber) }}>
                                                <CustomIcons size={moderateScale(16, 0.3)} style={[styles.contentInfoIcon, { opacity: props.isVPNConfigAccepted ? 1 : 0.5 }]} name={"icon-info-line"} />
                                            </TouchableOpacity>
                                            :
                                            null
                                    }
                                    {
                                        item.parent && item.type == staticConfig.journal &&
                                        <TouchableOpacity disabled={!props.isVPNConfigAccepted} activeOpacity={0.5} onPress={() => { favJournalAlert(true) }}>
                                            <CustomIcons size={moderateScale(16, 0.3)} style={[item.libDescription ? styles.favAlertIcon : styles.contentInfoIcon, { opacity: props.isVPNConfigAccepted ? 1 : 0.5 }]} name={"icon-article-alert-line"} />
                                        </TouchableOpacity>
                                    }

                                    {item.type != "API" &&
                                        <TouchableOpacity disabled={!props.isVPNConfigAccepted} activeOpacity={0.5} onPress={() => { props.favoriteContent(item) }}>
                                            <CustomIcons size={moderateScale(16, 0.3)} style={[item.isFavorite ? styles.contentActiveFavIcon : styles.contentFavIcon, { opacity: props.isVPNConfigAccepted ? 1 : 0.5 }]} name={item.isFavorite ? "icon-heart-fill" : "icon-heart-line"} />
                                        </TouchableOpacity>
                                    }
                                </View>
                            </>
                    }
                </TouchableOpacity>
                <FavJournalArticleAlert
                    isVisible={favJournalAlertOpen}
                    closeCallback={() => favJournalAlert(false)}
                />
                {
                    taggingModalOpen ?
                        <ContentTaggingModal
                            item={item}
                            closeCallback={() => taggingModal(false)}
                        />
                        : null
                }

            </>
    );
}

export default ContentList