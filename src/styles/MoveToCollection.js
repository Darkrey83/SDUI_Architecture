import { Platform } from 'react-native';
import EStyleSheet from 'react-native-extended-stylesheet';
import { moderateScale } from '../utils/Scaling';
import DeviceInfo from 'react-native-device-info';

const styles = EStyleSheet.create({
  mainContainer: {
    flex: 1,
  },
  rowCenter: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  rowCenterAfterMarginBottom: {
  },
  listContainer: {
    marginHorizontal: 16,
    flex: 1
  },
  popupMenuContainer: {
    margin: 0,
    flex: 1,
    justifyContent: "flex-end",
  },
  popupMenu: {
    backgroundColor: "$white",
    paddingBottom: DeviceInfo.hasNotch() || DeviceInfo.hasDynamicIsland() ? moderateScale(20) : moderateScale(10),
    borderTopLeftRadius: moderateScale(20),
    borderTopRightRadius: moderateScale(20),
    paddingHorizontal: moderateScale(16),
    paddingTop: moderateScale(20),
  },
  addIcon: {
    color: "$primary",
    padding: moderateScale(4, 0.3),
    fontSize: moderateScale(18, 0.3)
  },
  collectionItem: {
    height: moderateScale(40),
    paddingVertical: moderateScale(8, 0.3),
    paddingHorizontal: moderateScale(12, 0.3),
  },
  addNewCollectionBtnView: {
    paddingVertical: moderateScale(8, 0.3),
    paddingHorizontal: moderateScale(12, 0.3),
  },
  collectionItemView: {
    marginVertical: moderateScale(8),
  },
  collectionItemView2: {
    marginVertical: moderateScale(12),
  },
  collectionItemName: {
    color: "text3",
  },
  selectItemView: {
    flex: 1,
    alignItems: 'flex-end'
  },
  inputContainer: {
    flexDirection: "row",
    marginHorizontal: 16,
    marginTop: 16,
    marginBottom: 8,
    paddingVertical: Platform.OS == "ios" ? 8 : 0,
    borderBottomWidth: 1,
    borderBottomColor: "$bg08",
  },
  mtcInput: {
    flex: 1,
    fontSize: moderateScale(16, 0.3),
  },
  mtcTextItem: {
    backgroundColor: "#f4f4f4",
    paddingVertical: moderateScale(10, 0.3),
    marginBottom: 8
  },
  mtcText: {
    marginHorizontal: 16,
    color: "#333",
    fontSize: moderateScale(14, 0.3)
  },
  addNewCollection: {
    marginHorizontal: moderateScale(16, 0.3),
    marginVertical: moderateScale(12, 0.3)
  },
  textBoxView: {
    marginBottom: moderateScale(6, 0.3)
  },
  addNewCollectionText: {
    color: "#333",
    fontSize: moderateScale(16, 0.3)
  },
  selectedIcon: {
    color: "$primary",
    fontSize: moderateScale(16, 0.3)
  },
  bottomBtnView: {
    // flex: 1,
    zIndex: 1,
    justifyContent: 'flex-end',
    marginTop: moderateScale(50, .3),
    marginBottom: moderateScale(20, .3),
    flexDirection: 'row',
  },
  icon: {
    color: "$primary",
    fontSize: moderateScale(18, 0.3)
  },
  headerTitle: {
    color: "$text4",
    marginStart: moderateScale(8),
    fontSize: moderateScale(16, .3)
  },
  createColView: {
    marginTop: moderateScale(8),
    height: moderateScale(40, .3)
  },
  dropDown: {
    position: 'absolute',
    zIndex: 1,
    right: 0,
    maxHeight: moderateScale(170, .3),
    minHeight: moderateScale(40, .3),
    left: 0,
    backgroundColor: '$white',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.22,
    shadowRadius: 2.22,
    borderRadius: moderateScale(4, .3),
    elevation: 3,
  },
  errorTitle: {
    color: "$scarlet",
  },
  errorView: {
    minHeight: moderateScale(50)
  }
});

export default styles;