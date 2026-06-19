package com.projeto.chat.dto;
import java.util.UUID;

public record InviteResponseDTO(
        UUID inviteId,
        String groupName,
        String senderUsername
) {}