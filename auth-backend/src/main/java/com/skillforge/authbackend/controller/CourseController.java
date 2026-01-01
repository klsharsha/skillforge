package com.skillforge.authbackend.controller;

import com.skillforge.authbackend.model.Course;
import com.skillforge.authbackend.model.Topic;
import com.skillforge.authbackend.model.Material;
import com.skillforge.authbackend.repository.CourseRepository;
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
    private FileStorageService fileStorageService;

    @PostMapping
    public ResponseEntity<?> createCourse(@RequestParam("course") String courseJson,
            @RequestParam(value = "file", required = false) MultipartFile file) {
        try {
            ObjectMapper mapper = new ObjectMapper();
            Course course = mapper.readValue(courseJson, Course.class);

            // If file is provided, create a default Topic and Material
            if (file != null && !file.isEmpty()) {
                String fileName = fileStorageService.saveFile(file);

                Topic defaultTopic = new Topic();
                defaultTopic.setTitle("General");
                defaultTopic.setCourse(course);

                Material material = new Material();
                material.setTitle(file.getOriginalFilename());
                material.setUrl(fileName);

                // Determine type
                String type = file.getContentType();
                if (type != null && type.contains("pdf")) {
                    material.setType("PDF");
                } else if (type != null && type.contains("video")) {
                    material.setType("VIDEO");
                } else {
                    material.setType("FILE");
                }

                material.setTopic(defaultTopic);
                defaultTopic.getMaterials().add(material);

                course.getTopics().add(defaultTopic);
            }

            Course savedCourse = courseRepository.save(course);
            return ResponseEntity.ok(savedCourse);

        } catch (IOException e) {
            return ResponseEntity.status(500).body("Error uploading file");
        }
    }

    @GetMapping
    public List<Course> getAllCourses(@RequestParam(value = "email", required = false) String email) {
        if (email != null) {
            return courseRepository.findByInstructorEmail(email);
        }
        return courseRepository.findAll();
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteCourse(@PathVariable Long id) {
        courseRepository.deleteById(id);
        return ResponseEntity.ok("Course deleted");
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateCourse(@PathVariable Long id,
            @RequestParam("course") String courseJson,
            @RequestParam(value = "file", required = false) MultipartFile file) {
        return courseRepository.findById(id).map(existingCourse -> {
            try {
                ObjectMapper mapper = new ObjectMapper();
                Course updatedCourse = mapper.readValue(courseJson, Course.class);

                // Update course fields
                existingCourse.setTitle(updatedCourse.getTitle());
                existingCourse.setDescription(updatedCourse.getDescription());
                existingCourse.setDifficultyLevel(updatedCourse.getDifficultyLevel());

                // If a new file is provided, update the default topic's material
                if (file != null && !file.isEmpty()) {
                    String fileName = fileStorageService.saveFile(file);

                    // Find or create default topic
                    Topic defaultTopic = existingCourse.getTopics().stream()
                            .filter(t -> "General".equals(t.getTitle()))
                            .findFirst()
                            .orElseGet(() -> {
                                Topic newTopic = new Topic();
                                newTopic.setTitle("General");
                                newTopic.setCourse(existingCourse);
                                existingCourse.getTopics().add(newTopic);
                                return newTopic;
                            });

                    Material material = new Material();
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

                    material.setTopic(defaultTopic);
                    defaultTopic.getMaterials().add(material);
                }

                Course savedCourse = courseRepository.save(existingCourse);
                return ResponseEntity.ok(savedCourse);

            } catch (IOException e) {
                return ResponseEntity.status(500).body("Error updating course");
            }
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
}
