package com.traininginstitute.service;

import com.traininginstitute.dto.PageResponse;
import com.traininginstitute.dto.TrainerRequest;
import com.traininginstitute.dto.TrainerResponse;
import com.traininginstitute.entity.Trainer;
import com.traininginstitute.exception.ConflictException;
import com.traininginstitute.exception.ResourceNotFoundException;
import com.traininginstitute.repository.BatchRepository;
import com.traininginstitute.repository.TrainerRepository;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import static com.traininginstitute.config.PaginationUtils.like;
import static com.traininginstitute.config.PaginationUtils.normalize;

@Service
@Transactional(readOnly = true)
public class TrainerService {

    private final TrainerRepository trainerRepository;
    private final BatchRepository batchRepository;

    public TrainerService(TrainerRepository trainerRepository, BatchRepository batchRepository) {
        this.trainerRepository = trainerRepository;
        this.batchRepository = batchRepository;
    }

    public PageResponse<TrainerResponse> list(String search, Boolean active, Pageable pageable) {
        Specification<Trainer> spec = (root, query, cb) -> cb.conjunction();
        String term = normalize(search);
        if (term != null) {
            spec = spec.and((root, query, cb) -> cb.or(
                    cb.like(cb.lower(root.get("trainerCode")), like(term)),
                    cb.like(cb.lower(root.get("fullName")), like(term)),
                    cb.like(cb.lower(root.get("email")), like(term)),
                    cb.like(cb.lower(root.get("expertise")), like(term))));
        }
        if (active != null) {
            spec = spec.and((root, query, cb) -> cb.equal(root.get("active"), active));
        }
        return PageResponse.of(trainerRepository.findAll(spec, pageable), this::toResponse);
    }

    public TrainerResponse get(Long id) {
        return toResponse(findTrainer(id));
    }

    @Transactional
    public TrainerResponse create(TrainerRequest request) {
        String code = request.trainerCode().trim().toUpperCase();
        String email = request.email().trim().toLowerCase();
        if (trainerRepository.existsByTrainerCodeIgnoreCase(code)) {
            throw new ConflictException("Trainer code '" + code + "' already exists");
        }
        if (trainerRepository.existsByEmailIgnoreCase(email)) {
            throw new ConflictException("A trainer with email '" + email + "' already exists");
        }
        Trainer trainer = new Trainer();
        apply(trainer, request, code, email);
        trainer.setActive(request.active() == null || request.active());
        return toResponse(trainerRepository.save(trainer));
    }

    @Transactional
    public TrainerResponse update(Long id, TrainerRequest request) {
        Trainer trainer = findTrainer(id);
        String code = request.trainerCode().trim().toUpperCase();
        String email = request.email().trim().toLowerCase();
        if (trainerRepository.existsByTrainerCodeIgnoreCaseAndTrainerIdNot(code, id)) {
            throw new ConflictException("Trainer code '" + code + "' already exists");
        }
        if (trainerRepository.existsByEmailIgnoreCaseAndTrainerIdNot(email, id)) {
            throw new ConflictException("A trainer with email '" + email + "' already exists");
        }
        apply(trainer, request, code, email);
        if (request.active() != null) {
            trainer.setActive(request.active());
        }
        return toResponse(trainer);
    }

    @Transactional
    public TrainerResponse setActive(Long id, boolean active) {
        Trainer trainer = findTrainer(id);
        trainer.setActive(active);
        return toResponse(trainer);
    }

    @Transactional
    public void delete(Long id) {
        Trainer trainer = findTrainer(id);
        long batches = batchRepository.countByTrainerTrainerId(id);
        if (batches > 0) {
            throw new ConflictException("Trainer '" + trainer.getTrainerCode() + "' cannot be deleted because they are assigned to "
                    + batches + " batch(es). Deactivate the trainer instead.");
        }
        trainerRepository.delete(trainer);
    }

    Trainer findTrainer(Long id) {
        return trainerRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Trainer", id));
    }

    private void apply(Trainer trainer, TrainerRequest r, String code, String email) {
        trainer.setTrainerCode(code);
        trainer.setFullName(r.fullName().trim());
        trainer.setEmail(email);
        trainer.setPhone(normalize(r.phone()));
        trainer.setExpertise(normalize(r.expertise()));
    }

    private TrainerResponse toResponse(Trainer trainer) {
        return TrainerResponse.from(trainer, batchRepository.countByTrainerTrainerId(trainer.getTrainerId()));
    }
}
