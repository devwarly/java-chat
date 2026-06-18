package com.projeto.chat.dto;
import java.util.UUID;


public record ChatSummaryDTO(
        UUID chatId,
        String name,
        String avatar,
        boolean isGroup,
        String inviteCode
){}