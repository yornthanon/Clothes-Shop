package com.vanna.web;

import com.vanna.service.BakongPaymentService;
import com.vanna.web.dto.BakongDtos;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/payments/bakong")
public class BakongPaymentController {

    private final BakongPaymentService bakongPaymentService;

    public BakongPaymentController(BakongPaymentService bakongPaymentService) {
        this.bakongPaymentService = bakongPaymentService;
    }

    @PostMapping("/create")
    public BakongDtos.PaymentResponse create(@Valid @RequestBody BakongDtos.CreateRequest request) {
        return bakongPaymentService.create(SecurityUtils.currentUser().getId(), request.orderId());
    }

    @GetMapping("/status/{paymentId}")
    public BakongDtos.StatusResponse status(@PathVariable Long paymentId) {
        return bakongPaymentService.status(SecurityUtils.currentUser().getId(), paymentId);
    }
}
