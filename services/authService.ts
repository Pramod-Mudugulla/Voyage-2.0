import { User, UserProfile, SubscriptionTier, UserRole } from '../types';
import { apiRequest, getAccessToken, setAccessToken } from './apiClient';

interface AuthResponse {
    accessToken: string;
    user: User;
}

export const getCurrentUser = async (): Promise<User | null> => {
    if (!getAccessToken()) {
        return null;
    }
    try {
        return await apiRequest<User>('/auth/me');
    } catch {
        setAccessToken(null);
        return null;
    }
};

export const checkEmailExists = async (email: string): Promise<boolean> => {
    const data = await apiRequest<{ exists: boolean }>(
        `/auth/check-email?email=${encodeURIComponent(email)}`,
    );
    return data.exists;
};

export const login = async (email: string, password: string): Promise<User> => {
    const data = await apiRequest<AuthResponse>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
    });
    setAccessToken(data.accessToken);
    return data.user;
};

export const signup = async (
    name: string,
    email: string,
    password: string,
    role: UserRole = 'traveler',
): Promise<User> => {
    const data = await apiRequest<AuthResponse>('/auth/signup', {
        method: 'POST',
        body: JSON.stringify({ name, email, password, role }),
    });
    setAccessToken(data.accessToken);
    return data.user;
};

export const logout = async (): Promise<void> => {
    setAccessToken(null);
};

export const updateUser = async (updatedProfile: UserProfile): Promise<User> => {
    return apiRequest<User>('/auth/profile', {
        method: 'PUT',
        body: JSON.stringify(updatedProfile),
    });
};

export const upgradeUserTier = async (tier: SubscriptionTier): Promise<User> => {
    return apiRequest<User>('/auth/upgrade', {
        method: 'POST',
        body: JSON.stringify({ tier }),
    });
};

export const checkAndIncrementUsage = async (): Promise<User> => {
    return apiRequest<User>('/auth/usage/increment', {
        method: 'POST',
    });
};
