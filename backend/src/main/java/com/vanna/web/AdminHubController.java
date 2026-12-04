package com.vanna.web;

import com.vanna.service.AdminHubService;
import com.vanna.web.dto.AdminHubDtos;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
public class AdminHubController {

    private final AdminHubService adminHubService;

    public AdminHubController(AdminHubService adminHubService) {
        this.adminHubService = adminHubService;
    }

    @GetMapping("/customers")
    public List<AdminHubDtos.CustomerResponse> customers() {
        return adminHubService.customers();
    }

    @PatchMapping("/customers/{id}")
    public AdminHubDtos.CustomerResponse updateCustomer(
            @PathVariable Long id,
            @RequestBody AdminHubDtos.CustomerUpdateRequest request
    ) {
        return adminHubService.updateCustomer(id, request);
    }

    @GetMapping("/staff")
    public List<AdminHubDtos.StaffResponse> staff() {
        return adminHubService.staff();
    }

    @PostMapping("/staff")
    public AdminHubDtos.StaffResponse createStaff(@Valid @RequestBody AdminHubDtos.StaffCreateRequest request) {
        return adminHubService.createStaff(request);
    }

    @PatchMapping("/staff/{id}")
    public AdminHubDtos.StaffResponse updateStaff(
            @PathVariable Long id,
            @RequestBody AdminHubDtos.StaffUpdateRequest request
    ) {
        return adminHubService.updateStaff(id, request);
    }

    @GetMapping("/inventory")
    public List<AdminHubDtos.InventoryItem> inventory() {
        return adminHubService.inventory();
    }

    @PatchMapping("/inventory/{variantId}")
    public AdminHubDtos.InventoryItem updateStock(
            @PathVariable Long variantId,
            @Valid @RequestBody AdminHubDtos.StockUpdateRequest request
    ) {
        return adminHubService.updateStock(variantId, request);
    }

    @GetMapping("/promotions")
    public List<AdminHubDtos.PromotionResponse> promotions() {
        return adminHubService.promotions();
    }

    @PostMapping("/promotions")
    public AdminHubDtos.PromotionResponse createPromotion(@Valid @RequestBody AdminHubDtos.PromotionRequest request) {
        return adminHubService.createPromotion(request);
    }

    @PutMapping("/promotions/{id}")
    public AdminHubDtos.PromotionResponse updatePromotion(
            @PathVariable Long id,
            @Valid @RequestBody AdminHubDtos.PromotionRequest request
    ) {
        return adminHubService.updatePromotion(id, request);
    }

    @DeleteMapping("/promotions/{id}")
    public void deletePromotion(@PathVariable Long id) {
        adminHubService.deletePromotion(id);
    }

    @GetMapping("/content")
    public List<AdminHubDtos.ContentResponse> content() {
        return adminHubService.content();
    }

    @PostMapping("/content")
    public AdminHubDtos.ContentResponse createContent(@Valid @RequestBody AdminHubDtos.ContentRequest request) {
        return adminHubService.saveContent(null, request);
    }

    @PutMapping("/content/{id}")
    public AdminHubDtos.ContentResponse updateContent(
            @PathVariable Long id,
            @Valid @RequestBody AdminHubDtos.ContentRequest request
    ) {
        return adminHubService.saveContent(id, request);
    }

    @DeleteMapping("/content/{id}")
    public void deleteContent(@PathVariable Long id) {
        adminHubService.deleteContent(id);
    }

    @GetMapping("/returns")
    public List<AdminHubDtos.ReturnResponse> returns() {
        return adminHubService.returns();
    }

    @PostMapping("/returns")
    public AdminHubDtos.ReturnResponse createReturn(@Valid @RequestBody AdminHubDtos.ReturnCreateRequest request) {
        return adminHubService.createReturn(request);
    }

    @PatchMapping("/returns/{id}")
    public AdminHubDtos.ReturnResponse updateReturn(
            @PathVariable Long id,
            @Valid @RequestBody AdminHubDtos.ReturnStatusRequest request
    ) {
        return adminHubService.updateReturn(id, request);
    }

    @GetMapping("/media")
    public List<AdminHubDtos.MediaItem> media() {
        return adminHubService.media();
    }

    @GetMapping("/settings")
    public Map<String, String> settings() {
        return adminHubService.settings();
    }

    @PutMapping("/settings")
    public Map<String, String> saveSettings(@RequestBody Map<String, String> body) {
        return adminHubService.saveSettings(body);
    }

    @GetMapping("/analytics")
    public AdminHubDtos.AnalyticsResponse analytics() {
        return adminHubService.analytics();
    }
}
