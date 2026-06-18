import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { fetchEventSource } from '@microsoft/fetch-event-source';
import { MainNavigation } from '../../components/Navigation/MainNavigation';
import { Sidebar } from '../../components/Sidebar/Sidebar';
import { ChatArea } from '../../components/Chat/ChatArea';
import { jwtDecode } from 'jwt-decode';
import './Dashboard.css';

export function Dashboard() {
    const navigate = useNavigate();
    const token = localStorage.getItem('token');
    let username = "Usuário";

    const [activeTab, setActiveTab] = useState<'conversas' | 'grupos'>('conversas');

    const [activeChats, setActiveChats] = useState<any[]>([]);
    const [currentChatId, setCurrentChatId] = useState<string | null>(null);
    const [messages, setMessages] = useState<Record<string, any[]>>({});

    console.log("Token sendo enviado:", localStorage.getItem('token'));

    if (token) {
        try {
            const decoded: any = jwtDecode(token);
            username = decoded.username || decoded.sub || "Usuário";
        } catch (e) {
            console.error("Token inválido");
        }
    }

    const cleanUUID = (id: string | null) => {
        if (!id) return '';
        // Remove qualquer caractere que não seja letra, número ou traço (limpa aspas, espaços, etc)
        return id.replace(/["']/g, '');
    };

    useEffect(() => {
        const fetchMyChats = async () => {
            const token = localStorage.getItem('token');
            if (!token) return;

            try {
                const response = await fetch('http://localhost:8080/api/chat/my-chats', {
                    method: 'GET',
                    headers: {
                        'Authorization': 'Bearer ' + localStorage.getItem('token'),
                        'Accept': 'application/json',
                        'Content-Type': 'application/json'
                    }
                });

                if (response.ok) {
                    const data = await response.json();
                    setActiveChats(data);
                } else {
                    console.error("Erro ao buscar chats. Status:", response.status);
                }
            } catch (error) {
                console.error("Erro na requisição:", error);
            }
        };

        fetchMyChats();
    }, [token]);

    useEffect(() => {
        if (!token) {
            navigate('/login');
            return;
        }

        const connectSSE = () => {
            fetchEventSource('http://localhost:8080/api/chat/subscribe', {
                headers: { 'Authorization': `Bearer ${token}` },
                // A biblioteca tenta reconectar sozinha automaticamente em caso de queda!
                onmessage(ev) {
                    if (ev.event === 'nova-mensagem') {
                        const data = JSON.parse(ev.data);
                        setMessages(prev => ({
                            ...prev,
                            [data.chatId]: [...(prev[data.chatId] || []), data]
                        }));
                    }
                },
                onerror(err) {
                    if (err.status === 403) {
                        console.error("Token expirou! Deslogando usuário...");
                        localStorage.removeItem('token');
                        window.location.href = '/login'; // Força o redirecionamento
                    } else {
                        console.error("Erro na conexão SSE, tentando reconectar...", err);
                    }
                }
            });
        };

        connectSSE();
    }, [token, navigate]);

    const handleStartConversation = async (friend: any) => {
        try {
            const response = await fetch(`http://localhost:8080/api/chat/start/${friend.id}`, {
                method: 'POST',
                headers: { 'Authorization': `Bearer ${token}` }
            });

            if (response.ok) {
                const chatId = await response.text();

                if (!activeChats.find(chat => chat.chatId === chatId)) {
                    setActiveChats(prev => [...prev, { chatId, name: friend.username }]);
                }
                setCurrentChatId(chatId);
            }
        } catch (error) {
            console.error("Erro ao iniciar conversa", error);
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('token');
        navigate('/login');
    };

    if (!token) return null;

    return (
        <div className="app-layout">
            <MainNavigation
                onLogout={handleLogout}
                username={username}
                activeTab={activeTab}
                setActiveTab={setActiveTab}
            />

            <div className="content-layout">
                {/* O Sidebar já tem a lógica hidden-on-mobile */}
                <Sidebar
                    token={token || ''}
                    activeChats={activeChats}
                    currentChatId={currentChatId}
                    onSelectChat={setCurrentChatId}
                    onStartConversation={handleStartConversation}
                />

                {/* A ChatArea só é visível se currentChatId existir no mobile */}
                <div className={`chat-wrapper ${currentChatId ? 'is-active' : ''}`}>
                    <ChatArea
                        token={token || ''}
                        currentChatId={currentChatId}
                        activeChat={activeChats.find(c => c.chatId === currentChatId)}
                        messages={messages[currentChatId || ''] || []}
                        onBack={() => setCurrentChatId(null)} // RESET: Volta para a lista
                        currentUser={username}
                    />
                </div>
            </div>
        </div>
    );
}