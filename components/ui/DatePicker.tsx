import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ICONS } from '../../constants';

interface DatePickerProps {
    startDate: string | null;
    endDate: string | null;
    onDateClick: (date: Date) => void;
    minDate?: Date;
    month: number;
    year: number;
    onNextMonth: () => void;
    onPrevMonth: () => void;
}

const MONTH_NAMES = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const DAY_NAMES = ["S", "M", "T", "W", "T", "F", "S"];

const formatDate = (dateString: string | null) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    date.setMinutes(date.getMinutes() + date.getTimezoneOffset());
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
};


const DatePicker: React.FC<DatePickerProps> = ({
    startDate,
    endDate,
    onDateClick,
    minDate,
    month,
    year,
    onNextMonth,
    onPrevMonth,
}) => {
    const [hoveredDate, setHoveredDate] = useState<Date | null>(null);
    const [shake, setShake] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const triggerShakeAndError = (message: string) => {
        setError(message);
        setShake(true);
        setTimeout(() => setShake(false), 500); // Animation duration
        setTimeout(() => setError(null), 3000); // Message duration
    };

    const guidanceText = useMemo(() => {
        if (error) return error;
        if (!startDate) return "Select a start date.";
        if (startDate && !endDate) return `Now pick an end date after ${formatDate(startDate)}.`;
        return "Your dates are selected.";
    }, [startDate, endDate, error]);


    const calendarGrid = useMemo(() => {
        const firstDayOfMonth = new Date(year, month, 1).getDay();
        const daysInMonth = new Date(year, month + 1, 0).getDate();
        
        const days = [];
        for (let i = 0; i < firstDayOfMonth; i++) {
            days.push(null);
        }
        for (let i = 1; i <= daysInMonth; i++) {
            days.push(new Date(year, month, i));
        }
        return days;
    }, [month, year]);

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const sDate = startDate ? new Date(startDate) : null;
    if (sDate) sDate.setUTCHours(0, 0, 0, 0);

    const eDate = endDate ? new Date(endDate) : null;
    if (eDate) eDate.setUTCHours(0, 0, 0, 0);

    const handleDayClick = (day: Date) => {
        if (sDate && !eDate && day <= sDate) {
            triggerShakeAndError("End date must be after the start date.");
        } else {
            onDateClick(day);
            setError(null);
        }
    };

    return (
        <motion.div
            animate={{ x: shake ? [0, -6, 6, -6, 6, 0] : 0 }}
            transition={{ duration: 0.5, ease: "easeInOut" }}
            className="bg-light-bg dark:bg-dark-bg p-4 rounded-2xl w-full max-w-sm mx-auto border border-light-divider/50 dark:border-dark-divider/50"
        >
            <div className="flex justify-between items-center mb-4">
                <button type="button" onClick={onPrevMonth} className="p-2 rounded-full hover:bg-light-divider/60 dark:hover:bg-dark-divider">
                    <ICONS.ChevronLeftIcon className="w-5 h-5" />
                </button>
                <span className="font-semibold text-light-text-primary dark:text-dark-text-primary">
                    {MONTH_NAMES[month]} {year}
                </span>
                <button type="button" onClick={onNextMonth} className="p-2 rounded-full hover:bg-light-divider/60 dark:hover:bg-dark-divider">
                    <ICONS.ChevronRightIcon className="w-5 h-5" />
                </button>
            </div>
            <div className="grid grid-cols-7 gap-y-1 text-center">
                {DAY_NAMES.map((day, i) => (
                    <div key={i} className="text-xs font-medium text-light-text-secondary dark:text-dark-text-secondary">
                        {day}
                    </div>
                ))}

                {calendarGrid.map((day, index) => {
                    if (!day) return <div key={`empty-${index}`} />;
                    
                    const hDate = hoveredDate ? new Date(hoveredDate) : null;
                    if (hDate) hDate.setUTCHours(0, 0, 0, 0);

                    const isToday = day.getTime() === today.getTime();
                    const isDisabled = (minDate && day < minDate);

                    const isStartDate = sDate && day.getTime() === sDate.getTime();
                    const isEndDate = eDate && day.getTime() === eDate.getTime();
                    
                    const effectiveEndDate = eDate || (sDate && hDate && hDate > sDate ? hDate : null);
                    
                    const isStartOfRange = isStartDate;
                    const isEndOfRange = effectiveEndDate && day.getTime() === effectiveEndDate.getTime();
                    const isInRange = sDate && effectiveEndDate && day > sDate && day < effectiveEndDate;
                    
                    let containerClass = 'h-10 flex items-center justify-center';
                    let buttonClass = 'w-10 h-10 rounded-full flex items-center justify-center transition-all duration-150 text-sm font-medium';
                    
                    // Apply range background styling to the container
                    if (isStartOfRange && effectiveEndDate) {
                        containerClass += ' bg-light-text-primary/10 dark:bg-dark-text-primary/10 rounded-l-full';
                    } else if (isEndOfRange) {
                        containerClass += ' bg-light-text-primary/10 dark:bg-dark-text-primary/10 rounded-r-full';
                    } else if (isInRange) {
                        containerClass += ' bg-light-text-primary/10 dark:bg-dark-text-primary/10';
                    }
                    
                    // Apply button styling
                    if (isDisabled || (sDate && !eDate && day < sDate)) {
                        buttonClass += ' text-light-text-secondary/30 dark:text-dark-text-secondary/30 cursor-not-allowed';
                    } else {
                        buttonClass += ' text-light-text-primary dark:text-dark-text-primary';
                        
                        if (isStartDate || isEndDate) {
                            buttonClass += ' bg-light-text-primary dark:bg-dark-text-primary text-light-card-bg dark:text-dark-card-bg shadow-md scale-105';
                        } else if (isEndOfRange) { // Hovered end date
                            buttonClass += ' bg-light-text-primary/80 dark:bg-dark-text-primary/80 text-light-card-bg dark:text-dark-card-bg';
                        } else if (!isInRange){
                            buttonClass += ' hover:bg-light-divider dark:hover:bg-dark-divider';
                        }
                        
                        if (isToday && !isStartDate && !isEndDate) {
                            buttonClass += ' ring-1 ring-light-text-primary dark:ring-dark-text-primary';
                        }
                    }

                    return (
                        <div 
                            key={day.toISOString()} 
                            className={containerClass}
                            onMouseEnter={() => !isDisabled && setHoveredDate(day)}
                            onMouseLeave={() => setHoveredDate(null)}
                        >
                            <button
                                type="button"
                                disabled={isDisabled || (sDate && !eDate && day < sDate)}
                                onClick={() => handleDayClick(day)}
                                className={buttonClass}
                            >
                                {day.getDate()}
                            </button>
                        </div>
                    );
                })}
            </div>
             <div className="h-6 mt-4 text-center">
                <AnimatePresence mode="wait">
                    <motion.p
                        key={guidanceText}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.3 }}
                        className={`text-sm ${error ? 'text-red-500 font-semibold' : 'text-light-text-secondary dark:text-dark-text-secondary'}`}
                    >
                        {guidanceText}
                    </motion.p>
                </AnimatePresence>
            </div>
        </motion.div>
    );
};

export default DatePicker;