package com.elwaseet.backend.repository;

import com.elwaseet.backend.entity.ProviderProfile;
import com.elwaseet.backend.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface ProviderProfileRepository
        extends JpaRepository<ProviderProfile, Long>, JpaSpecificationExecutor<ProviderProfile> {

    Optional<ProviderProfile> findByUser_UserId(Long userId);

    /** Every provider needs a profile (for ratings, services, browsing). Creates it the first time */
    default ProviderProfile getOrCreate(User user) {
        return findByUser_UserId(user.getUserId())
                .orElseGet(() -> save(new ProviderProfile(user)));
    }

    boolean existsByUser_UserId(Long userId);

    long countByIsVerifiedTrue();
}