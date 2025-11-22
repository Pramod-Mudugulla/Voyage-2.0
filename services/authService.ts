
import { User, UserProfile, SubscriptionTier, UserRole } from '../types';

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

export const checkEmailExists = (email: string): Promise<boolean> => {
    return new Promise((resolve) => {
        setTimeout(() => {
            const users = getUsers();
            resolve(users.some(u => u.email === email));
        }, MOCK_API_LATENCY);
    });
};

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
            
            // Migration/Default handling for old users without tiers/usage
            if (user) {
                const currentMonth = new Date().toISOString().slice(0, 7); // YYYY-MM
                let updated = false;

                if (!user.tier) {
                    user.tier = 'Explorer';
                    updated = true;
                }
                if (!user.role) {
                    user.role = 'traveler';
                    updated = true;
                }
                if (!user.usage) {
                    user.usage = { plansGenerated: 0, lastResetMonth: currentMonth };
                    updated = true;
                } else if (user.usage.lastResetMonth !== currentMonth) {
                    // Reset usage if new month
                    user.usage.plansGenerated = 0;
                    user.usage.lastResetMonth = currentMonth;
                    updated = true;
                }

                if (updated) {
                    const userIndex = users.findIndex(u => u.id === user.id);
                    users[userIndex] = user;
                    saveUsers(users);
                }
            }
            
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
                // Trigger a reload of user data to ensure migration logic runs via getCurrentUser if needed
                // But for now, we'll just return the user, app will re-fetch
                resolve(user);
            } else {
                reject(new Error("Invalid email or password."));
            }
        }, MOCK_API_LATENCY);
    });
};

export const signup = (name: string, email: string, password: string, role: UserRole = 'traveler'): Promise<User> => {
     return new Promise((resolve, reject) => {
        setTimeout(() => {
            const users = getUsers();
            if (users.some(u => u.email === email)) {
                reject(new Error("An account with this email already exists."));
                return;
            }

            const currentMonth = new Date().toISOString().slice(0, 7);

            const newUser: User = {
                id: `user_${Date.now()}`,
                name,
                email,
                profilePicUrl: `https://api.dicebear.com/8.x/initials/svg?seed=${encodeURIComponent(name)}`,
                tier: 'Explorer',
                role,
                usage: {
                    plansGenerated: 0,
                    lastResetMonth: currentMonth,
                }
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

export const upgradeUserTier = (tier: SubscriptionTier): Promise<User> => {
    return new Promise((resolve, reject) => {
        setTimeout(async () => {
            try {
                const users = getUsers();
                const currentUser = await getCurrentUser();
                if (!currentUser) {
                    return reject(new Error("No user logged in"));
                }
                
                const userIndex = users.findIndex(u => u.id === currentUser.id);
                if (userIndex === -1) {
                    return reject(new Error("User not found"));
                }
                
                const updatedUser = { ...users[userIndex], tier };
                users[userIndex] = updatedUser;
                saveUsers(users);
                resolve(updatedUser);
            } catch (e) {
                reject(e);
            }
        }, MOCK_API_LATENCY);
    });
};

export const checkAndIncrementUsage = (): Promise<User> => {
    return new Promise((resolve, reject) => {
        setTimeout(async () => {
            try {
                 const users = getUsers();
                 const currentUser = await getCurrentUser();
                 
                 if (!currentUser) {
                     return reject(new Error("No user logged in"));
                 }
                 
                 const userIndex = users.findIndex(u => u.id === currentUser.id);
                 const user = users[userIndex];
                 
                 user.usage.plansGenerated += 1;
                 
                 users[userIndex] = user;
                 saveUsers(users);
                 resolve(user);
            } catch (e) {
                reject(e);
            }
        }, 100);
    });
};
