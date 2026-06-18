package com.projeto.chat.entities;

import com.projeto.chat.entities.enums.InviteStatus;
import com.projeto.chat.time.clock.UUIDv7;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.UUID;

@Entity
@Table(name = "group_invite")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class GroupInvite {

    @Id
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    private Group group;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "sender_id")
    private User userSender;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "receiver_id")
    private User userReceiver;

    @Enumerated(EnumType.STRING)
    private InviteStatus status;

    @PrePersist
    public void prePersist(){
        if (this.id == null){
            this.id = UUIDv7.randomUUID();
        }
    }
}
