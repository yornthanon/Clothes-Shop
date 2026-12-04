package com.vanna.web.dto;

import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;
import java.time.Instant;

public final class BakongDtos {

    private BakongDtos() {
    }

    public record CreateRequest(
            @NotNull Long orderId
    ) {
    }

    public record PaymentResponse(
            Long paymentId,
            String status,
            String billNumber,
            String qrString,
            String md5,
            Instant expiresAt,
            BigDecimal amount,
            String currency,
            Long orderId
    ) {
    }

    public record StatusResponse(
            String status,
            String message,
            PaymentResponse payment
    ) {
    }
}
