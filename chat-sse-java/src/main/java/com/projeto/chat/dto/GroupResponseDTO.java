package com.projeto.chat.dto;

import java.util.UUID;

public record GroupResponseDTO(UUID groupId, String name, String inviteCode) {}