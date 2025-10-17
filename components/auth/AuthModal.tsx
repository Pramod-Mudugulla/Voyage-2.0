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

const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose, onLogin, onSignup }) => {
    const [mode, setMode] = useState<AuthMode>('login');
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    const handleAuth = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setIsLoading(true);

        try {
            if (mode === 'signup') {
                const newUser = authService.signup(name, email, password);
                if (newUser) {
                    onSignup(newUser);
                } else {
                    throw new Error("Signup failed. Please try again.");
                }
            } else {
                // For simulation, the password is password_for_{email}
                const user = authService.login(email, `password_for_${email}`);
                 if (user) {
                    onLogin(user);
                } else {
                    throw new Error("Invalid email or password.");
                }
            }
        } catch (err) {
            setError(err instanceof Error ? err.message : "An unknown error occurred.");
        } finally {
            setIsLoading(false);
        }
    };
    
    const switchMode = (newMode: AuthMode) => {
        setMode(newMode);
        setError(null);
        setName('');
        setEmail('');
        setPassword('');
    }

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
                        initial={{ scale: 0.9, y: 20 }}
                        animate={{ scale: 1, y: 0 }}
                        exit={{ scale: 0.9, y: 20 }}
                        className="bg-gray-800 rounded-2xl border border-gray-700 p-6 w-full max-w-sm relative"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <button onClick={onClose} className="absolute top-3 right-3 p-1 text-gray-400 hover:text-white rounded-full">
                            <ICONS.XIcon className="w-6 h-6" />
                        </button>

                        <div className="flex border-b border-gray-700 mb-6">
                            <button onClick={() => switchMode('login')} className={`flex-1 pb-3 text-center font-semibold transition-colors ${mode === 'login' ? 'text-teal-400 border-b-2 border-teal-400' : 'text-gray-400 hover:text-white'}`}>
                                Login
                            </button>
                            <button onClick={() => switchMode('signup')} className={`flex-1 pb-3 text-center font-semibold transition-colors ${mode === 'signup' ? 'text-teal-400 border-b-2 border-teal-400' : 'text-gray-400 hover:text-white'}`}>
                                Sign Up
                            </button>
                        </div>
                        
                        <h2 className="text-2xl font-bold text-white text-center mb-1">
                            {mode === 'login' ? 'Welcome Back' : 'Create Your Account'}
                        </h2>
                         <p className="text-gray-400 text-center text-sm mb-6">
                            {mode === 'login' ? 'Sign in to access your trips.' : 'to start planning your next adventure.'}
                        </p>

                        <form onSubmit={handleAuth} className="space-y-4">
                            <AnimatePresence>
                            {mode === 'signup' && (
                                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.3 }}>
                                    <Input label="Name" type="text" value={name} onChange={e => setName(e.target.value)} required />
                                </motion.div>
                            )}
                            </AnimatePresence>
                            <Input label="Email" type="email" value={email} onChange={e => setEmail(e.target.value)} required />
                            <Input label="Password" type="password" value={password} onChange={e => setPassword(e.target.value)} required placeholder={mode === 'login' ? 'Enter any password' : 'Create a password'} />
                            
                            {error && <p className="text-red-400 text-xs text-center bg-red-900/20 p-2 rounded-md">{error}</p>}
                            
                             {mode === 'login' && <p className="text-xs text-gray-500 text-center italic pt-2">For this demo, any password will work. The correct simulated password is `password_for_{"{your_email}"}`.</p>}


                            <Button type="submit" className="w-full" size="lg" disabled={isLoading}>
                                {isLoading ? 'Processing...' : (mode === 'login' ? 'Login' : 'Create Account')}
                            </Button>
                        </form>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
};

export default AuthModal;
