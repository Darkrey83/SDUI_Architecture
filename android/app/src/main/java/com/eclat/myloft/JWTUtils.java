package com.eclat.myloft;

import android.util.Base64;

import org.json.JSONObject;

import java.io.UnsupportedEncodingException;

public class JWTUtils {

    // to fetch userId from jwt token
    public static String getUserIdFromToken(String token) {
        String parsedToken = parseJwt(token);
        JSONObject jwtJson = null;
        try {
            jwtJson = new JSONObject(parsedToken);
            String userId = jwtJson.getString("uId");
            String proxyUser = userId + "_android";
            return proxyUser;
        } catch (Exception e) {
            e.printStackTrace();
            return "";
        }
    }

    public static String parseJwt(String JWTEncoded) {
        try {
            String[] split = JWTEncoded.split("\\.");
            return getJson(split[1]);
        } catch (Exception e) {
            //Error
            return null;
        }
    }

    private static String getJson(String strEncoded) throws UnsupportedEncodingException {
        byte[] decodedBytes = Base64.decode(strEncoded, Base64.URL_SAFE);
        return new String(decodedBytes, "UTF-8");
    }
}
