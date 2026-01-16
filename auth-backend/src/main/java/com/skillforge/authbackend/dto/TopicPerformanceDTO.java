package com.skillforge.authbackend.dto;

public class TopicPerformanceDTO {
    private Long topicId;
    private String topicName;
    private String courseName;
    private Integer averageScore;
    private Integer quizzesTaken;
    private Integer quizzesPassed;
    private Integer completionPercentage;
    private String currentLevel; // Beginner, Intermediate, Advanced
    
    public TopicPerformanceDTO() {}
    
    public TopicPerformanceDTO(Long topicId, String topicName, String courseName, 
                              Integer averageScore, Integer quizzesTaken, 
                              Integer quizzesPassed, Integer completionPercentage,
                              String currentLevel) {
        this.topicId = topicId;
        this.topicName = topicName;
        this.courseName = courseName;
        this.averageScore = averageScore;
        this.quizzesTaken = quizzesTaken;
        this.quizzesPassed = quizzesPassed;
        this.completionPercentage = completionPercentage;
        this.currentLevel = currentLevel;
    }

    // Getters and Setters
    public Long getTopicId() {
        return topicId;
    }

    public void setTopicId(Long topicId) {
        this.topicId = topicId;
    }

    public String getTopicName() {
        return topicName;
    }

    public void setTopicName(String topicName) {
        this.topicName = topicName;
    }

    public String getCourseName() {
        return courseName;
    }

    public void setCourseName(String courseName) {
        this.courseName = courseName;
    }

    public Integer getAverageScore() {
        return averageScore;
    }

    public void setAverageScore(Integer averageScore) {
        this.averageScore = averageScore;
    }

    public Integer getQuizzesTaken() {
        return quizzesTaken;
    }

    public void setQuizzesTaken(Integer quizzesTaken) {
        this.quizzesTaken = quizzesTaken;
    }

    public Integer getQuizzesPassed() {
        return quizzesPassed;
    }

    public void setQuizzesPassed(Integer quizzesPassed) {
        this.quizzesPassed = quizzesPassed;
    }

    public Integer getCompletionPercentage() {
        return completionPercentage;
    }

    public void setCompletionPercentage(Integer completionPercentage) {
        this.completionPercentage = completionPercentage;
    }

    public String getCurrentLevel() {
        return currentLevel;
    }

    public void setCurrentLevel(String currentLevel) {
        this.currentLevel = currentLevel;
    }
}
