package com.projeto.chat.entities;

import com.projeto.chat.time.clock.UUIDv7;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.UUID;

@Entity
@Table(name = "users")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class User {

    @Id
    private UUID id;

    @Column(unique = true, nullable = false)
    private String email;

    @Column(unique = true, nullable = false)
    private String username;

    @Column(nullable = false)
    private String password;

    @Column(name = "avatar")
    private String avatarUrl;

    @PrePersist
    public void prePersist(){
        if (this.id == null){
            this.id = UUIDv7.randomUUID();
        }
    }
}
