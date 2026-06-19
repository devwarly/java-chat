package com.projeto.chat.controller;

import com.projeto.chat.dto.*;
import com.projeto.chat.service.GroupService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/groups")
@RequiredArgsConstructor
public class GroupController {

    private final GroupService groupService;

    @PostMapping
    public ResponseEntity<GroupResponseDTO> createGroup(@RequestBody CreateGroupRequestDTO createGroupRequestDTO) {
        GroupResponseDTO newGroup = groupService.createGroup(createGroupRequestDTO.name());

        return ResponseEntity.status(HttpStatus.CREATED).body(newGroup);
    }

    @PostMapping("/join/{code}")
    public ResponseEntity<Void> enterCode(@PathVariable String code) {
        groupService.enterToCode(code);

        return ResponseEntity.ok().build();
    }

    @PostMapping("/{chatId}/invites")
    public ResponseEntity<Void> sendInvite(@PathVariable UUID chatId, @RequestBody InviteRequestDTO inviteRequestDTO) {
        groupService.sendInvite(chatId, inviteRequestDTO.username());
        return ResponseEntity.ok().build();
    }

    @GetMapping("/{groupId}/members")
    public ResponseEntity<List<GroupMemberDTO>> getMembers(@PathVariable UUID groupId) {
        List<GroupMemberDTO> members = groupService.getGroupMembers(groupId);

        return ResponseEntity.ok(members);
    }

    @PostMapping("/invites/{inviteId}/accept")
    public ResponseEntity<Void> acceptInvite(@PathVariable UUID inviteId) {
        groupService.acceptInvite(inviteId);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/invites/pending")
    public ResponseEntity<List<InviteResponseDTO>> getPendingInvites() {
        return ResponseEntity.ok(groupService.getPendingInvites());
    }

    // Rota para rejeitar o convite
    @PostMapping("/invites/{inviteId}/reject")
    public ResponseEntity<Void> rejectInvite(@PathVariable UUID inviteId) {
        groupService.rejectInvite(inviteId);
        return ResponseEntity.ok().build();
    }
}
