import { View, Text, Platform, StatusBar, TouchableOpacity, useWindowDimensions } from 'react-native'
import React, { memo, useState } from 'react'
import { moderateScale } from '../../utils/Scaling'
import EStyleSheet from 'react-native-extended-stylesheet';
import { CommonFontStyles } from '../../fonts';
import SuggestedArticle from '../../components/SuggestedArticle';
import SDUICardView from './SDUICardView'
import SDUIListView from './SDUIListView';
import * as apiProvider from '../../utils/ApiProvider'
import DeviceInfo from 'react-native-device-info';
import { getStatusBarHeight } from '../IPhoneXHelper';
import { translate } from '../../locales/i18n';
import { Placeholder, Fade, PlaceholderLine, PlaceholderMedia } from 'rn-placeholder';
import * as varProvider from '../../utils/VarProvider';
import * as colorUtils from '../../utils/colorUtils';
import CustomIcon from '../CustomIcon';
import { FlatList } from 'react-native-gesture-handler';
let imageIndex = 0

const CardGrid = ({ props, data, changeScrollEvent, identifier, isVPNConfigAccepted, isConnected, isVPNOptional, onTap, openDeeplink, componentType, openDesc, titleAvailable, subTitleAvailable, apiType, internalApiId }) => {
	const [isExpandable, setIsExpandable] = useState(false)
	const [height, setHeight] = useState(undefined)
	const layout = props.layout ? props.layout : "COMPACT_CARD";
	const networkDriven = props.networkDriven == undefined ? true : props.networkDriven;
	const userApproval = props.userApproval == undefined ? true : props.userApproval;
	const viewAll = props.viewAll ? props.viewAll : false;
	const isIndependent = props.isIndependent ? props.isIndependent : false;
	const expanded = props.expanded ? props.expanded : (isIndependent ? true : false);
	const scroll = props.scroll && layout != "COMPACT_CARD" && !isIndependent ? props.scroll.toUpperCase() : "VERTICAL";
	const visibleRows = props.visibleRows ? props.visibleRows : 1;
	const { width } = useWindowDimensions();
	const totalViewHeight = Platform.OS == "ios" ? useWindowDimensions().height : useWindowDimensions().height;
	const bottomTabHeight = moderateScale(60);
	const headerHeight = DeviceInfo.hasDynamicIsland() ?
		moderateScale(44) + moderateScale(20) + moderateScale(47) :
		Platform.OS == "android" ? StatusBar.currentHeight + moderateScale(44) + moderateScale(30) :
			getStatusBarHeight() + moderateScale(44) + moderateScale(46);
	const language = apiProvider.getLocales();
	const headerTitle = (props?.['headerTitle'] ? props?.['headerTitle'] : '');
	const title = headerTitle[language] ? headerTitle[language] : headerTitle['en'];
	const numberOfColumns = props.numberOfColumns ? props.numberOfColumns : 1;
	const getItemInOneRow = () => {
		var tempcol;
		if (layout == "LIST" || layout == "CARD") {
			if (width < 480) {
				tempcol = layout == "LIST" ? 1 : numberOfColumns
			} else if (width < 920) {
				tempcol = layout == "LIST" ? 2 : numberOfColumns + 1
			} else {
				tempcol = layout == "LIST" ? 2 : numberOfColumns + 1
			}
		} else {
			tempcol = 1
		}
		return tempcol;
	}
	const itemInOneRow = getItemInOneRow();
	const finalColumnWidth = scroll == "HORIZONTAL" ? (width / itemInOneRow) - (itemInOneRow > 1 ? moderateScale(24) : moderateScale(64)) : (width - moderateScale(16)) / itemInOneRow;
	const finalColumnHeight = (finalColumnWidth * 9) / 16;
	const snapIntervalHorizontal = finalColumnWidth;
	const holderArray = Array.from({ length: scroll == "HORIZONTAL" ? 10 : (itemInOneRow * visibleRows) });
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

	const _renderEmptyItem = () => (
		<Placeholder Animation={showError ? null : Fade}>
			<View style={[isIndependent && { marginTop: moderateScale(14) }, { flexDirection: 'row' }, scroll == "VERTICAL" && { flexWrap: 'wrap' }, showError && { justifyContent: 'center' }]}>
				{holderArray.map((temp, index) => (
					<View key={index}>
						{layout === "LIST" && (
							<View style={[{ width: finalColumnWidth, padding: moderateScale(8), alignItems: 'center' }]}>
								<Placeholder Animation={showError ? null : Fade}>
									<View style={{ flexDirection: 'row', }}>
										<PlaceholderMedia
											color={EStyleSheet.value("$bg02")}
											style={styles.imgStyle} />
										<View style={{ flex: 1, justifyContent: 'space-around' }}>
											<PlaceholderLine height={moderateScale(5)} color={EStyleSheet.value('$bg02')} />
											<PlaceholderLine height={moderateScale(5)} color={EStyleSheet.value('$bg02')} />
										</View>
									</View>
								</Placeholder>
							</View>
						)}
						{layout === "COMPACT_CARD" && (
							<View style={[{ width: finalColumnWidth, padding: moderateScale(8), alignItems: 'center' }]}>
								<Placeholder Animation={showError ? null : Fade}>
									<View style={{ flexDirection: 'row' }}>
										<PlaceholderMedia
											color={EStyleSheet.value("$bg02")}
											style={styles.imgStyle} />
										<View style={{ flex: 1, justifyContent: 'space-evenly' }}>
											<View>
												<PlaceholderLine height={moderateScale(10)} width={95} color={EStyleSheet.value('$bg02')} />
												<PlaceholderLine height={moderateScale(8)} width={85} color={EStyleSheet.value('$bg02')} />
											</View>
										</View>
									</View>
								</Placeholder>
							</View>
						)}
						{layout === "CARD" && (
							<View style={[{ width: finalColumnWidth, padding: moderateScale(8), alignItems: 'center' }]}>
								<Placeholder Animation={showError ? null : Fade}>
									<PlaceholderMedia
										color={EStyleSheet.value("$bg02")}
										style={{
											width: "100%",
											borderRadius: moderateScale(4),
											height: finalColumnHeight,
											marginBottom: moderateScale(16),
										}}
									></PlaceholderMedia>
									<PlaceholderLine color={EStyleSheet.value('$bg02')} />
									<PlaceholderLine color={EStyleSheet.value('$bg02')} />
								</Placeholder>
							</View>
						)}
					</View>
				))
				}
			</View>
		</Placeholder >
	)

	const appendNumber = (index) => {
		if (data.length > 0) {
			if (index % 20 == 0) {
				imageIndex = 1
			} else {
				imageIndex++;
			}
		}
	}

	const renderItem = ({ item, index }) => {
		if (index < itemInOneRow * visibleRows || isExpandable || expanded || scroll === "HORIZONTAL") {
			appendNumber(index)
			return (
				<>
					{
						layout == 'COMPACT_CARD' &&
						<View key={index} style={[{ backgroundColor: colorUtils.hexToRgbA(EStyleSheet.value('$bg01'), 0.4), width: finalColumnWidth - moderateScale(16), paddingHorizontal: moderateScale(8), paddingTop: moderateScale(8), alignSelf: 'center', justifyContent: 'center' }]}>
							<SuggestedArticle
								identifier={identifier}
								componentType={componentType}
								grayOut={shouldGrayOut}
								opacity={shouldGrayOut ? 0.3 : 1}
								onTap={[onTap, () => shouldGrayOut && callBackHide()]}
								networkDriven={networkDriven}
								item={item}
								index={index}
								openDesc={openDesc}
								length={isExpandable || expanded || scroll === "HORIZONTAL" ? data?.length : itemInOneRow * visibleRows}
								sequelNumber={imageIndex}
								apiType={apiType}
								internalApiId={internalApiId}
							/>
						</View>
					}
					{
						layout == 'LIST' &&
						<View key={index} style={[scroll == 'HORIZONTAL' && !isExpandable && { padding: moderateScale(8), width: finalColumnWidth }, (scroll == "VERTICAL" || isExpandable) && { width: finalColumnWidth, padding: moderateScale(8), paddingHorizontal: moderateScale(8) }]}>
							<SDUIListView
								identifier={identifier}
								componentType={componentType}
								onTap={[onTap, () => shouldGrayOut && callBackHide()]}
								grayOut={shouldGrayOut}
								opacity={shouldGrayOut ? 0.3 : 1}
								data={item}
								index={index}
								networkDriven={networkDriven}
								openDesc={openDesc}
								sequelNumber={imageIndex}
								apiType={apiType}
								internalApiId={internalApiId}
							/>
						</View>
					}
					{
						layout == 'CARD' &&
						<View key={index} style={[
							scroll == 'HORIZONTAL' && !isExpandable && { padding: moderateScale(8), width: finalColumnWidth },
							(scroll == "VERTICAL" || isExpandable) && { width: finalColumnWidth, padding: moderateScale(8), paddingHorizontal: moderateScale(8) }]}>
							<SDUICardView
								identifier={identifier}
								componentType={componentType}
								grayOut={shouldGrayOut}
								opacity={shouldGrayOut ? 0.3 : 1}
								data={item}
								onTap={[onTap, () => shouldGrayOut && callBackHide()]}
								index={index}
								networkDriven={networkDriven}
								titleAvailable={titleAvailable}
								subTitleAvailable={subTitleAvailable}
								finalColumnHeight={finalColumnHeight}
								sequelNumber={imageIndex}
								apiType={apiType}
								internalApiId={internalApiId}
							/>
						</View>
					}
				</>
			);
		}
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
					<TouchableOpacity disabled={data ? false : true} hitSlop={styles.hitSlop} style={styles.center} onPress={() => expandCollapseFun(true)}>
						<Text style={[CommonFontStyles.header3_regular, networkDriven ? (isConnected && (isVPNConfigAccepted || isVPNOptional)) ? styles.moreText : styles.diableText : styles.moreText]}>{isExpandable ? translate("HIDE") : translate("SHOW")}</Text>
					</TouchableOpacity>
				}
			</View>

			{showError &&
				<View style={{ zIndex: 99, position: "absolute", justifyContent: 'center', alignItems: 'center', left: 0, right: 0, bottom: 0, top: 0 }}>
					<CustomIcon style={{ fontSize: moderateScale(20), paddingBottom: 6 }} name={varProvider.currentUserStatus != "APPROVED" ? "icon-lock-line" : "icon-error-line"} />
					<Text style={[{ width: moderateScale(width - 64), textAlign: 'center' }, CommonFontStyles.subTitle1_bold]}>{selectErrorText()}</Text>
				</View>
			}

			<FlatList
				bounces={false}
				showsHorizontalScrollIndicator={false}
				pagingEnabled={scroll == 'HORIZONTAL' ? true : false}
				snapToInterval={scroll == 'HORIZONTAL' && !isExpandable ? snapIntervalHorizontal : undefined}  // Scroll one item at a time
				decelerationRate={scroll == 'HORIZONTAL' ? "fast" : "normal"}
				data={showError ? [] : data}
				numColumns={scroll == 'VERTICAL' && itemInOneRow}
				key={scroll == 'VERTICAL' && itemInOneRow}
				horizontal={(scroll == 'HORIZONTAL' && !isExpandable) ? true : false}
				renderItem={renderItem}
				ListEmptyComponent={_renderEmptyItem}
				keyExtractor={(item) => item.id}
				style={[{ height: height }, isIndependent && { marginTop: moderateScale(10) }]}
				scrollEnabled={(scroll == "HORIZONTAL" || isExpandable || isIndependent) ? true : false}
				contentContainerStyle={[{ marginVertical: moderateScale(layout == "COMPACT_CARD" ? 8 : 0), paddingHorizontal: moderateScale(8) }, isExpandable && { paddingBottom: moderateScale(96) }, isIndependent && { marginTop: moderateScale(10) }]}
			/>
		</View>
	)
}

export default memo(CardGrid);

const styles = EStyleSheet.create({
	container: {
		flex: 1,
	},
	mainContainer: {
		justifyContent: 'space-between',
		marginBottom: moderateScale(8),
		paddingHorizontal: moderateScale(16),
		flexDirection: "row",
	},
	articleCardItem: {
		marginBottom: moderateScale(16),
		elevation: moderateScale(5),
		backgroundColor: "$white",
		shadowOffset: { width: 0, height: 2 },
		shadowOpacity: 0.2,
		borderRadius: 4,
		shadowColor: "$shadow1"
	},
	articleLoadingList: {
		flex: 1,
		justifyContent: 'space-evenly',
	},
	item: {
		backgroundColor: 'transparent',
		alignItems: 'center',
		justifyContent: 'center',
		margin: moderateScale(8),
	},
	itemInvisible: {
		backgroundColor: 'transparent',
	},
	flex: {
		flex: 1,
		marginHorizontal: moderateScale(16)
	},
	moreText: {
		color: '$text1',
	},
	diableText: {
		color: "$text9",
	},
	imgStyle: {
		width: moderateScale(56),
		height: moderateScale(56),
		marginEnd: moderateScale(14),
	},
})