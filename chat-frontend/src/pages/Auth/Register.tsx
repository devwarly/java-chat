import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './index.css'

export function Register() {
    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [message, setMessage] = useState('');
    const navigate = useNavigate();

    const handleRegister = async (e: React.FormEvent) => {
        e.preventDefault();
        setMessage('');

        try {
            const response = await fetch('http://localhost:8080/api/auth/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, email, password }),
            });

            if (response.ok) {
                setMessage('Cadastro realizado com sucesso! Redirecionando...');
                setTimeout(() => navigate('/login'), 2000);
            } else {
                const errorText = await response.text();
                setMessage(errorText || 'Erro ao cadastrar.');
            }
        } catch (error) {
            setMessage('Erro de conexão com o servidor.');
        }
    };

    return (
        <div className="auth-container">
            <h2>Criar Conta</h2>
            <form onSubmit={handleRegister} className="auth-form">
                <input type="text" placeholder="Nome de usuário" value={username} onChange={(e) => setUsername(e.target.value)} required />
                <input type="email" placeholder="E-mail" value={email} onChange={(e) => setEmail(e.target.value)} required />
                <input type="password" placeholder="Senha" value={password} onChange={(e) => setPassword(e.target.value)} required />
                <button type="submit">Cadastrar</button>
            </form>
            {message && <p className={message.includes('sucesso') ? 'success-msg' : 'error-msg'} style={{ marginTop: '1rem' }}>{message}</p>}
            <div className="auth-link">
                Já tem conta? <a href="/login">Faça Login</a>
            </div>
        </div>
    );
}