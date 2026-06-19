package com.projeto.chat.repository;

import com.projeto.chat.entities.GroupInvite;
import com.projeto.chat.entities.enums.InviteStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface GroupInviteRepository extends JpaRepository<GroupInvite, UUID> {

    boolean existsByGroupIdAndUserSenderIdAndUserReceiverIdAndStatus(UUID groupId, UUID userId, UUID userSenderId, InviteStatus inviteStatus);

    Optional<GroupInvite> findById(UUID inviteId);

    List<GroupInvite> findByUserReceiverIdAndStatus(UUID receiverId, InviteStatus status);
}
