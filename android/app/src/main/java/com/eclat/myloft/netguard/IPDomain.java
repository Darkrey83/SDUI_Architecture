package com.eclat.myloft.netguard;

public class IPDomain {
    public String ipAddress;
    public String domainName;
    public boolean shouldProxy;

    public IPDomain() {
        this.ipAddress = null;
        this.domainName = null;
        this.shouldProxy = false;
    }

    public IPDomain(String ipAddress, String domainName, boolean shouldProxy) {
        this.ipAddress = ipAddress;
        this.domainName = domainName;
        this.shouldProxy = shouldProxy;
    }
}
