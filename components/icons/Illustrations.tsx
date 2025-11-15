import React from 'react';

export const EmptyStateIllustration: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg viewBox="0 0 200 150" xmlns="http://www.w3.org/2000/svg" {...props}>
         <defs>
            <filter id="cartoon-outline-2" x="-20%" y="-20%" width="140%" height="140%">
                <feMorphology in="SourceAlpha" result="DILATED" operator="dilate" radius="1.5"></feMorphology>
                <feFlood floodColor="#1E293B" result="flood"></feFlood>
                <feComposite in="flood" in2="DILATED" operator="in" result="OUTLINE"></feComposite>
                <feMerge>
                    <feMergeNode in="OUTLINE" />
                    <feMergeNode in="SourceGraphic" />
                </feMerge>
            </filter>
        </defs>
        <g filter="url(#cartoon-outline-2)">
            {/* Suitcase */}
            <rect x="50" y="50" width="100" height="70" rx="10" fill="#D2B48C" />
            <rect x="50" y="60" width="100" height="10" fill="#8B4513" />
            <rect x="90" y="40" width="20" height="10" rx="3" fill="#8B4513" />
            {/* Sad face */}
            <circle cx="85" cy="85" r="5" fill="#8B4513" />
            <circle cx="115" cy="85" r="5" fill="#8B4513" />
            <path d="M 90 105 Q 100 95 110 105" stroke="#8B4513" strokeWidth="2" fill="none" />
        </g>
    </svg>
);

export const LoadingIllustration1: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
<svg viewBox="0 0 200 150" xmlns="http://www.w3.org/2000/svg" {...props}>
    <g transform="translate(10, 0)">
    <path d="M 40 130 L 40 60 L 160 60 L 160 130 A 10 10 0 0 1 150 140 H 50 A 10 10 0 0 1 40 130 Z" fill="#D2B48C" stroke="#1E293B" strokeWidth="2" />
    <path d="M 35 60 L 165 60 L 155 40 L 45 40 Z" fill="#CD853F" stroke="#1E293B" strokeWidth="2" />
    <rect x="50" y="70" width="40" height="20" fill="#ADD8E6" stroke="#1E293B" strokeWidth="1" />
    <rect x="100" y="70" width="30" height="30" fill="#90EE90" rx="5" stroke="#1E293B" strokeWidth="1" />
    <circle cx="70" cy="110" r="15" fill="#F59E0B" stroke="#1E293B" strokeWidth="1" />
    </g>
</svg>
);

export const LoadingIllustration2: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
<svg viewBox="0 0 200 150" xmlns="http://www.w3.org/2000/svg" {...props}>
    <rect x="30" y="30" width="140" height="90" fill="#F5F5DC" stroke="#1E293B" strokeWidth="2" />
    <path d="M 40 110 C 60 90, 80 120, 100 100 S 140 70, 160 80" stroke="#DEB887" strokeWidth="3" fill="none" />
    <path d="M 50 50 L 70 80 L 90 60" stroke="#3CB371" strokeWidth="3" fill="none" />
    <path d="M 120 100 L 140 110" strokeDasharray="4 2" stroke="#4682B4" strokeWidth="2" fill="none" />
    <path d="M 140 70 L 150 80 M 150 70 L 140 80" stroke="#E53E3E" strokeWidth="3" />
</svg>
);

export const LoadingIllustration3: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
<svg viewBox="0 0 200 150" xmlns="http://www.w3.org/2000/svg" {...props}>
    <circle cx="70" cy="60" r="25" fill="#FBBF24" stroke="#1E293B" strokeWidth="2" />
    <path d="M 100 100 A 20 20 0 1 1 140 100 A 30 30 0 1 1 200 100 H 100 Z" fill="#F0F8FF" stroke="#1E293B" strokeWidth="2" transform="translate(-20, -20)"/>
</svg>
);

export const LoadingIllustration4: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
<svg viewBox="0 0 200 150" xmlns="http://www.w3.org/2000/svg" {...props}>
    <rect x="40" y="20" width="120" height="110" fill="#FFF" stroke="#1E293B" strokeWidth="2"/>
    <rect x="50" y="30" width="100" height="10" fill="#E0E0E0" />
    <rect x="50" y="50" width="80" height="5" fill="#E0E0E0" />
    <rect x="50" y="65" width="100" height="5" fill="#E0E0E0" />
    <rect x="50" y="80" width="90" height="5" fill="#E0E0E0" />
    <rect x="50" y="95" width="70" height="5" fill="#E0E0E0" />
    <rect x="50" y="110" width="100" height="5" fill="#E0E0E0" />
</svg>
);
