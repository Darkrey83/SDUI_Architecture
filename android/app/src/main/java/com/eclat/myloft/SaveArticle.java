package com.eclat.myloft;

import android.annotation.TargetApi;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.net.Uri;
import android.net.VpnService;
import android.os.Build;
import android.os.Handler;
import android.os.IBinder;
import android.os.Looper;
import android.os.Message;
import android.preference.PreferenceManager;
import android.provider.Settings;

import androidx.localbroadcastmanager.content.LocalBroadcastManager;
import androidx.webkit.ProxyConfig;
import androidx.webkit.ProxyController;
import java.util.concurrent.Executor;
import java.util.concurrent.Executors;

import android.util.Base64;
import android.util.Log;
import android.view.Gravity;
import android.webkit.HttpAuthHandler;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;

import com.eclat.myloft.netguard.ServiceSinkhole;
import com.google.gson.Gson;
import com.google.gson.reflect.TypeToken;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.FileOutputStream;
import java.io.InputStream;
import java.lang.reflect.Type;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Calendar;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.TimeZone;
import java.util.UUID;
import java.util.stream.Collectors;

public class SaveArticle extends Service {
    private CustomHandler customHandler;
    private final String TAG = "SaveArticle";
    private WebView webview;
    private static String articleUrl;
    private static Boolean isInjected = false;
    private static Boolean isShareExtension;
    private static String articleDomainName = null;
    private int retryCount;

    @Override
    public void onCreate() {
        //        HandlerThread thread = new HandlerThread("WebpageService", Process.THREAD_PRIORITY_BACKGROUND);
        //        thread.start();
        //
        //        customHandler = new CustomHandler(thread.getLooper());
        customHandler = new CustomHandler(Looper.getMainLooper());
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        Message msg = customHandler.obtainMessage();
        articleUrl = (String) intent.getExtras().get("articleUrl");
        isShareExtension = (Boolean) intent.getExtras().get("isShareExtension");
        msg.arg1 = startId;
        msg.obj = intent;
        customHandler.sendMessage(msg);

        return START_NOT_STICKY;
    }

    @Override
    public IBinder onBind(Intent intent) {
        return null;
    }


    private final class CustomHandler extends Handler {
        private int currentStartId;

        private boolean webviewScreenshotTaken = false;
        private boolean websiteIconTaken = false;

        public CustomHandler(Looper looper) {
            super(looper);
        }

        @Override
        public void handleMessage(final Message msg) {
            currentStartId = msg.arg1;
            retryCount = 1;
            isInjected = false;
            // create invisible webview
            webview = new WebView(SaveArticle.this);
            Log.i(TAG, "Creating WebView");

            Toast toast = Toast.makeText(SaveArticle.this, "Fetching the Article...", Toast.LENGTH_SHORT);
            toast.setGravity(Gravity.CENTER, 0, 0);
            toast.show();

            // fetch all proxy related details
            SharedPreferences settings = getApplicationContext().getSharedPreferences("wit_player_shared_preferences", getApplicationContext().MODE_PRIVATE);
            final String proxyIp = settings.getString("instituteProxyIP", null);
            String tempPort = settings.getString("instituteProxyPort", "0");
            String whitelistedDomains = settings.getString("whitelistedDomain", null);
            Executor executor = Executors.newSingleThreadExecutor();
            // Define the listener callback
            Runnable listener = () -> {
                System.out.println("Proxy configuration has been successfully applied!");
            };
            final int proxyPort;
            if (tempPort == "") {
                proxyPort = 0;
            } else {
                proxyPort = Integer.parseInt(tempPort);
            }

            List<String> list = null;
//            Boolean shouldProxy = false;
            if (whitelistedDomains != null) {
                Uri uri = Uri.parse(articleUrl);
                String domain = (uri.getHost() == null) ? "" : uri.getHost();
                String domainName = domain.startsWith("www.") ? domain.substring(4) : domain;
                List<String> domainList = Arrays.asList(whitelistedDomains.split(","));
                list = domainList;
                for (int i = 0; i < domainList.size(); i++) {
                    if (!domainList.get(i).equals("") && domainName.contains(domainList.get(i))) {
//                        shouldProxy = true;
                        articleDomainName = domainList.get(i);
                        break;
                    }
                }
            }

            // if request is from share extension then start vpn
            if (isShareExtension) {
                if (proxyIp == null || proxyIp == "") {
                    //proxy ip is null or empty
                } else {
//                    check if vpn is configured or not
//                    final Intent prepare = VpnService.prepare(getApplicationContext());
//                    if (prepare == null) {
                        try {
//                        prepare and provide all the data required for VPN service
                            ArrayList<String> domainsArray = new ArrayList<>(list.size());
                            for (Object object : list) {
                                domainsArray.add(Objects.toString(object, null));
                            }

//                            final String refreshToken = settings.getString("token", null);
//                            String proxyUser = JWTUtils.getUserIdFromToken(refreshToken);
//                            String basicAuth = proxyUser + ":" + refreshToken;
//                            byte[] byteData = basicAuth.getBytes("UTF-8");
//                            String base64Auth = Base64.encodeToString(byteData, Base64.NO_WRAP);
//                            String aShouldUseNetworkDNS = settings.getString("networkDNS", null);
//                            boolean shouldUseNetworkDNS = false;
//                            if (aShouldUseNetworkDNS.equals("true")) {
//                                shouldUseNetworkDNS = true;
//                            }
                            // Split the string into an array of domains
                            String[] domainsArrays = whitelistedDomains.split(",");
                            // Declare updatedDomains as a string
                            String updatedDomains;
                            // Initialize updatedDomains by prepending "*" and joining back into a single string
                            updatedDomains = Arrays.stream(domainsArrays)
                                    .map(domain -> "*" + domain)
                                    .collect(Collectors.joining(","));

//                          ServiceSinkhole.updateProxyDetails(proxyIp, proxyPort, base64Auth, domainsArray, shouldUseNetworkDNS, getApplicationContext());
                            ProxyConfig proxyConfig = new ProxyConfig.Builder()
                                    .addProxyRule(proxyIp+":"+proxyPort)
                                    .addBypassRule(updatedDomains)
                                    .setReverseBypassEnabled(true)
                                    .build();
                            ProxyController.getInstance().setProxyOverride(proxyConfig, executor, listener);
                        } catch (Exception e) {
                            e.printStackTrace();
                        }
//                    }
                }
            }

            webview.setDrawingCacheEnabled(true);

            webview.measure(600, 400);
            webview.layout(0, 0, 600, 400);

            final Intent intent = (Intent) msg.obj;

            boolean javaScriptEnabled = PreferenceManager.getDefaultSharedPreferences(SaveArticle.this).getBoolean("enable_javascript", true);
            webview.getSettings().setJavaScriptEnabled(javaScriptEnabled);

            webview.getSettings().setDomStorageEnabled(true);
            webview.setWebContentsDebuggingEnabled(true);

            // add javascript interface to receive response from injected scraper
            webview.addJavascriptInterface(new WebAppInterface(getApplicationContext()), "Android");

//            added delay to wait for authentication data to be passed to VPN service
            Handler handler = new Handler();
            Runnable r = new Runnable() {
                @Override
                public void run() {
                    webview.loadUrl(articleUrl);
                }
            };
            handler.postDelayed(r, 3000);

            Log.i(TAG, "Loading URL: ");

            webview.setWebViewClient(new WebViewClient() {

                @Override
                public void onReceivedError(WebView view, int errorCode, String description, String failingUrl) {
                    Log.w(TAG, "Recieved error from WebView, description: " + description + ", Failing url: " + failingUrl);
                }

                @Override
                public void onPageFinished(WebView view, String url) {
                    Log.i(TAG, "Page finished, getting article");
                    if (!isInjected) {
                        // stop VPN once page has finished loading
//                        ServiceSinkhole.stop("switch off", getApplicationContext(), false);
//                        added delay to wait for VPN service to stop before execute api calls
                        Handler handler = new Handler();
                        Runnable r = new Runnable() {
                            @Override
                            public void run() {
                                // inject scraper js once page has finished loading
                                injectScriptMyLOFT(view, "scraperJS-2.js", "EntryPoint.myloftScrapArticleFromDOM({'url': window.location.href, 'dom': window.document, 'platform': 'android', 'deviceType': 'mobile', 'type': 'scrapeArticle'})");
                                isInjected = true;
                            }
                        };
                        handler.postDelayed(r, 3000);
                    }

                }
                @Override
                public void onReceivedHttpAuthRequest(WebView view, HttpAuthHandler handler, String host, String realm) {
                    SharedPreferences settings = getApplicationContext().getSharedPreferences("wit_player_shared_preferences", getApplicationContext().MODE_PRIVATE);
                    final String refreshToken = settings.getString("token", null);
                    String proxyUser = JWTUtils.getUserIdFromToken(refreshToken);
                    if (retryCount >= 10) {
                        handler.cancel();
                    } else {
                        retryCount = retryCount + 1;
                        handler.proceed(proxyUser, refreshToken);
                    }
                }
            });
        }

        private void stopService() {
            if (websiteIconTaken && webviewScreenshotTaken) {
                Log.i(TAG, "Service stopped, with startId " + currentStartId + " completed");
                stopSelf(currentStartId);
            }
        }

        private void injectScriptMyLOFT(WebView view, String scriptFile, final String functionToCall) {
            InputStream input;
            try {
                input = view.getContext().openFileInput(scriptFile);
                byte[] buffer = new byte[input.available()];
                input.read(buffer);
                input.close();
                String fullBundleStr = new String(buffer, "UTF-8");

                view.evaluateJavascript("(function() {" +
                        "console.log('add script to webview myloft');" +
                        fullBundleStr +
                        functionToCall + ";" +
                        "return 'injectsuccess'; })();", new ValueCallback<String>() {
                    @Override
                    public void onReceiveValue(String s) {
//                        System.out.println("inject return value");
                    }
                });

            } catch (Exception e) {
                // TODO Auto-generated catch block
                e.printStackTrace();
            }
        }
    }

    public class WebAppInterface {
        Context mContext;

        /**
         * Instantiate the interface and set the context
         */
        WebAppInterface(Context c) {
            mContext = c;
        }

        @JavascriptInterface
        public void myloftArticleDataScrapped(String artJson) {

            if (isShareExtension) {
                try {
                    JSONObject articleObj = new JSONObject(artJson);

                    //graphql query to add article
                    String graphQuery = "mutation addArticle($title: String!, $url: String!, $html:String!, $contentURL: String!, $type:ArticleType!, $isReadable: Boolean!, $imageURL:String, $viaTemplate: Boolean, $doi: String, $pdfURL: String){" +
                            "addArticle(title: $title, url:$url, html:$html, contentURL: $contentURL, type: $type, isReadable: $isReadable, imageURL: $imageURL, viaTemplate: $viaTemplate, doi: $doi, pdfURL: $pdfURL){" +
                            "success msg msgId data { id } } }";

                    //parse response got from article scarper and prepare body for add article request
                    String imageURL = null;
                    if (articleObj.has("image")) {
                        imageURL = articleObj.getString("image");
                    }
                    JSONObject reqVariable = new JSONObject();
                    reqVariable.put("title", articleObj.get("title"));
                    reqVariable.put("url", articleObj.get("url"));
                    reqVariable.put("type", "HTML");
                    reqVariable.put("html", articleObj.get("html"));
                    reqVariable.put("imageURL", imageURL);
                    reqVariable.put("contentURL", articleObj.get("url"));
                    reqVariable.put("isReadable", articleObj.get("readable"));
                    reqVariable.put("viaTemplate", !articleObj.getBoolean("isReadabilityContent"));
                    reqVariable.put("doi", articleObj.get("doi"));
                    reqVariable.put("pdfURL", articleObj.get("pdf"));

                    //add article request body
                    JSONObject reqBody = new JSONObject();
                    reqBody.put("operationName", "addArticle");
                    reqBody.put("variables", reqVariable);
                    reqBody.put("query", graphQuery);

                    //add article request headers
                    Map<String, String> artHeaderMap = new HashMap<String, String>();

                    //execute add article request
                    String addResponse = Utils.makeHttpPost(reqBody, artHeaderMap, getApplicationContext());

                    if (addResponse.equals("exception")) {
                        Log.i(TAG, "add article exception occured");
                    } else {
                        Log.i(TAG, "add article request successfully completed");

                        //parse response data of add article request and get success param
                        JSONObject articleJson = new JSONObject(addResponse);
                        Boolean isSuccess = articleJson.getJSONObject("data")
                                .getJSONObject("addArticle")
                                .getBoolean("success");

                        String articleMsgId = articleJson.getJSONObject("data")
                                .getJSONObject("addArticle")
                                .getString("msgId");

                        if (isSuccess || articleMsgId.equals("ARTICLEADD004")) {
                            Log.i(TAG, "add article request success true");
                            logArticleSaveEvent(articleObj);
                            Toast.makeText(getApplicationContext(), "Article Added", Toast.LENGTH_SHORT).show();

                            if (isSuccess) {
                                if (articleDomainName != null) {
                                    String doiNumber = articleObj.getString("doi");
                                    if (doiNumber != null && !doiNumber.isEmpty() && !doiNumber.equals("null")) {
                                        articleReportQuery(articleObj);
                                    }
                                }
                            }

                            String articleId = articleJson.getJSONObject("data")
                                    .getJSONObject("addArticle")
                                    .getJSONObject("data")
                                    .getString("id");

                            Log.i(TAG, "saved article id: " + articleId);

                            SharedPreferences settings = getApplicationContext().getSharedPreferences("wit_player_shared_preferences", getApplicationContext().MODE_PRIVATE);
                            SharedPreferences.Editor editor = settings.edit();
                            editor.putBoolean("isArticleSaved", true);
                            editor.putString("articleId", articleId);
                            editor.commit();

                            Boolean isTagSaved = settings.getBoolean("isTagSaved", false);
                            Log.i(TAG, "is Tag Saved: " + isTagSaved);
                            if (!isTagSaved) {
                                //is tag saved false
                            } else {
                                Gson gson = new Gson();

                                String allNames = settings.getString("saveTagAllNames", null);
                                Type type = new TypeToken<ArrayList<String>>() {
                                }.getType();

                                ArrayList<String> saveTagAllNames = new ArrayList<String>();
                                if (allNames != null && !allNames.isEmpty() && !allNames.equals("null")) {
                                    saveTagAllNames = gson.fromJson(allNames, type);
                                }

                                //graphql query for add tag to article
                                String addTagQuery = "mutation addArticleTags($articleId: String!, $tagNames: [String!], $tagId: [ID!], $nameOnly: Boolean){" +
                                        "addArticleTags(articleID: $articleId, tagNames: $tagNames, tagIDs: $tagId, nameOnly: $nameOnly){" +
                                        "success msg msgId " +
                                        "data {" +
                                        "id }" +
                                        "}}";


                                //add tags request variables
                                JSONObject addTagVariables = new JSONObject();
                                addTagVariables.put("articleId", articleId);

                                if (saveTagAllNames.size() == 0) {
                                    addTagVariables.put("tagNames", new JSONArray());
                                } else {
                                    addTagVariables.put("tagNames", new JSONArray(saveTagAllNames));
                                }

                                addTagVariables.put("nameOnly", true);


                                //add tags request body
                                JSONObject addTagrequestBody = new JSONObject();
                                addTagrequestBody.put("operationName", "addArticleTags");
                                addTagrequestBody.put("variables", addTagVariables);
                                addTagrequestBody.put("query", addTagQuery);

                                //add tags request headers
                                Map<String, String> addTagheaderMap = new HashMap<String, String>();

                                //execute add tags request
                                String resStr = Utils.makeHttpPost(addTagrequestBody, addTagheaderMap, getApplicationContext());
                                String tagNames = saveTagAllNames.toString();
                                int lastIndex = tagNames.length() - 1;
                                logTagSaveEvent(tagNames.substring(1, lastIndex));
                            }

                            Boolean isCollectionSaved = settings.getBoolean("isCollectionSaved", false);
                            Log.i(TAG, "is collection Saved: " + isCollectionSaved);
                            if (!isCollectionSaved) {
                                //is collection saved false
                            } else {
                                String defaultCollectionId = settings.getString("defaultCollectionId", null);
                                String selectedCollectionId = settings.getString("selectedCollectionId", null);
                                String selectedCollectionName = settings.getString("selectedCollectionName", null);

                                //graphql query for moving article to collection
                                String addToCollectionQuery = "mutation editArticleCollection($id: String!, $currentCollectionID: String!, $newCollectionID: String!){" +
                                        "editArticleCollection(id: $id, currentCollectionID: $currentCollectionID, newCollectionID: $newCollectionID){" +
                                        "success msg msgId " +
                                        "data {" +
                                        "id }" +
                                        "}}";


                                //add to collection request variables
                                JSONObject addToCollectionVariables = new JSONObject();
                                addToCollectionVariables.put("id", articleId);
                                addToCollectionVariables.put("currentCollectionID", defaultCollectionId);
                                addToCollectionVariables.put("newCollectionID", selectedCollectionId);

                                //add to collection request body
                                JSONObject addToCollectionRequestBody = new JSONObject();
                                addToCollectionRequestBody.put("operationName", "editArticleCollection");
                                addToCollectionRequestBody.put("variables", addToCollectionVariables);
                                addToCollectionRequestBody.put("query", addToCollectionQuery);

                                //add tags request headers
                                Map<String, String> addToCOllectionHeaderMap = new HashMap<String, String>();

                                //execute add tags request
                                String resStr = Utils.makeHttpPost(addToCollectionRequestBody, addToCOllectionHeaderMap, getApplicationContext());
                                logCollectionChangeEvent(selectedCollectionName);
                            }

                            editor.putBoolean("isTagSaved", false);
                            editor.putBoolean("isCollectionSaved", false);
                            editor.commit();
                        } else {
                            Log.i(TAG, "add article request success false and article id not ARTICLEADD004");
                        }
                    }
                    //                    }
                    //                }

                } catch (Exception e) {
//                    System.out.println("exception");
                }
            } else {
                LocalBroadcastManager localBroadcastManager = LocalBroadcastManager.getInstance(getApplicationContext());
                Intent customEvent = new Intent("my-custom-event");
                customEvent.putExtra("my-extra-data", artJson);
                localBroadcastManager.sendBroadcast(customEvent);
            }


            //Toast.makeText(mContext, toast, Toast.LENGTH_SHORT).show();
        }

        // article save analytics event
        void logArticleSaveEvent(JSONObject scraperJson) {
            FileOutputStream fos;
            try {
                fos = getApplicationContext().openFileOutput("logs.log", Context.MODE_APPEND);
                JSONObject eventJson = new JSONObject();
                eventJson.put("event_name", "ArticleSave");
                Calendar calObj = Calendar.getInstance();
                long tsValue = calObj.getTime().getTime();
                eventJson.put("event_ts", tsValue);
                JSONObject paramJson = new JSONObject();
                paramJson.put("name", scraperJson.getString("title"));
                paramJson.put("url", scraperJson.getString("url"));
                paramJson.put("type", "HTML");
                paramJson.put("isReadable", scraperJson.getString("readable"));
                if (scraperJson.getString("doi") != "null") {
                    paramJson.put("doi", scraperJson.getString("doi"));
                }
                paramJson.put("viaReadability", scraperJson.getString("isReadabilityContent"));
                paramJson.put("hasTemplate", scraperJson.getString("hasTemplate"));
                paramJson.put("hasFullTextAccess", scraperJson.getString("hasFullTextAccess"));
                if (scraperJson.getString("pdf") != "null") {
                    paramJson.put("pdf", scraperJson.getString("pdf"));
                }
                paramJson.put("source", "Extension");
                eventJson.put("params", paramJson);
                String strTowrite = eventJson.toString() + "\n";
                fos.write(strTowrite.getBytes());
                fos.close();
            } catch (Exception e) {
                e.printStackTrace();
            }
        }

        // tag save analytics event
        void logTagSaveEvent(String name) {
            FileOutputStream fos;
            try {
                fos = getApplicationContext().openFileOutput("logs.log", Context.MODE_APPEND);
                JSONObject eventJson = new JSONObject();
                eventJson.put("event_name", "TagSave");
                Calendar calObj = Calendar.getInstance();
                long tsValue = calObj.getTime().getTime();
                eventJson.put("event_ts", tsValue);
                JSONObject paramJson = new JSONObject();
                paramJson.put("name", name);
                paramJson.put("source", "Extension");
                eventJson.put("params", paramJson);
                String strTowrite = eventJson.toString() + "\n";
                fos.write(strTowrite.getBytes());
                fos.close();
            } catch (Exception e) {
                e.printStackTrace();
            }
        }

        // collection change analytics event
        void logCollectionChangeEvent(String name) {
            FileOutputStream fos;
            try {
                fos = getApplicationContext().openFileOutput("logs.log", Context.MODE_APPEND);
                JSONObject eventJson = new JSONObject();
                eventJson.put("event_name", "CollectionChange");
                Calendar calObj = Calendar.getInstance();
                long tsValue = calObj.getTime().getTime();
                eventJson.put("event_ts", tsValue);
                JSONObject paramJson = new JSONObject();
                paramJson.put("name", name);
                paramJson.put("source", "Extension");
                eventJson.put("params", paramJson);
                String strTowrite = eventJson.toString() + "\n";
                fos.write(strTowrite.getBytes());
                fos.close();
            } catch (Exception e) {
                e.printStackTrace();
            }
        }

        // article save report query for reporting server
        private void articleReportQuery(JSONObject articleObj) {
            try {
                String deviceId = Settings.Secure.getString(getContentResolver(), Settings.Secure.ANDROID_ID);
                String deviceOS = "ANDROID";

                String articleUrl = articleObj.getString("url");
                String doiNumber = articleObj.getString("doi");
                String timezone = TimeZone.getDefault().getID();
                String uniqueId = UUID.randomUUID().toString();
                String sessionId = deviceOS + "_SESS_" + uniqueId;
                String deviceName = Build.MANUFACTURER + " " + Build.MODEL;
                Calendar calObj = Calendar.getInstance();
                long tsValue = calObj.getTime().getTime();
                calObj.set(Calendar.HOUR, 0);
                calObj.set(Calendar.MINUTE, 0);
                calObj.set(Calendar.SECOND, 0);
                calObj.set(Calendar.MILLISECOND, 0);
                calObj.set(Calendar.HOUR_OF_DAY, 0);
                long dateValue = calObj.getTime().getTime();

                //report request body
                JSONObject reqBody = new JSONObject();
                reqBody.put("timezone", timezone);
                reqBody.put("sessionID", sessionId);
                reqBody.put("domain", articleDomainName);
                reqBody.put("articleURL", articleUrl);
                reqBody.put("device", deviceName);
                reqBody.put("platform", deviceOS);
                reqBody.put("doi", doiNumber);
                reqBody.put("articleReportType", "article_saved");
                reqBody.put("type", "HTML");
                reqBody.put("ts", tsValue);
                reqBody.put("date", dateValue);

                //report request headers
                Map<String, String> doiHeaderMap = new HashMap<String, String>();
                doiHeaderMap.put("X-Device", deviceOS);
                doiHeaderMap.put("X-DeviceID", deviceId);
                doiHeaderMap.put("X-App-Version", BuildConfig.VERSION_NAME.split("-")[0]);

                //execute report request
                String reqUrl = BuildConfig.REPORT_URL + "/api/report/add";
                String reportResponse = Utils.buildHttpPost(reqUrl, reqBody, doiHeaderMap, getApplicationContext());

            } catch (Exception e) {

            }
        }

    }

}
