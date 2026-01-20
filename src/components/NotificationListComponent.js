import React from 'react';
import { View, Text, TouchableOpacity, Image, Platform } from 'react-native';
import CustomIcons from './CustomIcon';
import styles from '../styles/Notifications';
import { moderateScale } from '../utils/Scaling';
import { translate } from '../locales/i18n';
import imageJson from '../config/imageJson';
import { CommonFontStyles } from '../fonts';

export default class NotificationListComponent extends React.PureComponent {
  render() {
    const item = this.props.data;
    const containsComma = item?.sharedTo?.includes(',');
    const moreEmails = containsComma != undefined && containsComma == true && item.sharedTo?.split(',');
    const firstEmail = moreEmails[0]?.trim();
    const remainingCount = moreEmails?.length - 1;

    return (
      <TouchableOpacity key={item.key}
        activeOpacity={0.96}
        onPress={() => this.props.shared ? this.props.openNotification(item) : this.props.openNotificationData(item)}
        style={styles.mainNotifContainer}>
        {
          this.props.isAnnoucement ?
            <View style={[styles.flex, styles.paddingHorizontal]}>
              {!item.readStatus && <View style={styles.dot} />}
              <View style={styles.rowCenter}>
                <View style={[styles.flex, styles.rowCenter]}>
                  {item.senderIcon ?
                    <View style={styles.senderNotIconView}>
                      <Image resizeMode='contain' style={styles.senderNotIcon} source={{ uri: item.senderIcon }} />
                    </View>
                    :
                    item.sender != null && item.sender == "SENDER_SYSTEM" &&
                    <View style={styles.senderNotIconView}>
                      <Image resizeMode='contain' style={styles.senderNotIcon} source={imageJson.placeholder_logo} />
                    </View>
                  }
                  <View style={styles.spaceSeparator} />
                  <Text style={[CommonFontStyles.body1, styles.emailTitle]}>{item.sharedFrom}</Text>
                </View>
                {item.isTest === 1 &&
                  <View style={styles.isTestTag}>
                    <Text style={[CommonFontStyles.body1, styles.iconOther]}>{translate("TEST")}</Text>
                  </View>
                }
                {item.callToAction &&
                  <View style={styles.flexEnd}>
                    <TouchableOpacity onPress={()=>this.props.openCTA(item)}>
                      <CustomIcons name={'icon-export-line'} size={moderateScale(14)} style={styles.iconOther} />
                    </TouchableOpacity>
                  </View>
                }
              </View>
              <>
                {
                  !item.readStatus ?
                    <Text numberOfLines={2} ellipsizeMode='tail' style={[styles.alertTextTitleBold]}>
                      {item.title}
                    </Text>
                    :
                    <Text numberOfLines={2} ellipsizeMode='tail' style={[styles.alertTextTitle]}>
                      {item.title}
                    </Text>}
                <Text numberOfLines={2} ellipsizeMode='tail' style={[CommonFontStyles.body2, styles.alertDescTitle]}>
                  {item.description}
                </Text>
                <View style={[styles.flexEnd, styles.rowCenter]}>
                  {
                    item.expiryDays > 1 && item.expiryDays <= 7 &&
                    <View style={styles.expiryTag1}>
                      <Text style={[CommonFontStyles.body1, styles.expiryTag11]}>
                        {translate("TIME_EXPIRE", { time: item.expiry })}
                      </Text>
                    </View>
                  }
                  {
                    item.expiryDays > 7 &&
                    <View style={styles.expiryTag2}>
                      <Text style={[CommonFontStyles.body1, styles.expiryTag22]}>
                        {translate("TIME_EXPIRE", { time: item.expiry })}
                      </Text>
                    </View>
                  }
                  {
                    item.expiryDays <= 1 &&
                    <View style={styles.expiryTag3}>
                      <Text style={[CommonFontStyles.body1, styles.expiryTag33]}>
                        {translate("TIME_EXPIRE", { time: item.expiry })}
                      </Text>
                    </View>
                  }
                  <Text style={[CommonFontStyles.body1, styles.bodyTitle]}>{translate("TIME_AGO", { time: item.timeAgo })}</Text>
                </View>
              </>
            </View>
            :
            <View style={[styles.flex, styles.paddingHorizontal]}>
              {!item.readStatus && item.sharedFrom != this.props.email && <View style={styles.sharedDot} />}
              <View style={styles.rowCenterSpace}>
                <>
                  <View style={styles.rowCenter}>
                    <CustomIcons name={item.sharedFrom == this.props.email ? 'icon-arrow-up-right' : 'icon-arrow-down-left'} size={moderateScale(8)} style={styles.iconOther} />
                    <View style={styles.spaceSeparator} />
                    <CustomIcons name='icon-profile-line' size={moderateScale(16)} style={styles.iconOther} />
                    <View style={styles.spaceSeparator} />
                    <TouchableOpacity style={styles.rowCenter} hitSlop={styles.hitSlop} onPress={() => containsComma ? this.props.openMoreEmailModal(moreEmails) : null} activeOpacity={containsComma ? 0.5 : 1}>
                      <Text style={[CommonFontStyles.subTitle2_medium, styles.iconOther]}>{item.sharedFrom == this.props.email ? !containsComma ? item.sharedTo : firstEmail : item.sharedFrom}</Text>
                      {containsComma &&
                        <View style={styles.tagContainer}>
                          <Text style={[CommonFontStyles.subTitle2_medium, styles.moreEmailTitle, styles.iconOther]}>+{remainingCount}</Text>
                        </View>}
                    </TouchableOpacity>
                  </View>
                  {
                    item.sharedFrom != this.props.email &&
                    <TouchableOpacity disabled={item.isReadItLater} activeOpacity={0.5} hitSlop={styles.hitSlop} style={styles.flexEnd} onPress={() => { this.props.saveArticle(item) }}>
                      <CustomIcons name={!item.isReadItLater ? 'icon-download-line' : 'icon-correct-circle'} size={moderateScale(18)} style={this.props.isConnected ? !item.isReadItLater ? styles.iconOther : styles.savedNotif : styles.notifDisableSaveIcon} />
                    </TouchableOpacity>
                  }
                </>
              </View>
              {
                !item.readStatus && item.sharedFrom != this.props.email ?
                  <Text style={[styles.alertTextTitleBold]}>
                    {item.title}
                  </Text>
                  :
                  <Text style={[styles.alertTextTitle]}>
                    {item.title}
                  </Text>}
              <View style={styles.rowCenterSpace}>
                <>
                  <Text style={[CommonFontStyles.body1, styles.bodyTitle]}>{item.hostname}</Text>
                  <Text style={[CommonFontStyles.body1, styles.bodyTitle]}>{translate("TIME_AGO", { time: item.timeAgo })}</Text>
                </>
              </View>
            </View>
        }
      </TouchableOpacity>
    );
  }
}