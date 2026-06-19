import { useState } from 'react';
import { ProfileModal } from '../ProfileModal/ProfileModal'; // Importe o modal de avatar recém-criado
import './MainNavigation.css';

interface MainNavigationProps {
  onLogout: () => void;
  username: string;
  activeTab: 'conversas' | 'grupos';
  setActiveTab: (tab: 'conversas' | 'grupos') => void;
}

export function MainNavigation({ onLogout, username = "Usuário", activeTab, setActiveTab }: MainNavigationProps) {
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  
  // Estados para controlar o Avatar e o Modal
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [myAvatar, setMyAvatar] = useState(localStorage.getItem('user_avatar') || '');
  
  const token = localStorage.getItem('token') || '';
  const initial = username ? username.charAt(0).toUpperCase() : 'U';

  const handleTabClick = (tab: 'conversas' | 'grupos') => {
    setActiveTab(tab);
    setIsMobileOpen(false); // Fecha o menu no celular ao clicar
  };

  return (
    <>
      {/* HEADER MOBILE (Aparece apenas no celular) */}
      <div className="mobile-topbar">
        <button className="hamburger-btn" onClick={() => setIsMobileOpen(true)}>
          <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="3" y1="12" x2="21" y2="12"></line>
            <line x1="3" y1="6" x2="21" y2="6"></line>
            <line x1="3" y1="18" x2="21" y2="18"></line>
          </svg>
        </button>
        <h1 className="mobile-brand">FalaAí</h1>
      </div>

      {/* OVERLAY ESCURO NO MOBILE (Clica fora para fechar) */}
      {isMobileOpen && <div className="mobile-overlay" onClick={() => setIsMobileOpen(false)}></div>}

      {/* SIDEBAR DE NAVEGAÇÃO (PC = Fixa na esquerda | Mobile = Desliza da esquerda) */}
      <nav className={`main-navigation ${isMobileOpen ? 'open' : ''}`}>
        
        {/* Botão de Fechar no Mobile */}
        <button className="close-mobile-btn" onClick={() => setIsMobileOpen(false)}>
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>
        </button>

        {/* Logo no PC */}
        <div className="nav-brand-desktop">
          <svg className="brand-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
          </svg>
          <h2>FalaAí</h2>
        </div>

        {/* Foto de Perfil Clicável para abrir o Modal.
            Se tiver avatar salvo, mostra a imagem. Senão, mostra a letra.
        */}
        <div 
          className="nav-profile" 
          onClick={() => setShowProfileModal(true)} 
          style={{ cursor: 'pointer', transition: 'background 0.2s' }}
          title="Alterar Avatar"
        >
          {myAvatar ? (
             <img src={myAvatar} alt="Meu Avatar" style={{ width: '36px', height: '36px', borderRadius: '50%' }} />
          ) : (
             <div className="profile-avatar">{initial}</div>
          )}

          <div className="profile-name">
            <span>{username}</span>
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 20h9"></path>
              <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"></path>
            </svg>
          </div>
        </div>

        {/* Links de Navegação */}
        <div className="nav-links">
          <button 
            className={`nav-item ${activeTab === 'conversas' ? 'active' : ''}`}
            onClick={() => handleTabClick('conversas')}
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
            </svg>
            Conversas
          </button>

          <button 
            className={`nav-item ${activeTab === 'grupos' ? 'active' : ''}`}
            onClick={() => handleTabClick('grupos')}
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
              <circle cx="9" cy="7" r="4"></circle>
              <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
              <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
            </svg>
            Grupos
          </button>
        </div>

        {/* Botão de Logout no Rodapé */}
        <div className="nav-footer">
          <button className="nav-logout-btn" onClick={onLogout}>
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
              <polyline points="16 17 21 12 16 7"></polyline>
              <line x1="21" y1="12" x2="9" y2="12"></line>
            </svg>
            Sair da Conta
          </button>
        </div>
      </nav>

      {/* RENDERIZA O MODAL SE ESTIVER ATIVO */}
      {showProfileModal && (
          <ProfileModal 
              token={token} 
              username={username} 
              onClose={() => setShowProfileModal(false)}
              onSave={(newAvatar) => setMyAvatar(newAvatar)} 
          />
      )}
    </>
  );
}