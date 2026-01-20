import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Animated,
  Dimensions,
  FlatList,
} from 'react-native';
import { CommonFontStyles } from '../../fonts';
import { moderateScale } from '../../utils/Scaling';
import CustomIcon from '../CustomIcon';
import CheckBox from 'react-native-check-box';
import { translate } from '../../locales/i18n';
import styles from './styles';
import EStyleSheet from 'react-native-extended-stylesheet';
import AppButton from '../UtilsButton/AppButton';
import moment from 'moment';

const ArticleNotifierFilter = props => {
  const [isHidden, setIsHidden] = useState(true);
  const [refresh, setRefresh] = useState(true);
  const [bounceValue] = useState(
    new Animated.Value(Dimensions.get('screen').height),
  );
  const [expandedSection, setExpandedSection] = useState('');

  const [data, setData] = useState([]);

  useEffect(() => {
    if (isHidden != props.isHidden) {
      const toValue = isHidden ? 0 : Dimensions.get('screen').height;
      Animated.spring(bounceValue, {
        toValue: toValue,
        velocity: 3,
        tension: 2,
        friction: 8,
        useNativeDriver: true
      }).start();
      setIsHidden(props.isHidden);
    }
  }, [props.isHidden]);

  useEffect(() => {
    if (
      props.filterData != undefined &&
      props.filterData.length != 0 &&
      data != props.filterData
    ) {
      setData(props.filterData);
      props.filterData.map((item, index) => {
        const sectionKey = Object.keys(item)[0];
        if (sectionKey == 'Date' && expandedSection == 'Date' && item[sectionKey].length == 0) {
          if (item[sectionKey].length == 0) {
            setExpandedSection('');
          }
        }
      });
    }
  }, [props.filterData]);

  useEffect(() => {
    if (props.isDatePickerVisible == false && expandedSection == 'Date') {
      resetExpandedSecticon()
    }
  }, [props.isDatePickerVisible]);

  const resetExpandedSecticon = () => {
    props.filterData.map((item, index) => {
      const sectionKey = Object.keys(item)[0];
      if (item[sectionKey].length == 0) {
        setExpandedSection('');
      }
    });
  }

  function facetTitle(sectionTitle) {
    if (sectionTitle == 'Publishers') {
      return title = translate("PUBLISHERS")
    } else if (sectionTitle == 'Subjects') {
      return title = translate("SUBJECTS")
    } else if (sectionTitle == 'Journals') {
      return title = translate("JOURNALS")
    } else if (sectionTitle == 'Date') {
      return title = translate("DATE")
    }
  }

  return (
    <Animated.View
      style={[styles.mainContainer, { transform: [{ translateY: bounceValue }] }]}>
      <View style={styles.rowCenterSpace}>
        <Text style={[CommonFontStyles.header1_bold, styles.title]}>
          {translate('FILTERS')}
        </Text>
        <TouchableOpacity
          disabled={props.filterSelectedList.length == 0 ? true : false}
          onPress={() => {
            if (expandedSection == 'Date') {
              setExpandedSection('');
            }
            props.onClickClearAll();
          }}>
          <Text style={[CommonFontStyles.body3, props.filterSelectedList.length == 0 ? styles.clearBtnDisabled : styles.clearBtn]}>
            {translate('CLEAR_ALL')}
          </Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={data}
        extraData={refresh}
        renderItem={({ item: section, index }) => {
          const sectionKey = Object.keys(section)[0];
          const isExpanded = expandedSection === sectionKey;
          var formattedStartDate = '';
          var formattedEndDate = '';

          if (sectionKey == 'Date' && section[sectionKey].length != 0) {
            var formattedStartDate = moment(
              section[sectionKey][0].startDate,
              'YYYY-MM-DD',
            );
            var formattedEndDate = moment(
              section[sectionKey][0].endDate,
              'YYYY-MM-DD',
            );

            formattedStartDate = formattedStartDate.format('DD-MM-YYYY');
            formattedEndDate = formattedEndDate.format('DD-MM-YYYY');
          }
          return (
            <View>
              <TouchableOpacity
                onPress={() => {
                  if (
                    sectionKey == 'Date' &&
                    !isExpanded &&
                    section[sectionKey].length == 0
                  ) {
                    props.openCallbackModal();
                  }
                  setExpandedSection(isExpanded ? null : sectionKey);
                }}
                style={styles.sectionBtn}>
                <Text
                  style={[
                    CommonFontStyles.subTitle1_bold,
                    styles.sectionTitle,
                  ]}>
                  {facetTitle(sectionKey)}
                </Text>
                <CustomIcon
                  style={styles.dropdownBtn}
                  name={isExpanded ? 'icon-down-line' : 'icon-right-line'}
                  size={moderateScale(14, 0.3)}
                />
              </TouchableOpacity>
              {isExpanded && (
                <View style={styles.expandedView}>
                  {sectionKey == 'Date' && section[sectionKey].length != 0 ? (
                    <TouchableOpacity
                      style={styles.dateBtn}
                      onPress={() => {
                        props.openCallbackModal();
                      }}>
                      <Text
                        style={[
                          CommonFontStyles.body3,
                          styles.rangeTxt,
                        ]}>
                        {formattedStartDate} {translate("TO")} {formattedEndDate}
                      </Text>
                      <TouchableOpacity
                        style={[
                          styles.subview,
                          { height: moderateScale(30), paddingHorizontal: moderateScale(5) },
                        ]}
                        onPress={() => {
                          setExpandedSection('');
                          props.openClearDate();
                        }}>
                        <Text
                          style={[
                            CommonFontStyles.body3,
                            styles.clearBtn,
                          ]}>
                          {translate('CLEAR')}
                        </Text>
                      </TouchableOpacity>
                    </TouchableOpacity>
                  ) : (
                    section[sectionKey].map((item, itemIndex) => (
                      <TouchableOpacity
                        key={itemIndex}
                        style={styles.subview}
                        onPress={() => {
                          props.onClickCheckBoxs(index, itemIndex);
                        }}>
                        <CheckBox
                          onClick={() => {
                            props.onClickCheckBoxs(index, itemIndex);
                          }}
                          isChecked={item.isSelected}
                          checkBoxColor={EStyleSheet.value('$primary')}
                        />
                        <Text
                          style={[
                            CommonFontStyles.body3,
                            styles.subTitleTxt,
                          ]}
                          numberOfLines={1}
                        >
                          {item.subject ||
                            item.publisher ||
                            item.containerTitle}
                        </Text>
                        <Text
                          style={[
                            CommonFontStyles.body3,
                            styles.subTitleTxtCount,
                          ]}>
                          {item.articleCount ||
                            item.articleCount ||
                            item.articleCount}
                        </Text>
                      </TouchableOpacity>
                    ))
                  )}
                </View>
              )}
            </View>
          );
        }}
        keyExtractor={(item, index) => index.toString()}
      />
      <View
        style={styles.applyBtnContainer}>
        <AppButton
          onPress={() => {
            props.onClickApply();
          }}
          disabled={!props.showApplyBtn}
          title={translate('APPLY')}
          backgroundColor={
            props.showApplyBtn
              ? EStyleSheet.value('$primary')
              : EStyleSheet.value('$skyBlue')
          }
          width={moderateScale(125)}
        />
      </View>
    </Animated.View>
  );
};

export default ArticleNotifierFilter;
