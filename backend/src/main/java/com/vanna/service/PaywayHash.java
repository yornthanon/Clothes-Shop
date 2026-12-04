package com.vanna.service;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.time.ZoneOffset;
import java.time.format.DateTimeFormatter;
import java.util.Base64;

public final class PaywayHash {

    private static final DateTimeFormatter REQ_TIME =
            DateTimeFormatter.ofPattern("yyyyMMddHHmmss").withZone(ZoneOffset.UTC);

    private PaywayHash() {
    }

    public static String utcReqTime() {
        return REQ_TIME.format(Instant.now());
    }

    public static String hmacSha512Base64(String apiKey, String concatenated) {
        try {
            Mac mac = Mac.getInstance("HmacSHA512");
            mac.init(new SecretKeySpec(apiKey.getBytes(StandardCharsets.UTF_8), "HmacSHA512"));
            byte[] digest = mac.doFinal(concatenated.getBytes(StandardCharsets.UTF_8));
            return Base64.getEncoder().encodeToString(digest);
        } catch (Exception e) {
            throw new IllegalStateException("Unable to sign PayWay request", e);
        }
    }

    public static String nz(String value) {
        return value == null ? "" : value;
    }
}
