
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ICONS } from '../../constants';
import Button from '../ui/Button';
import Input from '../ui/Input';
import { User, UserRole } from '../../types';
import * as authService from '../../services/authService';
import { useToast } from '../../contexts/ToastContext';

interface AuthModalProps {
    isOpen: boolean;
    onClose: () => void;
    onLogin: (user: User) => void;
    onSignup: (user: User) => void;
}

type AuthMode = 'login' | 'signup';
type SignupStep = 'details' | 'verify';

const AuthForm: React.FC<{
    mode: AuthMode;
    setMode: React.Dispatch<React.SetStateAction<AuthMode>>;
    onLogin: (user: User) => void;
    onProceedToVerify: (data: { name: string, email: string, password: string, role: UserRole }) => void;
}> = ({ mode, setMode, onLogin, onProceedToVerify }) => {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [role, setRole] = useState<UserRole>('traveler');
    const [honeypot, setHoneypot] = useState(''); // Honeypot state for bot detection
    const [error, setError] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [isPasswordVisible, setIsPasswordVisible] = useState(false);
    const [passwordCriteria, setPasswordCriteria] = useState({
        length: false,
        uppercase: false,
        special: false,
    });
    const { addToast } = useToast();

    const isLogin = mode === 'login';

    useEffect(() => {
        if (!isLogin) {
            setPasswordCriteria({
                length: password.length >= 10,
                uppercase: /[A-Z]/.test(password),
                special: /[!@#$%^&*(),.?":{}|<>]/.test(password),
            });
        }
    }, [password, isLogin]);


    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setIsLoading(true);

        if (isLogin) {
            try {
                // In a real app, you would compare hashed passwords.
                // For this demo, we use a predictable password.
                const user = await authService.login(email, `password_for_${email}`); 
                onLogin(user);
            } catch (err) {
                setError(err instanceof Error ? err.message : "An unknown error occurred.");
            } finally {
                setIsLoading(false);
            }
        } else { // Signup
             if (name.trim().length < 4) {
                setError("Name must be at least 4 characters long.");
                setIsLoading(false);
                return;
            }

            const allCriteriaMet = passwordCriteria.length && passwordCriteria.uppercase && passwordCriteria.special;
            if (!allCriteriaMet) {
                setError("Password does not meet all the requirements below.");
                setIsLoading(false);
                return;
            }

            if (password !== confirmPassword) {
                setError("Passwords do not match.");
                setIsLoading(false);
                return;
            }
             if (honeypot) { // If honeypot field is filled, it's likely a bot.
                setError("An unexpected error occurred. Please try again later.");
                setIsLoading(false);
                return; // Fail silently
            }
            onProceedToVerify({ name, email, password, role });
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
                <h2 className="text-3xl font-extrabold text-light-text-primary dark:text-dark-text-primary tracking-tight">
                    {isLogin ? 'Welcome Back!' : 'Create an Account'}
                </h2>
                <p className="text-light-text-secondary dark:text-dark-text-secondary mt-2">
                    {isLogin ? 'Sign in to continue your journey.' : 'to start planning your next adventure.'}
                </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
                {!isLogin && (
                    <div className="grid grid-cols-2 gap-3 mb-4">
                        <button
                            type="button"
                            onClick={() => setRole('traveler')}
                            className={`p-3 rounded-lg border-2 transition-all text-sm font-bold flex flex-col items-center gap-2 ${role === 'traveler' ? 'bg-accent/10 border-accent text-accent dark:text-dark-accent' : 'bg-light-bg dark:bg-dark-bg border-light-divider dark:border-dark-divider text-light-text-secondary'}`}
                        >
                            <ICONS.UsersIcon className="w-6 h-6" />
                            Traveler
                        </button>
                        <button
                            type="button"
                            onClick={() => setRole('host')}
                            className={`p-3 rounded-lg border-2 transition-all text-sm font-bold flex flex-col items-center gap-2 ${role === 'host' ? 'bg-accent/10 border-accent text-accent dark:text-dark-accent' : 'bg-light-bg dark:bg-dark-bg border-light-divider dark:border-dark-divider text-light-text-secondary'}`}
                        >
                            <ICONS.BriefcaseIcon className="w-6 h-6" />
                            Host
                        </button>
                    </div>
                )}

                {!isLogin && (
                    <Input
                        name="name"
                        type="text"
                        placeholder={role === 'host' ? "Organization / Host Name" : "Full Name"}
                        value={name}
                        onChange={e => setName(e.target.value)}
                        required
                        disabled={isLoading}
                    />
                )}
                <Input
                    name="email"
                    type="email"
                    placeholder="Email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    required
                    disabled={isLoading}
                />
                <Input
                    name="password"
                    type={isPasswordVisible ? 'text' : 'password'}
                    placeholder="Password"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    required
                    rightElement={passwordToggleIcon}
                    disabled={isLoading}
                />
                {!isLogin && (
                    <Input
                        name="confirmPassword"
                        type={isPasswordVisible ? 'text' : 'password'}
                        placeholder="Confirm Password"
                        value={confirmPassword}
                        onChange={e => setConfirmPassword(e.target.value)}
                        required
                        disabled={isLoading}
                    />
                )}

                {!isLogin && (
                    <div className="!mt-4 text-xs space-y-1.5 text-light-text-secondary dark:text-dark-text-secondary">
                        <p className={`flex items-center gap-2 transition-colors ${passwordCriteria.length ? 'text-green-600 dark:text-green-400' : ''}`}>
                            {passwordCriteria.length ? <ICONS.CheckIcon className="w-4 h-4" /> : <ICONS.XIcon className="w-4 h-4" />}
                            At least 10 characters long
                        </p>
                        <p className={`flex items-center gap-2 transition-colors ${passwordCriteria.uppercase ? 'text-green-600 dark:text-green-400' : ''}`}>
                            {passwordCriteria.uppercase ? <ICONS.CheckIcon className="w-4 h-4" /> : <ICONS.XIcon className="w-4 h-4" />}
                            Contains an uppercase letter (A-Z)
                        </p>
                        <p className={`flex items-center gap-2 transition-colors ${passwordCriteria.special ? 'text-green-600 dark:text-green-400' : ''}`}>
                            {passwordCriteria.special ? <ICONS.CheckIcon className="w-4 h-4" /> : <ICONS.XIcon className="w-4 h-4" />}
                            Contains a special character (!@#$%)
                        </p>
                    </div>
                )}


                {/* Honeypot Field for bot detection. Visually hidden. */}
                <div style={{ position: 'absolute', left: '-5000px' }} aria-hidden="true">
                    <input
                        type="text"
                        name="website_url" // A name likely to be filled by bots
                        tabIndex={-1}
                        autoComplete="off"
                        value={honeypot}
                        onChange={e => setHoneypot(e.target.value)}
                    />
                </div>

                {isLogin && (
                    <div className="!mt-2 text-right">
                        <button
                            type="button"
                            onClick={() => addToast("Password reset is not implemented in this demo.", "info")}
                            className="text-sm font-medium text-light-text-primary dark:text-dark-text-primary hover:underline focus:outline-none"
                            disabled={isLoading}
                        >
                            Forgot Password?
                        </button>
                    </div>
                )}
                
                {error && <p className="text-red-500 text-xs text-center bg-red-500/10 p-2 rounded-md">{error}</p>}
                
                <div className="pt-2">
                    <Button type="submit" className="w-full" size="lg" disabled={isLoading}>
                        {isLoading ? (isLogin ? 'Signing In...' : 'Continuing...') : (isLogin ? 'Sign In' : 'Continue')}
                    </Button>
                </div>
            </form>

            <div className="my-6 flex items-center gap-4">
                <div className="flex-grow h-0.5 bg-light-divider dark:bg-dark-divider"></div>
                <span className="text-xs text-light-text-secondary dark:text-dark-text-secondary">OR</span>
                <div className="flex-grow h-0.5 bg-light-divider dark:bg-dark-divider"></div>
            </div>

            <Button
                variant="secondary"
                className="w-full"
                size="lg"
                onClick={() => addToast("Google Sign-In is not implemented in this demo.", "info")}
                disabled={isLoading}
            >
                <ICONS.GoogleIcon className="w-5 h-5 mr-3" />
                Continue with Google
            </Button>
            
            <div className="mt-8 text-center">
                <p className="text-sm text-light-text-secondary dark:text-dark-text-secondary">
                    {isLogin ? "Don't have an account?" : "Already have an account?"}
                    <button onClick={() => setMode(isLogin ? 'signup' : 'login')} className="font-semibold text-light-text-primary dark:text-dark-text-primary hover:underline ml-2 focus:outline-none" disabled={isLoading}>
                        {isLogin ? 'Sign Up' : 'Sign In'}
                    </button>
                </p>
            </div>
        </motion.div>
    );
};


const VerificationForm: React.FC<{
    email: string;
    onVerify: (code: string) => Promise<void>;
    onBack: () => void;
}> = ({ email, onVerify, onBack }) => {
    const [code, setCode] = useState('');
    const [error, setError] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setIsLoading(true);
        try {
            await onVerify(code);
        } catch (err) {
            setError(err instanceof Error ? err.message : "An unknown error occurred.");
        } finally {
            setIsLoading(false);
        }
    };

    const formVariants = {
        hidden: { opacity: 0, x: 30 },
        visible: { opacity: 1, x: 0 },
        exit: { opacity: 0, x: -30 },
    };

    return (
        <motion.div
            key="verify"
            variants={formVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            transition={{ duration: 0.3, ease: "easeInOut" }}
            className="w-full"
        >
            <div className="text-center mb-8">
                <h2 className="text-3xl font-extrabold text-light-text-primary dark:text-dark-text-primary tracking-tight">
                    Check your email
                </h2>
                <p className="text-light-text-secondary dark:text-dark-text-secondary mt-2">
                    Enter the 6-digit code we sent to <br /><strong className="text-light-text-primary dark:text-dark-text-primary break-all">{email}</strong>.
                </p>
                <p className="text-xs text-light-text-secondary dark:text-dark-text-secondary mt-2">
                    (For this demo, the code is <strong className="text-light-text-primary dark:text-dark-text-primary">123456</strong>)
                </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
                <Input
                    name="code"
                    type="text"
                    placeholder="______"
                    value={code}
                    onChange={e => setCode(e.target.value.replace(/\D/g, ''))} // Only allow digits
                    required
                    className="text-center tracking-[0.5em] font-mono text-2xl"
                    maxLength={6}
                    disabled={isLoading}
                />
                {error && <p className="text-red-500 text-xs text-center bg-red-500/10 p-2 rounded-md">{error}</p>}
                
                <div className="pt-2">
                    <Button type="submit" className="w-full" size="lg" disabled={isLoading}>
                        {isLoading ? 'Verifying...' : 'Verify Account'}
                    </Button>
                </div>
            </form>

            <div className="mt-8 text-center">
                <p className="text-sm text-light-text-secondary dark:text-dark-text-secondary">
                    Entered the wrong email?
                    <button onClick={onBack} className="font-semibold text-light-text-primary dark:text-dark-text-primary hover:underline ml-2 focus:outline-none" disabled={isLoading}>
                        Go Back
                    </button>
                </p>
            </div>
        </motion.div>
    );
};


const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose, onLogin, onSignup }) => {
    const [mode, setMode] = useState<AuthMode>('login');
    const [signupStep, setSignupStep] = useState<SignupStep>('details');
    const [pendingSignupData, setPendingSignupData] = useState<{name: string, email: string, password: string, role: UserRole} | null>(null);
    
    // Reset to login mode when modal is opened/closed
    React.useEffect(() => {
        if (isOpen) {
            setMode('login');
        }
        setSignupStep('details');
        setPendingSignupData(null);
    }, [isOpen]);

    const handleProceedToVerify = (data: {name: string, email: string, password: string, role: UserRole}) => {
        setPendingSignupData(data);
        setSignupStep('verify');
    };

    const handleVerify = async (code: string) => {
        const DEMO_CODE = "123456";
        if (code !== DEMO_CODE) {
            throw new Error("Invalid verification code. Please try again.");
        }
        if (!pendingSignupData) {
            // This case should ideally not happen.
            setSignupStep('details');
            throw new Error("Signup data was lost. Please enter your details again.");
        }
        
        try {
            const newUser = await authService.signup(pendingSignupData.name, pendingSignupData.email, pendingSignupData.password, pendingSignupData.role);
            onSignup(newUser);
        } catch(error) {
             // This error from authService will be caught by the calling component's catch block.
            // We can also handle it here and maybe send the user back.
            setSignupStep('details');
            throw error; // re-throw to be displayed in the form
        }
    };
    
    const handleSetMode = (newMode: AuthMode) => {
        setMode(newMode);
        setSignupStep('details');
    };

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
                        transition={{ type: "spring", stiffness: 300, damping: 25 }}
                        className="bg-light-card-bg dark:bg-dark-card-bg rounded-2xl border-2 border-light-text-primary dark:border-dark-text-primary p-8 w-full max-w-sm relative overflow-hidden shadow-[8px_8px_0px_#1E293B] dark:shadow-[8px_8px_0px_#F0F8FF]"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <button onClick={onClose} className="absolute top-4 right-4 p-1 text-light-text-secondary dark:text-dark-text-secondary hover:text-light-text-primary dark:hover:text-dark-text-primary rounded-full focus:outline-none focus:ring-2 focus:ring-light-text-primary dark:focus:ring-dark-text-primary">
                            <ICONS.XIcon className="w-5 h-5" />
                        </button>
                        <AnimatePresence mode="wait">
                           {mode === 'signup' && signupStep === 'verify' ? (
                               <VerificationForm
                                    key="verify-form"
                                    email={pendingSignupData?.email || ''}
                                    onVerify={handleVerify}
                                    onBack={() => setSignupStep('details')}
                               />
                           ) : (
                               <AuthForm
                                    key="auth-form"
                                    mode={mode}
                                    setMode={handleSetMode}
                                    onLogin={onLogin}
                                    onProceedToVerify={handleProceedToVerify}
                                />
                           )}
                        </AnimatePresence>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
};

export default AuthModal;
