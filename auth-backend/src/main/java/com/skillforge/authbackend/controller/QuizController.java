package com.skillforge.authbackend.controller;

import com.google.gson.Gson;
import com.google.gson.JsonArray;
import com.google.gson.JsonObject;
import com.skillforge.authbackend.model.*;
import com.skillforge.authbackend.repository.*;
import com.skillforge.authbackend.service.GeminiAIService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.*;

@RestController
@RequestMapping("/quizzes")
@CrossOrigin(originPatterns = "*")
public class QuizController {

    @Autowired
    private QuizRepository quizRepository;

    @Autowired
    private QuizQuestionRepository questionRepository;

    @Autowired
    private QuizAttemptRepository attemptRepository;

    @Autowired
    private StudentProgressRepository progressRepository;

    @Autowired
    private GeminiAIService geminiAIService;

    @Autowired
    private TopicRepository topicRepository;

    private final Gson gson = new Gson();

    /**
     * Create a new quiz (Instructor/Admin)
     */
    @PostMapping
    public ResponseEntity<?> createQuiz(@RequestBody Quiz quiz) {
        Quiz savedQuiz = quizRepository.save(quiz);
        return ResponseEntity.ok(savedQuiz);
    }

    /**
     * Get quizzes for a topic
     */
    @GetMapping("/topic/{topicId}")
    public ResponseEntity<?> getQuizzesForTopic(@PathVariable Long topicId) {
        List<Quiz> quizzes = quizRepository.findByTopicId(topicId);
        return ResponseEntity.ok(quizzes);
    }

    /**
     * Get quiz by ID with questions
     */
    @GetMapping("/{id}")
    public ResponseEntity<?> getQuiz(@PathVariable Long id) {
        Optional<Quiz> quiz = quizRepository.findById(id);
        return quiz.map(ResponseEntity::ok).orElse(ResponseEntity.notFound().build());
    }

    /**
     * Submit quiz attempt
     */
    @PostMapping("/{id}/submit")
    public ResponseEntity<?> submitQuiz(
            @PathVariable Long id,
            @RequestParam String email,
            @RequestParam(required = false) String category,
            @RequestBody Map<Long, String> answers) {

        Optional<Quiz> quizOpt = quizRepository.findById(id);
        if (quizOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        Quiz quiz = quizOpt.get();
        String categoryFilter = category != null ? category.toUpperCase() : null;
        List<QuizQuestion> gradedQuestions = quiz.getQuestions();
        if (categoryFilter != null && !categoryFilter.equals("ALL")) {
            gradedQuestions = quiz.getQuestions().stream()
                    .filter(q -> q.getCategories() != null && q.getCategories().stream().anyMatch(c -> c.equalsIgnoreCase(categoryFilter)))
                    .toList();
        }
        if (gradedQuestions.isEmpty()) {
            return ResponseEntity.badRequest().body("No questions available for the selected category");
        }
        QuizAttempt attempt = new QuizAttempt();
        attempt.setStudentEmail(email);
        attempt.setQuiz(quiz);
        attempt.setStudentAnswers(answers);
        attempt.setTotalQuestions(gradedQuestions.size());
        attempt.setStartedAt(LocalDateTime.now());

        // Check if quiz has manual evaluation questions
        boolean hasManualQuestions = gradedQuestions.stream()
                .anyMatch(q -> q.getRequiresManualEvaluation() != null && q.getRequiresManualEvaluation());
        attempt.setHasManualQuestions(hasManualQuestions);
        
        if (hasManualQuestions) {
            attempt.setManualEvaluationStatus("PENDING");
        } else {
            attempt.setManualEvaluationStatus("NOT_REQUIRED");
        }

        // Calculate score for auto-graded questions only
        int correctCount = 0;
        int autoGradedCount = 0;
        for (QuizQuestion question : gradedQuestions) {
            // Only auto-grade non-manual questions
            if (question.getRequiresManualEvaluation() == null || !question.getRequiresManualEvaluation()) {
                autoGradedCount++;
                String studentAnswer = answers.get(question.getId());
                if (studentAnswer != null && studentAnswer.trim().equalsIgnoreCase(question.getCorrectAnswer().trim())) {
                    correctCount++;
                }
            }
        }

        attempt.setCorrectAnswers(correctCount);
        
        // Calculate preliminary score (will be final if no manual questions)
        int score = 0;
        if (hasManualQuestions) {
            // Store auto-graded score separately, final score will be set after manual evaluation
            if (autoGradedCount > 0) {
                attempt.setAutoGradedScore((int) ((correctCount * 100.0) / autoGradedCount));
            }
            attempt.setScore(0); // Hide score until manual evaluation is complete
            attempt.setFinalScore(0);
            attempt.setIsPassed(false); // Cannot determine pass/fail until manual evaluation
        } else {
            // No manual questions, calculate final score immediately
            score = (int) ((correctCount * 100.0) / attempt.getTotalQuestions());
            attempt.setScore(score);
            attempt.setFinalScore(score);
            attempt.setAutoGradedScore(score);
            attempt.setIsPassed(score >= quiz.getPassingScore());
        }
        
        attempt.setCompletedAt(LocalDateTime.now());
        
        // Debug logging
        System.out.println("🎯 QUIZ SUBMISSION: Student=" + email + ", Quiz=" + quiz.getId() + ", Score=" + score + "%, Passed=" + attempt.getIsPassed());
        if (quiz.getTopic() != null) {
            System.out.println("  📚 Topic: " + quiz.getTopic().getTitle() + " (ID: " + quiz.getTopic().getId() + ")");
            if (quiz.getTopic().getCourse() != null) {
                System.out.println("  📖 Course: " + quiz.getTopic().getCourse().getTitle() + " (ID: " + quiz.getTopic().getCourse().getId() + ")");
            } else {
                System.out.println("  ⚠️ WARNING: Topic has no course!");
            }
        } else {
            System.out.println("  ⚠️ WARNING: Quiz has no topic!");
        }
        
        // Calculate time taken
        long minutesTaken = ChronoUnit.MINUTES.between(attempt.getStartedAt(), attempt.getCompletedAt());
        attempt.setTimeTakenMinutes((int) minutesTaken);

        QuizAttempt savedAttempt = attemptRepository.save(attempt);

        // Update student progress average score
        updateStudentProgressWithScore(email, quiz.getTopic().getId(), score);

        return ResponseEntity.ok(savedAttempt);
    }

    /**
     * Get student's quiz attempts
     */
    @GetMapping("/attempts")
    public ResponseEntity<?> getStudentAttempts(@RequestParam String email) {
        List<QuizAttempt> attempts = attemptRepository.findByStudentEmail(email);
        return ResponseEntity.ok(attempts);
    }

    /**
     * Get student's attempts for a specific quiz
     */
    @GetMapping("/{id}/attempts")
    public ResponseEntity<?> getQuizAttempts(@PathVariable Long id, @RequestParam String email) {
        List<QuizAttempt> attempts = attemptRepository.findByStudentEmailAndQuizId(email, id);
        return ResponseEntity.ok(attempts);
    }

    /**
     * Get quizzes completed (passed) by a student
     */
    @GetMapping("/completed")
    public ResponseEntity<?> getCompletedQuizzes(@RequestParam String email) {
        // Return all attempts (not just passed) so students can see pending evaluations
        List<QuizAttempt> attempts = attemptRepository.findRecentAttemptsByStudent(email);
        return ResponseEntity.ok(attempts);
    }

    /**
     * Get quiz attempts pending manual evaluation (for instructors)
     */
    @GetMapping("/pending-evaluations")
    public ResponseEntity<?> getPendingEvaluations() {
        List<QuizAttempt> pendingAttempts = attemptRepository.findPendingManualEvaluations();
        return ResponseEntity.ok(pendingAttempts);
    }

    /**
     * Update quiz attempt with manual evaluation (for instructors)
     */
    @PutMapping("/attempts/{attemptId}/evaluate")
    public ResponseEntity<?> evaluateQuizAttempt(
            @PathVariable Long attemptId,
            @RequestBody Map<String, Object> evaluationData) {
        
        return attemptRepository.findById(attemptId).map(attempt -> {
            // Update manual evaluation fields
            if (evaluationData.containsKey("manualScore")) {
                Object manualScoreObj = evaluationData.get("manualScore");
                int manualScore = manualScoreObj instanceof Integer ? 
                    (Integer) manualScoreObj : 
                    Integer.parseInt(manualScoreObj.toString());
                attempt.setManualScore(manualScore);
            }
            
            if (evaluationData.containsKey("finalScore")) {
                Object finalScoreObj = evaluationData.get("finalScore");
                int finalScore = finalScoreObj instanceof Integer ? 
                    (Integer) finalScoreObj : 
                    Integer.parseInt(finalScoreObj.toString());
                attempt.setFinalScore(finalScore);
                attempt.setScore(finalScore); // Update main score field
            }
            
            if (evaluationData.containsKey("manualEvaluationStatus")) {
                attempt.setManualEvaluationStatus((String) evaluationData.get("manualEvaluationStatus"));
            }
            
            if (evaluationData.containsKey("isPassed")) {
                Object isPassedObj = evaluationData.get("isPassed");
                boolean isPassed = isPassedObj instanceof Boolean ? 
                    (Boolean) isPassedObj : 
                    Boolean.parseBoolean(isPassedObj.toString());
                attempt.setIsPassed(isPassed);
            }
            
            QuizAttempt updated = attemptRepository.save(attempt);
            
            // Update student progress if passed
            if (attempt.getIsPassed() && attempt.getQuiz().getTopic() != null) {
                updateStudentProgressWithScore(
                    attempt.getStudentEmail(), 
                    attempt.getQuiz().getTopic().getId(), 
                    attempt.getScore()
                );
            }
            
            return ResponseEntity.ok(updated);
        }).orElse(ResponseEntity.notFound().build());
    }

    /**
     * Add question to quiz
     */
    @PostMapping("/{id}/questions")
    public ResponseEntity<?> addQuestion(@PathVariable Long id, @RequestBody QuizQuestion question) {
        return quizRepository.findById(id).map(quiz -> {
            if (!isValidCategories(question.getCategories())) {
                return ResponseEntity.badRequest().body("Each question must include at least one category: EASY, MEDIUM, HARD");
            }
            question.setQuiz(quiz);
            QuizQuestion saved = questionRepository.save(question);
            return ResponseEntity.ok(saved);
        }).orElse(ResponseEntity.notFound().build());
    }

    /**
     * Update quiz
     */
    @PutMapping("/{id}")
    public ResponseEntity<?> updateQuiz(@PathVariable Long id, @RequestBody Quiz quiz) {
        return quizRepository.findById(id).map(existing -> {
            existing.setTitle(quiz.getTitle());
            existing.setDescription(quiz.getDescription());
            existing.setDifficultyLevel(quiz.getDifficultyLevel());
            existing.setPassingScore(quiz.getPassingScore());
            existing.setTimeLimit(quiz.getTimeLimit());
            return ResponseEntity.ok(quizRepository.save(existing));
        }).orElse(ResponseEntity.notFound().build());
    }

    /**
     * Delete quiz
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteQuiz(@PathVariable Long id) {
        quizRepository.deleteById(id);
        return ResponseEntity.ok("Quiz deleted");
    }

    /**
     * Delete a question from a quiz
     */
    @DeleteMapping("/{quizId}/questions/{questionId}")
    public ResponseEntity<?> deleteQuestion(@PathVariable Long quizId, @PathVariable Long questionId) {
        return questionRepository.findById(questionId).map(question -> {
            if (!Objects.equals(question.getQuiz().getId(), quizId)) {
                return ResponseEntity.badRequest().body("Question does not belong to quiz");
            }
            questionRepository.delete(question);
            return ResponseEntity.ok("Question deleted");
        }).orElse(ResponseEntity.notFound().build());
    }

    /**
     * Update a quiz question
     */
    @PutMapping("/{quizId}/questions/{questionId}")
    public ResponseEntity<?> updateQuestion(
            @PathVariable Long quizId,
            @PathVariable Long questionId,
            @RequestBody Map<String, Object> updates) {
        
        return questionRepository.findById(questionId).map(question -> {
            if (!Objects.equals(question.getQuiz().getId(), quizId)) {
                return ResponseEntity.badRequest().body("Question does not belong to quiz");
            }

            // Update fields
            if (updates.containsKey("questionText")) {
                question.setQuestionText((String) updates.get("questionText"));
            }
            if (updates.containsKey("questionType")) {
                question.setQuestionType((String) updates.get("questionType"));
            }
            if (updates.containsKey("options")) {
                List<String> options = (List<String>) updates.get("options");
                question.setOptions(options);
            }
            if (updates.containsKey("correctAnswer")) {
                question.setCorrectAnswer((String) updates.get("correctAnswer"));
            }
            if (updates.containsKey("explanation")) {
                question.setExplanation((String) updates.get("explanation"));
            }
            if (updates.containsKey("points")) {
                Object pointsObj = updates.get("points");
                int points = pointsObj instanceof Integer ? (Integer) pointsObj : Integer.parseInt(pointsObj.toString());
                question.setPoints(points);
            }
            if (updates.containsKey("categories")) {
                List<String> categories = (List<String>) updates.get("categories");
                question.setCategories(categories);
            }

            QuizQuestion updatedQuestion = questionRepository.save(question);
            return ResponseEntity.ok(updatedQuestion);
        }).orElse(ResponseEntity.notFound().build());
    }

    /**
     * Generate quiz using Gemini AI (Instructor/Admin)
     */
    @PostMapping("/generate-ai-quiz")
    public ResponseEntity<?> generateAIQuiz(@RequestBody Map<String, Object> request) {
        try {
            Long topicId = Long.valueOf(request.get("topicId").toString());
            String quizTitle = (String) request.get("title");
            String difficulty = request.getOrDefault("difficulty", "MEDIUM").toString();
            int numberOfQuestions = Integer.parseInt(request.getOrDefault("numberOfQuestions", "10").toString());
            String createdBy = (String) request.get("createdBy");
            Integer timeLimit = request.containsKey("timeLimit") ? Integer.parseInt(request.get("timeLimit").toString()) : null;
            Integer passingScore = request.containsKey("passingScore") ? Integer.parseInt(request.get("passingScore").toString()) : 60;

            // Fetch topic
            Optional<Topic> topicOpt = topicRepository.findById(topicId);
            if (topicOpt.isEmpty()) {
                return ResponseEntity.badRequest().body(Map.of("error", "Topic not found"));
            }

            Topic topic = topicOpt.get();
            
            // Build topic content from materials
            StringBuilder topicContent = new StringBuilder();
            topicContent.append("Topic: ").append(topic.getTitle()).append("\n\n");
            
            if (topic.getMaterials() != null && !topic.getMaterials().isEmpty()) {
                topicContent.append("Materials:\n");
                for (Material material : topic.getMaterials()) {
                    topicContent.append("- ").append(material.getTitle());
                    if (material.getType() != null) {
                        topicContent.append(" (").append(material.getType()).append(")");
                    }
                    topicContent.append("\n");
                }
            } else {
                topicContent.append("Please generate comprehensive questions based on the topic: ")
                           .append(topic.getTitle());
            }

            // Generate questions using Gemini AI
            String questionsJson = geminiAIService.generateQuizQuestions(
                topicContent.toString(),
                topic.getTitle(),
                numberOfQuestions,
                difficulty
            );

            // Log raw AI output for debugging
            System.out.println("=== RAW AI OUTPUT ===");
            System.out.println(questionsJson);
            System.out.println("=== END RAW OUTPUT ===");

            // Sanitize AI output to pure JSON array
            String sanitized = geminiAIService.sanitizeQuestionsJson(questionsJson);
            System.out.println("=== SANITIZED OUTPUT ===");
            System.out.println(sanitized);
            System.out.println("=== END SANITIZED ===");

            // Try to parse - if it fails, we'll still try to extract questions
            JsonArray questionsArrayPreview = null;
            try {
                questionsArrayPreview = gson.fromJson(sanitized, JsonArray.class);
            } catch (Exception parseEx) {
                System.err.println("Failed to parse as array: " + parseEx.getMessage());
                // Don't fail yet - try to extract from raw
            }

            questionsJson = sanitized;

            // Create quiz
            Quiz quiz = new Quiz();
            quiz.setTitle(quizTitle);
            quiz.setDescription("AI-Generated Quiz for " + topic.getTitle());
            quiz.setTopic(topic);
            quiz.setDifficultyLevel(difficulty.toUpperCase());
            quiz.setPassingScore(passingScore);
            quiz.setTimeLimit(timeLimit);
            quiz.setIsAiGenerated(true);
            quiz.setCreatedBy(createdBy);
            quiz.setCreatedAt(LocalDateTime.now());

            Quiz savedQuiz = quizRepository.save(quiz);

            // Parse and save questions - be extremely tolerant
            JsonArray questionsArray = questionsArrayPreview;
            if (questionsArray == null) {
                // Try one more time with raw JSON
                try {
                    questionsArray = gson.fromJson(questionsJson, JsonArray.class);
                } catch (Exception e) {
                    return ResponseEntity.badRequest().body(Map.of(
                        "error", "Could not parse AI response as JSON array",
                        "details", questionsJson,
                        "parseError", e.getMessage()
                    ));
                }
            }

            List<QuizQuestion> savedQuestions = new ArrayList<>();
            int skippedCount = 0;

            for (int i = 0; i < questionsArray.size(); i++) {
                try {
                    JsonObject q = questionsArray.get(i).getAsJsonObject();

                    // Resolve question text from possible keys
                    String qText = null;
                    if (q.has("questionText")) qText = q.get("questionText").getAsString();
                    else if (q.has("question")) qText = q.get("question").getAsString();
                    else if (q.has("text")) qText = q.get("text").getAsString();
                    if (qText == null || qText.trim().isEmpty()) {
                        skippedCount++;
                        continue;
                    }

                // Resolve options or choices (handle objects with text/value fields)
                JsonArray optionsArray = q.has("options") ? q.getAsJsonArray("options") : q.getAsJsonArray("choices");
                if (optionsArray == null || optionsArray.size() == 0) continue;
                List<String> options = new ArrayList<>();
                for (int j = 0; j < optionsArray.size(); j++) {
                    if (optionsArray.get(j).isJsonPrimitive()) {
                        options.add(optionsArray.get(j).getAsString());
                    } else if (optionsArray.get(j).isJsonObject()) {
                        JsonObject optObj = optionsArray.get(j).getAsJsonObject();
                        if (optObj.has("text")) options.add(optObj.get("text").getAsString());
                        else if (optObj.has("value")) options.add(optObj.get("value").getAsString());
                        else if (optObj.has("label")) options.add(optObj.get("label").getAsString());
                    }
                }
                // Skip if fewer than 2 options after normalization
                if (options.size() < 2) continue;

                // Determine correct answer via string or index/letter
                String correct = null;
                Integer correctIdx = null;
                if (q.has("correctAnswer")) {
                    correct = q.get("correctAnswer").getAsString();
                } else if (q.has("answer")) {
                    correct = q.get("answer").getAsString();
                    if (correct != null) {
                        String s = correct.trim();
                        if (s.length() == 1) {
                            char c = Character.toUpperCase(s.charAt(0));
                            if (c >= 'A' && c <= 'D') correctIdx = c - 'A';
                        }
                    }
                } else if (q.has("correctAnswerIndex")) {
                    correctIdx = q.get("correctAnswerIndex").getAsInt();
                } else if (q.has("answerIndex")) {
                    correctIdx = q.get("answerIndex").getAsInt();
                }

                // Normalize options to exactly 4 while keeping correct (pad if needed)
                List<String> normalized = new ArrayList<>(options.subList(0, Math.min(4, options.size())));
                String[] fillers = new String[]{"Option A","Option B","Option C","Option D"};
                while (normalized.size() < 4) {
                    String filler = fillers[normalized.size()];
                    // Avoid duplicates
                    boolean exists = false;
                    for (String o : normalized) { if (o.equalsIgnoreCase(filler)) { exists = true; break; } }
                    normalized.add(exists ? (filler + " ") : filler);
                }
                // If we had >4 and the correct was outside first 4, force include it
                if (options.size() > 4) {
                    String correctResolved = null;
                    if (correctIdx != null) {
                        int idx = correctIdx >= options.size() ? correctIdx - 1 : correctIdx;
                        if (idx >= 0 && idx < options.size()) correctResolved = options.get(idx);
                    } else if (correct != null) {
                        for (String opt : options) {
                            if (opt.trim().equalsIgnoreCase(correct.trim())) { correctResolved = opt; break; }
                        }
                    }
                    if (correctResolved != null) {
                        boolean inFirst4 = false;
                        for (String opt : normalized) { if (opt.trim().equalsIgnoreCase(correctResolved.trim())) { inFirst4 = true; break; } }
                        if (!inFirst4) {
                            normalized.set(normalized.size() - 1, correctResolved);
                        }
                    }
                }

                // Resolve final correctAnswer (default to first option if not provided)
                String finalCorrect = null;
                if (correctIdx != null) {
                    int idx = correctIdx >= normalized.size() ? correctIdx - 1 : correctIdx;
                    if (idx >= 0 && idx < normalized.size()) finalCorrect = normalized.get(idx);
                }
                if (finalCorrect == null && correct != null) {
                    for (String opt : normalized) {
                        if (opt.trim().equalsIgnoreCase(correct.trim())) { finalCorrect = opt; break; }
                    }
                }
                if (finalCorrect == null) {
                    finalCorrect = normalized.get(0);
                }
                if (finalCorrect == null) continue;

                QuizQuestion question = new QuizQuestion();
                question.setQuiz(savedQuiz);
                question.setQuestionText(qText);
                question.setQuestionType("MULTIPLE_CHOICE");
                question.setOptions(normalized);
                question.setCorrectAnswer(finalCorrect);

                // Explanation from multiple keys
                if (q.has("explanation")) question.setExplanation(q.get("explanation").getAsString());
                else if (q.has("rationale")) question.setExplanation(q.get("rationale").getAsString());

                // Set categories
                List<String> categories = new ArrayList<>();
                if (q.has("categories")) {
                    JsonArray categoriesArray = q.getAsJsonArray("categories");
                    for (int j = 0; j < categoriesArray.size(); j++) {
                        categories.add(categoriesArray.get(j).getAsString());
                    }
                } else {
                    categories.add(difficulty.toUpperCase());
                }
                question.setCategories(categories);
                question.setPoints(1);

                    QuizQuestion saved = questionRepository.save(question);
                    savedQuestions.add(saved);
                } catch (Exception qEx) {
                    System.err.println("Failed to parse question " + i + ": " + qEx.getMessage());
                    skippedCount++;
                }
            }

            savedQuiz.setQuestions(savedQuestions);

            if (savedQuestions.isEmpty()) {
                return ResponseEntity.badRequest().body(Map.of(
                    "error", "AI output could not be converted into valid questions",
                    "totalAttempted", questionsArray.size(),
                    "skipped", skippedCount,
                    "details", questionsJson.length() > 500 ? questionsJson.substring(0, 500) + "..." : questionsJson
                ));
            }

            Map<String, Object> response = new java.util.HashMap<>();
            response.put("message", "Quiz generated successfully using AI");
            response.put("quiz", savedQuiz);
            response.put("questionsCount", savedQuestions.size());
            if (skippedCount > 0) {
                response.put("warning", skippedCount + " questions were skipped due to invalid format");
            }
            return ResponseEntity.ok(response);

        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.internalServerError().body(Map.of(
                "error", "Failed to generate quiz",
                "details", e.getMessage()
            ));
        }
    }

    /**
     * Helper method to update student's average quiz score
     */
    private void updateStudentProgressWithScore(String email, Long topicId, int score) {
        try {
            // Get average score for this student across all quiz attempts
            Double avgScore = attemptRepository.getAverageScoreByStudent(email);
            
            // Get topic first to access course
            Optional<Topic> topicOpt = topicRepository.findById(topicId);
            if (!topicOpt.isPresent()) {
                System.err.println("Topic not found: " + topicId);
                return;
            }
            
            Topic topic = topicOpt.get();
            Course course = null;
            
            // Try to get course from topic
            try {
                course = topic.getCourse();
            } catch (Exception e) {
                System.out.println("Course lazy loading issue, will skip course association");
            }
            
            // Get or create StudentProgress
            Optional<StudentProgress> progressOpt = progressRepository.findByStudentEmailAndTopicId(email, topicId);
            StudentProgress progress;
            
            if (progressOpt.isPresent()) {
                progress = progressOpt.get();
                System.out.println("→ Updating existing progress record");
            } else {
                // Create new progress record
                progress = new StudentProgress();
                progress.setStudentEmail(email);
                progress.setTopic(topic);
                if (course != null) {
                    progress.setCourse(course);
                }
                System.out.println("→ Creating new progress record");
            }
            
            // Update with average score
            if (avgScore != null) {
                progress.setAverageQuizScore(avgScore.intValue());
            }
            
            // Mark as completed if passed (score >= 60%)
            boolean passed = score >= 60;
            if (passed) {
                progress.setIsCompleted(true);
                progress.setCompleted(true);
                progress.setCompletionPercentage(100);
                progress.setCompletedAt(LocalDateTime.now());
                System.out.println("→ Quiz PASSED - Marking topic as completed");
            } else {
                // If not passed, update partial completion based on score
                // Don't mark as completed, but track progress
                progress.setIsCompleted(false);
                progress.setCompleted(false);
                progress.setCompletionPercentage(Math.min(score, 99));
                System.out.println("→ Quiz not passed - Partial completion: " + score + "%");
            }
            
            progress.setLastAccessedAt(LocalDateTime.now());
            
            // Save progress
            StudentProgress saved = progressRepository.save(progress);
            System.out.println("✓ Progress saved - Topic: " + topicId + 
                             (course != null ? " | Course: " + course.getId() : "") +
                             " | Avg Score: " + (avgScore != null ? avgScore.intValue() : 0) + 
                             " | Completion: " + saved.getCompletionPercentage() + "%" +
                             " | Completed: " + saved.getCompleted());
        } catch (Exception e) {
            // Log but don't fail the quiz submission
            System.err.println("Failed to update student progress: " + e.getMessage());
            e.printStackTrace();
        }
    }

    private boolean isValidCategories(List<String> categories) {
        if (categories == null || categories.isEmpty()) return false;
        Set<String> allowed = Set.of("EASY", "MEDIUM", "HARD");
        return categories.stream().allMatch(c -> allowed.contains(c.toUpperCase()));
    }
}
