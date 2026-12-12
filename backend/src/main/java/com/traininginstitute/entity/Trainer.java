package com.traininginstitute.entity;

import jakarta.persistence.*;

import java.util.ArrayList;
import java.util.List;

/** A trainer employed by the institute. One trainer can conduct many batches. */
@Entity
@Table(name = "trainers")
public class Trainer {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "trainer_id")
    private Long trainerId;

    @Column(name = "trainer_code", nullable = false, unique = true, length = 20)
    private String trainerCode;

    @Column(name = "full_name", nullable = false, length = 120)
    private String fullName;

    @Column(name = "email", nullable = false, unique = true, length = 150)
    private String email;

    @Column(name = "phone", length = 20)
    private String phone;

    @Column(name = "expertise", length = 255)
    private String expertise;

    @Column(name = "active", nullable = false)
    private boolean active = true;

    @OneToMany(mappedBy = "trainer")
    private List<Batch> batches = new ArrayList<>();

    public Long getTrainerId() { return trainerId; }
    public void setTrainerId(Long trainerId) { this.trainerId = trainerId; }
    public String getTrainerCode() { return trainerCode; }
    public void setTrainerCode(String trainerCode) { this.trainerCode = trainerCode; }
    public String getFullName() { return fullName; }
    public void setFullName(String fullName) { this.fullName = fullName; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }
    public String getExpertise() { return expertise; }
    public void setExpertise(String expertise) { this.expertise = expertise; }
    public boolean isActive() { return active; }
    public void setActive(boolean active) { this.active = active; }
    public List<Batch> getBatches() { return batches; }
    public void setBatches(List<Batch> batches) { this.batches = batches; }
}
