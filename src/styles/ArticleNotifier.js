import { Platform } from 'react-native';
import EStyleSheet from 'react-native-extended-stylesheet';
import { moderateScale } from '../utils/Scaling';
import DeviceInfo from 'react-native-device-info';

const styles = EStyleSheet.create({
  //Main Notifier
  container: {
    flex: 1,
    backgroundColor: '$white',
  },
  row: {
    flexDirection: 'row'
  },
  linearGradientView: {
    height: DeviceInfo.hasDynamicIsland()
      ? moderateScale(100)
      : moderateScale(90),
  },

  headerView: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingStart: moderateScale(14),
    marginTop: DeviceInfo.hasDynamicIsland()
      ? moderateScale(40)
      : moderateScale(30),
  },

  headerBtn: {
    top: moderateScale(10),
    bottom: moderateScale(10),
    left: moderateScale(10),
    right: moderateScale(10),
  },

  headerIcon: {
    color: '$primary',
    paddingRight: moderateScale(16, 0.3),
  },

  headerTitle: {
    color: '$text1',
    flex: 1,
  },

  title: {
    color: '$text1',
    flex: 1
  },

  separatorLine: {
    backgroundColor: '$bg02',
    height: moderateScale(1),
  },

  mainNotifierContainer: {
    backgroundColor: '$white',
    flex: 1,
  },

  textContainer: {
    marginTop: moderateScale(12),
    marginBottom: moderateScale(20),
    paddingHorizontal: moderateScale(16),
  },

  loadingView: {
    flex: 1,
    alignItems: 'center',
    marginTop: moderateScale(16),
    justifyContent: 'center',
  },

  paddingHorizontal: {
    paddingHorizontal: moderateScale(18),
  },

  separator: {
    height: moderateScale(1),
    backgroundColor: '$stroke1',
    marginTop: moderateScale(10),
    marginBottom: moderateScale(14),
  },

  footerLoading: {
    marginBottom:
      Platform.OS == 'android' ? moderateScale(50) : moderateScale(20),
  },

  loaderIndicator: {
    paddingVertical: moderateScale(12),
    borderTopWidth: 1,
    borderColor: '#CED0CE',
    alignItems: 'center',
    marginBottom: moderateScale(20),
  },

  //filter
  mainNotifierCardContainer: {
    backgroundColor: '$white',
    flex: 1,
    flexDirection: 'row',
  },

  flex: {
    flex: 1,
  },

  rowCenter: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  senderIconView: {
    borderRadius: 4,
    marginRight: moderateScale(10, 0.3),
  },

  icon: {
    color: '$iconOther',
  },

  spaceSeparator: {
    marginHorizontal: moderateScale(6),
  },

  instituteTitle: {
    flex: 1,
    marginRight: moderateScale(25),
    // textAlign: 'center',
    color: '$text5',
  },

  isNewTag: {
    backgroundColor: '$bg02',
    paddingVertical: moderateScale(4, 0.2),
    paddingHorizontal: moderateScale(8, 0.2),
    borderRadius: moderateScale(20),
    marginRight: moderateScale(15, 0.3),
  },

  newTagTxt: {
    color: '$primary',
  },

  title: {
    color: '$text1',
    paddingTop: moderateScale(8),
    paddingBottom: moderateScale(12),
    width: '100%',
  },

  rowCenterSpace: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  domainTxt: {
    color: '$text9',
  },
  applyFilterTxtContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    margin: moderateScale(4),
    paddingVertical: moderateScale(6),
    // paddingHorizontal: moderateScale(12),
  },
  filterTxtContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    margin: moderateScale(4),
    backgroundColor: '$bg04',
    borderColor: '$primary',
    borderWidth: moderateScale(1),
    borderRadius: moderateScale(4),
    paddingVertical: moderateScale(6),
    paddingHorizontal: moderateScale(12),
  },
  filterTxt: {
    color: '$text3',
  },
  chipIconWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'column',
    marginLeft: moderateScale(10),
  },
  iconOutlined: {
    color: "$primary",
    fontSize: moderateScale(16, .3)
  },

  filterBtn: {
    paddingLeft: 20,
    paddingVertical: 10
  },

  infoStyle: {
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '$white',
    height: moderateScale(22),
    width: moderateScale(22),
    borderRadius: moderateScale(22) / 2,
    zIndex: 999,
    shadowColor: "$shadow2",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.23,
    shadowRadius: 2.62,
    elevation: 4,
  },
  card: {
    height: moderateScale(90),
    width: moderateScale(144),
    paddingVertical: moderateScale(12),
    paddingHorizontal: moderateScale(8),
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '$white',
    borderRadius: moderateScale(4),
    shadowColor: "$shadow2",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.23,
    shadowRadius: 2.62,
    elevation: 4,
  },
  fontSmall: {
    fontSize: moderateScale(12, .3)
  },
  cardText: {
    color: '$text3',
  },
  cardPriceText: {
    color: '$text3',
  },
  statusContainer: {
    paddingHorizontal: moderateScale(8)
  },
  orderBtn: {
    paddingVertical: moderateScale(4),
    paddingHorizontal: moderateScale(4),
    borderRadius: moderateScale(4),
    height: moderateScale(30),
    width: moderateScale(120),
    marginTop: moderateScale(8),
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '$primary'
  },
  orderBtnText: {
    letterSpacing: Platform.OS == 'android' ? 0 : 0.5,
    fontSize: moderateScale(12, .3),
    color: '$white'
  },
  statusText: {
    color: '$text1',
  },
  placeHolderCard: {
    marginStart: moderateScale(2),
    width: moderateScale(126),
    height: moderateScale(76)
  },
  newHeaderSecondRightButtonView: {
    alignItems: "flex-end",
    justifyContent: "center",
  },
  newHeaderRightButtonIcon: {
    color: "$primary",
    padding: moderateScale(4, 0.3),
    fontSize: moderateScale(18, 0.3)
  }
});

export default styles;
