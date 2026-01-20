import "react-native-gesture-handler";
import * as React from 'react';
import { View } from "react-native";
import EStyleSheet from "react-native-extended-stylesheet";
import colors from "./src/config/colors";
import * as connection from "./src/utils/Connection";
import * as apiProvider from "./src/utils/ApiProvider";
import { NavigationContainer } from "@react-navigation/native";
import { createStackNavigator } from "@react-navigation/stack";
import { NotLoggedIn, Root } from "./src/config/router";
import * as authProvider from "./src/utils/AuthProvider";
import JailBreakModal from './src/components/JailBreakModal';
import * as analyticsProvider from "./src/utils/AnalyticsProvider";
import Toast from "react-native-toast-message";
import * as toastProvider from "./src/utils/ToastProvider";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { PostHogProvider } from 'posthog-react-native';
import { posthogAsync } from './src/config/posthog';
import screenNames from "./src/config/screenNames";
import * as Sentry from "@sentry/react-native";
import env from 'react-native-config'
import config from "./src/config/config";
import { OverlayProvider } from './src/components/OverlayContext';
import * as varProvider from './src/utils/VarProvider';
import { loadErrorMessages, loadDevMessages } from "@apollo/client/dev";
import * as chatBotProvider from './src/utils/ChatBotProvider';

const routingInstrumentation = new Sentry.reactNavigationIntegration();

Sentry.init({
  dsn: config.sentryKey,
  beforeSend(event, hint) {
    const handled = event.exception?.values[0].mechanism.handled;
    if (handled) {
      return null;
    }
    return event
  },
  integrations: [
    new Sentry.reactNativeTracingIntegration({
      // Pass instrumentation to be used as `routingInstrumentation`
      routingInstrumentation,
      // ...
    }),
  ],
  // Set tracesSampleRate to 1.0 to capture 100%
  // of transactions for performance monitoring.
  // We recommend adjusting this value in production
  sampleRate: 0.1,
  tracesSampleRate: 0.1,
  _experiments: {
    // The sampling rate for profiling is relative to TracesSampleRate.
    // In this case, we'll capture profiles for 100% of transactions.
    profilesSampleRate: 0.1,
  },
  // replaysSessionSampleRate: 0.1,
  // replaysOnErrorSampleRate: 1.0,
  enableAppHangTracking: true,
  // tracesSampler: 1.0,
  attachScreenshot: true,
  environment: __DEV__ ? "local" : env.ENVIRONMENT,
});

if (__DEV__) {
  // Adds messages only in a dev environment
  loadDevMessages();
  loadErrorMessages();
}

const Stack = createStackNavigator();
AsyncStorage.multiGet(["homeSDUIJson", "isLoggedIn"]).then((values) => {
  if (values[1][1] == "true" && values[0][1]) {
    const customColor = values[0][1] ? JSON.parse(values[0][1])?.["theme"]["color-pallete"] : colors;
    const fetchedColors = customColor;
    const mergedTheme = { ...colors, ...fetchedColors };
    EStyleSheet.build(mergedTheme);
  } else {
    EStyleSheet.build(colors);
  }
})
connection.initConnection();
apiProvider.setupNotification();

analyticsProvider.initAnalyticsJson(false).then(() => {
})

const app = () => {

  const [res, setRes] = React.useState(null);

  React.useEffect(() => {
    let getResponse = async () => {
      const resp = await authProvider._bootstrapAsync();
      setRes(resp);
    }
    if (res === null) {
      getResponse();
    }
  }, [res]);

  if (res === "jailBroken") {
    return (
      <View>
        <JailBreakModal isJailBreak={true} />
      </View>
    )
  }
  else {
    const routeNameRef = React.useRef();
    const navigationRef = React.useRef();
    return (
      <OverlayProvider>
        <NavigationContainer
          ref={navigationRef}
          onReady={() =>
          (routeNameRef.current = navigationRef.current.getCurrentRoute()?.name,
            routingInstrumentation.registerNavigationContainer(navigationRef)
          )

          }
          onStateChange={() => {
            const previousRouteName = routeNameRef.current;
            const currentRouteName = navigationRef.current.getCurrentRoute()?.name;
            if (previousRouteName !== currentRouteName) {
              varProvider.activeScreen = currentRouteName;
              let tempScreenViewArr = [screenNames.Home, screenNames.UniversalSearchSavedArticle, screenNames.UniversalSearchContent]
              if (tempScreenViewArr.includes(previousRouteName) && tempScreenViewArr.includes(currentRouteName)) {
                let screenViewJson = {
                  "name": currentRouteName,
                  "previous": previousRouteName
                };
                analyticsProvider.logAnalyticsJson("ScreenView", screenViewJson);
              }
              const screen = screenNames?.[currentRouteName] ? screenNames?.[currentRouteName] : currentRouteName
              chatBotProvider.triggerAIChatBot({ reset: true, screenNames: varProvider.activeScreen }); //when screen changes tooltip and trigger removed 
              if (screen != screenNames.ReloadSDUI && screen != screenNames.InstituteLoader && screen != screenNames.Login)
                analyticsProvider.logPosthogAnalyticsScreenJson(screen)
              if (varProvider.currentGuideActiveId) {
                let json = {
                  "id": varProvider.currentGuideActiveId.id,
                  "screenName": varProvider.currentGuideActiveId.screenName,
                  "hideGuide": true,
                  "fromScreen": currentRouteName
                }
                varProvider.checkArrayForModal.next(json);
              }
            }
            // Save the current route name for later comparison
            routeNameRef.current = currentRouteName;
          }}
        >
          <PostHogProvider client={posthogAsync} autocapture={false}>
            {res !== null &&
              <Stack.Navigator>
                {res ?
                  <>
                    <Stack.Screen
                      name="MainApp"
                      component={Root}
                      options={{
                        headerShown: false
                      }}
                    />
                    <Stack.Screen
                      name="AuthApp"
                      component={NotLoggedIn}
                      options={{
                        headerShown: false
                      }}
                    />
                  </>
                  :
                  <>
                    <Stack.Screen
                      name="AuthApp"
                      component={NotLoggedIn}
                      options={{
                        headerShown: false
                      }}
                    />
                    <Stack.Screen
                      name="MainApp"
                      component={Root}
                      options={{
                        headerShown: false
                      }}
                    />
                  </>
                }
              </Stack.Navigator>
            }
            <Toast config={toastProvider.toastConfig} position="bottom" visibilityTime={2000} />
          </PostHogProvider>
        </NavigationContainer>
      </OverlayProvider>
    );
  }
}
export default Sentry.wrap(app);