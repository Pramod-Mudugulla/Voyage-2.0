import { User, UserProfile } from '../types';

const USERS_STORAGE_KEY = 'voyage-users';
const CURRENT_USER_ID_KEY = 'voyage-current-user-id';

// Helper to get all users from localStorage
const getUsers = (): User[] => {
    try {
        const usersJson = localStorage.getItem(USERS_STORAGE_KEY);
        return usersJson ? JSON.parse(usersJson) : [];
    } catch (error) {
        console.error("Failed to parse users from localStorage", error);
        return [];
    }
};

// Helper to save all users to localStorage
const saveUsers = (users: User[]): void => {
    localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
};

export const getCurrentUser = (): User | null => {
    const users = getUsers();
    const currentUserId = localStorage.getItem(CURRENT_USER_ID_KEY);
    if (!currentUserId) return null;

    return users.find(user => user.id === currentUserId) || null;
};

export const login = (email: string, password: string): User | null => {
    const users = getUsers();
    const user = users.find(u => u.email === email);

    // In a real app, you would compare hashed passwords.
    // For this simulation, we'll compare plain text.
    if (user && (password === `password_for_${email}`)) { // Simulated password check
        localStorage.setItem(CURRENT_USER_ID_KEY, user.id);
        return user;
    }
    return null;
};

export const signup = (name: string, email: string, password: string): User | null => {
    const users = getUsers();
    if (users.some(u => u.email === email)) {
        throw new Error("An account with this email already exists.");
    }

    const newUser: User = {
        id: `user_${Date.now()}`,
        name,
        email,
        profilePicUrl: `https://api.dicebear.com/8.x/initials/svg?seed=${encodeURIComponent(name)}`,
        // We don't store the password in the user object for security,
        // but authService knows how to validate it (`password_for_${email}`).
    };

    const updatedUsers = [...users, newUser];
    saveUsers(updatedUsers);
    localStorage.setItem(CURRENT_USER_ID_KEY, newUser.id);

    return newUser;
};

export const logout = (): void => {
    localStorage.removeItem(CURRENT_USER_ID_KEY);
};

export const updateUser = (updatedProfile: UserProfile): User | null => {
    const users = getUsers();
    const currentUser = getCurrentUser();
    if (!currentUser) return null;

    const userIndex = users.findIndex(u => u.id === currentUser.id);
    if (userIndex === -1) return null;

    const updatedUser: User = {
        ...users[userIndex],
        ...updatedProfile,
    };

    users[userIndex] = updatedUser;
    saveUsers(users);
    
    return updatedUser;
};
