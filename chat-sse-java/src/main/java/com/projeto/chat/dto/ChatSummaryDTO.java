package com.projeto.chat.dto;
import java.util.UUID;

public record ChatSummaryDTO(
        UUID chatId,
        String name,
        String lastMessage // Opcional: para mostrar um resumo da última mensagem
) {}