package com.vanna.repository;

import com.vanna.domain.Gender;
import com.vanna.domain.Product;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface ProductRepository extends JpaRepository<Product, Long> {
    Optional<Product> findBySlug(String slug);

    @Query("""
            SELECT p FROM Product p
            LEFT JOIN FETCH p.category
            ORDER BY p.createdAt DESC
            """)
    List<Product> findAllWithCategory();

    @Query("""
            SELECT DISTINCT p FROM Product p
            LEFT JOIN FETCH p.category
            LEFT JOIN FETCH p.variants
            WHERE p.id = :id
            """)
    Optional<Product> findByIdWithDetails(@Param("id") Long id);

    @Query("""
            SELECT DISTINCT p FROM Product p
            LEFT JOIN FETCH p.category
            LEFT JOIN FETCH p.variants
            WHERE p.active = true
            ORDER BY p.createdAt DESC
            """)
    List<Product> findAllActive();

    @Query("""
            SELECT DISTINCT p FROM Product p
            LEFT JOIN FETCH p.category
            LEFT JOIN FETCH p.variants
            WHERE p.active = true
              AND p.category.slug = :categorySlug
            ORDER BY p.createdAt DESC
            """)
    List<Product> findActiveByCategory(@Param("categorySlug") String categorySlug);

    @Query("""
            SELECT DISTINCT p FROM Product p
            LEFT JOIN FETCH p.category
            LEFT JOIN FETCH p.variants
            WHERE p.active = true
              AND p.gender = :gender
            ORDER BY p.createdAt DESC
            """)
    List<Product> findActiveByGender(@Param("gender") Gender gender);

    @Query("""
            SELECT DISTINCT p FROM Product p
            LEFT JOIN FETCH p.category
            LEFT JOIN FETCH p.variants
            WHERE p.active = true
              AND LOWER(p.name) LIKE LOWER(CONCAT('%', :q, '%'))
            ORDER BY p.createdAt DESC
            """)
    List<Product> findActiveByName(@Param("q") String q);

    @Query("""
            SELECT DISTINCT p FROM Product p
            LEFT JOIN FETCH p.category
            LEFT JOIN FETCH p.variants
            WHERE p.featured = true AND p.active = true
            ORDER BY p.createdAt DESC
            """)
    List<Product> findFeaturedActive();
}
