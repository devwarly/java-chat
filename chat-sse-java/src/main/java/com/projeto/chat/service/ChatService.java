package com.projeto.chat.service;

import com.projeto.chat.dto.ChatSummaryDTO;
import com.projeto.chat.dto.GroupMemberDTO;
import com.projeto.chat.entities.Chat;
import com.projeto.chat.entities.ChatParticipant;
import com.projeto.chat.entities.Group;
import com.projeto.chat.entities.User;
import com.projeto.chat.entities.enums.ChatType;
import com.projeto.chat.entities.enums.RoleParticipant;
import com.projeto.chat.repository.ChatParticipantRepository;
import com.projeto.chat.repository.ChatRepository;
import com.projeto.chat.repository.GroupRepository;
import com.projeto.chat.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static java.util.stream.Collectors.toList;

@Service
@RequiredArgsConstructor
public class ChatService {

    private final ChatParticipantRepository chatParticipantRepository;
    private final ChatRepository chatRepository;
    private final UserRepository userRepository;
    private final GroupRepository groupRepository;

    public UUID strarConversation(UUID friendId){

        User me = (User) SecurityContextHolder.getContext().getAuthentication().getPrincipal();

        Optional<UUID> chatExist = chatParticipantRepository.findChatDiretoExistente(me.getId(), friendId);

        if (me.getId().equals(friendId)) {
            throw new IllegalArgumentException("Você não pode iniciar um chat com você mesmo!");
        }
        // se achar a sala apenas devolve o id
        if (chatExist.isPresent()){
            return chatExist.get();
        }

        // se não achar
        User friend = userRepository.findById(friendId).
                orElseThrow(()-> new IllegalArgumentException("Usuário não encontrado!"));

        // criar sala
        Chat newChat = new Chat();
        newChat.setType(ChatType.DIRECT);
        chatRepository.save(newChat);

        ChatParticipant myParticipant = new ChatParticipant();
        myParticipant.setChat(newChat);
        myParticipant.setUser(me);
        myParticipant.setRole(RoleParticipant.MEMBER);
        chatParticipantRepository.save(myParticipant);

        ChatParticipant friendParticipant = new ChatParticipant();
        friendParticipant.setChat(newChat);
        friendParticipant.setUser(friend);
        friendParticipant.setRole(RoleParticipant.MEMBER);
        chatParticipantRepository.save(friendParticipant);

        return newChat.getId();

    }

    public List<ChatSummaryDTO> getMyChats() {
        User me = (User) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        List<ChatParticipant> myChats = chatParticipantRepository.findByUserId(me.getId());

        return myChats.stream().map(p -> {
            Chat chat = p.getChat();
            String displayName;
            boolean isGroup = chat.getType() == ChatType.GROUP;
            String inviteCode = "";

            if (isGroup) {
                Group group = groupRepository.findByChatId(chat.getId()).orElse(null);
                displayName = group != null ? group.getName() : "Grupo sem nome";
                inviteCode = group != null ? group.getInviteCode() : "";
            } else {
                displayName = chatParticipantRepository.findByChatId(chat.getId()).stream()
                        .filter(part -> !part.getUser().getId().equals(me.getId()))
                        .map(part -> part.getUser().getUsername())
                        .findFirst()
                        .orElse("Conversa Direta");
            }
            return new ChatSummaryDTO(chat.getId(), displayName, "", isGroup, inviteCode);
        }).toList();
    }

    public List<GroupMemberDTO> getChatParticipants(UUID chatId) {
        User me = (User) SecurityContextHolder.getContext().getAuthentication().getPrincipal();

        // Verifica se o chat existe
        Chat chat = chatRepository.findById(chatId)
                .orElseThrow(() -> new IllegalArgumentException("Chat não encontrado"));

        // Verifica se eu sou um participante desse chat
        boolean isParticipant = chatParticipantRepository.existsByChatIdAndUserId(chatId, me.getId());
        if (!isParticipant) {
            throw new IllegalArgumentException("Você não tem permissão para ver os membros deste chat.");
        }

        // Busca todos os participantes
        List<ChatParticipant> participants = chatParticipantRepository.findByChatId(chatId);

        // Converte para DTO
        return participants.stream()
                .map(participant -> new GroupMemberDTO(
                        participant.getUser().getId(),
                        participant.getUser().getUsername(),
                        participant.getRole()
                ))
                .toList();
    }
}
