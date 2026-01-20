import EStyleSheet from 'react-native-extended-stylesheet';
import { moderateScale } from '../utils/Scaling';
import { CommonFontStyles } from '../fonts';

const drawerStyles = EStyleSheet.create({
  mainContainer: {
    flex: 1,
    backgroundColor: '$bg03'
    //paddingTop: 10,
  },
  flex: {
    flex: 1
  },
  headerContainer: {
    backgroundColor: "$white",
  },
  centerAlign: {
    alignContent: 'center',
    alignItems: 'center'
  },
  headerDrawerContainer: {
    flex: 1,
    backgroundColor: '$bg03'
  },
  drawerTopContainer: {
    marginHorizontal: moderateScale(12, .3),
    marginVertical: moderateScale(16, .3),
  },
  emptyColImage: {
    marginTop: moderateScale(50)
  },
  headerTop: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: moderateScale(8, .3),
    marginTop: moderateScale(10, .3)
  },
  textContainer: {
    flexDirection: "row",
    alignItems: "center",
    margin: moderateScale(16)
  },
  headerTopLeft: {
    color: "$text3",
    marginLeft: moderateScale(8)
  },
  ListFooterComponent: {
    marginBottom: moderateScale(16)
  },
  contentListFooterComponent: {
    marginBottom: moderateScale(16),
  },
  headerTopLeftView: {
    flexDirection: "row",
    flex: 1,
    color: "$text3",
    marginLeft: moderateScale(8),
    alignItems: 'center',
  },
  headerTopLeftIcon: {
    alignItems: "flex-start",
    flex: 1,
  },
  headerLeftIconContainer: {
    padding: 8
  },
  headerTopRight: {
    alignItems: "flex-end",
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: "row"
  },
  headerIconContainer: {
    marginLeft: moderateScale(12)
  },
  endIconsContainer: {
    marginHorizontal: moderateScale(16)
  },
  headerIcon: {
    color: "$primary",
    fontSize: moderateScale(24, 0.3)
  },
  menuIcon: {
    color: "$primary",
    fontSize: moderateScale(15, 0.3)
  },
  editIcon: {
    color: "$primary",
    fontSize: moderateScale(16, 0.3)
  },
  tagIcon: {
    color: "$iconOther",
    padding: moderateScale(4),
    fontSize: moderateScale(18, 0.3)
  },
  headerBottomIcon: {
    color: "$text6",
    padding: 5,
    marginHorizontal: 8,
    fontSize: moderateScale(16, 0.3)
  },
  headerBottomInput: {
    flex: 1,
    height: moderateScale(40, 0.2),
    fontSize: moderateScale(14, 0.3),
  },
  menuLeftIconView: {
    width: moderateScale(32),
  },
  menuLeftIcon: {
    fontSize: moderateScale(18, 0.3),
    color: "$iconOther",
  },
  menuLeftIconActive: {
    color: "$primary",
  },
  pinIcon: {
    color: "$iconOther",
  },
  menuItem: {
    paddingVertical: moderateScale(12),
    paddingHorizontal: moderateScale(16),
    alignItems: "center",
    flexDirection: 'row',
    borderRadius: moderateScale(4),
  },
  collectionMenuListView: {
    marginHorizontal: moderateScale(16),
    backgroundColor: '$white',
    borderRadius: moderateScale(4),
    shadowColor: '$secondary',
    shadowOffset: { width: 0.7, height: 0.7 },
    shadowOpacity: 0.1,
    shadowRadius: moderateScale(4),
    elevation: moderateScale(3)
  },
  menuItemPressed: {
    backgroundColor: "$bg04",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: moderateScale(6),
  },
  menuItemText: {
    color: "$text2",
    alignItems: "flex-start",
    flex: 1
  },
  menuItemPressedHightLight: {
    flex: 0,
    width: '60%'
  },
  menuItemTextDefault: {
    color: "$primary",
    ...CommonFontStyles.header1_bold
  },
  childMenuItemText: {
    marginLeft: moderateScale(32, 0.3),
    color: "$text3",
    alignItems: "flex-start",
    flex: 1
  },
  menuItemPressedView: {
    position: 'absolute',
    top: 0, left: 0, right: 0, bottom: 0,
    flexDirection: 'row',
  },
  gradientView: {
    flex: 1
  },
  menuItemRightView: {
    alignItems: 'flex-end'
  },
  menuItemActionsView: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingRight: moderateScale(10),
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: moderateScale(7),
    },
    shadowOpacity: 0.41,
    shadowRadius: 9.11,

    elevation: moderateScale(14),
  },
  menuItemIcon: {
    fontSize: moderateScale(18, 0.3),
    color: "$iconOther",
  },
  menuItemSelectedIcon: {
    color: "$primary",
  },
  offlineIcon: {
    fontSize: moderateScale(18, 0.3),
    color: "$iconOther",
    alignItems: "flex-end"
  },
  noSearchResult: {
    paddingHorizontal: 16,
    color: "$iconOther"
  },
  noSearchResultContainer: {
    paddingHorizontal: moderateScale(16),
    marginBottom: moderateScale(12),
    marginTop: moderateScale(8),
    color: "$text4"
  },
  preloadedView: {
    backgroundColor: '#eee',
    paddingLeft: 38
  },
  pcItem: {
    padding: 10,
    alignItems: "center",
    marginBottom: 2,
    flexDirection: 'row',
  },
  pcItemText: {
    fontSize: moderateScale(14, 0.3),
    color: "#333",
    alignItems: "flex-start",
    flex: 1
  },
  pcItemTextDefault: {
    color: "$primary",
    fontWeight: "bold"
  },
  arrowIcon: {
    fontSize: moderateScale(12, 0.3),
    color: "$text5",
  },
  arrowIconActive: {
    fontSize: moderateScale(12, 0.3),
    color: "$primary",
  },
  drawerBackgroundColor: {
    color: "$bg02",
  },
  colEmptyImage: {
    width: moderateScale(200),
    height: moderateScale(200)
  },
});

export default drawerStyles;