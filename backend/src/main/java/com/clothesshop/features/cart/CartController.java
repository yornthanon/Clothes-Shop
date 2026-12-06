package com.clothesshop.features.cart;

import com.clothesshop.features.auth.SecurityUtils;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/cart")
public class CartController {

    private final CartService cartService;

    public CartController(CartService cartService) {
        this.cartService = cartService;
    }

    @GetMapping
    public CartDtos.CartResponse get() {
        return cartService.getCart(SecurityUtils.currentUser().getId());
    }

    @PostMapping("/items")
    public CartDtos.CartResponse add(@Valid @RequestBody CartDtos.AddItemRequest request) {
        return cartService.addItem(SecurityUtils.currentUser().getId(), request);
    }

    @PatchMapping("/items/{itemId}")
    public CartDtos.CartResponse update(
            @PathVariable Long itemId,
            @Valid @RequestBody CartDtos.UpdateItemRequest request
    ) {
        return cartService.updateItem(SecurityUtils.currentUser().getId(), itemId, request);
    }

    @DeleteMapping("/items/{itemId}")
    public CartDtos.CartResponse remove(@PathVariable Long itemId) {
        return cartService.removeItem(SecurityUtils.currentUser().getId(), itemId);
    }
}
