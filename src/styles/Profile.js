
import { Platform } from 'react-native';
import EStyleSheet from 'react-native-extended-stylesheet';
import { moderateScale } from '../utils/Scaling';
import { getStatusBarHeight } from '../components/IPhoneXHelper';
import { isTablet } from 'react-native-device-info';

var statusBarHeight = getStatusBarHeight();

const styles = EStyleSheet.create({
  mainContainer: {
    flex: 1,
  },
  // style added to fix android header elevation issue
  mainContainerAndroid: {
    backgroundColor: "$white",
    flex: 1,
  },
  // style added to fix android header elevation issue
  newHeaderContainerAndroid: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    backgroundColor: "$white",
    flexDirection: "row",
    height: moderateScale(56 + statusBarHeight, 0.2),
    elevation: 4,
    shadowOpacity: 0.2,
    shadowRadius: 3,
    shadowColor: 'grey',
    alignItems: 'flex-end',
    paddingBottom: 10
  },
  newHeaderContainer: {
    backgroundColor: "$white",
    flexDirection: "row",
    alignItems: 'center',
    height: Platform.OS === 'ios' ? moderateScale(44, 0.2) : moderateScale(56 + statusBarHeight, 0.2),
    elevation: 4,
    paddingTop: Platform.OS == "ios" ? 0 : statusBarHeight,
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    shadowColor: 'grey'
  },
  settingPlaceholder: {
    flex: 1,
    paddingLeft: moderateScale(54, 0.3),
    paddingTop: 12
  },
  newHeaderLeftButtonText: {
    color: "$iconOther",
    fontWeight: "bold",
    paddingLeft: 15,
    fontSize: moderateScale(18, 0.3),
  },
  arrowIcon: {
    color: "black",
    opacity: 0.4,
    padding: moderateScale(4),
    fontSize: moderateScale(11)
  },
  innerContainer: {
    flexDirection: "row",
    paddingVertical: moderateScale(5, 0.3),
    paddingHorizontal: moderateScale(16, 0.3),
    backgroundColor: "$bg05",
    alignItems: 'center',
    justifyContent: 'center',
  },
  serviceInnerContainer: {
    flexDirection: "row",
    paddingVertical: moderateScale(5, 0.3),
    marginHorizontal: moderateScale(16, 0.3),
    backgroundColor: "$bg05",
    alignItems: 'center',
    justifyContent: 'center',
    borderBottomWidth: 1,
    borderBottomColor: "rgba(134, 146, 177,0.2)",
  },
  serviceInnerContainerFB: {
    flexDirection: "row",
    paddingVertical: moderateScale(5, 0.3),
    paddingHorizontal: moderateScale(16, 0.3),
    backgroundColor: "$bg05",
    alignItems: 'center',
    justifyContent: 'center',
    borderBottomWidth: 1,
    borderBottomColor: "rgba(134, 146, 177,0.2)",
  },
  serviceInnerContainerrequest: {
    flexDirection: "row",
    paddingVertical: moderateScale(16, 0.3),
    backgroundColor: "$white",
    alignItems: 'center',
    justifyContent: 'center',
  },
  serviceInnerContainerFBrequest: {
    flexDirection: "row",
    paddingVertical: moderateScale(16, 0.3),
    backgroundColor: "$white",
    alignItems: 'center',
    justifyContent: 'center',
  },
  borderItemContainer: {
    marginRight: 20,
    marginLeft: moderateScale(54, 0.3),
    borderBottomWidth: 1,
    borderBottomColor: "$iconNAV",
    opacity: 0.2
  },
  fullBorderItemContainer: {
    borderBottomWidth: 1,
    borderBottomColor: "$iconNAV",
    opacity: 0.2
  },
  icons2: {
    fontSize: moderateScale(18, 0.3),
    color: "$white",
    paddingLeft: moderateScale(16, 0.3),
    paddingRight: moderateScale(10, 0.3),
  },
  icons: {
    fontSize: moderateScale(14, 0.3),
    borderRadius: 5,
    padding: moderateScale(5, 0.3),
    color: "$white",
    backgroundColor: '$bg01',
    overflow: 'hidden',
    marginRight: moderateScale(14, 0.3)
  },
  iconsOffline: {
    fontSize: moderateScale(14, 0.3),
    borderRadius: 5,
    padding: moderateScale(5, 0.3),
    color: "$white",
    backgroundColor: 'rgba(0,0,0,0.6)',
    overflow: 'hidden',
    marginRight: moderateScale(14, 0.3)
  },
  instituteItemLeft: {
    flex: 1,
    paddingLeft: moderateScale(54, 0.3),
    paddingVertical: moderateScale(10, 0.3),
    alignItems: "flex-start",
    justifyContent: 'center',
    backgroundColor: "$bg05",
  },
  sapceTopSetTab: {
    marginTop: 20,
    backgroundColor: "$bg05",
  },
  sapceTopSetTabrequest: {
    marginTop: moderateScale(20),
    marginHorizontal: moderateScale(16),
    paddingTop: moderateScale(85),
  },
  sapceTopSetTabHelp: {
    marginTop: isTablet() ? 0 : moderateScale(30),
    marginHorizontal: moderateScale(16),
    paddingTop: moderateScale(85),
  },
  setTab: {
    backgroundColor: "$bg05",
  },
  //new header bar css
  newTopHeaderContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: Platform.OS == "ios" ? 20 : 0,
    marginBottom: 0,
    marginHorizontal: 8,
    flex: 1
  },
  newHeaderLeftText: {
    flex: 1,
    color: "$iconOther",
    fontWeight: "bold",
    fontSize: moderateScale(16, 0.3),
    paddingLeft: 8
  },
  newHeaderRightView: {
    justifyContent: "center",
    padding: 8,
  },
  newHeaderRightIcon: {
    color: "$iconOther",
    padding: moderateScale(4, 0.3),
    fontSize: moderateScale(18, 0.3)
  },

  tabBar: {
    backgroundColor: "$primary",
    borderColor: "$primary",
    height: 40
  },
  tabText: {
    color: "#ddd",
    fontWeight: "bold"
  },
  activeTab: {
    backgroundColor: "$primary",
    borderBottomWidth: 3,
    borderBottomColor: "white"
  },
  activeTabText: {
    color: "white",
    fontWeight: "bold"
  },
  profileContainer: {
    paddingVertical: moderateScale(8, 0.3),
    marginTop: 0,
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: "$stroke2",
    // backgroundColor: "$profileBg"
  },
  // style added to fix android elevation header issue
  profileContainerAndroid: {
    paddingVertical: moderateScale(8, 0.3),
    marginTop: 0,
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: "$stroke2",
    marginTop: moderateScale(56, 0.2)
  },
  profileImageContainer: {
    marginLeft: 16,
    // backgroundColor: "$avatarBg",
    borderRadius: 100,
    width: moderateScale(70, 0.3),
    height: moderateScale(70, 0.3),
    alignItems: "center",
    justifyContent: "center"
  },
  settingProfilePlaceholder: {
    flex: 1,
    paddingLeft: moderateScale(16, 0.3),
    paddingTop: 12,
    borderBottomWidth: 1,
    borderBottomColor: "$stroke2",
  },
  settingProfilePlaceholderAndroid: {
    flex: 1,
    paddingLeft: moderateScale(16, 0.3),
    paddingTop: 12,
    borderBottomWidth: 1,
    borderBottomColor: "$stroke2",
    paddingVertical: moderateScale(8, 0.3),
    marginTop: 0,
    flexDirection: "row",
    marginTop: moderateScale(56, 0.2)
  },
  placeHolderProfileImageContainer: {
    borderRadius: 100,
    width: moderateScale(70, 0.3),
    height: moderateScale(70, 0.3),
  },

  profileAvatarText: {
    fontSize: moderateScale(24, 0.3),
    fontWeight: "bold",
    color: "white"
  },
  profileInfoContainer: {
    marginHorizontal: 16,
    alignItems: "flex-start",
    justifyContent: "center"
  },
  profileName: {
    color: "$primary",
    fontSize: moderateScale(20, 0.3),
    fontWeight: "bold"
  },
  profileEmail: {
    color: "#333",
    fontSize: moderateScale(14, 0.3),
    marginTop: 2
  },
  settingsHeaderContainer: {
    paddingLeft: 16,
    paddingVertical: moderateScale(10, 0.3),
    backgroundColor: "#f5f5f5",
    flexDirection: 'row'
  },
  settingsiconOther: {
    color: "$text5",
    fontWeight: "bold",
    fontSize: moderateScale(14, 0.3)
  },
  itemContainer: {
    flexDirection: "row",
    paddingVertical: moderateScale(10, 0.3),
    marginHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: "$iconNAV"
  },
  newContainerHalfBottomLine: {
    flexDirection: "row",
    paddingVertical: moderateScale(2, 0.3),
    marginHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: "$iconNAV"
  },
  lastItemContainer: {
    flexDirection: "row",
    paddingVertical: moderateScale(10, 0.3),
    marginHorizontal: 16
  },
  cbLastItemContainer: {
    paddingVertical: 26,
    justifyContent: 'center',
    alignItems: 'center'
  },
  settingsItem: {
    flex: 1,
    color: "$text1",
    fontSize: moderateScale(10, 0.3),
    paddingVertical: moderateScale(10, 0.3),

  },
  settingsItemTop: {
    flex: 1,
    color: "#333",
    fontWeight: '500',
    fontSize: moderateScale(12, 0.3),
  },
  settingsItemMedium: {
    flex: 1,
    color: "$text1",
    fontSize: moderateScale(12, 0.3),
  },
  settingsItemLeftOffline: {
    alignItems: "flex-start",
    flex: 1,
    color: "#333",
    opacity: 0.5,
    fontSize: moderateScale(16, 0.3)
  },
  settingsItemTags: {
    paddingVertical: 8
  },
  settingsHeaderItemLeft: {
    alignItems: "flex-start",
    flex: 1,
    color: "$text1",
    fontWeight: "bold",
    fontSize: moderateScale(14, 0.3),
    paddingVertical: 8,
    paddingRight: 10,
  },
  settingsHeaderItemLeftrequest: {
    fontSize: moderateScale(16, .3),
    alignItems: "flex-start",
    flex: 1,
    color: "$text1",
  },
  settingsItemRight: {
    alignItems: "flex-end",
    color: "$primary",
    fontSize: moderateScale(14, 0.3),
    fontWeight: "bold",
    // width: "30%",
    textAlign: "right",

  },
  settingsItemRightOffline: {
    alignItems: "flex-end",
    color: "$primary",
    opacity: 0.5,
    fontSize: moderateScale(14, 0.3),
    fontWeight: "bold",
    // width: "30%",
    textAlign: "right",
    padding: 8
  },
  instituteItem: {
    flexDirection: 'row',
    marginHorizontal: 16,
    paddingVertical: moderateScale(10, 0.3),
    borderBottomWidth: 1,
    borderBottomColor: "$iconNAV"
  },
  lastInstituteItem: {
    borderBottomWidth: 0
  },
  instituteItemRight: {
    alignItems: "flex-end",
    // width: "30%",
    justifyContent: 'flex-start',
    // textAlign: "right"
  },
  instituteName: {
    fontSize: moderateScale(14, 0.3),
    fontWeight: 'bold',
    color: "#333",
    paddingRight: moderateScale(10, 0.3)
  },
  instituteNameOffline: {
    fontSize: moderateScale(14, 0.3),
    fontWeight: 'bold',
    color: "#333",
    opacity: 0.5
  },
  selInstituteName: {
    color: "$primary"
  },
  userStatus: {
    fontSize: moderateScale(12, 0.3),
    fontWeight: 'bold',
    color: "grey"
  },
  userStatusOffline: {
    fontSize: moderateScale(12, 0.3),
    fontWeight: 'bold',
    color: "grey",
    opacity: 0.5,
  },
  selectedIcon: {
    color: "$primary",
    padding: moderateScale(4, 0.3),
    fontSize: moderateScale(14, 0.3)
  },
  signOutIcon: {
    color: "red",
    padding: moderateScale(4, 0.3),
    fontSize: moderateScale(16, 0.3),
    padding: moderateScale(4, 0.3)
  },
  signOutText: {
    color: "#43BEE2",
    fontWeight: 'bold',
    fontSize: moderateScale(14, 0.3),
  },
  signOutTextButton: {
    marginTop: 12
  },
  selectedIconOffline: {
    color: "$primary",
    opacity: 0.5,
    padding: moderateScale(4, 0.3),
    fontSize: moderateScale(14, 0.3)
  },
  settingsDropDownIcon: {
    fontSize: moderateScale(8, 0.3),
    padding: moderateScale(4, 0.3),
    color: "$text5"
  },
  cbItemBottomText: {
    fontSize: moderateScale(14, 0.3)
  },
  cbItemLeft: {
    flex: 1
  },
  dropDownText: {
    color: "$text6",
    alignItems: "flex-start",
    flex: 1,
    fontSize: moderateScale(16, 0.3)
  },
  serviceContainer: {
    margin: 16,
    borderRadius: 6,
    elevation: 3,
    backgroundColor: "white",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
  },
  serviceHeader: {
    marginVertical: 16
  },
  serviceiconOther: {
    textAlign: "center",
    fontSize: moderateScale(20, 0.3),
    color: "black"
  },
  serviceItemContainer: {
    marginHorizontal: 12,
    marginBottom: 16
  },
  serviceItem: {
    paddingVertical: moderateScale(10, 0.3),
    marginBottom: 8,
    backgroundColor: "$primary",
    borderRadius: 6
  },
  serviceItemText: {
    fontSize: moderateScale(18, 0.3),
    color: "white",
    textAlign: "center"
  },
  loadingView: {
    flex: 1,
    alignItems: "center",
    marginTop: 16
  },
  noInstituteView: {
    paddingHorizontal: 16,
    paddingVertical: 12
  },
  noInstituteText: {
    fontSize: moderateScale(14, 0.3),
    fontWeight: 'bold',
    color: "grey"
  },
  requestContainer: {
    backgroundColor: "$white",
    elevation: 4,
    shadowColor: '$shadow1',
    paddingHorizontal: moderateScale(12),
    marginVertical: moderateScale(8),
    borderRadius: 4
  },
  showHideText: {
    // fontSize: moderateScale(13, .3),
    color: "$secondary"
  },
  serviceInnerContainerhelp: {
    flexDirection: "row",
    paddingVertical: moderateScale(12, 0.3),
    backgroundColor: "white",
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 6,
    paddingHorizontal: moderateScale(14),
    marginVertical: moderateScale(8),
    shadowColor: '$shadow1',
    borderRadius: 4
  },
  serviceInnerContainerFBhelp: {
    flexDirection: "row",
    paddingVertical: moderateScale(12, 0.3),
    backgroundColor: "white",
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 6,
    paddingHorizontal: moderateScale(14),
    marginVertical: moderateScale(8),
    shadowColor: '$shadow1',
    borderRadius: 4
  },
  settingsHeaderItemLefthelp: {
    alignItems: "flex-start",
    flex: 1,
    color: "$text3",
    marginStart: moderateScale(10)
  },
  arrowIcon: {
    color: "$iconOther",
  },
  title: {
    fontSize: moderateScale(20, 0.3),
    color: "#555",
    fontWeight: "bold"
  },

  itemList: {
    flexDirection: 'row',
    borderBottomColor: "$stroke1",
    alignItems: 'center',
    paddingBottom: moderateScale(8),
    paddingHorizontal: moderateScale(7),
  },
  containerItemRight: {
    color: "$text5",
    marginStart: moderateScale(15),
    fontSize: moderateScale(15, .3)
  }
});

export default styles;