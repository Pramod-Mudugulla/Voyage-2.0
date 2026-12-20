
import React, { useState, useMemo, useEffect } from 'react';
import { Itinerary, DailyPlan, Event, ActivityCategory, TravelDetail, StayDetail, WeatherForecast, PackingListCategory, TravelPackage, User } from '../types';
import { ICONS, CATEGORY_ICON_MAP, getCurrencySymbol } from '../constants';
import { motion, AnimatePresence } from 'framer-motion';
import Button from './ui/Button';
import Input from './ui/Input';
import { regenerateEvent } from '../services/geminiService';
import * as storageService from '../services/storageService';
import { useToast } from '../contexts/ToastContext';

type ItineraryView = 'itinerary' | 'map' | 'weather' | 'travel_lodging' | 'packing' | 'feedback' | 'budget';

const NavItem: React.FC<{ active: boolean; onClick: () => void; icon: React.ReactElement<React.SVGProps<SVGSVGElement>>; label: string; }> = React.memo(({ active, onClick, icon, label }) => (
    <motion.button
        onClick={onClick}
        className={`flex items-center gap-3 w-full text-left px-3 py-2 rounded-lg transition-all duration-200 text-sm font-semibold ${
            active 
                ? 'bg-accent/10 dark:bg-dark-accent/10 text-accent dark:text-dark-accent border border-accent/20 dark:border-dark-accent/20' 
                : 'text-light-text-secondary dark:text-dark-text-secondary hover:bg-light-bg dark:hover:bg-dark-bg hover:text-light-text-primary dark:hover:text-dark-text-primary'
        }`}
        whileHover={{ x: 2 }}
        whileTap={{ scale: 0.98 }}
    >
        {React.cloneElement(icon, { className: 'w-4 h-4 flex-shrink-0' })}
        <span>{label}</span>
    </motion.button>
));

const Sidebar: React.FC<{
    itinerary: Itinerary;
    activeView: ItineraryView;
    setActiveView: (view: ItineraryView) => void;
    onShare: () => void;
    onPrint: () => void;
    onExportCalendar: () => void;
    copied: boolean;
    onPlanNewTrip: () => void;
    onSaveAsPackage?: () => void;
    userRole: 'traveler' | 'host';
}> = ({ itinerary, activeView, setActiveView, onShare, onPrint, onExportCalendar, copied, onPlanNewTrip, onSaveAsPackage, userRole }) => {

    // Robust destination extraction
    const destinations = itinerary.summary.weatherForecasts && itinerary.summary.weatherForecasts.length > 0
        ? itinerary.summary.weatherForecasts.map(f => f.destination).join(', ')
        : 'Multiple Destinations';

    const duration = itinerary.dailyItinerary.length;
    const currencySymbol = getCurrencySymbol(itinerary.summary.currency);

    const navItems = [
        { id: 'itinerary', icon: <ICONS.ListIcon />, label: 'Itinerary' },
        { id: 'budget', icon: <ICONS.DollarSignIcon />, label: 'Cost Breakdown' },
        { id: 'packing', icon: <ICONS.SuitcaseIcon />, label: 'Packing List' },
        { id: 'map', icon: <ICONS.MapIcon />, label: 'Map View' },
        { id: 'weather', icon: <ICONS.CloudIcon />, label: 'Weather' },
        { id: 'travel_lodging', icon: <ICONS.TicketIcon />, label: 'Travel & Lodging' },
        { id: 'feedback', icon: <ICONS.MessageSquareIcon />, label: 'Feedback' },
    ] as const;

    return (
        <div className="bg-light-card-bg dark:bg-dark-card-bg rounded-2xl border-2 border-light-text-primary dark:border-dark-text-primary shadow-[8px_8px_0px_#1E293B] dark:shadow-[8px_8px_0px_#F0F8FF] overflow-hidden sticky top-24">
            {/* Header / Summary Section */}
            <div className="p-5 bg-light-bg/50 dark:bg-dark-bg/50 border-b-2 border-light-text-primary/10 dark:border-dark-text-primary/10">
                <h3 className="font-extrabold text-xl text-light-text-primary dark:text-dark-text-primary leading-tight mb-1">
                    {itinerary.tripTitle}
                </h3>
                <p className="text-xs font-bold text-light-text-secondary dark:text-dark-text-secondary uppercase tracking-wide mb-4">
                    {destinations}
                </p>
                
                <div className="grid grid-cols-3 gap-2 text-center">
                    <div className="bg-light-card-bg dark:bg-dark-card-bg p-2 rounded-lg border border-light-text-primary/10 dark:border-dark-text-primary/10 shadow-sm">
                        <p className="text-[10px] font-bold text-light-text-secondary/70 dark:text-dark-text-secondary/70 uppercase">Total</p>
                        <p className="text-sm font-black text-accent dark:text-dark-accent">{currencySymbol}{itinerary.summary.totalEstimatedCost.toLocaleString()}</p>
                    </div>
                    <div className="bg-light-card-bg dark:bg-dark-card-bg p-2 rounded-lg border border-light-text-primary/10 dark:border-dark-text-primary/10 shadow-sm">
                         <p className="text-[10px] font-bold text-light-text-secondary/70 dark:text-dark-text-secondary/70 uppercase">Days</p>
                        <p className="text-sm font-bold text-light-text-primary dark:text-dark-text-primary">{duration}</p>
                    </div>
                    <div className="bg-light-card-bg dark:bg-dark-card-bg p-2 rounded-lg border border-light-text-primary/10 dark:border-dark-text-primary/10 shadow-sm">
                         <p className="text-[10px] font-bold text-light-text-secondary/70 dark:text-dark-text-secondary/70 uppercase">Guests</p>
                        <p className="text-sm font-bold text-light-text-primary dark:text-dark-text-primary">{itinerary.people}</p>
                    </div>
                </div>
            </div>

            {/* Navigation */}
            <div className="p-3">
                <p className="px-3 text-[10px] font-bold text-light-text-secondary/50 dark:text-dark-text-secondary/50 uppercase tracking-widest mb-2 mt-1">Trip Details</p>
                <nav className="space-y-1">
                    {navItems.map(item => (
                        <NavItem 
                            key={item.id} 
                            active={activeView === item.id} 
                            onClick={() => setActiveView(item.id)} 
                            icon={item.icon} 
                            label={item.label} 
                        />
                    ))}
                </nav>
            </div>

            {/* Actions Footer */}
            <div className="p-4 bg-light-bg/30 dark:bg-dark-bg/30 border-t-2 border-light-text-primary/10 dark:border-dark-text-primary/10 space-y-3">
                <div className="grid grid-cols-2 gap-2">
                     <Button onClick={onShare} variant="secondary" size="sm" className="w-full justify-center">
                        {copied ? <ICONS.CheckIcon className="w-4 h-4 mr-1" /> : <ICONS.ShareIcon className="w-4 h-4 mr-1" />}
                        <span>{copied ? 'Copied' : 'Share'}</span>
                    </Button>
                    <Button onClick={onPrint} variant="secondary" size="sm" className="w-full justify-center">
                        <ICONS.PrintIcon className="w-4 h-4 mr-1" />
                        <span>Print</span>
                    </Button>
                </div>
                <Button onClick={onExportCalendar} variant="secondary" size="sm" className="w-full justify-center">
                    <ICONS.CalendarIcon className="w-4 h-4 mr-1" />
                    <span>Export Calendar (.ics)</span>
                </Button>
                
                <div className="pt-2 border-t border-light-text-primary/5 dark:border-dark-text-primary/5 space-y-2">
                    <Button onClick={onPlanNewTrip} variant="outline" size="sm" className="w-full justify-center">
                        Plan New Trip
                    </Button>
                    {userRole === 'host' && onSaveAsPackage && (
                         <Button onClick={onSaveAsPackage} size="sm" className="w-full justify-center">
                            Save as Package
                        </Button>
                    )}
                </div>
            </div>
        </div>
    );
};

interface EditedState extends Event {
    date: string;
}

const ActivityCard: React.FC<{ 
    event: Event;
    date: string;
    currencySymbol: string; 
    isCompact: boolean; 
    totalTravelCost?: number; 
    totalLodgingCost?: number; 
    peopleCount?: number; 
    isEditing: boolean;
    onStartEdit: () => void;
    onCancelEdit: () => void;
    onSaveEdit: (instruction: string, newDate?: string) => void;
    isUpdating: boolean;
    updateError: string | null;
    isFirst: boolean;
    isLast: boolean;
}> = React.memo(({ 
    event, date, currencySymbol, isCompact, totalTravelCost, totalLodgingCost, peopleCount = 1,
    isEditing, onStartEdit, onCancelEdit, onSaveEdit, isUpdating, updateError, isFirst, isLast 
}) => {
    const [editedState, setEditedState] = useState<EditedState | null>(null);
    
    useEffect(() => {
        if (isEditing) {
            setEditedState({ ...event, date });
        } else {
            setEditedState(null);
        }
    }, [isEditing, event, date]);
    
    const handleStateChange = (field: string, value: any) => {
        if (!editedState) return;

        setEditedState(prevState => {
            if (!prevState) return null;
            const newState = { ...prevState };
            
            const keys = field.split('.');
            let currentLevel: any = newState;
            for (let i = 0; i < keys.length - 1; i++) {
                currentLevel = currentLevel[keys[i]];
            }
            currentLevel[keys[keys.length - 1]] = value;
            
            return newState;
        });
    };

    const handleSaveClick = () => {
        if (!editedState) return;
        
        const changes: string[] = [];
        if (editedState.title !== event.title) changes.push(`set title to "${editedState.title}"`);
        if (editedState.startTime !== event.startTime) changes.push(`set start time to "${editedState.startTime}"`);
        if (editedState.endTime !== event.endTime) changes.push(`set end time to "${editedState.endTime || 'none'}"`);
        if (editedState.location.name !== event.location.name) changes.push(`change location to "${editedState.location.name}"`);
        if (editedState.description !== event.description) changes.push(`update description to "${editedState.description}"`);
        if (Number(editedState.estimatedCost) !== event.estimatedCost) changes.push(`update estimated cost per person to ${editedState.estimatedCost}`);
        
        let instruction = "Update the event as specified.";
        if (changes.length > 0) {
            instruction = `Update the event: ${changes.join(', ')}.`;
        }

        const newDate = editedState.date !== date ? editedState.date : undefined;
        if (newDate) {
            instruction += ` Also, move it to the new date ${newDate}.`
        }
        
        onSaveEdit(instruction, newDate);
    };


    const isTravelEvent = event.category === ActivityCategory.Travel && totalTravelCost !== undefined;
    const isLodgingEvent = event.category === ActivityCategory.Lodging && totalLodgingCost !== undefined;
    
    const hasGroupCost = isTravelEvent || isLodgingEvent;
    const totalGroupCost = isTravelEvent ? totalTravelCost : totalLodgingCost;

    const perPersonCost = (hasGroupCost && totalGroupCost !== undefined && peopleCount > 0) 
        ? totalGroupCost / peopleCount 
        : event.estimatedCost;
        
    const IconComponent = CATEGORY_ICON_MAP[event.category] || ICONS.MapPinIcon;

    return (
        <div className="flex gap-4 relative">
            {/* Timeline - Fixed Width w-32 for perfect alignment and text handling */}
            <div className="flex flex-col items-center w-32 flex-shrink-0 relative">
                
                {/* Top Connection Line: Connects top of card to circle center (56px down) */}
                {!isFirst && (
                    <div className="absolute top-0 h-[56px] left-1/2 w-0.5 -translate-x-1/2 bg-light-divider dark:bg-dark-divider z-0" />
                )}
                
                {/* Bottom Connection Line: Connects circle center to bottom of card */}
                {!isLast && (
                    <div className="absolute top-[56px] bottom-0 left-1/2 w-0.5 -translate-x-1/2 bg-light-divider dark:bg-dark-divider z-0" />
                )}

                {/* Timestamp Pill - High z-index to mask line */}
                <div className="relative z-10 mb-2">
                    <span className="inline-block text-xs font-bold text-light-text-secondary dark:text-dark-text-secondary bg-light-card-bg dark:bg-dark-card-bg px-3 py-1 rounded-full border border-light-divider dark:border-dark-divider shadow-sm whitespace-nowrap">
                        {event.startTime}{event.endTime && ` - ${event.endTime}`}
                    </span>
                </div>

                {/* Icon Circle - High z-index */}
                <div className="relative z-10 w-12 h-12 flex items-center justify-center bg-light-card-bg dark:bg-dark-card-bg rounded-full border-2 border-light-text-primary dark:border-dark-text-primary shadow-sm">
                    <IconComponent className="w-6 h-6 text-accent dark:text-dark-accent" />
                </div>
            </div>

            {/* Content */}
            <div className="flex-1 pb-10 pt-1 relative">
                {!isEditing && (
                    <button
                        onClick={onStartEdit}
                        className="absolute top-0 right-0 p-1.5 text-light-text-secondary dark:text-dark-text-secondary hover:text-light-text-primary dark:hover:text-dark-text-primary rounded-full transition-colors bg-light-card-bg/50 dark:bg-dark-card-bg/50 hover:bg-light-bg dark:hover:bg-dark-bg no-print"
                        aria-label="Edit event"
                    >
                        <ICONS.EditIcon className="w-4 h-4" />
                    </button>
                )}
                <h4 className="font-bold text-lg text-light-text-primary dark:text-dark-text-primary flex items-center gap-2 flex-wrap">
                    <span>{event.title}</span>
                    {event.isUnderrated && (
                        <span className="bg-amber-500/20 text-amber-600 dark:text-amber-400 text-xs font-semibold px-2.5 py-1 rounded-full flex items-center gap-1.5 border-2 border-amber-600/50 dark:border-amber-400/50">
                            <ICONS.GemIcon className="w-3.5 h-3.5" />
                            Hidden Gem
                        </span>
                    )}
                </h4>
                <div className="text-sm mt-1 flex flex-wrap gap-x-4 gap-y-1 text-light-text-secondary/90 dark:text-dark-text-secondary/80">
                    <a href={`https://www.google.com/maps?q=${event.location.latitude},${event.location.longitude}(${encodeURIComponent(event.location.name)})`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 hover:text-light-text-primary dark:hover:text-dark-text-primary">
                        <ICONS.MapPinIcon className="w-4 h-4"/> {event.location.name}
                    </a>
                </div>
                <AnimatePresence>
                    {!isCompact && !isEditing && (
                         <motion.p 
                            initial={{ opacity: 0, height: 0, marginTop: 0 }}
                            animate={{ opacity: 1, height: 'auto', marginTop: '0.5rem' }}
                            exit={{ opacity: 0, height: 0, marginTop: 0 }}
                            transition={{ duration: 0.3 }}
                            className="text-light-text-secondary dark:text-dark-text-secondary text-base"
                         >
                            {event.description}
                        </motion.p>
                    )}
                </AnimatePresence>
                <AnimatePresence>
                    {isEditing && editedState && (
                        <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: 10 }}
                            className="mt-4 space-y-3 bg-light-bg dark:bg-dark-bg p-3 rounded-lg border-2 border-light-text-primary/50 dark:border-dark-text-primary/50 no-print"
                        >
                             <Input label="Title" value={editedState.title} onChange={(e) => handleStateChange('title', e.target.value)} disabled={isUpdating} autoFocus />
                             <Input label="Date" type="date" value={editedState.date} onChange={(e) => handleStateChange('date', e.target.value)} disabled={isUpdating} />
                             <div className="grid grid-cols-2 gap-2">
                                <Input label="Start Time" type="time" value={editedState.startTime} onChange={(e) => handleStateChange('startTime', e.target.value)} disabled={isUpdating} />
                                <Input label="End Time (optional)" type="time" value={editedState.endTime || ''} onChange={(e) => handleStateChange('endTime', e.target.value)} disabled={isUpdating} />
                             </div>
                             <Input label="Location" value={editedState.location.name} onChange={(e) => handleStateChange('location.name', e.target.value)} disabled={isUpdating} />
                             <Input label="Est. Cost (per person)" type="number" value={editedState.estimatedCost} onChange={(e) => handleStateChange('estimatedCost', Number(e.target.value))} disabled={isUpdating} />
                             <div>
                                <label className="block text-sm font-medium text-light-text-secondary dark:text-dark-text-secondary mb-2">Description</label>
                                <textarea
                                    className="w-full bg-light-card-bg dark:bg-dark-card-bg border-2 border-light-text-primary dark:border-dark-text-primary rounded-xl px-4 py-3 text-light-text-primary dark:text-dark-text-primary placeholder-light-text-secondary/80 dark:placeholder-dark-text-secondary/60 focus:outline-none focus:ring-2 focus:ring-accent dark:focus:ring-dark-accent focus:border-transparent transition-colors text-sm min-h-[80px] shadow-[2px_2px_0px_#1E293B] dark:shadow-[2px_2px_0px_#94A3B8]"
                                    value={editedState.description}
                                    onChange={(e) => handleStateChange('description', e.target.value)}
                                    disabled={isUpdating}
                                />
                             </div>

                            {updateError && <p className="text-red-500 text-xs">{updateError}</p>}
                            <div className="flex justify-end gap-2 pt-2">
                                <Button variant="outline" size="sm" onClick={onCancelEdit} disabled={isUpdating}>Cancel</Button>
                                <Button size="sm" onClick={handleSaveClick} disabled={isUpdating}>
                                    {isUpdating ? 'Updating...' : 'Save Changes'}
                                </Button>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
                <div className="mt-2 text-base font-semibold text-light-text-primary dark:text-dark-text-primary">
                    ~{currencySymbol}{perPersonCost.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                    <span className="text-sm font-normal text-light-text-secondary dark:text-dark-text-secondary"> / person</span>
                    {(hasGroupCost && totalGroupCost !== undefined && peopleCount > 1) && (
                        <span className="text-sm font-normal text-light-text-secondary dark:text-dark-text-secondary">
                            {' '}({currencySymbol}{totalGroupCost.toLocaleString()} total for {peopleCount} people)
                        </span>
                    )}
                </div>
                {event.bookingLink && <a href={event.bookingLink} target="_blank" rel="noopener noreferrer" className="inline-block mt-2 text-sm text-accent dark:text-dark-accent hover:underline font-bold">Book Now &rarr;</a>}
            </div>
        </div>
    );
});

const DayPlanCard: React.FC<{ 
    plan: DailyPlan;
    date: string;
    currencySymbol: string; 
    isCompact: boolean; 
    travelEventMap: Map<Event, TravelDetail>; 
    stayEventMap: Map<Event, StayDetail>; 
    peopleCount: number; 
    dayIndex: number;
    editingEventId: { dayIndex: number; eventIndex: number } | null;
    isUpdating: boolean;
    updateError: string | null;
    onStartEdit: (dayIndex: number, eventIndex: number) => void;
    onCancelEdit: () => void;
    onSaveEdit: (instruction: string, newDate?: string) => void;
}> = React.memo(({ plan, date, currencySymbol, isCompact, travelEventMap, stayEventMap, peopleCount, dayIndex, editingEventId, isUpdating, updateError, onStartEdit, onCancelEdit, onSaveEdit }) => {
     return (
        <motion.div 
            layout
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: 'easeOut' }}
            className="bg-light-card-bg dark:bg-dark-card-bg rounded-2xl p-5 sm:p-8 border-2 border-light-text-primary dark:border-dark-text-primary shadow-[4px_4px_0px_#1E293B] dark:shadow-[4px_4px_0px_#F0F8FF]"
        >
            <div className="border-b-2 border-light-text-primary/20 dark:border-dark-text-primary/20 pb-4 mb-4">
                <p className="text-base font-semibold text-light-text-primary dark:text-dark-text-primary">{new Date(plan.date + 'T00:00:00Z').toLocaleDateString('en-US', { weekday: 'long', timeZone: 'UTC' })} &bull; {new Date(plan.date + 'T00:00:00Z').toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })}</p>
                <h3 className="text-3xl font-extrabold text-light-text-primary dark:text-dark-text-primary mt-1">Day {plan.day}</h3>
                <p className="text-light-text-secondary dark:text-dark-text-secondary mt-1">{plan.dailySummary}</p>
            </div>
             <div className="relative">
                {/* Timeline container - lines are now handled internally by ActivityCard for better control */}
                <div className="space-y-0">
                    {plan.events.map((event, eventIndex) => {
                        const travelDetail = travelEventMap.get(event);
                        const stayDetail = stayEventMap.get(event);
                        const isEditingThis = editingEventId?.dayIndex === dayIndex && editingEventId?.eventIndex === eventIndex;
                        return <ActivityCard 
                                    key={eventIndex} 
                                    event={event} 
                                    date={date}
                                    currencySymbol={currencySymbol} 
                                    isCompact={isCompact} 
                                    totalTravelCost={travelDetail?.cost}
                                    totalLodgingCost={stayDetail?.cost}
                                    peopleCount={peopleCount}
                                    isEditing={isEditingThis}
                                    onStartEdit={() => onStartEdit(dayIndex, eventIndex)}
                                    onCancelEdit={onCancelEdit}
                                    onSaveEdit={onSaveEdit}
                                    isUpdating={isUpdating && isEditingThis}
                                    updateError={isEditingThis ? updateError : null}
                                    isFirst={eventIndex === 0}
                                    isLast={eventIndex === plan.events.length - 1}
                                />;
                        }
                    )}
                </div>
            </div>
        </motion.div>
    );
});

const ItineraryView: React.FC<{ 
    dailyItinerary: DailyPlan[]; 
    currencySymbol: string; 
    isCompact: boolean; 
    travelEventMap: Map<Event, TravelDetail>; 
    stayEventMap: Map<Event, StayDetail>; 
    peopleCount: number;
    editingEventId: { dayIndex: number; eventIndex: number } | null;
    isUpdating: boolean;
    updateError: string | null;
    onStartEdit: (dayIndex: number, eventIndex: number) => void;
    onCancelEdit: () => void;
    onSaveEdit: (instruction: string, newDate?: string) => void;
}> = ({ dailyItinerary, currencySymbol, isCompact, travelEventMap, stayEventMap, peopleCount, editingEventId, isUpdating, updateError, onStartEdit, onCancelEdit, onSaveEdit }) => (
    <div className="p-4 sm:p-6 space-y-6">
        <AnimatePresence>
            {dailyItinerary.map((plan, dayIndex) => (
                <DayPlanCard 
                    key={plan.day} 
                    plan={plan}
                    date={plan.date}
                    currencySymbol={currencySymbol} 
                    isCompact={isCompact}
                    travelEventMap={travelEventMap}
                    stayEventMap={stayEventMap}
                    peopleCount={peopleCount}
                    dayIndex={dayIndex}
                    editingEventId={editingEventId}
                    isUpdating={isUpdating}
                    updateError={updateError}
                    onStartEdit={onStartEdit}
                    onCancelEdit={onCancelEdit}
                    onSaveEdit={onSaveEdit}
                />
            ))}
        </AnimatePresence>
    </div>
);

const GenericViewWrapper: React.FC<{title: string, children: React.ReactNode}> = ({ title, children }) => (
    <div className="p-4 sm:p-6">
        <h2 className="text-4xl font-extrabold mb-6 text-light-text-primary dark:text-dark-text-primary">{title}</h2>
        {children}
    </div>
);


const TravelAndStayView: React.FC<{ travel: TravelDetail[], stay: StayDetail[], currencySymbol: string }> = ({ travel, stay, currencySymbol }) => (
    <GenericViewWrapper title="Travel & Lodging Details">
        <div className="space-y-8">
            <div>
                <h3 className="text-2xl font-bold flex items-center gap-3 text-light-text-primary dark:text-dark-text-primary"><ICONS.TicketIcon/> Travel</h3>
                <div className="mt-4 space-y-4">
                    {travel.map((item, i) => (
                        <div key={i} className="bg-light-bg dark:bg-dark-bg p-4 rounded-lg border-2 border-light-text-primary dark:border-dark-text-primary">
                            <p className="font-bold text-lg text-light-text-primary dark:text-dark-text-primary">{item.type}</p>
                            <p className="text-light-text-secondary dark:text-dark-text-secondary mt-1">{item.details}</p>
                            <p className="text-sm text-light-text-secondary/90 dark:text-dark-text-secondary/80 mt-2">Estimated Cost: {currencySymbol}{item.cost}</p>
                            <a href={item.bookingLink} target="_blank" rel="noopener noreferrer" className="inline-block mt-3 text-sm text-accent dark:text-dark-accent hover:underline font-bold">Book Now &rarr;</a>
                        </div>
                    ))}
                </div>
            </div>
            <div>
                <h3 className="text-2xl font-bold flex items-center gap-3 text-light-text-primary dark:text-dark-text-primary"><ICONS.BedDoubleIcon/> Lodging</h3>
                 <div className="mt-4 space-y-4">
                    {stay.map((item, i) => (
                        <div key={i} className="bg-light-bg dark:bg-dark-bg p-4 rounded-lg border-2 border-light-text-primary dark:border-dark-text-primary">
                            <p className="font-bold text-lg text-light-text-primary dark:text-dark-text-primary">{item.name}</p>
                            <p className="text-light-text-secondary dark:text-dark-text-secondary mt-1">{item.details}</p>
                            <p className="text-sm text-light-text-secondary/90 dark:text-dark-text-secondary/80 mt-2">Estimated Cost: {currencySymbol}{item.cost}</p>
                            <a href={item.bookingLink} target="_blank" rel="noopener noreferrer" className="inline-block mt-3 text-sm text-accent dark:text-dark-accent hover:underline font-bold">Book Now &rarr;</a>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    </GenericViewWrapper>
);

const MapView: React.FC<{ dailyItinerary: DailyPlan[] }> = ({ dailyItinerary }) => {
    const allLocations = useMemo(() => {
        const locations = dailyItinerary.flatMap(day => day.events.map(event => event.location));
        return Array.from(new Map(locations.map(loc => [`${loc.latitude},${loc.longitude}`, loc])).values());
    }, [dailyItinerary]);
    const googleMapsUrl = useMemo(() => {
        if (allLocations.length === 0) return '#';
        if (allLocations.length === 1) {
            const { latitude, longitude, name } = allLocations[0];
            return `https://www.google.com/maps?q=${latitude},${longitude}(${encodeURIComponent(name)})`;
        }
        const waypoints = allLocations.map(loc => `${loc.latitude},${loc.longitude}`).join('/');
        return `https://www.google.com/maps/dir/${waypoints}`;
    }, [allLocations]);

    const isDisabled = allLocations.length === 0;
    const osmEmbedUrl = useMemo(() => {
        if (allLocations.length === 0) return null;
        const lats = allLocations.map(l => l.latitude);
        const lons = allLocations.map(l => l.longitude);
        const minLat = Math.min(...lats);
        const maxLat = Math.max(...lats);
        const minLon = Math.min(...lons);
        const maxLon = Math.max(...lons);
        const latPad = Math.max((maxLat - minLat) * 0.25, 0.02);
        const lonPad = Math.max((maxLon - minLon) * 0.25, 0.02);
        const bbox = `${(minLon - lonPad).toFixed(5)},${(minLat - latPad).toFixed(5)},${(maxLon + lonPad).toFixed(5)},${(maxLat + latPad).toFixed(5)}`;
        const centerLat = ((minLat + maxLat) / 2).toFixed(5);
        const centerLon = ((minLon + maxLon) / 2).toFixed(5);
        return `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${centerLat},${centerLon}`;
    }, [allLocations]);

    return (
        <GenericViewWrapper title="Map Overview">
            <div className="space-y-4">
                {osmEmbedUrl && (
                    <div className="overflow-hidden rounded-xl border-2 border-light-text-primary dark:border-dark-text-primary bg-light-bg dark:bg-dark-bg">
                        <iframe
                            title="Interactive OpenStreetMap"
                            src={osmEmbedUrl}
                            className="w-full h-72 sm:h-80 border-0"
                            loading="lazy"
                            referrerPolicy="no-referrer-when-downgrade"
                        />
                        <div className="px-3 py-1.5 text-[11px] text-light-text-secondary dark:text-dark-text-secondary flex justify-between items-center border-t border-light-divider dark:border-dark-divider">
                            <span>Free interactive map powered by OpenStreetMap</span>
                            <a
                                href={`https://www.openstreetmap.org/#map=12/${allLocations[0].latitude}/${allLocations[0].longitude}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="font-semibold text-accent dark:text-dark-accent hover:underline"
                            >
                                View larger map
                            </a>
                        </div>
                    </div>
                )}
                {isDisabled ?
                    <Button as="button" disabled className="w-full">
                        Open Route in Google Maps
                    </Button>
                    :
                    <Button as="a" href={googleMapsUrl} target="_blank" rel="noopener noreferrer" className="w-full">
                        Open Route in Google Maps
                    </Button>
                }
                <div className="bg-light-bg dark:bg-dark-bg border-2 border-light-text-primary dark:border-dark-text-primary rounded-lg p-4">
                 {allLocations.length > 0 ? (
                    <ul className="space-y-3">
                        {allLocations.map((loc, i) => (
                            <li key={i}>
                                <a href={`https://www.google.com/maps?q=${loc.latitude},${loc.longitude}(${encodeURIComponent(loc.name)})`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 p-3 bg-light-card-bg dark:bg-dark-card-bg rounded-md hover:bg-light-divider/60 dark:hover:bg-dark-divider transition-colors border-2 border-light-text-primary/50 dark:border-dark-text-primary/50">
                                    <ICONS.MapPinIcon className="text-light-text-primary dark:text-dark-text-primary flex-shrink-0"/>
                                    <span className="font-semibold text-light-text-primary dark:text-dark-text-primary flex-grow truncate">{loc.name}</span>
                                </a>
                            </li>
                        ))}
                    </ul>
                 ) : (
                    <p className="text-light-text-secondary dark:text-dark-text-secondary text-center py-8">No locations to display.</p>
                 )}
             </div>
            </div>
        </GenericViewWrapper>
    );
};

const WeatherView: React.FC<{ forecasts: WeatherForecast[] }> = ({ forecasts }) => (
    <GenericViewWrapper title="Weather Forecast">
        {forecasts.map(forecast => (
            <div key={forecast.destination} className="mb-6">
                <h3 className="text-xl font-semibold text-light-text-primary dark:text-dark-text-primary mb-3">{forecast.destination}</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {forecast.daily.map(day => (
                        <div key={day.date} className="bg-light-bg dark:bg-dark-bg border-2 border-light-text-primary dark:border-dark-text-primary p-4 rounded-lg">
                            <p className="font-bold text-light-text-primary dark:text-dark-text-primary">{new Date(day.date + 'T00:00:00Z').toLocaleDateString('en-US', { weekday: 'short', timeZone: 'UTC' })}</p>
                            <p className="text-sm text-light-text-secondary dark:text-dark-text-secondary">{new Date(day.date + 'T00:00:00Z').toLocaleDateString('en-US', { day: 'numeric', month: 'short', timeZone: 'UTC' })}</p>
                            <p className="font-semibold text-light-text-primary dark:text-dark-text-primary mt-2">{day.condition}</p>
                            <div className="flex items-baseline justify-between mt-2 text-sm">
                                <span>{day.lowTemp}°C / {day.highTemp}°C</span>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        ))}
    </GenericViewWrapper>
);

const PackingListView: React.FC<{ packingList: PackingListCategory[] }> = ({ packingList }) => {
    const [checkedItems, setCheckedItems] = useState<Set<string>>(new Set());
    const handleToggleItem = (item: string) => {
        setCheckedItems(prev => {
            const newSet = new Set(prev);
            if (newSet.has(item)) newSet.delete(item); else newSet.add(item);
            return newSet;
        });
    };

    return (
        <GenericViewWrapper title="Suggested Packing List">
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {packingList.map(category => (
                <div key={category.category} className="bg-light-bg dark:bg-dark-bg p-5 rounded-lg border-2 border-light-text-primary dark:border-dark-text-primary">
                    <h3 className="text-lg font-semibold text-light-text-primary dark:text-dark-text-primary mb-3">{category.category}</h3>
                    <ul className="space-y-2">
                        {category.items.map(item => (
                            <li key={item}>
                                <label className="flex items-center gap-3 cursor-pointer group">
                                    <input type="checkbox" checked={checkedItems.has(item)} onChange={() => handleToggleItem(item)}
                                        className="h-5 w-5 rounded bg-light-card-bg dark:bg-dark-card-bg border-2 border-light-text-primary dark:border-dark-text-primary text-accent dark:text-dark-accent focus:ring-accent dark:focus:ring-dark-accent cursor-pointer" />
                                    <span className={`transition-colors ${checkedItems.has(item) ? 'line-through text-light-text-secondary/60 dark:text-dark-text-secondary/60' : 'text-light-text-secondary dark:text-dark-text-secondary group-hover:text-light-text-primary dark:group-hover:text-dark-text-primary'}`}>
                                        {item}
                                    </span>
                                </label>
                            </li>
                        ))}
                    </ul>
                </div>
            ))}
            </div>
        </GenericViewWrapper>
    );
};

const FeedbackView: React.FC<{ itinerary: Itinerary; onUpdateTrip: (updatedTrip: Itinerary) => void; }> = ({ itinerary, onUpdateTrip }) => (
    <GenericViewWrapper title="Feedback & Notes">
        <p className="text-light-text-secondary dark:text-dark-text-secondary">Feedback functionality is coming soon. Use this space to plan your next steps!</p>
    </GenericViewWrapper>
);

const ProgressBar: React.FC<{ value: number; max: number; colorClass: string }> = ({ value, max, colorClass }) => {
    const percentage = max > 0 ? (value / max) * 100 : 0;
    return (
        <div className="w-full bg-light-divider dark:bg-dark-divider rounded-full h-3.5 border-2 border-light-text-primary dark:border-dark-text-primary p-0.5">
            <motion.div
                className={`h-full rounded-full ${colorClass}`}
                initial={{ width: 0 }}
                animate={{ width: `${percentage}%` }}
                transition={{ duration: 0.8, ease: "easeOut" }}
            />
        </div>
    );
};

const CategoryCostItem: React.FC<{
    icon: React.ReactElement<{ className?: string }>;
    label: string;
    cost: number;
    totalCost: number;
    currencySymbol: string;
    colorClass: string;
}> = ({ icon, label, cost, totalCost, currencySymbol, colorClass }) => {
    const percentage = totalCost > 0 ? ((cost / totalCost) * 100).toFixed(1) : "0.0";
    return (
        <div className="bg-light-bg dark:bg-dark-bg p-5 rounded-lg border-2 border-light-text-primary dark:border-dark-text-primary">
            <div className="flex justify-between items-center mb-2">
                <div className="flex items-center gap-3">
                    {React.cloneElement(icon, { className: "w-6 h-6 text-light-text-secondary dark:text-dark-text-secondary" })}
                    <span className="font-semibold text-light-text-primary dark:text-dark-text-primary">{label}</span>
                </div>
                <div className="text-right">
                    <p className="font-bold text-light-text-primary dark:text-dark-text-primary">{currencySymbol}{cost.toLocaleString()}</p>
                    <p className="text-xs text-light-text-secondary dark:text-dark-text-secondary">{percentage}% of total</p>
                </div>
            </div>
            <ProgressBar value={cost} max={totalCost} colorClass={colorClass} />
        </div>
    );
};


const BudgetTrackerView: React.FC<{
    categoryCosts: Record<string, number>;
    totalEstimatedCost: number;
    currencySymbol: string;
}> = ({ categoryCosts, totalEstimatedCost, currencySymbol }) => {
    const categories = [
        { key: 'Travel', icon: <ICONS.PlaneIcon />, color: 'bg-blue-500' },
        { key: 'Lodging', icon: <ICONS.BedDoubleIcon />, color: 'bg-purple-500' },
        { key: 'Dining', icon: <ICONS.UtensilsIcon />, color: 'bg-orange-500' },
        { key: 'Activity', icon: <ICONS.SparklesIcon />, color: 'bg-green-500' },
        { key: 'Other', icon: <ICONS.MapPinIcon />, color: 'bg-gray-500' },
    ];

    const sortedCategories = categories
        .map(cat => ({ ...cat, cost: categoryCosts[cat.key] || 0 }))
        .filter(cat => cat.cost > 0)
        .sort((a, b) => b.cost - a.cost);

    return (
        <GenericViewWrapper title="Cost Breakdown">
            <div className="space-y-6">
                <div className="bg-light-bg dark:bg-dark-bg p-4 rounded-lg border-2 border-light-text-primary dark:border-dark-text-primary text-center">
                    <p className="text-sm text-light-text-secondary dark:text-dark-text-secondary">Total Estimated Cost</p>
                    <p className="text-5xl font-extrabold text-light-text-primary dark:text-dark-text-primary mt-1">
                        {currencySymbol}{totalEstimatedCost.toLocaleString()}
                    </p>
                </div>
                <div className="space-y-4">
                    <h3 className="text-xl font-bold text-light-text-primary dark:text-dark-text-primary">Spending by Category</h3>
                    {sortedCategories.length > 0 ? (
                        sortedCategories.map(cat => (
                            <CategoryCostItem
                                key={cat.key}
                                icon={cat.icon}
                                label={cat.key}
                                cost={cat.cost}
                                totalCost={totalEstimatedCost}
                                currencySymbol={currencySymbol}
                                colorClass={cat.color}
                            />
                        ))
                    ) : (
                        <p className="text-light-text-secondary dark:text-dark-text-secondary">No cost details available to display.</p>
                    )}
                </div>
            </div>
        </GenericViewWrapper>
    );
};

// --- Publish Modal for Hosts ---
const PublishPackageModal: React.FC<{ 
    isOpen: boolean; 
    onClose: () => void; 
    onPublish: (data: { price: number; coverImage: string; published: boolean }) => void; 
    itinerary: Itinerary;
}> = ({ isOpen, onClose, onPublish, itinerary }) => {
    const [price, setPrice] = useState(itinerary.summary.totalEstimatedCost);
    const [coverImage, setCoverImage] = useState(`https://api.dicebear.com/8.x/shapes/svg?seed=${itinerary.tripTitle}`);
    const [isPublished, setIsPublished] = useState(true);

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4" onClick={onClose}>
            <div className="bg-light-card-bg dark:bg-dark-card-bg rounded-2xl p-6 w-full max-w-md relative border-2 border-light-text-primary dark:border-dark-text-primary shadow-[8px_8px_0px_#1E293B] dark:shadow-[8px_8px_0px_#F0F8FF]" onClick={e => e.stopPropagation()}>
                <button onClick={onClose} className="absolute top-4 right-4 p-1 text-light-text-secondary dark:text-dark-text-secondary hover:text-light-text-primary dark:hover:text-dark-text-primary">
                    <ICONS.XIcon className="w-5 h-5" />
                </button>

                <h2 className="text-2xl font-bold text-light-text-primary dark:text-dark-text-primary mb-6">Save as Package</h2>
                
                <div className="space-y-5">
                     <Input 
                        label="Set Price" 
                        type="number" 
                        value={price} 
                        onChange={e => setPrice(Number(e.target.value))} 
                    />
                    
                    <Input 
                        label="Cover Image URL" 
                        value={coverImage} 
                        onChange={e => setCoverImage(e.target.value)} 
                        placeholder="https://..."
                    />

                    <label className="flex items-center gap-3 cursor-pointer p-3 rounded-lg border-2 border-light-divider dark:border-dark-divider hover:bg-light-bg dark:hover:bg-dark-bg transition-colors">
                        <input 
                            type="checkbox" 
                            checked={isPublished} 
                            onChange={e => setIsPublished(e.target.checked)} 
                            className="w-5 h-5 accent-accent rounded"
                        />
                        <span className="font-bold text-light-text-primary dark:text-dark-text-primary">Publish Immediately</span>
                    </label>

                    <div className="pt-4 flex justify-end gap-3">
                        <Button variant="outline" onClick={onClose}>Cancel</Button>
                        <Button onClick={() => onPublish({ price, coverImage, published: isPublished })}>
                            Save Package
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
};

// --- Main Component ---

const ItineraryDisplay: React.FC<{ 
    itinerary: Itinerary; 
    onPlanNewTrip: () => void; 
    onUpdateTrip: (i: Itinerary) => void; 
    user: User;
    onSaveAsPackage?: (pkg: Partial<TravelPackage>) => void;
}> = ({ itinerary, onPlanNewTrip, onUpdateTrip, user, onSaveAsPackage }) => {
    const [activeView, setActiveView] = useState<ItineraryView>('itinerary');
    const [isCopied, setIsCopied] = useState(false);
    const [editingEventId, setEditingEventId] = useState<{ dayIndex: number; eventIndex: number } | null>(null);
    const [isUpdating, setIsUpdating] = useState(false);
    const [updateError, setUpdateError] = useState<string | null>(null);
    const [isPublishModalOpen, setIsPublishModalOpen] = useState(false);
    const { addToast } = useToast();

    const handleShare = async () => {
        const shareData = {
            title: `Trip to ${itinerary.summary.weatherForecasts?.[0]?.destination || 'Unknown'}`,
            text: `Check out my trip: ${itinerary.tripTitle}`,
            url: window.location.href,
        };
        try {
            if (navigator.share) {
                await navigator.share(shareData);
            } else {
                await navigator.clipboard.writeText(window.location.href);
                setIsCopied(true);
                setTimeout(() => setIsCopied(false), 2000);
            }
        } catch (err) {
            console.error(err);
        }
    };

    const handlePrint = () => {
        window.print();
    };

    const handleExportCalendar = async () => {
        try {
            await storageService.exportTripIcs(itinerary.id, itinerary.tripTitle);
            addToast('Calendar (.ics) file downloaded!', 'success');
        } catch (err) {
            console.error(err);
            addToast('Save the trip first to export its calendar file.', 'error');
        }
    };

    const travelEventMap = useMemo(() => {
        const map = new Map<Event, TravelDetail>();
        if (!itinerary.travelAndStay?.travel) return map;
        
        itinerary.dailyItinerary.forEach(day => {
            day.events.forEach(event => {
                if (event.category === ActivityCategory.Travel) {
                    // Try to match logic: if event description implies a mode, find logical travel detail
                    // This is a heuristic. For better matching, we'd need IDs.
                    const match = itinerary.travelAndStay.travel.find(t => 
                        event.title.includes(t.type) || event.description.includes(t.details)
                    );
                    if (match) map.set(event, match);
                }
            });
        });
        return map;
    }, [itinerary]);

    const stayEventMap = useMemo(() => {
         const map = new Map<Event, StayDetail>();
         if (!itinerary.travelAndStay?.stay) return map;
         
         itinerary.dailyItinerary.forEach(day => {
            day.events.forEach(event => {
                 if (event.category === ActivityCategory.Lodging) {
                     // Heuristic matching
                     const match = itinerary.travelAndStay.stay.find(s => 
                        event.title.includes(s.name) || event.description.includes(s.name)
                     );
                     if (match) map.set(event, match);
                 }
            });
         });
         return map;
    }, [itinerary]);

    const categoryCosts = useMemo(() => {
        const costs: Record<string, number> = {};
        itinerary.dailyItinerary.forEach(day => {
            day.events.forEach(event => {
                if (event.estimatedCost) {
                     costs[event.category] = (costs[event.category] || 0) + event.estimatedCost;
                }
            });
        });
        return costs;
    }, [itinerary]);


    const handleStartEdit = (dayIndex: number, eventIndex: number) => {
        setEditingEventId({ dayIndex, eventIndex });
        setUpdateError(null);
    };

    const handleCancelEdit = () => {
        setEditingEventId(null);
        setUpdateError(null);
    };

    const handleSaveEdit = async (instruction: string, newDate?: string) => {
        if (!editingEventId) return;
        
        setIsUpdating(true);
        setUpdateError(null);

        try {
            const updatedItinerary = await regenerateEvent(
                itinerary, 
                editingEventId.dayIndex, 
                editingEventId.eventIndex, 
                instruction,
                newDate
            );
            
            onUpdateTrip(updatedItinerary);
            setEditingEventId(null); // Close edit mode on success
            addToast("Itinerary updated successfully", "success");
        } catch (error) {
            console.error("Failed to update event:", error);
            setUpdateError(error instanceof Error ? error.message : "An unknown error occurred.");
        } finally {
            setIsUpdating(false);
        }
    };
    
    const handlePublish = (data: { price: number; coverImage: string; published: boolean }) => {
        if (!onSaveAsPackage) return;
        
        onSaveAsPackage({
            title: itinerary.tripTitle,
            description: `A ${itinerary.dailyItinerary.length}-day trip to ${itinerary.summary.weatherForecasts.map(f => f.destination).join(', ')}.`,
            price: data.price,
            currency: itinerary.summary.currency,
            coverImage: data.coverImage,
            destinations: itinerary.summary.weatherForecasts.map(f => f.destination),
            durationDays: itinerary.dailyItinerary.length,
            itinerary: itinerary,
            published: data.published,
            inclusions: [], // Default empty, can be edited later
            exclusions: [],
            tags: [],
            galleryImages: [],
        });
        setIsPublishModalOpen(false);
    };

    return (
        <div className="max-w-screen-xl mx-auto">
             {/* Mobile Header for Actions - Only visible on small screens where sidebar drops to bottom */}
             <div className="lg:hidden mb-6 flex gap-2 overflow-x-auto pb-2">
                <Button onClick={onPlanNewTrip} size="sm" variant="outline" className="whitespace-nowrap">New Trip</Button>
                 {user.role === 'host' && onSaveAsPackage && (
                     <Button onClick={() => setIsPublishModalOpen(true)} size="sm" className="whitespace-nowrap">Save as Package</Button>
                 )}
             </div>
            
            <div className="flex flex-col lg:flex-row gap-8">
                {/* Main Content Area */}
                <div className="flex-grow min-w-0">
                    <div className="bg-light-bg dark:bg-dark-bg rounded-3xl min-h-[600px]">
                        {activeView === 'itinerary' && (
                            <ItineraryView 
                                dailyItinerary={itinerary.dailyItinerary} 
                                currencySymbol={getCurrencySymbol(itinerary.summary.currency)} 
                                isCompact={false}
                                travelEventMap={travelEventMap}
                                stayEventMap={stayEventMap}
                                peopleCount={itinerary.people}
                                editingEventId={editingEventId}
                                isUpdating={isUpdating}
                                updateError={updateError}
                                onStartEdit={handleStartEdit}
                                onCancelEdit={handleCancelEdit}
                                onSaveEdit={handleSaveEdit}
                            />
                        )}
                        {activeView === 'map' && (
                            <MapView dailyItinerary={itinerary.dailyItinerary} />
                        )}
                        {activeView === 'weather' && (
                            <WeatherView forecasts={itinerary.summary.weatherForecasts} />
                        )}
                        {activeView === 'packing' && (
                             <PackingListView packingList={itinerary.packingList} />
                        )}
                         {activeView === 'travel_lodging' && (
                            <TravelAndStayView 
                                travel={itinerary.travelAndStay.travel} 
                                stay={itinerary.travelAndStay.stay} 
                                currencySymbol={getCurrencySymbol(itinerary.summary.currency)} 
                            />
                        )}
                        {activeView === 'budget' && (
                            <BudgetTrackerView 
                                categoryCosts={categoryCosts} 
                                totalEstimatedCost={itinerary.summary.totalEstimatedCost}
                                currencySymbol={getCurrencySymbol(itinerary.summary.currency)}
                            />
                        )}
                        {activeView === 'feedback' && (
                             <FeedbackView itinerary={itinerary} onUpdateTrip={onUpdateTrip} />
                        )}
                    </div>
                </div>

                {/* Sidebar (Desktop) - Moved to the right side */}
                <div className="w-full lg:w-1/3 xl:w-1/4 flex-shrink-0">
                    <Sidebar 
                        itinerary={itinerary} 
                        activeView={activeView} 
                        setActiveView={setActiveView} 
                        onShare={handleShare} 
                        onPrint={handlePrint}
                        onExportCalendar={handleExportCalendar}
                        copied={isCopied}
                        onPlanNewTrip={onPlanNewTrip}
                        onSaveAsPackage={() => setIsPublishModalOpen(true)}
                        userRole={user.role}
                    />
                </div>
            </div>

            <PublishPackageModal 
                isOpen={isPublishModalOpen} 
                onClose={() => setIsPublishModalOpen(false)} 
                onPublish={handlePublish} 
                itinerary={itinerary}
            />
        </div>
    );
};

export default ItineraryDisplay;
