package com.projeto.chat.service;

import com.projeto.chat.dto.GroupMemberDTO;
import com.projeto.chat.dto.GroupResponseDTO;
import com.projeto.chat.dto.InviteResponseDTO;
import com.projeto.chat.entities.*;
import com.projeto.chat.entities.enums.ChatType;
import com.projeto.chat.entities.enums.InviteStatus;
import com.projeto.chat.entities.enums.RoleParticipant;
import com.projeto.chat.repository.*;
import com.projeto.chat.time.clock.UUIDv7;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class GroupService {
    private final GroupRepository groupRepository;
    private final GroupInviteRepository groupInviteRepository;
    private final ChatRepository chatRepository;
    private final UserRepository userRepository;
    private final ChatParticipantRepository chatParticipantRepository;

    public GroupResponseDTO createGroup(String name){

        User me = (User) SecurityContextHolder.getContext().getAuthentication().getPrincipal();

        Chat chat = new Chat();
        chat.setType(ChatType.GROUP);
        chatRepository.save(chat);

        Group group = new Group();
        group.setName(name);
        group.setChat(chat);
        group.setInviteCode(generateCodeUnique());
        groupRepository.save(group);

        ChatParticipant chatParticipant = new ChatParticipant();
        chatParticipant.setChat(chat);
        chatParticipant.setUser(me);
        chatParticipant.setRole(RoleParticipant.ADMIN);
        chatParticipantRepository.save(chatParticipant);

        return new GroupResponseDTO(group.getId(), group.getName(), group.getInviteCode());

    }

    public String generateCodeUnique() {
        String newCode;
        boolean codigoExiste;

        do {
            String uuidFull = UUIDv7.randomUUID().toString();
            newCode = uuidFull.substring(uuidFull.length() - 6).toUpperCase();

            codigoExiste = groupRepository.existsByInviteCode(newCode);

        } while (codigoExiste);

        return newCode;
    }

    public void enterToCode(String inviteCode){
        User me = (User) SecurityContextHolder.getContext().getAuthentication().getPrincipal();

        Group group = groupRepository.findByInviteCode(inviteCode).
                orElseThrow(() -> new IllegalArgumentException("Código de convite inválido"));

        boolean isParticipant = chatParticipantRepository.existsByChatIdAndUserId(group.getChat().getId(), me.getId());

        if(isParticipant){
            throw new IllegalArgumentException("Você já está nesse grupo!");
        }

        ChatParticipant chatParticipant = new ChatParticipant();
        chatParticipant.setUser(me);
        chatParticipant.setChat(group.getChat());
        chatParticipant.setRole(RoleParticipant.MEMBER);
        chatParticipantRepository.save(chatParticipant);
    }

    public void sendInvite(UUID chatId, String usernameFriend){
        User me = (User) SecurityContextHolder.getContext().getAuthentication().getPrincipal();

        Group group = groupRepository.findByChatId(chatId)
                .orElseThrow(() -> new IllegalArgumentException("Grupo não encontrado para este chat"));

        User friend = userRepository.findByUsername(usernameFriend)
                .orElseThrow(() -> new IllegalArgumentException("Usuário de destino não encontrado"));

        boolean senderInGroup = chatParticipantRepository.existsByChatIdAndUserId(chatId, me.getId());
        if (!senderInGroup){
            throw new IllegalArgumentException("Você não tem permissão para convidar um novo usuário");
        }
        boolean friendInGroup = chatParticipantRepository.existsByChatIdAndUserId(chatId, friend.getId());
        if (friendInGroup){
            throw new IllegalArgumentException("Esse usuário já está no grupo");
        }
        boolean convitePendente = groupInviteRepository.existsByGroupIdAndUserSenderIdAndUserReceiverIdAndStatus(
                group.getId(),
                me.getId(),
                friend.getId(),
                InviteStatus.PENDING
        );

        if (convitePendente){
            throw new IllegalArgumentException("Um convite já foi enviado para esse usuário.");
        }

        GroupInvite groupInvite = new GroupInvite();
        groupInvite.setGroup(group);
        groupInvite.setUserSender(me);
        groupInvite.setUserReceiver(friend);
        groupInvite.setStatus(InviteStatus.PENDING);

        groupInviteRepository.save(groupInvite);
    }

    public List<GroupMemberDTO> getGroupMembers(UUID groupId) {
        User me = (User) SecurityContextHolder.getContext().getAuthentication().getPrincipal();


        Group group = groupRepository.findById(groupId)
                .orElseThrow(() -> new IllegalArgumentException("Grupo não encontrado"));

        UUID chatId = group.getChat().getId();

        boolean isParticipant = chatParticipantRepository.existsByChatIdAndUserId(chatId, me.getId());
        if (!isParticipant) {
            throw new IllegalArgumentException("Você precisa estar no grupo para ver os membros.");
        }

        List<ChatParticipant> participants = chatParticipantRepository.findByChatId(chatId);

        return participants.stream()
                .map(participant -> new GroupMemberDTO(
                        participant.getUser().getId(),
                        participant.getUser().getUsername(),
                        participant.getRole()
                ))
                .collect(Collectors.toList());
    }

    public void acceptInvite(UUID friendId){
        User me = (User) SecurityContextHolder.getContext().getAuthentication().getPrincipal();

        GroupInvite groupInvite = groupInviteRepository.findById(friendId)
                .orElseThrow(() -> new IllegalArgumentException("Convite não encontrado"));

        if (!me.getId().equals(groupInvite.getUserReceiver().getId())) {
            throw new IllegalArgumentException("Este convite não pertence a você");
        }

        if (groupInvite.getStatus() != InviteStatus.PENDING) {
            throw new IllegalArgumentException("Este convite já foi processado");
        }

        groupInvite.setStatus(InviteStatus.ACCEPTED);
        groupInviteRepository.save(groupInvite);

        ChatParticipant chatParticipant = new ChatParticipant();
        chatParticipant.setUser(me);
        chatParticipant.setChat(groupInvite.getGroup().getChat());
        chatParticipant.setRole(RoleParticipant.MEMBER);
        chatParticipantRepository.save(chatParticipant);

    }

    public List<InviteResponseDTO> getPendingInvites() {
        User me = (User) SecurityContextHolder.getContext().getAuthentication().getPrincipal();

        List<GroupInvite> invites = groupInviteRepository.findByUserReceiverIdAndStatus(me.getId(), InviteStatus.PENDING);

        return invites.stream()
                .map(invite -> new InviteResponseDTO(
                        invite.getId(),
                        invite.getGroup().getName(),
                        invite.getUserSender().getUsername()
                ))
                .toList();
    }

    public void rejectInvite(UUID inviteId) {
        User me = (User) SecurityContextHolder.getContext().getAuthentication().getPrincipal();

        GroupInvite groupInvite = groupInviteRepository.findById(inviteId)
                .orElseThrow(() -> new IllegalArgumentException("Convite não encontrado"));

        if (!me.getId().equals(groupInvite.getUserReceiver().getId())) {
            throw new IllegalArgumentException("Este convite não pertence a você");
        }

        if (groupInvite.getStatus() != InviteStatus.PENDING) {
            throw new IllegalArgumentException("Este convite já foi processado");
        }

        groupInvite.setStatus(InviteStatus.REJECTED);
        groupInviteRepository.save(groupInvite);
    }
}
