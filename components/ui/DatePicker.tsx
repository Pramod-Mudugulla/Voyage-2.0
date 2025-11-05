import React, { useMemo, useState } from 'react';
import { ICONS } from '../../constants';
import Button from './Button';
import { motion } from 'framer-motion';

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
const DAY_NAMES_SHORT = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];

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
        // Add days from previous month
        const prevMonthDate = new Date(year, month, 0);
        const prevMonthDays = prevMonthDate.getDate();
        for (let i = firstDayOfMonth; i > 0; i--) {
            days.push({ day: prevMonthDays - i + 1, isCurrentMonth: false, date: new Date(year, month - 1, prevMonthDays - i + 1) });
        }
        
        // Add days for current month
        for (let i = 1; i <= daysInMonth; i++) {
            days.push({ day: i, isCurrentMonth: true, date: new Date(year, month, i) });
        }
        
        // Add days for next month to fill grid
        const gridCells = 35; // 5 rows * 7 days for a more compact view
        while (days.length < gridCells) {
            const dayNumber = days.length - (firstDayOfMonth + daysInMonth) + 1;
            days.push({ day: dayNumber, isCurrentMonth: false, date: new Date(year, month + 1, dayNumber) });
        }

        // Return exactly 35 days for a consistent 5-row layout
        return days.slice(0, 35);
    }, [month, year]);

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    // Parse start and end dates as UTC to avoid timezone issues.
    // The string format from the parent is 'YYYY-MM-DD'. Appending 'T00:00:00Z' makes it explicitly UTC.
    const sDate = startDate ? new Date(`${startDate}T00:00:00Z`) : null;
    const eDate = endDate ? new Date(`${endDate}T00:00:00Z`) : null;

    const selectedDayForIcon = useMemo(() => {
        if (startDate) {
            const date = new Date(`${startDate}T00:00:00Z`);
            return String(date.getUTCDate()).padStart(2, '0');
        }
        return String(today.getDate()).padStart(2, '0');
    }, [startDate, today]);

    const handleMonthChange = (newMonth: number) => {
        const monthDiff = newMonth - month;
        if (monthDiff > 0) for (let i = 0; i < monthDiff; i++) onNextMonth();
        else for (let i = 0; i < -monthDiff; i++) onPrevMonth();
    };

    const handleYearChange = (newYear: number) => {
        const yearDiff = newYear - year;
        const monthDiff = yearDiff * 12;
        if (monthDiff > 0) for (let i = 0; i < monthDiff; i++) onNextMonth();
        else for (let i = 0; i < -monthDiff; i++) onPrevMonth();
    };

    const formatDateForDisplay = (dateString: string | null) => {
        if (!dateString) return '';
        // dateString is 'YYYY-MM-DD'. To avoid timezone issues when formatting,
        // create a UTC date and then format its parts.
        const date = new Date(dateString + 'T00:00:00Z');
        return date.toLocaleDateString('en-GB', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
        }).replace(/ /g, '-');
    };


    return (
        <div className="bg-light-card-bg dark:bg-dark-card-bg p-4 rounded-2xl w-full max-w-sm mx-auto border border-light-divider/50 dark:border-dark-divider/50 shadow-lg">
            {/* Header */}
            <div className="flex justify-between items-start mb-4">
                <div className="flex-1">
                    <div className="flex items-center justify-between">
                         <h2 className="text-2xl font-bold text-light-text-primary dark:text-dark-text-primary tracking-tight">Select Dates</h2>
                         <div className="flex items-center gap-1">
                            <Button onClick={onPrevMonth} variant="secondary" size="sm" className="!p-2 rounded-full h-8 w-8"><ICONS.ChevronLeftIcon /></Button>
                            <Button onClick={onNextMonth} variant="secondary" size="sm" className="!p-2 rounded-full h-8 w-8"><ICONS.ChevronRightIcon /></Button>
                        </div>
                    </div>
                     {/* Month/Year Selectors */}
                    <div className="flex items-center gap-1 mt-3 text-base">
                        <div className="relative inline-flex items-center">
                            <select
                                value={month}
                                onChange={(e) => handleMonthChange(parseInt(e.target.value, 10))}
                                className="appearance-none font-semibold text-light-text-primary dark:text-dark-text-primary bg-transparent border-0 focus:ring-0 cursor-pointer pr-5"
                                aria-label="Select month"
                            >
                                {MONTH_NAMES.map((m, i) => <option key={i} value={i}>{m}</option>)}
                            </select>
                             <ICONS.ChevronDownIcon className="w-4 h-4 text-light-text-secondary dark:text-dark-text-secondary absolute right-0 pointer-events-none" />
                        </div>
                         <div className="relative inline-flex items-center">
                            <select
                                value={year}
                                onChange={(e) => handleYearChange(parseInt(e.target.value, 10))}
                                className="appearance-none font-semibold text-light-text-primary dark:text-dark-text-primary bg-transparent border-0 focus:ring-0 cursor-pointer pr-5"
                                aria-label="Select year"
                            >
                                {Array.from({length: 10}, (_, i) => today.getFullYear() + i).map(y => <option key={y} value={y}>{y}</option>)}
                            </select>
                            <ICONS.ChevronDownIcon className="w-4 h-4 text-light-text-secondary dark:text-dark-text-secondary absolute right-0 pointer-events-none" />
                        </div>
                    </div>
                </div>
            </div>

            {/* Calendar */}
            <div className="grid grid-cols-7 gap-y-1 text-center mt-4">
                {DAY_NAMES_SHORT.map((day, i) => (
                    <div key={i} className={`text-xs font-bold ${day === 'SUN' || day === 'SAT' ? 'text-light-text-primary dark:text-dark-text-primary' : 'text-light-text-secondary dark:text-dark-text-secondary'}`}>
                        {day}
                    </div>
                ))}

                {calendarGrid.map(({ day, isCurrentMonth, date }, index) => {
                    // Normalize all dates to UTC midnight for robust, timezone-agnostic comparisons.
                    const dateUTC = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
                    const hDate = hoveredDate ? new Date(hoveredDate) : null;
                    const hDateUTC = hDate ? new Date(Date.UTC(hDate.getFullYear(), hDate.getMonth(), hDate.getDate())) : null;
                    
                    const isDisabled = !isCurrentMonth || (minDate && date < minDate);
                    
                    const isStartDate = sDate && dateUTC.getTime() === sDate.getTime();
                    const isEndDate = eDate && dateUTC.getTime() === eDate.getTime();
                    
                    const effectiveEndDate = eDate || (sDate && hDateUTC && hDateUTC > sDate ? hDateUTC : null);
                    
                    const isWithinRange = sDate && effectiveEndDate && dateUTC > sDate && dateUTC < effectiveEndDate;
                    
                    const isWeekend = date.getDay() === 0 || date.getDay() === 6;

                    let dayButtonClasses = 'w-10 h-10 flex items-center justify-center transition-all duration-150 text-sm font-normal focus:outline-none focus:ring-2 focus:ring-light-text-primary/50 dark:focus:ring-dark-text-primary/50 focus:z-10';

                    if (isStartDate || isEndDate) {
                        dayButtonClasses += ' relative';
                    }

                    if (isDisabled) {
                        dayButtonClasses += ' text-light-text-secondary/30 dark:text-dark-text-secondary/30 cursor-not-allowed rounded-full';
                    } else if (isCurrentMonth) {
                         if (isStartDate || isEndDate) {
                            dayButtonClasses += ' text-light-card-bg dark:text-dark-card-bg bg-light-text-primary dark:bg-dark-text-primary scale-105 shadow-md font-semibold rounded-full';
                         } else if (isWithinRange) {
                             dayButtonClasses += ' bg-light-bg dark:bg-dark-bg rounded-none';
                             dayButtonClasses += isWeekend ? ' text-light-text-primary dark:text-dark-text-primary font-medium' : ' text-light-text-primary dark:text-dark-text-primary';
                         } else {
                            dayButtonClasses += ' rounded-full';
                            dayButtonClasses += isWeekend ? ' text-light-text-primary dark:text-dark-text-primary font-medium' : ' text-light-text-secondary dark:text-dark-text-secondary';
                            dayButtonClasses += ' hover:bg-light-bg dark:hover:bg-dark-bg';
                         }
                    } else {
                        dayButtonClasses += ' text-transparent cursor-default rounded-full'; // Hide days from other months
                    }

                    return (
                        <div 
                            key={index}
                            className={`h-10 w-full flex items-center justify-center
                                ${isWithinRange ? 'bg-light-bg dark:bg-dark-bg' : ''}
                                ${isStartDate && isWithinRange ? 'rounded-l-full' : ''}
                                ${isEndDate && isWithinRange ? 'rounded-r-full' : ''}
                            `}
                            onMouseEnter={() => !isDisabled && setHoveredDate(date)}
                            onMouseLeave={() => setHoveredDate(null)}
                        >
                            <button
                                type="button"
                                disabled={isDisabled || !isCurrentMonth}
                                onClick={() => onDateClick(date)}
                                className={dayButtonClasses}
                                aria-label={`Select date ${date.toDateString()}`}
                            >
                                <span className="relative z-10">{day}</span>
                                {(isStartDate || isEndDate) && (
                                    <motion.div
                                        initial={{ opacity: 0, scale: 0.5 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        className="absolute inset-0 flex items-center justify-center z-0"
                                    >
                                        <ICONS.PlaneIcon className="w-6 h-6 text-light-card-bg/30 dark:text-dark-card-bg/30" />
                                    </motion.div>
                                )}
                            </button>
                        </div>
                    );
                })}
            </div>

            {/* Selected Range Display */}
            <div className="mt-4 text-center text-sm text-light-text-secondary dark:text-dark-text-secondary min-h-[20px]">
                {startDate && !endDate && (
                     <p>Selected: <strong className="text-light-text-primary dark:text-dark-text-primary">{formatDateForDisplay(startDate)}</strong>. Now select an end date.</p>
                )}
                {startDate && endDate && (
                    <p>
                        From <strong className="text-light-text-primary dark:text-dark-text-primary">{formatDateForDisplay(startDate)}</strong> to <strong className="text-light-text-primary dark:text-dark-text-primary">{formatDateForDisplay(endDate)}</strong>
                    </p>
                )}
            </div>
        </div>
    );
};

export default DatePicker;