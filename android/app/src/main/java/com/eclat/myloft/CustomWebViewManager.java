package com.eclat.myloft;

import java.lang.reflect.Field;
import java.lang.reflect.Method;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

import android.annotation.TargetApi;
import android.app.AlertDialog;
import android.content.Context;
import android.content.SharedPreferences;
import android.content.pm.ActivityInfo;
import android.graphics.Color;
import android.net.ConnectivityManager;
import android.net.Proxy;
import android.net.ProxyInfo;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.os.Message;
import android.provider.Settings;

import androidx.annotation.Keep;

import android.util.ArrayMap;

import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.content.pm.ActivityInfo;
import android.graphics.Bitmap;
import android.graphics.Color;
import android.graphics.Picture;
import android.net.Uri;
import android.os.Build;
import android.os.Message;
import android.text.TextUtils;
import android.util.Log;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.view.ViewGroup.LayoutParams;
import android.view.WindowManager;
import android.webkit.ConsoleMessage;
import android.webkit.CookieManager;
import android.webkit.DownloadListener;
import android.webkit.GeolocationPermissions;
import android.webkit.HttpAuthHandler;
import android.webkit.JavascriptInterface;
import android.webkit.PermissionRequest;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import java.lang.Exception;
import android.widget.FrameLayout;
import android.widget.LinearLayout;

import androidx.webkit.WebViewAssetLoader;

import com.facebook.common.logging.FLog;
import com.facebook.react.bridge.Arguments;
import com.facebook.react.bridge.LifecycleEventListener;
import com.facebook.react.bridge.ReactContext;
import com.facebook.react.bridge.ReadableArray;
import com.facebook.react.bridge.ReadableMap;
import com.facebook.react.bridge.ReadableMapKeySetIterator;
import com.facebook.react.bridge.WritableMap;
import com.facebook.react.common.MapBuilder;
import com.facebook.react.common.ReactConstants;
import com.facebook.react.common.build.ReactBuildConfig;
import com.facebook.react.module.annotations.ReactModule;
import com.facebook.react.uimanager.SimpleViewManager;
import com.facebook.react.uimanager.ThemedReactContext;
import com.facebook.react.uimanager.UIManagerModule;
import com.facebook.react.uimanager.annotations.ReactProp;
import com.facebook.react.uimanager.events.ContentSizeChangeEvent;
import com.facebook.react.uimanager.events.Event;
import com.facebook.react.uimanager.events.EventDispatcher;
import com.facebook.react.uimanager.events.RCTEventEmitter;
import androidx.webkit.ProxyConfig;
import androidx.webkit.ProxyController;

import org.json.JSONException;
import org.json.JSONObject;

import java.io.File;
import java.io.IOException;
import java.io.InputStream;
import java.io.UnsupportedEncodingException;
import java.net.URISyntaxException;
import java.util.HashMap;
import java.util.Locale;
import java.util.Map;
import okhttp3.OkHttpClient;
import okhttp3.Response;

import java.util.concurrent.Executor;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

import javax.annotation.Nullable;

/**
 * Manages instances of {@link WebView}
 * <p>
 * Can accept following commands:
 * - GO_BACK
 * - GO_FORWARD
 * - RELOAD
 * <p>
 * {@link WebView} instances could emit following direct events:
 * - topLoadingFinish
 * - topLoadingStart
 * - topLoadingError
 * <p>
 * Each event will carry the following properties:
 * - target - view's react tag
 * - url - url set for the webview
 * - loading - whether webview is in a loading state
 * - title - title of the current page
 * - canGoBack - boolean, whether there is anything on a history stack to go back
 * - canGoForward - boolean, whether it is possible to request GO_FORWARD command
 */
@ReactModule(name = CustomWebViewManager.REACT_CLASS)
public class CustomWebViewManager extends SimpleViewManager<View> {

    protected static final String REACT_CLASS = "CustomWebView";
    protected static final String CUSTOM_PROXY = "CustomProxy";
    protected static final String PROXY_TAG = "FinalProxy";
    protected static final String PDF_TAG = "PdfDownload";

    protected static final String HTML_ENCODING = "UTF-8";
    protected static final String HTML_MIME_TYPE = "text/html";
    protected static final String BRIDGE_NAME = "MYLOFT_BRIDGE";

    protected static final String HTTP_METHOD_POST = "POST";

    public static final int COMMAND_GO_BACK = 1;
    public static final int COMMAND_GO_FORWARD = 2;
    public static final int COMMAND_RELOAD = 3;
    public static final int COMMAND_STOP_LOADING = 4;
    public static final int COMMAND_POST_MESSAGE = 5;
    public static final int COMMAND_INJECT_JAVASCRIPT = 6;
    public static final int COMMAND_ADD_SCRIPT_MYLOFT = 7;
    static WebViewAssetLoader assetLoader = null;

    // to call method of this class to send events to javascript
    WebViewContainer webViewContainer;

    // Use `webView.loadUrl("about:blank")` to reliably reset the view
    // state and release page resources (including any running JavaScript).
    protected static final String BLANK_URL = "about:blank";

    protected @Nullable
    WebView.PictureListener mPictureListener;
    private WebView mWebviewPop;
    private AlertDialog builder;

    public static final ArrayList<String> proxyDomainList = new ArrayList<String>();
    static JSONObject currentUrlJson = new JSONObject();
    static Boolean isSetProxyCalled = false;
    static Boolean isProxyApplied = false;
    protected View mVideoView;
    protected WebChromeClient.CustomViewCallback mCustomViewCallback;
    protected static final int FULLSCREEN_SYSTEM_UI_VISIBILITY = View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION |
            View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN |
            View.SYSTEM_UI_FLAG_LAYOUT_STABLE |
            View.SYSTEM_UI_FLAG_HIDE_NAVIGATION |
            View.SYSTEM_UI_FLAG_FULLSCREEN |
            View.SYSTEM_UI_FLAG_IMMERSIVE |
            View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY;

    protected static final FrameLayout.LayoutParams FULLSCREEN_LAYOUT_PARAMS = new FrameLayout.LayoutParams(
            LayoutParams.MATCH_PARENT, LayoutParams.MATCH_PARENT, Gravity.CENTER);

    protected static class ReactWebViewClient extends WebViewClient {

        protected boolean mLastLoadFailed = false;
        protected @Nullable
        String ignoreErrFailedForDownloadURL = null;
        String httpfailUrl = null;
        protected WebViewContainer rwClientContainer = null;

        public void setIgnoreErrFailedForDownloadURL(@Nullable String url) {
            ignoreErrFailedForDownloadURL = url;
        }

        public void setRwClientContainer(WebViewContainer container) {
            rwClientContainer = container;
        }

        public WebViewContainer getRwClientContainer() {
            return rwClientContainer;
        }

        @Override
        public void onPageFinished(WebView webView, String url) {
            super.onPageFinished(webView, url);

            if (!mLastLoadFailed) {
                ReactWebView reactWebView = (ReactWebView) webView;
                reactWebView.callInjectedJavaScript();
                emitFinishEvent(webView, url);
            }
        }

        private void injectScriptOnFinish(WebView view, String scriptFile, final String functionToCall) {
            InputStream input;
            try {
                input = view.getContext().getAssets().open(scriptFile);
                byte[] buffer = new byte[input.available()];
                input.read(buffer);
                input.close();
                String fullBundleStr = new String(buffer, "UTF-8");
                final WebView tempView = view;
                view.evaluateJavascript("(function() {" +
                        "console.log('add script to webview myloft');" +
                        fullBundleStr +
                        "console.log('entry point after atob');" +
                        functionToCall + ";" +
                        "return 'injectsuccess'; })();", new ValueCallback<String>() {
                    @Override
                    public void onReceiveValue(String s) {
//                        System.out.println("inject return value");
                    }
                });

            } catch (IOException e) {
                // TODO Auto-generated catch block
                e.printStackTrace();
            }
        }

        @Override
        public void onPageStarted(WebView webView, String url, Bitmap favicon) {
            super.onPageStarted(webView, url, favicon);
            if (!url.equals(httpfailUrl)) {
                mLastLoadFailed = false;
                rwClientContainer.sendEvents("onLoadingStart", createWebViewEvent(webView, url));
            }
            httpfailUrl = null;
        }

        @Override
        public boolean shouldOverrideUrlLoading(WebView view, String url) {
            if (url.startsWith("http://") || url.startsWith("https://") ||
                    url.startsWith("file://") || url.startsWith("blob:") || url.equals("about:blank")) {
                // proquest ebookcentral patch fix
                if (url.contains("ebookcentral.proquest.com") && url.contains("printPage-b.action") && url.contains("op=toPDF") && url.contains("downloadToken")) {
                    sendPDFCallback(url, view);
                    return true;
                } else if (url.startsWith("http://www.bidi.la")) {
                    String newURL = url.replace("http://", "https://");
                    view.loadUrl(newURL);
                    return true;
                } else {
                    return false;
                }
            } else {
                // rbdigital magazine patch fix
                if (url.startsWith("about:blank")) {
//                    System.out.println("request came for about:blank");
                    return true;
                } else if (url.startsWith("intent:") || url.startsWith("mailto:")) {
                    try {
                        Intent intent = Intent.parseUri(url, Intent.URI_INTENT_SCHEME);
                        intent.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                        view.getContext().startActivity(intent);
                    } catch (ActivityNotFoundException e) {
                        // Extract the package name directly from the URL
                        String packageName = null;
                        Pattern pattern = Pattern.compile("package=([a-zA-Z0-9_\\.]+);");
                        Matcher matcher = pattern.matcher(url);
                        if (matcher.find()) {
                            packageName = matcher.group(1);
                        }

                        if (packageName != null) {
                            try {
                                // Try opening the Play Store app
                                Intent playStoreIntent = new Intent(Intent.ACTION_VIEW, Uri.parse("market://details?id=" + packageName));
                                playStoreIntent.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                                view.getContext().startActivity(playStoreIntent);
                            } catch (ActivityNotFoundException ex) {
                                // Fallback: Try opening the Play Store website
                                Intent browserIntent = new Intent(Intent.ACTION_VIEW, Uri.parse("https://play.google.com/store/apps/details?id=" + packageName));
                                browserIntent.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                                view.getContext().startActivity(browserIntent);
                            }
                        }
                        e.printStackTrace();
                    } catch (URISyntaxException e) {
                        e.printStackTrace();
                    }
                    return true;
                } else {
                    return false;
                }
            }
        }

        @TargetApi(Build.VERSION_CODES.N)
        @Override
        public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
            final String url = request.getUrl().toString();
            return this.shouldOverrideUrlLoading(view, url);
        }

        // to handle angular like webapp navigation
        @Override
        public void doUpdateVisitedHistory(WebView view, String url, boolean isReload) {
            super.doUpdateVisitedHistory(view, url, isReload);

            JSONObject obj = new JSONObject();
            try {
                obj.put("type", "onURLUpdate");
                obj.put("isReload", isReload);
                obj.put("url", url);
                obj.put("viewUrl", view.getUrl() == null ? "blank" : view.getUrl().toString());
                obj.put("loading", !mLastLoadFailed && view.getProgress() != 100);
                obj.put("title", view.getTitle());
                obj.put("canGoBack", view.canGoBack());
                obj.put("canGoForward", view.canGoForward());
            } catch (Exception e) {
            }

            WritableMap dataMap = Arguments.createMap();
            dataMap.putString("data", obj.toString());
            rwClientContainer.sendEvents("onChange", dataMap);
        }

        @Override
        public void onReceivedError(
                WebView webView,
                int errorCode,
                String description,
                String failingUrl) {
            Boolean isHttpError = false;
            super.onReceivedError(webView, errorCode, description, failingUrl);
            sendErrorEventToJS(webView, errorCode, description, failingUrl, isHttpError);
        }

        @TargetApi(Build.VERSION_CODES.M)
        @Override
        public void onReceivedError(WebView webView, WebResourceRequest request, WebResourceError error) {
//            isForMainFrame returns true if the request was made for the main frame document. Will be false for subresources or iframes, for example.
//            we only want the error for main page.
            if (request.isForMainFrame()) {
                String failingUrl = request.getUrl().toString();
                int errorCode = error.getErrorCode();
                String description = error.getDescription().toString();
                Boolean isHttpError = false;

                sendErrorEventToJS(webView, errorCode, description, failingUrl, isHttpError);
            }
        }

        @Override
        public void onReceivedHttpError(WebView view, WebResourceRequest request, WebResourceResponse errorResponse) {
            if (request.isForMainFrame() && errorResponse.getStatusCode() >= 500) {
                httpfailUrl = request.getUrl().toString();
                String failingUrl = request.getUrl().toString();
                int errorCode = errorResponse.getStatusCode();
                String description = "";
                Boolean isHttpError = true;
                sendErrorEventToJS(view, errorCode, description, failingUrl, isHttpError);
            }
        }

        public void sendErrorEventToJS(WebView webView, int errorCode, String description, String failingUrl, Boolean isHttpError) {
            //added below condition to discard error for download url which causes webpage not available after downloading something
            if (ignoreErrFailedForDownloadURL != null && failingUrl.equals(ignoreErrFailedForDownloadURL)) {
                setIgnoreErrFailedForDownloadURL(null);
                return;
            }

            mLastLoadFailed = true;

            // In case of an error JS side expect to get a finish event first, and then get an error event
            // Android WebView does it in the opposite way, so we need to simulate that behavior
            emitFinishEvent(webView, failingUrl);

            WritableMap eventData = createWebViewEvent(webView, failingUrl);
            eventData.putDouble("code", errorCode);
            eventData.putString("description", description);
            if (isHttpError) {
                rwClientContainer.sendEvents("onHttpError", eventData);
            } else {
                rwClientContainer.sendEvents("onLoadingError", eventData);
            }
        }

        @Override
        public WebResourceResponse shouldInterceptRequest(WebView webView, WebResourceRequest request) {
            String reqURL = request.getUrl().toString();
            // proquest post download patch fix
            if (reqURL.contains("proquest.com") && reqURL.contains("saveasdownloadprogress.getfileform")) {
                sendPDFCallback(reqURL, webView);
            }
            if (reqURL.contains("appassets.myloft.xyz")) {
                return assetLoader.shouldInterceptRequest(request.getUrl());
            }
            return null;
        }

        @Override
        public void onReceivedHttpAuthRequest(WebView view, HttpAuthHandler handler, String host, String realm) {
//            System.out.println("======1on received http auth request");
//            System.out.println("is set proxy called: " + isSetProxyCalled);

            if (isSetProxyCalled) {
                sendProxyCallback(view, host);
                isSetProxyCalled = false;
            }

            Context appContext = view.getContext().getApplicationContext();
            SharedPreferences settings = appContext.getSharedPreferences("wit_player_shared_preferences", appContext.MODE_PRIVATE);
            String refreshToken = settings.getString("token", null);

            try {
                String loadedUrl = view.getUrl() == null ? "blank" : view.getUrl().toString();
                boolean isValue = currentUrlJson.has(loadedUrl);
                System.out.println("is url in json: " + isValue);
                if (isValue) {
                    int retryCount = currentUrlJson.getInt(loadedUrl);
                    System.out.println("retry count: " + retryCount);
                    if (retryCount >= 9) {
                        handler.cancel();
                    } else {
                        //need to update the refresh token
                        retryCount = retryCount + 1;
                        currentUrlJson.put(loadedUrl, retryCount);

                        System.out.println("Updating refresh token");

                        // **Call refresh token asynchronously**
                        refreshTokenAsync(view.getContext(), new RefreshTokenCallback() {
                            @Override
                            public void onTokenReceived(String refResponse) {
                                System.out.println("Refresh token updated: " + refResponse);

                                if ("false".equals(refResponse)) {
                                    handler.cancel();
                                } else {
                                    // Store the new refresh token
                                    SharedPreferences.Editor editor = settings.edit();
                                    editor.putString("token", refResponse);
                                    editor.commit();
                                    // Ensure currentUrlJson is initialized
                                    if (currentUrlJson == null) {
                                        currentUrlJson = new JSONObject();
                                    }
                                    // Ensure loadedUrl is valid before putting into JSON
                                    if (loadedUrl != null && !loadedUrl.isEmpty()) {
                                        try {
                                            currentUrlJson.put(loadedUrl, 1);
                                        } catch (JSONException e) {
                                            e.printStackTrace();
                                            Log.e("TAG", "Failed to put URL in JSON: " + e.getMessage());
                                        }
                                    } else {
                                        Log.e("TAG", "Invalid loadedUrl, skipping JSON put operation.");
                                    }
                                    String proxyUsername = JWTUtils.getUserIdFromToken(refResponse);
                                    handler.proceed(proxyUsername, refResponse);
                                }
                            }
                        });
                    }
                } else {
                    int retryCount = 1;
                    currentUrlJson.put(loadedUrl, retryCount);
                    String proxyUser = JWTUtils.getUserIdFromToken(refreshToken);
                    handler.proceed(proxyUser, refreshToken);
                }
            } catch (JSONException e) {
                System.out.println("json exception");
                e.printStackTrace();
            }
        }

        public void sendProxyCallback(WebView webView, String publicIp) {
            JSONObject obj = new JSONObject();
            try {
                obj.put("type", "ProxyCallback");
                obj.put("publicIp", publicIp);
            } catch (Exception e) {
            }

            WritableMap dataMap = Arguments.createMap();
            dataMap.putString("data", obj.toString());
            rwClientContainer.sendEvents("onChange", dataMap);
        }

        protected void emitFinishEvent(WebView webView, String url) {
            rwClientContainer.sendEvents("onLoadingFinish", createWebViewEvent(webView, url));
        }

        protected WritableMap createWebViewEvent(WebView webView, String url) {
            WritableMap event = Arguments.createMap();
            event.putDouble("target", webView.getId());
            // Don't use webView.getUrl() here, the URL isn't updated to the new value yet in callbacks
            // like onPageFinished
            event.putString("url", url);
            event.putString("viewUrl", webView.getUrl() == null ? "blank" : webView.getUrl().toString());
            event.putBoolean("loading", !mLastLoadFailed && webView.getProgress() != 100);
            event.putString("title", webView.getTitle());
            event.putBoolean("canGoBack", webView.canGoBack());
            event.putBoolean("canGoForward", webView.canGoForward());
            return event;
        }

        // to send downloadStart event to react native side in case of patches
        public void sendPDFCallback(String url, WebView webView) {
            JSONObject obj = new JSONObject();
            try {
                obj.put("type", "downloadStart");
                obj.put("source", "Patch");
                obj.put("url", url);
                obj.put("mimeType", "application/pdf");
                obj.put("contentDisposition", "");
            } catch (Exception e) {
            }

            WritableMap dataMap = Arguments.createMap();
            dataMap.putString("data", obj.toString());
            rwClientContainer.sendEvents("onChange", dataMap);
        }
    }

    private static OkHttpClient createAuthenticatedClient(final String username,
                                                          final String password) {
        System.out.println("create authenticated client");
        // build client with authentication information.
        //ProxySelector.setDefault(new MyProxySelector(ProxySelector.getDefault()));

        //To enable proxy in webview
        //System.setProperty("http.proxyHost", "13.126.53.127");
        //System.setProperty("http.proxyPort", 443 + "");
        //System.setProperty("https.proxyHost", "13.126.53.127");
        //System.setProperty("https.proxyPort", 443 + "");
        //System.setProperty("https.nonProxyHosts", "www.google.co.in|api.myloft-stage.com|reporting.myloft-stage.com|10.0.2.2|localhost");

        OkHttpClient httpClient = new OkHttpClient();
//        OkHttpClient httpClient = new OkHttpClient.Builder().proxyAuthenticator(new Authenticator() {
//            public Request authenticate(Route route, Response response) throws IOException {
//                String credential = Credentials.basic(username, password);
//                if (responseCount(response) >= 3) {
//                    return null;
//                }
//                //return response.request().newBuilder().header("Proxy-Authorization", credential).build();
//				return response.request().newBuilder().build();
//            }
//        }).build();

        return httpClient;
    }

    private static int responseCount(Response response) {
        int result = 1;
        while ((response = response.priorResponse()) != null) {
            result++;
        }
        return result;
    }

    /**
     * Implements {@link LifecycleEventListener} interface in order to call
     * {@link WebView#destroy} on activity destroy event and also to clear the client.
     */
    protected static class WebViewContainer extends LinearLayout implements LifecycleEventListener {
        protected ReactContext reactContext;
        protected ReactWebView webView;

        protected WebViewContainer(ThemedReactContext reactContext) {
            super(reactContext);
            this.reactContext = reactContext;
            webView = new ReactWebView(reactContext);
            addView(webView);
        }

        @Override
        public void onHostResume() {
            // do nothing
        }

        @Override
        public void onHostPause() {
            // do nothing
        }

        @Override
        public void onHostDestroy() {
            cleanupCallbacksAndDestroy();
        }

        // create new instance of webview and replace it
        protected ReactWebView createNewInstance() {
            ReactWebView oldWebView = webView;
            webView = new ReactWebView((ThemedReactContext) reactContext);
            ViewGroupUtils.replaceView(oldWebView, webView);
            // TODO: remove the detached webview from memory
            return webView;
        }

        protected ReactContext getReactContext() {
            return reactContext;
        }

        protected ReactWebView getWebView() {
            return webView;
        }

        protected WebSettings getSettings() {
            return webView.getSettings();
        }

        protected ReactWebViewClient getClient() {
            return webView.getReactWebViewClient();
        }

        protected void cleanupCallbacksAndDestroy() {
            webView.setWebViewClient(null);
            webView.destroy();
        }

        public void sendEvents(String eventName, WritableMap eventParams) {
            reactContext.getJSModule(RCTEventEmitter.class).receiveEvent(
                    getId(),
                    eventName,
                    eventParams);
        }

    }

    /**
     * Subclass of {@link WebView} that implements {@link LifecycleEventListener} interface in order
     * to call {@link WebView#destroy} on activity destroy event and also to clear the client
     */
    protected static class ReactWebView extends WebView {
        protected @Nullable
        String injectedJS;
        protected boolean messagingEnabled = false;
        protected @Nullable
        ReactWebViewClient mReactWebViewClient;

        protected class ReactWebViewBridge {
            ReactWebView mContext;

            ReactWebViewBridge(ReactWebView c) {
                mContext = c;
            }

				/*@JavascriptInterface
					public void postMessage(String message) {
					mContext.onMessage(message);
				}*/

            @JavascriptInterface
            public void myloftMessage(String message) {
//                System.out.println("myloft message called");
                mContext.onMyLOFTMessage(message);
            }
        }

        /**
         * WebView must be created with an context of the current activity
         * <p>
         * Activity Context is required for creation of dialogs internally by WebView
         * Reactive Native needed for access to ReactNative internal system functionality
         */
        public ReactWebView(ThemedReactContext reactContext) {
            super(reactContext);
        }

        @Override
        public void setWebViewClient(WebViewClient client) {
            super.setWebViewClient(client);
            mReactWebViewClient = (ReactWebViewClient) client;
        }

        public @Nullable
        ReactWebViewClient getReactWebViewClient() {
            return mReactWebViewClient;
        }

        public void setInjectedJavaScript(@Nullable String js) {
            injectedJS = js;
        }

        protected ReactWebViewBridge createReactWebViewBridge(ReactWebView webView) {
            return new ReactWebViewBridge(webView);
        }

        public void setMessagingEnabled(boolean enabled) {
            if (messagingEnabled == enabled) {
                return;
            }

            messagingEnabled = enabled;
            if (enabled) {
                addJavascriptInterface(createReactWebViewBridge(this), BRIDGE_NAME);
            } else {
                removeJavascriptInterface(BRIDGE_NAME);
            }
        }

        public void callInjectedJavaScript() {
            if (getSettings().getJavaScriptEnabled() &&
                    injectedJS != null &&
                    !TextUtils.isEmpty(injectedJS)) {
                loadUrl("javascript:(function() {\n" + injectedJS + ";\n})();");
            }
        }

        public void onMessage(WritableMap message) {
            // commented this out because we don't use this
//            dispatchEvent(this, new TopMessageEvent(this.getId(), message));
        }

        public void onMyLOFTMessage(String message) {
//            System.out.println("onmyloftmessage native: " + message);
            WritableMap dataMap = Arguments.createMap();
            dataMap.putString("data", message);
            mReactWebViewClient.getRwClientContainer().sendEvents("onChange", dataMap);
        }

        protected void cleanupCallbacksAndDestroy() {
            setWebViewClient(null);
            destroy();
        }

        public void setIgnoreErrFailedForDownloadURL(String url) {
            mReactWebViewClient.setIgnoreErrFailedForDownloadURL(url);
        }
    }

    public CustomWebViewManager() {

    }

    @Override
    public @Nullable
    Map<String, Object> getExportedCustomDirectEventTypeConstants() {
        Map<String, Object> map = new HashMap<>();
        map.put("onLoadingStart", (Object) MapBuilder.of("registrationName", "onLoadingStart"));
        map.put("onLoadingFinish", (Object) MapBuilder.of("registrationName", "onLoadingFinish"));
        map.put("onLoadingError", (Object) MapBuilder.of("registrationName", "onLoadingError"));
        map.put("onHttpError", (Object) MapBuilder.of("registrationName", "onHttpError"));
        map.put("onChange", (Object) MapBuilder.of("registrationName", "onChange"));
        return map;
    }

    @Override
    public String getName() {
        return REACT_CLASS;
    }

    protected ReactWebView createReactWebViewInstance(ThemedReactContext reactContext) {
        return new ReactWebView(reactContext);
    }

    @Override
    protected View createViewInstance(ThemedReactContext reactContext) {
        return internalCreateViewInstance(reactContext, false);
    }

    protected View internalCreateViewInstance(ThemedReactContext reactContext, boolean isInternalCall) {
        // isInternalCall: false (if call has been made from react native side then we need to create webview container(LinearLayout view instance) and add webview instance to it
        // isInternalCall: true (if call has been made from onCreateWindow then we don't need to create new webview container(LinearLayout view instance) but, create new webview instance and replace it
        webViewContainer = isInternalCall ? webViewContainer : new WebViewContainer(reactContext);
        ReactWebView webView = isInternalCall ? webViewContainer.createNewInstance() : webViewContainer.getWebView();

        WebViewContainer viewInstanceContainer = webViewContainer;

        int initialRequestedOrientation = reactContext.getCurrentActivity().getRequestedOrientation();
        ReactContext mReactContext = (ReactContext) webView.getContext();
        if (isInternalCall) {
            ReactWebViewClient rwClient = new ReactWebViewClient();
            // passed webView Container object to ReactWebViewClient class to use in it
            rwClient.setRwClientContainer(viewInstanceContainer);
            webView.setWebViewClient(rwClient);
        }

        File cacheDir = new File(reactContext.getCacheDir(), "cachedPdf");
        File DocDir = new File(String.valueOf(reactContext.getFilesDir()));

        assetLoader = new WebViewAssetLoader.Builder()
                .setDomain("appassets.myloft.xyz")
                .addPathHandler("/assets/", new WebViewAssetLoader.AssetsPathHandler(reactContext))
                .addPathHandler("/cachedPdf/", new WebViewAssetLoader.InternalStoragePathHandler(reactContext, cacheDir))
                .addPathHandler("/", new WebViewAssetLoader.InternalStoragePathHandler(reactContext, DocDir))
                .build();


        webView.setWebChromeClient(new WebChromeClient() {

            @Override
            public boolean onCreateWindow(WebView view, boolean isDialog, boolean isUserGesture, Message resultMsg) {
                // we should not allow request if it has been made without user gesture(because it can be unwanted popup and is recommended by android developer website)
                if (!isUserGesture) {
                    return false;
                }
                if (view.getUrl().contains("pressreader.com")) {
                    mWebviewPop = new WebView(reactContext);
                    mWebviewPop.setVerticalScrollBarEnabled(false);
                    mWebviewPop.setHorizontalScrollBarEnabled(false);
                    mWebviewPop.setWebViewClient(new WebViewClient());
                    mWebviewPop.setWebChromeClient(new WebChromeClient());
                    mWebviewPop.getSettings().setJavaScriptEnabled(true);
                    // mWebviewPop.setLayoutParams(new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
                    // set the WebView as the AlertDialog.Builder’s view

                    builder = new AlertDialog.Builder(reactContext.getCurrentActivity(), AlertDialog.THEME_DEVICE_DEFAULT_LIGHT).create();
                    builder.setView(mWebviewPop);
                    builder.show();
                    builder.getWindow().clearFlags(WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE | WindowManager.LayoutParams.FLAG_ALT_FOCUSABLE_IM);

                    CookieManager cookieManager = CookieManager.getInstance();
                    cookieManager.setAcceptCookie(true);
                    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.LOLLIPOP) {
                        cookieManager.setAcceptThirdPartyCookies(mWebviewPop, true);
                    }

                    WebView.WebViewTransport transport = (WebView.WebViewTransport) resultMsg.obj;
                    transport.setWebView(mWebviewPop);
                    resultMsg.sendToTarget();
                    mWebviewPop.setWebChromeClient(new WebChromeClient() {
                        @Override
                        public void onCloseWindow(WebView window) {
                            super.onCloseWindow(window);
                            System.out.println("closed");
                            //Toast.makeText(mContext,"onCloseWindow called",Toast.LENGTH_SHORT).show();
                            try {
                                mWebviewPop.destroy();
                            } catch (Exception e) {
                                // TODO: Write an exception handler to notify user
                            }
                            try {
                                builder.dismiss();
                            } catch (Exception e) {
                                // TODO: Write an exception handler to notify user
                            }
                        }
                    });
                    return true;
                } else {
                    WebViewContainer viewInstance = (WebViewContainer) internalCreateViewInstance(reactContext, true);
                    ReactWebView newReactWebView = viewInstance.getWebView();

                    // below code immediately refreshes the layout on view
                    newReactWebView.measure(View.MeasureSpec.makeMeasureSpec(viewInstance.getMeasuredWidth(), View.MeasureSpec.EXACTLY),
                            View.MeasureSpec.makeMeasureSpec(viewInstance.getMeasuredHeight(), View.MeasureSpec.EXACTLY));
                    newReactWebView.layout(0, 0, newReactWebView.getMeasuredWidth(), newReactWebView.getMeasuredHeight());

                    WebView.WebViewTransport transport = (WebView.WebViewTransport) resultMsg.obj;
                    transport.setWebView(newReactWebView);
                    resultMsg.sendToTarget();
                }
                return true;
            }

            @Override
            public void onShowCustomView(View view, CustomViewCallback callback) {
                if (mVideoView != null) {
                    callback.onCustomViewHidden();
                    return;
                }

                mVideoView = view;
                mCustomViewCallback = callback;

                mReactContext.getCurrentActivity().setRequestedOrientation(ActivityInfo.SCREEN_ORIENTATION_UNSPECIFIED);

                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.KITKAT) {
                    mVideoView.setSystemUiVisibility(FULLSCREEN_SYSTEM_UI_VISIBILITY);
                    mReactContext.getCurrentActivity().getWindow().setFlags(WindowManager.LayoutParams.FLAG_LAYOUT_NO_LIMITS, WindowManager.LayoutParams.FLAG_LAYOUT_NO_LIMITS);
                }

                mVideoView.setBackgroundColor(Color.BLACK);
                getRootView().addView(mVideoView, FULLSCREEN_LAYOUT_PARAMS);
                webView.setVisibility(View.GONE);

//                mReactContext.addLifecycleEventListener(mReactContext);
            }

            protected ViewGroup getRootView() {
                return (ViewGroup) reactContext.getCurrentActivity().findViewById(android.R.id.content);
            }

            @Override
            public void onHideCustomView() {
                if (mVideoView == null) {
                    return;
                }

                mVideoView.setVisibility(View.GONE);
                getRootView().removeView(mVideoView);
                mCustomViewCallback.onCustomViewHidden();

                mVideoView = null;
                mCustomViewCallback = null;

                webView.setVisibility(View.VISIBLE);

                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.KITKAT) {
                    mReactContext.getCurrentActivity().getWindow().clearFlags(WindowManager.LayoutParams.FLAG_LAYOUT_NO_LIMITS);
                }
                mReactContext.getCurrentActivity().setRequestedOrientation(initialRequestedOrientation);

//                mReactContext.removeLifecycleEventListener(this);
            }

            @Override
            public boolean onConsoleMessage(ConsoleMessage message) {
                if (ReactBuildConfig.DEBUG) {
                    return super.onConsoleMessage(message);
                }
                // Ignore console logs in non debug builds.
                return true;
            }

            @Override
            public void onGeolocationPermissionsShowPrompt(String origin, GeolocationPermissions.Callback callback) {
                callback.invoke(origin, true, false);
            }

            @Override
            public void onPermissionRequest(PermissionRequest request) {
                final String[] requestedResources = request.getResources();
                for (String r : requestedResources) {
                    // protected content permission (e.g: DRM)
                    if (r.equals(PermissionRequest.RESOURCE_PROTECTED_MEDIA_ID)) {
                        request.grant(new String[]{PermissionRequest.RESOURCE_PROTECTED_MEDIA_ID});
                        break;
                    }
                }
            }
        });

        reactContext.addLifecycleEventListener(viewInstanceContainer);
        webView.getSettings().setBuiltInZoomControls(true);
        webView.getSettings().setDisplayZoomControls(false);
        webView.getSettings().setDomStorageEnabled(true);
        webView.setBackgroundColor(Color.TRANSPARENT);

        // if call is from onCreateWindow then we need to set few properties for newly created webview
        if (isInternalCall) {
            webView.setMessagingEnabled(true);
            setJavaScriptEnabled(viewInstanceContainer, true);
            setThirdPartyCookiesEnabled(viewInstanceContainer, true);
            setScalesPageToFit(viewInstanceContainer, true);
            setSaveFormDataDisabled(viewInstanceContainer, true);
            // keeping this true here because currently we only allow RBdigtal domain to open new window
            setSupportMultipleWindows(viewInstanceContainer, true);
        }

        //download listener
        webView.setDownloadListener(new DownloadListener() {
            @Override
            public void onDownloadStart(String url, String userAgent, String contentDisposition, String mimetype, long contentLength) {
                FLog.d(ReactConstants.TAG, "OnDownloadStart for URL: " + url + " mimetype: " + mimetype);

                webView.setIgnoreErrFailedForDownloadURL(url);
                JSONObject obj = new JSONObject();
                try {
                    obj.put("type", "downloadStart");
                    obj.put("source", "DownloadListener");
                    obj.put("url", url);
                    obj.put("mimeType", mimetype);
                    obj.put("contentDisposition", contentDisposition);
                } catch (Exception e) {
                }

                WritableMap dataMap = Arguments.createMap();
                dataMap.putString("data", obj.toString());
                viewInstanceContainer.sendEvents("onChange", dataMap);

            }
        });


        // Fixes broken full-screen modals/galleries due to body height being 0.
        webView.setLayoutParams(
                new LinearLayout.LayoutParams(LayoutParams.MATCH_PARENT,
                        LayoutParams.MATCH_PARENT));

        if (ReactBuildConfig.DEBUG && Build.VERSION.SDK_INT >= Build.VERSION_CODES.KITKAT) {
            WebView.setWebContentsDebuggingEnabled(true);
        }

        return viewInstanceContainer;
    }

    @ReactProp(name = "enableContextMenu")
    public void enableContextMenu(WebViewContainer view, boolean enabled) {
//        System.out.println("enable context menu android: " + enabled);
        ((ThemedReactContext) view.getContext()).getCurrentActivity().registerForContextMenu(view.getWebView());
    }

     @ReactProp(name = "enableProxy")
     public void enableProxy(WebViewContainer view, @Nullable ReadableArray hostPortArray) {
         isProxyApplied = false;
         System.out.println("enable custom proxy");
         Boolean enabled = hostPortArray.getBoolean(0);
         String host = hostPortArray.getString(1);
         int port = hostPortArray.getInt(2);
         String exclusion = hostPortArray.getString(3);
         Executor executor = Executors.newSingleThreadExecutor();

         // Define the listener callback
         Runnable listener = () -> {
             isProxyApplied = true;
             System.out.println("Proxy configuration has been successfully applied!");
         };
         if (enabled) {
             isSetProxyCalled = true;
             currentUrlJson = new JSONObject();
             ProxyConfig proxyConfig = new ProxyConfig.Builder()
                     .addProxyRule(host+":"+port)
                     .addBypassRule(exclusion)
                     .setReverseBypassEnabled(true)
                     .build();
             ProxyController.getInstance().setProxyOverride(proxyConfig, executor, listener);
 //          setProxyFinal(view.getWebView(), host, port, exclusion, "android.app.Application");
         } else {
             isProxyApplied = true;
             ProxyController.getInstance().clearProxyOverride(
                     Executors.newSingleThreadExecutor(),
                     new Runnable() {
                         @Override
                         public void run() {
                             // Callback after clearing proxy override
                             Log.d("ProxyController", "Proxy override cleared successfully");
                         }
                     }
             );
 //          removeProxyFinal(view.getWebView(), host, port, exclusion, "android.app.Application");
         }
     }

//     @ReactProp(name = "disableProxy")
//     public void disableProxy(WebViewContainer view, @Nullable ReadableArray hostPortArray) {
//         System.out.println("disable custom proxy");
//         Boolean enabled = hostPortArray.getBoolean(0);
//         String host = hostPortArray.getString(1);
//         int port = hostPortArray.getInt(2);
//         String exclusion = hostPortArray.getString(3);
//         if (enabled) {
//             //isSetProxyCalled = true;
//             removeProxyFinal(view.getWebView(), host, port, exclusion, "android.app.Application");
//         }
//     }

//     @ReactProp(name = "enableSystemProxy")
//     public void enableSystemProxy(WebViewContainer view, @Nullable ReadableArray hostPortArray) {
//         System.out.println("enable system proxy");
//         Boolean enabled = hostPortArray.getBoolean(0);
//         String host = hostPortArray.getString(1);
//         int port = hostPortArray.getInt(2);
//         String exclusion = hostPortArray.getString(3);
//         if (enabled) {
//             System.setProperty("http.proxyHost", host);
//             System.setProperty("http.proxyPort", port + "");
//             System.setProperty("https.proxyHost", host);
//             System.setProperty("https.proxyPort", port + "");
//             System.setProperty("https.nonProxyHosts", exclusion);
//         }
//     }

    @ReactProp(name = "domainList")
    public void setDomainList(WebViewContainer view, @Nullable ReadableArray domainList) {
//        System.out.println("set domain list " + domainList.size());
        proxyDomainList.clear();
        for (int i = 0; i < domainList.size(); i++) {
            proxyDomainList.add(domainList.getString(i));
        }
    }

    @ReactProp(name = "supportMultipleWindows")
    public void setSupportMultipleWindows(WebViewContainer view, boolean enabled) {
        view.getSettings().setSupportMultipleWindows(enabled);
    }

    @ReactProp(name = "javaScriptCanOpenWindowsAutomatically")
    public void setJavaScriptCanOpenWindowsAutomatically(WebViewContainer view, boolean enabled) {
        view.getSettings().setJavaScriptCanOpenWindowsAutomatically(enabled);
    }

    @ReactProp(name = "javaScriptEnabled")
    public void setJavaScriptEnabled(WebViewContainer view, boolean enabled) {
        view.getSettings().setJavaScriptEnabled(enabled);
    }

    @ReactProp(name = "thirdPartyCookiesEnabled")
    public void setThirdPartyCookiesEnabled(WebViewContainer view, boolean enabled) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.LOLLIPOP) {
            CookieManager.getInstance().setAcceptThirdPartyCookies(view.getWebView(), enabled);
        }
    }

    @ReactProp(name = "scalesPageToFit")
    public void setScalesPageToFit(WebViewContainer view, boolean enabled) {
        view.getSettings().setUseWideViewPort(!enabled);
    }

    @ReactProp(name = "domStorageEnabled")
    public void setDomStorageEnabled(WebViewContainer view, boolean enabled) {
        view.getSettings().setDomStorageEnabled(enabled);
    }

    // Added the below two props because without these pdf does not render in real devices
    @ReactProp(name = "allowFileAccess")
    public void setAllowFileAccess(WebViewContainer view, boolean enabled) {
        view.getSettings().setAllowFileAccess(enabled);
    }

    @ReactProp(name = "userAgent")
    public void setUserAgent(WebViewContainer view, @Nullable String userAgent) {
        if (userAgent != null) {
            // TODO(8496850): Fix incorrect behavior when property is unset (uA == null)
            view.getSettings().setUserAgentString(userAgent);
        }
    }

    @ReactProp(name = "mediaPlaybackRequiresUserAction")
    public void setMediaPlaybackRequiresUserAction(WebViewContainer view, boolean requires) {
        view.getSettings().setMediaPlaybackRequiresUserGesture(requires);
    }

    @ReactProp(name = "allowUniversalAccessFromFileURLs")
    public void setAllowUniversalAccessFromFileURLs(WebViewContainer view, boolean allow) {
        view.getSettings().setAllowUniversalAccessFromFileURLs(allow);
    }

    @ReactProp(name = "saveFormDataDisabled")
    public void setSaveFormDataDisabled(WebViewContainer view, boolean disable) {
        view.getSettings().setSaveFormData(!disable);
    }

    @ReactProp(name = "injectedJavaScript")
    public void setInjectedJavaScript(WebViewContainer view, @Nullable String injectedJavaScript) {
        view.getWebView().setInjectedJavaScript(injectedJavaScript);
    }

    @ReactProp(name = "messagingEnabled")
    public void setMessagingEnabled(WebViewContainer view, boolean enabled) {
        view.getWebView().setMessagingEnabled(enabled);
    }

    @ReactProp(name = "source")
    public void setSource(WebViewContainer view, @Nullable ReadableMap source) throws UnsupportedEncodingException {
        if (source != null) {
            if (source.hasKey("html")) {
                String html = source.getString("html");
                if (source.hasKey("baseUrl")) {
                    view.getWebView().loadDataWithBaseURL(
                            source.getString("baseUrl"), html, HTML_MIME_TYPE, HTML_ENCODING, null);
                } else {
                    String encodedBase64html = android.util.Base64.encodeToString(html.getBytes("UTF-8"), android.util.Base64.DEFAULT);
                    view.getWebView().loadData(encodedBase64html, "text/html; charset=utf-8", "base64");
                }
                return;
            }
            if (source.hasKey("uri")) {
                String url = source.getString("uri");
                String previousUrl = view.getWebView().getUrl();
                if (previousUrl != null && previousUrl.equals(url)) {
                    return;
                }
                if (source.hasKey("method")) {
                    String method = source.getString("method");
                    if (method.equals(HTTP_METHOD_POST)) {
                        byte[] postData = null;
                        if (source.hasKey("body")) {
                            String body = source.getString("body");
                            try {
                                postData = body.getBytes("UTF-8");
                            } catch (UnsupportedEncodingException e) {
                                postData = body.getBytes();
                            }
                        }
                        if (postData == null) {
                            postData = new byte[0];
                        }
                        view.getWebView().postUrl(url, postData);
                        return;
                    }
                }
                HashMap<String, String> headerMap = new HashMap<>();
                if (source.hasKey("headers")) {
                    ReadableMap headers = source.getMap("headers");
                    ReadableMapKeySetIterator iter = headers.keySetIterator();
                    while (iter.hasNextKey()) {
                        String key = iter.nextKey();
                        if ("user-agent".equals(key.toLowerCase(Locale.ENGLISH))) {
                            if (view.getSettings() != null) {
                                view.getSettings().setUserAgentString(headers.getString(key));
                            }
                        } else {
                            headerMap.put(key, headers.getString(key));
                        }
                    }
                }
                waitForProxyAndLoad(view.getWebView(), url, headerMap, 0);
                return;
            }
        }
        view.getWebView().loadUrl(BLANK_URL);
    }

    private void waitForProxyAndLoad(WebView webView, String url, HashMap<String, String> headerMap, int retryCount) {
        if (isProxyApplied) {  // Check if proxy is set
            webView.loadUrl(url, headerMap);
        } else if (retryCount < 10) {  // Retry for ~5 seconds (200ms * 25 retries)
            new Handler(Looper.getMainLooper()).postDelayed(() -> {
                waitForProxyAndLoad(webView, url, headerMap, retryCount + 1);
            }, 400);  // Retry every 200ms
        } else {
//            System.out.println("Proxy setup timeout, loading URL anyway...");
            webView.loadUrl(url, headerMap);  // Load even if proxy is not confirmed (fallback)
        }
    }

    @ReactProp(name = "onContentSizeChange")
    public void setOnContentSizeChange(WebViewContainer view, boolean sendContentSizeChangeEvents) {
        if (sendContentSizeChangeEvents) {
            view.getWebView().setPictureListener(getPictureListener());
        } else {
            view.getWebView().setPictureListener(null);
        }
    }

    @ReactProp(name = "mixedContentMode")
    public void setMixedContentMode(WebViewContainer view, @Nullable String mixedContentMode) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.LOLLIPOP) {
            if (mixedContentMode == null || "never".equals(mixedContentMode)) {
                view.getSettings().setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
            } else if ("always".equals(mixedContentMode)) {
                view.getSettings().setMixedContentMode(WebSettings.MIXED_CONTENT_ALWAYS_ALLOW);
            } else if ("compatibility".equals(mixedContentMode)) {
                view.getSettings().setMixedContentMode(WebSettings.MIXED_CONTENT_COMPATIBILITY_MODE);
            }
        }
    }

    @Override
    protected void addEventEmitters(ThemedReactContext reactContext, View view) {
        // Do not register default touch emitter and let WebView implementation handle touches
        ReactWebViewClient rwClient = new ReactWebViewClient();
        WebViewContainer localContainer = (WebViewContainer) view;
        // passed webView Container object to ReactWebViewClient class to use in it
        rwClient.setRwClientContainer(localContainer);
        localContainer.getWebView().setWebViewClient(rwClient);
    }

    @Override
    public @Nullable
    Map<String, Integer> getCommandsMap() {
        return MapBuilder.of(
                "goBack", COMMAND_GO_BACK,
                "goForward", COMMAND_GO_FORWARD,
                "reload", COMMAND_RELOAD,
                "stopLoading", COMMAND_STOP_LOADING,
                "postMessage", COMMAND_POST_MESSAGE,
                "injectJavaScript", COMMAND_INJECT_JAVASCRIPT,
                "addScriptMyLOFT", COMMAND_ADD_SCRIPT_MYLOFT
        );
    }

    @Override
    public void receiveCommand(View view, int commandId, @Nullable ReadableArray args) {
        ReactWebView webView = ((WebViewContainer) view).getWebView();
        switch (commandId) {
            case COMMAND_GO_BACK:
                webView.goBack();
                break;
            case COMMAND_GO_FORWARD:
                webView.goForward();
                break;
            case COMMAND_RELOAD:
                webView.reload();
                break;
            case COMMAND_STOP_LOADING:
                webView.stopLoading();
                break;
            case COMMAND_POST_MESSAGE:
                try {
                    JSONObject eventInitDict = new JSONObject();
                    eventInitDict.put("data", args.getString(0));
                    webView.loadUrl("javascript:(function () {" +
                            "var event;" +
                            "var data = " + eventInitDict.toString() + ";" +
                            "try {" +
                            "event = new MessageEvent('message', data);" +
                            "} catch (e) {" +
                            "event = document.createEvent('MessageEvent');" +
                            "event.initMessageEvent('message', true, true, data.data, data.origin, data.lastEventId, data.source);" +
                            "}" +
                            "document.dispatchEvent(event);" +
                            "})();");
                } catch (JSONException e) {
                    throw new RuntimeException(e);
                }
                break;
            case COMMAND_INJECT_JAVASCRIPT:
                webView.loadUrl("javascript:" + args.getString(0));
                break;
            case COMMAND_ADD_SCRIPT_MYLOFT:
                //call inject javascript function and save article
//                System.out.println("add script myloft called: " + args.getBoolean(0) + " : " + args.getString(1) + " : " + args.getString(2));
                Boolean isAssetsDirectory = args.getBoolean(0);
                String jsPath = args.getString(1);
                String jsFunction = args.getString(2);
                injectScriptMyLOFT(webView, jsPath, jsFunction, isAssetsDirectory);
                break;
        }
    }

    private void injectScriptMyLOFT(WebView view, String scriptFile, final String functionToCall, Boolean isAssetsDirectory) {
        InputStream input;
        try {
            if (isAssetsDirectory) {
                input = view.getContext().getAssets().open(scriptFile);
            } else {
                input = view.getContext().openFileInput(scriptFile);
            }
            byte[] buffer = new byte[input.available()];
            input.read(buffer);
            input.close();
            String fullBundleStr = new String(buffer, "UTF-8");

            final WebView tempView = view;
            view.evaluateJavascript("(function() {" +
                    "console.log('add script to webview myloft');" +
                    fullBundleStr +
                    "console.log('entry point after atob');" +
                    functionToCall + ";" +
                    "return 'injectsuccess'; })();", new ValueCallback<String>() {
                @Override
                public void onReceiveValue(String s) {
//                    System.out.println("inject return value");
                }
            });

        } catch (Exception e) {
            // TODO Auto-generated catch block
            e.printStackTrace();
        }
    }

//     @TargetApi(Build.VERSION_CODES.LOLLIPOP)
//     @Keep
//     private static boolean setProxyFinal(WebView webView, String host, int port, String
//             exclusion, String applicationClassName) {
//         Log.i(PROXY_TAG, "try to set proxy final");
//         Context appContext = webView.getContext().getApplicationContext();
//         System.setProperty("http.proxyHost", host);
//         System.setProperty("http.proxyPort", port + "");
//         System.setProperty("https.proxyHost", host);
//         System.setProperty("https.proxyPort", port + "");
//         System.setProperty("http.nonProxyHosts", exclusion);
//         System.setProperty("https.nonProxyHosts", exclusion);
//         try {
//             Log.i(PROXY_TAG, "set proxy final try");
//             Class applictionCls = Class.forName(applicationClassName);
//             Field loadedApkField = applictionCls.getField("mLoadedApk");
//             loadedApkField.setAccessible(true);
//             Object loadedApk = loadedApkField.get(appContext);
//             Class loadedApkCls = Class.forName("android.app.LoadedApk");
//             Field receiversField = loadedApkCls.getDeclaredField("mReceivers");
//             receiversField.setAccessible(true);
//             ArrayMap receivers = (ArrayMap) receiversField.get(loadedApk);
//             for (Object receiverMap : receivers.values()) {
//                 for (Object rec : ((ArrayMap) receiverMap).keySet()) {
//                     Class clazz = rec.getClass();
//                     System.out.println("class name: " + clazz.getName());

//                     // Get the declared fields.
//                     final Field[] declaredFieldArrayTemp = clazz.getDeclaredFields();

//                     if (clazz.getName().contains("ProxyChangeListener")) {
//                         Method onReceiveMethod = clazz.getDeclaredMethod("onReceive", Context.class, Intent.class);
//                         Intent intent = new Intent(Proxy.PROXY_CHANGE_ACTION);
//                         Bundle extras = new Bundle();
// //                        List<String> exclusionsList = new ArrayList<>(1);
//                         List<String> exclusionsList = Arrays.asList(exclusion.split("\\|"));
//                         //System.out.println(exclusionsList);
// //                        exclusionsList.add(exclusion);
//                         ProxyInfo proxyInfo = ProxyInfo.buildDirectProxy(host, port, exclusionsList);


//                         //pac file from filestorage
//                         //                        String fpath = Environment.getExternalStorageDirectory().getAbsolutePath();
//                         //                        String pacpath = fpath + "/proxypac.pac";
//                         //                        File pacFile = new File(pacpath);
//                         //                        Boolean isAvailable = pacFile.exists();
//                         //                        System.out.println("is pac file available " + isAvailable);
//                         //                        System.out.println(pacpath);
//                         //                        Uri pacfileuri = Uri.fromFile(pacFile);
//                         //                        ProxyInfo proxyInfo = ProxyInfo.buildPacProxy(pacfileuri);

//                         System.out.println("proxy info string");
//                         System.out.println(proxyInfo.toString());
//                         System.out.println("proxy info end");
//                         extras.putParcelable("android.intent.extra.PROXY_INFO", proxyInfo);
//                         intent.putExtras(extras);

//                         onReceiveMethod.invoke(rec, appContext, intent);
//                     }
//                 }
//             }
//             Log.i(PROXY_TAG, "set proxy final end");
//         } catch (Exception e) {
//             Log.i(PROXY_TAG, "set proxy final  - exception");
//             System.out.println(e);
//             return false;
//         }
//         return true;
//     }

//     @TargetApi(Build.VERSION_CODES.LOLLIPOP)
//     @Keep
//     private static boolean removeProxyFinal(WebView webView, String host, int port, String
//             exclusion, String applicationClassName) {
//         Log.i(PROXY_TAG, "try to remove proxy final");
//         Context appContext = webView.getContext().getApplicationContext();
//         System.clearProperty("http.proxyHost");
//         System.clearProperty("http.proxyPort");
//         System.clearProperty("https.proxyHost");
//         System.clearProperty("https.proxyPort");
//         try {
//             Log.i(PROXY_TAG, "remove proxy final");
//             Class applictionCls = Class.forName(applicationClassName);
//             Field loadedApkField = applictionCls.getField("mLoadedApk");
//             loadedApkField.setAccessible(true);
//             Object loadedApk = loadedApkField.get(appContext);
//             Class loadedApkCls = Class.forName("android.app.LoadedApk");
//             Field receiversField = loadedApkCls.getDeclaredField("mReceivers");
//             receiversField.setAccessible(true);
//             ArrayMap receivers = (ArrayMap) receiversField.get(loadedApk);
//             for (Object receiverMap : receivers.values()) {
//                 for (Object rec : ((ArrayMap) receiverMap).keySet()) {
//                     Class clazz = rec.getClass();
//                     System.out.println("class name: " + clazz.getName());

//                     final Field[] declaredFieldArrayTemp = clazz.getDeclaredFields();

//                     if (clazz.getName().contains("ProxyChangeListener")) {
//                         Method onReceiveMethod = clazz.getDeclaredMethod("onReceive", Context.class, Intent.class);
//                         Intent intent = new Intent(Proxy.PROXY_CHANGE_ACTION);
//                         Bundle extras = new Bundle();
//                         List<String> exclusionsList = new ArrayList<>(1);
//                         exclusionsList.add(exclusion);
//                         ProxyInfo proxyInfo = ProxyInfo.buildDirectProxy(host, port, exclusionsList);


//                         System.out.println("proxy info string");
//                         System.out.println(proxyInfo.toString());
//                         System.out.println("proxy info end");
//                         extras.putParcelable("android.intent.extra.PROXY_INFO", proxyInfo);
//                         intent.putExtras(extras);

//                         onReceiveMethod.invoke(rec, appContext, intent);
//                     }
//                 }
//             }
//             Log.i(PROXY_TAG, "remove proxy final end");
//         } catch (Exception e) {
//             Log.i(PROXY_TAG, "remove proxy - exception");
//             System.out.println(e);
//             return false;
//         }
//         return true;
//     }

    @Override
    public void onDropViewInstance(View view) {
        isProxyApplied = false;
        WebViewContainer localContainer = (WebViewContainer) view;
        ReactWebView webView = localContainer.getWebView();
        super.onDropViewInstance(webView);
        localContainer.getReactContext().removeLifecycleEventListener(localContainer);
        webView.cleanupCallbacksAndDestroy();
    }

    protected WebView.PictureListener getPictureListener() {
        if (mPictureListener == null) {
            mPictureListener = new WebView.PictureListener() {
                @Override
                public void onNewPicture(WebView webView, Picture picture) {
                    dispatchEvent(
                            webView,
                            new ContentSizeChangeEvent(
                                    webView.getId(),
                                    webView.getWidth(),
                                    webView.getContentHeight()));
                }
            };
        }
        return mPictureListener;
    }

    protected static void dispatchEvent(WebView webView, Event event) {
//        System.out.println("dispatch event");
        ReactContext reactContext = (ReactContext) webView.getContext();
        EventDispatcher eventDispatcher =
                reactContext.getNativeModule(UIManagerModule.class).getEventDispatcher();
        eventDispatcher.dispatchEvent(event);
    }

     // **Updated Refresh Token Request using Executors**
    private static void refreshTokenAsync(Context context, RefreshTokenCallback callback) {
        ExecutorService executorService = Executors.newSingleThreadExecutor();
        Handler handler = new Handler(Looper.getMainLooper());
        executorService.execute(() -> {
            try {
                System.out.println("Refresh token request call - doing okRequest");

                // **Fetch app context and device ID**
                Context appContext = context.getApplicationContext();
                String deviceId = Settings.Secure.getString(appContext.getContentResolver(), Settings.Secure.ANDROID_ID);

                // GraphQL query for refresh token
                String refreshGraphQuery = "mutation { refreshToken { token } }";

                // Request body
                JSONObject refreshRequestBody = new JSONObject();
                refreshRequestBody.put("operationName", null);
                refreshRequestBody.put("variables", new JSONObject());
                refreshRequestBody.put("query", refreshGraphQuery);

                // Request headers
                Map<String, String> headerMap = new HashMap<>();
                headerMap.put("X-Device", "ANDROID");
                headerMap.put("X-DeviceID", deviceId);
                headerMap.put("X-App-Version", BuildConfig.VERSION_NAME.split("-")[0]);
                headerMap.put("X-Origin", BuildConfig.DEEPLINK_URL);

                // Execute HTTP request
                String resStr = Utils.makeHttpPost(refreshRequestBody, headerMap, appContext);
                System.out.println("refresh token response after utils makehttprequest");
                System.out.println(resStr);
                if ("exception".equals(resStr)) {
                    handler.post(() -> callback.onTokenReceived("false"));
                    return;
                }
                    //parse response data of refreshtoken request and get token
                JSONObject refreshResJson = new JSONObject(resStr);
                String newRefreshToken = refreshResJson.getJSONObject("data")
                        .getJSONObject("refreshToken")
                        .getString("token");

                if (newRefreshToken != null && !newRefreshToken.isEmpty() && !"null".equals(newRefreshToken)) {
                    handler.post(() -> callback.onTokenReceived(newRefreshToken));
                } else {
                    handler.post(() -> callback.onTokenReceived("false"));
                }
            } catch (Exception e) {
                System.out.println("Error refreshing token");
                handler.post(() -> callback.onTokenReceived("false"));
            }
        });
    }

    public interface RefreshTokenCallback {
        void onTokenReceived(String token);
    }
}