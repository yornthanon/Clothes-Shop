package com.clothesshop.features.order;

import com.clothesshop.features.auth.User;
import com.clothesshop.features.auth.UserRepository;
import com.clothesshop.features.cart.Cart;
import com.clothesshop.features.cart.CartItem;
import com.clothesshop.features.cart.CartRepository;
import com.clothesshop.features.catalog.ProductVariant;
import com.clothesshop.features.catalog.ProductVariantRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Set;

@Service
public class OrderService {

    private static final Set<String> METHODS = Set.of("cod", "bank_transfer", "card", "standard");

    private final OrderRepository orderRepository;
    private final CartRepository cartRepository;
    private final UserRepository userRepository;
    private final ProductVariantRepository variantRepository;

    public OrderService(
            OrderRepository orderRepository,
            CartRepository cartRepository,
            UserRepository userRepository,
            ProductVariantRepository variantRepository
    ) {
        this.orderRepository = orderRepository;
        this.cartRepository = cartRepository;
        this.userRepository = userRepository;
        this.variantRepository = variantRepository;
    }

    @Transactional
    public OrderDtos.OrderResponse checkout(Long userId, OrderDtos.CheckoutRequest request) {
        Cart cart = cartRepository.findByUserIdWithItems(userId)
                .orElseThrow(() -> new IllegalArgumentException("Cart is empty"));
        if (cart.getItems().isEmpty()) {
            throw new IllegalArgumentException("Cart is empty");
        }

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        String method = normalizeMethod(request.paymentMethod());

        Order order = Order.builder()
                .user(user)
                .status(OrderStatus.PENDING)
                .paymentMethod(method)
                .shippingName(request.shippingName())
                .shippingAddress(request.shippingAddress())
                .shippingCity(request.shippingCity())
                .shippingPostalCode(request.shippingPostalCode())
                .shippingCountry(request.shippingCountry())
                .items(new ArrayList<>())
                .totalAmount(BigDecimal.ZERO)
                .build();

        BigDecimal total = BigDecimal.ZERO;
        for (CartItem cartItem : cart.getItems()) {
            ProductVariant variant = cartItem.getVariant();
            if (variant.getStock() < cartItem.getQuantity()) {
                throw new IllegalArgumentException("Insufficient stock for " + variant.getProduct().getName());
            }
            variant.setStock(variant.getStock() - cartItem.getQuantity());
            variantRepository.save(variant);

            BigDecimal unit = variant.getProduct().getPrice();
            total = total.add(unit.multiply(BigDecimal.valueOf(cartItem.getQuantity())));

            OrderItem orderItem = OrderItem.builder()
                    .order(order)
                    .productName(variant.getProduct().getName())
                    .size(variant.getSize())
                    .color(variant.getColor())
                    .quantity(cartItem.getQuantity())
                    .unitPrice(unit)
                    .build();
            order.getItems().add(orderItem);
        }
        order.setTotalAmount(total);
        Order saved = orderRepository.save(order);

        cart.getItems().clear();
        cartRepository.save(cart);

        return toResponse(saved);
    }

    @Transactional
    public OrderDtos.OrderResponse createAdminOrder(OrderDtos.AdminCreateOrderRequest request) {
        if (request.items() == null || request.items().isEmpty()) {
            throw new IllegalArgumentException("Order must contain at least one item");
        }
        User user = userRepository.findByEmailIgnoreCase(request.customerEmail().trim())
                .orElseGet(() -> userRepository.findAll().stream().findFirst()
                        .orElseThrow(() -> new IllegalArgumentException("Customer account not found")));

        String city = (request.shippingCity() == null || request.shippingCity().isBlank()) ? "Phnom Penh" : request.shippingCity().trim();
        String postal = (request.shippingPostalCode() == null || request.shippingPostalCode().isBlank()) ? "120201" : request.shippingPostalCode().trim();
        String country = (request.shippingCountry() == null || request.shippingCountry().isBlank()) ? "Cambodia" : request.shippingCountry().trim();

        Order order = Order.builder()
                .user(user)
                .status(request.status() == null ? OrderStatus.PAID : request.status())
                .paymentMethod("cod")
                .shippingName(request.shippingName())
                .shippingAddress(request.shippingAddress())
                .shippingCity(city)
                .shippingPostalCode(postal)
                .shippingCountry(country)
                .items(new ArrayList<>())
                .totalAmount(BigDecimal.ZERO)
                .build();

        BigDecimal total = BigDecimal.ZERO;
        for (OrderDtos.AdminOrderItemRequest reqItem : request.items()) {
            ProductVariant variant = variantRepository.findById(reqItem.variantId())
                    .orElseThrow(() -> new IllegalArgumentException("Variant not found"));
            if (variant.getStock() < reqItem.quantity()) {
                throw new IllegalArgumentException("Insufficient stock for " + variant.getProduct().getName());
            }
            variant.setStock(variant.getStock() - reqItem.quantity());
            variantRepository.save(variant);

            BigDecimal unit = variant.getProduct().getPrice();
            total = total.add(unit.multiply(BigDecimal.valueOf(reqItem.quantity())));
            order.getItems().add(OrderItem.builder()
                    .order(order)
                    .productName(variant.getProduct().getName())
                    .size(variant.getSize())
                    .color(variant.getColor())
                    .quantity(reqItem.quantity())
                    .unitPrice(unit)
                    .build());
        }
        order.setTotalAmount(total);
        return toResponse(orderRepository.save(order));
    }

    @Transactional(readOnly = true)
    public List<OrderDtos.OrderResponse> myOrders(Long userId) {
        return orderRepository.findByUserIdWithItems(userId).stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public List<OrderDtos.OrderResponse> allOrders() {
        return orderRepository.findAllWithItems().stream().map(this::toResponse).toList();
    }

    @Transactional
    public OrderDtos.OrderResponse updateStatus(Long orderId, OrderStatus status) {
        Order order = orderRepository.findByIdWithItems(orderId)
                .orElseThrow(() -> new IllegalArgumentException("Order not found"));
        order.setStatus(status);
        return toResponse(orderRepository.save(order));
    }

    private static String normalizeMethod(String raw) {
        if (raw == null || raw.isBlank()) {
            return "cod";
        }
        String method = raw.trim().toLowerCase(Locale.ROOT);
        if (!METHODS.contains(method)) {
            throw new IllegalArgumentException("Unsupported payment method: " + raw);
        }
        return method;
    }

    private OrderDtos.OrderResponse toResponse(Order order) {
        List<OrderDtos.OrderItemResponse> items = order.getItems().stream()
                .map(item -> new OrderDtos.OrderItemResponse(
                        item.getId(),
                        item.getProductName(),
                        item.getSize(),
                        item.getColor(),
                        item.getQuantity(),
                        item.getUnitPrice()
                ))
                .toList();
        return new OrderDtos.OrderResponse(
                order.getId(),
                order.getStatus(),
                order.getPaymentMethod(),
                order.getTotalAmount(),
                order.getShippingName(),
                order.getShippingAddress(),
                order.getShippingCity(),
                order.getShippingPostalCode(),
                order.getShippingCountry(),
                order.getCreatedAt(),
                order.getUser() != null ? order.getUser().getEmail() : null,
                items
        );
    }
}
