import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './index.css'

export function Login() {
    const [login, setLogin] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        try {
            const response = await fetch('http://localhost:8080/api/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ login, password }),
            });

            if (response.ok) {
                const data = await response.json();
                // Salva o JWT no armazenamento do navegador
                localStorage.setItem('token', data.token);
                // Manda o usuário para a tela inicial
                navigate('/dashboard');
            } else {
                setError('Credenciais inválidas.');
            }
        } catch (err) {
            setError('Erro de conexão com o servidor.');
        }
    };

    return (
        <div className="auth-container">
            <h2>Entrar no Chat</h2>
            <form onSubmit={handleLogin} className="auth-form">
                <input type="text" placeholder="E-mail ou Usuário" value={login} onChange={(e) => setLogin(e.target.value)} required />
                <input type="password" placeholder="Senha" value={password} onChange={(e) => setPassword(e.target.value)} required />
                <button type="submit">Entrar</button>
            </form>
            {error && <p className="error-msg" style={{ marginTop: '1rem' }}>{error}</p>}
            <div className="auth-link">
                Não tem conta? <a href="/register">Cadastre-se</a>
            </div>

        </div>
    );
}