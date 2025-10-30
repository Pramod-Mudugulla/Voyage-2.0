import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ICONS } from '../../constants';
import Button from '../ui/Button';
import Input from '../ui/Input';
import { User } from '../../types';
import * as authService from '../../services/authService';

interface AuthModalProps {
    isOpen: boolean;
    onClose: () => void;
    onLogin: (user: User) => void;
    onSignup: (user: User) => void;
}

type AuthMode = 'login' | 'signup';

const AuthForm: React.FC<{
    mode: AuthMode;
    setMode: React.Dispatch<React.SetStateAction<AuthMode>>;
    onLogin: (user: User) => void;
    onSignup: (user: User) => void;
}> = ({ mode, setMode, onLogin, onSignup }) => {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [error, setError] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [isPasswordVisible, setIsPasswordVisible] = useState(false);

    const isLogin = mode === 'login';

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);

        if (!isLogin && password !== confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        setIsLoading(true);
        try {
            if (isLogin) {
                const user = authService.login(email, `password_for_${email}`); // Simulated password check
                if (user) {
                    onLogin(user);
                } else {
                    throw new Error("Invalid email or password. Please try again.");
                }
            } else {
                const newUser = authService.signup(name, email, password);
                if (newUser) {
                    onSignup(newUser);
                } else {
                    throw new Error("Signup failed. An account may already exist with this email.");
                }
            }
        } catch (err) {
            setError(err instanceof Error ? err.message : "An unknown error occurred.");
        } finally {
            setIsLoading(false);
        }
    };

    const formVariants = {
        hidden: { opacity: 0, x: isLogin ? -30 : 30 },
        visible: { opacity: 1, x: 0 },
        exit: { opacity: 0, x: isLogin ? 30 : -30 },
    };

    const togglePasswordVisibility = () => setIsPasswordVisible(prev => !prev);

    const passwordToggleIcon = (
        <button type="button" onClick={togglePasswordVisibility} className="text-light-text-secondary dark:text-dark-text-secondary hover:text-light-text-primary dark:hover:text-dark-text-primary focus:outline-none p-1">
            {isPasswordVisible ? <ICONS.EyeOffIcon className="w-5 h-5" /> : <ICONS.EyeIcon className="w-5 h-5" />}
        </button>
    );

    return (
        <motion.div
            key={mode}
            variants={formVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            transition={{ duration: 0.3, ease: "easeInOut" }}
            className="w-full"
        >
            <div className="text-center mb-8">
                <h2 className="text-3xl font-bold text-light-text-primary dark:text-dark-text-primary tracking-tight">
                    {isLogin ? 'Welcome Back' : 'Create an Account'}
                </h2>
                <p className="text-light-text-secondary dark:text-dark-text-secondary mt-2">
                    {isLogin ? 'Sign in to continue your journey.' : 'to start planning your next adventure.'}
                </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
                {!isLogin && (
                    <Input
                        name="name"
                        type="text"
                        placeholder="Full Name"
                        value={name}
                        onChange={e => setName(e.target.value)}
                        required
                    />
                )}
                <Input
                    name="email"
                    type="email"
                    placeholder="Email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    required
                />
                <Input
                    name="password"
                    type={isPasswordVisible ? 'text' : 'password'}
                    placeholder="Password"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    required
                    rightElement={passwordToggleIcon}
                />
                {!isLogin && (
                    <Input
                        name="confirmPassword"
                        type={isPasswordVisible ? 'text' : 'password'}
                        placeholder="Confirm Password"
                        value={confirmPassword}
                        onChange={e => setConfirmPassword(e.target.value)}
                        required
                        rightElement={passwordToggleIcon}
                    />
                )}

                {isLogin && (
                    <div className="text-right">
                        <button
                            type="button"
                            onClick={() => alert("Password reset functionality is not implemented in this demo.")}
                            className="text-sm font-medium text-light-text-primary dark:text-dark-text-primary hover:underline focus:outline-none"
                        >
                            Forgot Password?
                        </button>
                    </div>
                )}
                
                {error && <p className="text-red-500 text-xs text-center bg-red-500/10 p-2 rounded-md">{error}</p>}
                
                <div className="pt-2">
                    <Button type="submit" className="w-full" size="lg" disabled={isLoading}>
                        {isLoading ? 'Processing...' : (isLogin ? 'Sign In' : 'Create Account')}
                    </Button>
                </div>
            </form>

            <div className="my-6 flex items-center gap-4">
                <div className="flex-grow h-px bg-light-divider dark:bg-dark-divider"></div>
                <span className="text-xs text-light-text-secondary dark:text-dark-text-secondary">OR</span>
                <div className="flex-grow h-px bg-light-divider dark:bg-dark-divider"></div>
            </div>

            <Button
                variant="secondary"
                className="w-full"
                size="lg"
                onClick={() => alert("Google Sign-In is not implemented in this demo.")}
            >
                <ICONS.GoogleIcon className="w-5 h-5 mr-3" />
                Continue with Google
            </Button>
            
            <div className="mt-8 text-center">
                <p className="text-sm text-light-text-secondary dark:text-dark-text-secondary">
                    {isLogin ? "Don't have an account?" : "Already have an account?"}
                    <button onClick={() => setMode(isLogin ? 'signup' : 'login')} className="font-semibold text-light-text-primary dark:text-dark-text-primary hover:underline ml-2 focus:outline-none">
                        {isLogin ? 'Sign Up' : 'Sign In'}
                    </button>
                </p>
            </div>
        </motion.div>
    );
};


const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose, onLogin, onSignup }) => {
    const [mode, setMode] = useState<AuthMode>('login');
    
    // Reset to login mode when modal is opened
    React.useEffect(() => {
        if(isOpen) {
            setMode('login');
        }
    }, [isOpen]);

    return (
        <AnimatePresence>
            {isOpen && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4"
                    onClick={onClose}
                >
                    <motion.div
                        initial={{ scale: 0.95, y: 20 }}
                        animate={{ scale: 1, y: 0 }}
                        exit={{ scale: 0.95, y: 20 }}
                        transition={{ duration: 0.2, ease: "easeOut" }}
                        className="bg-light-card-bg dark:bg-dark-card-bg rounded-2xl border border-light-divider dark:border-dark-divider p-8 w-full max-w-sm relative overflow-hidden"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <button onClick={onClose} className="absolute top-4 right-4 p-1 text-light-text-secondary dark:text-dark-text-secondary hover:text-light-text-primary dark:hover:text-dark-text-primary rounded-full focus:outline-none focus:ring-2 focus:ring-light-text-primary dark:focus:ring-dark-text-primary">
                            <ICONS.XIcon className="w-5 h-5" />
                        </button>
                        <AnimatePresence mode="wait">
                           <AuthForm
                                mode={mode}
                                setMode={setMode}
                                onLogin={onLogin}
                                onSignup={onSignup}
                            />
                        </AnimatePresence>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
};

export default AuthModal;