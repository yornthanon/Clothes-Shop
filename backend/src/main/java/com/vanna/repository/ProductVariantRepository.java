package com.vanna.repository;

import com.vanna.domain.ProductVariant;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface ProductVariantRepository extends JpaRepository<ProductVariant, Long> {
    @Query("""
            SELECT v FROM ProductVariant v
            JOIN FETCH v.product p
            LEFT JOIN FETCH p.category
            ORDER BY p.name, v.size, v.color
            """)
    List<ProductVariant> findAllWithProduct();

    long countByStockLessThanEqual(int stock);
}
