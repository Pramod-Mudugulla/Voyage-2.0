const TOKEN_KEY = 'voyage-access-token';
const API_BASE = (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/$/, '') || '/api';

export const getAccessToken = (): string | null => localStorage.getItem(TOKEN_KEY);

export const setAccessToken = (token: string | null): void => {
    if (token) {
        localStorage.setItem(TOKEN_KEY, token);
    } else {
        localStorage.removeItem(TOKEN_KEY);
    }
};

export async function apiRequest<T>(path: string, options: RequestInit = {}): Promise<T> {
    const token = getAccessToken();
    const headers: Record<string, string> = {
        ...(options.headers as Record<string, string> | undefined),
    };

    if (options.body && !headers['Content-Type']) {
        headers['Content-Type'] = 'application/json';
    }
    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(`${API_BASE}${path}`, {
        ...options,
        headers,
    });

    if (response.status === 204) {
        return undefined as T;
    }

    if (!response.ok) {
        let message = `Request failed (${response.status})`;
        try {
            const data = await response.json();
            if (typeof data?.detail === 'string') {
                message = data.detail;
            } else if (Array.isArray(data?.detail) && data.detail[0]?.msg) {
                message = data.detail[0].msg;
            }
        } catch {
            // Keep default HTTP status message
        }
        if (response.status === 401 && path !== '/auth/login' && path !== '/auth/signup') {
            setAccessToken(null);
        }
        throw new Error(message);
    }

    return response.json() as Promise<T>;
}

export async function apiDownload(path: string, filename: string): Promise<void> {
    const token = getAccessToken();
    const headers: Record<string, string> = {};
    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(`${API_BASE}${path}`, { headers });
    if (!response.ok) {
        throw new Error(`Export failed (${response.status})`);
    }

    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
}
