package com.skillforge.authbackend.repository;

import com.skillforge.authbackend.model.Enrollment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface EnrollmentRepository extends JpaRepository<Enrollment, Long> {
    List<Enrollment> findByCourseId(Long courseId);
    Optional<Enrollment> findByCourseIdAndStudentEmail(Long courseId, String studentEmail);
    List<Enrollment> findByStudentEmail(String studentEmail);
}
