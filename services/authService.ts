import { User, UserProfile } from '../types';

// This service is now refactored to simulate asynchronous API calls to a backend.
// In a real application, the Promise and setTimeout would be replaced with fetch() calls.
// The data persistence is still using localStorage to mock a database.

const MOCK_API_LATENCY = 500; // ms

const USERS_STORAGE_KEY = 'voyage-users-db'; // Mock 'users' table
const CURRENT_USER_ID_KEY = 'voyage-current-user-id'; // Mock session/token storage

// --- Mock Database Helpers ---
const getUsers = (): User[] => {
    try {
        const usersJson = localStorage.getItem(USERS_STORAGE_KEY);
        return usersJson ? JSON.parse(usersJson) : [];
    } catch (error) {
        console.error("Failed to parse users from localStorage", error);
        return [];
    }
};

const saveUsers = (users: User[]): void => {
    localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
};
// --- End Mock Database Helpers ---


export const getCurrentUser = (): Promise<User | null> => {
    return new Promise((resolve) => {
        setTimeout(() => {
            const users = getUsers();
            const currentUserId = localStorage.getItem(CURRENT_USER_ID_KEY);
            if (!currentUserId) {
                resolve(null);
                return;
            }
            const user = users.find(u => u.id === currentUserId) || null;
            resolve(user);
        }, MOCK_API_LATENCY / 2); // Faster for initial load
    });
};

export const login = (email: string, password: string): Promise<User> => {
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            const users = getUsers();
            const user = users.find(u => u.email === email);

            // In a real app, you would compare hashed passwords.
            if (user && (password === `password_for_${email}`)) {
                localStorage.setItem(CURRENT_USER_ID_KEY, user.id);
                resolve(user);
            } else {
                reject(new Error("Invalid email or password."));
            }
        }, MOCK_API_LATENCY);
    });
};

export const signup = (name: string, email: string, password: string): Promise<User> => {
     return new Promise((resolve, reject) => {
        setTimeout(() => {
            const users = getUsers();
            if (users.some(u => u.email === email)) {
                reject(new Error("An account with this email already exists."));
                return;
            }

            const newUser: User = {
                id: `user_${Date.now()}`,
                name,
                email,
                profilePicUrl: `https://api.dicebear.com/8.x/initials/svg?seed=${encodeURIComponent(name)}`,
            };

            const updatedUsers = [...users, newUser];
            saveUsers(updatedUsers);
            localStorage.setItem(CURRENT_USER_ID_KEY, newUser.id);
            resolve(newUser);
        }, MOCK_API_LATENCY);
    });
};

export const logout = (): Promise<void> => {
    return new Promise((resolve) => {
        setTimeout(() => {
            localStorage.removeItem(CURRENT_USER_ID_KEY);
            resolve();
        }, MOCK_API_LATENCY / 2);
    });
};

export const updateUser = (updatedProfile: UserProfile): Promise<User> => {
    return new Promise((resolve, reject) => {
        setTimeout(async () => {
            try {
                const users = getUsers();
                const currentUser = await getCurrentUser();
                if (!currentUser) {
                    return reject(new Error("No user is currently logged in."));
                }

                const userIndex = users.findIndex(u => u.id === currentUser.id);
                if (userIndex === -1) {
                    return reject(new Error("Current user not found in database."));
                }

                const updatedUser: User = {
                    ...users[userIndex],
                    ...updatedProfile,
                };

                users[userIndex] = updatedUser;
                saveUsers(users);
                
                resolve(updatedUser);
            } catch (error) {
                reject(error);
            }
        }, MOCK_API_LATENCY);
    });
};
