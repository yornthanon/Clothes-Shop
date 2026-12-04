package com.vanna.web.dto;

import com.vanna.domain.Gender;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;
import java.util.List;

public final class ProductDtos {

    private ProductDtos() {
    }

    public record VariantRequest(
            @NotBlank String size,
            @NotBlank String color,
            @NotNull Integer stock
    ) {
    }

    public record ProductRequest(
            @NotBlank String name,
            String slug,
            String description,
            @NotNull @DecimalMin("0.0") BigDecimal price,
            String imageUrl,
            @NotNull Gender gender,
            @NotNull Long categoryId,
            boolean featured,
            boolean active,
            List<VariantRequest> variants
    ) {
    }

    public record VariantResponse(Long id, String size, String color, int stock) {
    }

    public record ProductResponse(
            Long id,
            String name,
            String slug,
            String description,
            BigDecimal price,
            String imageUrl,
            Gender gender,
            Long categoryId,
            String categoryName,
            String categorySlug,
            boolean featured,
            boolean active,
            List<VariantResponse> variants
    ) {
    }
}
