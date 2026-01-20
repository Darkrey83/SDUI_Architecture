import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  Platform,
  Keyboard,
} from 'react-native';
import { CommonFontStyles } from '../../fonts';
import { moderateScale } from '../../utils/Scaling';
import CustomIcon from '../CustomIcon';
import CheckBox from 'react-native-check-box';
import { translate } from '../../locales/i18n';
import styles from './styles';
import EStyleSheet from 'react-native-extended-stylesheet';
import AppButton from '../UtilsButton/AppButton';
import { Portal } from '@gorhom/portal';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as conProvider from '../../utils/ConProvider';
import config from '../../config/config';
import BottomSheetModal, { BottomSheetBackdrop } from '@gorhom/bottom-sheet'
import RadioButton from 'radio-button-react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import staticConfig from '../../config/staticConfig';
import LoadingView from '../../utils/Loader';
import * as varProvider from '../../utils/VarProvider';
import * as analyticsProvider from '../../utils/AnalyticsProvider';
import { Placeholder, Fade, PlaceholderLine, PlaceholderMedia } from 'rn-placeholder';
import { FlatList, TextInput, TouchableOpacity } from 'react-native-gesture-handler';
import screenNames from '../../config/screenNames';
import * as connection from '../../utils/Connection';
import * as toastProvider from '../../utils/ToastProvider';

const EResourceFilters = ({ isFrom, menuItemId, searchText, menuName, currentType, oldFacetsList, newFacetLst, selectedSortValue, closeCallback, sortEResource, typeArrName, publisherName, subjectName, getSelectedFilterItem, filterChipList, sendSelectedYearText, facetCountList }) => {
  const [expandedSectionIndex, setExpandedSectionIndex] = useState(null);
  const [footerLoading, setFooterLoading] = useState(false);
  const [applyButtonShow, seApplyButtonShow] = useState(false);
  const [applyEnabled, setApplyEnabled] = useState(false);
  const [errorDate, seterrorDate] = useState(false);
  const [selectRadioBtn, setSelectRadioBtn] = useState(false);
  const [loading, setLoading] = useState(false);
  const [noMoreData, setNoMoreData] = useState(false);
  const [data, setData] = useState(newFacetLst);
  const [checkedItem, setCheckedItem] = useState();
  const paddingBottom = Platform.OS == 'android' ? moderateScale(20) : useSafeAreaInsets().bottom;
  const [selectedSubjectNames, setSelectedSubjectNames] = useState([])
  const [selectedPublisherNames, setSelectedPublisherNames] = useState([])
  const [selectedTypeArr, setSelectedTypeArr] = useState([])
  const bottomRef = useRef(null);
  const pagingCount = config.facetPagingCount;
  const [isFilterByTypeExpanded, setIsFilterByTypeExpanded] = useState(true);
  const [isFilterByDateExpanded, setIsFilterByDateExpanded] = useState(false);
  const [selectedYearText, setSelectedYearText] = useState("")
  const [focusYearText, setfocusYearText] = useState(false)
  const [checkdata, setCheckData] = useState([
    {
      id: 1,
      title: translate('DATE_ADDED'),
      isSelected: false,
    },
    {
      id: 2,
      title: translate('ALPHABETICAL'),
      isSelected: false,
    },
  ]);

  const [savedArticleTypeList, setSavedArticleTypeList] = useState([
    {
      id: 1,
      title: translate('HTML'),
      count: 0,
      isSelected: false,
    },
    {
      id: 2,
      title: translate('URL'),
      count: 0,
      isSelected: false,
    },
    {
      id: 3,
      title: translate('PDF'),
      count: 0,
      isSelected: false,
    },
  ]);

  // ['article', 'book-chapter', 'preprint',  'book', 'reference-entry', 'report', 'standard']
  const [OATypeList, setOATypeList] = useState([
    {
      id: 1,
      title: "article",
      displayTitle: translate("ARTICLE"),
      isSelected: false,
    },
    {
      id: 2,
      title: 'book-chapter',
      displayTitle: translate("BOOK_CHAPTER"),
      isSelected: false,
    },
    {
      id: 3,
      title: 'preprint',
      displayTitle: translate("PREPRINT"),
      isSelected: false,
    },
    {
      id: 4,
      title: 'book',
      displayTitle: translate("BOOK"),
      isSelected: false,
    },
    {
      id: 5,
      title: 'reference-entry',
      displayTitle: translate("REFERENCE_ENTRY"),
      isSelected: false,
    },
    {
      id: 6,
      title: 'report',
      displayTitle: translate("REPORT"),
      isSelected: false,
    },
    {
      id: 7,
      title: 'standard',
      displayTitle: translate("STANDARD"),
      isSelected: false,
    },
  ]);

  const currentYear = new Date().getFullYear();

  const renderDateTitle = (id) => {
    let dateTitle;
    if (id == 1) {
      dateTitle = translate("LAST_MONTH")
    } else if (id == 2) {
      dateTitle = translate("LAST_SIX_MONTH")
    } else if (id == 3) {
      dateTitle = `${translate("SINCE", { year: currentYear })}`
    } else if (id == 4) {
      dateTitle = `${translate("SINCE", { year: currentYear - 5 })}`
    } else if (id == 5) {
      dateTitle = `${translate("SINCE", { year: currentYear - 10 })}`
    } else if (id == 6) {
      dateTitle = `${translate("BEFORE", { year: currentYear - 10 })}`
    }
    return dateTitle;
  }

  const [OADateFilterList, setOADateFilterList] = useState([
    { id: 1, title: renderDateTitle(1), isSelected: false },
    { id: 2, title: renderDateTitle(2), isSelected: false }, // Last 6 months
    { id: 3, title: renderDateTitle(3), isSelected: false }, // Since current year
    { id: 4, title: renderDateTitle(4), isSelected: false }, // Since 5 years ago
    { id: 5, title: renderDateTitle(5), isSelected: false }, // Since 10 years ago
    { id: 6, title: renderDateTitle(6), isSelected: false }
  ])

  const selectRadioItem = (index) => {
    const updatedCheckData = checkdata.map((item, i) => ({
      ...item,
      isSelected: i === index,
    }));
    setCheckData(updatedCheckData);
    setApplyEnabled(true);
    setSelectRadioBtn(true);
  };

  const storeData = async (value) => {
    try {
      await AsyncStorage.setItem('SortEResource', value);
    } catch (e) {
    }
  };

  useEffect(() => {
    setTimeout(() => {
      seApplyButtonShow(true);
    }, 500);
    const loadSortValue = async () => {
      try {
        setCheckData((prevCheckData) =>
          prevCheckData.map((item) => ({
            ...item,
            isSelected: item.id === parseInt(selectedSortValue),
          }))
        );
      } catch (error) {
        // console.error('Error loading sort value:', error);
      }
    };
    loadSortValue();
    const loadCheckboxState = () => {
      if (data && data.length > 0) {
        data.map((section) => ({
          ...section,
          data: section.data.map((item) => {
            if (item.isSelected) {
              setApplyEnabled(true);
            }
          }),
        }));
      }
    };
    loadCheckboxState();
    setSelectedPublisherNames(publisherName)
    setSelectedSubjectNames(subjectName)
    setSelectedTypeArr(typeArrName);
  }, []);

  useEffect(() => {
    if (filterChipList?.length > 0 && isFrom === screenNames.UniversalOAArticle && connection.isConnectedFun()) {
      setApplyEnabled(true);
      const updatedOATypeList = OATypeList.map(item => ({ ...item, isSelected: filterChipList?.includes(item.displayTitle) }));
      setOATypeList(updatedOATypeList);

      const updatedOADateFilterList = OADateFilterList.map(item => ({ ...item, isSelected: filterChipList?.includes(item.title) }));
      setOADateFilterList(updatedOADateFilterList);

      if (sendSelectedYearText) {
        setSelectedYearText(sendSelectedYearText)
      }
    }
    if (isFrom === screenNames.UniversalSearchSavedArticle && facetCountList) {
      const updatedSavedArticleTypeList = savedArticleTypeList.map((item) => {
        const count = facetCountList[item.title] || 0;
        return {
          ...item,
          count,
          isSelected: filterChipList?.includes(item.title) // Add isSelected in the same loop
        };
      });
      setApplyEnabled(filterChipList?.length > 0 ? true : false);
      setSavedArticleTypeList(updatedSavedArticleTypeList);
    }
  }, [filterChipList, facetCountList]);


  function getFacetsForContent(tempJson) {
    setNoMoreData(false);
    conProvider.getFacetsForContent(tempJson).then((res) => {
      const selectedDataArray = conProvider.createDataArray(res.selectedFacets, selectedSubjectNames, selectedPublisherNames, selectedTypeArr);
      const dataArray = conProvider.createDataArray(res.facets, selectedSubjectNames, selectedPublisherNames, selectedTypeArr);
      const newDataArray = dataArray.map((dataItem) => {
        const matchingSelectedSection = selectedDataArray.find((selectedItem) => selectedItem.key === dataItem.key);

        if (matchingSelectedSection) {
          const updatedData = dataItem.data.filter((dataEntry) => {
            return (
              !matchingSelectedSection.data.some(
                (selectedItem) =>
                  selectedItem.type === dataEntry.type &&
                  selectedItem.publisherName === dataEntry.publisherName
                  && selectedItem.subjectName === dataEntry.subjectName)
            );
          });
          return { ...dataItem, data: updatedData };
        }

        return dataItem;
      });

      let newUpdatedData = JSON.parse(JSON.stringify(data));
      newUpdatedData.forEach((item, index) => {
        let _updatedData = newDataArray.find(entry => entry.key.toLowerCase() === item.key.toLowerCase());
        if (item.key == tempJson.sectionKey) {
          const updatedData = [...newUpdatedData[index].data, ..._updatedData.data];
          newUpdatedData[index].data = updatedData;
        }
      });
      // console.log('newUpdatedData:---->',JSON.stringify(newUpdatedData));
      setData(newUpdatedData);
      setFooterLoading(false);
    });
  }

  function updateFacetsForContent(tempJson) {
    conProvider.getFacetsForContent(tempJson).then((res) => {
      const dataArray = conProvider.createDataArray(res.facets, selectedSubjectNames, selectedPublisherNames, selectedTypeArr);
      const selectedDataArray = conProvider.createDataArray(res.selectedFacets, selectedSubjectNames, selectedPublisherNames, selectedTypeArr);
      // console.log("updateFacetsForContent res:====>", JSON.stringify(dataArray))
      // console.log("newUpdatedData:====>", JSON.stringify(dataArray))
      // console.log("selectedDataArray:====>", JSON.stringify(selectedDataArray));
      const newDataArray = dataArray.map((dataItem) => {
        const matchingSelectedSection = selectedDataArray.find((selectedItem) => selectedItem.key === dataItem.key);

        if (matchingSelectedSection) {
          const updatedData = dataItem.data.filter((dataEntry) => {
            return (
              !matchingSelectedSection.data.some(
                (selectedItem) =>
                  selectedItem.type === dataEntry.type &&
                  selectedItem.publisherName === dataEntry.publisherName
                  && selectedItem.subjectName === dataEntry.subjectName)
            );
          });
          return { ...dataItem, data: updatedData };
        }

        return dataItem;
      });

      const latestArray = newDataArray.map((dataItem) => {
        const matchingSelectedSection = selectedDataArray.find((selectedItem) => selectedItem.key === dataItem.key);

        if (matchingSelectedSection) {
          const updatedData = [...matchingSelectedSection.data, ...dataItem.data];
          return { ...dataItem, data: updatedData };
        }

        return dataItem;
      });
      setData(latestArray);
      setLoading(false);
    });
  }

  function toggleSection(sectionIndex) {
    if (expandedSectionIndex === sectionIndex) {
      // If the clicked section is already expanded, collapse it
      setExpandedSectionIndex(null);
    } else {
      // If a different section is clicked, expand it and collapse the previously expanded section
      setExpandedSectionIndex(sectionIndex);
      if (checkedItem) updateFacetAPI();
    }
  };

  function updateFacetAPI() {
    setLoading(true);
    let selectedTypeSendParams;
    if (currentType == staticConfig.database || currentType == staticConfig.journal || currentType == staticConfig.ebook) {
      selectedTypeSendParams = conProvider.getInitialCurrentTypeArr(currentType)
    } else {
      selectedTypeSendParams = selectedTypeArr
    }
    let tempJson = {
      "isFrom": isFrom,
      "menuItemId": menuItemId,
      "facetsType": isFrom == staticConfig.Universal ? conProvider.getFacetsType(staticConfig.customInstituteContent) : conProvider.getFacetsType(currentType),
      "type": selectedTypeSendParams,
      "subjectName": selectedSubjectNames,
      "publisherName": selectedPublisherNames,
      "first": pagingCount,
      "skip": 0,
      "keyword": searchText
    };
    // console.log('tempJson:======>', JSON.stringify(tempJson));
    updateFacetsForContent(tempJson);
  }

  function handleCheckboxClick(sectionIndex, itemIndex, item) {
    setData((prevData) => {
      const updatedData = [...prevData];
      const currentItem = updatedData[sectionIndex]?.data[itemIndex];
      if (!currentItem?.hasOwnProperty('isSelected')) {
        // If the 'isSelected' property doesn't exist, initialize it as false
        currentItem['isSelected'] = false;
      }
      // Toggle the 'isSelected' property
      currentItem.isSelected = !currentItem.isSelected;
      setCheckedItem(item);
      setApplyEnabled(true);
      const keys = Object.keys(currentItem);
      setSelectedSubjectNames((prevNames) => {
        if (keys.includes('subjectName')) {
          if (currentItem.isSelected && !prevNames.includes(currentItem.subjectName)) {
            return [...prevNames, currentItem.subjectName];
          }
          return prevNames.filter(name => name !== currentItem.subjectName);
        }
        return prevNames;
      });

      setSelectedPublisherNames((prevNames) => {
        if (keys.includes('publisherName')) {
          if (currentItem.isSelected && !prevNames.includes(currentItem.publisherName)) {
            return [...prevNames, currentItem.publisherName];
          }
          return prevNames.filter(name => name !== currentItem.publisherName);
        }
        return prevNames;
      });

      setSelectedTypeArr((prevTypes) => {
        if (keys.includes('type')) {
          if (currentItem.isSelected && !prevTypes.includes(currentItem.type)) {
            return [...prevTypes, currentItem.type];
          }
          return prevTypes.filter(type => type !== currentItem.type);
        }
        return prevTypes;
      });

      return updatedData;
    });
  };

  const getSelectedItems = () => {
    if (connection.isConnected || isFrom === screenNames.UniversalSearchSavedArticle) {
      const selectedItems = checkdata?.filter((item) => item.isSelected);
      const selectedIds = selectedItems?.map((item) => item.id);
      if (isFrom === staticConfig.eResources || isFrom === staticConfig.Universal) {
        let subjectNames = [];
        let publisherNames = [];
        let typeArr = [];
        if (data) {
          const selectedItemsArray = data.flatMap((section) =>
            section.data.filter((item) => item.isSelected)
          );
          selectedItemsArray.forEach(item => {
            const keys = Object.keys(item);
            if (keys.includes('subjectName')) {
              subjectNames.push(item.subjectName);
            }
            if (keys.includes('publisherName')) {
              publisherNames.push(item.publisherName);
            }
            if (keys.includes('type')) {
              typeArr.push(item.type);
            }
          });
        }
        if (selectRadioBtn) {
          let tempJson = {
            "sortBy": selectedIds,
            "source": isFrom,
            "target": menuName,
            "targetId": menuItemId,
          };
          analyticsProvider.sortPosthogEvent(tempJson)
          storeData(selectedIds[0].toString());
        }
        sortEResource(selectedIds[0].toString(), subjectNames, publisherNames, typeArr);
        goBack(true);
      } else if (isFrom === screenNames.UniversalOAArticle) {
        const selectedOATitlesArray = OATypeList.filter(item => item.isSelected).map(item => item.title);
        const selectedOADateList = OADateFilterList.filter(item => item.isSelected)
        if (selectedYearText?.length > 0 && selectedYearText?.length !== 4 && selectedYearText?.length !== 9) {
          let props = {
            type1: toastProvider.TOAST_ERROR,
            title1: translate("CUSTOM_RANGE_ERROR")
          }
          toastProvider.show(props);
        } else {
          getSelectedFilterItem(selectedOATitlesArray, selectedOADateList, selectedYearText);
          goBack(true);
        }
      } else if (isFrom === screenNames.UniversalSearchSavedArticle) {
        const selectedOASavedArticleList = savedArticleTypeList.filter(item => item.isSelected).map(item => item.title);
        sortEResource(selectedIds[0].toString(), selectedOASavedArticleList);
        goBack(true);
      }
    } else {
      let props = {
        type1: toastProvider.TOAST_ERROR,
        title1: translate("PLEASE_CONNECT")
      }
      toastProvider.show(props);
    }
  };

  const searchFun = (text) => {
    const numericText = text.replace(/\D/g, '');
    setSelectedYearText(numericText);
  
    if (numericText.length < 4) {
      setApplyEnabled(false);
      seterrorDate(numericText.length > 0);
      return;
    }
  
    const yearPart = numericText.slice(0, 4);
    const rangePart = numericText.slice(4);
    const formattedText = rangePart ? `${yearPart}-${rangePart}` : yearPart;
    setSelectedYearText(formattedText);
  
    if (!rangePart) {
      setApplyEnabled(true);
      seterrorDate(false);
      return;
    }
    const isValidRange = parseInt(rangePart) >= parseInt(yearPart);
    setApplyEnabled(isValidRange);
    seterrorDate(!isValidRange);
  };

  const clearAllDateCheckBox = () => {
    setfocusYearText(true)
    const updatedOADateList = OADateFilterList.map(item => ({ ...item, isSelected: false }));
    setOADateFilterList(updatedOADateList);

    const hasSelectedOAType = OATypeList.some(item => item.isSelected);
    // console.log('hasSelectedOAType', hasSelectedOAType);
    if (!hasSelectedOAType) setApplyEnabled(false)

  }

  function facetTitle(sectionTitle) {
    if (sectionTitle == 'publisher') {
      return title = translate("PUBLISHERS")
    } else if (sectionTitle == 'subject') {
      return title = translate("SUBJECTS")
    } else if (sectionTitle == 'type') {
      return title = translate("TYPES")
    }
  }

  function renderFacetItemTitle(item) {
    if (item.subjectName) {
      return item.subjectName
    } else if (item.publisherName) {
      return item.publisherName
    } else if (item.type) {
      return conProvider.renderFacetItemTitle(item.type)
    }
  }

  const openAccessFilter = () => {
    setIsFilterByTypeExpanded(!isFilterByTypeExpanded)
    setIsFilterByDateExpanded(!isFilterByDateExpanded)
  }

  const renderPlaceHolder = () => {
    const placeholderItems = Array.from({ length: 3 }, (_, index) => (
      <View key={index} style={styles.placeHoldersectionExpandedListView}>
        <PlaceholderMedia
          color={EStyleSheet.value("$bg02")}
          style={{
            height: moderateScale(18),
            width: moderateScale(18),
          }}
        />
        <PlaceholderLine style={{ height: moderateScale(12), marginStart: moderateScale(8) }} noMargin={true} color={EStyleSheet.value('$bg02')} />
      </View>
    ));

    return (
      <Placeholder Animation={Fade}>
        {placeholderItems}
      </Placeholder>
    );
  };

  const renderItem = (sectionItem, sectionIndex) => {
    const isSectionExpanded = sectionIndex === expandedSectionIndex;

    if (!sectionItem.data || sectionItem.data.length === 0) {
      // If data is null, don't render the section
      return null;
    }
    if (sectionItem.key === 'type' && (currentType == staticConfig.database || currentType == staticConfig.ebook || currentType == staticConfig.journal)) {
      // If currentType is database || ebook || journal, don't render the "type" section
      return null;
    }
    return (
      <>
        <View style={styles.seperator2} />
        <TouchableOpacity activeOpacity={0.6} style={styles.sectionBtn} onPress={() => toggleSection(sectionIndex)}>
          <View style={styles.sectionItemView}>
            <Text style={[CommonFontStyles.header1_bold, styles.sectionTitle]}>
              <Text>{facetTitle(sectionItem.key)}</Text>
            </Text>
            {
              sectionItem.key == "subject" &&
              <Text style={[CommonFontStyles.subTitle1_bold,
              styles.sectionOtherTitle,]}>
                <Text>{translate('SUBJECTS_DESC')}</Text>
              </Text>
            }
          </View>
          <CustomIcon
            style={styles.dropdownBtn}
            name={isSectionExpanded ? 'icon-down-line' : 'icon-right-line'}
            size={moderateScale(14, 0.3)}
          />
        </TouchableOpacity>
        {isSectionExpanded && (
          loading ?
            renderPlaceHolder()
            :
            <FlatList
              data={sectionItem.data}
              nestedScrollEnabled={true}
              persistentScrollbar={true}
              style={styles.sectionExpandedListView}
              renderItem={({ item, index }) => (
                <TouchableOpacity
                  style={styles.subview}
                  onPress={() => handleCheckboxClick(sectionIndex, index, sectionItem)}>
                  <CheckBox
                    onClick={() => { }}
                    isChecked={item.isSelected}
                    checkBoxColor={EStyleSheet.value('$primary')}
                  />
                  <Text style={[CommonFontStyles.subTitle1_bold, styles.subTitleTxt]} numberOfLines={1}>
                    {renderFacetItemTitle(item)}
                  </Text>
                  <Text style={[CommonFontStyles.body3, styles.subTitleTxtCount]}>
                    {item.count}
                  </Text>
                </TouchableOpacity>
              )}
              keyExtractor={keyExtractor}
              ListFooterComponent={renderFooter}
              onEndReached={() => handleLoadMore(sectionItem)}
              onEndReachedThreshold={2}
            />
        )}
      </>
    )
  }
  function goBack(applyClicked) {
    bottomRef?.current?.close();
    setTimeout(() => { closeCallback(applyClicked) }, 0);
  }

  function resetAll() {
    const selectedItems = checkdata?.filter((item) => item.isSelected);
    const selectedIds = selectedItems?.map((item) => item.id);
    if (selectedIds == 1) {
      selectRadioItem(1);
      setApplyEnabled(true);
    } else {
      setApplyEnabled(false);
    }
    if (isFrom === staticConfig.eResources || isFrom === staticConfig.Universal) {
      const updatedDataArray = oldFacetsList.map((section) => {
        return {
          ...section,
          data: section.data.map((item) => {
            return { ...item, isSelected: false };
          }),
        };
      });
      setData(updatedDataArray);
      setSelectedPublisherNames([]);
      setSelectedTypeArr([]);
      setSelectedSubjectNames([]);
    } else if (isFrom === screenNames.UniversalOAArticle) {
      const updatedOATypeList = OATypeList.map(item => ({ ...item, isSelected: false, }));
      setOATypeList(updatedOATypeList);
      const updatedOADateList = OADateFilterList.map(item => ({ ...item, isSelected: false, }));
      setOADateFilterList(updatedOADateList);
      setSelectedYearText("");
      setApplyEnabled(false);
    } else if (isFrom === screenNames.UniversalSearchSavedArticle) {
      const updatedsavedArticleList = savedArticleTypeList.map(item => ({ ...item, isSelected: false, }));
      setSavedArticleTypeList(updatedsavedArticleList);
    }
  }

  const handleOATypeClick = (index) => {
    setOATypeList((prevList) => {
      const updatedList = [...prevList];
      updatedList[index].isSelected = !updatedList[index].isSelected;
      return updatedList;
    });
    setApplyEnabled(true);
  };

  const handleOADateClick = (index) => {
    setOADateFilterList((prevList) => {
      return prevList.map((item, i) => ({
        ...item,
        isSelected: i === index,
      }));
    });
    setApplyEnabled(true);
    setSelectedYearText("")
    if (Keyboard.isVisible()) {
      Keyboard.dismiss()
    }
  };

  const handleOASavedArticleTypeClick = (index) => {
    setSavedArticleTypeList((prevList) => {
      const updatedList = [...prevList];
      updatedList[index].isSelected = !updatedList[index].isSelected;
      return updatedList;
    });
    setApplyEnabled(true);
  };

  const snapPoints = () => {
    if (focusYearText) {
      return ['95%'];
    } else if (data?.length > 0 || isFrom === screenNames.UniversalOAArticle || isFrom === screenNames.UniversalSearchSavedArticle) {
      // If data exists, set the snap point to '88%'
      return ['88%'];
    } else {
      // Otherwise, set the initial snap point to '35%'
      return ['35%'];
    }
  };

  const keyExtractor = (item, index) => item.key + String(index);

  const renderFooter = () => {
    if (!footerLoading) return null;
    return (
      <View style={styles.loaderIndicator}>
        <LoadingView />
      </View>
    );
  };

  const handleLoadMore = (item) => {
    if (item?.data?.length < pagingCount) {
      setNoMoreData(true);
    }

    if (item.data?.length > pagingCount - 1 && !footerLoading) {
      if (!noMoreData) {
        var skipCount = item.data?.length;
        setFooterLoading(true);
        let selectedTypeSendParams;
        if (currentType == staticConfig.database || currentType == staticConfig.journal || currentType == staticConfig.ebook) {
          selectedTypeSendParams = conProvider.getInitialCurrentTypeArr(currentType)
        } else {
          selectedTypeSendParams = selectedTypeArr
        }
        let tempJson = {
          "menuItemId": menuItemId,
          "facetsType": isFrom == staticConfig.Universal ? conProvider.getFacetsType(staticConfig.customInstituteContent) : conProvider.getFacetsType(currentType),
          "type": selectedTypeSendParams,
          "subjectName": selectedSubjectNames,
          "publisherName": selectedPublisherNames,
          "first": pagingCount,
          "skip": skipCount,
          "sectionKey": item.key,
          "keyword": varProvider.searchUniversalText,
          "isFrom": isFrom,
        };
        let hasData = 0;
        if (selectedPublisherNames?.length > 0) hasData++;
        if (selectedTypeArr?.length > 0) hasData++;
        if (selectedSubjectNames?.length > 0) hasData++;
        if (hasData == 1) {
          if (item.key == "Publisher" && selectedPublisherNames?.length > 0) {
            tempJson['publisherName'] = [];
          } else if (item.key == "Subject" && selectedSubjectNames?.length > 0) {
            tempJson['subjectName'] = [];
          } else if (item.key == "Type" && selectedTypeArr?.length > 0) {
            tempJson['type'] = [];
          }
        }
        getFacetsForContent(tempJson);
      } else {
        setNoMoreData(true);
      }
    }
  };

  return (
    <Portal>
      <BottomSheetModal
        ref={bottomRef}
        snapPoints={snapPoints()}
        enableDynamicSizing={false}
        handleIndicatorStyle={{ display: 'none' }}
        backdropComponent={(backdropProps) => (
          <BottomSheetBackdrop {...backdropProps}
            pressBehavior={"collapse"}
            onPress={() => goBack(false)}
            style={styles.backdropComponent}
            opacity={0.5} appearsOnIndex={0} disappearsOnIndex={-1} />)}>
        <View style={[styles.mainContainer]}>
          <View style={styles.rowCenterSpace}>
            <Text style={[CommonFontStyles.header1_bold, styles.title]}>
              {translate('FILTERS')}
            </Text>
            <TouchableOpacity
              activeOpacity={0.5}
              disabled={!applyEnabled}
              hitSlop={moderateScale(10)}
              onPress={() => resetAll()}>
              <Text style={[CommonFontStyles.subTitle1_bold, applyEnabled ? styles.clearBtn : styles.clearBtnDisabled]}>
                {translate('RESET')}
              </Text>
            </TouchableOpacity>
          </View>
          {
            isFrom !== screenNames.UniversalOAArticle &&
            <>
              <View style={styles.seperator} />
              <View style={styles.sortView}>
                <Text style={[CommonFontStyles.header1_bold, styles.title]}>
                  {translate('SORT_BY')}
                </Text>
              </View>
              <View style={styles.radioView}>
                {checkdata.map((item, index) => (
                  <TouchableOpacity activeOpacity={0.5} hitSlop={moderateScale(5)} key={index} onPress={() => selectRadioItem(index)} style={styles.radiosubView}>
                    <RadioButton
                      key={item.id}
                      outerCircleSize={moderateScale(18)}
                      innerCircleSize={moderateScale(9)}
                      innerCircleColor={EStyleSheet.value('$primary')}
                      outerCircleColor={item.isSelected ? EStyleSheet.value('$primary') : EStyleSheet.value("$iconNAV")}
                      value={item.title}
                      onPress={() => selectRadioItem(index)}
                      currentValue={item.isSelected && item.title}
                    />
                    <Text style={[CommonFontStyles.subTitle1_bold, styles.containerItemRight, item.isSelected && styles.containerItemRightSelected]}>{item.title}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </>
          }

          {
            isFrom === screenNames.UniversalOAArticle &&
            <>
              <View style={styles.seperator} />
              <TouchableOpacity activeOpacity={0.6} style={styles.sortView} onPress={openAccessFilter}>
                <View style={styles.sectionItemView}>
                  <View style={styles.mainContainer}>
                    <Text style={[CommonFontStyles.header1_bold, styles.title]}>
                      {translate('FILTER_BY_TYPE')}
                    </Text>
                  </View>
                  <CustomIcon
                    style={styles.dropdownBtn}
                    name={isFilterByTypeExpanded ? 'icon-down-line' : 'icon-right-line'}
                    size={moderateScale(14, 0.3)}
                  />
                </View>
              </TouchableOpacity>
              {isFilterByTypeExpanded && (
                <View style={styles.sortUniversalView}>
                  {OATypeList?.map((item, index) => (
                    <TouchableOpacity
                      key={item.id}
                      style={[styles.subview, styles.radioUniversalView]}
                      onPress={() => handleOATypeClick(index)}>
                      <CheckBox
                        onClick={() => { }}
                        isChecked={item.isSelected}
                        checkBoxColor={EStyleSheet.value('$primary')}
                      />
                      <Text style={[CommonFontStyles.subTitle1_bold, styles.subTitleTxt]}>
                        {item.displayTitle}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              )}
              <View style={styles.seperator} />
              <TouchableOpacity style={styles.sortView} onPress={openAccessFilter}>
                <View style={styles.sectionItemView}>
                  <View style={styles.mainContainer}>
                    <Text style={[CommonFontStyles.header1_bold, styles.title]}>
                      {translate('FILTER_BY_DATE')}
                    </Text>
                  </View>
                  <CustomIcon
                    style={styles.dropdownBtn}
                    name={isFilterByDateExpanded ? 'icon-down-line' : 'icon-right-line'}
                    size={moderateScale(14, 0.3)}
                  />
                </View>
              </TouchableOpacity>
              {isFilterByDateExpanded && (
                <View style={styles.sortUniversalView}>
                  {OADateFilterList?.map((item, index) => (
                    <TouchableOpacity
                      key={item.id}
                      style={[styles.subview, styles.radioUniversalView]}
                      onPress={() => handleOADateClick(index)}>
                      <CheckBox
                        onClick={() => { }}
                        isChecked={item.isSelected}
                        checkBoxColor={EStyleSheet.value('$primary')}
                      />
                      <Text style={[CommonFontStyles.subTitle1_bold, styles.subTitleTxt]}>
                        {renderDateTitle(item.id)}
                      </Text>
                    </TouchableOpacity>
                  ))}
                  <TouchableOpacity
                    activeOpacity={0.6}
                    style={{ flexDirection: 'row' }}>
                    <Text style={[CommonFontStyles.subTitle1_bold, styles.dateRangeTxt]}>
                      {translate("CUSTOM_RANGE")}
                    </Text>
                    <View>
                      <TextInput
                        style={[CommonFontStyles.subTitle1_bold, styles.textBox]}
                        inputMode='numeric'
                        maxLength={9}
                        value={selectedYearText}
                        onChangeText={text => searchFun(text)}
                        onFocus={clearAllDateCheckBox}
                        onBlur={() => setfocusYearText(false)}
                        returnKeyType='done'
                      />
                      <Text style={[CommonFontStyles.body2, styles.yearPlaceholder, errorDate && styles.errorYear]}>
                        {errorDate ? translate('CUSTOM_RANGE_ERROR') : translate('DATE_RANGE_PLACHOLDER')}
                      </Text>
                    </View>
                  </TouchableOpacity>
                </View>
              )}
            </>
          }
          {
            isFrom === screenNames.UniversalSearchSavedArticle &&
            <>
              <View style={styles.seperator} />
              <View style={styles.sortView}>
                <Text style={[CommonFontStyles.header1_bold, styles.title]}>
                  {translate('FILTER_BY_TYPE')}
                </Text>
              </View>
              <View style={[styles.radioView, styles.sortView]}>
                {savedArticleTypeList?.map((item, index) => (
                  <TouchableOpacity
                    key={item.id}
                    disabled={item.count === 0}
                    style={styles.subview}
                    onPress={() => { handleOASavedArticleTypeClick(index) }}>
                    <CheckBox
                      onClick={() => { }}
                      isChecked={item.isSelected}
                      checkBoxColor={item.count === 0 ? EStyleSheet.value('$stroke2') : EStyleSheet.value('$primary')}
                    />
                    <Text style={[CommonFontStyles.subTitle1_bold, styles.subTitleTxt, item.count === 0 && { color: EStyleSheet.value('$stroke2') }]}>
                      {item.title}
                    </Text>
                    <Text style={[CommonFontStyles.body3, styles.subTitleTxtCount, item.count === 0 && { color: EStyleSheet.value('$stroke2') }]}>
                      {item.count}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </>
          }
          <View style={styles.centerView}>
            <FlatList
              scrollEnabled={false}
              data={data}
              keyExtractor={keyExtractor}
              renderItem={({ item, index }) => renderItem(item, index)}
            />
          </View>
          {
            applyButtonShow &&
            <View style={[styles.applyBtnContainer, { paddingBottom: paddingBottom }]}>
              <AppButton
                disabled={isFrom === screenNames.UniversalSearchSavedArticle ? !applyEnabled : !connection.isConnected || !applyEnabled}
                onPress={getSelectedItems}
                title={translate('APPLY')}
                backgroundColor={
                  applyEnabled ?
                    EStyleSheet.value('$primary')
                    : EStyleSheet.value('$skyBlue')
                }
                width={moderateScale(125)}
              />
            </View>
          }
        </View>
      </BottomSheetModal>
    </Portal>
  );
};

export default React.memo(EResourceFilters);
