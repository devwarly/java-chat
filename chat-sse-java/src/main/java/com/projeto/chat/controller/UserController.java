package com.projeto.chat.controller;

import com.projeto.chat.dto.UserResponseDTO;
import com.projeto.chat.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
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

}
