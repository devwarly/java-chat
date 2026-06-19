package com.projeto.chat.dto;

import java.util.UUID;

public record UserResponseDTO(UUID id, String username, String email, String avatarUrl) {
}
