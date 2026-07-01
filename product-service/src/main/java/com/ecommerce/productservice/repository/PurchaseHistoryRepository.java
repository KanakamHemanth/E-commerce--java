package com.ecommerce.productservice.repository;

import com.ecommerce.productservice.model.PurchaseHistory;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface PurchaseHistoryRepository extends MongoRepository<PurchaseHistory, String> {
    List<PurchaseHistory> findByUserId(Long userId);
    List<PurchaseHistory> findByProductId(String productId);
    List<PurchaseHistory> findByProductIdIn(List<String> productIds);
}
