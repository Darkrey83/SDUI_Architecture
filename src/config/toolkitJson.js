import { Platform } from "react-native";
import screenNames from "./screenNames";

const guides = [
  {
    id: "showSavedBookmarkList",
    screenName: screenNames.Home,
    triggers: [{
      id: "bookmarkLinks", value: false
    }],
    priority: 1,
    isActive: "yes",
    content: {
      // Guide content
    },
    delayTimer: 0
  },
  {
    id: "showTextsearch",
    screenName: screenNames.Home,
    triggers: [{ id: "textSearch", value: false }],
    priority: 1,
    isActive: "yes",
    content: {
      // Guide content
    },
    delayTimer: 0
  },
  {
    id: "showVoiceSearch",
    screenName: screenNames.Home,
    triggers: [{ id: "voiceSearch", value: false }],
    priority: 1,
    isActive: "yes",
    content: {
      // Guide content
    },
    delayTimer: 0
  },
  {
    id: "showSearchEngineChange",
    screenName: screenNames.Home,
    triggers: [{
      id: "engineChange", value: false,
    }],
    priority: 1,
    isActive: "yes",
    content: {
      // Guide content
    },
    delayTimer: 0
  },
  {
    id: "showSavedArticleList",
    screenName: screenNames.Home,
    triggers: [{
      id: "savedArticleList", value: false
    }],
    priority: 1,
    isActive: "yes",
    content: {
      // Guide content
    },
    delayTimer: Platform.OS === 'ios' ? 500 : 2000
  },
  // {
  //   id: "showShareUrl",
  //   screenName: "BrowserView",
  //   triggers: [{ id: "shareUrl", value: false }],
  //   priority: 1,
  //   isActive: "yes",
  //   content: {
  //     // Guide content
  //   },
  //   delayTimer: 1000
  // },
  {
    id: "showbookmarkUrl",
    screenName: screenNames.BrowserView,
    triggers: [{ id: "bookmark", value: false }],
    priority: 1,
    isActive: "yes",
    content: {
      // Guide content
    },
    delayTimer: 500
  },
  {
    id: "showSaveArticle",
    screenName: screenNames.BrowserView,
    triggers: [{ id: "saveArticle", value: false }],
    priority: 1,
    isActive: "yes",
    content: {
      // Guide content
    },
    delayTimer: 500
  },
  {
    id: "showSetting",
    screenName: screenNames.ProfileInstitute,
    triggers: [{ id: "setting", value: false }],
    priority: 1,
    isActive: "yes",
    content: {
      // Guide content
    },
    delayTimer: 0
  },
  {
    id: "showProfileNotification",
    screenName: screenNames.ProfileInstitute,
    triggers: [{ id: "notification", value: false }],
    priority: 2,
    isActive: "yes",
    content: {
      // Guide content
    },
    delayTimer: 0
  },
  {
    id: "showContent",
    screenName: "Eresources",
    triggers: [{
      id: "eResourceContent", value: false
    }],
    priority: 1,
    isActive: "yes",
    content: {
      // Guide content
    },
    delayTimer: 0
  },
  {
    id: "showFilter",
    screenName: "Eresources",
    triggers: [{ id: "facetFilters", value: false }],
    priority: 1,
    isActive: "yes",
    content: {
      // Guide content
    },
    delayTimer: 100
  },
  {
    id: "showArticleNotifier",
    screenName: "Eresources",
    triggers: [{ id: "articleNotifier", value: false }],
    priority: 1,
    isActive: "yes",
    content: {
      // Guide content
    },
    delayTimer: 100
  },
  {
    id: "showCollection",
    screenName: screenNames.Collections,
    triggers: [{ id: "collectionContent", value: false }],
    priority: 1,
    isActive: "yes",
    content: {
      // Guide content
    },
    delayTimer: 0
  },
  {
    id: "showServiceRequest",
    screenName: screenNames.ProfileInstitute,
    triggers: [{ id: "serviceRequest", value: false }],
    priority: 1,
    isActive: "yes",
    content: {
      // Guide content
    },
    delayTimer: 0
  }, {
    id: "showHelpAndFeedback",
    screenName: screenNames.ProfileInstitute,
    triggers: [{ id: "helpAndFeedback", value: false }],
    priority: 1,
    isActive: "yes",
    content: {
      // Guide content
    },
    delayTimer: 0
  },
  {
    id: "showhAccessBuddyIcon",
    screenName: screenNames.BrowserView,
    triggers: [{ id: "domainMessage", value: false }],
    priority: 1,
    isActive: "yes",
    content: {
      // Guide content
    },
    delayTimer: 0
  },
  {
    id: "showOpenAccessContent",
    screenName: screenNames.Home,
    triggers: [{
      id: "openAccessContent", value: false
    }],
    priority: 1,
    isActive: "yes",
    content: {
      // Guide content
    },
    delayTimer: 0
  },
];

export default guides