package com.skillforge.authbackend.dto;

import java.util.List;

public class StudentAnalyticsDTO {
    private String studentEmail;
    private String studentName;
    private Integer totalQuizzesTaken;
    private Integer totalQuizzesPassed;
    private Double overallAverageScore;
    private Integer totalTopicsEnrolled;
    private Integer totalTopicsCompleted;
    private String currentAdaptiveLevel;
    private List<TopicPerformanceDTO> topicPerformances;
    private List<String> strengths; // Topics with >80% score
    private List<String> weaknesses; // Topics with <60% score
    
    public StudentAnalyticsDTO() {}

    // Getters and Setters
    public String getStudentEmail() {
        return studentEmail;
    }

    public void setStudentEmail(String studentEmail) {
        this.studentEmail = studentEmail;
    }

    public String getStudentName() {
        return studentName;
    }

    public void setStudentName(String studentName) {
        this.studentName = studentName;
    }

    public Integer getTotalQuizzesTaken() {
        return totalQuizzesTaken;
    }

    public void setTotalQuizzesTaken(Integer totalQuizzesTaken) {
        this.totalQuizzesTaken = totalQuizzesTaken;
    }

    public Integer getTotalQuizzesPassed() {
        return totalQuizzesPassed;
    }

    public void setTotalQuizzesPassed(Integer totalQuizzesPassed) {
        this.totalQuizzesPassed = totalQuizzesPassed;
    }

    public Double getOverallAverageScore() {
        return overallAverageScore;
    }

    public void setOverallAverageScore(Double overallAverageScore) {
        this.overallAverageScore = overallAverageScore;
    }

    public Integer getTotalTopicsEnrolled() {
        return totalTopicsEnrolled;
    }

    public void setTotalTopicsEnrolled(Integer totalTopicsEnrolled) {
        this.totalTopicsEnrolled = totalTopicsEnrolled;
    }

    public Integer getTotalTopicsCompleted() {
        return totalTopicsCompleted;
    }

    public void setTotalTopicsCompleted(Integer totalTopicsCompleted) {
        this.totalTopicsCompleted = totalTopicsCompleted;
    }

    public String getCurrentAdaptiveLevel() {
        return currentAdaptiveLevel;
    }

    public void setCurrentAdaptiveLevel(String currentAdaptiveLevel) {
        this.currentAdaptiveLevel = currentAdaptiveLevel;
    }

    public List<TopicPerformanceDTO> getTopicPerformances() {
        return topicPerformances;
    }

    public void setTopicPerformances(List<TopicPerformanceDTO> topicPerformances) {
        this.topicPerformances = topicPerformances;
    }

    public List<String> getStrengths() {
        return strengths;
    }

    public void setStrengths(List<String> strengths) {
        this.strengths = strengths;
    }

    public List<String> getWeaknesses() {
        return weaknesses;
    }

    public void setWeaknesses(List<String> weaknesses) {
        this.weaknesses = weaknesses;
    }
}
