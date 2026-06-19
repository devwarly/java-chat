import { useState, useEffect, useCallback } from 'react';

interface GroupsListProps {
    token: string;
    activeChats: any[];
    currentChatId: string | null;
    onSelectChat: (id: string) => void;
    onRefreshChats: () => void;
}

export function GroupsList({ token, activeChats, currentChatId, onSelectChat, onRefreshChats }: GroupsListProps) {
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [showJoinModal, setShowJoinModal] = useState(false);
    
    const [groupName, setGroupName] = useState('');
    const [inviteCode, setInviteCode] = useState('');
    
    // Novo estado para armazenar as notificações de convite
    const [pendingInvites, setPendingInvites] = useState<any[]>([]);

    // Busca convites pendentes
    const fetchPendingInvites = useCallback(async () => {
        try {
            const response = await fetch('http://localhost:8080/api/groups/invites/pending', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (response.ok) {
                const data = await response.json();
                setPendingInvites(data);
            }
        } catch (error) {
            console.error("Erro ao buscar convites pendentes", error);
        }
    }, [token]);

    // Executa a busca assim que a aba "Grupos" for montada
    useEffect(() => {
        fetchPendingInvites();
    }, [fetchPendingInvites]);

    // Aceita Convite
    const handleAcceptInvite = async (inviteId: string) => {
        try {
            const response = await fetch(`http://localhost:8080/api/groups/invites/${inviteId}/accept`, {
                method: 'POST',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (response.ok) {
                fetchPendingInvites(); // Atualiza a lista de convites
                onRefreshChats();      // Atualiza a lista de grupos na sidebar
            }
        } catch (error) {
            console.error("Erro ao aceitar convite", error);
        }
    };

    // Rejeita Convite
    const handleRejectInvite = async (inviteId: string) => {
        try {
            const response = await fetch(`http://localhost:8080/api/groups/invites/${inviteId}/reject`, {
                method: 'POST',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (response.ok) {
                fetchPendingInvites(); // Remove o card visualmente
            }
        } catch (error) {
            console.error("Erro ao rejeitar convite", error);
        }
    };

    const handleCreateGroup = async () => {
        if (!groupName.trim()) return;
        try {
            const response = await fetch('http://localhost:8080/api/groups', {
                method: 'POST',
                headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
                body: JSON.stringify({ name: groupName })
            });
            if (response.ok) {
                const data = await response.json();
                setGroupName('');
                setShowCreateModal(false);
                onRefreshChats();
                onSelectChat(data.id);
            }
        } catch (error) {
            console.error("Erro ao criar grupo", error);
        }
    };

    const handleJoinGroup = async () => {
        if (!inviteCode.trim()) return;
        try {
            const response = await fetch(`http://localhost:8080/api/groups/join/${inviteCode}`, {
                method: 'POST',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (response.ok) {
                setInviteCode('');
                setShowJoinModal(false);
                onRefreshChats();
                alert("Entrou no grupo com sucesso!");
            } else {
                alert("Código inválido ou você já está no grupo.");
            }
        } catch (error) {
            console.error("Erro ao entrar no grupo", error);
        }
    };

    return (
        <>
            <div className="sidebar-search-container">
                <h3 className="sidebar-title">Gerenciar Grupos</h3>
                <div style={{ display: 'flex', gap: '10px' }}>
                    <button onClick={() => setShowCreateModal(true)} className="chat-btn" style={{ flex: 1 }}>+ Criar Grupo</button>
                    <button onClick={() => setShowJoinModal(true)} className="chat-btn" style={{ flex: 1, backgroundColor: 'var(--bg-surface-hover)' }}>Entrar</button>
                </div>
            </div>

            <div className="list-container">
                
                {/* SESSÃO DE CONVITES PENDENTES (Só aparece se houver algum) */}
                {pendingInvites.length > 0 && (
                    <div className="invites-section">
                        <p className="section-title" style={{ color: 'var(--accent-blue)' }}>
                            Convites Pendentes ({pendingInvites.length})
                        </p>
                        {pendingInvites.map((invite) => (
                            <div key={invite.inviteId} className="invite-card">
                                <div className="invite-info">
                                    <div className="avatar-small" style={{ backgroundColor: 'var(--accent-blue)', width: '30px', height: '30px', fontSize: '0.8rem' }}>
                                        {invite.groupName.charAt(0).toUpperCase()}
                                    </div>
                                    <div className="invite-details">
                                        <span className="invite-group-name">{invite.groupName}</span>
                                        <span className="invite-sender">De: {invite.senderUsername}</span>
                                    </div>
                                </div>
                                <div className="invite-actions">
                                    <button onClick={() => handleAcceptInvite(invite.inviteId)} className="invite-btn accept">Aceitar</button>
                                    <button onClick={() => handleRejectInvite(invite.inviteId)} className="invite-btn reject">Recusar</button>
                                </div>
                            </div>
                        ))}
                        <hr style={{ borderColor: 'var(--border-color)', margin: '15px 0', opacity: 0.3 }} />
                    </div>
                )}

                {/* SESSÃO DOS SEUS GRUPOS */}
                <p className="section-title">Meus Grupos</p>
                {activeChats.length === 0 && <p className="empty-text">Você não está em nenhum grupo.</p>}
                {activeChats.map((chat, index) => (
                    <div key={`${chat.chatId}-${index}`} className={`user-card clickable ${currentChatId === chat.chatId ? 'active' : ''}`} onClick={() => onSelectChat(chat.chatId)}>
                        <div className="user-info">
                            <div className="avatar-small" style={{ backgroundColor: '#10B981' }}>
                                {chat.name ? chat.name.charAt(0).toUpperCase() : 'G'}
                            </div>
                            <div className="user-details">
                                <span className="user-name">{chat.name}</span>
                                <span className="status-text online">Grupo</span>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* MODAIS AQUI (MANTIDOS IGUAIZINHOS) */}
            {showCreateModal && (
                <div className="custom-modal-overlay" onClick={() => setShowCreateModal(false)}>
                    <div className="custom-modal-content" onClick={e => e.stopPropagation()}>
                        <h3>Criar Novo Grupo</h3>
                        <p>Dê um nome ao seu novo grupo.</p>
                        <input type="text" placeholder="Nome do grupo..." className="search-input" value={groupName} onChange={e => setGroupName(e.target.value)} />
                        <div className="modal-actions">
                            <button onClick={() => setShowCreateModal(false)} className="cancel-btn">Cancelar</button>
                            <button onClick={handleCreateGroup} className="chat-btn">Criar Grupo</button>
                        </div>
                    </div>
                </div>
            )}

            {showJoinModal && (
                <div className="custom-modal-overlay" onClick={() => setShowJoinModal(false)}>
                    <div className="custom-modal-content" onClick={e => e.stopPropagation()}>
                        <h3>Entrar em um Grupo</h3>
                        <p>Insira o código de convite de 6 dígitos.</p>
                        <input type="text" placeholder="Ex: A1B2C3" className="search-input" value={inviteCode} onChange={e => setInviteCode(e.target.value)} />
                        <div className="modal-actions">
                            <button onClick={() => setShowJoinModal(false)} className="cancel-btn">Cancelar</button>
                            <button onClick={handleJoinGroup} className="chat-btn">Entrar</button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}