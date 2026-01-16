package com.skillforge.authbackend.repository;

import com.skillforge.authbackend.model.Material;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface MaterialRepository extends JpaRepository<Material, Long> {
	List<Material> findByTopicId(Long topicId);
}
