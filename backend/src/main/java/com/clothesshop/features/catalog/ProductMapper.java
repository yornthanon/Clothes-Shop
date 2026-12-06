package com.clothesshop.features.catalog;

import java.util.List;

public final class ProductMapper {

    private ProductMapper() {
    }

    public static ProductDtos.ProductResponse toResponse(Product product) {
        List<ProductDtos.VariantResponse> variants = product.getVariants().stream()
                .map(ProductMapper::toVariant)
                .toList();
        return new ProductDtos.ProductResponse(
                product.getId(),
                product.getName(),
                product.getSlug(),
                product.getDescription(),
                product.getPrice(),
                product.getImageUrl(),
                product.getGender(),
                product.getCategory() != null ? product.getCategory().getId() : null,
                product.getCategory() != null ? product.getCategory().getName() : null,
                product.getCategory() != null ? product.getCategory().getSlug() : null,
                product.isFeatured(),
                product.isActive(),
                variants
        );
    }

    private static ProductDtos.VariantResponse toVariant(ProductVariant variant) {
        return new ProductDtos.VariantResponse(
                variant.getId(),
                variant.getSize(),
                variant.getColor(),
                variant.getStock()
        );
    }
}
