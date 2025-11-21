import React from 'react';

export const EmptyStateIllustration: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg viewBox="0 0 200 150" xmlns="http://www.w3.org/2000/svg" {...props}>
        <g opacity="0.6">
            <rect x="50" y="50" width="100" height="70" rx="10" fill="none" stroke="currentColor" strokeWidth="3" />
            <rect x="40" y="45" width="120" height="15" rx="5" fill="none" stroke="currentColor" strokeWidth="3" />
            <line x1="100" y1="45" x2="100" y2="120" stroke="currentColor" strokeWidth="3" />
            <path d="M 90 45 L 90 35 Q 100 30 110 35 L 110 45" fill="none" stroke="currentColor" strokeWidth="3" />
            <circle cx="75" cy="85" r="5" fill="currentColor" />
            <path d="M 105 80 Q 115 95 125 80" stroke="currentColor" strokeWidth="3" fill="none" />
        </g>
    </svg>
);

export const LoadingIllustration1: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
<svg viewBox="0 0 200 150" xmlns="http://www.w3.org/2000/svg" {...props}>
    <g>
      <rect x="40" y="50" width="120" height="80" rx="12" fill="none" stroke="currentColor" strokeWidth="3"/>
      <path d="M40 70h120M90 50v-15a10 10 0 0 1 20 0v15" fill="none" stroke="currentColor" strokeWidth="3"/>
      <path d="m70 85 15 15 30-30" stroke="currentColor" strokeWidth="3" fill="none"/>
    </g>
</svg>
);

export const LoadingIllustration2: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
<svg viewBox="0 0 200 150" xmlns="http://www.w3.org/2000/svg" {...props}>
    <g>
        <path d="M30 130L80 30l50 70 40-50" stroke="currentColor" fill="none" strokeWidth="3" strokeDasharray="5" />
        <circle cx="80" cy="30" r="8" fill="currentColor" />
        <circle cx="130" cy="100" r="8" fill="currentColor" />
        <circle cx="170" cy="50" r="8" fill="currentColor" />
    </g>
</svg>
);

export const LoadingIllustration3: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
<svg viewBox="0 0 200 150" xmlns="http://www.w3.org/2000/svg" {...props}>
    <g>
        <circle cx="100" cy="75" r="20" stroke="currentColor" strokeWidth="3" fill="none" />
        <line x1="100" y1="35" x2="100" y2="45" stroke="currentColor" strokeWidth="3" />
        <line x1="140" y1="75" x2="150" y2="75" stroke="currentColor" strokeWidth="3" />
        <line x1="100" y1="115" x2="100" y2="105" stroke="currentColor" strokeWidth="3" />
        <line x1="60" y1="75" x2="50" y2="75" stroke="currentColor" strokeWidth="3" />
        <path d="M60 120 Q 100 90 140 120" stroke="currentColor" strokeWidth="3" fill="none" />
    </g>
</svg>
);

export const LoadingIllustration4: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
<svg viewBox="0 0 200 150" xmlns="http://www.w3.org/2000/svg" {...props}>
    <g>
        <path d="M50 20h80q20 0 20 20v70q0 20-20 20h-80q-20 0-20-20v-70q0-20 20-20z" stroke="currentColor" strokeWidth="3" fill="none"/>
        <line x1="65" y1="40" x2="135" y2="40" stroke="currentColor" strokeWidth="3" />
        <line x1="65" y1="60" x2="115" y2="60" stroke="currentColor" strokeWidth="3" />
        <line x1="65" y1="80" x2="135" y2="80" stroke="currentColor" strokeWidth="3" />
        <line x1="65" y1="100" x2="105" y2="100" stroke="currentColor" strokeWidth="3" />
    </g>
</svg>
);
