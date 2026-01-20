import React, { useEffect, useRef, useState } from 'react';
import { View, Text, TouchableOpacity, Keyboard, Platform } from 'react-native';
import { translate } from '../locales/i18n';
import { moderateScale } from './Scaling';
import { CommonFontStyles } from '../fonts';
import EStyleSheet from 'react-native-extended-stylesheet';
import * as varProvider from './VarProvider';
import CustomIcon from '../components/CustomIcon';
import BottomSheetModal, { BottomSheetBackdrop, BottomSheetScrollView } from '@gorhom/bottom-sheet'
import { Portal } from '@gorhom/portal';
import RadioButton from 'radio-button-react-native';
import { isTablet } from 'react-native-device-info';
const NotificationTabBar = ({ state, descriptors, navigation }) => {
    const bottomRef = useRef(null);
    const [openFilter, setOpenFilters] = useState(false)
    const [isFilterApplied, setIsFilterApplied] = useState(false)
    const [filterList, setFilterList] = useState([
        {
            title: "All",
            value: "all",
            isSelected: false,
            name: translate("ALL")
        },
        {
            title: "Unread",
            value: "unread",
            isSelected: false,
            name: translate("UNREAD")
        },
        {
            title: "Read",
            value: "read",
            isSelected: false,
            name: translate("READ")
        },
    ]);

    var sharedBadgeCount = varProvider.badge.route.params.sharedCount
    var announcementBadgeCount = varProvider.badge.route.params.announcementCount

    useEffect(() => {
        const updatedRadioList = filterList.map((radio, index) => ({
            ...radio,
            isSelected: radio.title === "All" ? true : false,
        }));
        setFilterList(updatedRadioList)
    }, [])

    const selectRadioItem = (selectedIndex) => {
        setFilterPreference(filterList[selectedIndex].value, selectedIndex)
        if (selectedIndex == 0) {
            setIsFilterApplied(false)
        } else {
            setIsFilterApplied(true)
        }
    }

    function setFilterPreference(preference, selectedIndex) {
        const updatedRadioList = filterList.map((radio, index) => ({
            ...radio,
            isSelected: index === selectedIndex,
        }));
        setFilterList(updatedRadioList);
    }

    function closeModal() {
        bottomRef?.current?.close();
        setTimeout(() => { setOpenFilters(false) }, 100);
    }

    return (
        <>
            <View style={[styles.tabContainer]}>
                {state.routes.map((route, index) => {
                    const { options } = descriptors[route.key];
                    const label = options.tabBarLabel !== undefined
                        ? options.tabBarLabel
                        : options.title !== undefined
                            ? options.title
                            : route.name;

                    const isFocused = state.index === index;

                    const onPress = () => {
                        const event = navigation.emit({
                            type: 'tabPress',
                            target: route.key,
                        });

                        if (!isFocused && !event.defaultPrevented) {
                            navigation.navigate(route.name);
                        }
                    };
                    return (
                        <TouchableOpacity
                            key={route.key}
                            onPress={onPress}
                            activeOpacity={0.9}
                            style={styles.tabButton}
                            hitSlop={styles.hitSlop}>
                            <View style={isFocused ? styles.flexCenter : styles.activeFlexCenter}>
                                <Text style={[CommonFontStyles.header1_bold, isFocused ? styles.tabActiveLabel : styles.tabLabel]}>{label == "Shared" ? translate("SHARED") : translate("ALERTS")}</Text>
                                {label == "Shared" && sharedBadgeCount != 0 &&
                                    <View style={[styles.badge, { backgroundColor: isFocused ? EStyleSheet.value('$scarlet') : EStyleSheet.value('$text4') }]}>
                                        <Text style={[CommonFontStyles.header1_bold, styles.sharedBadgeCount]}>{sharedBadgeCount}</Text>
                                    </View>}
                                {label == "Alerts" && announcementBadgeCount != 0 &&
                                    <View style={[styles.badge, { backgroundColor: isFocused ? EStyleSheet.value('$scarlet') : EStyleSheet.value('$text4') }]}>
                                        <Text style={[CommonFontStyles.header1_bold, styles.sharedBadgeCount]}>{announcementBadgeCount}</Text>
                                    </View>}
                            </View>
                        </TouchableOpacity>
                    );
                })}
                <View style={{ flex: 1, alignItems: "flex-end" }}>
                    <CustomIcon
                        name='icon-sort-line'
                        color={isFilterApplied ? EStyleSheet.value("$primary") : EStyleSheet.value("$iconOther")}
                        size={moderateScale(20)}
                        onPress={() => {
                            Keyboard.dismiss();
                            setOpenFilters(!openFilter)
                        }} />
                </View>
            </View>
            <Portal>
                {
                    openFilter &&
                    <BottomSheetModal
                        ref={bottomRef}
                        enableDynamicSizing
                        handleIndicatorStyle={{ display: 'none' }}
                        backdropComponent={(backdropProps) => (
                            <BottomSheetBackdrop {...backdropProps}
                                pressBehavior={"collapse"}
                                onPress={() => closeModal()}
                                opacity={0.5} appearsOnIndex={0} disappearsOnIndex={-1} />)}>
                        <BottomSheetScrollView scrollEnabled={false} enableFooterMarginAdjustment>
                            <View style={styles.popupMenu}>
                                <View style={styles.maincontainer}>
                                    <CustomIcon
                                        name='icon-sort-line'
                                        color={EStyleSheet.value("$primary")}
                                        size={moderateScale(20)} />
                                    <Text style={[CommonFontStyles.subTitle1_bold, styles.title]}>{translate("FILTERS")}</Text>
                                </View>
                                {
                                    filterList.map((item, index) => {
                                        return (
                                            <TouchableOpacity style={styles.radioViewStyle}
                                                onPress={() => {
                                                    navigation.emit({
                                                        type: 'filterPress',
                                                        data: { "selectedValue": item.title },
                                                    }),
                                                        selectRadioItem(index),
                                                        closeModal()
                                                }}>
                                                <RadioButton
                                                    outerCircleSize={moderateScale(18)}
                                                    innerCircleSize={moderateScale(9)}
                                                    innerCircleColor={EStyleSheet.value("$primary")}
                                                    outerCircleColor={item.isSelected ? EStyleSheet.value("$primary") : EStyleSheet.value("$iconNAV")}
                                                    value={item.title}
                                                    onPress={() => {
                                                        navigation.emit({
                                                            type: 'filterPress',
                                                            data: { "selectedValue": item.title },
                                                        }),
                                                            selectRadioItem(index),
                                                            setOpenFilters(false);
                                                    }}
                                                    currentValue={item.isSelected && item.title}
                                                />
                                                <Text style={[CommonFontStyles.subTitle2_medium, styles.containerItemRight]}>
                                                    {item.name}
                                                </Text>
                                            </TouchableOpacity>
                                        )
                                    })
                                }
                            </View>
                        </BottomSheetScrollView>
                    </BottomSheetModal>
                }
            </Portal>
        </>
    );
};
const styles = EStyleSheet.create({
    popupMenu: {
        backgroundColor: "$white",
        borderTopLeftRadius: moderateScale(20),
        borderTopRightRadius: moderateScale(20),
        paddingHorizontal: moderateScale(16),
        paddingBottom: isTablet() ? moderateScale(20) : Platform.OS === 'ios' ? moderateScale(40) : moderateScale(20),
        paddingTop: moderateScale(8)
    },
    radioViewStyle: {
        flexDirection: "row",
        alignItems: "center",
        paddingBottom: moderateScale(12),
        paddingTop: moderateScale(12)
    },
    title: {
        color: '$text1',
        fontSize: moderateScale(16, .3),
        marginStart: moderateScale(12)
    },
    tabContainer: {
        flexDirection: 'row',
        backgroundColor: '$white',
        paddingHorizontal: moderateScale(16),
        paddingVertical: moderateScale(20),
    },
    tabButton: {
        alignItems: 'center',
        marginEnd: moderateScale(20),
    },
    flexCenter: {
        flexDirection: 'row',
        borderBottomColor: '$primary',
        borderBottomWidth: moderateScale(2),
        paddingBottom: moderateScale(3)
    },
    activeFlexCenter: {
        flexDirection: 'row',
        borderBottomWidth: moderateScale(0),
        paddingBottom: moderateScale(3),
    },
    sharedBadgeCount: {
        color: "$white"
    },
    badge: {
        borderRadius: moderateScale(20),
        height: moderateScale(18),
        justifyContent: "center",
        marginLeft: moderateScale(5),
        paddingHorizontal: moderateScale(4)
    },
    tabIndicator: {
        height: 0,
        width: moderateScale(50),
        borderTopWidth: 2,
        borderTopColor: '$primary'
    },
    tabWithoutIndicator: {
        height: 0,
        width: moderateScale(50),
    },
    hitSlop: {
        bottom: 12, right: 12, top: 0, left: 0
    },
    tabLabel: {
        color: '$text4',
        marginBottom: moderateScale(4),
    },
    tabActiveLabel: {
        color: '$primary',
        marginBottom: moderateScale(4),
    },
    backdropComponent: {
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%'
    },
    itemList: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    containerItemRight: {
        color: '$text10',
        marginStart: moderateScale(10),
        fontSize: moderateScale(15, .3)
    },
    maincontainer: {
        flexDirection: "row",
        marginBottom: moderateScale(10, .3),
        alignItems: "center"
    },
    textView: {
        paddingBottom: moderateScale(16),
        paddingHorizontal: moderateScale(16)
    }
});
export default NotificationTabBar;