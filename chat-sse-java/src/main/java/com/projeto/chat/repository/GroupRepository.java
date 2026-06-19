package com.projeto.chat.repository;

import com.projeto.chat.entities.Group;
import com.projeto.chat.entities.enums.InviteStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.UUID;

public interface GroupRepository extends JpaRepository<Group, UUID> {

    Optional<Group> findById(UUID id);

    Optional<Group> findByChatId(UUID chatId);

    Optional<Group> findByInviteCode(String inviteCode);

    boolean existsByInviteCode(String inviteCode);

}