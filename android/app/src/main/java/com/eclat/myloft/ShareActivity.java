package com.eclat.myloft;

import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.Typeface;
import android.net.ConnectivityManager;
import android.net.NetworkInfo;
import android.net.VpnService;
import android.os.AsyncTask;
import android.os.Handler;
import android.os.Looper;
import android.provider.Settings;

import androidx.appcompat.app.AppCompatActivity;

import android.os.Bundle;
import android.util.Log;
import android.util.Patterns;
import android.view.MotionEvent;
import android.view.View;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.TextView;
import android.widget.Toast;

import com.eclat.myloft.netguard.ServiceSinkhole;
import com.eclat.myloft.netguard.Util;

import org.json.JSONObject;

import java.io.FileOutputStream;
import java.util.Calendar;
import java.util.HashMap;
import java.util.Map;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.regex.Matcher;

public class ShareActivity extends AppCompatActivity {
    private final String TAG = "ShareActivity";
    ImageView myloft;
    LinearLayout capsule;
    TextView tag, collection;
    static String sharedText, newSharedText;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_share);

//        To intialize jni library in case of share extension
        Util.logExtras(getIntent());

        capsule = (LinearLayout) findViewById(R.id.capsule);
        tag = (TextView) findViewById(R.id.tag);
        collection = (TextView) findViewById(R.id.collection);
        myloft = (ImageView) findViewById(R.id.myloft);

        Typeface font = Typeface.createFromAsset(getAssets(), "fonts/icomoon.ttf");
        tag.setTypeface(font);
        collection.setTypeface(font);

        myloft.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                //System.out.println("Myloft clicked");
            }
        });


        collection.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                //System.out.println("collections clicked");
                Intent i = new Intent(ShareActivity.this, CollectionActivity.class);
                startActivity(i);
                capsule.setVisibility(View.INVISIBLE);
            }
        });

        tag.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                //System.out.println("add tag clicked");
                Intent i = new Intent(ShareActivity.this, TagActivity.class);
                startActivity(i);
                capsule.setVisibility(View.INVISIBLE);
            }
        });

        Handler handler = new Handler();
        Runnable r = new Runnable() {
            @Override
            public void run() {
                finish();
            }
        };
        handler.postDelayed(r, 10000);

        Intent intent = getIntent();
        String action = intent.getAction();
        String type = intent.getType();

        if (Intent.ACTION_SEND.equals(action) && type != null) {
            if ("text/plain".equals(type)) {
                handleSendText(intent); // Handle text being sent
            }
        }

        logScreenViewEvent();
    }

    // screen view analytics event
    void logScreenViewEvent() {
        FileOutputStream fos;
        try {
            fos = getApplicationContext().openFileOutput("logs.log", Context.MODE_APPEND);
            JSONObject eventJson = new JSONObject();
            eventJson.put("event_name", "ScreenView");
            Calendar calObj = Calendar.getInstance();
            long tsValue = calObj.getTime().getTime();
            eventJson.put("event_ts", tsValue);
            JSONObject paramJson = new JSONObject();
            paramJson.put("name", "ShareExtension");
            paramJson.put("previous", "");
            eventJson.put("params", paramJson);
            String strTowrite = eventJson.toString() + "\n";
            fos.write(strTowrite.getBytes());
            fos.close();
        } catch (Exception e) {
            e.printStackTrace();
        }
    }

    void handleSendText(Intent intent) {
        sharedText = intent.getStringExtra(Intent.EXTRA_TEXT);
        if (sharedText != null) {
            // find url from shared text
            newSharedText = findUrls(sharedText);
            if (!newSharedText.isEmpty()) {

                // of url is found and internet is connected then refresh the token
                if (isNetworkAvailable()) {
                    refreshTokenPost();
                } else {
                    Toast.makeText(getApplicationContext(), "Please connect to internet to save article",
                            Toast.LENGTH_LONG).show();
                    finish();
                }

            } else {
                Toast.makeText(getApplicationContext(), "No URL found",
                        Toast.LENGTH_LONG).show();
                finish();
            }
        } else {
            Toast.makeText(getApplicationContext(), "No Shared url found",
                    Toast.LENGTH_LONG).show();
            finish();
        }
    }

        private void refreshTokenPost() {
        ExecutorService executor = Executors.newSingleThreadExecutor();
        executor.execute(() -> {
            try {
                String refreshGraphQuery = "mutation { refreshToken { token }}";
                JSONObject refreshRequestBody = new JSONObject();
                refreshRequestBody.put("operationName", null);
                refreshRequestBody.put("variables", new JSONObject());
                refreshRequestBody.put("query", refreshGraphQuery);

                String deviceId = Settings.Secure.getString(getContentResolver(), Settings.Secure.ANDROID_ID);

                //refreshtoken request headers
                Map<String, String> headerMap = new HashMap<String, String>();
                headerMap.put("X-Device", "ANDROID");
                headerMap.put("X-DeviceID", deviceId);
                headerMap.put("X-App-Version", BuildConfig.VERSION_NAME.split("-")[0]);
                headerMap.put("X-Origin", BuildConfig.DEEPLINK_URL);

                //execute refreshtoken request
                String resStr = Utils.makeHttpPost(refreshRequestBody, headerMap, getApplicationContext());
                handleTokenRefreshResult(resStr);
            } catch (Exception e) {
                handleTokenRefreshResult("exception");
            }
        });
    }

    private void handleTokenRefreshResult(String result) {
        new Handler(Looper.getMainLooper()).post(() -> {
            try {
                if ("exception".equals(result)) {
                    Log.i(TAG, "refresh token exception");
                    Toast.makeText(getApplicationContext(), "Please login to add article", Toast.LENGTH_SHORT).show();
                } else {
                    Log.i(TAG, "refresh token completed successfully");

                    //parse response data of refreshtoken request and get token
                    JSONObject refreshResJson = new JSONObject(result);
                    String newRefreshToken = refreshResJson.getJSONObject("data")
                            .getJSONObject("refreshToken")
                            .getString("token");

                    if (newRefreshToken != null && !newRefreshToken.isEmpty() && !"null".equals(newRefreshToken)) {
                        Log.i(TAG, "refresh token received");

                        // if refreshToken is successful then show UI
                        capsule.setVisibility(View.VISIBLE);

                        SharedPreferences settings = getApplicationContext().getSharedPreferences("wit_player_shared_preferences", getApplicationContext().MODE_PRIVATE);
                        SharedPreferences.Editor editor = settings.edit();
                        editor.putString("token", newRefreshToken);
                        editor.commit();

// //                        start VPN service for share extension
//                         final Intent prepare = VpnService.prepare(getApplicationContext());
//                         if (prepare == null) {
//                             ServiceSinkhole.start("prepared", getApplicationContext());
//                         }

                        // start SaveArticle service
                        Intent i = new Intent(getApplicationContext(), SaveArticle.class);
                        i.putExtra("articleUrl", newSharedText);
                        i.putExtra("isShareExtension", true);
                        getApplicationContext().startService(i);
                    } else {
                        Log.i(TAG, "refresh token received null, so logout app");
                        Toast.makeText(getApplicationContext(), "Please login to add article", Toast.LENGTH_SHORT).show();
                    }
                }
            } catch (Exception e) {
                Log.i(TAG, "onpostexecute exception");
            }
        });
    }

    // find url from the shared string
    public static final String findUrls(final String text) {
        String newText = text.replace("/\n/g", " ");
        Matcher m = Patterns.WEB_URL.matcher(newText);
        String url = "";
        while (m.find()) {
            url = m.group();
            //System.out.println(url);
        }
        return url;
    }

    @Override
    public boolean onTouchEvent(MotionEvent event) {
        this.finish();
        return true;
    }

    private boolean isNetworkAvailable() {
        ConnectivityManager connectivityManager
                = (ConnectivityManager) getSystemService(Context.CONNECTIVITY_SERVICE);
        NetworkInfo activeNetworkInfo = connectivityManager.getActiveNetworkInfo();
        return activeNetworkInfo != null && activeNetworkInfo.isConnected();
    }
}
