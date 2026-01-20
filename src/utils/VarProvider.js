export var defaultCollectionId; //id of default marked collection(pinned collection)
export var defaultCollectionName; //name of default marked collection(pinned collection)
export var defaultCollectionType; //type of default marked collection(pinned collection)
export var selectedCollectionId; //id of selected collection(active collection)
export var selectedCollectionName; //name of selected collection(active collection)
export var collectionObserver; //rxjs observer which is being used for notifying collection screen that list is fetched from api
export var collectionObservable; //rxjs observable which is being subscribed in collection screen(collectionObserver sends data to this subscribed observable)
export var articleObserver; //rxjs subject which is being used for notifying home/collection tab that article list has been fetched from api or new article has been added
export var notificationObserver; //rxjs subject which is being used for notifying notification tab that notification/announcement list has been fetched from api or new notification/alert has been recieved
export var isSyncInProgress; //boolean which shows whether syncing process is in progress or not
export var isAllArticle; //boolean which shows whether all articles has been inserted to sqlite database
export var client; //apollo client instance which is being used for query, mutation and subscription
export var loginFlag; //boolean which shows whether user is logged in or not
export var activeTabIndex = 0; //index of active tab (e.g: HomeTab-0) useful for identifying whethere tab has been switched or not
export var isHomeTabChanged = false; //boolean which shows whether tab has been switched to home or not
export var isProfileTabChanged = false; //boolean which shows whether tab has been switched to profile or not
export var isCollectionTabChanged = false; //boolean which shows whether tab has been switched to collection or not
export var isContentTabChanged = false; //boolean which shows whether tab has been switched to content or not
export var isSettingsTabChanged = false; //boolean which shows whether tab has been switched to settings or not
export var notiSearchText; //search string for notification/announcement search
export var lastToken; //current refresh token
export var articleReportSessionId; //session id for article reporting
export var isOnlyWifi; //boolean which shows whether download only on wifi is enable or not 
export var artSubObserver; //rxjs subject which is being used for article list subscription
export var isArticleOpen; //boolean which shows whether article is open in app (being used for opening article from spotlight search of ios)
export var isPDFOpen; //boolean which shows whether pdf is open in app (being used for opening article from spotlight search of ios)
export var currentChildNav; //contains navigation prop of currently open article/pdf screen
export var currentArticleId; //id of currently open article/pdf
export var isCardView = false; //boolean which shows whether cardview is enabled or not
export var isCardViewContent = false; //boolean which shows whether cardview is enabled or not
export var badgeCount = {
  "shared": 0,
  "announcement": 0
}; //json object which contains the badge count for notification and annnouncement
export var instituteProxyIP; //proxy ip for institute which is being used for setting proxy
export var instituteProxyHost; //proxy host for institute which is being used for calling proxy apis (increment pdf count)
export var instituteProxyPort; //proxy port for institute which is being used for setting proxy
export var saveArticleJson = {}; //json which is being used to track saving of article and adding tag to that article and specifying collection for that article
export var whiteListedDomainList = ""; //list of domains separated by comma which needs to be proxied
export var currentInstituteId = ""; //id of current institute
export var currentUserStatus; //current status of user (e.g. APPROVED, PENDING)
export var currentInstituteName; //name of current institute
export var searchUrl; //search url for current selected search engine
export var lastTabName = ""; //name of previously visited tab (being used for screenview analytics)
export var searchEngine = "Google"; //name of currently selected search engine
export var connectionObserver; //rxjs subject which is being used for network connection change subscription (useful in all screens to reflect changes based on network change)
export var currentScreen; //name of current active screen (useful for screenview analytics event)
export var instituteId; //id of selected institute on login screen (useful for analytics event when user is not logged in)
export var instituteName; //title of selected institute on login screen (useful for analytics event when user is not logged in)
export var sessionId; //session id to be used in analytics event when user is not logged in
export var badge = {}; //contains navigation prop of notification tab (useful for setting badge count in tab view)
export var drawerLockMode = ""; //lock mode for drawer of content screen
export var clearSearch = { "clear": false }; //contains navigation prop of notification search tab (useful for showing and hiding clear icon in searchbar)
export var enableProxy = true; //boolean which shows whether we need to set the proxy or not based on oncampus/offcampus status
export var analyticsJson = {
  "event_name": "",
  "device": "",
  "deviceId": "",
  "platform": "",
  // "token": tokenValue,
  "appVersion": "",
  "event_ts": "",
  "params": {}
} //initial json to be used for all analytics event
export var locale; //contains information about current language to be used for localization purpose
export var deepLinkUrl; //contains deep link url
export var fromBroswerView = false;
export var savedInCollectionDetails = {}; //collection id and title details in which the last article is being saved.
export var userId; //user id of current user
export var atHelpFromLogin = false; // to handle backpress button at login screen when user it at help and feedback
export var saveDisableListArr = []; //list of domain for which article saving should be disabled
export var bookmarkDisableListArr = []; //list of domain for which bookmark saving should be disabled
export var addressBarEnabled = true;
export var currentCountry = ""; // the current institute country
export var justLoggedIn = false; // to know if the user has just logged in
export var isVPNOptional = true; //boolean which shows whether VPN is optional to configure/connect or not i.e true=optional 
export var searchTabActiveIndex = 0; // search notification active tab index for jump to announcement-search tab if previous tab is announcement 
export var newAddedCollection = {}; //to store systemGenerated and server id of newly created collection and use it to avoid sending system generated id in graphQuery while moving article to newly created collection
export var searchUniversalText = ""; //universal search textinput area 
export var searchUniversalTab = 0; //universal search top tab-bar index for managing searchtext in all 3 tabs
export var flashBannerObserver; // recieve when any new flash or banner arriving
export var deepLinkObserver; // observer for deeplink handle in content and home 
export var logoUrl; // to add logo url link
export var manageTagObserver; // observe tag list from manage tag list updated in collection and setting screen
export var halfAlertViewShown; // this var managing small redirection browserview alert first time then every 24 hr time 
export var moveToCollectionObserver; //observer move to collection state into Addtag screen and vice-versa
export var saveArticleObserver; //observe saving and isSaved state from browserview to addtag screen
export var isLocalSearchActive = false;
export var isUniversalSearchActive = false;
export var VPNShownFirstTime = false;
export var hideBottomTabsObserver; //observe event for hide bottom tabs when header search is focused
export var refScreenForPostHogEvent; //ref screen name for the posthog event 
export var hideBottomTabs = false;
export var InstituteBottomLoaderShow = false;
export var checkIfMaintenanceEnabled;
export var sduiObserver;
export var browserViewNotificationDataObserver; //if browserview already opened and another push is coming then this will observer and reload webview with new url in browserview screen
export var contentClicked = false;
export var userCategory = "";
export var coverUrl; // to add cover url link
export var articleNotifierInstituteAccess = false;
export var articleNotifierPreference = "";
export var modalClosedObserver;
export var linksFilesRefreshListObserver; // observer for universal links files screen fav-unfav content items will reflect in content screen,
export var overrideLogoUrl = "";
export var overrideCoverUrl = "";
export var webHookJson = [];
export var isBlockedBywebHook = false;
export var badgeCountObserver; // observer for universal links files screen fav-unfav content items will reflect in content screen,
export var isLogoContainerTransparent = false;
export var logoContainerWidth = "";
export var logoWidth = "";
export var profileLogoWidth = "";
export var profileLogoContainerWidth = "";
export var colDrawer; //collection drawer instance
export var conDrawer; //eResource drawer instance
export var isLoggedOut = false;
export var checkIf24HoursPassed = false //check if 24 hr passed then we show popup browserview alert
export var checkArrayForModal;
export var triggerObserver;
export var checkifUserProfileAPIUpdated;
export var guidestates = [
  { "id": "VerifyEmail", isShown: false },
  { "id": "Force", isShown: false },
  { "id": "OnBoardingStepper", isShown: false },
  { "id": "FlashAnn", isShown: false },

];
export var onBoardingHomeGuideVar = [];
export var homePopups = [];
export var currentGuideActiveId = "";
export var appState = "active";
export var activeScreen = "";
export var isProfessionSelected = false;
export var isSubFieldSelected = false;
export var vpnDefaultStatus = null;
export var allowUserstoManageValue = false;
export var vpnObserver;
export var isVPNConfigured;
export var isOAEnabled = false;
export var instDomainList = [];
export var PPAConfig = null;
export var domainExceedStore = [];
export var isDefaultSearchActive = false;
export var selectedSearchConfigPath = "";
export var openAccesssEventCount = 0;
export var openAccesssEventCountArr = [];
export var selectedInterestList = [];
export var AICurateSearchActive = false;
export var userSteps = [
  {
    "id": "AcceptTerms",
    completed: false,
    isChecked: false
  },
  {
    "id": "UserCategorySelection",
    completed: false,
    isChecked: false
  },
  {
    "id": "SelectProfession",
    completed: false,
    isChecked: false
  },
  {
    "id": "SelectSubject",
    completed: false,
    isChecked: false
  },
  {
    "id": "VPN",
    completed: false,
    isChecked: false
  }
];
export var isProfessionSelectedProfi = false;
export var isSubFieldSelectedProfi = false;
export var autoRedirectURL = ""
export var isPrefixAvailable = false;
export var isFromLoginScreen;
export var allowFormSubmission = false;
export var chatBotTriggerObserver;
export var isAiChatbotEnabled = true; //default true because we want to use in login as on click of help btn open aichatbot screen
export var isAICurateEnabled = false
export var isFromUniversalWidget = false
export var toggleAICurateObserver;
export var prevUniversalTabObserver;
export var IDPValidateObserver;