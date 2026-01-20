import React from 'react';
import { View, TouchableOpacity } from 'react-native';
import styles from '../styles/UsagePolicy';
import headerStyles from '../styles/Header';
import config from '../config/config';
import CustomIcons from '../components/CustomIcon';
import EStyleSheet from 'react-native-extended-stylesheet';
import { translate } from '../locales/i18n';
// import { RNCamera } from 'react-native-camera';
import * as apiProvider from '../utils/ApiProvider';
import { RSA } from 'react-native-rsa-native';
import * as toastProvider from '../utils/ToastProvider';

export default class BarcodeScanner extends React.Component {

  constructor(props) {
    super(props);

    this.state = {
      refresh: false
    };

    this.qrScanner = this.qrScanner.bind(this);
    this.barcodeDetected = this.barcodeDetected.bind(this);
  }

  static navigationOptions = ({ navigation, route }) => {
    return {
      tabBarVisible: false,
      drawerLockMode: 'locked-closed',
      headerStyle: headerStyles.mainShadow,
      title: "",
      headerTintColor: EStyleSheet.value("$iconOther"),
      headerLeft: () =>
        <TouchableOpacity activeOpacity={0.5} style={headerStyles.leftButton} onPress={() => navigation.goBack()}>
          <CustomIcons style={headerStyles.icon} name="icon_back_arrow" />
        </TouchableOpacity>
    }
  }

  qrScanner() {
    if (this.camera) {
      this.camera.takePictureAsync();
    }
  }

  barcodeDetected(ev) {
    // console.log(ev);
    if (ev) {
      this.testQR(ev.data);
    }
    this.props.navigation.goBack();
  }

  testQR(qrCode) {
    // console.log("test qr");
    // console.log(qrCode);

    var tempPublicKey = config.mftPubKey;

    RSA.encrypt(qrCode, tempPublicKey)
      .then(encodedMessage => {
        // console.log(encodedMessage);
        var tempJson = {
          encToken: encodedMessage
        };

        this.validateQRCode(tempJson).then((data) => {
          let props = {
            IsBottomOffset: true,
            type1: toastProvider.TOAST_SUCCESS,
            title1: translate("LOGIN_SUCCESS")
          }
          toastProvider.show(props);

        }).catch((err) => {
          let props = {
            IsBottomOffset: true,
            type1: toastProvider.TOAST_ERROR,
            title1: translate("LOGIN_FAILED")
          }
          toastProvider.show(props);
        });
      });

  }

  validateQRCode(tempJson) {
    return new Promise((resolve, reject) => {
      var graphQuery = `mutation validateAndAuthenticateQRCode($encToken: String!){
      validateAndAuthenticateQRCode(encToken: $encToken){
        success
        msg
        msgId
      }
    }`;
      var graphHeader = {
      };
      var graphData = {
        "encToken": tempJson.encToken,
      };
      var otherData = {
      };
      var flag = false;

      apiProvider.executeMutation(graphQuery, graphHeader, graphData, otherData, flag).then((result) => {
        // console.log(result);
        if (result["data"]["validateAndAuthenticateQRCode"]["success"]) {
          resolve();
        }
        else {
          reject();
        }
      }).catch((error) => {
        // console.log(error);
        reject();
      });
    });
  }

  render() {
    return (
      <View style={styles.mainContainer}>
        {/* <RNCamera
          ref={ref => { this.camera = ref; }}
          style={{ flex: 1 }}
          type={RNCamera.Constants.Type.back}
          onBarCodeRead={this.barcodeDetected}
          permissionDialogTitle={translate("CAMERA_PERMISSION")}
          permissionDialogMessage={translate("CAMERA_PERMISSION_DATA")}
        /> */}
      </View>
    );
  }


}

