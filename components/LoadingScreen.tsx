
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ICONS, VoyageLogoIcon } from '../constants';

const TRAVEL_FACTS = [
    "Did you know? The shortest commercial flight lasts only 57 seconds (Westray to Papa Westray).",
    "Fun Fact: France is the most visited country in the world.",
    "Trivia: Japan has the world's busiest train station, Shinjuku, serving 3.6 million people daily.",
    "Did you know? There are no rivers in Saudi Arabia.",
    "Fun Fact: The Eiffel Tower leans away from the sun due to thermal expansion.",
    "Trivia: Antarctica is the only continent without a time zone.",
    "Did you know? A nonstop flight from Singapore to New York takes about 19 hours.",
    "Fun Fact: The Great Barrier Reef is the largest living structure on Earth.",
    "Trivia: Iceland has no mosquitoes.",
    "Did you know? You can walk from Russia to the USA in winter across the frozen Bering Strait.",
];

const LOADING_LOGS = [
    "Establishing secure connection...",
    "Calibrating compass to magnetic north...",
    "Loading topographical maps...",
    "Scanning for hidden gems...",
    "Cross-referencing flight paths...",
    "Optimizing for luxury and comfort...",
    "Finalizing itinerary details...",
    "Ready for takeoff..."
];

const LoadingScreen: React.FC = () => {
    const [factIndex, setFactIndex] = useState(0);
    const [logIndex, setLogIndex] = useState(0);

    useEffect(() => {
        const factInterval = setInterval(() => {
            setFactIndex((prev) => (prev + 1) % TRAVEL_FACTS.length);
        }, 5000);

        const logInterval = setInterval(() => {
            setLogIndex((prev) => (prev + 1) % LOADING_LOGS.length);
        }, 1500);

        return () => {
            clearInterval(factInterval);
            clearInterval(logInterval);
        };
    }, []);

    return (
        <div className="relative flex flex-col items-center justify-center min-h-[80vh] w-full overflow-hidden p-4 font-sans">
            
            {/* Terminal Window */}
            <motion.div 
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5 }}
                className="relative z-10 w-full max-w-3xl bg-[#0F172A] border-4 border-light-text-primary dark:border-dark-text-primary rounded-xl shadow-[16px_16px_0px_rgba(249,115,22,0.2)] overflow-hidden flex flex-col"
            >
                {/* Title Bar */}
                <div className="h-10 bg-light-text-primary dark:bg-light-text-primary flex items-center px-4 justify-between shrink-0 border-b-2 border-gray-700">
                    <div className="flex gap-2">
                        <div className="w-3 h-3 rounded-full bg-red-500 border border-black/20" />
                        <div className="w-3 h-3 rounded-full bg-yellow-500 border border-black/20" />
                        <div className="w-3 h-3 rounded-full bg-green-500 border border-black/20" />
                    </div>
                    <div className="font-mono text-xs font-bold text-white tracking-widest flex items-center gap-2">
                        <VoyageLogoIcon className="w-4 h-4" /> VOYAGE_OS v3.1
                    </div>
                    <div className="w-8"></div> {/* Spacer for centering */}
                </div>

                {/* Content Area */}
                <div className="flex flex-col md:flex-row h-[400px]">
                    
                    {/* Left: Visualizer */}
                    <div className="w-full md:w-2/3 relative overflow-hidden border-b-4 md:border-b-0 md:border-r-4 border-light-text-primary dark:border-gray-700 bg-sky-900">
                        {/* Animated Sky */}
                        <motion.div 
                            className="absolute inset-0 bg-gradient-to-b from-sky-900 via-orange-900 to-slate-900"
                            animate={{ backgroundPosition: ["0% 0%", "0% 100%"] }}
                            transition={{ duration: 20, repeat: Infinity, repeatType: "reverse" }}
                        />
                        
                        {/* Stars */}
                        <div className="absolute inset-0 opacity-30" style={{ backgroundImage: 'radial-gradient(white 1px, transparent 1px)', backgroundSize: '40px 40px' }}></div>

                        {/* Sun/Moon Orbit */}
                        <motion.div 
                            className="absolute w-16 h-16 bg-orange-500 rounded-full blur-sm top-1/4 left-1/4"
                            animate={{ y: [0, -20, 0], opacity: [0.8, 1, 0.8] }}
                            transition={{ duration: 5, repeat: Infinity }}
                        />

                        {/* Moving Clouds/Mountains Parallax */}
                        <div className="absolute bottom-0 w-full h-full flex flex-col justify-end">
                            {/* Far Mountains */}
                            <motion.div 
                                className="w-[200%] h-32 bg-slate-800/50 absolute bottom-10"
                                animate={{ x: ["0%", "-50%"] }}
                                transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
                                style={{ clipPath: 'polygon(0% 100%, 10% 40%, 20% 100%, 30% 20%, 40% 100%, 50% 30%, 60% 100%, 70% 50%, 80% 100%, 90% 10%, 100% 100%)' }}
                            />
                            {/* Near Mountains */}
                            <motion.div 
                                className="w-[200%] h-20 bg-slate-900 absolute bottom-0"
                                animate={{ x: ["0%", "-50%"] }}
                                transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
                                style={{ clipPath: 'polygon(0% 100%, 15% 20%, 25% 100%, 40% 10%, 55% 100%, 70% 40%, 85% 100%, 100% 0%, 100% 100%)' }}
                            />
                        </div>

                        {/* Plane */}
                        <div className="absolute inset-0 flex items-center justify-center z-20">
                             <motion.div
                                animate={{ y: [-5, 5, -5], rotate: [0, 1, 0] }}
                                transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                            >
                                <ICONS.PlaneIcon className="w-16 h-16 text-white drop-shadow-lg transform rotate-90" />
                                <motion.div 
                                    className="absolute top-1/2 right-full w-20 h-1 bg-white/30 blur-sm rounded-full"
                                    animate={{ width: [20, 40, 20], opacity: [0.2, 0.5, 0.2] }}
                                    transition={{ duration: 1, repeat: Infinity }}
                                />
                            </motion.div>
                        </div>

                        {/* Grid Overlay */}
                        <div className="absolute inset-0 bg-[linear-gradient(rgba(0,255,0,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(0,255,0,0.05)_1px,transparent_1px)] bg-[size:20px_20px] pointer-events-none"></div>
                    </div>

                    {/* Right: Console */}
                    <div className="w-full md:w-1/3 bg-slate-950 p-4 font-mono text-sm text-green-500 flex flex-col justify-between">
                        <div>
                            <div className="border-b border-green-900/50 pb-2 mb-2 text-xs text-green-700 uppercase">System Logs</div>
                            <div className="space-y-2">
                                {LOADING_LOGS.slice(0, logIndex + 1).slice(-6).map((log, i) => (
                                    <motion.div 
                                        key={i} 
                                        initial={{ opacity: 0, x: -10 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        className="flex gap-2"
                                    >
                                        <span className="text-green-700">{`>`}</span>
                                        <span className={i === Math.min(logIndex, 5) ? "text-green-400 font-bold" : "text-green-600"}>{log}</span>
                                    </motion.div>
                                ))}
                                <motion.span 
                                    animate={{ opacity: [0, 1, 0] }} 
                                    transition={{ duration: 0.8, repeat: Infinity }} 
                                    className="inline-block w-2 h-4 bg-green-500 ml-2 align-middle"
                                />
                            </div>
                        </div>
                        
                        <div className="mt-4 pt-4 border-t border-green-900/50">
                            <div className="text-xs text-green-700 uppercase mb-1">Trivia Module</div>
                            <AnimatePresence mode="wait">
                                <motion.p 
                                    key={factIndex}
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    exit={{ opacity: 0 }}
                                    className="text-xs text-green-400 leading-relaxed"
                                >
                                    {TRAVEL_FACTS[factIndex]}
                                </motion.p>
                            </AnimatePresence>
                        </div>
                    </div>
                </div>

                {/* Footer Status Bar */}
                <div className="h-8 bg-slate-800 flex items-center px-4 justify-between text-xs font-mono text-slate-400">
                    <div>STATUS: <span className="text-orange-500 animate-pulse">PROCESSING</span></div>
                    <div>CPU: 42%</div>
                    <div>MEM: 1024MB</div>
                </div>
            </motion.div>
        </div>
    );
};

export default LoadingScreen;
