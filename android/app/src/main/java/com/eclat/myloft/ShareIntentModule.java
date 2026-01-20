package com.eclat.myloft;

import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.pm.LabeledIntent;
import android.content.pm.PackageManager;
import android.content.pm.ResolveInfo;
import android.os.Build;
import android.os.Parcelable;

import androidx.annotation.Nullable;

import com.facebook.react.bridge.ReactApplicationContext;
import com.facebook.react.bridge.ReactContext;
import com.facebook.react.bridge.ReactContextBaseJavaModule;
import com.facebook.react.bridge.ReactMethod;

import java.util.ArrayList;
import java.util.List;

public class ShareIntentModule extends ReactContextBaseJavaModule {

    private ReactContext mReactContext;

    public ShareIntentModule(ReactApplicationContext reactContext) {
        super(reactContext);
        this.mReactContext = reactContext;
    }

    @Override
    public String getName() {
        return "ShareIntentModule";
    }

    //  For opening share intent by excluding "MyLOFT" option from it
    @ReactMethod
    void openShareIntent(String shareTitle, String shareText) {
        Intent chooser;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.N) {
            chooser = createChooserWithNewApi(getCurrentActivity().getApplicationContext(), ShareActivity.class, shareTitle, shareText);
        } else {
            chooser = createChooserExcludingPackage(getCurrentActivity(), "com.eclat.myloft", shareTitle, shareText);
        }
        getCurrentActivity().startActivity(chooser);
    }

    @Nullable
    private Intent createChooserWithNewApi(Context context, Class className, String shareTitle, String shareText) {
        Intent sendIntent = new Intent(Intent.ACTION_SEND).setType("text/plain");
        sendIntent.putExtra(Intent.EXTRA_TEXT, shareText);

        Intent chooserIntent = Intent.createChooser(sendIntent, shareTitle);

        ComponentName componentName = new ComponentName(context, className);
        ComponentName[] componentNameArray = new ComponentName[1];
        componentNameArray[0] = componentName;

        chooserIntent.putExtra(Intent.EXTRA_EXCLUDE_COMPONENTS, componentNameArray);
        return chooserIntent;
    }

    @Nullable
    private static Intent createChooserExcludingPackage(
            Context context, String packageToExclude, String shareTitle, String shareText) {
        // 1) gets all activities that can handle the sharing intent
        final Intent sendIntent = new Intent(Intent.ACTION_SEND).setType("text/plain");
        final PackageManager pm = context.getPackageManager();
        final List<ResolveInfo> resolveInfoList = pm.queryIntentActivities(sendIntent, 0);
        final int size = resolveInfoList.size();
        if (size == 0) {
            return null;
        }

        // 2) now let's filter by package name
        final ArrayList<Intent> filteredIntents = new ArrayList<>(size);
        for (int i = 0; i < size; ++i) {
            final ResolveInfo resolveInfo = resolveInfoList.get(i);
            final String packageName = resolveInfo.activityInfo.packageName;
            if (!packageToExclude.equals(packageName)) {
                // creates a LabeledIntent with custom icon and text
                final LabeledIntent labeledIntent = new LabeledIntent(
                        packageName, resolveInfo.loadLabel(pm), resolveInfo.getIconResource());
                labeledIntent.setAction(Intent.ACTION_SEND).setPackage(packageName)
                        .setComponent(new ComponentName(packageName, resolveInfo.activityInfo.name))
                        .setType("text/plain").putExtra(Intent.EXTRA_TEXT, shareText);
                filteredIntents.add(labeledIntent);
            }
        }

        // 3) creates new chooser intent
        final Intent chooserIntent = Intent.createChooser(filteredIntents.remove(0), shareTitle);
        final int extraIntents = filteredIntents.size();
        if (extraIntents > 0) {
            chooserIntent.putExtra(Intent.EXTRA_INITIAL_INTENTS, filteredIntents.toArray(new Parcelable[extraIntents]));
        }
        return chooserIntent;
    }

}