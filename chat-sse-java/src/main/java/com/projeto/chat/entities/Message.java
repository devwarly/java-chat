package com.projeto.chat.entities;

import com.projeto.chat.entities.enums.MessageType;
import com.projeto.chat.time.clock.UUIDv7;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "message")
@Getter
@Setter
@NoArgsConstructor // Para o JPA/HIBERNATE conseguir instanciar a classe
@AllArgsConstructor // Exigência do @Builder
public class Message {

    @Id
    @Column(columnDefinition = "uuid", updatable = false)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User sender;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "chat_id", nullable = false)
    private Chat chat;

    @Enumerated(EnumType.STRING)
    private MessageType messageType;
    private String content;

    @CreationTimestamp
    @Column(updatable = false)
    private LocalDateTime shippingDate;

    @PrePersist
    public void prePersist(){
        if(this.id == null){
            this.id = UUIDv7.randomUUID(); // Usa a classe do gerador de UUID v7 que criei
        }

        if (this.shippingDate == null ){
            this.shippingDate = LocalDateTime.now();
        }
    }

}
