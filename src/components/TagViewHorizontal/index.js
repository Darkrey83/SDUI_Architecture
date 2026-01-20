import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, TouchableOpacity, Platform } from 'react-native';
import styles from './styles';
import CustomIcons from '../CustomIcon';
import { moderateScale } from '../../utils/Scaling';
import { CommonFontStyles } from '../../fonts';
import { translate } from '../../locales/i18n';
import { NativeModules } from 'react-native';
import * as varProvider from '../../utils/VarProvider'

const TagViewHorizontal = props => {
  const [refresh, setrefresh] = useState(false);
  const [tagsToshow, setTagsToShow] = useState([]);
  const [showMoreTag, setShowMoreTag] = useState(false);
  const [arrTagViewWidth, setArrTagViewWidth] = useState([]);
  const [tagCountToShow, setTagCountToShow] = useState(0);
  const tagViewMaxWidth = (varProvider?.locale?.languageCode === "tr" || varProvider?.locale?.languageCode === "es") ? Platform.OS == 'ios' ? props.cardWidth - moderateScale(120) : props.cardWidth - moderateScale(98) : props.cardWidth - moderateScale(90);
  const addTagWidth = moderateScale(28);
  const [isTxtTruncated, setIsTxtTruncated] = useState(false);
  const { StringWidthModule } = NativeModules;
  const [tagListArray, setTagListArray] = useState([]);

  useEffect(() => {
    setTagsToShow(props.tagList);
    setTagCountToShow(0);
    setShowMoreTag(false);
    setIsTxtTruncated(false);
    widthArray();
  }, []);

  useEffect(() => {
    setrefresh(!refresh);
  }, [tagListArray]);

  const widthArray = () => {
    var arrayData = [];
    if (Platform.OS == 'ios') {
      props.tagList.map((item, index) => {
        StringWidthModule.getStringWidth(
          item,
          moderateScale(10, 0.3),
          'Mulish',
          0.5,
          'normal',
        )
          .then(width => {
            var dict = {
              width: width,
              index: index,
              item: item,
            };
            arrayData.push(dict);
          })
          .catch(error => {
            console.error('StringWidthModule Error: \t', error);
          });
      });
    } else if (Platform.OS == 'android') {
      props.tagList.map((item, index) => {
        StringWidthModule.getStringWidth(item, 6, 'Mulish-Medium', 0, 'normal')
          .then(width => {
            var dict = {
              width: width,
              index: index,
              item: item,
            };
            arrayData.push(dict);
          })
          .catch(error => {
            console.error('StringWidthModule Error: \t', error);
          });
      });
    }
    setTimeout(() => {
      const arryTagWidth = arrayData
        .sort((a, b) => a.width - b.width)
        .map((item, index, array) => item);

      var sumOfWidths = 0;
      var tagsArray = [];
      var i = 0;
      for (i = 0; i < arryTagWidth.length; i++) {
        if (sumOfWidths + arryTagWidth[i].width < tagViewMaxWidth) {
          sumOfWidths += arryTagWidth[i].width + (moderateScale(4) + moderateScale(16));
          tagsArray.push(arryTagWidth[i].item);
        } else {
          break; // Stop adding once the limit is reached
        }
      }
      setrefresh(!refresh);
      if (arryTagWidth.length - i > 0 && sumOfWidths != 0) {
        setShowMoreTag(true);
        setTagCountToShow(arryTagWidth.length - i);
      } else if (sumOfWidths == 0 && arryTagWidth.length > 0) {
        setIsTxtTruncated(true);
        tagsArray.push(arryTagWidth[i].item);
        if (arryTagWidth.length > 1) {
          setShowMoreTag(true);
          setTagCountToShow(arryTagWidth.length - i - 1);
        }
      }
      setTagListArray(tagsArray);
    }, 10);
  };

  useEffect(() => {
    if (
      (tagsToshow != undefined && tagsToshow.length > props.tagList.length) ||
      tagsToshow.length < props.tagList.length
    ) {
      var filteredData = arrTagViewWidth.filter(entry =>
        props.tagList.includes(entry.item),
      );
      setArrTagViewWidth(filteredData);
      setTagsToShow(props.tagList);
      setTagCountToShow(0);
      setShowMoreTag(false);
      setIsTxtTruncated(false);
      widthArray();
    } else {
      // Step 2: Element-wise Comparison
      if (tagsToshow != undefined) {
        let areArraysEqual = true;
        for (let i = 0; i < tagsToshow.length; i++) {
          if (tagsToshow[i] !== props.tagList[i]) {
            areArraysEqual = false;
            break;
          }
        }

        if (!areArraysEqual) {
          var filteredData = arrTagViewWidth.filter(entry =>
            props.tagList.includes(entry.item),
          );
          setArrTagViewWidth(filteredData);
          setTagsToShow(props.tagList);
          setTagCountToShow(0);
          setShowMoreTag(false);
          setIsTxtTruncated(false);
          widthArray();
        }
      }
    }
  }, [props.tagList]);

  //TODO: - More tag button
  const showMoreTage = () => {
    return (
      <TouchableOpacity
        onPress={() => props.callOpenTagModal()}
        activeOpacity={0.5}
        style={[styles.tagContainer]}>
        <Text
          numberOfLines={1}
          ellipsizeMode="tail"
          style={[CommonFontStyles.caption_01, styles.tagText]}>
          + {tagCountToShow}
        </Text>
      </TouchableOpacity>
    );
  };

  //TODO: - Add Tag Button
  const addTagButton = () => {
    return (
      <TouchableOpacity
        activeOpacity={0.5}
        onPress={() => {
          props.callOpenAddTag();
        }}
        style={[styles.addTagContainer, props.tagList?.length > 0 && { marginLeft: moderateScale(4), }]}>
        <View style={styles.addTagSubContainer}>
          <CustomIcons
            size={moderateScale(8, 0.3)}
            style={styles.addTagIcon}
            name={'icon-add-tag'}
          />
          <Text style={[CommonFontStyles.caption_01, styles.addTagText]}>
            {translate('TAG')}
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

  const renderItem = ({ item, index }) => {
    return (
      <View>
        <View style={styles.tagContainer}>
          <Text
            key={index}
            numberOfLines={1}
            ellipsizeMode={'tail'}
            style={[
              CommonFontStyles.caption_01,
              styles.tagText,
              isTxtTruncated && { width: tagViewMaxWidth + addTagWidth }
            ]}>
            {item}
          </Text>
        </View>
      </View>
    );
  };

  return (
    <View style={[styles.mainContainer, props.mainContainerStyle]}>
      <View style={styles.flatlistContainer}>
        <FlatList
          style={styles.row}
          keyExtractor={(item, index) => index.toString()}
          showsVerticalScrollIndicator={false}
          showsHorizontalScrollIndicator={false}
          data={tagListArray}
          horizontal={true}
          scrollEnabled={false}
          extraData={refresh}
          renderItem={renderItem}
        />
        {showMoreTag == true ? showMoreTage() : null}
      </View>
      {addTagButton()}
    </View>
  );
};
export default React.memo(TagViewHorizontal);
