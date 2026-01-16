package com.skillforge.authbackend.dto;

import java.time.LocalDateTime;

public class SkillProgressionDTO {
    private LocalDateTime date;
    private String topicName;
    private String courseName;
    private String difficultyLevel; // Beginner, Intermediate, Advanced
    private Integer levelNumeric; // 1, 2, 3 for chart plotting
    private Integer averageScore;
    private Integer completionPercentage;
    
    public SkillProgressionDTO() {}
    
    public SkillProgressionDTO(LocalDateTime date, String topicName, String courseName,
                              String difficultyLevel, Integer averageScore, 
                              Integer completionPercentage) {
        this.date = date;
        this.topicName = topicName;
        this.courseName = courseName;
        this.difficultyLevel = difficultyLevel;
        this.averageScore = averageScore;
        this.completionPercentage = completionPercentage;
        this.levelNumeric = convertLevelToNumeric(difficultyLevel);
    }

    private Integer convertLevelToNumeric(String level) {
        if (level == null) return 1;
        switch (level.toLowerCase()) {
            case "beginner":
                return 1;
            case "intermediate":
                return 2;
            case "advanced":
                return 3;
            default:
                return 1;
        }
    }

    // Getters and Setters
    public LocalDateTime getDate() {
        return date;
    }

    public void setDate(LocalDateTime date) {
        this.date = date;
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

    public String getDifficultyLevel() {
        return difficultyLevel;
    }

    public void setDifficultyLevel(String difficultyLevel) {
        this.difficultyLevel = difficultyLevel;
        this.levelNumeric = convertLevelToNumeric(difficultyLevel);
    }

    public Integer getLevelNumeric() {
        return levelNumeric;
    }

    public void setLevelNumeric(Integer levelNumeric) {
        this.levelNumeric = levelNumeric;
    }

    public Integer getAverageScore() {
        return averageScore;
    }

    public void setAverageScore(Integer averageScore) {
        this.averageScore = averageScore;
    }

    public Integer getCompletionPercentage() {
        return completionPercentage;
    }

    public void setCompletionPercentage(Integer completionPercentage) {
        this.completionPercentage = completionPercentage;
    }
}
