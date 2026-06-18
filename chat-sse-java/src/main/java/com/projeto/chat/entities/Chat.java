package com.projeto.chat.entities;

import com.projeto.chat.entities.enums.ChatType;
import com.projeto.chat.time.clock.UUIDv7;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Entity
@Table(name = "chat")
@NoArgsConstructor
@AllArgsConstructor
@Getter
@Setter
public class Chat {

    @Id
    private UUID id;

    @Enumerated(EnumType.STRING)
    private ChatType type;

    @OneToMany(mappedBy = "chat", cascade = CascadeType.ALL)
    private List<Message> messages;

    @PrePersist
    public void prePersist(){
        if(this.id == null){
            this.id = UUIDv7.randomUUID(); // Usa o gerador de UUID v7 criado
        }
    }
}
