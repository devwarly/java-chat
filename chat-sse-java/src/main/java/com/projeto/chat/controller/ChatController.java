package com.projeto.chat.controller;

import com.projeto.chat.dto.ChatSummaryDTO;
import com.projeto.chat.dto.GroupMemberDTO;
import com.projeto.chat.dto.MessageRequestDTO;
import com.projeto.chat.dto.MessageResponseDTO;
import com.projeto.chat.entities.User;
import com.projeto.chat.service.ChatService;
import com.projeto.chat.service.MessageService;
import com.projeto.chat.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/chat")
@RequiredArgsConstructor
public class ChatController {

    private final ChatService chatService;
    private final UserService userService;
    private final MessageService messageService;

    @GetMapping("/subscribe")
    public SseEmitter subscribe() {
        User userLogado = (User) SecurityContextHolder.getContext().getAuthentication().getPrincipal();

        return messageService.conectarCliente(userLogado.getId().toString());
    }

    @PostMapping( "/start/{friendId}")
    public ResponseEntity<UUID> startConversation(@PathVariable UUID friendId) {
        // Chama o serviço para criar a sala ou devolver a existente
        UUID chatId = chatService.strarConversation(friendId);
        return ResponseEntity.ok(chatId);
    }

    @PostMapping("/{chatId}/messages")
    public ResponseEntity<String> sendMessage(@PathVariable UUID chatId, @RequestBody MessageRequestDTO messageRequestDTO) {

        User userLogado = (User) SecurityContextHolder.getContext().getAuthentication().getPrincipal();

        messageService.sendMessage(chatId, userLogado, messageRequestDTO.content());

        return ResponseEntity.ok("Message enviado com sucesso");
    }

    @GetMapping("/{chatId}/messages")
    public ResponseEntity<List<MessageResponseDTO>> getMessages(@PathVariable UUID chatId) {
        // Busca todas as mensagens do chat, ordenadas por data
        return ResponseEntity.ok(messageService.getHistory(chatId));
    }
    @GetMapping("/my-chats")
    public ResponseEntity<List<ChatSummaryDTO>> getMyChats() {
        return ResponseEntity.ok(chatService.getMyChats());
    }

    @GetMapping("/{chatId}/participants")
    public ResponseEntity<List<GroupMemberDTO>> getChatParticipants(@PathVariable UUID chatId) {
        return ResponseEntity.ok(chatService.getChatParticipants(chatId));
    }
}
