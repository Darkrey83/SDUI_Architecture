package com.eclat.myloft.netguard;

import android.annotation.TargetApi;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.net.ConnectivityManager;
import android.net.LinkProperties;
import android.net.Network;
import android.net.NetworkCapabilities;
import android.net.NetworkInfo;
import android.net.NetworkRequest;
import android.net.VpnService;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.HandlerThread;
import android.os.Looper;
import android.os.Message;
import android.os.ParcelFileDescriptor;
import android.os.Process;
import android.text.TextUtils;
import android.util.Log;

import androidx.localbroadcastmanager.content.LocalBroadcastManager;
import androidx.preference.PreferenceManager;

import com.eclat.myloft.MainActivity;
import com.eclat.myloft.R;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

import java.io.IOException;
import java.math.BigInteger;
import java.net.Inet4Address;
import java.net.InetAddress;
import java.net.InetSocketAddress;
import java.net.Socket;
import java.net.UnknownHostException;
import java.util.ArrayList;
import java.util.Calendar;
import java.util.Collections;
import java.util.Date;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.locks.ReentrantReadWriteLock;

public class ServiceSinkhole extends VpnService {
    private static final String TAG = "NetGuard.Service";

    private boolean registeredConnectivityChanged = false;
    private Object networkCallback = null;
    private boolean last_connected = false;

    private static Object jni_lock = new Object();
    private static long jni_context = 0;
    private Thread tunnelThread = null;
    private ServiceSinkhole.Builder last_builder = null;
    private ParcelFileDescriptor vpn = null;

    private ReentrantReadWriteLock lock = new ReentrantReadWriteLock(true);

    private volatile Looper commandLooper;
    private volatile CommandHandler commandHandler;

    public static final String EXTRA_COMMAND = "Command";
    private static final String EXTRA_REASON = "Reason";
    public static final String EXTRA_BUNDLE = "Bundle";


    // To hold proxy related details like IP, Port, Authentication, Whitelisted Domains
    public String mftProxyIP;
    public int mftProxyPort;
    public String mftProxyAuth;
    public ArrayList<String> mftDomains;
    public JSONArray ipDomains = new JSONArray();

    public boolean shouldReloadOnNetworkChange; // to avoid reloading vpn service when onAvailable and onLinkPropertiesChanged gets triggered immediately after onCreate

    public static boolean shouldUseNetworkDNS = false; // for handling Static and Dynamic DNS setting

    public enum Command {run, start, reload, stop, stats, set, householding, update}

    private static final String ACTION_HOUSE_HOLDING = "eu.faircode.netguard.HOUSE_HOLDING";

    private native long jni_init(int sdk);

    private native void jni_start(long context, int loglevel);

    private native void jni_run(long context, int tun, boolean fwd53, int rcode);

    private native void jni_stop(long context);

    private native void jni_clear(long context);

    private native int jni_get_mtu();

    private native int[] jni_get_stats(long context);

    private native void jni_done(long context);

    private native void jni_proxy_details(String proxyIP, int proxyPort, String mftAuth);

    private final class CommandHandler extends Handler {
        public int queue = 0;

        public CommandHandler(Looper looper) {
            super(looper);
        }

        public void queue(Intent intent) {
            synchronized (this) {
                queue++;
            }
            Command cmd = (Command) intent.getSerializableExtra(EXTRA_COMMAND);
            Message msg = commandHandler.obtainMessage();
            msg.obj = intent;
            msg.what = cmd.ordinal();
            commandHandler.sendMessage(msg);
        }

        @Override
        public void handleMessage(Message msg) {
            try {
                synchronized (ServiceSinkhole.this) {
                    handleIntent((Intent) msg.obj);
                }
            } catch (Throwable ex) {
                Log.e(TAG, ex.toString() + "\n" + Log.getStackTraceString(ex));
            } finally {
                synchronized (this) {
                    queue--;
                }
            }
        }

        // To handle commands sent from other class
        private void handleIntent(Intent intent) {
            final SharedPreferences prefs = PreferenceManager.getDefaultSharedPreferences(ServiceSinkhole.this);

            Command cmd = (Command) intent.getSerializableExtra(EXTRA_COMMAND);
            String reason = intent.getStringExtra(EXTRA_REASON);
            Log.i(TAG, "Executing intent=" + intent + " command=" + cmd + " reason=" + reason +
                    " vpn=" + (vpn != null) + " user=" + (Process.myUid() / 100000));

            try {
                switch (cmd) {
                    case run:
                        break;

                    case start:
                        start();
                        break;

                    case reload:
                        reload();
                        break;

                    case stop:
                        stop();
                        break;

                    case householding:
                        householding(intent);
                        break;

                    case update:
                        updateDetails(intent);
                        break;

                    default:
                        Log.e(TAG, "Unknown command=" + cmd);
                }

                // Request garbage collection
                System.gc();
            } catch (Throwable ex) {
                Log.e(TAG, "catch of handle intent: " + ex.toString() + "\n" + Log.getStackTraceString(ex));

                if (cmd == Command.start || cmd == Command.reload) {
                    if (VpnService.prepare(ServiceSinkhole.this) == null) {
//                        Log.w(TAG, "VPN prepared connected=" + last_connected);
//                        if (last_connected && !(ex instanceof StartFailedException)) {
//                            showErrorNotification(ex.toString());
//                        }
                        // Retried on connectivity change
                    } else {
//                        showErrorNotification(ex.toString());

                        // Disable firewall
                        if (!(ex instanceof StartFailedException)) {
                            prefs.edit().putBoolean("enabled", false).apply();
                        }
                    }
                }
            }
        }

        // to start the VPN service
        private void start() {
            if (vpn == null) {

                last_builder = getBuilder();
                vpn = startVPN(last_builder);
                if (vpn == null)
                    throw new StartFailedException(getString((R.string.msg_start_failed)));

                startNative(vpn);
            }
        }

        // to reload the VPN service with updated details
        private void reload() {

            SharedPreferences prefs = PreferenceManager.getDefaultSharedPreferences(ServiceSinkhole.this);

            ServiceSinkhole.Builder builder = getBuilder();

            if (Build.VERSION.SDK_INT < Build.VERSION_CODES.LOLLIPOP_MR1) {
                last_builder = builder;
                Log.i(TAG, "Legacy restart");

                if (vpn != null) {
                    stopNative(vpn);
                    stopVPN(vpn);
                    vpn = null;
                    try {
                        Thread.sleep(500);
                    } catch (InterruptedException ignored) {
                    }
                }
                vpn = startVPN(last_builder);

            } else {
                // removed filter preference condition from below if
                if (vpn != null && builder.equals(last_builder)) {
                    Log.i(TAG, "Native restart");
                    stopNative(vpn);

                } else {
                    last_builder = builder;

                    boolean handover = prefs.getBoolean("handover", false);
                    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R)
                        handover = false;
                    Log.i(TAG, "VPN restart handover=" + handover);

                    if (handover) {
                        // Attempt seamless handover
                        ParcelFileDescriptor prev = vpn;
                        vpn = startVPN(builder);

                        if (prev != null && vpn == null) {
                            Log.w(TAG, "Handover failed");
                            stopNative(prev);
                            stopVPN(prev);
                            prev = null;
                            try {
                                Thread.sleep(3000);
                            } catch (InterruptedException ignored) {
                            }
                            vpn = startVPN(last_builder);
                            if (vpn == null)
                                throw new IllegalStateException("Handover failed");
                        }

                        if (prev != null) {
                            stopNative(prev);
                            stopVPN(prev);
                        }
                    } else {
                        if (vpn != null) {
                            stopNative(vpn);
                            stopVPN(vpn);
                        }

                        vpn = startVPN(builder);
                    }
                }
            }

            if (vpn == null)
                throw new StartFailedException(getString((R.string.msg_start_failed)));

            startNative(vpn);
        }

        // to stop the VPN service
        private void stop() {
            if (vpn != null) {
                stopNative(vpn);
                stopVPN(vpn);
                vpn = null;
                unprepare();
            }
            stopSelf();
        }

        private void householding(Intent intent) {
            // Clear expired DNS records
//            DatabaseHelper.getInstance(ServiceSinkhole.this).cleanupDns();
        }

        // To update the proxy related details for ongoing VPN connection
        private void updateDetails(Intent intent) {
//            System.out.println("update details called: " + vpn);

            Bundle args = intent.getBundleExtra(EXTRA_BUNDLE);
            mftProxyIP = args.getString("proxyIP");
            mftProxyPort = args.getInt("proxyPort");
            mftProxyAuth = args.getString("proxyAuth");
            mftDomains = args.getStringArrayList("whitelistedDomains");

            if (vpn != null) {
                if (mftProxyIP != null) {
                    // to send this details to native c code
                    jni_proxy_details(mftProxyIP, mftProxyPort, mftProxyAuth);
                }
            }
        }

        private class StartFailedException extends IllegalStateException {
            public StartFailedException(String msg) {
                super(msg);
            }
        }
    }

    // get DNS addresses which needs to be set in VPN
    public static List<InetAddress> getDns(Context context) {
        List<InetAddress> listDns = new ArrayList<>();
        // if Dynamic option is selected for DNS settings then fetch dns from network and use it
        if (shouldUseNetworkDNS) {
            List<String> sysDns = Util.getDefaultDNS(context);

            boolean ip6 = true;

            if (listDns.size() == 2)
                return listDns;

            for (String def_dns : sysDns)
                try {
                    InetAddress ddns = InetAddress.getByName(def_dns);
                    if (!listDns.contains(ddns) &&
                            !(ddns.isLoopbackAddress() || ddns.isAnyLocalAddress()) &&
                            (ip6 || ddns instanceof Inet4Address))
                        listDns.add(ddns);
                } catch (Throwable ex) {
                    Log.e(TAG, ex.toString() + "\n" + Log.getStackTraceString(ex));
                }

            int count = listDns.size();

            // Always set DNS servers
            if (listDns.size() == 0 || listDns.size() < count)
                try {
                    listDns.add(InetAddress.getByName("8.8.8.8"));
                    listDns.add(InetAddress.getByName("8.8.4.4"));
                    if (ip6) {
                        listDns.add(InetAddress.getByName("2001:4860:4860::8888"));
                        listDns.add(InetAddress.getByName("2001:4860:4860::8844"));
                    }
                } catch (Throwable ex) {
                    Log.e(TAG, ex.toString() + "\n" + Log.getStackTraceString(ex));
                }
        } else {
            // if Static DNS option is selected whiich is default then set google and cloudflare dns
            try {
                // set google and cloudflare dns
                listDns.add(InetAddress.getByName("8.8.8.8"));
                listDns.add(InetAddress.getByName("1.1.1.1"));
                listDns.add(InetAddress.getByName("8.8.4.4"));
                listDns.add(InetAddress.getByName("1.0.0.1"));
            } catch (Throwable ex) {
                Log.e(TAG, ex.toString() + "\n" + Log.getStackTraceString(ex));
            }
        }


        Log.i(TAG, "Get DNS=" + TextUtils.join(",", listDns));

        return listDns;
    }

    @TargetApi(Build.VERSION_CODES.LOLLIPOP)
    private ParcelFileDescriptor startVPN(Builder builder) throws SecurityException {
        try {
            ParcelFileDescriptor pfd = builder.establish();

            if (shouldUseNetworkDNS) {
                // Set underlying network
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                    ConnectivityManager cm = (ConnectivityManager) getSystemService(CONNECTIVITY_SERVICE);
                    Network active = (cm == null ? null : cm.getActiveNetwork());
                    if (active != null) {
                        Log.i(TAG, "Setting underlying network=" + cm.getNetworkInfo(active));
                        setUnderlyingNetworks(new Network[]{active});
                    }
                }
            }

            return pfd;
        } catch (SecurityException ex) {
            throw ex;
        } catch (Throwable ex) {
            Log.e(TAG, ex.toString() + "\n" + Log.getStackTraceString(ex));
            return null;
        }
    }

    // create and get Builder for VPN
    private Builder getBuilder() {
        boolean ip6 = true;

        // Build VPN service
        Builder builder = new Builder();
        builder.setSession(getString(R.string.app_name));

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q)
            builder.setMetered(Util.isMeteredNetwork(this));

        // VPN address
        String vpn4 = "10.1.10.1";
        Log.i(TAG, "Using VPN4=" + vpn4);
        builder.addAddress(vpn4, 32);

        if (ip6) {
            String vpn6 = "fd00:1:fd00:1:fd00:1:fd00:1";
            Log.i(TAG, "Using VPN6=" + vpn6);
            builder.addAddress(vpn6, 128);
        }

        // removed filter preference condition from below if
        // DNS address
        for (InetAddress dns : getDns(ServiceSinkhole.this)) {
            if (ip6 || dns instanceof Inet4Address) {
                Log.i(TAG, "Using DNS=" + dns);
                builder.addDnsServer(dns);
            }
        }

        // Subnet routing
        builder.addRoute("0.0.0.0", 0);

        Log.i(TAG, "IPv6=" + ip6);
        if (ip6)
            builder.addRoute("2000::", 3); // unicast

        // MTU
        int mtu = jni_get_mtu();
        Log.i(TAG, "MTU=" + mtu);
        builder.setMtu(mtu);

        // Add list of allowed applications
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.LOLLIPOP) {
            try {
                // Only allow MyLOFT application through VPN
                builder.addAllowedApplication(getPackageName());
//                builder.addAllowedApplication("com.android.chrome");
            } catch (PackageManager.NameNotFoundException ex) {
                Log.e(TAG, ex.toString() + "\n" + Log.getStackTraceString(ex));
            }
        }

        // Build configure intent
        Intent configure = new Intent(this, MainActivity.class);
        PendingIntent pi = PendingIntent.getActivity(this, 0, configure, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        builder.setConfigureIntent(pi);

        return builder;
    }

    // call native c methods to start VPN tunnel
    private void startNative(final ParcelFileDescriptor vpn) {
        SharedPreferences prefs = PreferenceManager.getDefaultSharedPreferences(ServiceSinkhole.this);

        Log.i(TAG, "Start native code");

//        System.out.println("MFT proxy IP: " + mftProxyIP);

        // prepare rules

        // removed filter preference condition from below if

        int prio = Integer.parseInt(prefs.getString("loglevel", Integer.toString(Log.WARN)));
//            int prio = Integer.parseInt(prefs.getString("loglevel", Integer.toString(Log.DEBUG)));
        final int rcode = Integer.parseInt(prefs.getString("rcode", "3"));

        if (mftProxyIP != null) {
            // to send proxy details to native c code
            jni_proxy_details(mftProxyIP, mftProxyPort, mftProxyAuth);
        }

        if (tunnelThread == null) {
            // prepare native tunnel
            Log.i(TAG, "Starting tunnel thread context=" + jni_context);
            jni_start(jni_context, prio);

            tunnelThread = new Thread(new Runnable() {
                @Override
                public void run() {
                    // start native tunnel
                    Log.i(TAG, "Running tunnel context=" + jni_context);
                    jni_run(jni_context, vpn.getFd(), false, rcode);
                    Log.i(TAG, "Tunnel exited");
                    tunnelThread = null;
                }
            });
            //tunnelThread.setPriority(Thread.MAX_PRIORITY);
            tunnelThread.start();

            sendMessageToVPNModule();
            Log.i(TAG, "Started tunnel thread");
        }
    }

    // call native c methods to stop VPN tunnel
    private void stopNative(ParcelFileDescriptor vpn) {
        Log.i(TAG, "Stop native");

        if (tunnelThread != null) {
            Log.i(TAG, "Stopping tunnel thread");

            // stop native tunnel
            jni_stop(jni_context);

            Thread thread = tunnelThread;
            while (thread != null && thread.isAlive()) {
                try {
                    Log.i(TAG, "Joining tunnel thread context=" + jni_context);
                    thread.join();
                } catch (InterruptedException ignored) {
                    Log.i(TAG, "Joined tunnel interrupted");
                }
                thread = tunnelThread;
            }
            tunnelThread = null;

            jni_clear(jni_context);

            Log.i(TAG, "Stopped tunnel thread");
        }
    }

    // to send message to VPNModule that vpn is connected
    private void sendMessageToVPNModule() {
        // System.out.println("send message to VPN module");
        Intent intent = new Intent("vpn-connection-event");
        intent.putExtra("isConnected", true);
        LocalBroadcastManager.getInstance(ServiceSinkhole.this).sendBroadcast(intent);
    }

    private void unprepare() {

    }

    private void stopVPN(ParcelFileDescriptor pfd) {
        Log.i(TAG, "Stopping");
        try {
            pfd.close();
        } catch (IOException ex) {
            Log.e(TAG, ex.toString() + "\n" + Log.getStackTraceString(ex));
        }
    }

    // Called from native code
    private void nativeExit(String reason) {
        Log.w(TAG, "Native exit reason=" + reason);
        if (reason != null) {
//            showErrorNotification(reason);

            SharedPreferences prefs = PreferenceManager.getDefaultSharedPreferences(this);
            prefs.edit().putBoolean("enabled", false).apply();
        }
    }

    // Called from native code
    private void nativeError(int error, String message) {
        Log.w(TAG, "Native error " + error + ": " + message);
//        showErrorNotification(message);
    }

    // Called from native code when DNS gets resolved for IP
    private void dnsResolved(ResourceRecord rr) {
        // TODO : save domain and ip mapping for whitelisted domains
//        if (DatabaseHelper.getInstance(ServiceSinkhole.this).insertDns(rr)) {
//            Log.i(TAG, "New IP " + rr);
//        }
        boolean isInList = isInWhitelistedDomain(rr.QName);
//        System.out.println("is In whitelisted domain: " + rr.QName + ": " + isInList);
        // if received domain name is in whitelisted domain then we add it our IP domain mapping
        if (isInList) {
            try {
                JSONObject jsonObject = new JSONObject();
                jsonObject.put("ipAddress", rr.Resource);
                jsonObject.put("domain", rr.QName);
                ipDomains.put(jsonObject);
            } catch (JSONException e) {
                e.printStackTrace();
            }
        }
    }

    // Called from native code to check whether given IP address should be proxied or not
    private boolean shouldProxyThisIP(String ipAddress) {
//        System.out.println("should proxy this ip: " + ipAddress);
        boolean shouldProxy = false;
        try {
            ArrayList<String> domainsForIP = new ArrayList<String>();

            for (int i = 0; i < ipDomains.length(); i++) {
                String singleIP = ipDomains.getJSONObject(i).getString("ipAddress");
                if (singleIP.equals(ipAddress)) {
                    domainsForIP.add(ipDomains.getJSONObject(i).getString("domain"));
                }
            }

            for (int j = 0; j < domainsForIP.size(); j++) {
                shouldProxy = isInWhitelistedDomain(domainsForIP.get(j));
                if (shouldProxy) {
//                    System.out.println("Domain name proxy: " + domainsForIP.get(j));
                    break;
                }
            }

            return shouldProxy;
        } catch (JSONException e) {
            e.printStackTrace();
            return shouldProxy;
        }
    }

    // Called from native code to get proxy authentication detail
    private String getMFTProxyAuth() {
        return mftProxyAuth;
    }

    // Called from native code to get IP and domain mapping
    private IPDomain getIPDomainMapping(String ipAddress) {
//        System.out.println("get IP Domain Mapping: " + ipAddress);
        boolean shouldProxy = false;
        String domainName = null;
        try {
            ArrayList<String> domainsForIP = new ArrayList<String>();

            for (int i = 0; i < ipDomains.length(); i++) {
                String singleIP = ipDomains.getJSONObject(i).getString("ipAddress");
                if (singleIP.equals(ipAddress)) {
                    domainsForIP.add(ipDomains.getJSONObject(i).getString("domain"));
                }
            }

            for (int j = 0; j < domainsForIP.size(); j++) {
                shouldProxy = isInWhitelistedDomain(domainsForIP.get(j));
                if (shouldProxy) {
                    domainName = domainsForIP.get(j);
//                    System.out.println("Found domain name: " + domainName);
                    break;
                }
            }

            IPDomain ipDomain = new IPDomain(ipAddress, domainName, shouldProxy);
            return ipDomain;
        } catch (JSONException e) {
            e.printStackTrace();
            IPDomain ipDomain = new IPDomain();
            return ipDomain;
        }
    }

    private boolean isInWhitelistedDomain(String domainName) {
        boolean isInList = false;
        for (int i = 0; i < mftDomains.size(); i++) {
            if (!mftDomains.get(i).equals("") && domainName.contains(mftDomains.get(i))) {
                isInList = true;
                break;
            }
        }
        return isInList;
    }

    // Called from native code
    @TargetApi(Build.VERSION_CODES.Q)
    private int getUidQ(int version, int protocol, String saddr, int sport, String daddr, int dport) {
        if (protocol != 6 /* TCP */ && protocol != 17 /* UDP */)
            return Process.INVALID_UID;

        ConnectivityManager cm = (ConnectivityManager) getSystemService(CONNECTIVITY_SERVICE);
        if (cm == null)
            return Process.INVALID_UID;

        InetSocketAddress local = new InetSocketAddress(saddr, sport);
        InetSocketAddress remote = new InetSocketAddress(daddr, dport);

        Log.i(TAG, "Get uid local=" + local + " remote=" + remote);
        int uid = cm.getConnectionOwnerUid(protocol, local, remote);
        Log.i(TAG, "Get uid=" + uid);
        return uid;
    }

    private BroadcastReceiver connectivityChangedReceiver = new BroadcastReceiver() {
        @Override
        public void onReceive(Context context, Intent intent) {
            // Filter VPN connectivity changes
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.JELLY_BEAN_MR1) {
                int networkType = intent.getIntExtra(ConnectivityManager.EXTRA_NETWORK_TYPE, ConnectivityManager.TYPE_DUMMY);
                if (networkType == ConnectivityManager.TYPE_VPN)
                    return;
            }

            // Reload rules
            Log.i(TAG, "Received " + intent);
            Util.logExtras(intent);
            reload("connectivity changed", ServiceSinkhole.this);
        }
    };

    ConnectivityManager.NetworkCallback networkMonitorCallback = new ConnectivityManager.NetworkCallback() {
        private String TAG = "NetGuard.Monitor";

        private Map<Network, Long> validated = new HashMap<>();

        // https://android.googlesource.com/platform/frameworks/base/+/master/services/core/java/com/android/server/connectivity/NetworkMonitor.java

        @Override
        public void onAvailable(Network network) {
            ConnectivityManager cm = (ConnectivityManager) getSystemService(Context.CONNECTIVITY_SERVICE);
            NetworkInfo ni = cm.getNetworkInfo(network);
            NetworkCapabilities capabilities = cm.getNetworkCapabilities(network);
            Log.i(TAG, "Available network " + network + " " + ni);
            Log.i(TAG, "Capabilities=" + capabilities);
            checkConnectivity(network, ni, capabilities);
        }

        @Override
        public void onCapabilitiesChanged(Network network, NetworkCapabilities capabilities) {
            ConnectivityManager cm = (ConnectivityManager) getSystemService(Context.CONNECTIVITY_SERVICE);
            NetworkInfo ni = cm.getNetworkInfo(network);
            Log.i(TAG, "New capabilities network " + network + " " + ni);
            Log.i(TAG, "Capabilities=" + capabilities);
            checkConnectivity(network, ni, capabilities);
        }

        @Override
        public void onLosing(Network network, int maxMsToLive) {
            ConnectivityManager cm = (ConnectivityManager) getSystemService(Context.CONNECTIVITY_SERVICE);
            NetworkInfo ni = cm.getNetworkInfo(network);
            Log.i(TAG, "Losing network " + network + " within " + maxMsToLive + " ms " + ni);
        }

        @Override
        public void onLost(Network network) {
            ConnectivityManager cm = (ConnectivityManager) getSystemService(Context.CONNECTIVITY_SERVICE);
            NetworkInfo ni = cm.getNetworkInfo(network);
            Log.i(TAG, "Lost network " + network + " " + ni);

            synchronized (validated) {
                validated.remove(network);
            }
        }

        @Override
        public void onUnavailable() {
            Log.i(TAG, "No networks available");
        }

        private void checkConnectivity(Network network, NetworkInfo ni, NetworkCapabilities capabilities) {
            if (ni != null && capabilities != null &&
                    ni.getDetailedState() != NetworkInfo.DetailedState.SUSPENDED &&
                    ni.getDetailedState() != NetworkInfo.DetailedState.BLOCKED &&
                    ni.getDetailedState() != NetworkInfo.DetailedState.DISCONNECTED &&
                    capabilities.hasCapability(NetworkCapabilities.NET_CAPABILITY_NOT_VPN) &&
                    !capabilities.hasCapability(NetworkCapabilities.NET_CAPABILITY_VALIDATED)) {

                synchronized (validated) {
                    if (validated.containsKey(network) &&
                            validated.get(network) + 20 * 1000 > new Date().getTime()) {
                        Log.i(TAG, "Already validated " + network + " " + ni);
                        return;
                    }
                }

                SharedPreferences prefs = PreferenceManager.getDefaultSharedPreferences(ServiceSinkhole.this);
                String host = prefs.getString("validate", "www.google.com");
                Log.i(TAG, "Validating " + network + " " + ni + " host=" + host);

                Socket socket = null;
                try {
                    socket = network.getSocketFactory().createSocket();
                    socket.connect(new InetSocketAddress(host, 443), 10000);
                    Log.i(TAG, "Validated " + network + " " + ni + " host=" + host);
                    synchronized (validated) {
                        validated.put(network, new Date().getTime());
                    }
                    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                        ConnectivityManager cm = (ConnectivityManager) getSystemService(Context.CONNECTIVITY_SERVICE);
                        cm.reportNetworkConnectivity(network, true);
                        Log.i(TAG, "Reported " + network + " " + ni);
                    }
                } catch (IOException ex) {
                    Log.e(TAG, ex.toString());
                    Log.i(TAG, "No connectivity " + network + " " + ni);
                } finally {
                    if (socket != null)
                        try {
                            socket.close();
                        } catch (IOException ex) {
                            Log.e(TAG, ex.toString() + "\n" + Log.getStackTraceString(ex));
                        }
                }
            }
        }
    };


    @Override
    public void onCreate() {
        Log.i(TAG, "Create version=");

        //TODO: should we keep this here or on the react native side?
        // String manufacturer = Build.MANUFACTURER;
        // String model = Build.MODEL;
        // if (model.contains("Redmi Y2")) {
        //     shouldUseNetworkDNS = true;
        // }

        if (shouldUseNetworkDNS) {
            shouldReloadOnNetworkChange = false;

            new Handler().postDelayed(new Runnable() {
                @Override
                public void run() {
                    shouldReloadOnNetworkChange = true;
                }
            }, 3000);
        }


        if (jni_context != 0) {
            Log.w(TAG, "Create with context=" + jni_context);
            jni_stop(jni_context);
            synchronized (jni_lock) {
                jni_done(jni_context);
                jni_context = 0;
            }
        }

        // Native init
        jni_context = jni_init(Build.VERSION.SDK_INT);
        Log.i(TAG, "Created context=" + jni_context);

        super.onCreate();

        HandlerThread commandThread = new HandlerThread(getString(R.string.app_name) + " command", Process.THREAD_PRIORITY_FOREGROUND);
        commandThread.start();

        commandLooper = commandThread.getLooper();

        commandHandler = new CommandHandler(commandLooper);

        if (shouldUseNetworkDNS) {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M)
                try {
                    listenNetworkChanges();
                } catch (Throwable ex) {
                    Log.w(TAG, ex.toString() + "\n" + Log.getStackTraceString(ex));
                    listenConnectivityChanges();
                }
            else
                listenConnectivityChanges();

            // Monitor networks
            ConnectivityManager cm = (ConnectivityManager) getSystemService(Context.CONNECTIVITY_SERVICE);
            cm.registerNetworkCallback(
                    new NetworkRequest.Builder()
                            .addCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET).build(),
                    networkMonitorCallback);
        }
    }

    @TargetApi(Build.VERSION_CODES.LOLLIPOP)
    private void listenNetworkChanges() {
        // Listen for network changes
        Log.i(TAG, "Starting listening to network changes");
        ConnectivityManager cm = (ConnectivityManager) getSystemService(Context.CONNECTIVITY_SERVICE);
        NetworkRequest.Builder builder = new NetworkRequest.Builder();
        builder.addCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET);
        builder.addCapability(NetworkCapabilities.NET_CAPABILITY_VALIDATED);

        ConnectivityManager.NetworkCallback nc = new ConnectivityManager.NetworkCallback() {
            private Boolean last_connected = null;
            private List<InetAddress> last_dns = null;

            @Override
            public void onAvailable(Network network) {
                Log.i(TAG, "Available network=" + network);
                last_connected = Util.isConnected(ServiceSinkhole.this);
                if (shouldReloadOnNetworkChange)
                    reload("network available", ServiceSinkhole.this);
            }

            @Override
            public void onLinkPropertiesChanged(Network network, LinkProperties linkProperties) {
                Log.i(TAG, "Changed properties=" + network + " props=" + linkProperties);

                // Make sure the right DNS servers are being used
                List<InetAddress> dns = linkProperties.getDnsServers();
                SharedPreferences prefs = PreferenceManager.getDefaultSharedPreferences(ServiceSinkhole.this);
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O
                        ? !same(last_dns, dns)
                        : prefs.getBoolean("reload_onconnectivity", false)) {
                    Log.i(TAG, "Changed link properties=" + linkProperties +
                            "DNS cur=" + TextUtils.join(",", dns) +
                            "DNS prv=" + (last_dns == null ? null : TextUtils.join(",", last_dns)));
                    last_dns = dns;
                    if (shouldReloadOnNetworkChange)
                        reload("link properties changed", ServiceSinkhole.this);
                }
            }

            @Override
            public void onCapabilitiesChanged(Network network, NetworkCapabilities networkCapabilities) {
                Log.i(TAG, "Changed capabilities=" + network + " caps=" + networkCapabilities);

                boolean connected = Util.isConnected(ServiceSinkhole.this);
                String generation = Util.getNetworkGeneration(ServiceSinkhole.this);
                Log.i(TAG, "Connected=" + connected + "/" + last_connected);

                if (last_connected != null && !last_connected.equals(connected))
                    reload("Connected state changed", ServiceSinkhole.this);


                last_connected = connected;
            }

            @Override
            public void onLost(Network network) {
                Log.i(TAG, "Lost network=" + network);
                last_connected = Util.isConnected(ServiceSinkhole.this);
                reload("network lost", ServiceSinkhole.this);
            }

            boolean same(List<InetAddress> last, List<InetAddress> current) {
                if (last == null || current == null)
                    return false;
                if (last == null || last.size() != current.size())
                    return false;

                for (int i = 0; i < current.size(); i++)
                    if (!last.get(i).equals(current.get(i)))
                        return false;

                return true;
            }
        };
        cm.registerNetworkCallback(builder.build(), nc);
        networkCallback = nc;
    }

    private void listenConnectivityChanges() {
        // Listen for connectivity updates
        Log.i(TAG, "Starting listening to connectivity changes");
        IntentFilter ifConnectivity = new IntentFilter();
        ifConnectivity.addAction(ConnectivityManager.CONNECTIVITY_ACTION);
        registerReceiver(connectivityChangedReceiver, ifConnectivity);
        registeredConnectivityChanged = true;
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        Log.i(TAG, "Received " + intent);
        Util.logExtras(intent);

        // Get state
        SharedPreferences prefs = PreferenceManager.getDefaultSharedPreferences(this);
        boolean enabled = prefs.getBoolean("enabled", false);

        // Handle service restart
        if (intent == null) {
            Log.i(TAG, "Restart");

            // Recreate intent
            intent = new Intent(this, ServiceSinkhole.class);
            intent.putExtra(EXTRA_COMMAND, enabled ? Command.start : Command.stop);
        }

        if (ACTION_HOUSE_HOLDING.equals(intent.getAction()))
            intent.putExtra(EXTRA_COMMAND, Command.householding);

        Command cmd = (Command) intent.getSerializableExtra(EXTRA_COMMAND);
        if (cmd == null)
            intent.putExtra(EXTRA_COMMAND, enabled ? Command.start : Command.stop);
        String reason = intent.getStringExtra(EXTRA_REASON);
        Log.i(TAG, "Start intent=" + intent + " command=" + cmd + " reason=" + reason +
                " vpn=" + (vpn != null) + " user=" + (Process.myUid() / 100000));

        commandHandler.queue(intent);

        return START_STICKY;
    }

    @Override
    public void onRevoke() {
        Log.i(TAG, "Revoke");

        // Disable firewall (will result in stop command)
        SharedPreferences prefs = PreferenceManager.getDefaultSharedPreferences(this);
        prefs.edit().putBoolean("enabled", false).apply();

        super.onRevoke();
    }

    @Override
    public void onDestroy() {
        synchronized (this) {
            Log.i(TAG, "Destroy");
            commandLooper.quit();

            for (Command command : Command.values())
                commandHandler.removeMessages(command.ordinal());

            if (shouldUseNetworkDNS) {
                // Register in onCreate
                if (networkCallback != null) {
                    unlistenNetworkChanges();
                    networkCallback = null;
                }
                if (registeredConnectivityChanged) {
                    unregisterReceiver(connectivityChangedReceiver);
                    registeredConnectivityChanged = false;
                }

                try {
                    ConnectivityManager cm = (ConnectivityManager) getSystemService(Context.CONNECTIVITY_SERVICE);
                    cm.unregisterNetworkCallback(networkMonitorCallback);
                } catch (Exception e) {
                    e.printStackTrace();
                }
            }


            try {
                if (vpn != null) {
                    stopNative(vpn);
                    stopVPN(vpn);
                    vpn = null;
                    unprepare();
                }
            } catch (Throwable ex) {
                Log.e(TAG, ex.toString() + "\n" + Log.getStackTraceString(ex));
            }

            Log.i(TAG, "Destroy context=" + jni_context);
            synchronized (jni_lock) {
                jni_done(jni_context);
                jni_context = 0;
            }
        }

        super.onDestroy();
    }

    @TargetApi(Build.VERSION_CODES.LOLLIPOP)
    private void unlistenNetworkChanges() {
        ConnectivityManager cm = (ConnectivityManager) getSystemService(Context.CONNECTIVITY_SERVICE);
        cm.unregisterNetworkCallback((ConnectivityManager.NetworkCallback) networkCallback);
    }

    private class Builder extends VpnService.Builder {
        private NetworkInfo networkInfo;
        private int mtu;
        private List<String> listAddress = new ArrayList<>();
        private List<String> listRoute = new ArrayList<>();
        private List<InetAddress> listDns = new ArrayList<>();
        private List<String> listDisallowed = new ArrayList<>();

        private Builder() {
            super();
            ConnectivityManager cm = (ConnectivityManager) getSystemService(Context.CONNECTIVITY_SERVICE);
            networkInfo = cm.getActiveNetworkInfo();
        }

        @Override
        public VpnService.Builder setMtu(int mtu) {
            this.mtu = mtu;
            super.setMtu(mtu);
            return this;
        }

        @Override
        public Builder addAddress(String address, int prefixLength) {
            listAddress.add(address + "/" + prefixLength);
            super.addAddress(address, prefixLength);
            return this;
        }

        @Override
        public Builder addRoute(String address, int prefixLength) {
            listRoute.add(address + "/" + prefixLength);
            super.addRoute(address, prefixLength);
            return this;
        }

        @Override
        public Builder addRoute(InetAddress address, int prefixLength) {
            listRoute.add(address.getHostAddress() + "/" + prefixLength);
            super.addRoute(address, prefixLength);
            return this;
        }

        @Override
        public Builder addDnsServer(InetAddress address) {
            listDns.add(address);
            super.addDnsServer(address);
            return this;
        }

        @Override
        public Builder addDisallowedApplication(String packageName) throws PackageManager.NameNotFoundException {
            listDisallowed.add(packageName);
            super.addDisallowedApplication(packageName);
            return this;
        }

        @Override
        public boolean equals(Object obj) {
            Builder other = (Builder) obj;

            if (other == null)
                return false;

            if (this.networkInfo == null || other.networkInfo == null ||
                    this.networkInfo.getType() != other.networkInfo.getType())
                return false;

            if (this.mtu != other.mtu)
                return false;

            if (this.listAddress.size() != other.listAddress.size())
                return false;

            if (this.listRoute.size() != other.listRoute.size())
                return false;

            if (this.listDns.size() != other.listDns.size())
                return false;

            if (this.listDisallowed.size() != other.listDisallowed.size())
                return false;

            for (String address : this.listAddress)
                if (!other.listAddress.contains(address))
                    return false;

            for (String route : this.listRoute)
                if (!other.listRoute.contains(route))
                    return false;

            for (InetAddress dns : this.listDns)
                if (!other.listDns.contains(dns))
                    return false;

            for (String pkg : this.listDisallowed)
                if (!other.listDisallowed.contains(pkg))
                    return false;

            return true;
        }
    }


    public static void run(String reason, Context context) {
        Intent intent = new Intent(context, ServiceSinkhole.class);
        intent.putExtra(EXTRA_COMMAND, Command.run);
        intent.putExtra(EXTRA_REASON, reason);
        try {
            context.startService(intent);
        } catch (IllegalStateException e) {
            e.printStackTrace();
        }
    }

    // this can be called from other classes to start VPN service e.g: called from VPNModule
    public static void start(String reason, Context context) {
//        System.out.println("ServiceSinkHole start");
        SharedPreferences prefs = PreferenceManager.getDefaultSharedPreferences(context);
        prefs.edit().putBoolean("enabled", true).apply();
        Intent intent = new Intent(context, ServiceSinkhole.class);
        intent.putExtra(EXTRA_COMMAND, Command.start);
        intent.putExtra(EXTRA_REASON, reason);
        try {
            context.startService(intent);
        } catch (IllegalStateException e) {
            e.printStackTrace();
        }
    }

    // this can be called from other classes to reload VPN service
    public static void reload(String reason, Context context) {
        SharedPreferences prefs = PreferenceManager.getDefaultSharedPreferences(context);
        if (prefs.getBoolean("enabled", false)) {
            Intent intent = new Intent(context, ServiceSinkhole.class);
            intent.putExtra(EXTRA_COMMAND, Command.reload);
            intent.putExtra(EXTRA_REASON, reason);
            try {
                context.startService(intent);
            } catch (IllegalStateException e) {
                e.printStackTrace();
            }
        }
    }

    // this can be called from other classes to stop VPN service e.g: called from VPNModule
    public static void stop(String reason, Context context, boolean vpnonly) {
        SharedPreferences prefs = PreferenceManager.getDefaultSharedPreferences(context);
        if (prefs.getBoolean("enabled", false)) {
            Intent intent = new Intent(context, ServiceSinkhole.class);
            intent.putExtra(EXTRA_COMMAND, Command.stop);
            intent.putExtra(EXTRA_REASON, reason);
            try {
                context.startService(intent);
            } catch (IllegalStateException e) {
                e.printStackTrace();
            }
        }
    }

    // this can be called from other classes to update proxy details in VPN service e.g: called from VPNModule
    public static void updateProxyDetails(String proxyIP, int proxyPort, String proxyAuth, ArrayList<String> whitelistedDomains, boolean aShouldUseNetworkDNS, Context context) {
        SharedPreferences prefs = PreferenceManager.getDefaultSharedPreferences(context);
//        System.out.println("Update proxy details called: " + prefs.getBoolean("enabled", false));
        if (prefs.getBoolean("enabled", false)) {
//            System.out.println("Update proxy details: " + proxyIP + ":" + proxyPort);
//            System.out.println("Proxy auth: " + proxyAuth);
//            System.out.println("Proxy domains length: " + whitelistedDomains.size());
            shouldUseNetworkDNS = aShouldUseNetworkDNS;
            Intent intent = new Intent(context, ServiceSinkhole.class);
            intent.putExtra(EXTRA_COMMAND, Command.update);
//        intent.putExtra(EXTRA_REASON, reason);
            Bundle args = new Bundle();
            args.putStringArrayList("whitelistedDomains", whitelistedDomains);
            args.putString("proxyIP", proxyIP);
            args.putInt("proxyPort", proxyPort);
            args.putString("proxyAuth", proxyAuth);
            intent.putExtra(EXTRA_BUNDLE, args);
            try {
                context.startService(intent);
            } catch (IllegalStateException e) {
                e.printStackTrace();
            }
        }

    }
}
