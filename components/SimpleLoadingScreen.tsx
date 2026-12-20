
import React from 'react';
import { VoyageLogoIcon } from '../constants';
import { motion } from 'framer-motion';

const SimpleLoadingScreen: React.FC = () => {
    return (
        <div className="fixed inset-0 bg-light-bg dark:bg-dark-bg z-50 flex flex-col items-center justify-center">
            <motion.div
                animate={{ 
                    scale: [1, 1.1, 1],
                    opacity: [0.8, 1, 0.8],
                }}
                transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                className="w-16 h-16 text-accent dark:text-dark-accent"
            >
                <VoyageLogoIcon />
            </motion.div>
        </div>
    );
};

export default SimpleLoadingScreen;
