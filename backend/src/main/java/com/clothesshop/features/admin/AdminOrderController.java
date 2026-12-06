package com.clothesshop.features.admin;

import com.clothesshop.features.order.OrderDtos;
import com.clothesshop.features.order.OrderService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/orders")
public class AdminOrderController {

    private final OrderService orderService;

    public AdminOrderController(OrderService orderService) {
        this.orderService = orderService;
    }

    @GetMapping
    public List<OrderDtos.OrderResponse> list() {
        return orderService.allOrders();
    }

    @PostMapping
    public OrderDtos.OrderResponse create(@Valid @RequestBody OrderDtos.AdminCreateOrderRequest request) {
        return orderService.createAdminOrder(request);
    }

    @PatchMapping("/{id}")
    public OrderDtos.OrderResponse updateStatus(
            @PathVariable Long id,
            @Valid @RequestBody OrderDtos.UpdateStatusRequest request
    ) {
        return orderService.updateStatus(id, request.status());
    }
}
