package com.ecommerce.productservice.service;

import com.ecommerce.productservice.model.Product;
import com.ecommerce.productservice.model.PurchaseHistory;
import com.ecommerce.productservice.repository.ProductRepository;
import com.ecommerce.productservice.repository.PurchaseHistoryRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.stream.Collectors;

@Service
public class ProductService {

    private final ProductRepository productRepository;
    private final PurchaseHistoryRepository purchaseHistoryRepository;

    @Autowired
    public ProductService(ProductRepository productRepository, PurchaseHistoryRepository purchaseHistoryRepository) {
        this.productRepository = productRepository;
        this.purchaseHistoryRepository = purchaseHistoryRepository;
    }

    public List<Product> getAllProducts(String category, String search) {
        List<Product> list;
        if (category != null && !category.isEmpty() && !"All".equalsIgnoreCase(category)) {
            list = productRepository.findByCategory(category);
        } else {
            list = productRepository.findAll();
        }

        if (search != null && !search.trim().isEmpty()) {
            String s = search.trim().toLowerCase();
            return list.stream().filter(p -> 
                (p.getName() != null && p.getName().toLowerCase().contains(s)) ||
                (p.getCategory() != null && p.getCategory().toLowerCase().contains(s)) ||
                (p.getDescription() != null && p.getDescription().toLowerCase().contains(s))
            ).collect(Collectors.toList());
        }
        return list;
    }

    public Optional<Product> getProductById(String id) {
        return productRepository.findById(id);
    }

    public Product createProduct(Product product) {
        return productRepository.save(product);
    }

    public Optional<Product> updateProduct(String id, Product updatedProduct) {
        return productRepository.findById(id)
                .map(existingProduct -> {
                    existingProduct.setName(updatedProduct.getName());
                    existingProduct.setDescription(updatedProduct.getDescription());
                    existingProduct.setPrice(updatedProduct.getPrice());
                    existingProduct.setCategory(updatedProduct.getCategory());
                    existingProduct.setImageUrl(updatedProduct.getImageUrl());
                    existingProduct.setStock(updatedProduct.getStock());
                    existingProduct.setRating(updatedProduct.getRating());
                    return productRepository.save(existingProduct);
                });
    }

    public boolean deleteProduct(String id) {
        if (productRepository.existsById(id)) {
            productRepository.deleteById(id);
            return true;
        }
        return false;
    }

    public void logPurchase(Long userId, String productId) {
        purchaseHistoryRepository.save(new PurchaseHistory(userId, productId));
        
        // Also update product stock dynamically
        productRepository.findById(productId).ifPresent(product -> {
            if (product.getStock() > 0) {
                product.setStock(product.getStock() - 1);
                productRepository.save(product);
            }
        });
    }

    public List<Product> getRecommendations(Long userId) {
        // Cold start fallback: get top rated products if user is anonymous or has no history
        if (userId == null) {
            return getPopularProducts(5);
        }

        // 1. Get products purchased by the target user
        List<PurchaseHistory> userPurchases = purchaseHistoryRepository.findByUserId(userId);
        if (userPurchases.isEmpty()) {
            return getPopularProducts(5);
        }

        List<String> targetUserProductIds = userPurchases.stream()
                .map(PurchaseHistory::getProductId)
                .collect(Collectors.toList());

        // 2. Find purchase history of other users who purchased any of these products
        List<PurchaseHistory> similarPurchases = purchaseHistoryRepository.findByProductIdIn(targetUserProductIds);

        // Find similar user IDs (excluding the target user)
        Set<Long> similarUserIds = similarPurchases.stream()
                .map(PurchaseHistory::getUserId)
                .filter(id -> !id.equals(userId))
                .collect(Collectors.toSet());

        if (similarUserIds.isEmpty()) {
            // No other users bought the same items. Let's recommend items in the same categories
            return getRecommendationsByCategory(targetUserProductIds, 5);
        }

        // 3. Find other products purchased by these similar users
        List<PurchaseHistory> candidatePurchases = new ArrayList<>();
        for (Long simUserId : similarUserIds) {
            candidatePurchases.addAll(purchaseHistoryRepository.findByUserId(simUserId));
        }

        // Count frequency of each candidate product
        Map<String, Integer> productScores = new HashMap<>();
        for (PurchaseHistory purchase : candidatePurchases) {
            String prodId = purchase.getProductId();
            // Don't recommend products the target user already bought
            if (!targetUserProductIds.contains(prodId)) {
                productScores.put(prodId, productScores.getOrDefault(prodId, 0) + 1);
            }
        }

        if (productScores.isEmpty()) {
            return getRecommendationsByCategory(targetUserProductIds, 5);
        }

        // Sort products by score descending
        List<String> recommendedIds = productScores.entrySet().stream()
                .sorted(Map.Entry.<String, Integer>comparingByValue().reversed())
                .limit(5)
                .map(Map.Entry::getKey)
                .collect(Collectors.toList());

        // Fetch product entities
        List<Product> recommendations = new ArrayList<>();
        productRepository.findAllById(recommendedIds).forEach(recommendations::add);

        // Fill remaining slots with popular products if we have fewer than 3 recommendations
        if (recommendations.size() < 3) {
            List<Product> populars = getPopularProducts(5);
            for (Product p : populars) {
                if (recommendations.size() >= 5) break;
                if (!targetUserProductIds.contains(p.getId()) && recommendations.stream().noneMatch(r -> r.getId().equals(p.getId()))) {
                    recommendations.add(p);
                }
            }
        }

        return recommendations;
    }

    private List<Product> getPopularProducts(int limit) {
        return productRepository.findAll().stream()
                .sorted(Comparator.comparing(Product::getRating, Comparator.nullsLast(Comparator.reverseOrder())))
                .limit(limit)
                .collect(Collectors.toList());
    }

    private List<Product> getRecommendationsByCategory(List<String> purchasedIds, int limit) {
        // Find categories of purchased items
        Set<String> categories = new HashSet<>();
        productRepository.findAllById(purchasedIds).forEach(p -> categories.add(p.getCategory()));

        List<Product> candidates = new ArrayList<>();
        for (String category : categories) {
            candidates.addAll(productRepository.findByCategory(category));
        }

        return candidates.stream()
                .filter(p -> !purchasedIds.contains(p.getId()))
                .distinct()
                .sorted(Comparator.comparing(Product::getRating, Comparator.nullsLast(Comparator.reverseOrder())))
                .limit(limit)
                .collect(Collectors.toList());
    }
}
