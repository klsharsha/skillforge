package com.skillforge.authbackend.model;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import com.fasterxml.jackson.annotation.JsonManagedReference;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "courses")
@Data
@NoArgsConstructor
@AllArgsConstructor
@JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
public class Course {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String title;

    private String description;

    private String difficultyLevel; // Beginner, Intermediate, Advanced

    private String instructorEmail;

    // Prerequisite course that must be completed before this course
    @Column(name = "prerequisite_id")
    private Long prerequisiteId;

    @OneToMany(mappedBy = "course", cascade = CascadeType.ALL, orphanRemoval = true)
    @JsonManagedReference("course-topics")
    private List<Topic> topics = new ArrayList<>();

    // Legacy fields removed or deprecated if we were doing a migration, but for now
    // we replace.
    // private String materialUrl;
    // private String materialType;
}
