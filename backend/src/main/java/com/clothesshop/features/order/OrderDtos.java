package com.clothesshop.features.order;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

public final class OrderDtos {

    private OrderDtos() {
    }

    public record CheckoutRequest(
            @NotBlank String shippingName,
            @NotBlank String shippingAddress,
            @NotBlank String shippingCity,
            @NotBlank String shippingPostalCode,
            @NotBlank String shippingCountry,
            String paymentMethod
    ) {
    }

    public record AdminOrderItemRequest(
            @NotNull Long variantId,
            @NotNull @Min(1) Integer quantity
    ) {
    }

    public record AdminCreateOrderRequest(
            @NotBlank String customerEmail,
            @NotBlank String shippingName,
            @NotBlank String shippingAddress,
            String shippingCity,
            String shippingPostalCode,
            String shippingCountry,
            OrderStatus status,
            List<AdminOrderItemRequest> items
    ) {
    }

    public record UpdateStatusRequest(@NotNull OrderStatus status) {
    }

    public record OrderItemResponse(
            Long id,
            String productName,
            String size,
            String color,
            int quantity,
            BigDecimal unitPrice
    ) {
    }

    public record OrderResponse(
            Long id,
            OrderStatus status,
            String paymentMethod,
            BigDecimal totalAmount,
            String shippingName,
            String shippingAddress,
            String shippingCity,
            String shippingPostalCode,
            String shippingCountry,
            Instant createdAt,
            String customerEmail,
            List<OrderItemResponse> items
    ) {
    }
}
