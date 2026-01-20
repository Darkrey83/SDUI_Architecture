import React, { useEffect, useRef, useState } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    ScrollView,
    Dimensions,
} from 'react-native';
import Animated, { useSharedValue } from 'react-native-reanimated';
import { moderateScale } from './Scaling';
import { CommonFontStyles } from '../fonts';
import screenNames from '../config/screenNames';
import { translate } from '../locales/i18n';
import CustomIcon from '../components/CustomIcon';
import EStyleSheet from 'react-native-extended-stylesheet';
import LinearGradient from 'react-native-linear-gradient';
import GradientText from './GradientText';
import * as varprovider from './VarProvider';
import staticConfig from '../config/staticConfig';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const UniversalSearchTabBar = ({ state, descriptors, navigation }) => {
    const tabX = useRef([]);
    const translateX = useSharedValue(0);
    const scrollViewRef = useRef(null);
    const tabWidths = useRef([]);
    const [previousIndex, setPreviousIndex] = useState("");
    // console.log('Previous Tab:', previousIndex, 'Current Tab:', state.index);

    const handleTabPress = (index, route) => {
        // Update animated indicator position
        translateX.value = index * (SCREEN_WIDTH / state.routes.length);

        scrollViewRef.current.scrollTo({
            x: Math.max(tabX.current[index] - moderateScale(40)),
            animated: true,
        });

        // Emit tab press event
        const event = navigation.emit({ type: 'tabPress', target: route.key });
        if (!event.defaultPrevented) {
            navigation.navigate(route.name);
        }
    };

    const onLayoutTab = (event, index) => {
        tabWidths.current[index] = event.nativeEvent.layout.width;
        tabX.current[index] = event.nativeEvent.layout.x;
    };

    useEffect(() => {
        const focusedRoute = state.routes[state.index];
        const focusedIndex = state.index;

        // Update previous index before changing to the new one
        setPreviousIndex(focusedIndex);
        setTimeout(() => {
            varprovider.prevUniversalTabObserver?.next({ previousUniversalTab: getSourceName(previousIndex), currentUniversalTab: getSourceName(state.index), route: focusedRoute.name })
            handleTabPress(focusedIndex, focusedRoute);
        }, 10);

    }, [state.index]);

    const getSourceName = (index) => {
        let source = "";
        if (index === 0) {
            source = staticConfig.eResources
        } else if (index === 1) {
            source = 'OA Articles'
        } else if (index === 2) {
            source = 'Saved Article'
        }
        return source;
    }

    return (
        <View style={styles.tabContainer}>
            <ScrollView
                ref={scrollViewRef}
                horizontal
                showsHorizontalScrollIndicator={false}
                style={{ paddingHorizontal: moderateScale(8) }}
                contentContainerStyle={styles.scrollContainer}>

                {state.routes.map((route, index) => {
                    const { options } = descriptors[route.key];
                    const label = options.tabBarLabel ?? options.title ?? route.name;
                    const isFocused = state.index === index;
                    return (
                        <TouchableOpacity
                            key={route.key}
                            onPress={() => handleTabPress(index, route)}
                            activeOpacity={0.7}
                            style={styles.tabButton}
                            onLayout={(event) => onLayoutTab(event, index)}>
                            {label !== screenNames.UniversalOAArticle ?
                                <Animated.View
                                    style={[styles.tab, isFocused ? styles.focusedTab : styles.unfocusedTab]}>
                                    <Text style={isFocused ? styles.tabActiveLabel : styles.tabLabel}>
                                        {label === screenNames.UniversalSearchContent
                                            ? translate('ERESOURCES')
                                            : label === screenNames.UniversalOAArticle
                                                ? translate('OA_ARTICLES')
                                                : translate('SAVED_ARTICLES')}
                                    </Text>
                                </Animated.View>
                                :
                                <>
                                    <View style={styles.lockView}>
                                        <GradientText angle={180} colors={[EStyleSheet.value("$openAccessLockIcon1"), EStyleSheet.value("$openAccessLockIcon2")]} style={styles.lockIcon}>
                                            <CustomIcon style={styles.lockIcon} name="icon-oa-line" />
                                        </GradientText>
                                        <View style={styles.pipview} />
                                        <Text style={[CommonFontStyles.header1_bold, styles.betaTxt]}>
                                            {translate("BETA")}
                                        </Text>
                                    </View>
                                    <Animated.View style={[isFocused && styles.focusedTab]}>
                                        <LinearGradient
                                            colors={isFocused ? [EStyleSheet.value("$primary"), EStyleSheet.value("$primary")] : [EStyleSheet.value("$openAccessGradient1"), EStyleSheet.value("$openAccessGradient2")]}
                                            start={{ x: 0.0, y: 1.0 }} end={{ x: 1.0, y: 1.0 }}
                                            style={[styles.grediant, styles.oaTab]}>
                                            <TouchableOpacity
                                                activeOpacity={0.7}
                                                onPress={() => handleTabPress(index, route)}
                                                style={[styles.buttonContainer, { backgroundColor: isFocused ? EStyleSheet.value("$primary") : EStyleSheet.value("$bg06") }]}
                                            >
                                                <Text style={isFocused ? styles.oaTabActiveLabel : styles.oaTabLabel}>
                                                    {translate('OA_ARTICLES')}
                                                </Text>
                                            </TouchableOpacity>
                                        </LinearGradient>
                                    </Animated.View>
                                </>
                            }
                        </TouchableOpacity>
                    );
                })}
            </ScrollView>
        </View>
    );
};

const styles = EStyleSheet.create({
    tabContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingBottom: moderateScale(14),
        paddingTop: moderateScale(16),
    },
    scrollContainer: {
        paddingEnd: moderateScale(16),
    },
    tabButton: {
        paddingTop: moderateScale(8),
        marginHorizontal: moderateScale(8),
    },
    tab: {
        paddingHorizontal: moderateScale(12),
        paddingVertical: moderateScale(8),
        borderRadius: moderateScale(4),
    },
    oaTab: {
        paddingHorizontal: moderateScale(1.5),
        paddingVertical: moderateScale(1.5),
        borderRadius: moderateScale(6) / 2,
    },
    focusedTab: {
        backgroundColor: '$primary',
        borderRadius: moderateScale(4),
    },
    unfocusedTab: {
        backgroundColor: '#e0e0e0',
    },
    tabLabel: {
        ...CommonFontStyles.subTitle1_bold,
        color: '$iconOther',
    },
    tabActiveLabel: {
        ...CommonFontStyles.subTitle1_bold,
        color: '$white',
    },
    newHeaderSecondRightButtonView: {
        flex: 1,
        alignItems: 'flex-end',
        marginEnd: moderateScale(16),
    },
    newHeaderRightButtonIcon: {
        color: '#333',
        padding: moderateScale(4, 0.3),
        fontSize: moderateScale(18, 0.3),
    },
    sortIcon: {
        flex: 1,
        alignItems: 'flex-end',
        marginEnd: moderateScale(16),
    },
    grediant: {
        justifyContent: 'center',
        alignSelf: 'center',
    },
    buttonContainer: {
        flexDirection: 'row',
        paddingVertical: moderateScale(6),
        alignSelf: 'center',
        justifyContent: 'center',
        borderRadius: moderateScale(6) / 2,
    },
    oaTabLabel: {
        ...CommonFontStyles.subTitle1_bold,
        color: '$iconOther',
        paddingHorizontal: moderateScale(12),
    },
    oaTabActiveLabel: {
        ...CommonFontStyles.subTitle1_bold,
        color: '$white',
        paddingHorizontal: moderateScale(12),
    },
    lockView: {
        position: 'absolute',
        top: 0,
        right: moderateScale(-10),
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        height: moderateScale(16),
        paddingHorizontal: moderateScale(6),
        backgroundColor: '$white',
        borderRadius: moderateScale(10),
        borderWidth: 1,
        borderColor: "$stroke2",
        zIndex: 1,
    },
    lockIcon: {
        fontSize: moderateScale(10, .3),
        color: '$iconOther',
        alignItems: 'center',
    },
    pipview: {
        marginHorizontal: moderateScale(1),
    },
    betaTxt: {
        fontSize: moderateScale(8, .3),
        color: "$scarlet"
    },
});
export default UniversalSearchTabBar;