package com.skillforge.authbackend.controller;

import com.skillforge.authbackend.dto.*;
import com.skillforge.authbackend.service.AnalyticsService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/analytics")
@CrossOrigin(originPatterns = "*")
public class AnalyticsController {

    @Autowired
    private AnalyticsService analyticsService;

    /**
     * Get topic-wise performance for a student (Pie chart data)
     * GET /api/analytics/student/{email}/topic-performance
     */
    @GetMapping("/student/{email}/topic-performance")
    public ResponseEntity<List<TopicPerformanceDTO>> getTopicPerformance(@PathVariable String email) {
        try {
            List<TopicPerformanceDTO> performance = analyticsService.getTopicWisePerformance(email);
            return ResponseEntity.ok(performance);
        } catch (Exception e) {
            return ResponseEntity.internalServerError().build();
        }
    }

    /**
     * Get skill progression over time for a student (Line chart data)
     * GET /api/analytics/student/{email}/skill-progression
     */
    @GetMapping("/student/{email}/skill-progression")
    public ResponseEntity<List<SkillProgressionDTO>> getSkillProgression(@PathVariable String email) {
        try {
            List<SkillProgressionDTO> progression = analyticsService.getSkillProgression(email);
            return ResponseEntity.ok(progression);
        } catch (Exception e) {
            return ResponseEntity.internalServerError().build();
        }
    }

    /**
     * Get comprehensive analytics for a student
     * GET /api/analytics/student/{email}/overview
     */
    @GetMapping("/student/{email}/overview")
    public ResponseEntity<StudentAnalyticsDTO> getStudentAnalytics(@PathVariable String email) {
        try {
            StudentAnalyticsDTO analytics = analyticsService.getStudentAnalytics(email);
            return ResponseEntity.ok(analytics);
        } catch (Exception e) {
            return ResponseEntity.internalServerError().build();
        }
    }

    /**
     * Get all students' quiz performance overview for instructors (Table data)
     * GET /api/analytics/instructor/students-overview
     */
    @GetMapping("/instructor/students-overview")
    public ResponseEntity<List<InstructorStudentOverviewDTO>> getStudentsOverview() {
        try {
            List<InstructorStudentOverviewDTO> overview = analyticsService.getStudentsOverview();
            return ResponseEntity.ok(overview);
        } catch (Exception e) {
            return ResponseEntity.internalServerError().build();
        }
    }

    /**
     * Get students overview filtered by course
     * GET /api/analytics/instructor/students-overview/course/{courseId}
     */
    @GetMapping("/instructor/students-overview/course/{courseId}")
    public ResponseEntity<List<InstructorStudentOverviewDTO>> getStudentsOverviewByCourse(
            @PathVariable Long courseId) {
        try {
            List<InstructorStudentOverviewDTO> overview = 
                analyticsService.getStudentsOverviewByCourse(courseId);
            return ResponseEntity.ok(overview);
        } catch (Exception e) {
            return ResponseEntity.internalServerError().build();
        }
    }

    /**
     * Get strengths and weaknesses for a student
     * GET /api/analytics/student/{email}/strengths-weaknesses
     */
    @GetMapping("/student/{email}/strengths-weaknesses")
    public ResponseEntity<StudentAnalyticsDTO> getStrengthsWeaknesses(@PathVariable String email) {
        try {
            StudentAnalyticsDTO analytics = analyticsService.getStudentAnalytics(email);
            // Return only strengths and weaknesses data
            return ResponseEntity.ok(analytics);
        } catch (Exception e) {
            return ResponseEntity.internalServerError().build();
        }
    }
}
