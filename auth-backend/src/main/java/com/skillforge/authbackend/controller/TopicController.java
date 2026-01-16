package com.skillforge.authbackend.controller;

import com.skillforge.authbackend.model.Topic;
import com.skillforge.authbackend.model.Material;
import com.skillforge.authbackend.repository.TopicRepository;
import com.skillforge.authbackend.repository.MaterialRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/topics")
@CrossOrigin(originPatterns = "*", maxAge = 3600)
public class TopicController {

    @Autowired
    private TopicRepository topicRepository;

    @Autowired
    private MaterialRepository materialRepository;

    @GetMapping("/course/{courseId}")
    public ResponseEntity<List<Topic>> getTopicsByCourse(@PathVariable Long courseId) {
        // Eagerly load materials with fetch-join to ensure they are returned after relogin
        List<Topic> topics = topicRepository.findWithMaterialsByCourseId(courseId);
        return ResponseEntity.ok(topics);
    }

    @GetMapping("/{id}")
    public ResponseEntity<Topic> getTopicById(@PathVariable Long id) {
        return topicRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/{id}/materials")
    public ResponseEntity<List<Material>> getMaterialsByTopic(@PathVariable Long id) {
        if (!topicRepository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }
        List<Material> materials = materialRepository.findByTopicId(id);
        return ResponseEntity.ok(materials);
    }

    @PostMapping
    public ResponseEntity<Topic> createTopic(@RequestBody Topic topic) {
        // Ensure topic has a course_id set
        if (topic.getCourse() == null || topic.getCourse().getId() == null) {
            return ResponseEntity.badRequest().body(null);
        }
        Topic saved = topicRepository.save(topic);
        return ResponseEntity.ok(saved);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Topic> updateTopic(@PathVariable Long id, @RequestBody Topic topic) {
        return topicRepository.findById(id).map(existing -> {
            existing.setTitle(topic.getTitle());
            existing.setVideoUrl(topic.getVideoUrl());
            existing.setPdfUrl(topic.getPdfUrl());
            existing.setExternalLink(topic.getExternalLink());
            return ResponseEntity.ok(topicRepository.save(existing));
        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteTopic(@PathVariable Long id) {
        if (topicRepository.existsById(id)) {
            topicRepository.deleteById(id);
            return ResponseEntity.ok().build();
        }
        return ResponseEntity.notFound().build();
    }
}
