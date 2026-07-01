package com.ecommerce.cartservice.controller;

import com.ecommerce.cartservice.model.Cart;
import com.ecommerce.cartservice.model.CartItem;
import com.ecommerce.cartservice.service.CartService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/v1/cart")
public class CartController {

    private final CartService cartService;

    @Autowired
    public CartController(CartService cartService) {
        this.cartService = cartService;
    }

    private Long parseUserId(String headerUserId) {
        if (headerUserId == null || headerUserId.isEmpty()) {
            throw new IllegalArgumentException("User ID header is missing");
        }
        return Long.parseLong(headerUserId);
    }

    @GetMapping
    public ResponseEntity<?> getCart(@RequestHeader(value = "X-User-Id", required = false) String headerUserId) {
        try {
            Long userId = parseUserId(headerUserId);
            return ResponseEntity.ok(cartService.getCart(userId));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("error", "Access denied. User ID header missing."));
        }
    }

    @PostMapping
    public ResponseEntity<?> addItemToCart(
            @RequestHeader(value = "X-User-Id", required = false) String headerUserId,
            @RequestBody CartItem item) {
        try {
            Long userId = parseUserId(headerUserId);
            Cart updatedCart = cartService.addItemToCart(userId, item);
            return ResponseEntity.ok(updatedCart);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("error", "Access denied. User ID header missing."));
        }
    }

    @DeleteMapping("/{productId}")
    public ResponseEntity<?> removeItemFromCart(
            @RequestHeader(value = "X-User-Id", required = false) String headerUserId,
            @PathVariable String productId) {
        try {
            Long userId = parseUserId(headerUserId);
            Cart updatedCart = cartService.removeItemFromCart(userId, productId);
            return ResponseEntity.ok(updatedCart);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("error", "Access denied. User ID header missing."));
        }
    }

    @DeleteMapping
    public ResponseEntity<?> clearCart(@RequestHeader(value = "X-User-Id", required = false) String headerUserId) {
        try {
            Long userId = parseUserId(headerUserId);
            cartService.clearCart(userId);
            return ResponseEntity.ok(Map.of("message", "Cart cleared successfully"));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("error", "Access denied. User ID header missing."));
        }
    }
}
