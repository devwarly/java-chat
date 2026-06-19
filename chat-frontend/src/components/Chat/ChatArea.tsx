import { useState, useEffect, useRef } from 'react';
import './ChatArea.css';

interface ChatAreaProps {
    token: string;
    activeChat: any;
    messages: any[];
    currentChatId: string | null;
    onBack: () => void;
    currentUser: string;
}

export function ChatArea({ token, activeChat, messages, currentChatId, onBack, currentUser }: ChatAreaProps) {
    const [newMessage, setNewMessage] = useState('');
    const [groupMembers, setGroupMembers] = useState<any[]>([]);
    const [showGroupDetails, setShowGroupDetails] = useState(false);
    const [inviteUserId, setInviteUserId] = useState('');
    const messagesEndRef = useRef<HTMLDivElement>(null);

    // Rola a tela para baixo automaticamente sempre que o array de mensagens mudar
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages, currentChatId]);

    // Verifica participantes do chat atual para exibir (ou não) as opções de grupo
    useEffect(() => {
        if (!currentChatId) return;
        setShowGroupDetails(false); // Fecha o painel caso o usuário mude de conversa

        const fetchMembers = async () => {
            const cleanId = currentChatId.replace(/^"|"$/g, '').replace(/["']/g, '');
            try {
                const response = await fetch(`http://localhost:8080/api/chat/${cleanId}/participants`, {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                if (response.ok) {
                    const data = await response.json();
                    setGroupMembers(data);
                } else {
                    setGroupMembers([]);
                }
            } catch {
                setGroupMembers([]);
            }
        };
        fetchMembers();
    }, [currentChatId, token]);

    // Dispara a nova mensagem para a API
    const sendMessage = async () => {
        if (!newMessage.trim() || !currentChatId) return;

        const cleanId = currentChatId.replace(/^"|"$/g, '').replace(/["']/g, '');
        const messageToSend = newMessage;

        // Limpa o input imediatamente para resposta visual rápida
        setNewMessage('');

        try {
            await fetch(`http://localhost:8080/api/chat/${cleanId}/messages`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ content: messageToSend })
            });
        } catch (error) {
            console.error("Erro ao enviar mensagem", error);
        }
    };

    const handleSendInvite = async () => {
        if (!inviteUserId.trim() || !currentChatId) return;
        const cleanId = currentChatId.replace(/^"|"$/g, '').replace(/["']/g, '');

        try {
            const response = await fetch(`http://localhost:8080/api/groups/${cleanId}/invites`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                // MUDANÇA AQUI: envia 'username' em vez de 'friendId'
                body: JSON.stringify({ username: inviteUserId })
            });

            if (response.ok) {
                alert("Convite enviado com sucesso!");
                setInviteUserId(''); // Limpa o input
            } else {
                alert("Falha ao enviar convite. Verifique se o username está correto.");
            }
        } catch (error) {
            console.error("Erro ao enviar convite", error);
        }
    };

    // Tela de descanso quando nada está selecionado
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
        <div className="chat-area" style={{ position: 'relative' }}>
            {/* CABEÇALHO SUPERIOR */}
            <div className="chat-header">
                {/* Botão voltar (visível apenas via CSS no Mobile) */}
                <button className="back-btn" onClick={onBack} aria-label="Voltar">
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <line x1="19" y1="12" x2="5" y2="12"></line>
                        <polyline points="12 19 5 12 12 5"></polyline>
                    </svg>
                </button>

                <div className="chat-header-info">
                    {/* Renderiza o avatar do destinatário ou a letra inicial */}
                    <div className="avatar-small" style={{ padding: 0, overflow: 'hidden' }}>
                        {activeChat?.avatarUrl ? (
                            <img src={activeChat.avatarUrl} alt="avatar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        ) : (
                            activeChat?.name ? activeChat.name.charAt(0).toUpperCase() : 'U'
                        )}
                    </div>
                    <div className="chat-header-details">
                        <h4>{activeChat?.name || 'Carregando...'}</h4>
                        <span className="status-text online">Online</span>
                    </div>
                </div>

                {/* Ícone de opções de Grupo. Condição: Chat precisar ter flag isGroup OR ter mais de 2 membros mapeados */}
                {(activeChat?.isGroup || groupMembers.length > 2) && (
                    <button
                        onClick={() => setShowGroupDetails(!showGroupDetails)}
                        style={{ marginLeft: 'auto', background: 'none', border: 'none', color: 'var(--text-primary)', cursor: 'pointer' }}
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <circle cx="12" cy="12" r="10"></circle>
                            <line x1="12" y1="16" x2="12" y2="12"></line>
                            <line x1="12" y1="8" x2="12.01" y2="8"></line>
                        </svg>
                    </button>
                )}
            </div>

            {/* PAINEL DE DETALHES DO GRUPO (Flutuante) */}
            {showGroupDetails && (
                <div style={{ position: 'absolute', top: '70px', right: '20px', background: 'var(--bg-surface)', padding: '15px', borderRadius: '8px', zIndex: 10, border: '1px solid var(--border-color)', width: '250px', boxShadow: '0 4px 6px rgba(0,0,0,0.3)' }}>

                    {/* Código de Convite (Vem da API getMyChats através da prop activeChat) */}
                    {activeChat?.inviteCode && (
                        <div style={{ marginBottom: '15px', padding: '10px', backgroundColor: 'var(--bg-base)', borderRadius: '6px', textAlign: 'center' }}>
                            <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>CÓDIGO DE CONVITE</span>
                            <h3 style={{ margin: '5px 0 0 0', letterSpacing: '2px', color: 'var(--accent-blue)' }}>
                                {activeChat.inviteCode}
                            </h3>
                        </div>
                    )}

                    {/* Lista de Membros da API participants */}
                    <h4 style={{ marginBottom: '10px' }}>Membros do Grupo</h4>
                    <ul style={{ listStyle: 'none', padding: 0, marginBottom: '15px', maxHeight: '150px', overflowY: 'auto' }}>
                        {groupMembers.map(m => (
                            <li key={m.id} style={{ fontSize: '14px', padding: '5px 0', borderBottom: '1px solid var(--border-color)' }}>
                                {m.username} <span style={{ color: 'var(--text-secondary)', fontSize: '12px' }}>({m.role})</span>
                            </li>
                        ))}
                    </ul>

                    <h4 style={{ marginBottom: '10px', fontSize: '14px' }}>Convidar Usuário</h4>
                    <div style={{ display: 'flex', gap: '5px' }}>
                        <input
                            type="text"
                            placeholder="Username do amigo"
                            style={{ width: '100%', padding: '5px', borderRadius: '4px', border: '1px solid var(--border-color)', background: 'var(--bg-base)', color: 'white', outline: 'none' }}
                            value={inviteUserId}
                            onChange={(e) => setInviteUserId(e.target.value)}
                        />
                        <button onClick={handleSendInvite} style={{ padding: '5px 10px', background: 'var(--accent-blue)', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
                            Add
                        </button>
                    </div>
                </div>
            )}

            {/* LISTA E EXIBIÇÃO DAS MENSAGENS */}
            <div className="messages-container">
                {messages.length === 0 && (
                    <div className="no-messages">
                        <p>Envie uma mensagem para iniciar a conversa!</p>
                    </div>
                )}

                {messages.map((msg, index) => {
                    // BLINDAGEM TOTAL DO REMETENTE E CONTEÚDO
                    const msgSender = msg.sender || msg.remetente || msg.username || msg.senderUsername || '';
                    const msgContent = msg.content || msg.texto || msg.message || '';
                    const isMe = msgSender.trim().toLowerCase() === currentUser.trim().toLowerCase();

                    // FORMATAR O HORÁRIO
                    // O backend manda shippingDate. O SSE que criamos no Dashboard também manda shippingDate.
                    let formattedTime = '';
                    const rawDate = msg.shippingDate || msg.timestamp || msg.createdAt;

                    if (rawDate) {
                        try {
                            const dateObj = new Date(rawDate);
                            // Pega apenas a hora e os minutos, ignorando os segundos
                            formattedTime = dateObj.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                        } catch (e) {
                            formattedTime = '';
                        }
                    } else {
                        // Fallback de segurança se alguma mensagem não tiver data
                        formattedTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                    }

                    return (
                        <div key={msg.id || index} className={`message-wrapper ${isMe ? 'sent' : 'received'}`}>
                            <div className="message-bubble">
                                {!isMe && msgSender && <strong className="sender-name">{msgSender}</strong>}

                                <div className="message-body">
                                    <p className="message-text">{msgContent}</p>
                                    <span className="message-time">{formattedTime}</span>
                                </div>
                            </div>
                        </div>
                    );
                })}
                <div ref={messagesEndRef} />
            </div>

            {/* INPUT DE DIGITAÇÃO DE MENSAGENS */}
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