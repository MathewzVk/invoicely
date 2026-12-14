package com.invoicely.controller;

import com.invoicely.dto.InvoiceGenerationRequest;
import com.invoicely.dto.InvoiceGenerationResponse;
import com.invoicely.service.InvoiceService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/invoices")
@RequiredArgsConstructor
public class InvoiceController {

    private final InvoiceService invoiceService;

    @PostMapping("/generate")
    public ResponseEntity<InvoiceGenerationResponse> generate(@Valid @RequestBody InvoiceGenerationRequest request) {
        return ResponseEntity.ok(invoiceService.generate(request));
    }
}
