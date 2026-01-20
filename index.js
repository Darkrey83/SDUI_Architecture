import 'react-native-gesture-handler';
import { AppRegistry, Text, TextInput, LogBox } from 'react-native';
import App from './App';
import * as RefinerProvider from './src/utils/RefinerProvider';

LogBox.ignoreAllLogs();

Text.defaultProps = Text.defaultProps || {};
TextInput.defaultProps = TextInput.defaultProps || {};
Text.defaultProps.maxFontSizeMultiplier = 1;
TextInput.defaultProps.maxFontSizeMultiplier = 1;

RefinerProvider.Analytics();
// if (!__DEV__) {
//     console.log = () => { };
// }


AppRegistry.registerComponent('MyLOFT', () => App);
