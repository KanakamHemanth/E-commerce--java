package com.ecommerce.orderservice.dto;

import java.util.ArrayList;
import java.util.List;

public class CartDto {
    private Long userId;
    private List<CartItemDto> items = new ArrayList<>();

    public CartDto() {}

    public Long getUserId() {
        return userId;
    }

    public void setUserId(Long userId) {
        this.userId = userId;
    }

    public List<CartItemDto> getItems() {
        return items;
    }

    public void setItems(List<CartItemDto> items) {
        this.items = items;
    }
}
