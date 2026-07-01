package com.ecommerce.orderservice.service;

import com.ecommerce.orderservice.dto.*;
import com.ecommerce.orderservice.model.Order;
import com.ecommerce.orderservice.model.OrderItem;
import com.ecommerce.orderservice.repository.OrderRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.reactive.function.client.WebClient;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Service
public class OrderService {

    private final OrderRepository orderRepository;
    private final WebClient webClient;

    @Value("${services.product.url}")
    private String productServiceUrl;

    @Value("${services.cart.url}")
    private String cartServiceUrl;

    @Value("${services.payment.url}")
    private String paymentServiceUrl;

    @Autowired
    public OrderService(OrderRepository orderRepository, WebClient.Builder webClientBuilder) {
        this.orderRepository = orderRepository;
        this.webClient = webClientBuilder.build();
    }

    @Transactional
    public Map<String, Object> placeOrder(Long userId, OrderRequest request) {
        // 1. Fetch user's cart from Cart Service
        CartDto cart = webClient.get()
                .uri(cartServiceUrl + "/api/v1/cart")
                .header("X-User-Id", String.valueOf(userId))
                .retrieve()
                .bodyToMono(CartDto.class)
                .block();

        if (cart == null || cart.getItems().isEmpty()) {
            throw new RuntimeException("Cart is empty. Cannot place an order.");
        }

        // 2. Validate product stock and compute total
        double totalAmount = 0.0;
        Order order = new Order(userId, 0.0, "PENDING", request.getShippingAddress());

        for (CartItemDto item : cart.getItems()) {
            ProductDto product = webClient.get()
                    .uri(productServiceUrl + "/api/v1/products/" + item.getProductId())
                    .retrieve()
                    .bodyToMono(ProductDto.class)
                    .block();

            if (product == null) {
                throw new RuntimeException("Product not found: " + item.getName());
            }
            if (product.getStock() < item.getQuantity()) {
                throw new RuntimeException("Insufficient stock for product: " + item.getName() + ". Available: " + product.getStock());
            }

            double itemTotal = item.getPrice() * item.getQuantity();
            totalAmount += itemTotal;

            OrderItem orderItem = new OrderItem(
                    item.getProductId(),
                    item.getName(),
                    item.getPrice(),
                    item.getQuantity()
            );
            order.addOrderItem(orderItem);
        }

        order.setTotalAmount(totalAmount);
        Order savedOrder = orderRepository.save(order);

        // 3. Request Payment Service to create payment intent/session
        Map<String, Object> paymentReq = new HashMap<>();
        paymentReq.put("orderId", savedOrder.getId());
        paymentReq.put("amount", totalAmount);
        paymentReq.put("currency", "usd");

        PaymentIntentResponseDto paymentResponse = webClient.post()
                .uri(paymentServiceUrl + "/api/v1/payments/create-intent")
                .contentType(MediaType.APPLICATION_JSON)
                .bodyValue(paymentReq)
                .retrieve()
                .bodyToMono(PaymentIntentResponseDto.class)
                .block();

        if (paymentResponse == null) {
            throw new RuntimeException("Failed to initialize payment transaction.");
        }

        // Save the payment intent ID on the order
        savedOrder.setPaymentId(paymentResponse.getPaymentIntentId());
        orderRepository.save(savedOrder);

        // 4. Build output containing order info and payment gateway details
        Map<String, Object> result = new HashMap<>();
        result.put("order", savedOrder);
        result.put("clientSecret", paymentResponse.getClientSecret());
        result.put("paymentIntentId", paymentResponse.getPaymentIntentId());
        
        return result;
    }

    @Transactional
    public void handlePaymentCallback(Long orderId, String status, String paymentIntentId) {
        Optional<Order> orderOpt = orderRepository.findById(orderId);
        if (orderOpt.isPresent()) {
            Order order = orderOpt.get();
            if (status.equalsIgnoreCase("SUCCESS")) {
                order.setStatus("PAID");
                order.setPaymentId(paymentIntentId);
                orderRepository.save(order);

                // A. Clear user's cart in Cart Service
                webClient.delete()
                        .uri(cartServiceUrl + "/api/v1/cart")
                        .header("X-User-Id", String.valueOf(order.getUserId()))
                        .retrieve()
                        .toBodilessEntity()
                        .block();

                // B. Log purchase history in Product Service (deducts stock and adds recommendation log)
                for (OrderItem item : order.getItems()) {
                    webClient.post()
                            .uri(builder -> builder.path(productServiceUrl + "/api/v1/products/purchase")
                                    .queryParam("userId", order.getUserId())
                                    .queryParam("productId", item.getProductId())
                                    .build())
                            .retrieve()
                            .toBodilessEntity()
                            .block();
                }
            } else if (status.equalsIgnoreCase("FAILED")) {
                order.setStatus("CANCELLED");
                orderRepository.save(order);
            }
        }
    }

    @Transactional
    public Order updateOrderStatus(Long orderId, String status, String userRole) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Order not found"));
        
        // Only Admin can update status manually (e.g. SHIPPED, DELIVERED)
        if (userRole == null || !userRole.equals("ROLE_ADMIN")) {
            throw new RuntimeException("Access denied. Admin role required to update order status.");
        }

        order.setStatus(status.toUpperCase());
        return orderRepository.save(order);
    }

    public List<Order> getOrderHistory(Long userId) {
        return orderRepository.findByUserIdOrderByCreatedAtDesc(userId);
    }

    public Optional<Order> getOrderById(Long orderId) {
        return orderRepository.findById(orderId);
    }
}
