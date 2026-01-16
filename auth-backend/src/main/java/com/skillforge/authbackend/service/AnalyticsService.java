package com.skillforge.authbackend.service;

import com.skillforge.authbackend.dto.*;
import com.skillforge.authbackend.model.*;
import com.skillforge.authbackend.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class AnalyticsService {

    @Autowired
    private QuizAttemptRepository quizAttemptRepository;

    @Autowired
    private StudentProgressRepository progressRepository;

    @Autowired
    private UserRepository userRepository;

    /**
     * Get topic-wise performance for a student (for pie chart)
     */
    public List<TopicPerformanceDTO> getTopicWisePerformance(String studentEmail) {
        List<StudentProgress> progressList = progressRepository.findByStudentEmail(studentEmail);
        List<TopicPerformanceDTO> performances = new ArrayList<>();

        for (StudentProgress progress : progressList) {
            if (progress.getTopic() == null) continue;
            
            Topic topic = progress.getTopic();
            Course course = progress.getCourse();
            
            // Get quiz attempts for this topic
            List<QuizAttempt> attempts = quizAttemptRepository.findByStudentEmail(studentEmail)
                    .stream()
                    .filter(qa -> qa.getQuiz() != null && 
                                  qa.getQuiz().getTopic() != null &&
                                  qa.getQuiz().getTopic().getId().equals(topic.getId()))
                    .collect(Collectors.toList());
            
            int totalAttempts = attempts.size();
            int passedAttempts = (int) attempts.stream().filter(QuizAttempt::getIsPassed).count();
            
            // Calculate average score
            int avgScore = attempts.isEmpty() ? 0 : 
                          (int) attempts.stream()
                                  .mapToInt(QuizAttempt::getScore)
                                  .average()
                                  .orElse(0);
            
            TopicPerformanceDTO dto = new TopicPerformanceDTO(
                topic.getId(),
                topic.getTitle(),
                course != null ? course.getTitle() : "N/A",
                avgScore,
                totalAttempts,
                passedAttempts,
                progress.getCompletionPercentage(),
                progress.getCurrentDifficultyLevel()
            );
            
            performances.add(dto);
        }

        return performances;
    }

    /**
     * Get skill progression over time (for line chart)
     */
    public List<SkillProgressionDTO> getSkillProgression(String studentEmail) {
        List<StudentProgress> progressList = progressRepository
                .findByStudentEmailOrderByLastAccessedAtDesc(studentEmail);
        
        List<SkillProgressionDTO> progressions = new ArrayList<>();

        for (StudentProgress progress : progressList) {
            if (progress.getTopic() == null) continue;
            
            SkillProgressionDTO dto = new SkillProgressionDTO(
                progress.getLastAccessedAt() != null ? progress.getLastAccessedAt() : LocalDateTime.now(),
                progress.getTopic().getTitle(),
                progress.getCourse() != null ? progress.getCourse().getTitle() : "N/A",
                progress.getCurrentDifficultyLevel(),
                progress.getAverageQuizScore(),
                progress.getCompletionPercentage()
            );
            
            progressions.add(dto);
        }

        return progressions;
    }

    /**
     * Get comprehensive student analytics
     */
    public StudentAnalyticsDTO getStudentAnalytics(String studentEmail) {
        StudentAnalyticsDTO analytics = new StudentAnalyticsDTO();
        analytics.setStudentEmail(studentEmail);
        
        // Get user name (use email since User model doesn't have name field)
        analytics.setStudentName(studentEmail);

        // Get all quiz attempts
        List<QuizAttempt> allAttempts = quizAttemptRepository.findByStudentEmail(studentEmail);
        analytics.setTotalQuizzesTaken(allAttempts.size());
        
        int passedQuizzes = (int) allAttempts.stream().filter(QuizAttempt::getIsPassed).count();
        analytics.setTotalQuizzesPassed(passedQuizzes);

        // Calculate overall average score
        double overallAvg = allAttempts.isEmpty() ? 0.0 :
                           allAttempts.stream()
                                   .mapToInt(QuizAttempt::getScore)
                                   .average()
                                   .orElse(0.0);
        analytics.setOverallAverageScore(overallAvg);

        // Get topic progress
        List<StudentProgress> progressList = progressRepository.findByStudentEmail(studentEmail);
        analytics.setTotalTopicsEnrolled(progressList.size());
        
        int completedTopics = (int) progressList.stream()
                                    .filter(p -> p.getCompletionPercentage() >= 100)
                                    .count();
        analytics.setTotalTopicsCompleted(completedTopics);

        // Determine current adaptive level (most common level)
        String mostCommonLevel = progressList.stream()
                .map(StudentProgress::getCurrentDifficultyLevel)
                .filter(Objects::nonNull)
                .collect(Collectors.groupingBy(level -> level, Collectors.counting()))
                .entrySet().stream()
                .max(Map.Entry.comparingByValue())
                .map(Map.Entry::getKey)
                .orElse("Beginner");
        analytics.setCurrentAdaptiveLevel(mostCommonLevel);

        // Get topic performances
        List<TopicPerformanceDTO> topicPerfs = getTopicWisePerformance(studentEmail);
        analytics.setTopicPerformances(topicPerfs);

        // Identify strengths (>80% average score)
        List<String> strengths = topicPerfs.stream()
                .filter(tp -> tp.getAverageScore() != null && tp.getAverageScore() >= 80)
                .map(tp -> tp.getTopicName() + " (" + tp.getAverageScore() + "%)")
                .collect(Collectors.toList());
        analytics.setStrengths(strengths);

        // Identify weaknesses (<60% average score)
        List<String> weaknesses = topicPerfs.stream()
                .filter(tp -> tp.getAverageScore() != null && tp.getAverageScore() < 60 && tp.getQuizzesTaken() > 0)
                .map(tp -> tp.getTopicName() + " (" + tp.getAverageScore() + "%)")
                .collect(Collectors.toList());
        analytics.setWeaknesses(weaknesses);

        return analytics;
    }

    /**
     * Get all students overview for instructor (for table)
     */
    public List<InstructorStudentOverviewDTO> getStudentsOverview() {
        List<QuizAttempt> allAttempts = quizAttemptRepository.findAll();
        List<InstructorStudentOverviewDTO> overviews = new ArrayList<>();
        
        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm");

        for (QuizAttempt attempt : allAttempts) {
            if (attempt.getQuiz() == null || attempt.getQuiz().getTopic() == null) continue;
            
            // Get student name (use email since User doesn't have name field)
            String studentName = attempt.getStudentEmail();
            
            // Get current level from progress
            String currentLevel = progressRepository
                    .findByStudentEmailAndTopicId(attempt.getStudentEmail(), attempt.getQuiz().getTopic().getId())
                    .map(StudentProgress::getCurrentDifficultyLevel)
                    .orElse("Beginner");
            
            InstructorStudentOverviewDTO dto = new InstructorStudentOverviewDTO(
                attempt.getStudentEmail(),
                studentName,
                attempt.getQuiz().getTopic().getTitle(),
                attempt.getQuiz().getTitle(),
                attempt.getScore(),
                attempt.getCompletedAt() != null ? 
                    attempt.getCompletedAt().format(formatter) : "In Progress",
                attempt.getIsPassed() ? "Passed" : "Failed",
                currentLevel
            );
            
            overviews.add(dto);
        }

        return overviews;
    }

    /**
     * Get students overview filtered by course
     */
    public List<InstructorStudentOverviewDTO> getStudentsOverviewByCourse(Long courseId) {
        List<QuizAttempt> allAttempts = quizAttemptRepository.findAll();
        List<InstructorStudentOverviewDTO> overviews = new ArrayList<>();
        
        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm");

        for (QuizAttempt attempt : allAttempts) {
            if (attempt.getQuiz() == null || attempt.getQuiz().getTopic() == null) continue;
            
            // Filter by course
            Topic topic = attempt.getQuiz().getTopic();
            if (topic.getCourse() == null || !topic.getCourse().getId().equals(courseId)) continue;
            
            String studentName = attempt.getStudentEmail();
            
            String currentLevel = progressRepository
                    .findByStudentEmailAndTopicId(attempt.getStudentEmail(), topic.getId())
                    .map(StudentProgress::getCurrentDifficultyLevel)
                    .orElse("Beginner");
            
            InstructorStudentOverviewDTO dto = new InstructorStudentOverviewDTO(
                attempt.getStudentEmail(),
                studentName,
                topic.getTitle(),
                attempt.getQuiz().getTitle(),
                attempt.getScore(),
                attempt.getCompletedAt() != null ? 
                    attempt.getCompletedAt().format(formatter) : "In Progress",
                attempt.getIsPassed() ? "Passed" : "Failed",
                currentLevel
            );
            
            overviews.add(dto);
        }

        return overviews;
    }
}
