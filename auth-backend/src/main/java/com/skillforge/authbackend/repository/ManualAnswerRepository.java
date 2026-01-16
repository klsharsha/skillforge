package com.skillforge.authbackend.repository;

import com.skillforge.authbackend.model.ManualAnswer;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ManualAnswerRepository extends JpaRepository<ManualAnswer, Long> {
    
    List<ManualAnswer> findByAttemptId(Long attemptId);
    
    List<ManualAnswer> findByEvaluationStatus(String status);
    
    List<ManualAnswer> findByAttemptIdAndEvaluationStatus(Long attemptId, String status);
    
    List<ManualAnswer> findByEvaluatedBy(String instructorEmail);
    
    long countByEvaluationStatus(String status);
}
