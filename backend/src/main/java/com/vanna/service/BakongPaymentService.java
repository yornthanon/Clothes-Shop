package com.vanna.service;

import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;
import com.vanna.config.BakongProperties;
import com.vanna.domain.Order;
import com.vanna.domain.OrderStatus;
import com.vanna.domain.Payment;
import com.vanna.repository.OrderRepository;
import com.vanna.repository.PaymentRepository;
import com.vanna.web.dto.BakongDtos;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Instant;
import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.concurrent.ThreadLocalRandom;

@Service
public class BakongPaymentService {

    private final BakongProperties props;
    private final PaymentRepository paymentRepository;
    private final OrderRepository orderRepository;
    private final KhqrNodeService khqrNodeService;
    private final BakongApiClient bakongApiClient;
    private final JsonMapper mapper = JsonMapper.shared();

    public BakongPaymentService(
            BakongProperties props,
            PaymentRepository paymentRepository,
            OrderRepository orderRepository,
            KhqrNodeService khqrNodeService,
            BakongApiClient bakongApiClient
    ) {
        this.props = props;
        this.paymentRepository = paymentRepository;
        this.orderRepository = orderRepository;
        this.khqrNodeService = khqrNodeService;
        this.bakongApiClient = bakongApiClient;
    }

    @Transactional
    public BakongDtos.PaymentResponse create(Long userId, Long orderId) {
        Order order = orderRepository.findByIdWithItems(orderId)
                .orElseThrow(() -> new IllegalArgumentException("Order not found"));
        ensureOwner(order, userId);

        String method = nullToEmpty(order.getPaymentMethod());
        if (!method.isBlank() && !"khqr".equalsIgnoreCase(method)) {
            throw new IllegalArgumentException("Order payment method is not Bakong KHQR.");
        }
        if (method.isBlank()) {
            order.setPaymentMethod("khqr");
            orderRepository.save(order);
        }
        if (order.getStatus() == OrderStatus.PAID) {
            throw new IllegalStateException("Order already paid.");
        }

        Instant now = Instant.now();
        List<Payment> active = paymentRepository.findActiveBakongPending(order.getId(), now);
        if (!active.isEmpty()) {
            Payment existing = active.getFirst();
            if (existing.getQrString() != null && existing.getMd5() != null) {
                return toResponse(existing);
            }
        }

        paymentRepository.findByOrderIdAndProviderAndStatus(order.getId(), "bakong", "pending")
                .stream()
                .filter(p -> p.getExpiresAt() != null && !p.getExpiresAt().isAfter(now))
                .forEach(p -> {
                    p.setStatus("expired");
                    paymentRepository.save(p);
                });

        if (props.getReceiveAccount() == null || props.getReceiveAccount().isBlank()) {
            throw new IllegalStateException("Bakong receive account is not configured.");
        }

        BigDecimal payAmount = chargeAmount(order.getTotalAmount());
        String currency = props.getCurrency() == null ? "KHR" : props.getCurrency().toUpperCase(Locale.ROOT);

        Payment payment = new Payment();
        payment.setOrder(order);
        payment.setProvider("bakong");
        payment.setMethod("bakong_khqr");
        payment.setStatus("pending");
        payment.setAmount(payAmount);
        payment.setCurrency(currency);

        String billNumber = ensureUniqueBill("VN-" + order.getId());
        Instant expiresAt = now.plusSeconds(Math.max(60, props.getExpiresIn()));

        Map<String, Object> payload = new HashMap<>();
        payload.put("accountID", props.getReceiveAccount().trim());
        payload.put("merchantName", props.getMerchantName());
        payload.put("merchantCity", props.getMerchantCity());
        payload.put("currency", currency);
        payload.put("amount", payAmount.doubleValue());
        payload.put("billNumber", billNumber);
        payload.put("storeLabel", "VANNA");
        payload.put("terminalLabel", "VANNAWeb");
        payload.put("expirationTimestamp", expiresAt.toEpochMilli());

        try {
            KhqrNodeService.KhqrResult result = khqrNodeService.generate(payload);
            payment.setBillNumber(billNumber);
            payment.setMd5(result.md5());
            payment.setQrString(result.qr());
            payment.setExpiresAt(expiresAt);
            paymentRepository.save(payment);
            return toResponse(payment);
        } catch (RuntimeException e) {
            payment.setStatus("failed");
            paymentRepository.save(payment);
            throw e;
        }
    }

    @Transactional
    public BakongDtos.StatusResponse status(Long userId, Long paymentId) {
        Payment payment = paymentRepository.findByIdWithOrder(paymentId)
                .orElseThrow(() -> new IllegalArgumentException("Payment not found"));
        Order order = payment.getOrder();
        ensureOwner(order, userId);

        if ("paid".equalsIgnoreCase(payment.getStatus())) {
            return new BakongDtos.StatusResponse("paid", null, toResponse(payment));
        }

        if (payment.getExpiresAt() != null && Instant.now().isAfter(payment.getExpiresAt())) {
            payment.setStatus("expired");
            paymentRepository.save(payment);
            return new BakongDtos.StatusResponse("expired", null, toResponse(payment));
        }

        if (payment.getMd5() == null || payment.getMd5().isBlank()) {
            BakongDtos.PaymentResponse refreshed = create(userId, order.getId());
            return new BakongDtos.StatusResponse("pending", "KHQR refreshed", refreshed);
        }

        JsonNode response = bakongApiClient.checkByMd5(payment.getMd5());
        int responseCode = response.path("responseCode").asInt(response.path("response_code").asInt(-1));
        JsonNode transaction = response.path("data");
        String billNumber = extractBillNumber(transaction);
        boolean matches = billMatches(billNumber, payment.getBillNumber());
        boolean hasBill = billNumber != null && !billNumber.isBlank();

        if (responseCode == 0 && transaction != null && !transaction.isMissingNode() && !transaction.isNull()
                && (matches || !hasBill)) {
            payment.setStatus("paid");
            payment.setPaidAt(Instant.now());
            try {
                payment.setBakongData(mapper.writeValueAsString(transaction));
                payment.setRawResponse(mapper.writeValueAsString(response));
            } catch (Exception ignored) {
                // optional audit fields
            }
            paymentRepository.save(payment);

            if (order.getStatus() != OrderStatus.PAID) {
                order.setStatus(OrderStatus.PAID);
                orderRepository.save(order);
            }
            return new BakongDtos.StatusResponse("paid", null, toResponse(payment));
        }

        if (responseCode == 0 && hasBill && !matches) {
            return new BakongDtos.StatusResponse(
                    "pending",
                    "Awaiting matching bill number confirmation.",
                    toResponse(payment)
            );
        }

        return new BakongDtos.StatusResponse("pending", null, toResponse(payment));
    }

    private BigDecimal chargeAmount(BigDecimal usdTotal) {
        String currency = props.getCurrency() == null ? "KHR" : props.getCurrency().toUpperCase(Locale.ROOT);
        if ("USD".equals(currency)) {
            return usdTotal.setScale(2, RoundingMode.HALF_UP);
        }
        int rate = props.getUsdToKhr() <= 0 ? 4100 : props.getUsdToKhr();
        return usdTotal.multiply(BigDecimal.valueOf(rate)).setScale(0, RoundingMode.HALF_UP);
    }

    private String ensureUniqueBill(String base) {
        String candidate = base;
        int guard = 0;
        while (paymentRepository.existsByBillNumber(candidate) && guard++ < 20) {
            candidate = base + "-" + Integer.toHexString(ThreadLocalRandom.current().nextInt(0x100, 0xfff)).toUpperCase(Locale.ROOT);
        }
        return candidate;
    }

    private static void ensureOwner(Order order, Long userId) {
        if (order.getUser() == null || !order.getUser().getId().equals(userId)) {
            throw new IllegalArgumentException("Unauthorized");
        }
    }

    private static String extractBillNumber(JsonNode data) {
        if (data == null || data.isMissingNode() || data.isNull()) {
            return null;
        }
        if (data.hasNonNull("billNumber")) return data.get("billNumber").asText();
        if (data.hasNonNull("bill_no")) return data.get("bill_no").asText();
        if (data.hasNonNull("bill_number")) return data.get("bill_number").asText();
        return null;
    }

    private static boolean billMatches(String actual, String expected) {
        if (expected == null || expected.isBlank() || actual == null) {
            return false;
        }
        return actual.trim().equalsIgnoreCase(expected.trim());
    }

    private static String nullToEmpty(String value) {
        return value == null ? "" : value;
    }

    private BakongDtos.PaymentResponse toResponse(Payment payment) {
        return new BakongDtos.PaymentResponse(
                payment.getId(),
                payment.getStatus(),
                payment.getBillNumber(),
                payment.getQrString(),
                payment.getMd5(),
                payment.getExpiresAt(),
                payment.getAmount(),
                payment.getCurrency(),
                payment.getOrder() != null ? payment.getOrder().getId() : null
        );
    }
}
