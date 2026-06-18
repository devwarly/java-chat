package com.projeto.chat.service;

import com.projeto.chat.dto.MessageResponseDTO;
import com.projeto.chat.entities.Chat;
import com.projeto.chat.entities.ChatParticipant;
import com.projeto.chat.entities.Message;
import com.projeto.chat.entities.User;
import com.projeto.chat.entities.enums.MessageType;
import com.projeto.chat.repository.ChatParticipantRepository;
import com.projeto.chat.repository.ChatRepository;
import com.projeto.chat.repository.MessageRepository;
import com.projeto.chat.time.clock.UUIDv7;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.io.IOException;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
@Slf4j
@RequiredArgsConstructor
public class MessageService {

    private final ChatRepository chatRepository;
    private final MessageRepository messageRepository;
    private final ChatParticipantRepository chatParticipantRepository;
    private Map<String, SseEmitter> clientesConectados = new HashMap<>();

    public SseEmitter conectarCliente(String id) {
        SseEmitter clienteAntigo = clientesConectados.get(id);
        // TODO validar de alguma forma se o cliente ainda ta conectado
        if(clienteAntigo != null) {
            // clienteAntigo.complete();
        }

        SseEmitter novoCliente = new SseEmitter(86400000L);
        clientesConectados.put(id, novoCliente);

        // TODO melhorar depois
        String idMsg = UUIDv7.randomUUID().toString();
        SseEmitter.SseEventBuilder evento = SseEmitter.event()
                .data("conectado")
                .id(idMsg) // checar se precisa fazer auto incremento
                .name("chat");

        try {
            novoCliente.send(idMsg);
        } catch (IOException e) {
            throw new RuntimeException(e);
        }
        return novoCliente;
    }


    public void sendMessage(UUID chatId, User remetente, String conteudo) {

        // buscar o chat no banco de dados
        Chat chat = chatRepository.findById(chatId)
                .orElseThrow(() -> new IllegalArgumentException("Chat não encontrado!"));


        Message newMessage = new Message();
        newMessage.setChat(chat);
        newMessage.setSender(remetente);
        newMessage.setContent(conteudo);
        newMessage.setMessageType(MessageType.TEXT);

        messageRepository.save(newMessage);

        String idMessage = newMessage.getId().toString();
        SseEmitter.SseEventBuilder event = SseEmitter.event()
                .id(idMessage)
                .name("nova-mensagem")
                // Note as aspas escapadas corretamente e a estrutura JSON válida
                .data("{\"chatId\": \"" + chatId + "\", \"remetente\": \"" + remetente.getUsername() + "\", \"texto\": \"" + conteudo + "\"}");

        List<ChatParticipant> participants = chatParticipantRepository.findByChatId(chatId);

        for (ChatParticipant participant : participants) {
            String participanteId = participant.getUser().getId().toString();

            SseEmitter emitter = clientesConectados.get(participanteId);

            if (emitter != null) {
                try {
                    emitter.send(event);
                } catch (Exception e) {
                    log.error("Erro ao enviar os clientes conectados!", e);

                    clientesConectados.remove(participanteId);
                }
            }
        }
    }

    public List<MessageResponseDTO> getHistory(UUID chatId) {
        return messageRepository.findByChatIdOrderByShippingDateAsc(chatId)
                .stream()
                .map(m -> new MessageResponseDTO(
                        m.getId(),
                        m.getContent(),
                        m.getSender().getUsername(),
                        m.getShippingDate()
                ))
                .toList();
    }
}
