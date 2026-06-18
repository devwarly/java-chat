package com.projeto.chat.entities;

import com.projeto.chat.entities.enums.RoleParticipant;
import com.projeto.chat.time.clock.UUIDv7;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.UUID;

@Entity
@Table(name = "chat_participant")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class ChatParticipant {

    @Id
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "chat_id", nullable = false)
    private Chat chat;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Enumerated(EnumType.STRING)
    private RoleParticipant role;

    @PrePersist
    public void prePersist(){
        if(this.id == null){
            this.id = UUIDv7.randomUUID(); // Usa o gerador de UUID v7 criado
        }
    }
}
