import { useState } from 'react';

interface ConversasListProps {
    token: string;
    activeChats: any[];
    currentChatId: string | null;
    onSelectChat: (id: string) => void;
    onStartConversation: (friend: any) => void;
}

export function ConversasList({ token, activeChats, currentChatId, onSelectChat, onStartConversation }: ConversasListProps) {
    const [searchQuery, setSearchQuery] = useState('');
    const [searchResults, setSearchResults] = useState<any[]>([]);

    const handleSearch = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const query = e.target.value;
        setSearchQuery(query);

        if (query.length < 2) {
            setSearchResults([]);
            return;
        }

        try {
            const response = await fetch(`http://localhost:8080/api/user/search?q=${query}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (response.ok) {
                const data = await response.json();
                setSearchResults(data);
            }
        } catch (error) {
            console.error("Erro ao buscar usuários", error);
        }
    };

    const handleStartChat = (friend: any) => {
        onStartConversation(friend);
        setSearchQuery('');
        setSearchResults([]);
    };

    return (
        <>
            <div className="sidebar-search-container">
                <h3 className="sidebar-title">Mensagens</h3>
                <div className="search-wrapper">
                    <svg className="search-icon" xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
                    <input type="text" placeholder="Pesquisar usuários..." value={searchQuery} onChange={handleSearch} className="search-input" />
                </div>
            </div>

            <div className="list-container">
                {searchQuery.length >= 2 ? (
                    <div>
                        <p className="section-title">Resultados da Busca</p>
                        {searchResults.length === 0 && <p className="empty-text">Nenhum usuário encontrado.</p>}
                        {searchResults.map(user => (
                            <div key={user.id} className="user-card">
                                <div className="user-info">
                                    <div className="avatar-small" style={{ padding: 0, overflow: 'hidden' }}>
                                        {user.avatarUrl ? (
                                            <img src={user.avatarUrl} alt="avatar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                        ) : (
                                            user.username ? user.username.charAt(0).toUpperCase() : 'U'
                                        )}
                                    </div>
                                    <div className="user-details">
                                        <span className="user-name">{user.username}</span>
                                        <span className="status-text offline"><span className="status-dot offline"></span> Offline</span>
                                    </div>
                                </div>
                                <button onClick={() => handleStartChat(user)} className="chat-btn">Conversar</button>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div>
                        <p className="section-title">Minhas Conversas</p>
                        {activeChats.length === 0 && <p className="empty-text">Nenhuma conversa aberta.</p>}
                        {activeChats.map((chat, index) => (
                            <div key={`${chat.chatId}-${index}`} className={`user-card clickable ${currentChatId === chat.chatId ? 'active' : ''}`} onClick={() => onSelectChat(chat.chatId)}>
                                <div className="user-info">
                                    <div className="avatar-small" style={{ padding: 0, overflow: 'hidden' }}>
                                        {chat.avatarUrl ? (
                                            <img src={chat.avatarUrl} alt="avatar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                        ) : (
                                            chat.name ? chat.name.charAt(0).toUpperCase() : 'U'
                                        )}
                                    </div>
                                    <div className="user-details">
                                        <span className="user-name">{chat.name}</span>
                                        <span className="status-text online"><span className="status-dot online"></span> Online</span>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </>
    );
}