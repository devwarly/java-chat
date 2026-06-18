package com.projeto.chat.service;

import com.projeto.chat.dto.LoginDTO;
import com.projeto.chat.dto.RegisterUserDTO;
import com.projeto.chat.entities.User;
import com.projeto.chat.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.Optional;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;

    private final PasswordEncoder passwordEncoder;

    private final TokenService tokenService;

    public User register(RegisterUserDTO register){
        if (userRepository.existsByEmail(register.email())) {
            throw new IllegalArgumentException("Erro ao cadastrar conta. Tente novamente!");
        }

        if (userRepository.existsByUsername(register.username())) {
            throw new IllegalArgumentException("Erro ao cadastrar conta. Tente novamente!");
        }

        User newUser = new User();

        newUser.setUsername(register.username());
        newUser.setEmail(register.email());

        newUser.setPassword(passwordEncoder.encode(register.password()));

        return userRepository.save(newUser);
    }

    public String login(LoginDTO login){
        Optional<User> userOptional = userRepository.findByEmailOrUsername(login.login(), login.login());

        if (userOptional.isPresent()){
            User user = userOptional.get();

            if (passwordEncoder.matches(login.password(), user.getPassword())) {
                return tokenService.gerarToken(user);
            }
        }

        throw new RuntimeException("Credenciais inválidas");
    }

}
