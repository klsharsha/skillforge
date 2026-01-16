package com.skillforge.authbackend.controller;

import com.skillforge.authbackend.model.*;
import com.skillforge.authbackend.repository.*;
import com.skillforge.authbackend.service.AdaptiveLearningService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.*;

@RestController
@RequestMapping("/progress")
@CrossOrigin(originPatterns = "*")
public class ProgressController {

    @Autowired
    private StudentProgressRepository progressRepository;

    @Autowired
    private AdaptiveLearningService adaptiveLearningService;

    @Autowired
    private CourseRepository courseRepository;

    @Autowired
    private TopicRepository topicRepository;

    @Autowired
    private QuizRepository quizRepository;

    @Autowired
    private QuizAttemptRepository quizAttemptRepository;

    /**
     * Get student's progress for all courses
     */
    @GetMapping
    public ResponseEntity<?> getStudentProgress(@RequestParam String email) {
        List<StudentProgress> progress = progressRepository.findByStudentEmail(email);
        return ResponseEntity.ok(progress);
    }

    /**
     * Get student's progress for a specific course - DYNAMIC calculation
     */
    @GetMapping("/course/{courseId}")
    public ResponseEntity<?> getCourseProgress(@RequestParam String email, @PathVariable Long courseId) {
        System.out.println("📥 GET /progress/course/" + courseId + "?email=" + email);
        
        List<StudentProgress> progress = progressRepository.findByStudentEmailAndCourseId(email, courseId);
        
        Map<String, Object> response = new HashMap<>();
        response.put("progress", progress);
        
        // Calculate progress DYNAMICALLY based on actual quiz attempts with isPassed = true
        int dynamicProgress = calculateProgressDynamically(email, courseId);
        response.put("overallCompletion", dynamicProgress);
        
        System.out.println("📊 Course Progress - Course: " + courseId + " | Student: " + email + " | Progress: " + dynamicProgress + "%");
        
        return ResponseEntity.ok(response);
    }

    /**
     * Calculate progress dynamically from quiz completion per topic
     */
    private Integer calculateProgressDynamically(String studentEmail, Long courseId) {
        System.out.println("🔄 DYNAMIC PROGRESS CALCULATION - Student: " + studentEmail + ", Course: " + courseId);
        
        try {
            // Get all topics in course
            List<Topic> topics = topicRepository.findByCourseId(courseId);
            if (topics.isEmpty()) {
                System.out.println("⚠️  No topics found for course " + courseId);
                return 0;
            }
            System.out.println("📚 Found " + topics.size() + " topics in course");
            
            // For each topic, calculate completion based on passed quizzes
            int totalTopicProgress = 0;
            int topicsWithQuizzes = 0;
            
            for (Topic topic : topics) {
                // Get all quizzes for this topic
                List<Quiz> quizzes = quizRepository.findByTopicId(topic.getId());
                
                if (quizzes.isEmpty()) {
                    System.out.println("  ⚠️ Topic '" + topic.getTitle() + "' has no quizzes, skipping");
                    continue;
                }
                
                int totalQuizzes = quizzes.size();
                
                // Count passed quizzes for this topic
                int passedCount = 0;
                for (Quiz quiz : quizzes) {
                    // Check if student has passed this quiz
                    List<QuizAttempt> attempts = quizAttemptRepository.findByStudentEmailAndQuizId(studentEmail, quiz.getId());
                    boolean hasPassed = attempts.stream().anyMatch(QuizAttempt::getIsPassed);
                    if (hasPassed) {
                        passedCount++;
                    }
                }
                
                int topicCompletion = (int) Math.round((passedCount * 100.0) / totalQuizzes);
                System.out.println("  📊 Topic: " + topic.getTitle() + " - " + passedCount + "/" + totalQuizzes + " quizzes passed (" + topicCompletion + "%)");
                
                totalTopicProgress += topicCompletion;
                topicsWithQuizzes++;
            }
            
            // If no topics have quizzes, return 0
            if (topicsWithQuizzes == 0) {
                System.out.println("⚠️  No topics with quizzes found");
                return 0;
            }
            
            int calculatedProgress = Math.round((float) totalTopicProgress / topicsWithQuizzes);
            
            System.out.println("📈 COURSE PROGRESS: " + calculatedProgress + "% (average across " + topicsWithQuizzes + " topics with quizzes)");
            return calculatedProgress;
            
        } catch (Exception e) {
            System.err.println("❌ Error calculating progress: " + e.getMessage());
            e.printStackTrace();
            return 0;
        }
    }

    /**
     * Update progress for a topic
     */
    @PostMapping("/topic/{topicId}")
    public ResponseEntity<?> updateTopicProgress(
            @RequestParam String email,
            @PathVariable Long topicId,
            @RequestParam Integer completion,
            @RequestParam(defaultValue = "0") Integer timeSpent) {
        
        StudentProgress progress = adaptiveLearningService.updateProgress(email, topicId, completion, timeSpent);
        return ResponseEntity.ok(progress);
    }

    /**
     * Get next suggested topic for student
     */
    @GetMapping("/next-suggestion")
    public ResponseEntity<?> getNextSuggestion(@RequestParam String email, @RequestParam Long courseId) {
        Topic nextTopic = adaptiveLearningService.getNextSuggestedTopic(email, courseId);
        
        if (nextTopic == null) {
            return ResponseEntity.ok(Map.of("message", "All topics completed!", "completed", true));
        }
        
        return ResponseEntity.ok(Map.of("topic", nextTopic, "completed", false));
    }

    /**
     * Get student's adaptive difficulty level
     */
    @GetMapping("/adaptive-level")
    public ResponseEntity<?> getAdaptiveLevel(@RequestParam String email) {
        String level = adaptiveLearningService.calculateAdaptiveDifficulty(email);
        return ResponseEntity.ok(Map.of("difficultyLevel", level));
    }

    /**
     * Get recent activity
     */
    @GetMapping("/recent")
    public ResponseEntity<?> getRecentActivity(@RequestParam String email) {
        List<StudentProgress> recentProgress = 
                progressRepository.findByStudentEmailOrderByLastAccessedAtDesc(email);
        
        return ResponseEntity.ok(recentProgress.stream().limit(5).toList());
    }
}
