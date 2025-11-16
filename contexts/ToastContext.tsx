import React, { createContext, useState, useCallback, useContext, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ICONS } from '../constants';

type ToastType = 'success' | 'error' | 'info';

interface ToastMessage {
    id: number;
    message: string;
    type: ToastType;
}

interface ToastContextType {
    addToast: (message: string, type?: ToastType) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

const Toast: React.FC<{ message: ToastMessage; onDismiss: (id: number) => void }> = ({ message, onDismiss }) => {
    React.useEffect(() => {
        const timer = setTimeout(() => {
            onDismiss(message.id);
        }, 5000);

        return () => {
            clearTimeout(timer);
        };
    }, [message, onDismiss]);

    const colors = {
        success: 'bg-green-600 border-green-700',
        error: 'bg-red-600 border-red-700',
        info: 'bg-blue-600 border-blue-700',
    };

    return (
        <motion.div
            layout
            initial={{ opacity: 0, y: 50, scale: 0.3 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.5, transition: { duration: 0.2 } }}
            className={`flex items-center justify-between p-4 mb-4 w-full max-w-sm rounded-lg shadow-lg text-white ${colors[message.type]} border-2`}
        >
            <div className="flex items-center">
                {message.type === 'success' && <ICONS.CheckIcon className="w-6 h-6 mr-2" />}
                {message.type === 'error' && <ICONS.XIcon className="w-6 h-6 mr-2" />}
                <span>{message.message}</span>
            </div>
            <button onClick={() => onDismiss(message.id)}>
                <ICONS.XIcon className="w-5 h-5" />
            </button>
        </motion.div>
    );
};


const ToastContainer: React.FC<{ toasts: ToastMessage[]; removeToast: (id: number) => void }> = ({ toasts, removeToast }) => (
    <div className="fixed bottom-0 right-0 z-[100] p-4">
        <AnimatePresence>
            {toasts.map((toast) => (
                <Toast key={toast.id} message={toast} onDismiss={removeToast} />
            ))}
        </AnimatePresence>
    </div>
);


export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [toasts, setToasts] = useState<ToastMessage[]>([]);

    const addToast = useCallback((message: string, type: ToastType = 'info') => {
        setToasts((prevToasts) => [
            ...prevToasts,
            { id: Date.now(), message, type },
        ]);
    }, []);

    const removeToast = useCallback((id: number) => {
        setToasts((prevToasts) => prevToasts.filter((toast) => toast.id !== id));
    }, []);

    const value = useMemo(() => ({ addToast }), [addToast]);
    
    return (
        <ToastContext.Provider value={value}>
            {children}
            <ToastContainer toasts={toasts} removeToast={removeToast} />
        </ToastContext.Provider>
    );
};

export const useToast = (): ToastContextType => {
    const context = useContext(ToastContext);
    if (context === undefined) {
        throw new Error('useToast must be used within a ToastProvider');
    }
    return context;
};