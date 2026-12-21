package com.elwaseet.backend.dto.dispute;

import com.elwaseet.backend.entity.Dispute;
import com.elwaseet.backend.entity.DisputeEvidencePhoto;
import com.elwaseet.backend.entity.User;
import java.math.BigDecimal;
import java.util.List;

/**
 * Everything an admin needs to decide a dispute.
 * Never return the Dispute entity itself: it drags in the whole database, password hashes included.
 */
public class DisputeDetailDTO extends DisputeListDTO {

    private final String jobDescription;
    private final Party customer;
    private final Party provider;
    private final List<String> evidencePhotoUrls;
    private final String resolutionNotes;
    private final BigDecimal providerSplitPercentage;
    private final BigDecimal customerSplitPercentage;
    private final String appealReason;

    public record Party(Long userId, String name, String email, String phone) {
        static Party of(User user) {
            return new Party(user.getUserId(), user.getName(), user.getEmail(), user.getPhone());
        }
    }

    public DisputeDetailDTO(Dispute dispute) {
        super(dispute);
        this.jobDescription = dispute.getJob().getDescription();
        this.customer = Party.of(dispute.getTransaction().getCustomer());
        this.provider = Party.of(dispute.getTransaction().getProvider());
        this.evidencePhotoUrls = dispute.getEvidencePhotos().stream().map(DisputeEvidencePhoto::getPhotoUrl).toList();
        this.resolutionNotes = dispute.getResolutionNotes();
        this.providerSplitPercentage = dispute.getSplitPercentageProvider();
        this.customerSplitPercentage = dispute.getSplitPercentageCustomer();
        this.appealReason = dispute.getAppeal() != null ? dispute.getAppeal().getAppealReason() : null;
    }

    public String getJobDescription() { return jobDescription; }
    public Party getCustomer() { return customer; }
    public Party getProvider() { return provider; }
    public List<String> getEvidencePhotoUrls() { return evidencePhotoUrls; }
    public String getResolutionNotes() { return resolutionNotes; }
    public BigDecimal getProviderSplitPercentage() { return providerSplitPercentage; }
    public BigDecimal getCustomerSplitPercentage() { return customerSplitPercentage; }
    public String getAppealReason() { return appealReason; }
}
