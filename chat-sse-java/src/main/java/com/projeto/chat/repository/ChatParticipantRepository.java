package com.projeto.chat.repository;


import com.projeto.chat.entities.ChatParticipant;
import com.projeto.chat.entities.Group;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface ChatParticipantRepository extends JpaRepository<ChatParticipant, UUID> {

    @Query("SELECT cp.chat.id FROM ChatParticipant cp " + // <-- Mudou aqui (cp.chat.id)
            "WHERE cp.chat.type = 'DIRECT' " +
            "AND cp.user.id IN (:myId, :friendId) " +
            "GROUP BY cp.chat.id " + // <-- Voltou a ser só o id
            "HAVING COUNT(DISTINCT cp.user.id) = 2")
    Optional<UUID> findChatDiretoExistente(@Param("myId") UUID myId, @Param("friendId") UUID friendId);
    List<ChatParticipant> findByChatId(UUID chatId);

    boolean existsByChatIdAndUserId(UUID chatId, UUID userId);

    boolean existsByChatIdAndUserUsername(UUID chatId, String username);

    List<ChatParticipant> findByUserId(UUID userId);

}
