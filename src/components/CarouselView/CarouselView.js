import {
  Modal,
  TouchableOpacity,
  View,
  Text,
} from 'react-native';
import React, { useState, useEffect } from 'react';
import {
  Directions,
  Gesture,
  GestureDetector,
  GestureHandlerRootView,
} from 'react-native-gesture-handler';
import styles from './styles';
import AsyncStorage from '@react-native-async-storage/async-storage';
import config from '../../config/config';
import FastImage from 'react-native-fast-image';
import { translate } from '../../locales/i18n';
import { moderateScale } from '../../utils/Scaling';
import Animated, {
  useAnimatedStyle,
  interpolate,
  withTiming,
  useSharedValue,
  runOnJS
} from 'react-native-reanimated';
import DeviceInfo from 'react-native-device-info';


const duration = 300;
const maxVisibleItems = 3;
const dragValue = DeviceInfo.isTablet() ? 215 : 160

function Card({
  index,
  data,
  item,
  callBackViewDetail,
  callBackMarkAsRead,
  callBackCta,
  activeIndex,
  updateActiveIndex,
  btnDisabledStatus,
  updateBtnDisableStatus
}) {
  const CARD_WIDTH = '100%';
  const CARD_HEIGHT =
    item?.title?.length > 512 ? moderateScale(196) : moderateScale(176, 0.4);
  const stylez = useAnimatedStyle(() => {
    return {
      position: 'absolute',
      zIndex: data.length - index,
      opacity:
        index < activeIndex.value + maxVisibleItems - 1
          ? interpolate(
            activeIndex.value,
            [index - 1, index, index + 1],
            [1, 1, 1],
          )
          : index === activeIndex.value + maxVisibleItems - 1
            ? withTiming(1)
            : withTiming(0),
      transform: [
        {
          translateY: interpolate(
            activeIndex.value,
            [index - 1, index, index + 1],
            [-10, 1, dragValue],
          ),
        },
        {
          scale: interpolate(
            activeIndex.value,
            [index - 1, index, index + 1],
            [0.96, 1, 1],
          ),
        },
      ],
    };
  });

  return (
    <Animated.View
      style={[
        styles.cardContainer,
        stylez,
        {
          width: CARD_WIDTH,
          height: CARD_HEIGHT,
        },
      ]}>
      <TouchableOpacity
        activeOpacity={1}
        onPress={async () => {
          if (!btnDisabledStatus) {
            if (index < data.length - 1) {
              try {
                await AsyncStorage.setItem(
                  'storedActiveIndex',
                  JSON.stringify(index),
                );
              } catch (e) {
                // console.log(e);
              }
            }
            callBackCta(data[index]);
          } else {
            updateBtnDisableStatus()
          }
        }}
        style={styles.cardContainerBtn}>
          <View style={{flexDirection:"row"}}>
        <View style={styles.titleContainer}>
          <Text numberOfLines={item.description ? 2 : 4} ellipsizeMode="tail" style={styles.textTitle}>
            {item.title}
          </Text>
          <Text numberOfLines={4} ellipsizeMode="tail" style={styles.textDesc}>
            {item.description}
          </Text>
        </View>
        <FastImage
          key={new Date().getTime()}
          style={styles.img}
          source={{
            uri: item.announcementImage
              ? item.announcementImage
              : config.flashPlaceHolderImg,
          }}
        />
        </View>
        <View style={styles.btnContainer}>
          <TouchableOpacity
            hitSlop={styles.hitSlop}
            onPress={async () => {
              if (index < data.length - 1) {
                try {
                  await AsyncStorage.setItem(
                    'storedActiveIndex',
                    JSON.stringify(index),
                  );
                } catch (e) {
                  // console.log(e);
                }
              }
              callBackViewDetail(data[index]);
            }}>
            <Text style={styles.viewDetailBtn}>
              {translate('VIEW_DETAILS')}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            hitSlop={styles.hitSlop}
            onPress={() => {
              if (index == data.length - 1) {
                updateActiveIndex()
              }
              callBackMarkAsRead(data[index]);
            }}>
            <Text style={styles.markReadBtn}>{translate('MARK_READ')}</Text>
          </TouchableOpacity>
        </View>



      </TouchableOpacity>

    </Animated.View>
  );
}

const CarouselView = props => {
  const [isVisible, setIsVisible] = useState(false);
  const [opacityValue, setOpacityValue] = useState(1);
  const [cardList, setCardList] = useState([]);
  const [isDisable, setIsDisable] = useState(false)

  const activeIndex = useSharedValue(0);
  const flingUp = Gesture.Fling()
    .direction(Directions.UP)
    .onStart(() => {
      if (activeIndex.value === 0) {
        return;
      }
      runOnJS(setIsDisable)(true);
      activeIndex.value = withTiming(activeIndex.value - 1, { duration });
    });
  const flingDown = Gesture.Fling()
    .direction(Directions.DOWN)
    .onStart(() => {
      if (activeIndex.value === props.flashMsgList.length - 1) {
        return;
      }
      runOnJS(setIsDisable)(true);
      activeIndex.value = withTiming(activeIndex.value + 1, { duration });
    });

  useEffect(() => {
    AsyncStorage.getItem('storedActiveIndex').then(async storedActiveIndex => {
      if (storedActiveIndex != '' && storedActiveIndex != null) {
        callOpacityFunction();
        // activeIndex.value = withTiming(parseInt(storedActiveIndex), 0);
        activeIndex.value = parseInt(storedActiveIndex);
        setOpacityValue(0);
        try {
          await AsyncStorage.removeItem('storedActiveIndex');
        } catch (e) {
          // saving error
        }
      } else {
        setOpacityValue(1);
      }
    });
  }, []);

  useEffect(() => {
    setIsVisible(true);
    setCardList(props.flashMsgList)
  }, [props.flashMsgList]);

  const callOpacityFunction = () => {
    setTimeout(() => {
      setOpacityValue(1);
    }, 10);
  };

  const updateBtnDisableStatus = () => {
    (setIsDisable)(false);
  };

  return (
    <Modal
      statusBarTranslucent={true}
      style={styles.modalContainer}
      transparent={true}
      visible={isVisible}>
      <GestureHandlerRootView style={styles.modalContainer}>
        <TouchableOpacity
          style={[styles.carouselBackgroundBtn, { opacity: opacityValue }]}
          onPress={() => {
            setIsVisible(false), props.callbackVisibleHideFlash();
          }}
        />
        <GestureDetector gesture={Gesture.Exclusive(flingUp, flingDown)}>
          <View style={{ opacity: opacityValue }}>
            {cardList.map((item, index) => {
              return (
                <Card
                  key={index}
                  item={item}
                  index={index}
                  callBackViewDetail={item => {
                    props.callBackViewDetail(item);
                  }}
                  callBackMarkAsRead={item => props.callBackMarkAsRead(item)}
                  data={cardList}
                  callBackCta={item => props.callBackCta(item)}
                  activeIndex={activeIndex}
                  updateActiveIndex={() => {
                    activeIndex.value = withTiming(activeIndex.value - 1, { duration });
                  }}
                  btnDisabledStatus={isDisable}
                  updateBtnDisableStatus={() => { updateBtnDisableStatus() }}
                />
              );
            })}
          </View>
        </GestureDetector>
      </GestureHandlerRootView>
    </Modal>
  );
};

export default CarouselView;
