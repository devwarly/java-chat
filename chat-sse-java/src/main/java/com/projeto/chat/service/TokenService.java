package com.projeto.chat.service;

import org.springframework.stereotype.Service;

import com.auth0.jwt.JWT;
import com.auth0.jwt.algorithms.Algorithm;
import com.auth0.jwt.exceptions.JWTCreationException;
import com.auth0.jwt.exceptions.JWTVerificationException;
import com.projeto.chat.entities.User;
import org.springframework.beans.factory.annotation.Value;

import java.time.Instant;
import java.time.LocalDateTime;
import java.time.ZoneOffset;

@Service
public class TokenService {

    @Value("${api.security.token.secret}")
    private String secret;

    @Value("${api.security.token.expiration}")
    private Integer expirationHours;

    public String gerarToken(User user) {
        try {
            Algorithm algorithm = Algorithm.HMAC256(secret);
            return JWT.create()
                    .withIssuer("chat-api") // Quem está emitindo o token
                    .withSubject(user.getEmail()) // O assunto (quem é o dono do crachá)
                    .withClaim("username", user.getUsername())
                    .withExpiresAt(gerarDataExpiracao()) // Quando expira
                    .sign(algorithm); // Assinatura digital
        } catch (JWTCreationException exception) {
            throw new RuntimeException("Erro ao gerar token JWT", exception);
        }
    }

    public String validarToken(String token) {
        try {
            Algorithm algorithm = Algorithm.HMAC256(secret);
            return JWT.require(algorithm)
                    .withIssuer("chat-api")
                    .build()
                    .verify(token)
                    .getSubject(); // Devolve o e-mail se estiver tudo certo
        } catch (JWTVerificationException exception) {
            return ""; // Retorna vazio se o token for falso, expirado ou alterado
        }
    }

    private Instant gerarDataExpiracao() {
        return LocalDateTime.now().plusHours(expirationHours).toInstant(ZoneOffset.of("-03:00"));
    }
}