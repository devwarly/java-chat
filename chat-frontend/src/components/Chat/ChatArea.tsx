import { useState, useEffect, useRef } from 'react';
import './ChatArea.css';

interface ChatAreaProps {
    token: string;
    activeChat: any;
    messages: any[];
    currentChatId: string | null;
    onBack: () => void; // Prop para voltar no celular
    currentUser: string; // Prop para saber quem sou eu na conversa
}

export function ChatArea({ token, activeChat, messages, currentChatId, onBack, currentUser }: ChatAreaProps) {
    const [newMessage, setNewMessage] = useState('');
    const messagesEndRef = useRef<HTMLDivElement>(null);


    // Rola para o final automaticamente quando chega mensagem nova
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages, currentChatId]);

    const cleanUUID = (id: string | null) => {
        if (!id) return '';
        // Remove qualquer caractere que não seja letra, número ou traço (limpa aspas, espaços, etc)
        return id.replace(/["']/g, '');
    };

    const sendMessage = async () => {
        if (!newMessage.trim() || !currentChatId) return;

        // Limpa de forma agressiva (remove qualquer aspa, inclusive do início e fim)
        const cleanId = currentChatId.replace(/^"|"$/g, '').replace(/["']/g, '');

        try {
            await fetch(`http://localhost:8080/api/chat/${cleanId}/messages`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('token')}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ content: newMessage })
            });
            setNewMessage('');
        } catch (error) {
            console.error("Erro ao enviar mensagem", error);
        }
    };

    // Estado de "Nenhum chat selecionado"
    if (!currentChatId) {
        return (
            <div className="empty-chat hidden-on-mobile">
                <div className="empty-chat-content">
                    <svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" className="empty-icon">
                        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
                    </svg>
                    <p>Selecione um usuário ou pesquise para iniciar uma conversa.</p>
                </div>
            </div>
        );
    }

    return (
        <div className="chat-area">
            {/* CABEÇALHO DO CHAT */}
            <div className="chat-header">
                {/* Este botão só aparece no celular (veja o CSS abaixo) */}
                <button className="back-btn" onClick={onBack} aria-label="Voltar">
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <line x1="19" y1="12" x2="5" y2="12"></line>
                        <polyline points="12 19 5 12 12 5"></polyline>
                    </svg>
                </button>

                <div className="chat-header-info">
                    <div className="avatar-small">
                        {activeChat?.name?.charAt(0).toUpperCase()}
                    </div>
                    <div className="chat-header-details">
                        <h4>{activeChat?.name}</h4>
                        <span className="status-text online">Online</span>
                    </div>
                </div>
            </div>

            {/* ÁREA DE MENSAGENS */}
            <div className="messages-container">
                {messages.length === 0 && (
                    <div className="no-messages">
                        <p>Envie uma mensagem para iniciar a conversa!</p>
                    </div>
                )}

                {messages.map((msg, index) => {
                    // Verifica se a mensagem é minha ou da outra pessoa
                    const isMe = msg.remetente === currentUser;

                    return (
                        <div key={index} className={`message-wrapper ${isMe ? 'sent' : 'received'}`}>
                            <div className="message-bubble">
                                {!isMe && <strong className="sender-name">{msg.remetente}</strong>}
                                <p className="message-text">{msg.texto}</p>
                            </div>
                        </div>
                    );
                })}
                <div ref={messagesEndRef} />
            </div>

            {/* ÁREA DE DIGITAÇÃO */}
            <div className="input-area">
                <input
                    type="text"
                    placeholder="Digite sua mensagem..."
                    value={newMessage}
                    onChange={e => setNewMessage(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && sendMessage()}
                    className="message-input"
                />
                <button onClick={sendMessage} className="send-btn" disabled={!newMessage.trim()}>
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <line x1="22" y1="2" x2="11" y2="13"></line>
                        <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
                    </svg>
                </button>
            </div>
        </div>
    );
}