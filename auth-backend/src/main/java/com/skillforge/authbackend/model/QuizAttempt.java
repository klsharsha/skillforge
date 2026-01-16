package com.skillforge.authbackend.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

@Entity
@Table(name = "quiz_attempts")
public class QuizAttempt {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(nullable = false)
    private String studentEmail;
    
    @ManyToOne
    @JoinColumn(name = "quiz_id")
    private Quiz quiz;
    
    @Column(nullable = false)
    private Integer score = 0; // Percentage score (0-100)
    
    @Column(nullable = false)
    private Integer correctAnswers = 0;
    
    @Column(nullable = false)
    private Integer totalQuestions = 0;
    
    @ElementCollection
    @CollectionTable(name = "quiz_attempt_answers", joinColumns = @JoinColumn(name = "attempt_id"))
    @MapKeyColumn(name = "question_id")
    @Column(name = "student_answer")
    private Map<Long, String> studentAnswers = new HashMap<>();
    
    @Column
    private LocalDateTime startedAt;
    
    @Column
    private LocalDateTime completedAt;
    
    @Column
    private Integer timeTakenMinutes;
    
    @Column(nullable = false)
    private Boolean isPassed = false;

    @Column
    private Boolean hasManualQuestions = false;
    
    @Column(length = 50)
    private String manualEvaluationStatus = "NOT_REQUIRED"; // NOT_REQUIRED, PENDING, COMPLETED
    
    @Column
    private Integer manualScore = 0;
    
    @Column
    private Integer autoGradedScore = 0;
    
    @Column
    private Integer finalScore = 0;

    // Constructors
    public QuizAttempt() {
        this.startedAt = LocalDateTime.now();
    }

    // Getters and Setters
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getStudentEmail() {
        return studentEmail;
    }

    public void setStudentEmail(String studentEmail) {
        this.studentEmail = studentEmail;
    }

    public Quiz getQuiz() {
        return quiz;
    }

    public void setQuiz(Quiz quiz) {
        this.quiz = quiz;
    }

    public Integer getScore() {
        return score;
    }

    public void setScore(Integer score) {
        this.score = score;
    }

    public Integer getCorrectAnswers() {
        return correctAnswers;
    }

    public void setCorrectAnswers(Integer correctAnswers) {
        this.correctAnswers = correctAnswers;
    }

    public Integer getTotalQuestions() {
        return totalQuestions;
    }

    public void setTotalQuestions(Integer totalQuestions) {
        this.totalQuestions = totalQuestions;
    }

    public Map<Long, String> getStudentAnswers() {
        return studentAnswers;
    }

    public void setStudentAnswers(Map<Long, String> studentAnswers) {
        this.studentAnswers = studentAnswers;
    }

    public LocalDateTime getStartedAt() {
        return startedAt;
    }

    public void setStartedAt(LocalDateTime startedAt) {
        this.startedAt = startedAt;
    }

    public LocalDateTime getCompletedAt() {
        return completedAt;
    }

    public void setCompletedAt(LocalDateTime completedAt) {
        this.completedAt = completedAt;
    }

    public Integer getTimeTakenMinutes() {
        return timeTakenMinutes;
    }

    public void setTimeTakenMinutes(Integer timeTakenMinutes) {
        this.timeTakenMinutes = timeTakenMinutes;
    }

    public Boolean getIsPassed() {
        return isPassed;
    }

    public void setIsPassed(Boolean isPassed) {
        this.isPassed = isPassed;
    }

    public Boolean getHasManualQuestions() {
        return hasManualQuestions;
    }

    public void setHasManualQuestions(Boolean hasManualQuestions) {
        this.hasManualQuestions = hasManualQuestions;
    }

    public String getManualEvaluationStatus() {
        return manualEvaluationStatus;
    }

    public void setManualEvaluationStatus(String manualEvaluationStatus) {
        this.manualEvaluationStatus = manualEvaluationStatus;
    }

    public Integer getManualScore() {
        return manualScore;
    }

    public void setManualScore(Integer manualScore) {
        this.manualScore = manualScore;
    }

    public Integer getAutoGradedScore() {
        return autoGradedScore;
    }

    public void setAutoGradedScore(Integer autoGradedScore) {
        this.autoGradedScore = autoGradedScore;
    }

    public Integer getFinalScore() {
        return finalScore;
    }

    public void setFinalScore(Integer finalScore) {
        this.finalScore = finalScore;
    }
}
