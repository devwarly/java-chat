package com.projeto.chat.service;

import com.projeto.chat.dto.UserResponseDTO;
import com.projeto.chat.entities.User;
import com.projeto.chat.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;

    public List<UserResponseDTO> seachUser(String query) {
        List<User> users = userRepository.findByUsernameContainsIgnoreCase(query);

        return users.stream()
                .limit(10) // Pega só os 10 primeiros
                .map(user -> new UserResponseDTO(user.getId(), user.getUsername(), user.getEmail())) // Converte de User para DTO
                .toList(); // Transforma de volta em Lista
    }
}
