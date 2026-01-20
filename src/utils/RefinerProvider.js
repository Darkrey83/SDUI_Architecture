import { NativeModules } from 'react-native';
export const RNRefiner = NativeModules.RNRefiner;
import config from '../config/config';
import staticConfig from '../config/staticConfig';

export function Analytics() {
    try {
        RNRefiner.initialize(config.refinerID, false);
    } catch (error) {
        // console.log("RNRefiner-initialize error====>", error)
    }
}

export function IdentifyUser(userId, userTraits, signature) {
    RNRefiner.identifyUser(userId, userTraits, null, signature);
}

export function TrackScreenTrackEvent(eventName, params) {
    if (params.name != undefined) {
        if (eventName === "ScreenView") {
            if (params.name == staticConfig.favorite || params.name == staticConfig.database || params.name == staticConfig.journal || params.name == staticConfig.ebook
                || params.name == staticConfig.filtered || params.name == staticConfig.customLink || params.name == staticConfig.customInstituteContent) {
                TrackScreen("Content");
            } else
                TrackScreen(params.name);
        }
    }

    if (eventName === "ArticleRead" || eventName === "ArticleSave" || eventName === "eResourceOpen" || eventName === "SearchKeyword" || eventName === "Search") {
        TrackEvent(eventName);
    } else if (eventName === "BookmarkOpen" && params.isLibraryLink === "true") {
        TrackEvent("eResourceOpen");
    } else if (eventName === "Share") {
        TrackEvent("ArticleShare");
    }
}

export function TrackScreen(screen) {
    RNRefiner.trackScreen(screen);
}

export function TrackEvent(event) {
    RNRefiner.trackEvent("m_" + event);
}

//This event is used for after login and every time refresh token
export function TrackNewSessionEvent() {
    RNRefiner.trackEvent("NewSession");
}
