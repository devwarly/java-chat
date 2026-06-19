import { ConversasList } from '../ConversasList/ConversasList';
import { GroupsList } from '../GroupsList/GroupsList';
import './Sidebar.css';

interface SidebarProps {
    token: string;
    activeChats: any[];
    currentChatId: string | null;
    onSelectChat: (id: string) => void;
    onStartConversation: (friend: any) => void;
    activeTab: 'conversas' | 'grupos';
    onRefreshChats: () => void;
}

export function Sidebar({ token, activeChats, currentChatId, onSelectChat, onStartConversation, activeTab, onRefreshChats }: SidebarProps) {
    
    // Separamos as listas usando o novo campo do Backend (isGroup)
    const conversas = activeChats.filter(c => !c.isGroup);
    const grupos = activeChats.filter(c => c.isGroup);

    return (
        <div className={`sidebar ${currentChatId ? 'hidden-on-mobile' : ''}`}>
            {activeTab === 'conversas' ? (
                <ConversasList 
                    token={token} 
                    activeChats={conversas} 
                    currentChatId={currentChatId} 
                    onSelectChat={onSelectChat} 
                    onStartConversation={onStartConversation} 
                />
            ) : (
                <GroupsList 
                    token={token} 
                    activeChats={grupos} 
                    currentChatId={currentChatId} 
                    onSelectChat={onSelectChat} 
                    onRefreshChats={onRefreshChats} 
                />
            )}
        </div>
    );
}