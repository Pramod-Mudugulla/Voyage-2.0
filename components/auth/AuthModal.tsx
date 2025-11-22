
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
type SignupStep = 'role_selection' | 'details' | 'verify';

const RoleSelectionCard: React.FC<{ 
    role: UserRole; 
    icon: React.ReactNode; 
    title: string; 
    description: string; 
    onClick: () => void;
}> = ({ role, icon, title, description, onClick }) => (
    <button 
        type="button"
        onClick={onClick}
        className="w-full p-4 rounded-xl border-2 border-light-divider dark:border-dark-divider hover:border-accent dark:hover:border-dark-accent hover:bg-light-bg dark:hover:bg-dark-bg/50 transition-all group text-left flex items-start gap-4"
    >
        <div className="p-3 rounded-lg bg-light-bg dark:bg-dark-bg border border-light-divider dark:border-dark-divider group-hover:border-accent dark:group-hover:border-dark-accent group-hover:text-accent dark:group-hover:text-dark-accent transition-colors">
            {icon}
        </div>
        <div>
            <h4 className="font-bold text-lg text-light-text-primary dark:text-dark-text-primary group-hover:text-accent dark:group-hover:text-dark-accent transition-colors">{title}</h4>
            <p className="text-sm text-light-text-secondary dark:text-dark-text-secondary mt-1 leading-relaxed">{description}</p>
        </div>
    </button>
);

const AuthForm: React.FC<{
    mode: AuthMode;
    signupStep: SignupStep;
    setMode: (mode: AuthMode) => void;
    setSignupStep: (step: SignupStep) => void;
    role: UserRole;
    setRole: (role: UserRole) => void;
    onLogin: (user: User) => void;
    onProceedToVerify: (data: { name: string, email: string, password: string, role: UserRole }) => void;
}> = ({ mode, signupStep, setMode, setSignupStep, role, setRole, onLogin, onProceedToVerify }) => {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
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
                length: password.length >= 8,
                uppercase: /[A-Z]/.test(password),
                special: /[!@#$%^&*(),.?":{}|<>]/.test(password),
            });
        }
    }, [password, isLogin]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);

        if (isLogin) {
            setIsLoading(true);
            try {
                const user = await authService.login(email, `password_for_${email}`); 
                onLogin(user);
            } catch (err) {
                setError(err instanceof Error ? err.message : "An unknown error occurred.");
            } finally {
                setIsLoading(false);
            }
        } else { 
            // Signup Logic
             if (name.trim().length < 3) {
                setError("Name is too short.");
                return;
            }
            
            if (password !== confirmPassword) {
                setError("Passwords do not match.");
                return;
            }

            // Check password strength
            if (!passwordCriteria.length || !passwordCriteria.uppercase) {
                setError("Please create a stronger password.");
                return;
            }

            setIsLoading(true);
            
            try {
                const exists = await authService.checkEmailExists(email);
                
                if (exists) {
                    setError("An account with this email already exists.");
                    setIsLoading(false);
                    return;
                }

                // Proceed to verification simulation
                onProceedToVerify({ name, email, password, role });
            } catch (err) {
                setError("Failed to check email availability.");
                setIsLoading(false);
            }
        }
    };

    const handleRoleSelect = (selectedRole: UserRole) => {
        setRole(selectedRole);
        setSignupStep('details');
    };

    const togglePasswordVisibility = () => setIsPasswordVisible(prev => !prev);

    const passwordToggleIcon = (
        <button type="button" onClick={togglePasswordVisibility} className="text-light-text-secondary dark:text-dark-text-secondary hover:text-light-text-primary dark:hover:text-dark-text-primary focus:outline-none p-1">
            {isPasswordVisible ? <ICONS.EyeOffIcon className="w-5 h-5" /> : <ICONS.EyeIcon className="w-5 h-5" />}
        </button>
    );

    // Render Role Selection Step
    if (!isLogin && signupStep === 'role_selection') {
        return (
            <div className="space-y-6">
                <div className="text-center mb-6">
                    <h2 className="text-3xl font-extrabold text-light-text-primary dark:text-dark-text-primary tracking-tight">Join VOYAGE</h2>
                    <p className="text-light-text-secondary dark:text-dark-text-secondary mt-2">How will you use the platform?</p>
                </div>
                <div className="space-y-3">
                    <RoleSelectionCard 
                        role="traveler"
                        icon={<ICONS.PlaneIcon className="w-6 h-6" />}
                        title="I'm a Traveler"
                        description="I want to discover new places and plan trips with AI."
                        onClick={() => handleRoleSelect('traveler')}
                    />
                    <RoleSelectionCard 
                        role="host"
                        icon={<ICONS.BriefcaseIcon className="w-6 h-6" />}
                        title="I'm a Host"
                        description="I want to create and sell travel packages to others."
                        onClick={() => handleRoleSelect('host')}
                    />
                </div>
                <div className="text-center mt-6">
                    <p className="text-sm text-light-text-secondary dark:text-dark-text-secondary">
                        Already have an account? 
                        <button onClick={() => setMode('login')} className="ml-2 font-bold text-accent dark:text-dark-accent hover:underline">Sign In</button>
                    </p>
                </div>
            </div>
        );
    }

    // Render Login or Signup Details Form
    return (
        <div className="w-full">
            <div className="text-center mb-8">
                <h2 className="text-3xl font-extrabold text-light-text-primary dark:text-dark-text-primary tracking-tight">
                    {isLogin ? 'Welcome Back' : 'Create Account'}
                </h2>
                <p className="text-light-text-secondary dark:text-dark-text-secondary mt-2">
                    {isLogin ? 'Sign in to continue your journey.' : `Sign up as a ${role === 'host' ? 'Host' : 'Traveler'}.`}
                </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
                {!isLogin && (
                    <Input
                        name="name"
                        type="text"
                        placeholder={role === 'host' ? "Organization / Host Name" : "Full Name"}
                        value={name}
                        onChange={e => setName(e.target.value)}
                        required
                        disabled={isLoading}
                        autoFocus
                    />
                )}
                <Input
                    name="email"
                    type="email"
                    placeholder="Email Address"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    required
                    disabled={isLoading}
                />
                <div className="space-y-2">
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
                         <div className="flex gap-2 flex-wrap text-[10px] font-medium text-light-text-secondary dark:text-dark-text-secondary px-1">
                            <span className={`flex items-center gap-1 ${passwordCriteria.length ? 'text-green-600 dark:text-green-400' : ''}`}>
                                <span className={`w-1.5 h-1.5 rounded-full ${passwordCriteria.length ? 'bg-green-500' : 'bg-gray-300 dark:bg-gray-600'}`}></span> 8+ chars
                            </span>
                            <span className={`flex items-center gap-1 ${passwordCriteria.uppercase ? 'text-green-600 dark:text-green-400' : ''}`}>
                                <span className={`w-1.5 h-1.5 rounded-full ${passwordCriteria.uppercase ? 'bg-green-500' : 'bg-gray-300 dark:bg-gray-600'}`}></span> Uppercase
                            </span>
                            <span className={`flex items-center gap-1 ${passwordCriteria.special ? 'text-green-600 dark:text-green-400' : ''}`}>
                                <span className={`w-1.5 h-1.5 rounded-full ${passwordCriteria.special ? 'bg-green-500' : 'bg-gray-300 dark:bg-gray-600'}`}></span> Symbol
                            </span>
                        </div>
                    )}
                </div>

                {isLogin && (
                    <div className="!mt-2 text-right">
                        <button
                            type="button"
                            onClick={() => addToast("Password reset is not implemented in this demo.", "info")}
                            className="text-xs font-bold text-light-text-secondary dark:text-dark-text-secondary hover:text-light-text-primary dark:hover:text-dark-text-primary hover:underline focus:outline-none"
                            disabled={isLoading}
                        >
                            Forgot Password?
                        </button>
                    </div>
                )}
                
                {error && <p className="text-red-500 text-sm text-center bg-red-500/10 border border-red-500/20 p-2 rounded-lg">{error}</p>}
                
                <div className="pt-2 space-y-3">
                    <Button type="submit" className="w-full" size="lg" disabled={isLoading}>
                        {isLoading ? (isLogin ? 'Signing In...' : 'Creating Account...') : (isLogin ? 'Sign In' : 'Create Account')}
                    </Button>
                    {!isLogin && (
                        <button type="button" onClick={() => setSignupStep('role_selection')} className="w-full text-sm text-light-text-secondary dark:text-dark-text-secondary hover:underline">
                            Back to Role Selection
                        </button>
                    )}
                </div>
            </form>

            {isLogin && (
                <>
                    <div className="my-6 flex items-center gap-4">
                        <div className="flex-grow h-px bg-light-divider dark:bg-dark-divider"></div>
                        <span className="text-xs font-bold text-light-text-secondary dark:text-dark-text-secondary uppercase tracking-wide">Or continue with</span>
                        <div className="flex-grow h-px bg-light-divider dark:bg-dark-divider"></div>
                    </div>

                    <Button
                        variant="secondary"
                        className="w-full"
                        onClick={() => addToast("Google Sign-In is not implemented in this demo.", "info")}
                        disabled={isLoading}
                    >
                        <ICONS.GoogleIcon className="w-5 h-5 mr-3" />
                        Google
                    </Button>
                </>
            )}
            
            <div className="mt-8 text-center">
                <p className="text-sm text-light-text-secondary dark:text-dark-text-secondary">
                    {isLogin ? "Don't have an account?" : "Already have an account?"}
                    <button onClick={() => { setMode(isLogin ? 'signup' : 'login'); setSignupStep('role_selection'); }} className="font-bold text-accent dark:text-dark-accent hover:underline ml-2 focus:outline-none" disabled={isLoading}>
                        {isLogin ? 'Sign Up' : 'Sign In'}
                    </button>
                </p>
            </div>
        </div>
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

    return (
        <div className="w-full text-center">
            <div className="mb-8">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-accent/10 text-accent mb-4">
                    <ICONS.MessageSquareIcon className="w-8 h-8" />
                </div>
                <h2 className="text-2xl font-extrabold text-light-text-primary dark:text-dark-text-primary tracking-tight">
                    Check your inbox
                </h2>
                <p className="text-light-text-secondary dark:text-dark-text-secondary mt-2 text-sm">
                    We sent a verification code to <br /><strong className="text-light-text-primary dark:text-dark-text-primary">{email}</strong>
                </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                    <Input
                        name="code"
                        type="text"
                        placeholder="000000"
                        value={code}
                        onChange={e => setCode(e.target.value.replace(/\D/g, ''))}
                        required
                        className="text-center tracking-[0.5em] font-mono text-2xl font-bold"
                        maxLength={6}
                        disabled={isLoading}
                    />
                     <p className="text-xs text-light-text-secondary dark:text-dark-text-secondary mt-3">
                        Demo Code: <strong className="text-light-text-primary dark:text-dark-text-primary">123456</strong>
                    </p>
                </div>
               
                {error && <p className="text-red-500 text-sm bg-red-500/10 p-2 rounded-lg">{error}</p>}
                
                <div className="space-y-3">
                    <Button type="submit" className="w-full" size="lg" disabled={isLoading}>
                        {isLoading ? 'Verifying...' : 'Verify Email'}
                    </Button>
                     <button type="button" onClick={onBack} className="w-full text-sm text-light-text-secondary dark:text-dark-text-secondary hover:underline">
                        Change Email
                    </button>
                </div>
            </form>
        </div>
    );
};


const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose, onLogin, onSignup }) => {
    const [mode, setMode] = useState<AuthMode>('login');
    const [signupStep, setSignupStep] = useState<SignupStep>('role_selection');
    const [pendingSignupData, setPendingSignupData] = useState<{name: string, email: string, password: string, role: UserRole} | null>(null);
    const [selectedRole, setSelectedRole] = useState<UserRole>('traveler');
    
    // Reset to login mode when modal is opened/closed
    React.useEffect(() => {
        if (isOpen) {
            setMode('login');
            setSignupStep('role_selection');
            setPendingSignupData(null);
            setSelectedRole('traveler');
        }
    }, [isOpen]);

    const handleProceedToVerify = (data: {name: string, email: string, password: string, role: UserRole}) => {
        setPendingSignupData(data);
        setSignupStep('verify');
    };

    const handleVerify = async (code: string) => {
        const DEMO_CODE = "123456";
        if (code !== DEMO_CODE) {
            throw new Error("Invalid verification code.");
        }
        if (!pendingSignupData) {
            setSignupStep('details');
            throw new Error("Signup data lost. Please retry.");
        }
        
        try {
            const newUser = await authService.signup(pendingSignupData.name, pendingSignupData.email, pendingSignupData.password, pendingSignupData.role);
            onSignup(newUser);
        } catch(error) {
            setSignupStep('details');
            throw error;
        }
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="fixed inset-0 bg-light-bg/80 dark:bg-dark-bg/90 backdrop-blur-sm z-50 flex items-center justify-center p-4"
                    onClick={onClose}
                >
                    <motion.div
                        initial={{ scale: 0.95, y: 20, opacity: 0 }}
                        animate={{ scale: 1, y: 0, opacity: 1 }}
                        exit={{ scale: 0.95, y: 20, opacity: 0 }}
                        transition={{ type: "spring", stiffness: 300, damping: 30 }}
                        className="bg-light-card-bg dark:bg-dark-card-bg rounded-3xl border-2 border-light-text-primary dark:border-dark-text-primary p-8 w-full max-w-md relative overflow-hidden shadow-[12px_12px_0px_#1E293B] dark:shadow-[12px_12px_0px_#F0F8FF]"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <button onClick={onClose} className="absolute top-4 right-4 p-2 text-light-text-secondary dark:text-dark-text-secondary hover:text-light-text-primary dark:hover:text-dark-text-primary rounded-full hover:bg-light-bg dark:hover:bg-dark-bg transition-colors">
                            <ICONS.XIcon className="w-5 h-5" />
                        </button>
                        
                        <AnimatePresence mode="wait">
                            <motion.div
                                key={mode + signupStep}
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -20 }}
                                transition={{ duration: 0.2 }}
                            >
                                {mode === 'signup' && signupStep === 'verify' ? (
                                    <VerificationForm
                                            email={pendingSignupData?.email || ''}
                                            onVerify={handleVerify}
                                            onBack={() => setSignupStep('details')}
                                    />
                                ) : (
                                    <AuthForm
                                            mode={mode}
                                            signupStep={signupStep}
                                            setMode={setMode}
                                            setSignupStep={setSignupStep}
                                            role={selectedRole}
                                            setRole={setSelectedRole}
                                            onLogin={onLogin}
                                            onProceedToVerify={handleProceedToVerify}
                                    />
                                )}
                            </motion.div>
                        </AnimatePresence>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
};

export default AuthModal;
