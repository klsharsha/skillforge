package com.skillforge.authbackend.controller;

import com.skillforge.authbackend.model.Course;
import com.skillforge.authbackend.model.Topic;
import com.skillforge.authbackend.model.Material;
import com.skillforge.authbackend.model.Enrollment;
import com.skillforge.authbackend.repository.CourseRepository;
import com.skillforge.authbackend.repository.EnrollmentRepository;
import com.skillforge.authbackend.repository.UserRepository;
import com.skillforge.authbackend.service.FileStorageService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import com.fasterxml.jackson.databind.ObjectMapper;

import java.io.IOException;
import java.util.List;

@RestController
@RequestMapping("/courses")
@CrossOrigin(originPatterns = "*")
public class CourseController {

    @Autowired
    private CourseRepository courseRepository;

    @Autowired
    private EnrollmentRepository enrollmentRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private FileStorageService fileStorageService;

    @PostMapping
    public ResponseEntity<?> createCourse(@RequestBody Course course) {
        try {
            course.setInstructorEmail(course.getInstructorEmail());
            Course savedCourse = courseRepository.save(course);
            return ResponseEntity.ok(savedCourse);
        } catch (Exception e) {
            return ResponseEntity.status(500).body("Error creating course: " + e.getMessage());
        }
    }

    @GetMapping
    public List<Course> getAllCourses(@RequestParam(value = "email", required = false) String email) {
        if (email != null) {
            return courseRepository.findByInstructorEmail(email);
        }
        return courseRepository.findAll();
    }

    @GetMapping("/enrolled")
    public ResponseEntity<?> getEnrolledCourses(@RequestParam("email") String studentEmail) {
        try {
            List<Enrollment> enrollments = enrollmentRepository.findByStudentEmail(studentEmail);
            List<Course> courses = enrollments.stream()
                    .map(Enrollment::getCourse)
                    .toList();
            
            // Order courses by prerequisite chain (courses with no prerequisites first)
            List<Course> orderedCourses = orderCoursesByPrerequisites(courses);
            
            return ResponseEntity.ok(orderedCourses);
        } catch (Exception e) {
            return ResponseEntity.status(500).body("Error fetching enrolled courses: " + e.getMessage());
        }
    }
    
    /**
     * Orders courses based on prerequisite relationships.
     * Courses with no prerequisites come first, followed by courses that depend on them.
     */
    private List<Course> orderCoursesByPrerequisites(List<Course> courses) {
        List<Course> ordered = new java.util.ArrayList<>();
        java.util.Set<Long> processed = new java.util.HashSet<>();
        java.util.Map<Long, Course> courseMap = courses.stream()
                .collect(java.util.stream.Collectors.toMap(Course::getId, c -> c));
        
        // Recursive function to add course and its prerequisites
        java.util.function.Consumer<Course> addCourseWithPrerequisites = new java.util.function.Consumer<Course>() {
            @Override
            public void accept(Course course) {
                if (processed.contains(course.getId())) {
                    return; // Already processed
                }
                
                // If course has a prerequisite, process it first
                if (course.getPrerequisiteId() != null && courseMap.containsKey(course.getPrerequisiteId())) {
                    Course prerequisite = courseMap.get(course.getPrerequisiteId());
                    this.accept(prerequisite);
                }
                
                // Add current course if not already added
                if (!processed.contains(course.getId())) {
                    ordered.add(course);
                    processed.add(course.getId());
                }
            }
        };
        
        // Process all courses
        for (Course course : courses) {
            addCourseWithPrerequisites.accept(course);
        }
        
        return ordered;
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getCourseById(@PathVariable Long id) {
        return courseRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping("/{id}/assign")
    public ResponseEntity<?> assignStudent(@PathVariable Long id, @RequestParam("email") String studentEmail) {
        // Check if student email is registered
        var userOpt = userRepository.findByEmail(studentEmail);
        if (userOpt.isEmpty()) {
            return ResponseEntity.badRequest().body("Student email is not registered");
        }
        
        // Check if user is actually a student
        if (!"STUDENT".equals(userOpt.get().getRole())) {
            return ResponseEntity.badRequest().body("Email does not belong to a student account");
        }
        
        return courseRepository.findById(id).map(course -> {
            // avoid duplicate assignment
            boolean alreadyExists = enrollmentRepository
                    .findByCourseIdAndStudentEmail(id, studentEmail)
                    .isPresent();
            if (alreadyExists) {
                return ResponseEntity.ok("Student already assigned");
            }

            com.skillforge.authbackend.model.Enrollment enrollment = new com.skillforge.authbackend.model.Enrollment();
            enrollment.setCourse(course);
            enrollment.setStudentEmail(studentEmail);
            enrollmentRepository.save(enrollment);
            return ResponseEntity.ok("Student assigned successfully");
        }).orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/{id}/students")
    public ResponseEntity<?> getStudents(@PathVariable Long id) {
        return courseRepository.findById(id).map(course -> {
            var list = enrollmentRepository.findByCourseId(id);
            return ResponseEntity.ok(list);
        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteCourse(@PathVariable Long id) {
        courseRepository.deleteById(id);
        return ResponseEntity.ok("Course deleted");
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateCourse(@PathVariable Long id, @RequestBody Course course) {
        return courseRepository.findById(id).map(existingCourse -> {
            existingCourse.setTitle(course.getTitle());
            existingCourse.setDescription(course.getDescription());
            existingCourse.setDifficultyLevel(course.getDifficultyLevel());
            
            // Update prerequisite if provided
            if (course.getPrerequisiteId() != null) {
                existingCourse.setPrerequisiteId(course.getPrerequisiteId());
            }
            
            Course savedCourse = courseRepository.save(existingCourse);
            return ResponseEntity.ok(savedCourse);
        }).orElse(ResponseEntity.notFound().build());
    }

    @Autowired
    private com.skillforge.authbackend.repository.TopicRepository topicRepository;

    @Autowired
    private com.skillforge.authbackend.repository.MaterialRepository materialRepository;

    @PostMapping("/{id}/topics")
    public ResponseEntity<?> addTopic(@PathVariable Long id, @RequestBody Topic topic) {
        return courseRepository.findById(id).map(course -> {
            topic.setCourse(course);
            return ResponseEntity.ok(topicRepository.save(topic));
        }).orElse(ResponseEntity.notFound().build());
    }

    @PostMapping("/topics/{topicId}/materials")
    public ResponseEntity<?> addMaterial(@PathVariable Long topicId,
            @RequestParam(value = "file", required = false) MultipartFile file,
            @RequestParam(value = "url", required = false) String urlParam,
            @RequestParam(value = "type", required = false) String typeParam) {
        return topicRepository.findById(topicId).map(topic -> {
            try {
                Material material = new Material();
                material.setTopic(topic);

                // Handle File Upload
                if (file != null && !file.isEmpty()) {
                    String fileName = fileStorageService.saveFile(file);
                    material.setTitle(file.getOriginalFilename());
                    material.setUrl(fileName);

                    String type = file.getContentType();
                    if (type != null && type.contains("pdf")) {
                        material.setType("PDF");
                    } else if (type != null && type.contains("video")) {
                        material.setType("VIDEO");
                    } else {
                        material.setType("FILE");
                    }
                }
                // Handle External Link
                else if (urlParam != null && !urlParam.isEmpty()) {
                    material.setTitle("External Link"); // Or pass title param
                    material.setUrl(urlParam);
                    material.setType("LINK");
                } else {
                    return ResponseEntity.badRequest().body("File or URL is required");
                }

                return ResponseEntity.ok(materialRepository.save(material));
            } catch (IOException e) {
                return ResponseEntity.status(500).body("Error uploading file");
            }
        }).orElse(ResponseEntity.notFound().build());
    }

    @PutMapping("/topics/{id}")
    public ResponseEntity<?> updateTopic(@PathVariable Long id, @RequestBody Topic topic) {
        return topicRepository.findById(id).map(existingTopic -> {
            existingTopic.setTitle(topic.getTitle());
            return ResponseEntity.ok(topicRepository.save(existingTopic));
        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/topics/{id}")
    public ResponseEntity<?> deleteTopic(@PathVariable Long id) {
        topicRepository.deleteById(id);
        return ResponseEntity.ok("Topic deleted");
    }

    @DeleteMapping("/materials/{id}")
    public ResponseEntity<?> deleteMaterial(@PathVariable Long id) {
        try {
            materialRepository.deleteById(id);
            return ResponseEntity.ok("Material deleted successfully");
        } catch (Exception e) {
            return ResponseEntity.status(500).body("Error deleting material: " + e.getMessage());
        }
    }
}
