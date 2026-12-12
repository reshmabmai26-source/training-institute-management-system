package com.traininginstitute.repository;

import com.traininginstitute.entity.Trainer;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

public interface TrainerRepository extends JpaRepository<Trainer, Long>, JpaSpecificationExecutor<Trainer> {

    boolean existsByTrainerCodeIgnoreCase(String trainerCode);

    boolean existsByTrainerCodeIgnoreCaseAndTrainerIdNot(String trainerCode, Long trainerId);

    boolean existsByEmailIgnoreCase(String email);

    boolean existsByEmailIgnoreCaseAndTrainerIdNot(String email, Long trainerId);

    long countByActiveTrue();
}
