package com.ecommerce.orderservice.controller;

import com.ecommerce.orderservice.dto.OrderRequest;
import com.ecommerce.orderservice.model.Order;
import com.ecommerce.orderservice.service.OrderService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/orders")
public class OrderController {

    private final OrderService orderService;

    @Autowired
    public OrderController(OrderService orderService) {
        this.orderService = orderService;
    }

    private Long parseUserId(String headerUserId) {
        if (headerUserId == null || headerUserId.isEmpty()) {
            throw new IllegalArgumentException("User ID header is missing");
        }
        return Long.parseLong(headerUserId);
    }

    @PostMapping
    public ResponseEntity<?> placeOrder(
            @RequestHeader(value = "X-User-Id", required = false) String headerUserId,
            @RequestBody OrderRequest request) {
        try {
            Long userId = parseUserId(headerUserId);
            Map<String, Object> orderDetails = orderService.placeOrder(userId, request);
            return ResponseEntity.status(HttpStatus.CREATED).body(orderDetails);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("error", "Access denied. User ID header missing."));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @GetMapping
    public ResponseEntity<?> getOrderHistory(
            @RequestHeader(value = "X-User-Id", required = false) String headerUserId) {
        try {
            Long userId = parseUserId(headerUserId);
            List<Order> history = orderService.getOrderHistory(userId);
            return ResponseEntity.ok(history);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("error", "Access denied. User ID header missing."));
        }
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getOrderById(
            @RequestHeader(value = "X-User-Id", required = false) String headerUserId,
            @RequestHeader(value = "X-User-Role", required = false) String headerUserRole,
            @PathVariable Long id) {
        try {
            Long userId = parseUserId(headerUserId);
            return orderService.getOrderById(id)
                    .map(order -> {
                        // Allow if user is owner of the order OR is an admin
                        if (order.getUserId().equals(userId) || (headerUserRole != null && headerUserRole.equals("ROLE_ADMIN"))) {
                            return ResponseEntity.ok(order);
                        }
                        return ResponseEntity.status(HttpStatus.FORBIDDEN)
                                .body(Map.of("error", "Access denied. You do not own this order."));
                    })
                    .orElseGet(() -> ResponseEntity.status(HttpStatus.NOT_FOUND).build());
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("error", "Access denied. User ID header missing."));
        }
    }

    @PutMapping("/{id}/status")
    public ResponseEntity<?> updateOrderStatus(
            @RequestHeader(value = "X-User-Role", required = false) String headerUserRole,
            @PathVariable Long id,
            @RequestParam String status) {
        try {
            Order updatedOrder = orderService.updateOrderStatus(id, status, headerUserRole);
            return ResponseEntity.ok(updatedOrder);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("error", e.getMessage()));
        }
    }

    // Internal endpoint called by Payment Service to complete order flow
    @PostMapping("/webhook")
    public ResponseEntity<?> handlePaymentCallback(
            @RequestParam Long orderId,
            @RequestParam String status,
            @RequestParam String paymentIntentId) {
        orderService.handlePaymentCallback(orderId, status, paymentIntentId);
        return ResponseEntity.ok().build();
    }
}
