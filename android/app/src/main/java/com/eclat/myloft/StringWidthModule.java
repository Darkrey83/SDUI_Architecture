package com.eclat.myloft;

import com.facebook.react.bridge.Promise;
import com.facebook.react.bridge.ReactApplicationContext;
import com.facebook.react.bridge.ReactContext;
import com.facebook.react.bridge.ReactContextBaseJavaModule;
import com.facebook.react.bridge.ReactMethod;
import android.graphics.Paint;
import android.graphics.Typeface;

public class StringWidthModule extends ReactContextBaseJavaModule {

    private ReactContext mReactContext;

    public StringWidthModule(ReactApplicationContext reactContext) {
        super(reactContext);
        this.mReactContext = reactContext;
    }

    @Override
    public String getName() {
        return "StringWidthModule";
    }

    @ReactMethod
    public void getStringWidth(String inputString, float fontSize, String fontFamily, float letterSpacing, String fontWeight, Promise promise) {
        int weight = getFontWeight(fontWeight);
        Typeface typeface = Typeface.create(fontFamily, weight);

        Paint paint = new Paint();
        paint.setTextSize(fontSize * mReactContext.getResources().getDisplayMetrics().density);
        paint.setTypeface(typeface);
        paint.setLetterSpacing(letterSpacing);

        float width = paint.measureText(inputString);
        promise.resolve(width);
    }

    private int getFontWeight(String fontWeight) {
        if ("bold".equals(fontWeight)) {
            return Typeface.BOLD;
        } else {
            return Typeface.NORMAL;
        }
    }
}
