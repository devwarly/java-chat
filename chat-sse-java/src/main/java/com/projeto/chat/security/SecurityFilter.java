package com.projeto.chat.security;

import com.projeto.chat.entities.User;
import com.projeto.chat.repository.UserRepository;
import com.projeto.chat.service.TokenService;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.Collections; // Importante!

@Component
@RequiredArgsConstructor
public class SecurityFilter extends OncePerRequestFilter {

    private final TokenService tokenService;
    private final UserRepository userRepository;

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain) throws ServletException, IOException {
        var token = this.recoverToken(request);

        if (token != null) {
            String subject = tokenService.validarToken(token); // subject agora pode ser email ou username

            if (subject != null && !subject.isEmpty()) {
                // Tenta buscar o usuário no banco
                var userOptional = userRepository.findByEmailOrUsername(subject, subject);

                if (userOptional.isPresent()) {
                    User user = userOptional.get();
                    var authentication = new UsernamePasswordAuthenticationToken(user, null, Collections.emptyList());
                    SecurityContextHolder.getContext().setAuthentication(authentication);
                    System.out.println("Usuário autenticado: " + user.getUsername());
                } else {
                    System.out.println("Usuário não encontrado no banco para o token: " + subject);
                }
            } else {
                System.out.println("Token inválido ou expirado.");
            }
        } else {
            System.out.println("Nenhum token enviado na requisição.");
        }

        filterChain.doFilter(request, response);
    }

    private String recoverToken(HttpServletRequest request) {
        var authHeader = request.getHeader("Authorization");
        if (authHeader != null && authHeader.startsWith("Bearer ")) {
            return authHeader.replace("Bearer ", "");
        }
        return request.getParameter("token");
    }
}