package com.vanna.config;

import jakarta.annotation.PostConstruct;
import org.springframework.stereotype.Component;

import java.util.Map;

@Component
public class BakongEnvBinder {

    private final BakongProperties props;

    public BakongEnvBinder(BakongProperties props) {
        this.props = props;
    }

    @PostConstruct
    void bind() {
        Map<String, String> env = DotenvFiles.read();
        if (isBlank(props.getToken())) {
            props.setToken(first(env, "BAKONG_TOKEN"));
        }
        if (isBlank(props.getReceiveAccount())) {
            props.setReceiveAccount(first(env, "BAKONG_RECEIVE_ACCOUNT"));
        }
        if (isBlank(props.getBaseUrl())) {
            props.setBaseUrl(first(env, "BAKONG_BASE_URL"));
        }
        if (isBlank(props.getMerchantName()) || "VANNA Store".equals(props.getMerchantName())) {
            String name = first(env, "BAKONG_MERCHANT_NAME");
            if (!isBlank(name)) {
                props.setMerchantName(name);
            }
        }
        if (isBlank(props.getMerchantCity())) {
            String city = first(env, "BAKONG_MERCHANT_CITY");
            if (!isBlank(city)) {
                props.setMerchantCity(city);
            }
        }
        if (isBlank(props.getCurrency())) {
            String currency = first(env, "BAKONG_CURRENCY");
            if (!isBlank(currency)) {
                props.setCurrency(currency);
            }
        }
        if (isBlank(props.getCaBundle())) {
            props.setCaBundle(first(env, "BAKONG_CA_BUNDLE"));
        }
        if (isBlank(props.getNodeBinary()) || "node".equals(props.getNodeBinary())) {
            String node = first(env, "KHQR_NODE_BINARY");
            if (!isBlank(node)) {
                props.setNodeBinary(node);
            }
        }
        String expires = first(env, "BAKONG_EXPIRES_IN");
        if (props.getExpiresIn() <= 0 && !isBlank(expires)) {
            props.setExpiresIn(Integer.parseInt(expires.trim()));
        }
        String rate = first(env, "BAKONG_USD_TO_KHR");
        if (!isBlank(rate)) {
            props.setUsdToKhr(Integer.parseInt(rate.trim()));
        }
    }

    private static String first(Map<String, String> env, String key) {
        String value = env.get(key);
        return value == null ? "" : value;
    }

    private static boolean isBlank(String value) {
        return value == null || value.isBlank();
    }
}
