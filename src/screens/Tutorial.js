import React, {
  useCallback,
  useEffect,
  useRef,
  useState,
  memo,
} from 'react';
import {
  Animated,
  BackHandler,
  Dimensions,
  FlatList,
  Image,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { CommonActions, useNavigation, useRoute } from '@react-navigation/native';
import EStyleSheet from 'react-native-extended-stylesheet';

import styles from '../styles/Tutorial';
import { translate } from '../locales/i18n';
import * as varProvider from '../utils/VarProvider';
import * as analyticsProvider from '../utils/AnalyticsProvider';
import screenNames from '../config/screenNames';
import guideImageJson from '../config/guideImageJson';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const SLIDES = guideImageJson.LearnMore;
const LAST_INDEX = SLIDES.length - 1;

const Tutorial = () => {
  const navigation = useNavigation();
  const { params } = useRoute();
  const refScreen = params?.refScreen ?? null;
  const screenName = params?.screenName ?? null;

  const [activeIndex, setActiveIndex] = useState(0);
  const [screenWidth, setScreenWidth] = useState(SCREEN_WIDTH);
  const flatRef = useRef(null);
  const scrollX = useRef(new Animated.Value(0)).current;

  const skip = useCallback(() => {
    navigation.goBack();
  }, [navigation, screenName]);

  const next = useCallback(() => {
    if (activeIndex === LAST_INDEX) return skip();
    flatRef.current?.scrollToIndex({ index: activeIndex + 1, animated: true });
  }, [activeIndex, skip]);

  const onHardwareBack = useCallback(() => {
    navigation.dispatch(CommonActions.goBack());
    return true;
  }, [navigation]);

  const onViewableItemsChanged = useRef(
    ({ viewableItems }) => {
      if (viewableItems?.length) setActiveIndex(viewableItems[0].index);
    }
  ).current;

  useEffect(() => {
    const dimSub = Dimensions.addEventListener('change', ({ window }) =>
      setScreenWidth(window.width)
    );

    BackHandler.addEventListener('hardwareBackPress', onHardwareBack);

    varProvider.currentScreen = screenNames.Tutorials;
    analyticsProvider.logAnalyticsJson('ScreenView', {
      name: screenNames.Tutorials,
      previous: refScreen ?? '',
    });

    return () => {
      dimSub?.remove?.();
      BackHandler.removeEventListener('hardwareBackPress', onHardwareBack);

      analyticsProvider.logAnalyticsJson('ScreenView', {
        name: refScreen ?? '',
        previous: screenNames.Tutorials,
      });
      varProvider.currentScreen = refScreen;
    };
  }, [onHardwareBack, refScreen]);

  const RenderItem = memo(({ item }) => (
    <View style={{ width: screenWidth, flex: 1, justifyContent: 'flex-end' }}>
      <View style={styles.guideImageView}>
        <Image source={item.img} style={styles.guideImages} resizeMode="contain" />
      </View>
      <View style={styles.guideTextView}>
        <Text style={styles.guideTextTitle}>{item.title}</Text>
        <Text style={styles.guideSubText}>{item.subText}</Text>
      </View>
    </View>
  ));

  const PaginationDots = () => (
    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
      {SLIDES.map((_, i) => {
        const opacity = scrollX.interpolate({
          inputRange: [
            (i - 1) * screenWidth,
            i * screenWidth,
            (i + 1) * screenWidth,
          ],
          outputRange: [0.4, 1, 0.4],
          extrapolate: 'clamp',
        });

        return (
          <Animated.View
            key={`dot-${i}`}
            style={{
              opacity,
              width: 10,
              height: 10,
              borderRadius: 5,
              backgroundColor: EStyleSheet.value('$primary'),
              marginHorizontal: 4,
            }}
          />
        );
      })}
    </View>
  );

  return (
    <View style={{ flex: 1 }}>
      {/* Slides */}
      <View style={styles.guideModal}>
        <Animated.FlatList
          ref={flatRef}
          data={SLIDES}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          keyExtractor={(_, i) => i.toString()}
          renderItem={({ item }) => <RenderItem item={item} />}
          onScroll={Animated.event(
            [{ nativeEvent: { contentOffset: { x: scrollX } } }],
            { useNativeDriver: false }
          )}
          onViewableItemsChanged={onViewableItemsChanged}
          viewabilityConfig={{ viewAreaCoveragePercentThreshold: 50 }}
          extraData={screenWidth}
          getItemLayout={(_, index) => ({
            index,
            length: screenWidth,
            offset: screenWidth * index,
          })}
        />
      </View>

      <View style={styles.buttonWrapper}>
        <View
          style={[
            styles.buttonContainer,
            {
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
            },
          ]}
        >
          <TouchableOpacity hitSlop={20} activeOpacity={0.5} onPress={skip}>
            <Text style={styles.buttonSkip}>{translate('TUTORIAL_SKIP')}</Text>
          </TouchableOpacity>

          <PaginationDots />

          <TouchableOpacity hitSlop={20} activeOpacity={0.5} onPress={next}>
            <Text style={styles.buttonDone}>
              {activeIndex === LAST_INDEX
                ? translate('TUTORIAL_GOTIT')
                : translate('NEXT')}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

export default Tutorial;
