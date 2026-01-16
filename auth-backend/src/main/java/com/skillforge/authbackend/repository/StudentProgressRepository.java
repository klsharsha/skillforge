package com.skillforge.authbackend.repository;

import com.skillforge.authbackend.model.StudentProgress;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface StudentProgressRepository extends JpaRepository<StudentProgress, Long> {
    
    List<StudentProgress> findByStudentEmail(String studentEmail);
    
    @Query("SELECT sp FROM StudentProgress sp WHERE sp.studentEmail = :studentEmail AND sp.course.id = :courseId")
    List<StudentProgress> findByStudentEmailAndCourseId(@Param("studentEmail") String studentEmail, @Param("courseId") Long courseId);
    
    Optional<StudentProgress> findByStudentEmailAndTopicId(String studentEmail, Long topicId);
    
    List<StudentProgress> findByStudentEmailAndIsCompletedTrue(String studentEmail);
    
    List<StudentProgress> findByStudentEmailOrderByLastAccessedAtDesc(String studentEmail);
}
