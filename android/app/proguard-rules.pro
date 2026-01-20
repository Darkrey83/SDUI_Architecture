# Add project specific ProGuard rules here.
# By default, the flags in this file are appended to flags specified
# in /usr/local/Cellar/android-sdk/24.3.3/tools/proguard/proguard-android.txt
# You can edit the include path and order by changing the proguardFiles
# directive in build.gradle.
#
# For more details, see
#   http://developer.android.com/guide/developing/tools/proguard.html

# Add any project specific keep options here:

-keepnames class okhttp3.internal.publicsuffix.PublicSuffixDatabase
-keep public class com.dylanvann.fastimage.* {*;}
-keep public class com.dylanvann.fastimage.** {*;}
-keep public class * implements com.bumptech.glide.module.GlideModule
-keep public class * extends com.bumptech.glide.module.AppGlideModule
-keep public enum com.bumptech.glide.load.ImageHeaderParser$** {
  **[] $VALUES;
  public *;
}
-keep class com.facebook.jni.** { *; }

#NetGuard
-keepnames class com.eclat.myloft.netguard.** { *; }

#JNI
-keepclasseswithmembernames class * {
    native <methods>;
}

#JNI callbacks
-keep class com.eclat.myloft.netguard.Packet { *; }
-keep class com.eclat.myloft.netguard.ResourceRecord { *; }
-keep class com.eclat.myloft.netguard.IPDomain { *; }
-keep class com.eclat.myloft.netguard.ServiceSinkhole {
    void nativeExit(java.lang.String);
    void nativeError(int, java.lang.String);
    void dnsResolved(com.eclat.myloft.netguard.ResourceRecord);
    int getUidQ(int, int, java.lang.String, int, java.lang.String, int);
    boolean shouldProxyThisIP(java.lang.String);
    java.lang.String getMFTProxyAuth();
    com.eclat.myloft.netguard.IPDomain getIPDomainMapping(java.lang.String);
}
-keep class com.eclat.myloft.BuildConfig { *; }
-keep public class com.horcrux.svg.** {*;}
