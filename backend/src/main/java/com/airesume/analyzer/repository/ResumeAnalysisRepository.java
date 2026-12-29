package com.airesume.analyzer.repository;

import com.airesume.analyzer.entity.ResumeAnalysis;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

/**
 * Spring Data JPA repository for ResumeAnalysis records.
 */
@Repository
public interface ResumeAnalysisRepository extends JpaRepository<ResumeAnalysis, Long> {

    List<ResumeAnalysis> findAllByOrderByCreatedAtDesc();

    List<ResumeAnalysis> findTop5ByOrderByCreatedAtDesc();

    @Query("SELECT AVG(r.resumeScore) FROM ResumeAnalysis r")
    Double findAverageResumeScore();

    @Query("SELECT AVG(r.matchPercentage) FROM ResumeAnalysis r WHERE r.matchPercentage IS NOT NULL")
    Double findAverageMatchPercentage();
}
