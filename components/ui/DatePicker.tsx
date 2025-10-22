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

    return (
        <div className="bg-light-bg dark:bg-dark-bg p-4 rounded-2xl w-full max-w-sm mx-auto border border-light-divider/50 dark:border-dark-divider/50">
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
            <div className="grid grid-cols-7 gap-y-2 text-center">
                {DAY_NAMES.map(day => (
                    <div key={day} className="text-xs font-medium text-light-text-secondary dark:text-dark-text-secondary">
                        {day}
                    </div>
                ))}

                {calendarGrid.map((day, index) => {
                    if (!day) return <div key={`empty-${index}`} />;
                    
                    const isToday = day.getTime() === today.getTime();
                    const isDisabled = (minDate && day < minDate);

                    const isStartDate = sDate && day.getTime() === sDate.getTime();
                    const isEndDate = eDate && day.getTime() === eDate.getTime();
                    
                    let isInRange = false;
                    if (sDate && eDate) {
                        isInRange = day > sDate && day < eDate;
                    } else if (sDate && !eDate && hoveredDate) {
                        isInRange = day > sDate && day < hoveredDate;
                    }

                    let rangeClass = '';
                    if (isStartDate) rangeClass = 'bg-accent-blue text-white rounded-l-full';
                    if (isEndDate) rangeClass = 'bg-accent-blue text-white rounded-r-full';
                    if (isInRange) rangeClass = 'bg-accent-blue/10 text-light-text-primary dark:text-dark-text-primary';
                    if (isStartDate && isEndDate) rangeClass = 'bg-accent-blue text-white rounded-full';


                    return (
                        <div 
                            key={day.toISOString()} 
                            className={`flex justify-center items-center h-10 ${rangeClass}`}
                            onMouseEnter={() => setHoveredDate(day)}
                            onMouseLeave={() => setHoveredDate(null)}
                        >
                            <button
                                type="button"
                                disabled={isDisabled}
                                onClick={() => onDateClick(day)}
                                className={`w-10 h-10 rounded-full transition-colors duration-150 flex items-center justify-center
                                    ${isDisabled ? 'text-light-text-secondary/40 dark:text-dark-text-secondary/40 cursor-not-allowed' : ''}
                                    ${!isDisabled && !isStartDate && !isEndDate && !isInRange ? 'hover:bg-light-divider dark:hover:bg-dark-divider' : ''}
                                    ${isToday && !isStartDate && !isEndDate ? 'text-accent-blue font-bold' : ''}
                                    ${isStartDate || isEndDate ? 'bg-accent-blue text-white' : ''}
                                `}
                            >
                                {day.getDate()}
                            </button>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default DatePicker;
