package com.clothesshop.features.cart;

import com.clothesshop.features.auth.User;
import com.clothesshop.features.auth.UserRepository;
import com.clothesshop.features.catalog.Product;
import com.clothesshop.features.catalog.ProductVariant;
import com.clothesshop.features.catalog.ProductVariantRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

@Service
public class CartService {

    private final CartRepository cartRepository;
    private final UserRepository userRepository;
    private final ProductVariantRepository variantRepository;

    public CartService(
            CartRepository cartRepository,
            UserRepository userRepository,
            ProductVariantRepository variantRepository
    ) {
        this.cartRepository = cartRepository;
        this.userRepository = userRepository;
        this.variantRepository = variantRepository;
    }

    @Transactional(readOnly = true)
    public CartDtos.CartResponse getCart(Long userId) {
        Cart cart = cartRepository.findByUserIdWithItems(userId).orElseGet(() -> emptyCart(userId));
        return toResponse(cart);
    }

    @Transactional
    public CartDtos.CartResponse addItem(Long userId, CartDtos.AddItemRequest request) {
        Cart cart = getOrCreate(userId);
        ProductVariant variant = variantRepository.findById(request.variantId())
                .orElseThrow(() -> new IllegalArgumentException("Variant not found"));
        if (variant.getStock() < request.quantity()) {
            throw new IllegalArgumentException("Insufficient stock");
        }

        CartItem existing = cart.getItems().stream()
                .filter(item -> item.getVariant().getId().equals(variant.getId()))
                .findFirst()
                .orElse(null);

        if (existing != null) {
            int newQty = existing.getQuantity() + request.quantity();
            if (variant.getStock() < newQty) {
                throw new IllegalArgumentException("Insufficient stock");
            }
            existing.setQuantity(newQty);
        } else {
            CartItem item = CartItem.builder()
                    .cart(cart)
                    .variant(variant)
                    .quantity(request.quantity())
                    .build();
            cart.getItems().add(item);
        }
        return toResponse(cartRepository.save(cart));
    }

    @Transactional
    public CartDtos.CartResponse updateItem(Long userId, Long itemId, CartDtos.UpdateItemRequest request) {
        Cart cart = getOrCreate(userId);
        CartItem item = cart.getItems().stream()
                .filter(ci -> ci.getId().equals(itemId))
                .findFirst()
                .orElseThrow(() -> new IllegalArgumentException("Cart item not found"));
        if (item.getVariant().getStock() < request.quantity()) {
            throw new IllegalArgumentException("Insufficient stock");
        }
        item.setQuantity(request.quantity());
        return toResponse(cartRepository.save(cart));
    }

    @Transactional
    public CartDtos.CartResponse removeItem(Long userId, Long itemId) {
        Cart cart = getOrCreate(userId);
        boolean removed = cart.getItems().removeIf(item -> item.getId().equals(itemId));
        if (!removed) {
            throw new IllegalArgumentException("Cart item not found");
        }
        return toResponse(cartRepository.save(cart));
    }

    private Cart getOrCreate(Long userId) {
        return cartRepository.findByUserIdWithItems(userId).orElseGet(() -> {
            User user = userRepository.findById(userId)
                    .orElseThrow(() -> new IllegalArgumentException("User not found"));
            Cart cart = Cart.builder().user(user).items(new ArrayList<>()).build();
            return cartRepository.save(cart);
        });
    }

    private Cart emptyCart(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
        return Cart.builder().id(null).user(user).items(new ArrayList<>()).build();
    }

    private CartDtos.CartResponse toResponse(Cart cart) {
        List<CartDtos.CartItemResponse> items = cart.getItems().stream().map(item -> {
            Product product = item.getVariant().getProduct();
            BigDecimal unit = product.getPrice();
            BigDecimal line = unit.multiply(BigDecimal.valueOf(item.getQuantity()));
            return new CartDtos.CartItemResponse(
                    item.getId(),
                    item.getVariant().getId(),
                    product.getId(),
                    product.getName(),
                    product.getSlug(),
                    product.getImageUrl(),
                    item.getVariant().getSize(),
                    item.getVariant().getColor(),
                    unit,
                    item.getQuantity(),
                    line
            );
        }).toList();
        BigDecimal total = items.stream()
                .map(CartDtos.CartItemResponse::lineTotal)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        return new CartDtos.CartResponse(cart.getId(), items, total);
    }
}
