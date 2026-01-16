package com.skillforge.authbackend.repository;

import com.skillforge.authbackend.model.CourseRecommendation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CourseRecommendationRepository extends JpaRepository<CourseRecommendation, Long> {
    
    List<CourseRecommendation> findBySourceCourseId(Long sourceCourseId);
    
    List<CourseRecommendation> findBySourceCourseIdAndDifficultyLevel(Long sourceCourseId, String difficultyLevel);
    
    List<CourseRecommendation> findBySourceCourseIdOrderByOrderPriorityAsc(Long sourceCourseId);
}
