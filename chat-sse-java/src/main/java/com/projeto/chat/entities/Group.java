package com.projeto.chat.entities;

import com.projeto.chat.time.clock.UUIDv7;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.UUID;

@Entity
@Table(name = "groups")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class Group {

    @Id
    @Column(columnDefinition = "uuid", updatable = false)
    private UUID id;

    private String name;

    @OneToOne(fetch = FetchType.LAZY, cascade = CascadeType.ALL)
    @JoinColumn(name = "chat_id", nullable = false, unique = true)
    private Chat chat;

    @Column(unique = true)
    private String inviteCode;


    @PrePersist
    public void prePersist(){
        if (this.id == null){
            this.id = UUIDv7.randomUUID();
        }
    }
}
