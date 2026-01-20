package com.eclat.myloft

import android.content.Intent
import android.content.res.Configuration
import android.os.Bundle
import android.util.Patterns
import android.view.ContextMenu
import android.view.ContextMenu.ContextMenuInfo
import android.view.MenuItem
import android.view.View
import android.webkit.WebView
import android.webkit.WebView.HitTestResult
import com.eclat.myloft.netguard.Util
import com.facebook.react.BuildConfig
import com.facebook.react.ReactActivity
import com.facebook.react.ReactActivityDelegate
import com.facebook.react.bridge.Arguments
import com.facebook.react.defaults.DefaultNewArchitectureEntryPoint.fabricEnabled
import com.facebook.react.defaults.DefaultReactActivityDelegate
import com.facebook.react.modules.core.DeviceEventManagerModule
import org.devio.rn.splashscreen.SplashScreen

class MainActivity : ReactActivity() {
    private var clickedUrl: String? = null
    override fun onCreate(savedInstanceState: Bundle?) {
        SplashScreen.show(this, true) // here
        Util.logExtras(intent)
        super.onCreate(null)
        if (BuildConfig.DEBUG) {
            WebView.setWebContentsDebuggingEnabled(true)
        }
    }

    /**
     * Returns the name of the main component registered from JavaScript. This is used to schedule
     * rendering of the component.
     */
    override fun getMainComponentName(): String {
        return "MyLOFT"
    }

    override fun createReactActivityDelegate(): ReactActivityDelegate {
        return DefaultReactActivityDelegate(
            this,
            mainComponentName,  // If you opted-in for the New Architecture, we enable the Fabric Renderer.
            fabricEnabled
        )
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        setIntent(intent)
    }

    override fun onConfigurationChanged(newConfig: Configuration) {
        super.onConfigurationChanged(newConfig)
        val intent = Intent("onConfigurationChanged")
        intent.putExtra("newConfig", newConfig)
        this.sendBroadcast(intent)
    }

    override fun onCreateContextMenu(menu: ContextMenu?, v: View?, menuInfo: ContextMenuInfo?) {
        super.onCreateContextMenu(menu, v, menuInfo)
        println("on create context menu")
        if (v is WebView) {
            val result = v.hitTestResult
            if (result.type == HitTestResult.SRC_ANCHOR_TYPE) {
                val url = result.extra
                val actualURL = findUrls(url)
                if (actualURL.isNotEmpty()) {
                    clickedUrl = actualURL
                    menu?.setHeaderTitle(url)
                    menu?.add(0, v.id, 0, "Open link")
                    menu?.add(0, v.id, 0, "Copy")
                    menu?.add(0, v.id, 0, "Share")
                }
            }
        }
    }

    override fun onContextItemSelected(item: MenuItem): Boolean {
        val params = Arguments.createMap()
        params.putString("title", item.title.toString())
        params.putString("url", clickedUrl)
        reactInstanceManager.currentReactContext!!.getJSModule(
            DeviceEventManagerModule.RCTDeviceEventEmitter::class.java
        )
            .emit("ContextMenu", params)
        return true
    }

    companion object {
        fun findUrls(text: String?): String {
            val newText = text!!.replace("/\n/g", " ")
            val m = Patterns.WEB_URL.matcher(newText)
            var url = ""
            while (m.find()) {
                url = m.group()
            }
            return url
        }
    }
}
