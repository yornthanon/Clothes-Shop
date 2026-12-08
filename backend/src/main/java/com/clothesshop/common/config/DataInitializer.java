package com.clothesshop.common.config;

import com.clothesshop.features.admin.*;
import com.clothesshop.features.auth.Role;
import com.clothesshop.features.auth.User;
import com.clothesshop.features.auth.UserRepository;
import com.clothesshop.features.catalog.*;
import com.clothesshop.features.order.Order;
import com.clothesshop.features.order.OrderItem;
import com.clothesshop.features.order.OrderRepository;
import com.clothesshop.features.order.OrderStatus;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Component
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final CategoryRepository categoryRepository;
    private final ProductRepository productRepository;
    private final OrderRepository orderRepository;
    private final PromotionRepository promotionRepository;
    private final ContentBlockRepository contentBlockRepository;
    private final StoreSettingRepository settingRepository;
    private final PasswordEncoder passwordEncoder;

    public DataInitializer(
            UserRepository userRepository,
            CategoryRepository categoryRepository,
            ProductRepository productRepository,
            OrderRepository orderRepository,
            PromotionRepository promotionRepository,
            ContentBlockRepository contentBlockRepository,
            StoreSettingRepository settingRepository,
            PasswordEncoder passwordEncoder
    ) {
        this.userRepository = userRepository;
        this.categoryRepository = categoryRepository;
        this.productRepository = productRepository;
        this.orderRepository = orderRepository;
        this.promotionRepository = promotionRepository;
        this.contentBlockRepository = contentBlockRepository;
        this.settingRepository = settingRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional
    public void run(String... args) {
        String adminUsername = System.getenv("ADMIN_USERNAME") != null && !System.getenv("ADMIN_USERNAME").isBlank()
                ? System.getenv("ADMIN_USERNAME").trim().toLowerCase()
                : "admin";
        String adminEmail = System.getenv("ADMIN_EMAIL") != null && !System.getenv("ADMIN_EMAIL").isBlank()
                ? System.getenv("ADMIN_EMAIL").trim().toLowerCase()
                : "admin@clothesshop.com";
        String adminPassword = System.getenv("ADMIN_PASSWORD") != null && !System.getenv("ADMIN_PASSWORD").isBlank()
                ? System.getenv("ADMIN_PASSWORD")
                : "admin123";

        User admin = userRepository.findByEmailIgnoreCaseOrUsernameIgnoreCase(adminEmail, adminUsername).orElseGet(() -> {
            User created = User.builder()
                    .email(adminEmail)
                    .passwordHash(passwordEncoder.encode(adminPassword))
                    .fullName("Clothes Shop Admin")
                    .role(Role.ROLE_ADMIN)
                    .build();
            created.setUsername(adminUsername);
            created.setStaffTitle("Store Manager");
            return userRepository.save(created);
        });
        boolean changed = false;
        if (admin.getUsername() == null || admin.getUsername().isBlank()) {
            admin.setUsername(adminUsername);
            changed = true;
        }
        if (admin.getStaffTitle() == null || admin.getStaffTitle().isBlank()) {
            admin.setStaffTitle("Store Manager");
            changed = true;
        }
        if (changed) {
            userRepository.save(admin);
        }

        seedOps();

        if (categoryRepository.count() == 0) {
            Category tops = saveCategory("Tops & Tees", "tops", "Everyday organic cotton tees, polos, and shirts");
            Category knitwear = saveCategory("Hoodies & Knitwear", "knitwear", "French terry hoodies and ribbed merino layers");
            Category bottoms = saveCategory("Trousers & Joggers", "bottoms", "Tailored pleated trousers and relaxed twill joggers");
            Category outerwear = saveCategory("Outerwear", "outerwear", "Trench coats, linen overshirts, and denim jackets");
            Category dresses = saveCategory("Dresses", "dresses", "Minimalist silhouettes cut for effortless drape");
            Category kids = saveCategory("Kids", "kids", "Soft organic cotton essentials for kids");

            createProduct(
                    "Heavyweight Cotton Tee", "heavyweight-cotton-tee",
                    "Boxy 260gsm organic cotton crewneck tee with ribbed collar and clean drape.",
                    "32.00", "/images/prod-cotton-tee.jpg",
                    Gender.UNISEX, tops, true,
                    List.of(variant("S", "Ivory", 24), variant("M", "Ivory", 30), variant("L", "Ivory", 22), variant("XL", "Black", 16))
            );
            createProduct(
                    "Washed French Terry Hoodie", "washed-french-terry-hoodie",
                    "Relaxed heavyweight loopback cotton hoodie with double-lined hood and kangaroo pocket.",
                    "78.00", "/images/prod-terry-hoodie.jpg",
                    Gender.UNISEX, knitwear, true,
                    List.of(variant("S", "Charcoal", 18), variant("M", "Charcoal", 22), variant("L", "Charcoal", 19), variant("XL", "Charcoal", 10))
            );
            createProduct(
                    "Tailored Oxford Shirt", "tailored-oxford-shirt",
                    "Breathable brushed cotton Oxford button-down built for workdays and weekend layering.",
                    "64.00", "/images/prod-oxford-shirt.jpg",
                    Gender.MEN, tops, true,
                    List.of(variant("S", "Sky Blue", 14), variant("M", "Sky Blue", 20), variant("L", "Sky Blue", 16))
            );
            createProduct(
                    "Olive Linen Utility Overshirt", "olive-linen-utility-overshirt",
                    "Garment-washed linen-cotton overshirt finished with dual flap pockets and horn buttons.",
                    "89.00", "/images/prod-linen-overshirt.jpg",
                    Gender.MEN, outerwear, true,
                    List.of(variant("M", "Olive Sage", 15), variant("L", "Olive Sage", 14), variant("XL", "Olive Sage", 9))
            );
            createProduct(
                    "Pleated Wool-Blend Trousers", "pleated-wool-blend-trousers",
                    "Relaxed wide-leg double-pleated trousers tailored in a crisp year-round drape.",
                    "96.00", "/images/prod-pleated-trousers.jpg",
                    Gender.WOMEN, bottoms, true,
                    List.of(variant("XS", "Espresso", 12), variant("S", "Espresso", 18), variant("M", "Espresso", 16), variant("L", "Espresso", 10))
            );
            createProduct(
                    "Ribbed Merino Cardigan", "ribbed-merino-cardigan",
                    "Chunky 5-gauge merino wool cardigan with tortoiseshell buttons and relaxed sleeves.",
                    "112.00", "/images/prod-knit-cardigan.jpg",
                    Gender.WOMEN, knitwear, true,
                    List.of(variant("XS", "Oatmeal", 11), variant("S", "Oatmeal", 15), variant("M", "Oatmeal", 14))
            );
            createProduct(
                    "Selvedge Denim Trucker Jacket", "selvedge-denim-trucker-jacket",
                    "Vintage-washed 13oz indigo denim jacket with classic chest flap pockets.",
                    "118.00", "/images/prod-denim-jacket.jpg",
                    Gender.UNISEX, outerwear, false,
                    List.of(variant("S", "Indigo", 10), variant("M", "Indigo", 16), variant("L", "Indigo", 12))
            );
            createProduct(
                    "Bias-Cut Satin Midi Dress", "bias-cut-satin-midi-dress",
                    "Fluid satin slip dress cut on the bias with adjustable straps and subtle sheen.",
                    "104.00", "/images/prod-slip-dress.jpg",
                    Gender.WOMEN, dresses, true,
                    List.of(variant("XS", "Terracotta", 9), variant("S", "Terracotta", 14), variant("M", "Terracotta", 12))
            );
            createProduct(
                    "Double-Breasted Gabardine Trench", "double-breasted-gabardine-trench",
                    "Water-repellent cotton gabardine trench coat with belted waist and storm flap.",
                    "168.00", "/images/prod-trench-coat.jpg",
                    Gender.WOMEN, outerwear, true,
                    List.of(variant("S", "Warm Sand", 8), variant("M", "Warm Sand", 12), variant("L", "Warm Sand", 7))
            );
            createProduct(
                    "Relaxed Twill Joggers", "relaxed-twill-joggers",
                    "Tapered garment-dyed cotton twill joggers with elasticated drawcord waist.",
                    "62.00", "/images/prod-cargo-joggers.jpg",
                    Gender.MEN, bottoms, false,
                    List.of(variant("S", "Navy", 16), variant("M", "Navy", 22), variant("L", "Navy", 18))
            );
            createProduct(
                    "Fine Ribbed Knit Polo", "fine-ribbed-knit-polo",
                    "Short-sleeve combed cotton knit polo with open placket and structured collar.",
                    "58.00", "/images/prod-polo-knit.jpg",
                    Gender.MEN, tops, false,
                    List.of(variant("S", "Espresso", 14), variant("M", "Espresso", 18), variant("L", "Espresso", 15))
            );
            createProduct(
                    "Kids Soft Fleece Crewneck", "kids-soft-fleece-crewneck",
                    "Everyday brushed organic cotton sweatshirt tailored for comfort and durability.",
                    "42.00", "/images/prod-kids-sweatshirt.jpg",
                    Gender.KIDS, kids, true,
                    List.of(variant("6Y", "Sage Green", 18), variant("8Y", "Sage Green", 20), variant("10Y", "Sage Green", 16))
            );
        }

        if (orderRepository.count() == 0) {
            seedSampleOrder(primaryCustomer, "Olivia Johnson", "128.50", OrderStatus.DELIVERED, "Heavyweight Cotton Tee", "M", "Ivory", 1);
            seedSampleOrder(primaryCustomer, "Ethan Carter", "64.90", OrderStatus.SHIPPED, "Tailored Oxford Shirt", "M", "Sky Blue", 1);
            seedSampleOrder(primaryCustomer, "Sophia Martinez", "212.30", OrderStatus.PENDING, "Double-Breasted Gabardine Trench", "S", "Warm Sand", 1);
            seedSampleOrder(primaryCustomer, "Alex Mercer", "89.99", OrderStatus.PAID, "Olive Linen Utility Overshirt", "L", "Olive Sage", 1);
            seedSampleOrder(primaryCustomer, "Jordan Lee", "45.00", OrderStatus.CANCELLED, "Kids Soft Fleece Crewneck", "8Y", "Sage Green", 1);
        }
    }

    private void seedSampleOrder(User user, String name, String total, OrderStatus status, String itemName, String size, String color, int qty) {
        Order order = Order.builder()
                .user(user)
                .status(status)
                .paymentMethod("cod")
                .totalAmount(new BigDecimal(total))
                .shippingName(name)
                .shippingAddress("St. 240, Daun Penh")
                .shippingCity("Phnom Penh")
                .shippingPostalCode("120201")
                .shippingCountry("Cambodia")
                .build();
        order.getItems().add(OrderItem.builder()
                .order(order)
                .productName(itemName)
                .size(size)
                .color(color)
                .quantity(qty)
                .unitPrice(new BigDecimal(total))
                .build());
        orderRepository.save(order);
    }

    private void seedOps() {
        if (settingRepository.count() == 0) {
            settingRepository.save(new StoreSetting("storeName", "Clothes Shop"));
            settingRepository.save(new StoreSetting("currency", "USD"));
            settingRepository.save(new StoreSetting("country", "Cambodia"));
            settingRepository.save(new StoreSetting("supportEmail", "hello@clothesshop.com"));
            settingRepository.save(new StoreSetting("promoBar", "FREE SHIPPING ON ALL CLOTHES ORDERS $60+"));
            settingRepository.save(new StoreSetting("shippingNote", "Free delivery on orders $60+. Easy 30-day size exchanges."));
            settingRepository.save(new StoreSetting("taxNote", "Prices shown in USD. Pay on delivery or via bank transfer."));
        }
        if (promotionRepository.count() == 0) {
            Promotion sale = new Promotion();
            sale.setCode("WELCOME15");
            sale.setName("First wardrobe order 15% off");
            sale.setPercentOff(15);
            sale.setMinOrder(new BigDecimal("60"));
            sale.setStartsOn(LocalDate.now());
            sale.setEndsOn(LocalDate.now().plusMonths(3));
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
            saveBlock("PROMO_BAR", "Shipping offer", "FREE SHIPPING ON ALL CLOTHES ORDERS $60+", "", "Shop", "/shop");
            saveBlock("HERO", "Everyday Wardrobes, Quietly Tailored", "Thoughtful clothes in breathable organic cotton, linen, and wool.", "/images/hero-clothes.jpg", "Shop collection", "/shop");
            saveBlock("TILE_1", "Women", "Shop women's apparel", "", "Shop women", "/women");
            saveBlock("TILE_2", "Men", "Shop men's apparel", "", "Shop men", "/men");
            saveBlock("TILE_3", "Kids", "Shop kids essentials", "", "Shop kids", "/kids");
            saveBlock("FOOTER", "Support", "Questions about sizing, shipping, or returns.", "", "Contact", "/login");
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
