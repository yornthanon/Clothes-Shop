package com.vanna.config;

import com.vanna.domain.*;
import com.vanna.repository.CategoryRepository;
import com.vanna.repository.ContentBlockRepository;
import com.vanna.repository.ProductRepository;
import com.vanna.repository.PromotionRepository;
import com.vanna.repository.StoreSettingRepository;
import com.vanna.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Component
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final CategoryRepository categoryRepository;
    private final ProductRepository productRepository;
    private final PromotionRepository promotionRepository;
    private final ContentBlockRepository contentBlockRepository;
    private final StoreSettingRepository settingRepository;
    private final PasswordEncoder passwordEncoder;

    public DataInitializer(
            UserRepository userRepository,
            CategoryRepository categoryRepository,
            ProductRepository productRepository,
            PromotionRepository promotionRepository,
            ContentBlockRepository contentBlockRepository,
            StoreSettingRepository settingRepository,
            PasswordEncoder passwordEncoder
    ) {
        this.userRepository = userRepository;
        this.categoryRepository = categoryRepository;
        this.productRepository = productRepository;
        this.promotionRepository = promotionRepository;
        this.contentBlockRepository = contentBlockRepository;
        this.settingRepository = settingRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional
    public void run(String... args) {
        if (!userRepository.existsByEmailIgnoreCase("admin@vanna.com")) {
            User admin = User.builder()
                    .email("admin@vanna.com")
                    .passwordHash(passwordEncoder.encode("Admin123!"))
                    .fullName("VANNA Admin")
                    .role(Role.ROLE_ADMIN)
                    .build();
            admin.setStaffTitle("Admin");
            userRepository.save(admin);
        } else {
            userRepository.findByEmailIgnoreCase("admin@vanna.com").ifPresent(admin -> {
                if (admin.getStaffTitle() == null || admin.getStaffTitle().isBlank()) {
                    admin.setStaffTitle("Admin");
                    userRepository.save(admin);
                }
            });
        }

        seedOps();

        if (categoryRepository.count() > 0) {
            return;
        }

        Category shoes = saveCategory("Shoes", "shoes", "Performance and lifestyle footwear");
        Category clothing = saveCategory("Clothing", "clothing", "Training and everyday apparel");
        Category accessories = saveCategory("Accessories", "accessories", "Bags, hats, and essentials");
        saveCategory("Men", "men", "Men's collection");
        saveCategory("Women", "women", "Women's collection");
        saveCategory("Kids", "kids", "Kids' collection");

        createProduct(
                "Velocity Runner", "velocity-runner",
                "Lightweight daily trainers built for speed and all-day comfort.",
                "129.00", "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800",
                Gender.UNISEX, shoes, true,
                List.of(variant("8", "Black", 20), variant("9", "Black", 18), variant("10", "Volt", 12))
        );
        createProduct(
                "Aero Flex Tee", "aero-flex-tee",
                "Breathable training tee with a soft stretch hand-feel.",
                "39.00", "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=800",
                Gender.MEN, clothing, true,
                List.of(variant("S", "White", 25), variant("M", "White", 30), variant("L", "Navy", 22))
        );
        createProduct(
                "Stride Leggings", "stride-leggings",
                "High-support leggings made for studio sessions and city miles.",
                "69.00", "https://images.unsplash.com/photo-1506629082955-511b1aa562c8?w=800",
                Gender.WOMEN, clothing, true,
                List.of(variant("XS", "Black", 15), variant("S", "Black", 20), variant("M", "Olive", 14))
        );
        createProduct(
                "Trail Pulse Mid", "trail-pulse-mid",
                "Rugged mid-cut trail shoe with grippy outsole and cushioned ride.",
                "149.00", "https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=800",
                Gender.MEN, shoes, false,
                List.of(variant("9", "Clay", 10), variant("10", "Clay", 10), variant("11", "Forest", 8))
        );
        createProduct(
                "City Soft Hoodie", "city-soft-hoodie",
                "Relaxed French-terry hoodie for warm-ups and cool-downs.",
                "79.00", "https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=800",
                Gender.UNISEX, clothing, true,
                List.of(variant("M", "Charcoal", 16), variant("L", "Charcoal", 16), variant("XL", "Sand", 12))
        );
        createProduct(
                "Junior Sprint", "junior-sprint",
                "Durable kids sneakers designed for playground pace.",
                "59.00", "https://images.unsplash.com/photo-1514989940723-e8e51635b782?w=800",
                Gender.KIDS, shoes, true,
                List.of(variant("1", "Blue", 20), variant("2", "Blue", 20), variant("3", "Red", 15))
        );
        createProduct(
                "Court Classic Low", "court-classic-low",
                "Clean low-profile court silhouette with everyday versatility.",
                "99.00", "https://images.unsplash.com/photo-1595950653106-6c9ebd192d5c?w=800",
                Gender.WOMEN, shoes, false,
                List.of(variant("6", "White", 14), variant("7", "White", 14), variant("8", "Pink", 10))
        );
        createProduct(
                "Pulse Cap", "pulse-cap",
                "Structured performance cap with moisture-wicking band.",
                "29.00", "https://images.unsplash.com/photo-1588850561407-ed78c282e89b?w=800",
                Gender.UNISEX, accessories, false,
                List.of(variant("OS", "Black", 40), variant("OS", "White", 35))
        );
        createProduct(
                "Forge Duffel", "forge-duffel",
                "Roomy gym duffel with shoe compartment and durable straps.",
                "89.00", "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800",
                Gender.UNISEX, accessories, true,
                List.of(variant("OS", "Black", 18), variant("OS", "Olive", 12))
        );
        createProduct(
                "Motion Shorts 7\"", "motion-shorts-7",
                "Lightweight 7-inch shorts with secure zip pocket.",
                "45.00", "https://images.unsplash.com/photo-1591195853828-11db59a44f6b?w=800",
                Gender.MEN, clothing, false,
                List.of(variant("S", "Black", 20), variant("M", "Black", 24), variant("L", "Gray", 18))
        );
    }

    private void seedOps() {
        if (settingRepository.count() == 0) {
            settingRepository.save(new StoreSetting("storeName", "VANNA"));
            settingRepository.save(new StoreSetting("currency", "USD"));
            settingRepository.save(new StoreSetting("country", "Cambodia"));
            settingRepository.save(new StoreSetting("supportEmail", "hello@vanna.com"));
            settingRepository.save(new StoreSetting("promoBar", "GET FREE SHIPPING ON ORDERS $60+"));
            settingRepository.save(new StoreSetting("shippingNote", "Free shipping on orders $60+. Returns within 30 days."));
            settingRepository.save(new StoreSetting("taxNote", "Prices shown in USD. Duties may apply at delivery."));
        }
        if (promotionRepository.count() == 0) {
            Promotion sale = new Promotion();
            sale.setCode("VANNA20");
            sale.setName("Member 20% off");
            sale.setPercentOff(20);
            sale.setMinOrder(new BigDecimal("60"));
            sale.setStartsOn(java.time.LocalDate.now());
            sale.setEndsOn(java.time.LocalDate.now().plusMonths(3));
            sale.setActive(true);
            promotionRepository.save(sale);

            Promotion shipping = new Promotion();
            shipping.setCode("FREESHIP");
            shipping.setName("Free shipping from $60");
            shipping.setPercentOff(0);
            shipping.setMinOrder(new BigDecimal("60"));
            shipping.setActive(true);
            promotionRepository.save(shipping);
        }
        if (contentBlockRepository.count() == 0) {
            saveBlock("PROMO_BAR", "Shipping offer", "GET FREE SHIPPING ON ORDERS $60+", "", "Shop", "/shop");
            saveBlock("HERO", "Never not moving", "VANNA sport and lifestyle. Built for Cambodia.", "", "Shop now", "/shop");
            saveBlock("TILE_1", "Women", "Shop the women's collection", "", "Shop women", "/women");
            saveBlock("TILE_2", "Men", "Shop the men's collection", "", "Shop men", "/men");
            saveBlock("TILE_3", "Kids", "Shop the kids collection", "", "Shop kids", "/kids");
            saveBlock("FOOTER", "Support", "Questions about orders, shipping, or returns.", "", "Contact", "/login");
        }
    }

    private void saveBlock(String slot, String title, String body, String imageUrl, String ctaLabel, String ctaHref) {
        ContentBlock block = new ContentBlock();
        block.setSlot(slot);
        block.setTitle(title);
        block.setBody(body);
        block.setImageUrl(imageUrl);
        block.setCtaLabel(ctaLabel);
        block.setCtaHref(ctaHref);
        block.setActive(true);
        contentBlockRepository.save(block);
    }

    private Category saveCategory(String name, String slug, String description) {
        return categoryRepository.save(Category.builder()
                .name(name)
                .slug(slug)
                .description(description)
                .build());
    }

    private ProductVariant variant(String size, String color, int stock) {
        return ProductVariant.builder().size(size).color(color).stock(stock).build();
    }

    private void createProduct(
            String name, String slug, String description, String price, String imageUrl,
            Gender gender, Category category, boolean featured, List<ProductVariant> variants
    ) {
        Product product = Product.builder()
                .name(name)
                .slug(slug)
                .description(description)
                .price(new BigDecimal(price))
                .imageUrl(imageUrl)
                .gender(gender)
                .category(category)
                .featured(featured)
                .active(true)
                .build();
        for (ProductVariant variant : variants) {
            product.addVariant(variant);
        }
        productRepository.save(product);
    }
}
