
export const api = {
    fetch: async (url: string, options: any = {}) => {
        const token = localStorage.getItem('token');
        
        const headers = {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
            ...options.headers
        };

        const response = await fetch(url, { ...options, headers });
        
        // Se o backend disser que é proibido, deslogue o usuário
        if (response.status === 403) {
            console.error("Acesso negado. Token expirado ou sem permissão.");
            localStorage.removeItem('token');
            window.location.href = '/login';
        }
        
        return response;
    }
};