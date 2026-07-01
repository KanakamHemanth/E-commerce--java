package com.ecommerce.paymentservice.service;

import com.ecommerce.paymentservice.dto.PaymentIntentRequest;
import com.ecommerce.paymentservice.dto.PaymentIntentResponse;
import com.ecommerce.paymentservice.model.Payment;
import com.ecommerce.paymentservice.repository.PaymentRepository;
import com.stripe.Stripe;
import com.stripe.model.PaymentIntent;
import com.stripe.param.PaymentIntentCreateParams;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.util.UriComponentsBuilder;

import java.util.Optional;
import java.util.UUID;

@Service
public class PaymentService {

    private final PaymentRepository paymentRepository;
    private final RestTemplate restTemplate;

    @Value("${stripe.secret-key}")
    private String stripeSecretKey;

    @Value("${payment.simulation-mode}")
    private boolean simulationMode;

    @Value("${services.order.url}")
    private String orderServiceUrl;

    @Autowired
    public PaymentService(PaymentRepository paymentRepository) {
        this.paymentRepository = paymentRepository;
        this.restTemplate = new RestTemplate();
    }

    public PaymentIntentResponse createPaymentIntent(PaymentIntentRequest request) {
        // If API key is mock, override simulation mode to true
        boolean runSimulation = simulationMode || "mock_secret_key".equals(stripeSecretKey);

        if (runSimulation) {
            String mockIntentId = "pi_mock_" + UUID.randomUUID().toString().replace("-", "").substring(0, 16);
            String mockClientSecret = "seti_mock_" + UUID.randomUUID().toString().replace("-", "").substring(0, 16);
            
            Payment payment = new Payment(
                    request.getOrderId(),
                    mockIntentId,
                    request.getAmount(),
                    request.getCurrency(),
                    "PENDING",
                    "STRIPE_MOCK"
            );
            paymentRepository.save(payment);
            return new PaymentIntentResponse(mockIntentId, mockClientSecret, "PENDING");
        } else {
            // Real Stripe API invocation
            try {
                Stripe.apiKey = stripeSecretKey;
                
                // Stripe amount is in cents
                long amountInCents = Math.round(request.getAmount() * 100);
                
                PaymentIntentCreateParams params = PaymentIntentCreateParams.builder()
                        .setAmount(amountInCents)
                        .setCurrency(request.getCurrency().toLowerCase())
                        .putMetadata("orderId", String.valueOf(request.getOrderId()))
                        .build();

                PaymentIntent intent = PaymentIntent.create(params);

                Payment payment = new Payment(
                        request.getOrderId(),
                        intent.getId(),
                        request.getAmount(),
                        request.getCurrency(),
                        "PENDING",
                        "STRIPE"
                );
                paymentRepository.save(payment);

                return new PaymentIntentResponse(intent.getId(), intent.getClientSecret(), "PENDING");
            } catch (Exception e) {
                throw new RuntimeException("Error communicating with Stripe Gateway: " + e.getMessage(), e);
            }
        }
    }

    public void processPaymentSuccess(String paymentIntentId) {
        Optional<Payment> paymentOpt = paymentRepository.findByPaymentIntentId(paymentIntentId);
        if (paymentOpt.isPresent()) {
            Payment payment = paymentOpt.get();
            if ("PENDING".equals(payment.getStatus())) {
                payment.setStatus("SUCCESS");
                paymentRepository.save(payment);
                notifyOrderService(payment.getOrderId(), "SUCCESS", paymentIntentId);
            }
        }
    }

    public void processPaymentFailed(String paymentIntentId) {
        Optional<Payment> paymentOpt = paymentRepository.findByPaymentIntentId(paymentIntentId);
        if (paymentOpt.isPresent()) {
            Payment payment = paymentOpt.get();
            if ("PENDING".equals(payment.getStatus())) {
                payment.setStatus("FAILED");
                paymentRepository.save(payment);
                notifyOrderService(payment.getOrderId(), "FAILED", paymentIntentId);
            }
        }
    }

    public Optional<Payment> getPaymentByOrderId(Long orderId) {
        return paymentRepository.findByOrderId(orderId);
    }

    private void notifyOrderService(Long orderId, String status, String paymentIntentId) {
        String webhookUrl = orderServiceUrl + "/api/v1/orders/webhook";
        
        UriComponentsBuilder builder = UriComponentsBuilder.fromHttpUrl(webhookUrl)
                .queryParam("orderId", orderId)
                .queryParam("status", status)
                .queryParam("paymentIntentId", paymentIntentId);
        
        try {
            restTemplate.postForEntity(builder.toUriString(), null, Void.class);
        } catch (Exception e) {
            // Log error in production. In this standalone microservice we print to console.
            System.err.println("Error notifying Order Service of payment status: " + e.getMessage());
        }
    }
}
