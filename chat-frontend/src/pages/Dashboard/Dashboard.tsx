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

    // BUSCA O HISTÓRICO DO BANCO DE DADOS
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
                        [cleanId]: data // Salva usando a chave limpa
                    }));
                }
            } catch (error) {
                console.error("Erro ao buscar histórico:", error);
            }
        };

        fetchHistory();
    }, [currentChatId, token]);

    // CONEXÃO SSE (TEMPO REAL)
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
                        console.error("Token expirado, deslogando...");
                        localStorage.removeItem('token');
                        window.location.href = '/login';
                        throw new Error("Não autorizado");
                    }
                    throw new Error(`Erro: ${res.status}`);
                },
                onmessage(ev) {
                    if (ev.event === 'nova-mensagem') {
                        const data = JSON.parse(ev.data);
                        
                        // 1. Limpa o ID que vem do servidor para ter certeza que bate com o currentChatId
                        const cleanChatId = data.chatId.replace(/["']/g, '');

                        // 2. Injeta a data/hora atual, já que o evento SSE não manda a hora do banco
                        const newMessage = {
                            ...data,
                            shippingDate: new Date().toISOString() 
                        };

                        // 3. Atualiza o estado da tela instantaneamente
                        setMessages(prev => ({
                            ...prev,
                            [cleanChatId]: [...(prev[cleanChatId] || []), newMessage]
                        }));
                    }
                },
                onerror(err) {
                    console.error("Erro na conexão SSE:", err);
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

    // Garante que a interface sempre use um ID sem aspas paras as comparações
    const cleanCurrentId = currentChatId ? currentChatId.replace(/["']/g, '') : '';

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
                    currentChatId={cleanCurrentId}
                    onSelectChat={setCurrentChatId}
                    onStartConversation={handleStartConversation}
                    activeTab={activeTab}
                    onRefreshChats={fetchMyChats} 
                />

                <div className={`chat-wrapper ${currentChatId ? 'is-active' : ''}`}>
                    <ChatArea
                        token={token}
                        currentChatId={cleanCurrentId}
                        // Procura o chat ativo ignorando possíveis aspas no ID que veio da API de listas
                        activeChat={activeChats.find(c => c.chatId.replace(/["']/g, '') === cleanCurrentId)}
                        messages={messages[cleanCurrentId] || []}
                        onBack={() => setCurrentChatId(null)}
                        currentUser={username}
                    />
                </div>
            </div>
        </div>
    );
}