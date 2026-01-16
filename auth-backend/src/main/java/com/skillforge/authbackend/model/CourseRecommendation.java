package com.skillforge.authbackend.model;

import jakarta.persistence.*;

@Entity
@Table(name = "course_recommendations")
public class CourseRecommendation {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @ManyToOne
    @JoinColumn(name = "source_course_id", nullable = false)
    private Course sourceCourse;
    
    @ManyToOne
    @JoinColumn(name = "recommended_course_id", nullable = false)
    private Course recommendedCourse;
    
    @Column(length = 50)
    private String difficultyLevel; // BEGINNER, INTERMEDIATE, ADVANCED
    
    @Column(length = 500)
    private String recommendationReason;
    
    @Column
    private Integer orderPriority = 0;

    // Constructors
    public CourseRecommendation() {}

    public CourseRecommendation(Course sourceCourse, Course recommendedCourse, String difficultyLevel, String reason) {
        this.sourceCourse = sourceCourse;
        this.recommendedCourse = recommendedCourse;
        this.difficultyLevel = difficultyLevel;
        this.recommendationReason = reason;
    }

    // Getters and Setters
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Course getSourceCourse() {
        return sourceCourse;
    }

    public void setSourceCourse(Course sourceCourse) {
        this.sourceCourse = sourceCourse;
    }

    public Course getRecommendedCourse() {
        return recommendedCourse;
    }

    public void setRecommendedCourse(Course recommendedCourse) {
        this.recommendedCourse = recommendedCourse;
    }

    public String getDifficultyLevel() {
        return difficultyLevel;
    }

    public void setDifficultyLevel(String difficultyLevel) {
        this.difficultyLevel = difficultyLevel;
    }

    public String getRecommendationReason() {
        return recommendationReason;
    }

    public void setRecommendationReason(String recommendationReason) {
        this.recommendationReason = recommendationReason;
    }

    public Integer getOrderPriority() {
        return orderPriority;
    }

    public void setOrderPriority(Integer orderPriority) {
        this.orderPriority = orderPriority;
    }
}
