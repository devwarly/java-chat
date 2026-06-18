import { useState } from 'react';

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
                <p className="section-title">Meus Grupos</p>
                {activeChats.length === 0 && <p className="empty-text">Você não está em nenhum grupo.</p>}
                {activeChats.map((chat, index) => (
                    <div key={`${chat.chatId}-${index}`} className={`user-card clickable ${currentChatId === chat.chatId ? 'active' : ''}`} onClick={() => onSelectChat(chat.chatId)}>
                        <div className="user-info">
                            <div className="avatar-small" style={{ backgroundColor: '#10B981' }}>{chat.name ? chat.name.charAt(0).toUpperCase() : 'G'}</div>
                            <div className="user-details">
                                <span className="user-name">{chat.name}</span>
                                <span className="status-text online">Grupo</span>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* MODAL: CRIAR GRUPO */}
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

            {/* MODAL: ENTRAR EM GRUPO */}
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