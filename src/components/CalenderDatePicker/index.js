import React, { useEffect, useState, useRef } from 'react';
import { View } from 'react-native';
import styles from './styles';
import { moderateScale } from '../../utils/Scaling';
import EStyleSheet from 'react-native-extended-stylesheet';
import CalendarPicker from 'react-native-calendar-picker';
import AppButton from '../UtilsButton/AppButton';
import { translate } from '../../locales/i18n';
import moment from 'moment';
import BottomSheet, { BottomSheetBackdrop, BottomSheetScrollView } from '@gorhom/bottom-sheet'
import { Portal } from '@gorhom/portal';

const CalenderDatePicker = ({
  isVisible,
  closeCallback,
  callBackHide,
  minDate,
  maxDate,
  onDateChange,
  onSaveDates,
  filterStartDate,
  filterEndDate,
  filterData,
  isFromOrder
}) => {

  const [startDate, setStartDate] = useState("");
  const [endData, setEndData] = useState("");
  const calendarRef = useRef();
  const bottomRef = useRef(null);

  function goBack() {
    bottomRef?.current?.close();
    setTimeout(() => { closeCallback(), callBackHide() }, 0);
  }

  useEffect(() => {
    filterData.map((item, index) => {
      const sectionKey = Object.keys(item)[0];
      if (sectionKey == 'Date' && item[sectionKey].length != 0) {
        var formattedStartDate = moment(
          item[sectionKey][0].startDate,
          'YYYY-MM-DD',
        );
        var formattedEndDate = moment(
          item[sectionKey][0].endDate,
          'YYYY-MM-DD',
        );
        setStartDate(formattedStartDate)
        setEndData(formattedEndDate)
      } else if (sectionKey == 'Date' && item[sectionKey].length == 0) {
        setStartDate("")
        setEndData("")
      }
    })
  }, [isVisible]);

  useEffect(() => {
    if (isFromOrder && filterStartDate && filterEndDate) {
      setStartDate(filterStartDate)
      setEndData(filterEndDate)
    }
  }, [isFromOrder])

  return (
    <Portal>
      <BottomSheet
        ref={bottomRef}
        enableDynamicSizing
        enablePanDownToClose
        handleIndicatorStyle={styles.handleIndicatorStyle}
        onClose={() => goBack()}
        backdropComponent={(backdropProps) => (
          <BottomSheetBackdrop {...backdropProps}
            pressBehavior={"collapse"}
            onPress={() => goBack()}
            style={styles.backdropComponent}
            opacity={0.5} appearsOnIndex={0} disappearsOnIndex={-1} />)}>
        <BottomSheetScrollView scrollEnabled={false} enableFooterMarginAdjustment>
          <View style={styles.calenderContainer}>
            <View style={styles.subCalenderContainer}>
              <CalendarPicker
                startFromMonday={true}
                allowRangeSelection={true}
                //   minDate={minDate}
                maxDate={maxDate}
                todayBackgroundColor={EStyleSheet.value('$skyBlue')}
                selectedDayColor={EStyleSheet.value('$primary')}
                selectedDayTextColor={EStyleSheet.value('$white')}
                onDateChange={(date, type) => {
                  if (date) {
                    if (type === 'END_DATE') {
                      setEndData(moment(date.toString()).format('YYYY-MM-DD'));
                    } else {
                      setStartDate(moment(date.toString()).format('YYYY-MM-DD'));
                      setEndData("")
                    }
                  }
                  onDateChange(date, type);
                }}
                allowBackwardRangeSelect={true}
                selectedStartDate={startDate}
                selectedEndDate={endData}
                initialDate={startDate == "" ? moment() : startDate}
                ref={calendarRef}
              />
              <View style={styles.btnContainer}>
                <AppButton
                  onPress={() => {
                    closeCallback();
                  }}
                  title={translate('CANCEL')}
                  backgroundColor={EStyleSheet.value('$primary')}
                  width={moderateScale(125)}
                />
                <AppButton
                  onPress={() => {
                    onSaveDates();
                  }}
                  title={translate('ALERT_SAVE')}
                  width={moderateScale(125)}
                  disabled={filterStartDate != "" && filterEndDate != "" ? false : true}
                  backgroundColor={
                    filterStartDate != "" && filterEndDate != ""
                      ? EStyleSheet.value('$primary')
                      : EStyleSheet.value('$skyBlue')
                  }
                />
              </View>
            </View>
          </View>
        </BottomSheetScrollView>
      </BottomSheet>
    </Portal>
  );
};
export default CalenderDatePicker;
