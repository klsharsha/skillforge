package com.skillforge.authbackend.repository;

import com.skillforge.authbackend.model.Topic;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface TopicRepository extends JpaRepository<Topic, Long> {
    @Query("SELECT t FROM Topic t WHERE t.course.id = :courseId")
    List<Topic> findByCourseId(@Param("courseId") Long courseId);

    @Query("SELECT t FROM Topic t LEFT JOIN FETCH t.materials WHERE t.course.id = :courseId")
    List<Topic> findWithMaterialsByCourseId(@Param("courseId") Long courseId);
}
