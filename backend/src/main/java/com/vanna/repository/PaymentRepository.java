package com.vanna.repository;

import com.vanna.domain.Payment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

public interface PaymentRepository extends JpaRepository<Payment, Long> {

    @Query("""
            SELECT p FROM Payment p
            JOIN FETCH p.order o
            JOIN FETCH o.user
            WHERE p.id = :id
            """)
    Optional<Payment> findByIdWithOrder(@Param("id") Long id);

    @Query("""
            SELECT p FROM Payment p
            WHERE p.order.id = :orderId
              AND p.provider = 'bakong'
              AND p.status = 'pending'
              AND (p.expiresAt IS NULL OR p.expiresAt > :now)
            ORDER BY p.id DESC
            """)
    List<Payment> findActiveBakongPending(@Param("orderId") Long orderId, @Param("now") Instant now);

    @Query("""
            SELECT p FROM Payment p
            WHERE p.order.id = :orderId
              AND p.provider = 'payway'
              AND p.status = 'pending'
              AND (p.expiresAt IS NULL OR p.expiresAt > :now)
            ORDER BY p.id DESC
            """)
    List<Payment> findActivePaywayPending(@Param("orderId") Long orderId, @Param("now") Instant now);

    @Query("""
            SELECT p FROM Payment p
            JOIN FETCH p.order o
            LEFT JOIN FETCH o.user
            WHERE p.billNumber = :billNumber
            """)
    Optional<Payment> findByBillNumberWithOrder(@Param("billNumber") String billNumber);

    boolean existsByBillNumber(String billNumber);

    List<Payment> findByOrderIdAndProviderAndStatus(Long orderId, String provider, String status);
}
