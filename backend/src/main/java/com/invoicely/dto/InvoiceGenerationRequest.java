package com.invoicely.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;

public record InvoiceGenerationRequest(
        @NotBlank @Email String userEmail,
        @NotBlank String userUpiId,
        @NotBlank String clientName,
        @Email String clientEmail,
        @NotBlank String invoiceNumber,
        @NotNull @DecimalMin("0.00") BigDecimal amount) {
}
