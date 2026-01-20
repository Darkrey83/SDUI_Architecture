import React from 'react';
import { Platform, Text, View, TouchableOpacity } from 'react-native';
import styles from '../styles/ServicesForm';
import CustomIcons from './CustomIcon';
import RadioAlert from './RadioAlert';
import { translate } from '../locales/i18n';
import * as setProvider from '../utils/SetProvider';
import * as colProvder from '../utils/ColProvider';
import * as varProvider from '../utils/VarProvider';
import * as analyticsProvider from '../utils/AnalyticsProvider';
import screenNames from '../config/screenNames';
import * as toastProvider from '../utils/ToastProvider';
import DateTimePicker from 'react-native-modal-datetime-picker';
import TextBox from './TextBox';
import { CommonFontStyles } from '../fonts';
import AppButton from './UtilsButton/AppButton'
import EStyleSheet from 'react-native-extended-stylesheet';
import { moderateScale } from '../utils/Scaling';

var uuid, newForm, nForm, selectItem, cloneIt;
var submitLoading = false, isSubmitted;

export default class ServicesForm extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      refresh: false,
      isBottomSheetVisible: false,
      isAllMandatoryField: false
    };

    isSubmitted = false;
    // initialize service form
    this.initForm()
    this.selectRadio = this.selectRadio.bind(this);
    this.closeRadioAlertModal = this.closeRadioAlertModal.bind(this);
    this.onOkRadioAlert = this.onOkRadioAlert.bind(this);
    this.submitForm = this.submitForm.bind(this);
  }

  componentDidMount() {
    varProvider.currentScreen = screenNames.ServicesForm;
    this.logScreenViewEvent(false);
  }

  componentWillUnmount() {
    this.logScreenViewEvent(true);
    varProvider.currentScreen = screenNames.Services;
  }

  logScreenViewEvent(isNavigatingBack) {
    let screenViewJson = {
      "name": isNavigatingBack ? screenNames.Services : screenNames.ServicesForm,
      "previous": isNavigatingBack ? screenNames.ServicesForm : screenNames.Services
    };
    analyticsProvider.logAnalyticsJson("ScreenView", screenViewJson);
  }

  // to prepare dynamic form based on provided json
  initForm() {
    uuid = this.props.uuid;
    var tempForm = JSON.parse(JSON.stringify(this.props.formData));
    
    var allComponents = tempForm.components;
    newForm = [];
    nForm = [];
    selectItem = [];
    var count = 0;
    var inputType = 'default';
    var flag = 0;
    var fg = 0;
    var selectCount = 0;
    var abc = [];
    var dispname;
    for (var i in allComponents) {
      if (allComponents[i]) {
        if (allComponents[i].type == 'textfield') {
          allComponents[i].type = 'text';
          inputType = 'default';
          fg = 1;
        }
        if (allComponents[i].type == 'email') {
          allComponents[i].type = 'text';
          inputType = 'email-address';
          fg = 1;
        }
        if (allComponents[i].type == 'number') {
          allComponents[i].type = 'text';
          inputType = 'numeric';
          fg = 1;
        }
        if (allComponents[i].type == 'date') {
          allComponents[i].type = 'date';
          inputType = 'date';
          fg = 1;
        }
        if (allComponents[i].type == 'select') {
          flag = 1;
          fg = 1;
          var item = allComponents[i].items;
          item.split(',').forEach((x) => {
            var arr = x.split('|');
            if (arr != '') {
              abc.push({
                aid: arr[0],
                aval: arr[1],
                title: arr[1]
              });
            }
          });
        }

        if (fg == 1 || allComponents[i].type == 'textarea') {
          nForm.push({
            key: allComponents[i].form_key,
            name: allComponents[i].name,
            type: allComponents[i].type,
            cid: allComponents[i].cid,
            required: allComponents[i].required
          });
        }

        if (flag == 1) {
          selectItem.push({
            key: allComponents[i].form_key,
            name: allComponents[i].name
          });
        }

        if (allComponents[i].required == '1') {
          dispname = allComponents[i].name + "*";
        }
        else {
          dispname = allComponents[i].name;
        }

        newForm.push({
          key: allComponents[i].form_key,
          name: allComponents[i].name,
          type: allComponents[i].type,
          cid: allComponents[i].cid,
          required: allComponents[i].required,
          inputType: inputType,
          dispname: dispname,
          isOpen: false,
          isInvalid: false,
          isTouched: false,
          text: "",
          regex: tempForm.components[i].regex ? tempForm.components[i].regex : null,
          maxLength: allComponents[i]["max-length"] ? allComponents[i]["max-length"] : null
        });

        if (flag == 1) {
          newForm[count].select_item = [];
          selectItem[selectCount].select_item = [];
        }

        if (flag == 1) {
          for (var l = 0; l < abc.length; l++) {
            newForm[count].select_item.push({
              aid: abc[l].aid,
              aval: abc[l].aval,
              title: abc[l].title,
              displayTitle: abc[l].title,
              selected: false,
              temp: ""
            });
            selectItem[selectCount].select_item.push({
              aid: abc[l].aid,
              aval: abc[l].aval,
              title: abc[l].title,
              displayTitle: abc[l].title,
              selected: false,
              temp: ""
            });
          }
          selectCount++;
        }
        abc = [];
        fg = 0;
        flag = 0;
        count++;
      }
    }
  }

  selectRadio(item) {
    for (var key in this.refs) {
      this.refs[key].blur();
    }
    item.isOpen = true;
    this.setState({ radioAlertModal: true });
    this.setState({ isBottomSheetVisible: true });
    cloneIt = item;
  }

  closeRadioAlertModal() {
    cloneIt.isOpen = false;
    if (cloneIt.required == "1") {
      cloneIt.isTouched = true;
      if (cloneIt.selectValue) {
        cloneIt.isInvalid = false;
      }
      else {
        cloneIt.isInvalid = true;
      }
    }
    this.setState({ radioAlertModal: false });
  }

  onOkRadioAlert(item) {
    cloneIt.selectValue = item.title;
    cloneIt.text = item.title;
    cloneIt.isOpen = false;
    if (cloneIt.required == "1") {
      cloneIt.isTouched = true;
      cloneIt.isInvalid = false;
    }
    else {
      cloneIt.isTouched = true;
    }
    this.setState({ radioAlertModal: false, selectedValue: item.title });
    this.checkForRequiredEmptyText()
  }

  checkForRequiredEmptyText = () => {
    const allRequiredFieldsNotEmpty = newForm.filter(item => item.required === "1").every(item => item.text.trim() !== "");
    if (allRequiredFieldsNotEmpty) {
      this.setState({ isAllMandatoryField: true })
    } else {
      this.setState({ isAllMandatoryField: false })
    }
  }
  clearTextValues = (array) => {
    return array.map(item => {
      if (item?.select_item) {
        const select_item = item.select_item.map(selectItem => ({
          ...selectItem,
          selected: false,temp: ""
        }));
        return { ...item, text: "", select_item, selectValue: null };
      } else {
        if (item.selectValue) {
          return { ...item, text: "", selectValue: null };
        } else {
          return { ...item, text: "" };
        }

      }
    });
  }

  // api call to submit form 
  submitForm() {
    submitLoading = true;
    isSubmitted = false;
    var isInvalid = false;

    for (var j = 0; j < newForm.length; j++) {
      if (newForm[j].text.trim()) {
        var numRegex = newForm[j].regex == null ? null : RegExp(newForm[j].regex);
        if (numRegex != null && !numRegex.test(newForm[j].text)) {
          newForm[j].isInvalid = true;
        }
        else {
          newForm[j].isInvalid = false;
        }
      } else {
        if (newForm[j].required == "1") {
          newForm[j].isInvalid = true;
        }
      }
    }

    var jsonData = {};
    for (var i = 0; i < newForm.length; i++) {
      if (newForm[i].isInvalid) {
        newForm[i].isTouched = true;
        isInvalid = true;
      }
      jsonData[newForm[i].key] = newForm[i].text;
    }
    if (!isInvalid) {
      var tempJson = {};
      var sdata = JSON.stringify(jsonData);
      tempJson["submissionData"] = encodeURIComponent(sdata);
      tempJson["formId"] = uuid;
      let title = this.props.title;
      setProvider.submitFormGraph(tempJson, true, title).then((data) => {
        const newData = this.clearTextValues(newForm);
        newForm = [...newData]
        this.setState({ isAllMandatoryField: false })
        submitLoading = false;
        isSubmitted = true;
        let props = {
          type1: toastProvider.TOAST_SUCCESS,
          title1: translate("FORM_SUBMITTED")
        }
        toastProvider.show(props);
      }).catch(() => {
        submitLoading = false;
        let props = {
          type1: toastProvider.TOAST_ERROR,
          title1: translate("REQUEST_FAILED")
        }
        toastProvider.show(props);
      });
    } else {
      submitLoading = false;
    }

    for (var key in this.refs) {
      this.refs[key].blur();
    }
    this.setState({ refresh: !this.state.refresh });
  }

  openDatePicker = (item) => {
    for (var key in this.refs) {
      this.refs[key].blur();
    }
    this.setState({
      isDateTimePickerVisible: true,
      maxDate: new Date()
    });
    cloneIt = item;
  }

  _handleDatePicked = (date) => {
    let isoDate = new Date(date).toISOString();
    let shortDate = colProvder.readableDateFormat(isoDate);
    cloneIt.selectValue = shortDate;
    cloneIt.text = shortDate;
    this.setState({
      refresh: !this.state.refresh
    });
    this._hideDateTimePicker();
  }

  _hideDateTimePicker = () => {
    this.setState({
      isDateTimePickerVisible: false
    });
  }

  render() {
    return (
      <View style={styles.mainContainer}>
        <View bounces={false} keyboardShouldPersistTaps="always" >
          <View style={styles.mainForm}>
            {newForm.map((item) =>
            (
              <View key={item.cid} style={styles.subContainer}>
                {item.type == "text" &&
                  <View key={item.key} style={[styles.inputContainer]}>
                    <TextBox
                      autoCapitalize="none"
                      // multiline={true}
                      numberOfLines={1}
                      ref={item.key}
                      disableFullscreenUI={true}
                      autoCorrect={false}
                      keyboardType={item.inputType}
                      returnKeyType={Platform.OS == "ios" ? "default" : "none"}
                      placeholder={item.dispname}
                      isSecure={false}
                      value={item.text}
                      error={item.isInvalid ? true : false}
                      errorText={item.isInvalid &&
                        (item.name == 'Phone' ?
                          translate("INVALID_PHONE_NUMBER") :
                          item.name + " " + translate("EMPTY_FIELD")
                        )
                      }
                      maxLength={item.maxLength === null ? null : Number(item.maxLength)}
                      onChangeText={(text) => {
                        item.text = text,
                          this.checkForRequiredEmptyText()
                      }}
                      underlineColorAndroid="transparent"
                      onBlurFun={() => {
                        var numRegex = item.regex == null ? null : RegExp(item.regex);
                        if (item.required == "1") {
                          item.isTouched = true;
                          if (!item.text.trim()) {
                            item.isInvalid = true;
                          }
                          else if (numRegex != null && !numRegex.test(item.text)) {
                            item.isInvalid = true;
                          }
                          else {
                            item.isInvalid = false;
                          }
                        }
                        else {
                          if (!item.text.trim()) {
                            item.isInvalid = false;
                            item.isTouched = false;
                          }
                          else {
                            if (numRegex != null && !numRegex.test(item.text)) {
                              item.isInvalid = true;
                              item.isTouched = true;
                            } else {
                              item.isInvalid = false;
                              item.isTouched = true;
                            }
                          }
                        }
                        this.setState({ refresh: !this.state.refresh });
                      }}
                    />
                  </View>
                }
                {item.type == "textarea" &&
                  <View key={item.key} style={[styles.inputContainer, item.isInvalid && item.isTouched && styles.invalidInputContainer, !item.isInvalid && item.isTouched && styles.validInputContainer]}>
                    <TextBox
                      autoCapitalize="none"
                      multiline={true}
                      ref={item.key}
                      value={item.text}
                      disableFullscreenUI={true}
                      autoCorrect={false}
                      keyboardType='default'
                      returnKeyType="next"
                      error={item.isInvalid ? true : false}
                      errorText={item.isInvalid &&
                        item.name
                      }
                      placeholder={item.dispname}
                      maxLength={item.maxLength === null ? null : Number(item.maxLength)}
                      onChangeText={(text) => {
                        item.text = text;
                        this.checkForRequiredEmptyText()
                      }}
                      underlineColorAndroid="transparent"
                      isSecure={false}
                      onBlurFun={() => {
                        var numRegex = item.regex == null ? null : RegExp(item.regex);
                        if (item.required == "1") {
                          item.isTouched = true;
                          if (!item.text.trim()) {
                            item.isInvalid = true;
                          }
                          else if (numRegex != null && !numRegex.test(item.text)) {
                            item.isInvalid = true;
                          }
                          else {
                            item.isInvalid = false;
                          }
                        }
                        else {
                          if (!item.text.trim()) {
                            item.isInvalid = false;
                            item.isTouched = false;
                          }
                          else {
                            if (numRegex != null && !numRegex.test(item.text)) {
                              item.isInvalid = true;
                              item.isTouched = true;
                            } else {
                              item.isInvalid = false;
                              item.isTouched = true;
                            }
                          }
                        }
                        this.setState({ refresh: !this.state.refresh });
                      }}
                    />
                  </View>
                }
                {item.type == "date" &&
                  <View key={item.key} style={[styles.inputContainer, item.isInvalid && item.isTouched && styles.invalidInputContainer, !item.isInvalid && item.isTouched && styles.validInputContainer]}>
                    <TouchableOpacity activeOpacity={0.5} onPress={() => { this.openDatePicker(item) }}>
                      <View style={item.isInvalid ? styles.errorBorderView : styles.borderView}>
                        <Text style={item.selectValue ? [CommonFontStyles.subTitle2_medium, styles.selectedDateValue] : [CommonFontStyles.subTitle2_medium, styles.dropDownText]}>{item.selectValue ? item.selectValue : item.dispname}</Text>
                        <CustomIcons size={moderateScale(16)} name="icon-calendar-line-new" color={EStyleSheet.value('$iconOther')} />
                      </View>

                    </TouchableOpacity>
                    <DateTimePicker
                      isVisible={this.state.isDateTimePickerVisible}
                      onConfirm={this._handleDatePicked}
                      onCancel={this._hideDateTimePicker}
                      maximumDate={this.state.maxDate}
                    />
                  </View>
                }
                {item.type == "select" &&
                  <View key={item.key} style={[styles.inputContainer, item.isInvalid && item.isTouched && styles.invalidInputContainer, !item.isInvalid && item.isTouched && styles.validInputContainer, { marginBottom: item.isInvalid ? moderateScale(16) : undefined }]}>
                    <TouchableOpacity activeOpacity={0.5} onPress={() => { this.selectRadio(item) }}>
                      <View style={item.isInvalid ? styles.errorBorderView : styles.borderView}>
                        <Text style={item.selectValue ? [CommonFontStyles.subTitle2_medium, styles.selectedDateValue] : [CommonFontStyles.subTitle2_medium, styles.dropDownText]}>{item.selectValue ? item.selectValue : item.dispname}</Text>
                        <CustomIcons style={styles.dropDownIcon} name="icon-down-line" />
                      </View>

                    </TouchableOpacity>
                    <RadioAlert
                      isVisible={item.isOpen}
                      // title={item.dispname}
                      data={item.select_item}
                      leftButtonText={translate("ALERT_CANCEL")}
                      rightButtonText={translate("ALERT_OK")}
                      closeCallback={this.closeRadioAlertModal}
                      rightButtonCallback={this.onOkRadioAlert} />
                    {
                      item.isInvalid &&
                      <Text style={[CommonFontStyles.Overline, {
                        position: "absolute",
                        bottom: -moderateScale(14),
                        marginStart: moderateScale(6),
                        color: EStyleSheet.value('$scarlet')
                      }]}
                      >{item.name}</Text>
                    }
                  </View>
                }
              </View>
            ))
            }
            <View style={styles.bottomButtonContainer}>
              <AppButton
                onPress={() => this.submitForm()}
                backgroundColor={!this.state.isAllMandatoryField ? EStyleSheet.value('$skyBlue') : EStyleSheet.value('$primary')}
                title={translate("SUBMIT")}
                disabled={!this.state.isAllMandatoryField ? true : false} />
            </View>
          </View>
        </View>
      </View>
    );
  }


}

