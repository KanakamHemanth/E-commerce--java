package com.ecommerce.productservice.controller;

import com.ecommerce.productservice.model.Product;
import com.ecommerce.productservice.service.ProductService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/products")
public class ProductController {

    private final ProductService productService;

    @Autowired
    public ProductController(ProductService productService) {
        this.productService = productService;
    }

    @GetMapping
    public ResponseEntity<List<Product>> getAllProducts(
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String search) {
        return ResponseEntity.ok(productService.getAllProducts(category, search));
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getProductById(@PathVariable String id) {
        return productService.getProductById(id)
                .map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body((Product) null)); // Simple type matching
    }

    @PostMapping
    public ResponseEntity<?> createProduct(
            @RequestHeader(value = "X-User-Role", required = false) String userRole,
            @RequestBody Product product) {
        
        if (userRole == null || !userRole.equals("ROLE_ADMIN")) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("error", "Access denied. Admin role required."));
        }
        
        return ResponseEntity.status(HttpStatus.CREATED).body(productService.createProduct(product));
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateProduct(
            @RequestHeader(value = "X-User-Role", required = false) String userRole,
            @PathVariable String id,
            @RequestBody Product product) {
        
        if (userRole == null || !userRole.equals("ROLE_ADMIN")) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("error", "Access denied. Admin role required."));
        }

        return productService.updateProduct(id, product)
                .map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.status(HttpStatus.NOT_FOUND).build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteProduct(
            @RequestHeader(value = "X-User-Role", required = false) String userRole,
            @PathVariable String id) {
        
        if (userRole == null || !userRole.equals("ROLE_ADMIN")) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("error", "Access denied. Admin role required."));
        }

        if (productService.deleteProduct(id)) {
            return ResponseEntity.ok().body(Map.of("message", "Product deleted successfully"));
        }
        return ResponseEntity.status(HttpStatus.NOT_FOUND).build();
    }

    // Internal endpoint called by Order Service when order is paid
    @PostMapping("/purchase")
    public ResponseEntity<?> logPurchase(
            @RequestParam Long userId,
            @RequestParam String productId) {
        productService.logPurchase(userId, productId);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/recommendations")
    public ResponseEntity<List<Product>> getRecommendations(
            @RequestHeader(value = "X-User-Id", required = false) String headerUserId) {
        
        Long userId = null;
        if (headerUserId != null && !headerUserId.isEmpty()) {
            try {
                userId = Long.parseLong(headerUserId);
            } catch (NumberFormatException e) {
                // Ignore invalid ID formats, treat as cold start
            }
        }

        return ResponseEntity.ok(productService.getRecommendations(userId));
    }
}
