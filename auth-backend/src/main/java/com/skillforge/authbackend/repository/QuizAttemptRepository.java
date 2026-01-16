package com.skillforge.authbackend.repository;

import com.skillforge.authbackend.model.QuizAttempt;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface QuizAttemptRepository extends JpaRepository<QuizAttempt, Long> {
    
    List<QuizAttempt> findByStudentEmail(String studentEmail);
    
    List<QuizAttempt> findByStudentEmailAndQuizId(String studentEmail, Long quizId);

    @Query("SELECT qa FROM QuizAttempt qa WHERE qa.studentEmail = :studentEmail AND qa.isPassed = true ORDER BY qa.completedAt DESC")
    List<QuizAttempt> findByStudentEmailAndIsPassedTrue(String studentEmail);
    
    @Query("SELECT AVG(qa.score) FROM QuizAttempt qa WHERE qa.studentEmail = :studentEmail")
    Double getAverageScoreByStudent(String studentEmail);
    
    @Query("SELECT qa FROM QuizAttempt qa WHERE qa.studentEmail = :studentEmail ORDER BY qa.completedAt DESC")
    List<QuizAttempt> findRecentAttemptsByStudent(String studentEmail);
    
    // Count passed quiz attempts by student
    @Query("SELECT COUNT(DISTINCT qa.quiz.id) FROM QuizAttempt qa WHERE qa.studentEmail = :studentEmail AND qa.isPassed = true")
    Integer countPassedQuizzesByStudent(String studentEmail);
    
    // Find quiz attempts pending manual evaluation
    @Query("SELECT qa FROM QuizAttempt qa WHERE qa.manualEvaluationStatus = 'PENDING' ORDER BY qa.completedAt DESC")
    List<QuizAttempt> findPendingManualEvaluations();
}
