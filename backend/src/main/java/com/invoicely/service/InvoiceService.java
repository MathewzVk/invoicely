package com.invoicely.service;

import com.invoicely.dto.InvoiceGenerationRequest;
import com.invoicely.dto.InvoiceGenerationResponse;
import com.invoicely.model.Client;
import com.invoicely.model.Invoice;
import com.invoicely.model.PlanTier;
import com.invoicely.model.User;
import com.invoicely.repository.ClientRepository;
import com.invoicely.repository.InvoiceRepository;
import com.invoicely.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class InvoiceService {

    private final UserRepository userRepository;
    private final ClientRepository clientRepository;
    private final InvoiceRepository invoiceRepository;

    @Transactional
    public InvoiceGenerationResponse generate(InvoiceGenerationRequest req) {
        String email = req.userEmail().trim().toLowerCase();
        User user = userRepository.findByEmail(email).orElseGet(() -> {
            User u = new User();
            u.setEmail(email);
            u.setPlanTier(PlanTier.FREE);
            return u;
        });
        user.setUpiId(req.userUpiId().trim());
        User savedUser = userRepository.save(user);

        String clientName = req.clientName().trim();
        Client client = clientRepository.findFirstByUserIdAndNameIgnoreCase(savedUser.getId(), clientName)
                .orElseGet(() -> {
                    Client c = new Client();
                    c.setUser(savedUser);
                    c.setName(clientName);
                    return c;
                });
        if (req.clientEmail() != null && !req.clientEmail().isBlank()) {
            client.setEmail(req.clientEmail().trim());
        }
        Client savedClient = clientRepository.save(client);

        Invoice invoice = new Invoice();
        invoice.setUser(savedUser);
        invoice.setClient(savedClient);
        invoice.setInvoiceNumber(req.invoiceNumber().trim());
        invoice.setAmount(req.amount());
        return new InvoiceGenerationResponse(invoiceRepository.save(invoice).getId());
    }
}
