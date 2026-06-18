package com.projeto.chat.dto;

import com.projeto.chat.entities.enums.RoleParticipant;

import java.util.UUID;

public record GroupMemberDTO(
        UUID userId,
        String username, // ou o nome que estiver na sua entidade User
        RoleParticipant role
) {}