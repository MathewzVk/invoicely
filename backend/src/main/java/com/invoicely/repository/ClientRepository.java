package com.invoicely.repository;

import com.invoicely.model.Client;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ClientRepository extends JpaRepository<Client, UUID> {
    List<Client> findByUserId(UUID userId);

    Optional<Client> findFirstByUserIdAndNameIgnoreCase(UUID userId, String name);
}
