package com.clothesshop.features.admin;

import com.clothesshop.features.auth.Role;
import com.clothesshop.features.auth.User;
import com.clothesshop.features.auth.UserRepository;
import com.clothesshop.features.catalog.CategoryRepository;
import com.clothesshop.features.catalog.Product;
import com.clothesshop.features.catalog.ProductRepository;
import com.clothesshop.features.catalog.ProductVariant;
import com.clothesshop.features.catalog.ProductVariantRepository;
import com.clothesshop.features.order.Order;
import com.clothesshop.features.order.OrderRepository;
import com.clothesshop.features.order.OrderStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;

@Service
public class AdminHubService {

    private static final int LOW_STOCK = 8;

    private final UserRepository userRepository;
    private final ProductRepository productRepository;
    private final ProductVariantRepository variantRepository;
    private final CategoryRepository categoryRepository;
    private final OrderRepository orderRepository;
    private final PromotionRepository promotionRepository;
    private final ContentBlockRepository contentRepository;
    private final ReturnRequestRepository returnRepository;
    private final StoreSettingRepository settingRepository;
    private final PasswordEncoder passwordEncoder;

    public AdminHubService(
            UserRepository userRepository,
            ProductRepository productRepository,
            ProductVariantRepository variantRepository,
            CategoryRepository categoryRepository,
            OrderRepository orderRepository,
            PromotionRepository promotionRepository,
            ContentBlockRepository contentRepository,
            ReturnRequestRepository returnRepository,
            StoreSettingRepository settingRepository,
            PasswordEncoder passwordEncoder
    ) {
        this.userRepository = userRepository;
        this.productRepository = productRepository;
        this.variantRepository = variantRepository;
        this.categoryRepository = categoryRepository;
        this.orderRepository = orderRepository;
        this.promotionRepository = promotionRepository;
        this.contentRepository = contentRepository;
        this.returnRepository = returnRepository;
        this.settingRepository = settingRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional(readOnly = true)
    public List<AdminHubDtos.CustomerResponse> customers() {
        return userRepository.findByRoleOrderByCreatedAtDesc(Role.ROLE_USER).stream()
                .map(u -> new AdminHubDtos.CustomerResponse(u.getId(), u.getEmail(), u.getFullName(), u.isEnabled(), u.getCreatedAt()))
                .toList();
    }

    @Transactional
    public AdminHubDtos.CustomerResponse updateCustomer(Long id, AdminHubDtos.CustomerUpdateRequest request) {
        User user = requireUser(id);
        if (user.getRole() != Role.ROLE_USER) {
            throw new IllegalArgumentException("Not a customer account");
        }
        if (request.enabled() != null) user.setEnabled(request.enabled());
        userRepository.save(user);
        return new AdminHubDtos.CustomerResponse(user.getId(), user.getEmail(), user.getFullName(), user.isEnabled(), user.getCreatedAt());
    }

    @Transactional(readOnly = true)
    public List<AdminHubDtos.StaffResponse> staff() {
        return userRepository.findByRoleOrderByCreatedAtDesc(Role.ROLE_ADMIN).stream()
                .map(this::toStaff)
                .toList();
    }

    @Transactional
    public AdminHubDtos.StaffResponse createStaff(AdminHubDtos.StaffCreateRequest request) {
        String email = request.email().trim().toLowerCase(Locale.ROOT);
        if (userRepository.existsByEmailIgnoreCase(email)) {
            throw new IllegalArgumentException("Email already registered");
        }
        User user = User.builder()
                .email(email)
                .passwordHash(passwordEncoder.encode(request.password()))
                .fullName(request.fullName().trim())
                .role(Role.ROLE_ADMIN)
                .build();
        user.setEnabled(true);
        user.setStaffTitle(titleOrDefault(request.title()));
        userRepository.save(user);
        return toStaff(user);
    }

    @Transactional
    public AdminHubDtos.StaffResponse updateStaff(Long id, AdminHubDtos.StaffUpdateRequest request) {
        User user = requireUser(id);
        if (user.getRole() != Role.ROLE_ADMIN) {
            throw new IllegalArgumentException("Not a staff account");
        }
        if (request.title() != null && !request.title().isBlank()) {
            user.setStaffTitle(titleOrDefault(request.title()));
        }
        if (request.enabled() != null) {
            if (!request.enabled() && userRepository.countByRole(Role.ROLE_ADMIN) <= 1) {
                throw new IllegalArgumentException("Cannot disable the last admin");
            }
            user.setEnabled(request.enabled());
        }
        userRepository.save(user);
        return toStaff(user);
    }

    @Transactional(readOnly = true)
    public List<AdminHubDtos.InventoryItem> inventory() {
        return variantRepository.findAllWithProduct().stream()
                .map(v -> {
                    Product p = v.getProduct();
                    String category = p.getCategory() != null ? p.getCategory().getName() : "";
                    return new AdminHubDtos.InventoryItem(
                            v.getId(), p.getId(), p.getName(), p.getSlug(), category,
                            v.getSize(), v.getColor(), v.getStock(), v.getStock() <= LOW_STOCK
                    );
                })
                .toList();
    }

    @Transactional
    public AdminHubDtos.InventoryItem updateStock(Long variantId, AdminHubDtos.StockUpdateRequest request) {
        ProductVariant variant = variantRepository.findById(variantId)
                .orElseThrow(() -> new IllegalArgumentException("Variant not found"));
        variant.setStock(request.stock());
        variantRepository.save(variant);
        Product p = variant.getProduct();
        String category = p.getCategory() != null ? p.getCategory().getName() : "";
        return new AdminHubDtos.InventoryItem(
                variant.getId(), p.getId(), p.getName(), p.getSlug(), category,
                variant.getSize(), variant.getColor(), variant.getStock(), variant.getStock() <= LOW_STOCK
        );
    }

    @Transactional(readOnly = true)
    public List<AdminHubDtos.PromotionResponse> promotions() {
        return promotionRepository.findAll().stream().map(this::toPromo).toList();
    }

    @Transactional
    public AdminHubDtos.PromotionResponse createPromotion(AdminHubDtos.PromotionRequest request) {
        if (promotionRepository.existsByCodeIgnoreCase(request.code().trim())) {
            throw new IllegalArgumentException("Promo code already exists");
        }
        Promotion promo = applyPromo(new Promotion(), request);
        promotionRepository.save(promo);
        return toPromo(promo);
    }

    @Transactional
    public AdminHubDtos.PromotionResponse updatePromotion(Long id, AdminHubDtos.PromotionRequest request) {
        Promotion promo = promotionRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Promotion not found"));
        promotionRepository.findByCodeIgnoreCase(request.code().trim())
                .filter(existing -> !existing.getId().equals(id))
                .ifPresent(existing -> {
                    throw new IllegalArgumentException("Promo code already exists");
                });
        applyPromo(promo, request);
        promotionRepository.save(promo);
        return toPromo(promo);
    }

    @Transactional
    public void deletePromotion(Long id) {
        promotionRepository.deleteById(id);
    }

    @Transactional(readOnly = true)
    public List<AdminHubDtos.ContentResponse> content() {
        return contentRepository.findAll().stream().map(this::toContent).toList();
    }

    @Transactional
    public AdminHubDtos.ContentResponse saveContent(Long id, AdminHubDtos.ContentRequest request) {
        ContentBlock block = id == null
                ? contentRepository.findBySlot(request.slot().trim().toUpperCase(Locale.ROOT)).orElse(new ContentBlock())
                : contentRepository.findById(id).orElseThrow(() -> new IllegalArgumentException("Content not found"));
        block.setSlot(request.slot().trim().toUpperCase(Locale.ROOT));
        block.setTitle(request.title().trim());
        block.setBody(request.body());
        block.setImageUrl(request.imageUrl());
        block.setCtaLabel(request.ctaLabel());
        block.setCtaHref(request.ctaHref());
        block.setActive(request.active() == null || request.active());
        contentRepository.save(block);
        return toContent(block);
    }

    @Transactional
    public void deleteContent(Long id) {
        contentRepository.deleteById(id);
    }

    @Transactional(readOnly = true)
    public List<AdminHubDtos.ReturnResponse> returns() {
        return returnRepository.findAllWithOrder().stream().map(this::toReturn).toList();
    }

    @Transactional
    public AdminHubDtos.ReturnResponse createReturn(AdminHubDtos.ReturnCreateRequest request) {
        Order order = orderRepository.findByIdWithItems(request.orderId())
                .orElseThrow(() -> new IllegalArgumentException("Order not found"));
        ReturnRequest item = new ReturnRequest();
        item.setOrder(order);
        item.setCustomerEmail(order.getUser() != null ? order.getUser().getEmail() : "");
        item.setReason(request.reason().trim());
        item.setStatus("REQUESTED");
        returnRepository.save(item);
        return toReturn(item);
    }

    @Transactional
    public AdminHubDtos.ReturnResponse updateReturn(Long id, AdminHubDtos.ReturnStatusRequest request) {
        ReturnRequest item = returnRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Return not found"));
        String status = request.status().trim().toUpperCase(Locale.ROOT);
        if (!List.of("REQUESTED", "APPROVED", "RECEIVED", "REFUNDED", "REJECTED").contains(status)) {
            throw new IllegalArgumentException("Invalid return status");
        }
        item.setStatus(status);
        returnRepository.save(item);
        return toReturn(item);
    }

    @Transactional(readOnly = true)
    public List<AdminHubDtos.MediaItem> media() {
        return productRepository.findAllWithCategory().stream()
                .filter(p -> p.getImageUrl() != null && !p.getImageUrl().isBlank())
                .map(p -> new AdminHubDtos.MediaItem(p.getImageUrl(), p.getName(), p.getSlug()))
                .toList();
    }

    @Transactional(readOnly = true)
    public Map<String, String> settings() {
        Map<String, String> map = new LinkedHashMap<>();
        settingRepository.findAll().forEach(item -> map.put(item.getKey(), item.getValue()));
        return map;
    }

    @Transactional
    public Map<String, String> saveSettings(Map<String, String> body) {
        body.forEach((key, value) -> settingRepository.save(new StoreSetting(key, value == null ? "" : value)));
        return settings();
    }

    @Transactional(readOnly = true)
    public AdminHubDtos.AnalyticsResponse analytics() {
        Map<String, Long> byStatus = new LinkedHashMap<>();
        for (OrderStatus status : OrderStatus.values()) {
            byStatus.put(status.name(), 0L);
        }
        for (Object[] row : orderRepository.countGroupedByStatus()) {
            OrderStatus status = (OrderStatus) row[0];
            long count = ((Number) row[1]).longValue();
            byStatus.put(status.name(), count);
        }
        return new AdminHubDtos.AnalyticsResponse(
                productRepository.count(),
                categoryRepository.count(),
                orderRepository.count(),
                userRepository.countByRole(Role.ROLE_USER),
                userRepository.countByRole(Role.ROLE_ADMIN),
                orderRepository.sumTotalWhereStatusNot(OrderStatus.CANCELLED),
                variantRepository.countByStockLessThanEqual(LOW_STOCK),
                returnRepository.countByStatus("REQUESTED"),
                promotionRepository.countByActiveTrue(),
                byStatus
        );
    }

    private User requireUser(Long id) {
        return userRepository.findById(id).orElseThrow(() -> new IllegalArgumentException("User not found"));
    }

    private String titleOrDefault(String title) {
        if (title == null || title.isBlank()) return "Admin";
        return title.trim();
    }

    private AdminHubDtos.StaffResponse toStaff(User user) {
        String title = user.getStaffTitle() == null || user.getStaffTitle().isBlank() ? "Admin" : user.getStaffTitle();
        return new AdminHubDtos.StaffResponse(user.getId(), user.getEmail(), user.getFullName(), title, user.isEnabled(), user.getCreatedAt());
    }

    private Promotion applyPromo(Promotion promo, AdminHubDtos.PromotionRequest request) {
        promo.setCode(request.code().trim().toUpperCase(Locale.ROOT));
        promo.setName(request.name().trim());
        promo.setPercentOff(request.percentOff());
        promo.setMinOrder(request.minOrder() == null ? BigDecimal.ZERO : request.minOrder());
        promo.setStartsOn(request.startsOn());
        promo.setEndsOn(request.endsOn());
        promo.setActive(request.active() == null || request.active());
        return promo;
    }

    private AdminHubDtos.PromotionResponse toPromo(Promotion promo) {
        return new AdminHubDtos.PromotionResponse(
                promo.getId(), promo.getCode(), promo.getName(), promo.getPercentOff(),
                promo.getMinOrder(), promo.getStartsOn(), promo.getEndsOn(), promo.isActive()
        );
    }

    private AdminHubDtos.ContentResponse toContent(ContentBlock block) {
        return new AdminHubDtos.ContentResponse(
                block.getId(), block.getSlot(), block.getTitle(), block.getBody(),
                block.getImageUrl(), block.getCtaLabel(), block.getCtaHref(), block.isActive()
        );
    }

    private AdminHubDtos.ReturnResponse toReturn(ReturnRequest item) {
        return new AdminHubDtos.ReturnResponse(
                item.getId(),
                item.getOrder() != null ? item.getOrder().getId() : null,
                item.getCustomerEmail(),
                item.getReason(),
                item.getStatus(),
                item.getCreatedAt()
        );
    }
}
