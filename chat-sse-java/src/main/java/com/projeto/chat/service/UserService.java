package com.projeto.chat.service;

import com.projeto.chat.dto.UserResponseDTO;
import com.projeto.chat.entities.User;
import com.projeto.chat.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;

    public List<UserResponseDTO> seachUser(String query) {
        List<User> users = userRepository.findByUsernameContainsIgnoreCase(query);

        return users.stream()
                .limit(10) // Pega só os 10 primeiros
                .map(user -> new UserResponseDTO(user.getId(), user.getUsername(), user.getEmail(), user.getAvatarUrl()))
                .toList();
    }

    public void updateAvatar(UUID userId, String avatarUrl) {
        User user = userRepository.findById(userId).orElseThrow();
        user.setAvatarUrl(avatarUrl);
        userRepository.save(user);
    }
}
