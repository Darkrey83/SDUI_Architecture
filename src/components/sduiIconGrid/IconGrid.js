import { View, Text, Dimensions, TouchableOpacity, StatusBar, Platform, useWindowDimensions } from 'react-native';
import React, { useState } from 'react';
import { moderateScale } from '../../utils/Scaling';
import * as apiProvider from '../../utils/ApiProvider';
import { FlatList } from 'react-native-gesture-handler';
import EStyleSheet from 'react-native-extended-stylesheet';
import { CommonFontStyles } from '../../fonts';
import ImgWidget from './ImgWidget';
import DeviceInfo from 'react-native-device-info';
import { getStatusBarHeight } from '../IPhoneXHelper';
import { translate } from '../../locales/i18n';
import * as varProvider from '../../utils/VarProvider';
import { Fade, Placeholder, PlaceholderLine, PlaceholderMedia } from 'rn-placeholder';
import CustomIcon from '../CustomIcon';

const totalViewHeight = Platform.OS == "ios" ? Dimensions.get('window').height : Dimensions.get('screen').height;
const bottomTabHeight = moderateScale(60, 0.8);
const headerHeight = DeviceInfo.hasDynamicIsland() ?
	moderateScale(44, 0.8) + moderateScale(20, 0.8) + moderateScale(47, 0.8) :
	Platform.OS == "android" ? StatusBar.currentHeight + moderateScale(44, 0.8) + moderateScale(30, 0.8) :
		getStatusBarHeight() + moderateScale(44, 0.8) + moderateScale(46, 0.8)
	;
var imageIndex = 0;
const IconGrid = ({ props, identifier, changeScrollEvent, isConnected, isVPNConfigAccepted, isVPNOptional, onTap, data, openDeeplink, componentType, apiType, internalApiId }) => {
	const [isExpandable, setIsExpandable] = useState(false)
	const [height, setHeight] = useState(undefined)
	const layout = props.layout ? props.layout : "ICON";
	const networkDriven = props.networkDriven == undefined ? true : props.networkDriven;
	const userApproval = props.userApproval == undefined ? true : props.userApproval;
	const viewAll = props.viewAll ? props.viewAll : false;
	const isIndependent = props.isIndependent ? props.isIndependent : false;
	const expanded = props.expanded ? props.expanded : (isIndependent ? true : false);
	const scroll = props.scroll && !isIndependent ? props.scroll.toUpperCase() : "VERTICAL";
	const visibleRows = props.visibleRows ? props.visibleRows : 2;
	const numColumns = props.numberOfColumns;
	const { width } = useWindowDimensions();
	const language = apiProvider.getLocales();
	const headerTitle = (props?.['headerTitle'] ? props?.['headerTitle'] : '');
	const title = headerTitle[language] ? headerTitle[language] : headerTitle['en'];
	function checkifGrayout() {
		if ((!userApproval || varProvider.currentUserStatus == "APPROVED") && isConnected) {
			if (!networkDriven || isVPNConfigAccepted || isVPNOptional) {
				return false
			} else {
				return true
			}
		} else {
			return true
		}
	}
	const shouldGrayOut = checkifGrayout();
	function callBackHide() {
		isExpandable && !(varProvider.currentUserStatus == "APPROVED" && (isVPNConfigAccepted || isVPNOptional)) && expandCollapseFun(false);
	}
	function initMaxHeight() {
		let columns;
		if (layout === "LIST") {
			columns = 2
		} else if (["ICON", "ICON_WITH_TITLE"].includes(layout)) {
			columns = 4
		} else if (layout == "ICON_WITH_LINK") {
			columns = 3
		} else if (layout === "SMALL_ICON") {
			columns = 6
		}
		return columns;
	}
	const numberOfColumns = initMaxHeight();

	const _renderEmptyItem = () => (
		<Placeholder Animation={showError ? null : Fade}>
			<View style={[isIndependent && { marginTop: moderateScale(14) }, { flexDirection: 'row', paddingTop: moderateScale(8) }, scroll == "VERTICAL" && { flexWrap: 'wrap' }, showError && { justifyContent: 'center' }]}>
				{
					holderArray.map((temp, index) => (
						<View key={index} style={[{ width: finalColumnWidth, padding: moderateScale(8), alignItems: 'center' }]}>
							{
								(layout == "ICON_WITH_LINK" || layout == "ICON_WITH_TITLE") &&
								<>
									<PlaceholderMedia
										style={[styles.innerTextView, { width: finalColumnWidth - moderateScale(16), height: finalColumnWidth - moderateScale(16) }]}
										color={EStyleSheet.value("$bg02")}
									/>
									<PlaceholderLine
										style={{ marginTop: moderateScale(8) }}
										color={EStyleSheet.value("$bg02")}
										width={48}
										height={moderateScale(10)}
									/>
								</>
							}
							{
								layout == "ICON" &&
								<PlaceholderMedia
									style={[styles.smallIconView, { width: finalColumnWidth - moderateScale(16), height: finalColumnWidth - moderateScale(16) }]}
									color={EStyleSheet.value("$bg02")}
								/>
							}
							{
								layout == "SMALL_ICON" &&
								<PlaceholderMedia
									style={[styles.extraSmallIconView, { width: finalColumnWidth - moderateScale(16), height: finalColumnWidth - moderateScale(16) }]}
									color={EStyleSheet.value("$bg02")}
								/>

							}
							{
								layout == "LIST" &&
								<PlaceholderMedia
									style={styles.libMainView}
									color={EStyleSheet.value("$bg02")}
								/>
							}
						</View>
					))
				}
			</View>
		</Placeholder>
	)

	const renderItem = ({ item, index }) => {
		if (data.length > 0) {
			if (index % 20 == 0) {
				imageIndex = 1
			} else {
				imageIndex++;
			}
		}
		if (index < (itemInOneRow * visibleRows) || isExpandable || expanded || scroll === "HORIZONTAL") {
			return (
				<View key={index} style={[scroll == 'HORIZONTAL' && !isExpandable && { padding: moderateScale(8) }, (scroll == "VERTICAL" || isExpandable) && { width: finalColumnWidth, padding: moderateScale(8) }]}>
					<ImgWidget
						width={finalColumnWidth - moderateScale(16)}
						identifier={identifier}
						componentType={componentType}
						grayOut={shouldGrayOut ? 1 : 0}
						opacity={shouldGrayOut ? 0.3 : 1}
						onTap={[onTap, () => shouldGrayOut && callBackHide()]}
						item={item}
						index={index}
						type={layout}
						networkDriven={networkDriven}
						sequelNumber={imageIndex}
						apiType={apiType}
						internalApiId={internalApiId}
					/>
				</View>
			);
		}
	};

	function expandCollapseFun(hideFlahOnClick) {
		if (!isExpandable) {
			var value = totalViewHeight - headerHeight - bottomTabHeight;
			setHeight(value)
			changeScrollEvent(false, identifier, true)
			setIsExpandable(true)
		} else {
			setHeight(undefined)
			setIsExpandable(false)
			changeScrollEvent(true, identifier, hideFlahOnClick)
		}
	}

	const getItemInOneRow = () => {
		var componentWidth, tempcol;
		if (width < 480 && numColumns) {
			if (numColumns <= numberOfColumns) {
				tempcol = numColumns
			} else {
				tempcol = numberOfColumns
			}
		} else {
			if (layout == "SMALL_ICON") {
				componentWidth = moderateScale(32 + 16);
			} else if (layout == "ICON") {
				componentWidth = moderateScale(64 + 16);
			} else if (layout == "ICON_WITH_TITLE") {
				componentWidth = moderateScale(64 + 16);
			} else if (layout == "ICON_WITH_LINK") {
				componentWidth = moderateScale(87 + 16);
			} else {
				componentWidth = moderateScale(156 + 16);
			}
			tempcol = Math.floor((width - moderateScale(16)) / componentWidth)
		}
		return tempcol;
	}

	const selectErrorText = () => {
		if (!isConnected) {
			return translate("PLEASE_CONNECT")
		} else if (varProvider.currentUserStatus == "ARCHIVED") {
			return translate("ACCOUNT_DELETED")
		} else if (varProvider.currentUserStatus != "APPROVED") {
			return translate("SDUI_ERRO_USER_STATUS")
		} else if (data == "error") {
			return translate("SDUI_ERRO_ERR")
		} else {
			return translate("SDUI_ERRO_NODATA")
		}
	}

	const itemInOneRow = getItemInOneRow();
	const finalColumnWidth = (width - moderateScale(16)) / itemInOneRow
	const holderArray = Array.from({ length: scroll == "HORIZONTAL" ? 10 : (itemInOneRow <= data?.length ? itemInOneRow : itemInOneRow * visibleRows) });
	const showError = data == "error" || (userApproval && varProvider.currentUserStatus != "APPROVED") || data?.length == 0;
	return (
		<View style={[showError && { opacity: 0.3 }, { paddingBottom: moderateScale(16) }]}>
			<View style={styles.mainContainer}>
				<TouchableOpacity disabled={viewAll ? false : true} onPress={() => openDeeplink(viewAll, isIndependent)} style={{ width: "80%", flexDirection: 'row', justifyContent: 'flex-start', alignItems: 'center' }}>
					<View>
						<Text numberOfLines={1} style={[CommonFontStyles.header1_bold, networkDriven ? ((isConnected && (isVPNConfigAccepted || isVPNOptional)) ? styles.moreText : styles.diableText) : styles.moreText]}>{title}</Text>
					</View>
					{viewAll &&
						<CustomIcon onPress={() => openDeeplink(viewAll, isIndependent)} style={[CommonFontStyles.subTitle1_bold, networkDriven ? ((isConnected && (isVPNConfigAccepted || isVPNOptional)) ? styles.moreText : styles.diableText) : styles.moreText, { maxWidth: "10%", fontSize: moderateScale(10), marginLeft: moderateScale(4) }]} name="icon-right-line" />
					}
				</TouchableOpacity>
				{scroll == "VERTICAL" && !expanded && data?.length > itemInOneRow * visibleRows && !showError && !isIndependent &&
					<TouchableOpacity onPress={expandCollapseFun} disabled={data && data.length > 0 ? false : true} hitSlop={{ bottom: 12, right: 12, top: 12, left: 12 }} style={styles.center}>
						<Text style={[CommonFontStyles.header3_regular, networkDriven ? (isConnected && (isVPNConfigAccepted || isVPNOptional)) ? styles.moreText : styles.diableText : styles.moreText]}>{isExpandable ? translate("HIDE") : translate("SHOW")}</Text>
					</TouchableOpacity>
				}
			</View>
			{showError &&
				<View style={{ zIndex: 99, position: "absolute", alignSelf: 'center', left: 0, right: 0, bottom: 0, top: 0, justifyContent: 'center' }}>
					<CustomIcon style={{ alignSelf: 'center', fontSize: moderateScale(20), paddingBottom: 6 }} name={varProvider.currentUserStatus != "APPROVED" ? "icon-lock-line" : "icon-error-line"} />
					<Text style={[{ textAlign: 'center' }, CommonFontStyles.subTitle1_bold]}>{selectErrorText()}</Text>
				</View>
			}
			<FlatList
				bounces={false}
				showsHorizontalScrollIndicator={false}
				horizontal={scroll == 'HORIZONTAL' && !isExpandable ? true : false}
				numColumns={scroll == 'VERTICAL' && itemInOneRow}
				key={scroll == 'VERTICAL' && itemInOneRow}
				data={showError ? [] : data}
				ListEmptyComponent={_renderEmptyItem}
				style={[{ height: height }, isIndependent && { marginTop: moderateScale(10) }]}
				renderItem={renderItem}
				keyExtractor={(item) => item.id}
				contentContainerStyle={[{ paddingHorizontal: moderateScale(8, 0.4) }, isExpandable && { paddingBottom: moderateScale(82) }, isIndependent && { marginTop: moderateScale(10) }]}
				scrollEnabled={(scroll == "HORIZONTAL" || isExpandable || isIndependent) ? true : false}
			/>

		</View>
	)
}

export default React.memo(IconGrid);

const styles = EStyleSheet.create({
	container: {
		flex: 1,
	},
	mainContainer: {
		marginBottom: moderateScale(8),
		paddingHorizontal: moderateScale(16),
		flexDirection: "row",
		justifyContent: 'space-between'
	},
	item: {
		backgroundColor: 'transparent',
		alignItems: 'center',
		justifyContent: 'center',
		flex: 1,
		marginTop: moderateScale(16, 0.8)
		// height: Dimensions.get('window').width / numColumns, // approximate a square
	},
	hitSlop: {
		bottom: 12, right: 12, top: 12, left: 12
	},
	itemInvisible: {
		backgroundColor: 'transparent',
	},
	flex: {
		flex: 1,
	},
	headerText: {
		color: '$text1',
		marginBottom: moderateScale(8, 0.8)
	},
	moreText: {
		color: "$text1",
	},
	mainView: {
		marginHorizontal: moderateScale(16, 0.8),
		borderRadius: moderateScale(4, 0.8),
		justifyContent: 'center',
		alignItems: 'center',
		backgroundColor: '$white',
		width: moderateScale(194, 0.8),
		height: moderateScale(124, 0.8),
		shadowColor: "$shadow1",
		shadowOffset: {
			width: 0,
			height: 2,
		},
		shadowOpacity: 0.23,
		shadowRadius: 2.62,

		elevation: 4,
	},
	iv: {
		height: 60,
		width: 120,
	},
	iconGridLoadingList: {
		flex: 1,
		justifyContent: 'space-evenly',
		alignItems: 'center',
	},
	diableText: {
		color: "$text9",
	},
	headingTxt: {
		color: "$text1",
	},
	vertical: {
		marginTop: moderateScale(8, 0.8)
	},
	smallIconView: {
		width: moderateScale(64),
		height: moderateScale(64),
		borderRadius: moderateScale(4, 0.8),
	},
	extraSmallIconView: {
		// marginBottom: moderateScale(4),
		borderRadius: moderateScale(4),
		width: moderateScale(32),
		height: moderateScale(32),
	},
	innerTextView: {
		borderRadius: moderateScale(4, 0.8),
		width: moderateScale(64),
		height: moderateScale(80),
	},
	libMainView: {
		borderRadius: moderateScale(4, 0.8),
		justifyContent: 'center',
		width: '100%',
		height: moderateScale(46),
	},
	libImg: {
		height: moderateScale(30, 0.8),
		width: moderateScale(30, 0.8),
		borderRadius: moderateScale(25, 0.8),
	},
})