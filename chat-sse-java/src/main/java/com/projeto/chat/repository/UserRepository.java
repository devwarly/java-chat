package com.projeto.chat.repository;

import com.projeto.chat.entities.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface UserRepository extends JpaRepository<User, UUID> {

    // Busca batendo no email OU userName
    Optional<User> findByEmailOrUsername(String email, String username);

    // ver se já existe

    Optional<User> findById(UUID userId);
    Optional<User> findByUsername(String username);
    boolean existsByEmail(String email);
    boolean existsByUsername(String userName);

    List<User> findByUsernameContainsIgnoreCase(String query);
}