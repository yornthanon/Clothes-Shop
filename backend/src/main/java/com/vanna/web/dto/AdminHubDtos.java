package com.vanna.web.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;

public final class AdminHubDtos {

    private AdminHubDtos() {
    }

    public record CustomerResponse(
            Long id,
            String email,
            String fullName,
            boolean enabled,
            Instant createdAt
    ) {
    }

    public record CustomerUpdateRequest(Boolean enabled) {
    }

    public record StaffResponse(
            Long id,
            String email,
            String fullName,
            String title,
            boolean enabled,
            Instant createdAt
    ) {
    }

    public record StaffCreateRequest(
            @Email @NotBlank String email,
            @NotBlank String password,
            @NotBlank String fullName,
            String title
    ) {
    }

    public record StaffUpdateRequest(String title, Boolean enabled) {
    }

    public record InventoryItem(
            Long variantId,
            Long productId,
            String productName,
            String slug,
            String category,
            String size,
            String color,
            int stock,
            boolean lowStock
    ) {
    }

    public record StockUpdateRequest(@NotNull @Min(0) Integer stock) {
    }

    public record PromotionRequest(
            @NotBlank String code,
            @NotBlank String name,
            @Min(0) @Max(90) int percentOff,
            BigDecimal minOrder,
            LocalDate startsOn,
            LocalDate endsOn,
            Boolean active
    ) {
    }

    public record PromotionResponse(
            Long id,
            String code,
            String name,
            int percentOff,
            BigDecimal minOrder,
            LocalDate startsOn,
            LocalDate endsOn,
            boolean active
    ) {
    }

    public record ContentRequest(
            @NotBlank String slot,
            @NotBlank String title,
            String body,
            String imageUrl,
            String ctaLabel,
            String ctaHref,
            Boolean active
    ) {
    }

    public record ContentResponse(
            Long id,
            String slot,
            String title,
            String body,
            String imageUrl,
            String ctaLabel,
            String ctaHref,
            boolean active
    ) {
    }

    public record ReturnCreateRequest(@NotNull Long orderId, @NotBlank String reason) {
    }

    public record ReturnStatusRequest(@NotBlank String status) {
    }

    public record ReturnResponse(
            Long id,
            Long orderId,
            String customerEmail,
            String reason,
            String status,
            Instant createdAt
    ) {
    }

    public record MediaItem(String imageUrl, String productName, String slug) {
    }

    public record AnalyticsResponse(
            long products,
            long categories,
            long orders,
            long customers,
            long staff,
            BigDecimal revenue,
            long lowStock,
            long pendingReturns,
            long activePromos,
            Map<String, Long> ordersByStatus
    ) {
    }
}
