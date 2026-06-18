package com.projeto.chat.dto;
import java.time.LocalDateTime;
import java.util.UUID;

public record MessageResponseDTO(
        UUID id,
        String content,
        String senderUsername,
        LocalDateTime shippingDate
) {}