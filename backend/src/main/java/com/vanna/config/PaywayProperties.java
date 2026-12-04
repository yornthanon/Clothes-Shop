package com.vanna.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "vanna.payway")
public class PaywayProperties {

    private String baseUrl = "https://checkout-sandbox.payway.com.kh";
    private String merchantId = "";
    private String apiKey = "";
    private String currency = "USD";
    private String paymentOption = "";
    private String shopUrl = "http://localhost:3000";
    private String apiPublicUrl = "http://localhost:8080";
    private int lifetimeMinutes = 30;

    public boolean isConfigured() {
        return merchantId != null && !merchantId.isBlank()
                && apiKey != null && !apiKey.isBlank();
    }

    public String purchaseUrl() {
        return trimSlash(baseUrl) + "/api/payment-gateway/v1/payments/purchase";
    }

    public String checkTransactionUrl() {
        return trimSlash(baseUrl) + "/api/payment-gateway/v1/payments/check-transaction-2";
    }

    private static String trimSlash(String url) {
        if (url == null || url.isBlank()) {
            return "https://checkout-sandbox.payway.com.kh";
        }
        return url.endsWith("/") ? url.substring(0, url.length() - 1) : url;
    }

    public String getBaseUrl() { return baseUrl; }
    public void setBaseUrl(String baseUrl) { this.baseUrl = baseUrl; }
    public String getMerchantId() { return merchantId; }
    public void setMerchantId(String merchantId) { this.merchantId = merchantId; }
    public String getApiKey() { return apiKey; }
    public void setApiKey(String apiKey) { this.apiKey = apiKey; }
    public String getCurrency() { return currency; }
    public void setCurrency(String currency) { this.currency = currency; }
    public String getPaymentOption() { return paymentOption; }
    public void setPaymentOption(String paymentOption) { this.paymentOption = paymentOption; }
    public String getShopUrl() { return shopUrl; }
    public void setShopUrl(String shopUrl) { this.shopUrl = shopUrl; }
    public String getApiPublicUrl() { return apiPublicUrl; }
    public void setApiPublicUrl(String apiPublicUrl) { this.apiPublicUrl = apiPublicUrl; }
    public int getLifetimeMinutes() { return lifetimeMinutes; }
    public void setLifetimeMinutes(int lifetimeMinutes) { this.lifetimeMinutes = lifetimeMinutes; }
}
