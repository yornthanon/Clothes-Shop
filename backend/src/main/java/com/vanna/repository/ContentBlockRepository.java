package com.vanna.repository;

import com.vanna.domain.ContentBlock;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface ContentBlockRepository extends JpaRepository<ContentBlock, Long> {
    Optional<ContentBlock> findBySlot(String slot);
}
