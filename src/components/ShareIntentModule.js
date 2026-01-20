import { NativeModules } from 'react-native';
const { ShareIntentModule } = NativeModules;

export default {
    openShareIntent(title, url) {
        let aTitle = title ? title.substring(0, 100) : "Share with";
        ShareIntentModule.openShareIntent(aTitle, url);
    }
}