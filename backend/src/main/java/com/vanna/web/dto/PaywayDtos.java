package com.vanna.web.dto;

import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;
import java.util.LinkedHashMap;
import java.util.Map;

public final class PaywayDtos {

    private PaywayDtos() {
    }

    public record CreateRequest(@NotNull Long orderId) {
    }

    public record CheckoutResponse(
            Long paymentId,
            Long orderId,
            String status,
            String tranId,
            BigDecimal amount,
            String currency,
            String purchaseUrl,
            String checkoutScriptUrl,
            Map<String, String> form
    ) {
    }

    public record StatusResponse(
            String status,
            String paymentStatus,
            String message,
            CheckoutResponse payment
    ) {
    }

    public static Map<String, String> formFields(
            String merchantId,
            String reqTime,
            String tranId,
            String amount,
            String items,
            String shipping,
            String firstname,
            String lastname,
            String email,
            String phone,
            String type,
            String paymentOption,
            String returnUrl,
            String cancelUrl,
            String continueSuccessUrl,
            String currency,
            String lifetime,
            String skipSuccessPage,
            String hash
    ) {
        Map<String, String> form = new LinkedHashMap<>();
        form.put("merchant_id", merchantId);
        form.put("req_time", reqTime);
        form.put("tran_id", tranId);
        form.put("amount", amount);
        form.put("items", items);
        form.put("shipping", shipping);
        form.put("firstname", firstname);
        form.put("lastname", lastname);
        form.put("email", email);
        form.put("phone", phone);
        form.put("type", type);
        form.put("payment_option", paymentOption);
        form.put("return_url", returnUrl);
        form.put("cancel_url", cancelUrl);
        form.put("continue_success_url", continueSuccessUrl);
        form.put("return_deeplink", "");
        form.put("currency", currency);
        form.put("custom_fields", "");
        form.put("return_params", "");
        form.put("payout", "");
        form.put("lifetime", lifetime);
        form.put("additional_params", "");
        form.put("google_pay_token", "");
        form.put("skip_success_page", skipSuccessPage);
        form.put("view_type", "popup");
        form.put("payment_gate", "0");
        form.put("hash", hash);
        return form;
    }
}
