package com.vanna.web;

import com.vanna.service.PaywayPaymentService;
import com.vanna.web.dto.PaywayDtos;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/payments/payway")
public class PaywayPaymentController {

    private final PaywayPaymentService paywayPaymentService;

    public PaywayPaymentController(PaywayPaymentService paywayPaymentService) {
        this.paywayPaymentService = paywayPaymentService;
    }

    @PostMapping("/create")
    public PaywayDtos.CheckoutResponse create(@Valid @RequestBody PaywayDtos.CreateRequest request) {
        return paywayPaymentService.create(SecurityUtils.currentUser().getId(), request.orderId());
    }

    @GetMapping("/status/{paymentId}")
    public PaywayDtos.StatusResponse status(@PathVariable Long paymentId) {
        return paywayPaymentService.status(SecurityUtils.currentUser().getId(), paymentId);
    }

    @PostMapping(value = "/callback", consumes = org.springframework.http.MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<Void> callbackJson(@RequestBody(required = false) Map<String, Object> body) {
        paywayPaymentService.handleCallback(body == null ? Map.of() : body);
        return ResponseEntity.ok().build();
    }

    @PostMapping(value = "/callback", consumes = org.springframework.http.MediaType.APPLICATION_FORM_URLENCODED_VALUE)
    public ResponseEntity<Void> callbackForm(@RequestParam Map<String, String> params) {
        paywayPaymentService.handleCallback(Map.copyOf(params));
        return ResponseEntity.ok().build();
    }
}
