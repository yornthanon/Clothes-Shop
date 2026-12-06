package com.clothesshop.features.cart;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;
import java.util.List;

public final class CartDtos {

    private CartDtos() {
    }

    public record AddItemRequest(
            @NotNull Long variantId,
            @NotNull @Min(1) Integer quantity
    ) {
    }

    public record UpdateItemRequest(
            @NotNull @Min(1) Integer quantity
    ) {
    }

    public record CartItemResponse(
            Long id,
            Long variantId,
            Long productId,
            String productName,
            String productSlug,
            String imageUrl,
            String size,
            String color,
            BigDecimal unitPrice,
            int quantity,
            BigDecimal lineTotal
    ) {
    }

    public record CartResponse(
            Long id,
            List<CartItemResponse> items,
            BigDecimal totalAmount
    ) {
    }
}
