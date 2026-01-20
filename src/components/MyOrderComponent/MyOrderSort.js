import { View, Text, TouchableOpacity, Platform } from 'react-native'
import React, { useEffect, useMemo, useRef, useState } from 'react'
import PropTypes from 'prop-types';
import { CommonFontStyles } from '../../fonts'
import BottomSheet, { BottomSheetBackdrop, BottomSheetScrollView } from '@gorhom/bottom-sheet'
import { translate } from '../../locales/i18n';
import EStyleSheet from 'react-native-extended-stylesheet';
import CustomIcon from '../CustomIcon';
import { moderateScale } from '../../utils/Scaling';
import { isTablet } from 'react-native-device-info';
import RadioButton from 'radio-button-react-native';
import CalenderDatePicker from '../CalenderDatePicker';
import moment from 'moment';
import AppButton from '../UtilsButton/AppButton';
import { Portal } from '@gorhom/portal';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as connection from '../../utils/Connection';
import * as toastProvider from "../../utils/ToastProvider";

const MyOrderSort = ({ hideCallback, closeCallback, selectedDateFilterFromOrder, startdate, endDate }) => {
    const bottomRef = useRef(null);
    const snapPoints = useMemo(() => ["88%"], []);
    const [filterStartDate, setFilterStartDate] = useState("");
    const [filterEndDate, setFilterEndDate] = useState("");
    const [dateChangeStartDate, setdateChangeStartDate] = useState("");
    const [dateChangeEndDate, setdateChangeEndDate] = useState("");
    const [saveClicked, setSaveClicked] = useState(false);
    const [dateFilterSelected, setDateFilterSelected] = useState(true);
    const [calendarOpened, setCalendarOpened] = useState(false);
    const paddingBottom = Platform.OS == 'android' ? moderateScale(20) : useSafeAreaInsets().bottom;
    const [applyButtonShow, seApplyButtonShow] = useState(false);
    const [applyEnabled, setApplyEnabled] = useState(false);
    const [selectedForPosthog, setSelectedForPosthog] = useState();
    const [minDate, setMinDate] = useState(new Date(2017, 6, 3));
    const [maxDate, setMaxDate] = useState(moment());
    useEffect(() => {
        if (startdate && endDate) {
            setFilterStartDate(startdate);
            setFilterEndDate(endDate);
            setSaveClicked(true);
        }
        setDateFilterSelected(selectedDateFilterFromOrder)
        setTimeout(() => {
            seApplyButtonShow(true);
        }, 500);
    }, [])
    function goBack() {
        bottomRef?.current?.close();
    }

    const radioBtnListener = () => {
        const newDateFilterSelected = !dateFilterSelected;
        setDateFilterSelected(newDateFilterSelected);
        setSelectedForPosthog(newDateFilterSelected)
        setApplyEnabled(true)
    }

    const applyBtnClicked = () => {
        if (connection.isConnectedFun()) {
            hideCallback(dateFilterSelected, selectedForPosthog, filterStartDate, filterEndDate);
            goBack();
        } else {
            let props = {
                IsBottomOffset: true,
                type1: toastProvider.TOAST_ERROR,
                title1: translate("PLEASE_CONNECT")
            }
            toastProvider.show(props);
        }
    }

    const onDateChange = (date, type) => {
        if (date) {
            if (type === 'END_DATE') {
                setdateChangeEndDate(moment(date.toString()).format('YYYY-MM-DD'))
            } else {
                setdateChangeStartDate(moment(date.toString()).format('YYYY-MM-DD'))
            }
        }
    };

    const clearAllFun = () => {
        setdateChangeEndDate("");
        setdateChangeStartDate("");
        setFilterStartDate("")
        setFilterEndDate("")
        setSaveClicked(false);
        setApplyEnabled(true);
        setSelectedForPosthog()
    }

    const calendarCloseCallback = () => {
        setCalendarOpened(false);
        setdateChangeEndDate('');
        setdateChangeStartDate('');
    };

    const onSaveDates = () => {
        setSaveClicked(true)
        setCalendarOpened(false)
        setApplyEnabled(true)
        setFilterStartDate(dateChangeStartDate)
        setFilterEndDate(dateChangeEndDate)
        setdateChangeEndDate(dateChangeEndDate);
        setdateChangeStartDate(dateChangeStartDate);
    }

    return (
        <Portal>
            <BottomSheet
                ref={bottomRef}
                snapPoints={snapPoints}
                enableDynamicSizing={false}
                handleIndicatorStyle={styles.handleIndicatorStyle}
                onClose={() => closeCallback()}
                backdropComponent={(backdropProps) => (
                    <BottomSheetBackdrop {...backdropProps}
                        pressBehavior={"collapse"}
                        onPress={() => goBack()}
                        opacity={0.5} appearsOnIndex={0} disappearsOnIndex={-1} />)}>
                <BottomSheetScrollView scrollEnabled={false} enableFooterMarginAdjustment>
                    <View style={styles.popupMenu}>
                        <View style={styles.rowCenterSpace}>
                            <Text style={[CommonFontStyles.header1_bold, styles.title, styles.paddingHorizontal]}>
                                {translate('FILTERS')}
                            </Text>
                        </View>
                        <View style={styles.seperator} />
                        <View style={styles.sortView}>
                            <Text style={[CommonFontStyles.header1_bold, styles.title, styles.paddingHorizontal]}>
                                {translate('SORT_BY')}
                            </Text>
                        </View>
                        <TouchableOpacity
                            style={[styles.radioViewStyle, styles.paddingHorizontal]}
                            onPress={radioBtnListener}>
                            <RadioButton
                                outerCircleSize={moderateScale(18)}
                                innerCircleSize={moderateScale(9)}
                                innerCircleColor={dateFilterSelected ? EStyleSheet.value("$primary") : EStyleSheet.value("$iconNAV")}
                                outerCircleColor={dateFilterSelected ? EStyleSheet.value("$primary") : EStyleSheet.value("$iconNAV")}
                                value={"DATE_ADDED"}
                                onPress={radioBtnListener}
                                currentValue={dateFilterSelected ? "DATE_ADDED" : ""}
                            />
                            <Text style={[CommonFontStyles.subTitle1_bold, styles.containerItemRight, dateFilterSelected && styles.containerItemRightSelected]}>
                                {translate("DATE_ADDED")}
                            </Text>
                        </TouchableOpacity>
                        <View style={[styles.seperator, styles.marginHorizontal]} />
                        <TouchableOpacity
                            style={[styles.dateFilterView, styles.paddingHorizontal]}
                            onPress={() => {
                                if (!filterEndDate && !filterStartDate)
                                    setCalendarOpened(!calendarOpened)
                            }}>
                            <Text style={[CommonFontStyles.header1_bold, styles.title]}>
                                {translate("DATE")}
                            </Text>
                            <CustomIcon
                                style={styles.dropdownBtn}
                                name={'icon-right-line'}
                                size={moderateScale(14)}
                            />
                        </TouchableOpacity>
                        {
                            saveClicked &&
                            <TouchableOpacity
                                style={styles.dateExpandedFilterView}
                                onPress={() => {
                                    setCalendarOpened(!calendarOpened)
                                }}>
                                <Text style={[CommonFontStyles.subTitle2_medium, styles.containerItemRight]}>
                                    {filterStartDate} {translate("TO")} {filterEndDate}
                                </Text>
                                <TouchableOpacity
                                    style={styles.clearAllView}
                                    onPress={clearAllFun}>
                                    <Text style={[CommonFontStyles.subTitle1_bold, styles.containerItemRight, styles.fontSmall]}>
                                        {translate("CLEAR_ALL")}
                                    </Text>
                                </TouchableOpacity>
                            </TouchableOpacity>
                        }
                        {
                            calendarOpened &&
                            <CalenderDatePicker
                                isFromOrder={true}
                                closeCallback={calendarCloseCallback}
                                onSaveDates={onSaveDates}
                                callBackHide={() => { }}
                                minDate={minDate}
                                maxDate={maxDate}
                                onDateChange={(date, type) => onDateChange(date, type)}
                                filterStartDate={dateChangeStartDate ? dateChangeStartDate : filterStartDate}
                                filterEndDate={dateChangeEndDate ? dateChangeEndDate : filterEndDate}
                                filterData={[]}
                            />
                        }
                    </View>
                </BottomSheetScrollView>
                {
                    applyButtonShow &&
                    <View style={[styles.applyBtnContainer, { paddingBottom: paddingBottom }]}>
                        <AppButton
                            disabled={!applyEnabled}
                            onPress={applyBtnClicked}
                            title={translate('APPLY')}
                            backgroundColor={applyEnabled ? EStyleSheet.value('$primary') : EStyleSheet.value('$skyBlue')}
                            width={moderateScale(125)}
                        />
                    </View>
                }
            </BottomSheet>
        </Portal>
    )
};


const styles = EStyleSheet.create({
    handleIndicatorStyle: {
        display: 'none'
    },
    popupMenu: {
        backgroundColor: "$white",
        borderTopLeftRadius: moderateScale(20),
        borderTopRightRadius: moderateScale(20),
        paddingBottom: isTablet() ? moderateScale(20) : moderateScale(30)
    },
    seperator: {
        marginTop: moderateScale(16),
        height: 0.5,
        backgroundColor: '$text8'
    },
    sortView: {
        marginTop: moderateScale(20),
    },
    rowCenterSpace: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    radioViewStyle: {
        flexDirection: "row",
        alignItems: "center",
        paddingBottom: moderateScale(8),
        paddingTop: moderateScale(16)
    },
    backdropComponent: {
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%'
    },
    containerItemRight: {
        color: '$text5',
        fontSize: moderateScale(14, .3),
        marginStart: moderateScale(10)
    },
    containerItemRightSelected: {
        color: '$text1',
        fontSize: moderateScale(14, .3),
        marginStart: moderateScale(10)
    },
    fontSmall: {
        fontSize: moderateScale(13, .3)
    },
    dateTxt: {
        color: '$text10',
    },
    maincontainer: {
        flexDirection: "row",
        marginBottom: moderateScale(10, .3),
        alignItems: "center"
    },
    textView: {
        paddingBottom: moderateScale(16),
        paddingHorizontal: moderateScale(16)
    },
    dropdownBtn: {
        color: '$primary',
    },
    dateFilterView: {
        paddingVertical: moderateScale(8),
        flex: 1,
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: moderateScale(8)
    },
    dateExpandedFilterView: {
        backgroundColor: '$bg05',
        flex: 1,
        alignItems: 'center',
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginVertical: moderateScale(8),
        paddingHorizontal: moderateScale(8)
    },
    title: {
        color: '$text2',
    },
    applyBtnContainer: {
        bottom: 0, right: 0,
        position: "absolute",
        alignItems: 'center',
        flexDirection: 'row',
        justifyContent: 'flex-end',
        marginHorizontal: moderateScale(16),
    },
    paddingHorizontal: {
        paddingHorizontal: moderateScale(16)
    },
    marginHorizontal: {
        marginHorizontal: moderateScale(16)
    },
    clearAllView: {
        padding: moderateScale(8)
    }
});


MyOrderSort.propTypes = {
    hideCallback: PropTypes.func,
};

export default MyOrderSort;