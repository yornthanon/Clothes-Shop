package com.clothesshop.features.order;

import com.clothesshop.features.auth.SecurityUtils;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/orders")
public class OrderController {

    private final OrderService orderService;

    public OrderController(OrderService orderService) {
        this.orderService = orderService;
    }

    @PostMapping
    public OrderDtos.OrderResponse checkout(@Valid @RequestBody OrderDtos.CheckoutRequest request) {
        return orderService.checkout(SecurityUtils.currentUser().getId(), request);
    }

    @GetMapping("/me")
    public List<OrderDtos.OrderResponse> myOrders() {
        return orderService.myOrders(SecurityUtils.currentUser().getId());
    }
}
