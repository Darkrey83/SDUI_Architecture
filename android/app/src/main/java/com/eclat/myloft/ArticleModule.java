package com.eclat.myloft;

import android.app.Activity;
import android.content.ContentUris;
import android.content.ContentValues;
import android.database.Cursor;

import androidx.annotation.RequiresApi;

import android.net.Uri;
import android.os.Build;
import android.provider.MediaStore;
import android.webkit.CookieManager;
import android.webkit.ValueCallback;

import com.facebook.react.bridge.Arguments;
import com.facebook.react.bridge.Promise;
import com.facebook.react.bridge.ReactApplicationContext;
import com.facebook.react.bridge.ReactContext;
import com.facebook.react.bridge.ReactContextBaseJavaModule;
import com.facebook.react.bridge.ReactMethod;
import com.facebook.react.bridge.WritableMap;

import java.io.File;
import java.io.FileInputStream;
import java.io.InputStream;
import java.io.OutputStream;

public class ArticleModule extends ReactContextBaseJavaModule {

    private ReactContext mReactContext;

    public ArticleModule(ReactApplicationContext reactContext) {
        super(reactContext);
        this.mReactContext = reactContext;
    }

    @Override
    public String getName() {
        return "ArticleModule";
    }

    // For checking if file exist in Download directory
    @RequiresApi(api = Build.VERSION_CODES.Q)
    @ReactMethod
    void fileExistInDownloadDir(String fileName, Promise promise) {
        ContentValues contentValues = new ContentValues();
        contentValues.put(MediaStore.Downloads.DISPLAY_NAME, fileName);

        Cursor cursor = mReactContext.getContentResolver().query(MediaStore.Downloads.EXTERNAL_CONTENT_URI, null,
                MediaStore.MediaColumns.DISPLAY_NAME + "=?", new String[] { fileName }, null);

        Uri fileUri = null;
        boolean fileExist = false;
        if (cursor != null && cursor.getCount() > 0) {
            fileExist = true;
            while (cursor.moveToNext()) {
                int nameIndex = cursor.getColumnIndex(MediaStore.MediaColumns.DISPLAY_NAME);
                if (nameIndex > -1) {
                    String displayName = cursor.getString(nameIndex);
                    if (displayName.equals(fileName)) {
                        int idIndex = cursor.getColumnIndex(MediaStore.MediaColumns._ID);
                        if (idIndex > -1) {
                            long id = cursor.getLong(idIndex);
                            fileUri = ContentUris.withAppendedId(MediaStore.Downloads.EXTERNAL_CONTENT_URI, id);
                        }
                    }
                }
            }

            cursor.close();
        }
        String filePath = (fileUri == null) ? "" : fileUri.toString();
        WritableMap outputMap = Arguments.createMap();
        outputMap.putBoolean("fileExist", fileExist);
        outputMap.putString("filePath", filePath);
        promise.resolve(outputMap);
    }

    // For copying file to download directory
    @RequiresApi(api = Build.VERSION_CODES.Q)
    @ReactMethod
    void copyFileToDownloadDir(String path, String fileName, String mimeType, Promise promise) {
        ContentValues contentValues = new ContentValues();
        contentValues.put(MediaStore.Downloads.DISPLAY_NAME, fileName);
        contentValues.put(MediaStore.Downloads.MIME_TYPE, mimeType);

        Uri uri = mReactContext.getContentResolver().insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, contentValues);

        InputStream inputStream = null;
        OutputStream outputStream = null;
        String message = "";
        WritableMap outputMap = Arguments.createMap();

        try {
            outputStream = mReactContext.getContentResolver().openOutputStream(uri);

            inputStream = new FileInputStream(path);
            byte[] buf = new byte[10240];
            int len;
            while ((len = inputStream.read(buf)) > 0) {
                outputStream.write(buf, 0, len);
            }
        } catch (Exception e) {
            message += e.getLocalizedMessage();
        } finally {
            try {
                if (inputStream != null) {
                    inputStream.close();
                }
                if (outputStream != null) {
                    outputStream.close();
                }
            } catch (Exception e) {
                message += e.getLocalizedMessage();
            }
        }

        if (message.equals("")) {
            outputMap.putBoolean("success", true);
            outputMap.putString("destPath", uri.toString());
            outputMap.putString("error", message);
            promise.resolve(outputMap);
        } else {
            outputMap.putBoolean("success", false);
            outputMap.putString("destPath", uri.toString());
            outputMap.putString("error", message);
            promise.reject("CopyFile", outputMap);
        }

    }

    // For clearing all cookies
    @ReactMethod
    void clearAllCookies() {
        CookieManager cookieManager = CookieManager.getInstance();
        cookieManager.removeAllCookies(new ValueCallback<Boolean>() {
            // a callback which is executed when the cookies have been removed
            @Override
            public void onReceiveValue(Boolean aBoolean) {
                System.out.println("Cookie removed: " + aBoolean);
            }
        });
    }

}