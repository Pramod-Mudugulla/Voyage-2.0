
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
        className={`flex items-center gap-4 w-full text-left px-4 py-3 rounded-lg transition-all duration-200 text-base font-semibold ${
            active 
                ? 'bg-accent/20 dark:bg-dark-accent/20 text-light-text-primary dark:text-dark-text-primary' 
                : 'text-light-text-secondary dark:text-dark-text-secondary hover:bg-light-bg dark:hover:bg-dark-bg hover:text-light-text-primary dark:hover:text-dark-text-primary'
        }`}
        whileHover={{ x: 5 }}
        whileTap={{ scale: 0.95 }}
    >
        {React.cloneElement(icon, { className: 'w-6 h-6 flex-shrink-0' })}
        <span>{label}</span>
    </motion.button>
));

const Sidebar: React.FC<{
    itinerary: Itinerary;
    activeView: ItineraryView;
    setActiveView: (view: ItineraryView) => void;
    onShare: () => void;
    onPrint: () => void;
    copied: boolean;
}> = ({ itinerary, activeView, setActiveView, onShare, onPrint, copied }) => {

    // Robust destination extraction
    const destinations = itinerary.summary.weatherForecasts && itinerary.summary.weatherForecasts.length > 0
        ? itinerary.summary.weatherForecasts.map(f => f.destination).join(', ')
        : 'Multiple Destinations';

    const duration = itinerary.dailyItinerary.length;
    
    // Extract unique travel modes
    const uniqueTravelModes = itinerary.travelAndStay.travel 
        ? Array.from(new Set(itinerary.travelAndStay.travel.map(t => t.type))).filter(Boolean)
        : [];
    const travelMode = uniqueTravelModes.length > 0 
        ? uniqueTravelModes.join(', ') 
        : (itinerary.travelAndStay.stay.length > 0 ? 'Staycation' : 'Self-Guided');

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
        <div className="p-4 sm:p-5 flex flex-col gap-6 w-full">
            {/* Trip Summary Card */}
            <div>
                 <h3 className="font-bold text-lg text-light-text-primary dark:text-dark-text-primary mb-3 flex items-center gap-2">
                    <ICONS.BookOpenIcon className="w-5 h-5"/>
                    Trip Summary
                </h3>
                <div className="bg-light-bg/50 dark:bg-dark-bg/50 rounded-xl border-2 border-light-text-primary/20 dark:border-dark-text-primary/20 p-4 space-y-4">
                     <div className="space-y-1">
                        <p className="text-[10px] font-extrabold text-light-text-secondary/80 dark:text-dark-text-secondary/80 uppercase tracking-widest">Destinations</p>
                        <p className="font-bold text-sm text-light-text-primary dark:text-dark-text-primary leading-relaxed break-words">{destinations}</p>
                     </div>
                     
                     <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1">
                             <p className="text-[10px] font-extrabold text-light-text-secondary/80 dark:text-dark-text-secondary/80 uppercase tracking-widest">Duration</p>
                             <p className="font-bold text-sm text-light-text-primary dark:text-dark-text-primary">{duration} Days</p>
                        </div>
                        <div className="space-y-1">
                             <p className="text-[10px] font-extrabold text-light-text-secondary/80 dark:text-dark-text-secondary/80 uppercase tracking-widest">Travelers</p>
                             <p className="font-bold text-sm text-light-text-primary dark:text-dark-text-primary">{itinerary.people} Person{itinerary.people > 1 ? 's' : ''}</p>
                        </div>
                     </div>

                     <div className="space-y-1">
                        <p className="text-[10px] font-extrabold text-light-text-secondary/80 dark:text-dark-text-secondary/80 uppercase tracking-widest">Travel Mode</p>
                        <p className="font-bold text-sm text-light-text-primary dark:text-dark-text-primary leading-relaxed break-words">{travelMode}</p>
                     </div>

                     <div className="pt-3 border-t-2 border-light-text-primary/10 dark:border-dark-text-primary/10">
                        <p className="text-[10px] font-extrabold text-light-text-secondary/80 dark:text-dark-text-secondary/80 uppercase tracking-widest mb-1">Est. Total Cost</p>
                        <p className="text-xl font-black text-accent dark:text-dark-accent tracking-tight">
                            {currencySymbol}{itinerary.summary.totalEstimatedCost.toLocaleString()}
                        </p>
                     </div>
                </div>
            </div>
            
            {/* Navigation */}
            <nav className="space-y-2">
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

            {/* Actions */}
            <div className="pt-4 border-t-2 border-light-text-primary/20 dark:border-dark-text-primary/20 space-y-3">
                 <Button onClick={onShare} variant="secondary" className="w-full justify-start px-4">
                    {copied ? <ICONS.CheckIcon className="w-5 h-5 mr-3" /> : <ICONS.ShareIcon className="w-5 h-5 mr-3" />}
                    <span>{copied ? 'Link Copied!' : 'Share Itinerary'}</span>
                </Button>
                <Button onClick={onPrint} variant="secondary" className="w-full justify-start px-4">
                    <ICONS.PrintIcon className="w-5 h-5 mr-3" />
                    <span>Print Itinerary</span>
                </Button>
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
}> = React.memo(({ 
    event, date, currencySymbol, isCompact, totalTravelCost, totalLodgingCost, peopleCount = 1,
    isEditing, onStartEdit, onCancelEdit, onSaveEdit, isUpdating, updateError 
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
        <div className="flex gap-4">
            {/* Timeline */}
            <div className="flex flex-col items-center">
                <p className="text-sm font-semibold text-light-text-secondary dark:text-dark-text-secondary h-5 whitespace-nowrap">
                    {event.startTime}{event.endTime && ` - ${event.endTime}`}
                </p>
                <div className="relative w-11 h-11 mt-1">
                    <div className="absolute inset-0 bg-light-bg dark:bg-dark-bg rounded-full z-0"></div>
                     <div className="absolute inset-0.5 bg-light-card-bg dark:bg-dark-card-bg rounded-full z-0"></div>
                    <div className="relative w-full h-full rounded-full bg-light-bg dark:bg-dark-bg flex items-center justify-center text-light-text-primary dark:text-dark-text-primary z-10 border-2 border-light-text-primary dark:border-dark-text-primary">
                        <IconComponent className="w-5 h-5" />
                    </div>
                </div>
                <div className="w-0.5 flex-grow bg-light-divider dark:bg-dark-divider my-1"></div>
            </div>

            {/* Content */}
            <div className="flex-1 pb-8 pt-1 relative">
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
                <div className="absolute left-[21px] top-11 bottom-0 w-0.5 bg-light-divider dark:bg-dark-divider -z-0"></div>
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

    return (
        <GenericViewWrapper title="Map Overview">
            <div className="space-y-4">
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
            <div className="bg-light-card-bg dark:bg-dark-card-bg rounded-2xl border-2 border-light-text-primary dark:border-dark-text-primary p-6 w-full max-w-md" onClick={e => e.stopPropagation()}>
                <h2 className="text-2xl font-bold text-light-text-primary dark:text-dark-text-primary mb-4">Publish Package</h2>
                
                <div className="space-y-4">
                    <Input label="Package Price" type="number" value={price} onChange={e => setPrice(Number(e.target.value))} />
                    <Input label="Cover Image URL" value={coverImage} onChange={e => setCoverImage(e.target.value)} />
                    
                    <label className="flex items-center gap-2 cursor-pointer">
                        <input type="checkbox" checked={isPublished} onChange={e => setIsPublished(e.target.checked)} className="w-5 h-5 accent-accent" />
                        <span className="text-light-text-primary dark:text-dark-text-primary font-medium">Publish immediately</span>
                    </label>
                </div>

                <div className="flex justify-end gap-3 mt-6">
                    <Button variant="secondary" onClick={onClose}>Cancel</Button>
                    <Button onClick={() => onPublish({ price, coverImage, published: isPublished })}>Save Package</Button>
                </div>
            </div>
        </div>
    );
};


interface ItineraryDisplayProps {
    itinerary: Itinerary;
    onPlanNewTrip: () => void;
    onUpdateTrip: (updatedTrip: Itinerary) => void;
    user?: User | null;
    onSaveAsPackage?: (pkgData: Partial<TravelPackage>) => void;
}

const ItineraryDisplay: React.FC<ItineraryDisplayProps> = ({ itinerary, onPlanNewTrip, onUpdateTrip, user, onSaveAsPackage }) => {
    const [activeView, setActiveView] = useState<ItineraryView>('itinerary');
    const [copied, setCopied] = useState(false);
    const [isCompact, setIsCompact] = useState(false);
    const [editingEventId, setEditingEventId] = useState<{ dayIndex: number; eventIndex: number } | null>(null);
    const [isUpdating, setIsUpdating] = useState(false);
    const [updateError, setUpdateError] = useState<string | null>(null);
    const [isPublishModalOpen, setIsPublishModalOpen] = useState(false);

    const currencySymbol = useMemo(() => getCurrencySymbol(itinerary.summary.currency || 'USD'), [itinerary.summary.currency]);
    const peopleCount = itinerary.people || 1;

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
        
        const finalInstruction = instruction.trim() === 'Update the event as specified.' ? "Update this event with the provided details and reschedule accordingly." : instruction;

        setIsUpdating(true);
        setUpdateError(null);

        try {
            const updatedItinerary = await regenerateEvent(
                itinerary,
                editingEventId.dayIndex,
                editingEventId.eventIndex,
                finalInstruction,
                newDate
            );
            onUpdateTrip(updatedItinerary);
            setEditingEventId(null);
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'An unexpected error occurred.';
            setUpdateError(errorMessage);
        } finally {
            setIsUpdating(false);
        }
    };


    const budgetBreakdown = useMemo(() => {
        const travelCost = itinerary.travelAndStay.travel.reduce((sum, t) => sum + t.cost, 0);
        const lodgingCost = itinerary.travelAndStay.stay.reduce((sum, s) => sum + s.cost, 0);

        const people = itinerary.people || 1;

        let diningCost = 0;
        let activityCost = 0;
        let otherCost = 0;

        itinerary.dailyItinerary.forEach(day => {
            day.events.forEach(event => {
                switch (event.category) {
                    case ActivityCategory.Dining:
                        diningCost += event.estimatedCost;
                        break;
                    case ActivityCategory.Activity:
                        activityCost += event.estimatedCost;
                        break;
                    case ActivityCategory.Other:
                        otherCost += event.estimatedCost;
                        break;
                    default:
                        break;
                }
            });
        });

        diningCost *= people;
        activityCost *= people;
        otherCost *= people;

        return {
            Travel: travelCost,
            Lodging: lodgingCost,
            Dining: diningCost,
            Activity: activityCost,
            Other: otherCost,
        };
    }, [itinerary]);

    const travelEventMap = useMemo(() => {
        const travelEvents = itinerary.dailyItinerary.flatMap(day => day.events.filter(event => event.category === ActivityCategory.Travel));
        const travelDetails = itinerary.travelAndStay.travel;
        
        const map = new Map<Event, TravelDetail>();
        travelEvents.forEach((event, index) => {
            if (travelDetails[index]) {
                map.set(event, travelDetails[index]);
            }
        });
        return map;
    }, [itinerary]);

    const stayEventMap = useMemo(() => {
        const map = new Map<Event, StayDetail>();
        const allEvents = itinerary.dailyItinerary.flatMap(day => day.events);
        const stayDetails = itinerary.travelAndStay.stay;
    
        stayDetails.forEach(stayDetail => {
            const checkInEvent = allEvents.find(event => 
                !map.has(event) &&
                event.category === ActivityCategory.Lodging &&
                event.title.toLowerCase().includes('check-in') &&
                event.title.toLowerCase().includes(stayDetail.name.toLowerCase())
            );
            if (checkInEvent) {
                map.set(checkInEvent, stayDetail);
            }
        });
    
        return map;
    }, [itinerary]);


    const handleShare = () => {
        navigator.clipboard.writeText(window.location.href).then(() => {
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        });
    };

    const handlePrint = () => window.print();
    
    const renderActiveView = () => {
        switch(activeView) {
            case 'itinerary':
                return <ItineraryView dailyItinerary={itinerary.dailyItinerary} currencySymbol={currencySymbol} isCompact={isCompact} travelEventMap={travelEventMap} stayEventMap={stayEventMap} peopleCount={peopleCount} editingEventId={editingEventId} isUpdating={isUpdating} updateError={updateError} onStartEdit={handleStartEdit} onCancelEdit={handleCancelEdit} onSaveEdit={handleSaveEdit} />;
            case 'map':
                return <MapView dailyItinerary={itinerary.dailyItinerary} />;
            case 'weather':
                return <WeatherView forecasts={itinerary.summary.weatherForecasts} />;
            case 'travel_lodging':
                return <TravelAndStayView travel={itinerary.travelAndStay.travel} stay={itinerary.travelAndStay.stay} currencySymbol={currencySymbol} />;
            case 'packing':
                return <PackingListView packingList={itinerary.packingList} />;
            case 'feedback':
                return <FeedbackView itinerary={itinerary} onUpdateTrip={onUpdateTrip} />;
            case 'budget':
                return <BudgetTrackerView categoryCosts={budgetBreakdown} totalEstimatedCost={itinerary.summary.totalEstimatedCost} currencySymbol={currencySymbol} />;
            default:
                return null;
        }
    }
    
    return (
        <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
            className="printable-content"
        >
            <div className="flex flex-col md:flex-row justify-between md:items-center gap-4 mb-6">
                <div>
                    <h2 className="text-4xl md:text-5xl font-extrabold text-light-text-primary dark:text-dark-text-primary tracking-tight">{itinerary.tripTitle}</h2>
                    <p className="mt-1 text-light-text-secondary dark:text-dark-text-secondary">{itinerary.summary.budgetFeedback}</p>
                </div>
                <div className="flex-shrink-0 no-print flex gap-2">
                     {user?.role === 'host' && onSaveAsPackage && (
                        <Button onClick={() => setIsPublishModalOpen(true)} className="w-full sm:w-auto">
                            <ICONS.BriefcaseIcon className="mr-2 w-5 h-5" /> Publish Package
                        </Button>
                    )}
                    <Button onClick={onPlanNewTrip} variant="outline" className="w-full sm:w-auto">Plan a New Trip</Button>
                </div>
            </div>

            <div className="md:grid md:grid-cols-3 lg:grid-cols-4 md:gap-8">
                <main className="md:col-span-2 lg:col-span-3 rounded-2xl bg-light-bg/50 dark:bg-dark-bg/30 min-h-[60vh]">
                     {/* Mobile Nav */}
                    <div className="md:hidden p-2 border-b-2 border-light-text-primary/20 dark:border-dark-text-primary/20 no-print">
                        <div className="flex gap-2 overflow-x-auto hide-scrollbar">
                           {[
                                { id: 'itinerary', icon: <ICONS.ListIcon />, label: 'Itinerary' },
                                { id: 'budget', icon: <ICONS.DollarSignIcon />, label: 'Budget' },
                                { id: 'packing', icon: <ICONS.SuitcaseIcon />, label: 'Packing' },
                                { id: 'map', icon: <ICONS.MapIcon />, label: 'Map' },
                                { id: 'weather', icon: <ICONS.CloudIcon />, label: 'Weather' },
                                { id: 'travel_lodging', icon: <ICONS.TicketIcon />, label: 'Travel' },
                                { id: 'feedback', icon: <ICONS.MessageSquareIcon />, label: 'Feedback' },
                            ].map(item => (
                                <button key={item.id} onClick={() => setActiveView(item.id as ItineraryView)} className={`flex-shrink-0 flex items-center gap-2 px-4 py-2 text-sm rounded-full transition-colors font-semibold ${activeView === item.id ? 'bg-accent dark:bg-dark-accent text-light-card-bg dark:text-dark-card-bg' : 'bg-light-bg dark:bg-dark-card-bg text-light-text-secondary dark:text-dark-text-secondary'}`}>
                                    {React.cloneElement(item.icon, { className: 'w-4 h-4' })} {item.label}
                                </button>
                            ))}
                        </div>
                    </div>
                    {activeView === 'itinerary' && (
                        <div className="flex justify-end p-4 sm:p-6 sm:pb-0 no-print">
                             <label className="flex items-center gap-2 cursor-pointer text-sm text-light-text-secondary dark:text-dark-text-secondary">
                                <span>Compact View</span>
                                <div className="relative inline-flex items-center cursor-pointer">
                                    <input type="checkbox" className="sr-only peer" checked={isCompact} onChange={() => setIsCompact(p => !p)} />
                                    <div className="w-14 h-8 bg-light-divider dark:bg-dark-divider rounded-full peer peer-focus:ring-4 peer-focus:ring-accent/30 dark:peer-focus:ring-dark-accent/30 peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-1 after:left-1 after:bg-white after:border-light-divider after:border after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-accent dark:peer-checked:bg-dark-accent"></div>
                                </div>
                                <span>Expanded View</span>
                            </label>
                        </div>
                    )}
                    <div className="md:overflow-y-auto">
                        {renderActiveView()}
                    </div>
                </main>

                <aside className="hidden md:flex md:col-span-1 lg:col-span-1 sticky top-24 max-h-[calc(100vh-8rem)] bg-light-card-bg dark:bg-dark-card-bg rounded-2xl border-2 border-light-text-primary dark:border-dark-text-primary flex-col shadow-[4px_4px_0px_#1E293B] dark:shadow-[4px_4px_0px_#F0F8FF] overflow-y-auto custom-scrollbar self-start no-print">
                     <Sidebar 
                        itinerary={itinerary} 
                        activeView={activeView} 
                        setActiveView={setActiveView} 
                        onShare={handleShare}
                        onPrint={handlePrint}
                        copied={copied}
                    />
                </aside>
            </div>

            <PublishPackageModal 
                isOpen={isPublishModalOpen}
                onClose={() => setIsPublishModalOpen(false)}
                itinerary={itinerary}
                onPublish={(data) => {
                    if(onSaveAsPackage) {
                        onSaveAsPackage({
                            ...data,
                            title: itinerary.tripTitle,
                            description: itinerary.dailyItinerary[0]?.dailySummary || 'No description', // Fallback
                            currency: itinerary.summary.currency,
                            destinations: itinerary.summary.weatherForecasts.map(f => f.destination),
                            durationDays: itinerary.dailyItinerary.length,
                            itinerary: itinerary
                        });
                        setIsPublishModalOpen(false);
                    }
                }}
            />
        </motion.div>
    );
};

export default React.memo(ItineraryDisplay);
