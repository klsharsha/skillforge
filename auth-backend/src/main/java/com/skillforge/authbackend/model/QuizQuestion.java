package com.skillforge.authbackend.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "quiz_questions")
public class QuizQuestion {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @ManyToOne
    @JoinColumn(name = "quiz_id")
    @JsonIgnore
    private Quiz quiz;
    
    @Column(nullable = false, length = 1000)
    private String questionText;
    
    @Column(nullable = false)
    private String questionType = "MULTIPLE_CHOICE"; // MULTIPLE_CHOICE, TRUE_FALSE, SHORT_ANSWER, MANUAL_TEXT
    
    @Column
    private Boolean requiresManualEvaluation = false; // TRUE for MANUAL_TEXT type questions
    
    @ElementCollection
    @CollectionTable(name = "quiz_question_options", joinColumns = @JoinColumn(name = "question_id"))
    @Column(name = "option_text")
    private List<String> options = new ArrayList<>();
    
    @Column(nullable = false)
    private String correctAnswer;
    
    @Column
    private String explanation; // Explanation shown after answering
    
    @Column
    private Integer points = 1; // Points awarded for correct answer

    @ElementCollection
    @CollectionTable(name = "quiz_question_categories", joinColumns = @JoinColumn(name = "question_id"))
    @Column(name = "category")
    private List<String> categories = new ArrayList<>(); // e.g., EASY, MEDIUM, HARD

    // Constructors
    public QuizQuestion() {}

    // Getters and Setters
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Quiz getQuiz() {
        return quiz;
    }

    public void setQuiz(Quiz quiz) {
        this.quiz = quiz;
    }

    public String getQuestionText() {
        return questionText;
    }

    public void setQuestionText(String questionText) {
        this.questionText = questionText;
    }

    public String getQuestionType() {
        return questionType;
    }

    public void setQuestionType(String questionType) {
        this.questionType = questionType;
    }

    public List<String> getOptions() {
        return options;
    }

    public void setOptions(List<String> options) {
        this.options = options;
    }

    public String getCorrectAnswer() {
        return correctAnswer;
    }

    public void setCorrectAnswer(String correctAnswer) {
        this.correctAnswer = correctAnswer;
    }

    public String getExplanation() {
        return explanation;
    }

    public void setExplanation(String explanation) {
        this.explanation = explanation;
    }

    public Integer getPoints() {
        return points;
    }

    public void setPoints(Integer points) {
        this.points = points;
    }

    public List<String> getCategories() {
        return categories;
    }

    public void setCategories(List<String> categories) {
        this.categories = categories;
    }

    public Boolean getRequiresManualEvaluation() {
        return requiresManualEvaluation;
    }

    public void setRequiresManualEvaluation(Boolean requiresManualEvaluation) {
        this.requiresManualEvaluation = requiresManualEvaluation;
    }
}
