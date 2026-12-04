package com.vanna.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "vanna.bakong")
public class BakongProperties {

    private String baseUrl = "https://api-bakong.nbc.gov.kh";
    private String token = "";
    private String receiveAccount = "";
    private String merchantName = "VANNA Store";
    private String merchantCity = "Phnom Penh";
    private String currency = "KHR";
    private int expiresIn = 300;
    private String webhookSecret = "";
    private boolean verifySsl = true;
    private String caBundle = "";
    private String nodeBinary = "node";
    /** Catalog prices are USD; convert to KHR for Bakong when currency=KHR. */
    private int usdToKhr = 4100;

    public String getBaseUrl() { return baseUrl; }
    public void setBaseUrl(String baseUrl) { this.baseUrl = baseUrl; }
    public String getToken() { return token; }
    public void setToken(String token) { this.token = token; }
    public String getReceiveAccount() { return receiveAccount; }
    public void setReceiveAccount(String receiveAccount) { this.receiveAccount = receiveAccount; }
    public String getMerchantName() { return merchantName; }
    public void setMerchantName(String merchantName) { this.merchantName = merchantName; }
    public String getMerchantCity() { return merchantCity; }
    public void setMerchantCity(String merchantCity) { this.merchantCity = merchantCity; }
    public String getCurrency() { return currency; }
    public void setCurrency(String currency) { this.currency = currency; }
    public int getExpiresIn() { return expiresIn; }
    public void setExpiresIn(int expiresIn) { this.expiresIn = expiresIn; }
    public String getWebhookSecret() { return webhookSecret; }
    public void setWebhookSecret(String webhookSecret) { this.webhookSecret = webhookSecret; }
    public boolean isVerifySsl() { return verifySsl; }
    public void setVerifySsl(boolean verifySsl) { this.verifySsl = verifySsl; }
    public String getCaBundle() { return caBundle; }
    public void setCaBundle(String caBundle) { this.caBundle = caBundle; }
    public String getNodeBinary() { return nodeBinary; }
    public void setNodeBinary(String nodeBinary) { this.nodeBinary = nodeBinary; }
    public int getUsdToKhr() { return usdToKhr; }
    public void setUsdToKhr(int usdToKhr) { this.usdToKhr = usdToKhr; }
}
