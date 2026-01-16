package com.skillforge.authbackend.repository;

import com.skillforge.authbackend.model.CourseCompletion;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface CourseCompletionRepository extends JpaRepository<CourseCompletion, Long> {
    
    List<CourseCompletion> findByStudentEmail(String studentEmail);
    
    List<CourseCompletion> findByCourseId(Long courseId);
    
    Optional<CourseCompletion> findByStudentEmailAndCourseId(String studentEmail, Long courseId);
    
    boolean existsByStudentEmailAndCourseId(String studentEmail, Long courseId);
}
