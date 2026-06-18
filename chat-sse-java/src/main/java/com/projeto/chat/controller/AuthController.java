package com.projeto.chat.controller;

import com.projeto.chat.dto.LoginDTO;
import com.projeto.chat.dto.RegisterUserDTO;
import com.projeto.chat.dto.TokenDTO;
import com.projeto.chat.service.AuthService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    @PostMapping("/register")
    public ResponseEntity<String> register(@RequestBody RegisterUserDTO registerUserDTO) {
        try {
            authService.register(registerUserDTO);
            return ResponseEntity.ok("Usuário Cadastrado com sucesso!");
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body("Erro ao cadastrar usuário. Tente novamente!");
        }
    }

    @PostMapping("/login")
    public ResponseEntity<TokenDTO> login(@RequestBody LoginDTO loginDTO) {
        try {
            String token = authService.login(loginDTO);
            return ResponseEntity.ok(new TokenDTO(token));
        } catch (RuntimeException e){
            return ResponseEntity.status(401).build();
        }
    }

}
