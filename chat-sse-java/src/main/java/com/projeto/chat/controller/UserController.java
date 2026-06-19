package com.projeto.chat.controller;

import com.projeto.chat.dto.UpdateAvatarDTO;
import com.projeto.chat.dto.UserResponseDTO;
import com.projeto.chat.entities.User;
import com.projeto.chat.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/user")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;

    @GetMapping( "/search")
    public ResponseEntity<List<UserResponseDTO>> searchUsers(@RequestParam("q") String query) {
         List<UserResponseDTO> response =  userService.seachUser(query);

        return ResponseEntity.ok(response);
    }

    @PutMapping("/avatar")
    public ResponseEntity<Void> updateAvatar(@RequestBody UpdateAvatarDTO dto) {
        User me = (User) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        userService.updateAvatar(me.getId(), dto.avatarUrl());
        return ResponseEntity.ok().build();
    }

}
