package com.clothesshop.features.catalog;

import jakarta.validation.constraints.NotBlank;

public final class CategoryDtos {

    private CategoryDtos() {
    }

    public record CategoryRequest(
            @NotBlank String name,
            String slug,
            String description
    ) {
    }

    public record CategoryResponse(Long id, String name, String slug, String description) {
    }
}
