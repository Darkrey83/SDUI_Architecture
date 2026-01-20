import React, { useState, useEffect } from "react";
import { View, TouchableOpacity, Animated, useWindowDimensions, Platform, Easing } from "react-native";
import { BottomMenuItem } from "./BottomMenuItem";
import { moderateScale } from '../../utils/Scaling';
import { SafeAreaView } from "react-native-safe-area-context";
import EStyleSheet from "react-native-extended-stylesheet";
import * as varProvider from '../../utils/VarProvider';
import Orientation, { LANDSCAPE, useDeviceOrientationChange } from 'react-native-orientation-locker';
import { isTablet } from "react-native-device-info";

export const TabBar = ({ state, descriptors, navigation }) => {
    const [translateValue] = useState(new Animated.Value(0));
    const [tabBarHeight] = useState(new Animated.Value(moderateScale(56, 0.3)));
    const { width } = useWindowDimensions();
    const [axis, setAxis] = useState(0);
    const [refresh, setRefresh] = useState(null)
    const [orientation, setOrientation] = useState(Orientation.getInitialOrientation())
    const [position, setPosition] = useState([{ value: 0 }, { value: null }, { value: null }, { value: null }]);
    const animateSlider = () => {
        if (Platform.OS == 'android' && isTablet()) {
            Animated.spring(translateValue, {
                toValue: state.index == 0 ? 0 : axis,
                velocity: 30,
                useNativeDriver: false,
            }).start();
        } else {
            Animated.spring(translateValue, {
                toValue: state.index == 0 ? 0 : axis,
                velocity: 30,
                useNativeDriver: true,
                bounciness: 10,
            }).start();
        }
    };

    const animateTabBarHeight = (toValue) => {
        Animated.timing(tabBarHeight, {
            toValue,
            duration: 400,
            useNativeDriver: false,
            easing: Easing.inOut(Easing.cubic),
        }).start();
    };

    useDeviceOrientationChange((_orientation) => {
        if (isTablet()) {
            setOrientation(_orientation);
            const newPosition = [{ value: 0 }, { value: null }, { value: null }, { value: null }];
            setPosition(newPosition);
            const newAxis = newPosition[varProvider.activeTabIndex].value;
            setAxis(newAxis);
        }
    });

    useEffect(() => {
        animateSlider();
    }, [state.index, axis]);
    useEffect(() => {
        const sduiObserver = varProvider.sduiObserver.subscribe((data) => {
            if (data) {
                setRefresh(!refresh);
            }
        })
        const hideBottomTabObserver = varProvider.hideBottomTabsObserver.subscribe((data) => {
            if (data?.hideBottomTabs) {
                animateTabBarHeight(0); // Animate to height 0 to hide
            } else {
                animateTabBarHeight(moderateScale(56, 0.3)); // Animate back to original height to show
            }
        });
        return (() => {
            sduiObserver?.unsubscribe();
            hideBottomTabObserver?.unsubscribe();
        })
    }, [refresh])

    useEffect(() => {
        if (position[varProvider.activeTabIndex].value != null) {
            setAxis(position[varProvider.activeTabIndex].value);
        }
    }, [state.index])

    return (
        <SafeAreaView edges={['bottom']} style={style.tabbarMainView}>
            <Animated.View style={[style.subView, { height: tabBarHeight }]}>
                <View style={[style.tabContainer, { width: width }]}>
                    <View style={{ marginHorizontal: width < 480 ? moderateScale(44) : moderateScale(54) }}>
                        <Animated.View
                            style={[
                                style.slider,
                                (isTablet() && orientation?.includes(LANDSCAPE)) && { marginStart: Platform.OS == 'android' ? moderateScale(30) : moderateScale(20) },
                                {
                                    transform: [{ translateX: translateValue }],
                                    width: state.index == 0 ? moderateScale(75)
                                        : state.index == 1 ? moderateScale(110)
                                            : state.index == 2 ? moderateScale(106)
                                                : state.index == 3 ? moderateScale(90)
                                                    : null,
                                },
                            ]}
                        />
                    </View>
                    <View style={style.mainContainer}>
                        <View style={style.subContainer}>
                            {state.routes.map((route, index) => {
                                const { options } = descriptors[route.key];
                                const label =
                                    options.tabBarLabel !== undefined
                                        ? options.tabBarLabel
                                        : options.title !== undefined
                                            ? options.title
                                            : route.name;

                                const isFocused = state.index === index;
                                const onPress = () => {
                                    const event = navigation.emit({
                                        type: "tabPress",
                                        target: route.key,
                                        canPreventDefault: true,
                                    });

                                    if (!isFocused && !event.defaultPrevented) {
                                        navigation.navigate(route.name);
                                    }
                                    // open side menu logic
                                    var newTab = route.name;
                                    var oldTabIndex = varProvider.activeTabIndex;
                                    if (newTab == "Home") {
                                        varProvider.activeTabIndex = 0;
                                    } else if (newTab == "Eresources") {
                                        varProvider.activeTabIndex = 1;
                                    } else if (newTab == "Collections") {
                                        varProvider.activeTabIndex = 2;
                                    } else if (newTab == "ProfileInstitute") {
                                        varProvider.activeTabIndex = 3;
                                    } else {
                                        varProvider.activeTabIndex = 4;
                                    }

                                    if (oldTabIndex != varProvider.activeTabIndex) {
                                        varProvider.isHomeTabChanged = true;
                                        varProvider.isProfileTabChanged = true;
                                        varProvider.isCollectionTabChanged = true;
                                        varProvider.isContentTabChanged = true;
                                        varProvider.isSettingsTabChanged = true;
                                    } else {
                                        //to open the sidemenu (collection and content) when tabbar icon gets pressed again
                                        if (varProvider.activeTabIndex == 2 && varProvider.colDrawer) {
                                            if (varProvider.colDrawer.state.drawerShown) {
                                                varProvider.colDrawer.closeDrawer();
                                            } else {
                                                varProvider.colDrawer.openDrawer();
                                            }
                                        } else if (varProvider.activeTabIndex == 1 && varProvider.conDrawer) {
                                            if (varProvider.conDrawer.state.drawerShown) {
                                                varProvider.conDrawer.closeDrawer();
                                            } else if (varProvider.drawerLockMode != "locked-closed") {
                                                varProvider.conDrawer.openDrawer();
                                            }
                                        }
                                    }
                                };
                                return (
                                    <TouchableOpacity
                                        onLayout={({ nativeEvent }) => {
                                            let { x } = nativeEvent.layout
                                            if (index == varProvider.activeTabIndex) {
                                                if (position[index].value == null) {
                                                    setAxis(x)
                                                    position[index].value = x
                                                }
                                            }
                                        }}
                                        accessibilityRole="button"
                                        accessibilityLabel={options.tabBarAccessibilityLabel}
                                        onPress={onPress}
                                        style={style.bottomMenuItemView}
                                        key={index}>
                                        <BottomMenuItem
                                            iconName={label.toString()}
                                            isCurrent={isFocused}
                                            index={index}
                                        />
                                    </TouchableOpacity>
                                );
                            })}
                        </View>
                    </View>
                </View>
            </Animated.View>
        </SafeAreaView>
    );
};

const style = EStyleSheet.create({
    mainContainer: {
        flex: 1
    },
    subContainer: {
        flex: 1,
        flexDirection: 'row',
        marginHorizontal: moderateScale(40, 0.3)
    },
    tabbarMainView: {
        backgroundColor: '$secondary',
        borderTopEndRadius: 12,
        borderTopStartRadius: 12,
    },
    subView: {
        backgroundColor: "transparent",
        justifyContent: "center",
        borderTopEndRadius: 14
    },
    bottomMenuItemView: {
        alignItems: "center",
        justifyContent: "center",
        flexGrow: 1
    },
    tabContainer: {
        flex: 1,
        borderTopEndRadius: 14,
        borderTopStartRadius: 14,
        backgroundColor: '$secondary',
    },
    slider: {
        height: moderateScale(4),
        position: "absolute",
        top: 0,
        left: moderateScale(14),
        backgroundColor: '$primary',
        shadowColor: '$primary',
        shadowOffset: {
            width: 0,
            height: 4,
        },
        shadowOpacity: 0.30,
        shadowRadius: 4.65,
        elevation: 8,
        borderBottomEndRadius: moderateScale(4, 0.3),
        borderBottomStartRadius: moderateScale(4, 0.3),
    },
});