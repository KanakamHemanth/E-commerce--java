package com.ecommerce.cartservice.service;

import com.ecommerce.cartservice.model.Cart;
import com.ecommerce.cartservice.model.CartItem;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Service;

import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.TimeUnit;

@Service
public class CartService {

    private final RedisTemplate<String, Object> redisTemplate;
    private static final String KEY_PREFIX = "cart:";
    private static final long TTL_DAYS = 7;

    // Local in-memory fallback cache if Redis is unavailable
    private final ConcurrentHashMap<Long, Cart> localFallbackMap = new ConcurrentHashMap<>();
    private boolean useLocalFallback = false;

    @Autowired
    public CartService(RedisTemplate<String, Object> redisTemplate) {
        this.redisTemplate = redisTemplate;
    }

    private String getCartKey(Long userId) {
        return KEY_PREFIX + userId;
    }

    public Cart getCart(Long userId) {
        if (useLocalFallback) {
            return localFallbackMap.computeIfAbsent(userId, id -> new Cart(id));
        }

        try {
            String key = getCartKey(userId);
            Cart cart = (Cart) redisTemplate.opsForValue().get(key);
            if (cart == null) {
                cart = new Cart(userId);
            }
            return cart;
        } catch (Exception e) {
            System.err.println(">>> Redis connection failed. Falling back to local in-memory Cart caching. Error: " + e.getMessage());
            useLocalFallback = true;
            return localFallbackMap.computeIfAbsent(userId, id -> new Cart(id));
        }
    }

    public Cart addItemToCart(Long userId, CartItem item) {
        Cart cart = getCart(userId);
        boolean itemExists = false;
        
        for (CartItem existingItem : cart.getItems()) {
            if (existingItem.getProductId().equals(item.getProductId())) {
                existingItem.setQuantity(existingItem.getQuantity() + item.getQuantity());
                itemExists = true;
                break;
            }
        }
        
        if (!itemExists) {
            cart.getItems().add(item);
        }
        
        saveCart(cart);
        return cart;
    }

    public Cart removeItemFromCart(Long userId, String productId) {
        Cart cart = getCart(userId);
        cart.getItems().removeIf(item -> item.getProductId().equals(productId));
        saveCart(cart);
        return cart;
    }

    public void clearCart(Long userId) {
        if (useLocalFallback) {
            localFallbackMap.remove(userId);
            return;
        }

        try {
            String key = getCartKey(userId);
            redisTemplate.delete(key);
        } catch (Exception e) {
            System.err.println(">>> Redis clear operation failed: " + e.getMessage());
            useLocalFallback = true;
            localFallbackMap.remove(userId);
        }
    }

    private void saveCart(Cart cart) {
        if (useLocalFallback) {
            localFallbackMap.put(cart.getUserId(), cart);
            return;
        }

        try {
            String key = getCartKey(cart.getUserId());
            redisTemplate.opsForValue().set(key, cart, TTL_DAYS, TimeUnit.DAYS);
        } catch (Exception e) {
            System.err.println(">>> Redis save operation failed: " + e.getMessage());
            useLocalFallback = true;
            localFallbackMap.put(cart.getUserId(), cart);
        }
    }
}
