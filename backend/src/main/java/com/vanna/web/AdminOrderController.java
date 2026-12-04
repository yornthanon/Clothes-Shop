package com.vanna.web;

import com.vanna.service.OrderService;
import com.vanna.web.dto.OrderDtos;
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

    @PatchMapping("/{id}")
    public OrderDtos.OrderResponse updateStatus(
            @PathVariable Long id,
            @Valid @RequestBody OrderDtos.UpdateStatusRequest request
    ) {
        return orderService.updateStatus(id, request.status());
    }
}
