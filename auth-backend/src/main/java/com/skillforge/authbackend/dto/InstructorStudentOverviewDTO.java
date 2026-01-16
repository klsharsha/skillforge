package com.skillforge.authbackend.dto;

public class InstructorStudentOverviewDTO {
    private String studentEmail;
    private String studentName;
    private String topicName;
    private String quizName;
    private Integer score;
    private String date;
    private String status; // Passed/Failed
    private String currentLevel;
    
    public InstructorStudentOverviewDTO() {}
    
    public InstructorStudentOverviewDTO(String studentEmail, String studentName, 
                                       String topicName, String quizName, 
                                       Integer score, String date, String status,
                                       String currentLevel) {
        this.studentEmail = studentEmail;
        this.studentName = studentName;
        this.topicName = topicName;
        this.quizName = quizName;
        this.score = score;
        this.date = date;
        this.status = status;
        this.currentLevel = currentLevel;
    }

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

    public String getTopicName() {
        return topicName;
    }

    public void setTopicName(String topicName) {
        this.topicName = topicName;
    }

    public String getQuizName() {
        return quizName;
    }

    public void setQuizName(String quizName) {
        this.quizName = quizName;
    }

    public Integer getScore() {
        return score;
    }

    public void setScore(Integer score) {
        this.score = score;
    }

    public String getDate() {
        return date;
    }

    public void setDate(String date) {
        this.date = date;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public String getCurrentLevel() {
        return currentLevel;
    }

    public void setCurrentLevel(String currentLevel) {
        this.currentLevel = currentLevel;
    }
}
