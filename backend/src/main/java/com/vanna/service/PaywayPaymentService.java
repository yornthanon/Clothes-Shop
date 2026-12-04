package com.vanna.service;

import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;
import com.vanna.config.PaywayProperties;
import com.vanna.domain.Order;
import com.vanna.domain.OrderStatus;
import com.vanna.domain.Payment;
import com.vanna.domain.User;
import com.vanna.repository.OrderRepository;
import com.vanna.repository.PaymentRepository;
import com.vanna.web.dto.PaywayDtos;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.time.Instant;
import java.util.Base64;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.ThreadLocalRandom;

@Service
public class PaywayPaymentService {

    private static final String CHECKOUT_SCRIPT = "https://checkout.payway.com.kh/plugins/checkout2-0.js";

    private final PaywayProperties props;
    private final PaymentRepository paymentRepository;
    private final OrderRepository orderRepository;
    private final JsonMapper mapper = JsonMapper.shared();
    private final HttpClient http = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(20)).build();

    public PaywayPaymentService(
            PaywayProperties props,
            PaymentRepository paymentRepository,
            OrderRepository orderRepository
    ) {
        this.props = props;
        this.paymentRepository = paymentRepository;
        this.orderRepository = orderRepository;
    }

    @Transactional
    public PaywayDtos.CheckoutResponse create(Long userId, Long orderId) {
        if (!props.isConfigured()) {
            throw new IllegalStateException(
                    "ABA PayWay is not configured. Set ABA_PAYWAY_MERCHANT_ID and ABA_PAYWAY_API_KEY."
            );
        }
        Order order = orderRepository.findByIdWithItems(orderId)
                .orElseThrow(() -> new IllegalArgumentException("Order not found"));
        ensureOwner(order, userId);

        String method = nz(order.getPaymentMethod());
        if (!method.isBlank() && !"aba".equalsIgnoreCase(method)) {
            throw new IllegalArgumentException("Order payment method is not ABA PayWay.");
        }
        if (method.isBlank()) {
            order.setPaymentMethod("aba");
            orderRepository.save(order);
        }
        if (order.getStatus() == OrderStatus.PAID) {
            throw new IllegalStateException("Order already paid.");
        }

        Instant now = Instant.now();
        List<Payment> active = paymentRepository.findActivePaywayPending(order.getId(), now);
        if (!active.isEmpty()) {
            return toResponse(active.getFirst());
        }

        paymentRepository.findByOrderIdAndProviderAndStatus(order.getId(), "payway", "pending")
                .stream()
                .filter(p -> p.getExpiresAt() != null && !p.getExpiresAt().isAfter(now))
                .forEach(p -> {
                    p.setStatus("expired");
                    paymentRepository.save(p);
                });

        String currency = props.getCurrency() == null ? "USD" : props.getCurrency().toUpperCase(Locale.ROOT);
        String amount = formatAmount(order.getTotalAmount(), currency);
        String tranId = uniqueTranId(order.getId());
        String reqTime = PaywayHash.utcReqTime();
        int lifetime = Math.max(3, props.getLifetimeMinutes());

        String[] names = splitName(order.getShippingName());
        User user = order.getUser();
        String email = user != null && user.getEmail() != null ? user.getEmail() : "";

        String returnUrlRaw = trimSlash(props.getApiPublicUrl()) + "/api/payments/payway/callback";
        String returnUrl = Base64.getEncoder().encodeToString(returnUrlRaw.getBytes(StandardCharsets.UTF_8));
        String cancelUrl = trimSlash(props.getShopUrl()) + "/checkout/payway/" + order.getId();
        String continueUrl = trimSlash(props.getShopUrl()) + "/account/orders";
        String paymentOption = PaywayHash.nz(props.getPaymentOption());
        String shipping = "0";
        String lifetimeStr = String.valueOf(lifetime);
        String skipSuccess = "0";
        String items = "";
        String firstname = names[0];
        String lastname = names[1];
        String phone = "";
        String type = "purchase";

        String toHash = reqTime + props.getMerchantId() + tranId + amount
                + items + shipping + firstname + lastname + email + phone
                + type + paymentOption + returnUrl + cancelUrl + continueUrl
                + "" + currency + "" + "" + "" + lifetimeStr + "" + "" + skipSuccess;
        String hash = PaywayHash.hmacSha512Base64(props.getApiKey(), toHash);

        Payment payment = new Payment();
        payment.setOrder(order);
        payment.setProvider("payway");
        payment.setMethod("aba_payway");
        payment.setStatus("pending");
        payment.setAmount(new BigDecimal(amount));
        payment.setCurrency(currency);
        payment.setBillNumber(tranId);
        payment.setExpiresAt(now.plusSeconds(lifetime * 60L));
        paymentRepository.save(payment);

        return new PaywayDtos.CheckoutResponse(
                payment.getId(),
                order.getId(),
                payment.getStatus(),
                tranId,
                payment.getAmount(),
                currency,
                props.purchaseUrl(),
                CHECKOUT_SCRIPT,
                PaywayDtos.formFields(
                        props.getMerchantId(), reqTime, tranId, amount, items, shipping,
                        firstname, lastname, email, phone, type, paymentOption,
                        returnUrl, cancelUrl, continueUrl, currency, lifetimeStr, skipSuccess, hash
                )
        );
    }

    @Transactional
    public PaywayDtos.StatusResponse status(Long userId, Long paymentId) {
        Payment payment = paymentRepository.findByIdWithOrder(paymentId)
                .orElseThrow(() -> new IllegalArgumentException("Payment not found"));
        ensureOwner(payment.getOrder(), userId);
        return refresh(payment);
    }

    @Transactional
    public void handleCallback(Map<String, ?> body) {
        String tranId = firstString(body, "tran_id", "tranId", "transaction_id");
        if (tranId == null || tranId.isBlank()) {
            return;
        }
        Optional<Payment> found = paymentRepository.findByBillNumberWithOrder(tranId);
        if (found.isEmpty()) {
            return;
        }
        refresh(found.get());
    }

    private PaywayDtos.StatusResponse refresh(Payment payment) {
        if ("paid".equalsIgnoreCase(payment.getStatus())) {
            return new PaywayDtos.StatusResponse("paid", "APPROVED", null, toResponse(payment));
        }
        if (payment.getExpiresAt() != null && Instant.now().isAfter(payment.getExpiresAt())) {
            payment.setStatus("expired");
            paymentRepository.save(payment);
            return new PaywayDtos.StatusResponse("expired", "EXPIRED", null, toResponse(payment));
        }

        JsonNode response = checkTransaction(payment.getBillNumber());
        JsonNode data = response.path("data");
        String paymentStatus = data.path("payment_status").asString("");
        if (paymentStatus.isBlank()) {
            paymentStatus = response.path("payment_status").asString("");
        }
        String code = data.path("status").path("code").asString(response.path("status").path("code").asString(""));

        if ("APPROVED".equalsIgnoreCase(paymentStatus) || "PRE-AUTH".equalsIgnoreCase(paymentStatus)
                || data.path("payment_status_code").asInt(-1) == 0) {
            markPaid(payment, response);
            return new PaywayDtos.StatusResponse("paid", paymentStatus, null, toResponse(payment));
        }
        if ("DECLINED".equalsIgnoreCase(paymentStatus) || "CANCELLED".equalsIgnoreCase(paymentStatus)) {
            payment.setStatus(paymentStatus.toLowerCase(Locale.ROOT));
            try {
                payment.setRawResponse(mapper.writeValueAsString(response));
            } catch (Exception ignored) {
            }
            paymentRepository.save(payment);
            return new PaywayDtos.StatusResponse(payment.getStatus(), paymentStatus, null, toResponse(payment));
        }

        String message = null;
        if (!code.isBlank() && !"00".equals(code)) {
            message = data.path("status").path("message").asString(response.path("status").path("message").asString(""));
        }
        return new PaywayDtos.StatusResponse("pending", paymentStatus.isBlank() ? "PENDING" : paymentStatus, message, toResponse(payment));
    }

    private void markPaid(Payment payment, JsonNode response) {
        payment.setStatus("paid");
        payment.setPaidAt(Instant.now());
        try {
            payment.setRawResponse(mapper.writeValueAsString(response));
        } catch (Exception ignored) {
        }
        paymentRepository.save(payment);
        Order order = payment.getOrder();
        if (order != null && order.getStatus() != OrderStatus.PAID) {
            order.setStatus(OrderStatus.PAID);
            orderRepository.save(order);
        }
    }

    private JsonNode checkTransaction(String tranId) {
        String reqTime = PaywayHash.utcReqTime();
        String hash = PaywayHash.hmacSha512Base64(
                props.getApiKey(),
                reqTime + props.getMerchantId() + tranId
        );
        String body = "req_time=" + enc(reqTime)
                + "&merchant_id=" + enc(props.getMerchantId())
                + "&tran_id=" + enc(tranId)
                + "&hash=" + enc(hash);
        try {
            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(props.checkTransactionUrl()))
                    .timeout(Duration.ofSeconds(30))
                    .header("Content-Type", "application/x-www-form-urlencoded")
                    .POST(HttpRequest.BodyPublishers.ofString(body))
                    .build();
            HttpResponse<String> response = http.send(request, HttpResponse.BodyHandlers.ofString());
            if (response.body() == null || response.body().isBlank()) {
                return mapper.readTree("{}");
            }
            return mapper.readTree(response.body());
        } catch (Exception e) {
            throw new IllegalStateException("PayWay status check failed: " + e.getMessage(), e);
        }
    }

    private PaywayDtos.CheckoutResponse toResponse(Payment payment) {
        Order order = payment.getOrder();
        Map<String, String> form = new LinkedHashMap<>();
        form.put("tran_id", payment.getBillNumber());
        return new PaywayDtos.CheckoutResponse(
                payment.getId(),
                order != null ? order.getId() : null,
                payment.getStatus(),
                payment.getBillNumber(),
                payment.getAmount(),
                payment.getCurrency(),
                props.purchaseUrl(),
                CHECKOUT_SCRIPT,
                form
        );
    }

    private String uniqueTranId(Long orderId) {
        String candidate;
        int guard = 0;
        do {
            String rand = Integer.toHexString(ThreadLocalRandom.current().nextInt(0x1000, 0xffff));
            candidate = ("VN" + orderId + rand).toUpperCase(Locale.ROOT);
            if (candidate.length() > 20) {
                candidate = candidate.substring(0, 20);
            }
        } while (paymentRepository.existsByBillNumber(candidate) && guard++ < 20);
        return candidate;
    }

    private static String formatAmount(BigDecimal usd, String currency) {
        if ("KHR".equalsIgnoreCase(currency)) {
            return usd.multiply(BigDecimal.valueOf(4100)).setScale(0, RoundingMode.HALF_UP).toPlainString();
        }
        return usd.setScale(2, RoundingMode.HALF_UP).toPlainString();
    }

    private static String[] splitName(String full) {
        String value = nz(full).trim();
        if (value.isEmpty()) {
            return new String[]{"VANNA", "Customer"};
        }
        int space = value.indexOf(' ');
        if (space < 0) {
            return new String[]{value, "Customer"};
        }
        return new String[]{value.substring(0, space), value.substring(space + 1).trim()};
    }

    private static void ensureOwner(Order order, Long userId) {
        if (order.getUser() == null || !order.getUser().getId().equals(userId)) {
            throw new IllegalArgumentException("Unauthorized");
        }
    }

    private static String nz(String value) {
        return value == null ? "" : value;
    }

    private static String trimSlash(String url) {
        if (url == null || url.isBlank()) {
            return "";
        }
        return url.endsWith("/") ? url.substring(0, url.length() - 1) : url;
    }

    private static String enc(String value) {
        return URLEncoder.encode(PaywayHash.nz(value), StandardCharsets.UTF_8);
    }

    private static String firstString(Map<String, ?> body, String... keys) {
        for (String key : keys) {
            Object value = body.get(key);
            if (value != null && !value.toString().isBlank()) {
                return value.toString();
            }
        }
        return null;
    }
}
