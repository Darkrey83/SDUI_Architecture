import { Platform } from 'react-native';
import EStyleSheet from 'react-native-extended-stylesheet';
import { moderateScale } from '../utils/Scaling';
import DeviceInfo from 'react-native-device-info';
import { getStatusBarHeight } from '../components/IPhoneXHelper';

const topPadding = Platform.OS == "ios" ?
  DeviceInfo.hasDynamicIsland() ? getStatusBarHeight() + moderateScale(40) :
    getStatusBarHeight() + moderateScale(20) :
  DeviceInfo.hasNotch() ? getStatusBarHeight() + moderateScale(24) : getStatusBarHeight() + moderateScale(20)

const styles = EStyleSheet.create({
  mainContainer: {
    flex: 1,
  },
  flatListContainer: {
    marginBottom: 0
  },
  drawerMainContainer: {
    flex: 1,
    paddingTop: topPadding
  },
  headerContainer: {
    flexDirection: "row",
    height: Platform.OS == "ios" ? moderateScale(44, 0.2) : moderateScale(56, 0.2),
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: Platform.OS == "ios" ? 0 : 0,
    marginBottom: 0,
    marginHorizontal: 8,
    flex: 1
  },
  leftButtonContainer: {
    alignItems: "flex-start",
    flex: 1
  },
  leftButton: {
    justifyContent: "center",
    padding: 8,
  },
  headerButtonIcon: {
    color: "$iconOther",
    padding: moderateScale(4, 0.3),
    fontSize: moderateScale(18, 0.3)
  },
  iconOther: {
    fontSize: moderateScale(18, 0.3),
    color: "$iconOther",
    fontWeight: "bold"
  },
  rightButton: {
    alignItems: "flex-end",
    justifyContent: "center",
    padding: moderateScale(8),
  },
  topContainer: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: '$stroke1'
  },
  jaImageContainer: {
    margin: 16,
  },
  jaImageOuterView: {
    backgroundColor: 'white',
    borderRadius: 5,
    borderWidth: 1,
    borderColor: "$bg06",
    padding: 2,
  },
  jaImageView: {
    borderRadius: 5,
    width: moderateScale(58, 0.2),
    height: moderateScale(68, 0.2),
    justifyContent: 'center',
    alignItems: 'center',
  },
  jaRemoteImage: {
    width: moderateScale(58, 0.2),
    height: moderateScale(68, 0.2),
  },
  jaImage: {
    borderRadius: 5,
  },
  rightContainer: {
    marginVertical: 16,
    marginRight: 16,
    flex: 1
  },
  bottomContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 4
  },
  titleText: {
    fontSize: moderateScale(18, 0.3),
    color: "$text1",
  },
  publisherText: {
    color: "$iconOther"
  },
  numOfArticleContainer: {
    alignItems: "flex-start",
    flex: 1
  },
  numOfArticleText: {
    fontSize: moderateScale(14, 0.3),
    color: "$iconOther"
  },
  buttonContainer: {
    flexDirection: "row",
    backgroundColor: "$primary",
    paddingVertical: moderateScale(4),
    paddingRight: moderateScale(4),
    paddingLeft: moderateScale(8),
    borderRadius: moderateScale(5),
    alignItems: 'center'
  },
  buttonText: {
    fontSize: moderateScale(12, 0.3),
    color: "$white",
    marginRight: 2
  },
  buttonIcon: {
    fontSize: moderateScale(12, 0.3),
    color: "$white",
    padding: moderateScale(4, 0.3)
  },
  jaBottomBorder: {
    height: 1,
    width: "100%",
    backgroundColor: "$iconNAV",
  },
  jaItem: {
    flex: 1,
    flexDirection: 'row',
    marginTop: moderateScale(4),
    marginBottom: moderateScale(4),
    marginHorizontal: moderateScale(16),
    padding: moderateScale(12),
    borderRadius: moderateScale(4),
    elevation: 2,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    backgroundColor: '$white'
  },
  jaVolumeItem: {
    marginHorizontal: 16,
    marginVertical: 8,
  },
  jaVolumeView: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  volumeArticleCount: {
    fontSize: moderateScale(12, 0.3),
    color: "#333",
  },
  volumeSelectedArticleCount: {
    color: "$primary"
  },
  jaTitle: {
    color: "$text2",
  },
  volumeTitle: {
    fontSize: moderateScale(14, 0.3),
    color: "#333",
    flex: 1
  },
  volumeTitleSelected: {
    color: "$text8",
  },
  jaAuthor: {
    color: "$text5",
    marginTop: moderateScale(4)
  },
  downloadIcon: {
    fontSize: moderateScale(16, 0.3),
    color: "$iconOther",
    padding: moderateScale(8, 0.3)
  },
  downloadDisabledIcon: {
    fontSize: moderateScale(16, 0.3),
    color: "$stroke2",
    padding: moderateScale(8, 0.3)
  },
  loaderIndicator: {
    paddingVertical: 12,
    borderTopWidth: 1,
    borderColor: "#CED0CE",
    alignItems: "center",
  },
  articleLikeIcon: {
    color: "$like"
  },
  articleDisLikeIcon: {
    color: "$iconOther"
  },
  loadingView: {
    flex: 1,
    alignItems: "center",
  },
  infoStyle: {
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '$white',
    height: moderateScale(22),
    width: moderateScale(22),
    borderRadius: moderateScale(22) / 2,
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
  cardText: {
    color: '$text3',
  },
  fontSmall: {
    fontSize: moderateScale(12, .3)
  },
  row: {
    flexDirection: 'row'
  },
  cardPriceText: {
    color: '$text3',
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
  icon: {
    color: '$iconOther',
  },
  orderDateTxt: {
    fontSize: moderateScale(12),
    color: '$text1',
  },
  orderDetailTxtMargin: {
    marginTop: moderateScale(8)
  },
  placeHolderCard: {
    marginStart: moderateScale(2),
    width: moderateScale(126),
    height: moderateScale(76)
  },
  renderFooterView: {
    backgroundColor: '$bg02',
    marginHorizontal: 16,
    marginVertical: 8,
    padding: 8,
    borderRadius: 6,
    alignItems: 'center'
  },
  iconLink: {
    color: "$iconOther",
    fontSize: moderateScale(14, 0.3)
  },
  userStatusView: {
    marginTop: moderateScale(10)
  },
  disableText: {
    color: "$stroke2",
  },
});

export default styles;