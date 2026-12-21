package com.elwaseet.backend.dto.transaction;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public class TransactionResponseDTO {
    private Long transactionId;
    private String status;
    private BigDecimal amount;
    private LocalDateTime committedAt;
    private LocalDateTime inProgressAt;
    private LocalDateTime completedAt;
    private LocalDateTime confirmedAt;
    private LocalDateTime disputedAt;
    private LocalDateTime resolvedAt;
    private Long jobId;
    private String jobTitle;
    private Long customerId;
    private String customerName;
    private Long providerId;
    private String providerName;

    public TransactionResponseDTO() {
    }

    public TransactionResponseDTO(com.elwaseet.backend.entity.Transaction transaction) {
        this.transactionId = transaction.getTransactionId();
        this.status = transaction.getStatus().name();
        this.amount = transaction.getAmount();
        this.committedAt = transaction.getCommittedAt();
        this.inProgressAt = transaction.getInProgressAt();
        this.completedAt = transaction.getCompletedAt();
        this.confirmedAt = transaction.getConfirmedAt();
        this.disputedAt = transaction.getDisputedAt();
        this.resolvedAt = transaction.getResolvedAt();
        this.jobId = transaction.getJob().getJobId();
        this.jobTitle = transaction.getJob().getTitle();
        this.customerId = transaction.getCustomer().getUserId();
        this.customerName = transaction.getCustomer().getName();
        this.providerId = transaction.getProvider().getUserId();
        this.providerName = transaction.getProvider().getName();
    }

    // getters & setters
    public Long getTransactionId() {
        return transactionId;
    }

    public void setTransactionId(Long transactionId) {
        this.transactionId = transactionId;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public BigDecimal getAmount() {
        return amount;
    }

    public void setAmount(BigDecimal amount) {
        this.amount = amount;
    }

    public LocalDateTime getCommittedAt() {
        return committedAt;
    }

    public void setCommittedAt(LocalDateTime committedAt) {
        this.committedAt = committedAt;
    }

    public LocalDateTime getInProgressAt() {
        return inProgressAt;
    }

    public void setInProgressAt(LocalDateTime inProgressAt) {
        this.inProgressAt = inProgressAt;
    }

    public LocalDateTime getCompletedAt() {
        return completedAt;
    }

    public void setCompletedAt(LocalDateTime completedAt) {
        this.completedAt = completedAt;
    }

    public LocalDateTime getConfirmedAt() {
        return confirmedAt;
    }

    public void setConfirmedAt(LocalDateTime confirmedAt) {
        this.confirmedAt = confirmedAt;
    }

    public LocalDateTime getDisputedAt() {
        return disputedAt;
    }

    public void setDisputedAt(LocalDateTime disputedAt) {
        this.disputedAt = disputedAt;
    }

    public LocalDateTime getResolvedAt() {
        return resolvedAt;
    }

    public void setResolvedAt(LocalDateTime resolvedAt) {
        this.resolvedAt = resolvedAt;
    }

    public Long getJobId() {
        return jobId;
    }

    public void setJobId(Long jobId) {
        this.jobId = jobId;
    }

    public String getJobTitle() {
        return jobTitle;
    }

    public void setJobTitle(String jobTitle) {
        this.jobTitle = jobTitle;
    }

    public Long getCustomerId() {
        return customerId;
    }

    public void setCustomerId(Long customerId) {
        this.customerId = customerId;
    }

    public String getCustomerName() {
        return customerName;
    }

    public void setCustomerName(String customerName) {
        this.customerName = customerName;
    }

    public Long getProviderId() {
        return providerId;
    }

    public void setProviderId(Long providerId) {
        this.providerId = providerId;
    }

    public String getProviderName() {
        return providerName;
    }

    public void setProviderName(String providerName) {
        this.providerName = providerName;
    }
}
