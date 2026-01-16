package com.skillforge.authbackend.service;

import com.skillforge.authbackend.model.*;
import com.skillforge.authbackend.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.HashSet;
import java.util.Set;

@Service
public class AdaptiveLearningService {

    @Autowired
    private StudentProgressRepository progressRepository;

    @Autowired
    private QuizAttemptRepository attemptRepository;

    @Autowired
    private CourseRepository courseRepository;

    @Autowired
    private TopicRepository topicRepository;

    @Autowired
    private QuizRepository quizRepository;

    /**
     * Calculate adaptive difficulty level based on student performance
     * Heuristic Logic:
     * - Average score >= 80: Advanced
     * - Average score >= 60: Intermediate  
     * - Average score < 60: Beginner
     */
    public String calculateAdaptiveDifficulty(String studentEmail) {
        Double avgScore = attemptRepository.getAverageScoreByStudent(studentEmail);
        
        if (avgScore == null || avgScore < 60) {
            return "Beginner";
        } else if (avgScore < 80) {
            return "Intermediate";
        } else {
            return "Advanced";
        }
    }

    /**
     * Get next suggested topic for a student based on progress and performance
     */
    public Topic getNextSuggestedTopic(String studentEmail, Long courseId) {
        // Get student's completed topics
        List<StudentProgress> completedProgress = progressRepository
                .findByStudentEmailAndIsCompletedTrue(studentEmail);

        // Get all topics in the course
        Course course = courseRepository.findById(courseId).orElse(null);
        if (course == null) return null;

        // Find first incomplete topic
        for (Topic topic : course.getTopics()) {
            boolean isCompleted = completedProgress.stream()
                    .anyMatch(p -> p.getTopic().getId().equals(topic.getId()));
            
            if (!isCompleted) {
                return topic;
            }
        }

        return null; // All topics completed
    }

    /**
     * Update student progress for a topic
     */
    public StudentProgress updateProgress(String studentEmail, Long topicId, 
                                         Integer completionPercentage, Integer timeSpent) {
        Optional<StudentProgress> existingProgress = 
                progressRepository.findByStudentEmailAndTopicId(studentEmail, topicId);

        StudentProgress progress;
        if (existingProgress.isPresent()) {
            progress = existingProgress.get();
        } else {
            progress = new StudentProgress();
            progress.setStudentEmail(studentEmail);
            Topic topic = topicRepository.findById(topicId).orElse(null);
            progress.setTopic(topic);
            if (topic != null) {
                progress.setCourse(topic.getCourse());
            }
        }

        progress.setCompletionPercentage(completionPercentage);
        progress.setTimeSpentMinutes(progress.getTimeSpentMinutes() + timeSpent);
        progress.setLastAccessedAt(LocalDateTime.now());

        if (completionPercentage >= 100) {
            progress.setIsCompleted(true);
            progress.setCompletedAt(LocalDateTime.now());
        }

        // Update difficulty level based on quiz performance
        progress.setCurrentDifficultyLevel(calculateAdaptiveDifficulty(studentEmail));

        return progressRepository.save(progress);
    }

    /**
     * Get overall progress for a student in a course
     * Progress = (unique completed quizzes / total quizzes) * 100
     */
    public Integer getCourseProgress(String studentEmail, Long courseId) {
        System.out.println("🔍 getCourseProgress called - Student: " + studentEmail + ", Course: " + courseId);
        
        // Get all topics in the course
        Course course = courseRepository.findById(courseId).orElse(null);
        if (course == null) {
            System.out.println("❌ Course not found: " + courseId);
            return 0;
        }
        
        System.out.println("✓ Course found: " + course.getTitle());

        // Get all quizzes for this course
        Set<Long> allQuizIds = new HashSet<>();
        List<Topic> courseTopics = topicRepository.findByCourseId(courseId);
        System.out.println("📚 Found " + courseTopics.size() + " topics in course");
        
        for (Topic topic : courseTopics) {
            System.out.println("  📖 Topic: " + topic.getTitle());
            List<Quiz> quizzes = quizRepository.findByTopicId(topic.getId());
            System.out.println("    Found " + quizzes.size() + " quizzes");
            for (Quiz quiz : quizzes) {
                allQuizIds.add(quiz.getId());
                System.out.println("      ✓ Quiz ID: " + quiz.getId() + " - " + quiz.getTitle());
            }
        }

        int totalQuizzes = allQuizIds.size();
        System.out.println("📊 Total unique quizzes in course: " + totalQuizzes);
        
        if (totalQuizzes == 0) {
            System.out.println("⚠️  No quizzes found for course: " + courseId);
            return 0;
        }

        // Get completed (passed) quiz attempts for this student
        List<QuizAttempt> passedAttempts = attemptRepository.findByStudentEmailAndIsPassedTrue(studentEmail);
        System.out.println("✓ Found " + passedAttempts.size() + " passed quiz attempts for student");
        
        // Count unique quizzes from this course that have been completed (isPassed = true)
        Set<Long> completedQuizIds = new HashSet<>();
        for (QuizAttempt attempt : passedAttempts) {
            if (attempt.getQuiz() != null) {
                Long quizId = attempt.getQuiz().getId();
                System.out.println("  Checking attempt for quiz " + quizId + " - isPassed: " + attempt.getIsPassed());
                // Check if this quiz belongs to this course
                if (allQuizIds.contains(quizId)) {
                    completedQuizIds.add(quizId);
                    System.out.println("    ✓ This quiz belongs to course " + courseId);
                }
            }
        }

        int completedQuizzes = completedQuizIds.size();
        int progress = totalQuizzes > 0 ? Math.round((completedQuizzes * 100.0f) / totalQuizzes) : 0;
        
        System.out.println("📈 PROGRESS RESULT - Course: " + courseId + 
                         " | Student: " + studentEmail +
                         " | Completed: " + completedQuizzes + "/" + totalQuizzes +
                         " | Progress: " + progress + "%");
        
        return progress;
    }
}
