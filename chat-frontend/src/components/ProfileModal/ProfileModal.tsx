import { useState } from 'react';
import './ProfileModal.css';

interface ProfileModalProps {
    token: string;
    username: string;
    onClose: () => void;
    onSave: (newAvatarUrl: string) => void;
}

// Estilos oficiais do DiceBear v9 selecionados a dedo para melhor visual
const DICEBEAR_STYLES = [
    { id: 'avataaars', label: 'Clássico' },
    { id: 'fun-emoji', label: 'Emoji' },
    { id: 'bottts', label: 'Robô' },
    { id: 'adventurer', label: 'Aventureiro' },
    { id: 'notionists', label: 'Notion' },
    { id: 'lorelei', label: 'Lorelei' },
    { id: 'pixel-art', label: 'Pixel 8-bit' },
    { id: 'rings', label: 'Abstrato' },
    { id: 'micah', label: 'Studio' }
];

export function ProfileModal({ token, username, onClose, onSave }: ProfileModalProps) {
    const [seed, setSeed] = useState(username);
    const [selectedStyle, setSelectedStyle] = useState<string>(DICEBEAR_STYLES[0].id);
    const [isSaving, setIsSaving] = useState(false);

    // Gera um texto aleatório para brincar com os avatares
    const handleRandomize = () => {
        const randomString = Math.random().toString(36).substring(2, 8);
        setSeed(randomString);
    };

    const handleSave = async () => {
        if (!selectedStyle || !seed) return;
        
        setIsSaving(true);
        const finalAvatarUrl = `https://api.dicebear.com/9.x/${selectedStyle}/svg?seed=${encodeURIComponent(seed)}`;

        try {
            const response = await fetch('http://localhost:8080/api/user/avatar', {
                method: 'PUT',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ avatarUrl: finalAvatarUrl })
            });

            if (response.ok) {
                localStorage.setItem('user_avatar', finalAvatarUrl);
                onSave(finalAvatarUrl);
                onClose();
            } else {
                alert("Erro ao salvar o avatar. Tente novamente.");
            }
        } catch (error) {
            console.error("Erro na requisição", error);
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div className="premium-modal-overlay" onClick={onClose}>
            <div className="premium-modal-content" onClick={e => e.stopPropagation()}>
                
                {/* CABEÇALHO DO MODAL */}
                <div className="modal-header">
                    <div>
                        <h2>Escolha seu Avatar</h2>
                        <p>Digite qualquer coisa para gerar variações instantâneas.</p>
                    </div>
                    <button className="close-icon-btn" onClick={onClose}>
                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                    </button>
                </div>

                {/* BARRA DE PESQUISA / GERADOR */}
                <div className="avatar-search-bar">
                    <div className="search-input-wrapper">
                        <svg className="search-icon" xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
                        <input 
                            type="text" 
                            placeholder="Digite um nome, emoção ou palavra..." 
                            value={seed}
                            onChange={(e) => setSeed(e.target.value)}
                            maxLength={20}
                        />
                    </div>
                    <button className="randomize-btn" onClick={handleRandomize} title="Gerar Aleatório">
                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21.5 2v6h-6M2.5 22v-6h6M2 11.5a10 10 0 0 1 18.8-4.3M22 12.5a10 10 0 0 1-18.8 4.3"/></svg>
                    </button>
                </div>

                {/* GRID DE AVATARES (GALERIA) */}
                <div className="avatar-gallery">
                    {DICEBEAR_STYLES.map((style) => {
                        const previewUrl = `https://api.dicebear.com/9.x/${style.id}/svg?seed=${encodeURIComponent(seed)}`;
                        const isActive = selectedStyle === style.id;

                        return (
                            <div 
                                key={style.id} 
                                className={`avatar-card ${isActive ? 'active' : ''}`}
                                onClick={() => setSelectedStyle(style.id)}
                            >
                                <div className="avatar-img-container">
                                    <img src={previewUrl} alt={style.label} loading="lazy" />
                                </div>
                                <span className="avatar-label">{style.label}</span>
                                {isActive && (
                                    <div className="active-badge">
                                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>

                {/* RODAPÉ E AÇÕES */}
                <div className="modal-footer">
                    <div className="selected-preview-info">
                        {selectedStyle && (
                            <>
                                <img src={`https://api.dicebear.com/9.x/${selectedStyle}/svg?seed=${encodeURIComponent(seed)}`} alt="Selected" className="mini-preview" />
                                <span>Estilo selecionado: <strong>{DICEBEAR_STYLES.find(s => s.id === selectedStyle)?.label}</strong></span>
                            </>
                        )}
                    </div>
                    <div className="action-buttons">
                        <button onClick={onClose} className="cancel-btn" disabled={isSaving}>Cancelar</button>
                        <button onClick={handleSave} className="chat-btn save-btn" disabled={isSaving || !seed}>
                            {isSaving ? 'Aplicando...' : 'Aplicar Avatar'}
                        </button>
                    </div>
                </div>

            </div>
        </div>
    );
}