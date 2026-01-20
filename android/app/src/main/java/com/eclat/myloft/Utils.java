package com.eclat.myloft;

import android.app.Activity;
import android.content.Context;
import android.content.SharedPreferences;

import org.json.JSONObject;

import java.util.Map;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

import okhttp3.Headers;
import okhttp3.MediaType;
import okhttp3.OkHttpClient;
import okhttp3.Request;
import okhttp3.RequestBody;
import okhttp3.Response;

public class Utils {
    static OkHttpClient client = new OkHttpClient.Builder().proxy(java.net.Proxy.NO_PROXY).build();

    private Utils() {

    }

    // build and send http request
    public static String buildHttpPost(String reqUrl, JSONObject requestBody, Map<String, String> requestHeaders, Context appContext) {
        String responseString = "";
        try {
            MediaType refreshJSON = MediaType.parse("application/json; charset=utf-8");
            RequestBody refreshBody = RequestBody.create(refreshJSON, requestBody.toString());

            SharedPreferences settings = appContext.getSharedPreferences("wit_player_shared_preferences", appContext.MODE_PRIVATE);
            String refreshToken = settings.getString("token", null);

            requestHeaders.put("content-type", "application/json");
            requestHeaders.put("X-Authorization", refreshToken);
            Headers reqHeaders = Headers.of(requestHeaders);

            Request request = new Request.Builder()
                    .url(reqUrl)
                    .headers(reqHeaders)
                    .post(refreshBody)
                    .build();

            Response refreshResponse = client.newCall(request).execute();
            responseString = refreshResponse.body().string();
            return responseString;
        } catch (Exception e) {
            responseString = "exception";
            return responseString;
        }
    }


    public static String makeHttpPost(JSONObject requestBody, Map<String, String> requestHeaders, Context appContext) {
        return buildHttpPost(BuildConfig.GRAPH_URL, requestBody, requestHeaders, appContext);
    }

    public static String getHostname(String url) {
        Pattern pattern = Pattern.compile("(https?://)([^:^/]*)(:\\d*)?(.*)?");
        Matcher matcher = pattern.matcher(url);
        matcher.find();
        String domain = matcher.group(2);
        return domain;
    }

}
