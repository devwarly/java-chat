import { useState, useEffect, useCallback } from 'react';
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

    if (token) {
        try {
            const decoded: any = jwtDecode(token);
            username = decoded.username || decoded.sub || "Usuário";
        } catch (e) {
            console.error("Token inválido");
        }
    }

    const fetchMyChats = useCallback(async () => {
        if (!token) return;
        try {
            const response = await fetch('http://localhost:8080/api/chat/my-chats', {
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Accept': 'application/json',
                    'Content-Type': 'application/json'
                }
            });

            if (response.ok) {
                const data = await response.json();
                setActiveChats(data);
            }
        } catch (error) {
            console.error("Erro ao buscar chats:", error);
        }
    }, [token]);

    useEffect(() => {
        fetchMyChats();
    }, [fetchMyChats]);

    // NOVO: Busca o histórico de mensagens SEMPRE que você troca de chat
    useEffect(() => {
        if (!currentChatId || !token) return;

        const fetchHistory = async () => {
            try {
                const cleanId = currentChatId.replace(/["']/g, '');
                const response = await fetch(`http://localhost:8080/api/chat/${cleanId}/messages`, {
                    headers: { 'Authorization': `Bearer ${token}` }
                });

                if (response.ok) {
                    const data = await response.json();
                    setMessages(prev => ({
                        ...prev,
                        [currentChatId]: data // Atualiza com os dados reais do banco
                    }));
                }
            } catch (error) {
                console.error("Erro ao buscar histórico:", error);
            }
        };

        fetchHistory();
    }, [currentChatId, token]);

    // Conexão SSE
    useEffect(() => {
        if (!token) {
            navigate('/login');
            return;
        }

        const connectSSE = () => {
            fetchEventSource('http://localhost:8080/api/chat/subscribe', {
                headers: { 'Authorization': `Bearer ${token}` },
                onopen(res) {
                    if (res.ok && res.status === 200) {
                        console.log("🔥 SSE Conectado com Sucesso!");
                        return Promise.resolve();
                    } else if (res.status === 403 || res.status === 401) {
                        // Se o token expirou ou o banco resetou, desloga na hora!
                        console.error("Falha de Autenticação (403/401). Deslogando...");
                        localStorage.removeItem('token');
                        window.location.href = '/login';
                        throw new Error("Não autorizado");
                    } else {
                        console.error("Falha ao conectar SSE", res.status);
                        throw new Error(`Erro na conexão: ${res.status}`);
                    }
                },
                onmessage(ev) {
                    console.log("📩 EVENTO SSE RECEBIDO:", ev);
                    if (ev.event === 'nova-mensagem') {
                        const data = JSON.parse(ev.data);
                        setMessages(prev => ({
                            ...prev,
                            [data.chatId]: [...(prev[data.chatId] || []), data]
                        }));
                    }
                },
                onerror(err) {
                    console.error("Erro na conexão SSE:", err);
                    // Lança o erro para a biblioteca tentar reconectar se for erro de rede normal
                    throw err; 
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
                const cleanId = chatId.replace(/["']/g, '');
                await fetchMyChats(); 
                setCurrentChatId(cleanId);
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
                <Sidebar
                    token={token}
                    activeChats={activeChats}
                    currentChatId={currentChatId}
                    onSelectChat={setCurrentChatId}
                    onStartConversation={handleStartConversation}
                    activeTab={activeTab}
                    onRefreshChats={fetchMyChats} 
                />

                <div className={`chat-wrapper ${currentChatId ? 'is-active' : ''}`}>
                    <ChatArea
                        token={token}
                        currentChatId={currentChatId}
                        activeChat={activeChats.find(c => c.chatId === currentChatId)}
                        messages={messages[currentChatId || ''] || []}
                        onBack={() => setCurrentChatId(null)}
                        currentUser={username}
                    />
                </div>
            </div>
        </div>
    );
}