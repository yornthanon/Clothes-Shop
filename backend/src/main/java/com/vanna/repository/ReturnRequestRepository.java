package com.vanna.repository;

import com.vanna.domain.ReturnRequest;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface ReturnRequestRepository extends JpaRepository<ReturnRequest, Long> {
    @Query("""
            SELECT r FROM ReturnRequest r
            JOIN FETCH r.order
            ORDER BY r.createdAt DESC
            """)
    List<ReturnRequest> findAllWithOrder();

    long countByStatus(String status);
}
