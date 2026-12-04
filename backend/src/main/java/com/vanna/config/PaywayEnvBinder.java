package com.vanna.config;

import jakarta.annotation.PostConstruct;
import org.springframework.stereotype.Component;

import java.util.Map;

@Component
public class PaywayEnvBinder {

    private final PaywayProperties props;

    public PaywayEnvBinder(PaywayProperties props) {
        this.props = props;
    }

    @PostConstruct
    void bind() {
        Map<String, String> env = DotenvFiles.read();
        if (isBlank(props.getMerchantId())) {
            props.setMerchantId(first(env, "ABA_PAYWAY_MERCHANT_ID"));
        }
        if (isBlank(props.getApiKey())) {
            props.setApiKey(first(env, "ABA_PAYWAY_API_KEY", "ABA_PAYWAY_PUBLIC_KEY", "PAYWAY_PUBLIC_KEY"));
        }
        if (isBlank(props.getBaseUrl()) || props.getBaseUrl().contains("sandbox")) {
            String url = first(env, "ABA_PAYWAY_BASE_URL");
            if (!isBlank(url)) {
                props.setBaseUrl(url);
            }
        }
        String currency = first(env, "ABA_PAYWAY_CURRENCY");
        if (!isBlank(currency)) {
            props.setCurrency(currency);
        }
        String option = first(env, "ABA_PAYWAY_PAYMENT_OPTION");
        if (!isBlank(option)) {
            props.setPaymentOption(option);
        }
        String shop = first(env, "VANNA_SHOP_URL");
        if (!isBlank(shop)) {
            props.setShopUrl(shop);
        }
        String api = first(env, "VANNA_API_PUBLIC_URL");
        if (!isBlank(api)) {
            props.setApiPublicUrl(api);
        }
        String lifetime = first(env, "ABA_PAYWAY_LIFETIME_MINUTES");
        if (!isBlank(lifetime)) {
            props.setLifetimeMinutes(Integer.parseInt(lifetime.trim()));
        }
    }

    private static String first(Map<String, String> env, String... keys) {
        for (String key : keys) {
            String value = env.get(key);
            if (value != null && !value.isBlank()) {
                return value;
            }
        }
        return "";
    }

    private static boolean isBlank(String value) {
        return value == null || value.isBlank();
    }
}
