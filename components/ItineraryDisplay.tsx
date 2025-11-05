import React, { useState, useMemo } from 'react';
import { Itinerary, DailyPlan, Event, ActivityCategory, TravelDetail, StayDetail, WeatherForecast, PackingListCategory, Review, Comment } from '../types';
import { ACTIVITY_FILTERS, ICONS, CATEGORY_ICON_MAP, getCurrencySymbol } from '../constants';
import { motion, AnimatePresence } from 'framer-motion';
import Button from './ui/Button';
import { summarizeReviews } from '../services/geminiService';

type ItineraryView = 'itinerary' | 'map' | 'weather' | 'travel_lodging' | 'packing' | 'feedback';

// FIX: The type for the icon prop was too generic, causing TypeScript to be unable to infer the element's props for React.cloneElement. By specifying the props type as React.SVGProps<SVGSVGElement>, we ensure that `className` is a valid prop.
const NavItem: React.FC<{ active: boolean; onClick: () => void; icon: React.ReactElement<React.SVGProps<SVGSVGElement>>; label: string; }> = ({ active, onClick, icon, label }) => (
    <button
        onClick={onClick}
        className={`flex items-center gap-3 w-full text-left px-3 py-2.5 rounded-lg transition-all duration-200 text-sm ${
            active 
                ? 'bg-light-text-primary/10 dark:bg-dark-text-primary/10 text-light-text-primary dark:text-dark-text-primary font-semibold' 
                : 'text-light-text-secondary dark:text-dark-text-secondary hover:bg-light-bg dark:hover:bg-dark-bg hover:text-light-text-primary dark:hover:text-dark-text-primary'
        }`}
    >
        {React.cloneElement(icon, { className: 'w-5 h-5 flex-shrink-0' })}
        <span>{label}</span>
    </button>
);

const Sidebar: React.FC<{
    itinerary: Itinerary;
    activeView: ItineraryView;
    setActiveView: (view: ItineraryView) => void;
    onShare: () => void;
    onPrint: () => void;
    copied: boolean;
}> = ({ itinerary, activeView, setActiveView, onShare, onPrint, copied }) => {

    const destinations = itinerary.summary.weatherForecasts.map(f => f.destination).join(', ');
    const duration = itinerary.dailyItinerary.length;
    const travelMode = itinerary.travelAndStay.travel[0]?.type || 'Multiple';
    const currencySymbol = getCurrencySymbol(itinerary.summary.currency);

    const navItems = [
        { id: 'itinerary', icon: <ICONS.ListIcon />, label: 'Itinerary' },
        { id: 'packing', icon: <ICONS.SuitcaseIcon />, label: 'Packing List' },
        { id: 'map', icon: <ICONS.MapIcon />, label: 'Map View' },
        { id: 'weather', icon: <ICONS.CloudIcon />, label: 'Weather' },
        { id: 'travel_lodging', icon: <ICONS.TicketIcon />, label: 'Travel & Lodging' },
        { id: 'feedback', icon: <ICONS.MessageSquareIcon />, label: 'Feedback' },
    ] as const;

    return (
        <div className="p-4 space-y-6">
            <div>
                <h3 className="font-bold text-lg text-light-text-primary dark:text-dark-text-primary">Trip Summary</h3>
                <div className="mt-3 space-y-2 text-sm border-t border-light-divider dark:border-dark-divider pt-3">
                    <p className="flex justify-between">
                        <span className="text-light-text-secondary dark:text-dark-text-secondary">Destination(s)</span>
                        <span className="font-semibold text-right">{destinations}</span>
                    </p>
                    <p className="flex justify-between">
                        <span className="text-light-text-secondary dark:text-dark-text-secondary">Duration</span>
                        <span className="font-semibold">{duration} {duration > 1 ? 'Days' : 'Day'}</span>
                    </p>
                     <p className="flex justify-between">
                        <span className="text-light-text-secondary dark:text-dark-text-secondary">Travel Mode</span>
                        <span className="font-semibold">{travelMode}</span>
                    </p>
                    <p className="flex justify-between">
                        <span className="text-light-text-secondary dark:text-dark-text-secondary">Est. Cost</span>
                        <span className="font-semibold">{currencySymbol}{itinerary.summary.totalEstimatedCost.toLocaleString()}</span>
                    </p>
                </div>
            </div>
            
            <nav className="space-y-1 border-t border-light-divider dark:border-dark-divider pt-4">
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

            <div className="space-y-2 border-t border-light-divider dark:border-dark-divider pt-4">
                 <Button onClick={onShare} variant="secondary" className="w-full">
                    {copied ? <ICONS.CopyIcon /> : <ICONS.ShareIcon />}
                    <span className="ml-2">{copied ? 'Link Copied!' : 'Share Itinerary'}</span>
                </Button>
                <Button onClick={onPrint} variant="secondary" className="w-full">
                    <ICONS.PrintIcon />
                    <span className="ml-2">Print Itinerary</span>
                </Button>
            </div>
        </div>
    );
};


const ActivityCard: React.FC<{ event: Event; currencySymbol: string; isCompact: boolean; totalTravelCost?: number; totalLodgingCost?: number; peopleCount?: number; }> = ({ event, currencySymbol, isCompact, totalTravelCost, totalLodgingCost, peopleCount = 1 }) => {
    const isTravelEvent = event.category === ActivityCategory.Travel && totalTravelCost !== undefined;
    const isLodgingEvent = event.category === ActivityCategory.Lodging && totalLodgingCost !== undefined;
    
    const hasGroupCost = isTravelEvent || isLodgingEvent;
    const totalGroupCost = isTravelEvent ? totalTravelCost : totalLodgingCost;

    const perPersonCost = (hasGroupCost && totalGroupCost !== undefined && peopleCount > 0) 
        ? totalGroupCost / peopleCount 
        : event.estimatedCost;

    return (
        <div className="flex gap-4">
            {/* Timeline */}
            <div className="flex flex-col items-center">
                <p className="text-xs font-semibold text-light-text-secondary dark:text-dark-text-secondary h-5">{event.time}</p>
                <div className="relative w-7 h-7 mt-1">
                    <div className="absolute inset-0 bg-light-bg dark:bg-dark-bg rounded-full z-0"></div>
                     <div className="absolute inset-0.5 bg-light-card-bg dark:bg-dark-card-bg rounded-full z-0"></div>
                    <div className="relative w-full h-full rounded-full bg-light-bg dark:bg-dark-bg flex items-center justify-center text-light-text-primary dark:text-dark-text-primary z-10">
                        {CATEGORY_ICON_MAP[event.category] || <ICONS.MapPinIcon />}
                    </div>
                </div>
                <div className="w-px flex-grow bg-light-divider dark:bg-dark-divider my-2"></div>
            </div>

            {/* Content */}
            <div className="flex-1 pb-8 pt-1">
                <h4 className="font-bold text-md text-light-text-primary dark:text-dark-text-primary flex items-center gap-2 flex-wrap">
                    <span>{event.title}</span>
                    {event.isUnderrated && (
                        <span className="bg-amber-500/20 text-amber-600 dark:text-amber-400 text-xs font-semibold px-2.5 py-1 rounded-full flex items-center gap-1.5">
                            <ICONS.GemIcon className="w-3.5 h-3.5" />
                            Hidden Gem
                        </span>
                    )}
                </h4>
                <div className="text-xs mt-1 flex flex-wrap gap-x-4 gap-y-1 text-light-text-secondary/90 dark:text-dark-text-secondary/80">
                    <a href={`https://www.google.com/maps?q=${event.location.latitude},${event.location.longitude}(${encodeURIComponent(event.location.name)})`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 hover:text-light-text-primary dark:hover:text-dark-text-primary">
                        <ICONS.MapPinIcon className="w-3 h-3"/> {event.location.name}
                    </a>
                </div>
                <AnimatePresence>
                    {!isCompact && (
                         <motion.p 
                            initial={{ opacity: 0, height: 0, marginTop: 0 }}
                            animate={{ opacity: 1, height: 'auto', marginTop: '0.5rem' }}
                            exit={{ opacity: 0, height: 0, marginTop: 0 }}
                            transition={{ duration: 0.3 }}
                            className="text-light-text-secondary dark:text-dark-text-secondary text-sm"
                         >
                            {event.description}
                        </motion.p>
                    )}
                </AnimatePresence>
                <div className="mt-2 text-sm font-semibold text-light-text-primary dark:text-dark-text-primary">
                    ~{currencySymbol}{perPersonCost.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                    <span className="text-xs font-normal text-light-text-secondary dark:text-dark-text-secondary"> / person</span>
                    {(hasGroupCost && totalGroupCost !== undefined && peopleCount > 1) && (
                        <span className="text-xs font-normal text-light-text-secondary dark:text-dark-text-secondary">
                            {' '}({currencySymbol}{totalGroupCost.toLocaleString()} total for {peopleCount} people)
                        </span>
                    )}
                </div>
                {event.bookingLink && <a href={event.bookingLink} target="_blank" rel="noopener noreferrer" className="inline-block mt-2 text-sm text-light-text-primary dark:text-dark-text-primary hover:underline font-semibold">Book Now &rarr;</a>}
            </div>
        </div>
    );
};

const DayPlanCard: React.FC<{ plan: DailyPlan; currencySymbol: string; isCompact: boolean; travelEventMap: Map<Event, TravelDetail>; stayEventMap: Map<Event, StayDetail>; peopleCount: number; }> = ({ plan, currencySymbol, isCompact, travelEventMap, stayEventMap, peopleCount }) => {
     return (
        <motion.div 
            layout
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: 'easeOut' }}
            className="bg-light-card-bg dark:bg-dark-card-bg rounded-2xl p-4 sm:p-6 border border-light-divider dark:border-dark-divider"
        >
            <div className="border-b border-light-divider dark:border-dark-divider pb-4 mb-4">
                <p className="text-sm font-semibold text-light-text-primary dark:text-dark-text-primary">{new Date(plan.date + 'T00:00:00Z').toLocaleDateString('en-US', { weekday: 'long', timeZone: 'UTC' })} &bull; {new Date(plan.date + 'T00:00:00Z').toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })}</p>
                <h3 className="text-2xl font-bold text-light-text-primary dark:text-dark-text-primary mt-1">Day {plan.day}</h3>
                <p className="text-light-text-secondary dark:text-dark-text-secondary mt-1">{plan.dailySummary}</p>
            </div>
             <div className="relative">
                <div className="absolute left-[21px] top-7 bottom-0 w-px bg-light-divider dark:bg-dark-divider -z-0"></div>
                <div className="space-y-0">
                    {plan.events.map((event, index) => {
                        const travelDetail = travelEventMap.get(event);
                        const stayDetail = stayEventMap.get(event);
                        return <ActivityCard 
                                    key={index} 
                                    event={event} 
                                    currencySymbol={currencySymbol} 
                                    isCompact={isCompact} 
                                    totalTravelCost={travelDetail?.cost}
                                    totalLodgingCost={stayDetail?.cost}
                                    peopleCount={peopleCount}
                                />;
                        }
                    )}
                </div>
            </div>
        </motion.div>
    );
}

const ItineraryView: React.FC<{ dailyItinerary: DailyPlan[]; currencySymbol: string; isCompact: boolean; travelEventMap: Map<Event, TravelDetail>; stayEventMap: Map<Event, StayDetail>; peopleCount: number; }> = ({ dailyItinerary, currencySymbol, isCompact, travelEventMap, stayEventMap, peopleCount }) => (
    <div className="p-4 sm:p-6 space-y-6">
        <AnimatePresence>
            {dailyItinerary.map(plan => (
                <DayPlanCard 
                    key={plan.day} 
                    plan={plan} 
                    currencySymbol={currencySymbol} 
                    isCompact={isCompact}
                    travelEventMap={travelEventMap}
                    stayEventMap={stayEventMap}
                    peopleCount={peopleCount}
                />
            ))}
        </AnimatePresence>
    </div>
);

const GenericViewWrapper: React.FC<{title: string, children: React.ReactNode}> = ({ title, children }) => (
    <div className="p-4 sm:p-6">
        <h2 className="text-3xl font-bold mb-6 text-light-text-primary dark:text-dark-text-primary">{title}</h2>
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
                        <div key={i} className="bg-light-bg dark:bg-dark-bg p-4 rounded-lg border border-light-divider dark:border-dark-divider">
                            <p className="font-bold text-lg text-light-text-primary dark:text-dark-text-primary">{item.type}</p>
                            <p className="text-light-text-secondary dark:text-dark-text-secondary mt-1">{item.details}</p>
                            <p className="text-sm text-light-text-secondary/90 dark:text-dark-text-secondary/80 mt-2">Estimated Cost: {currencySymbol}{item.cost}</p>
                            <a href={item.bookingLink} target="_blank" rel="noopener noreferrer" className="inline-block mt-3 text-sm text-light-text-primary dark:text-dark-text-primary hover:underline font-semibold">Book Now &rarr;</a>
                        </div>
                    ))}
                </div>
            </div>
            <div>
                <h3 className="text-2xl font-bold flex items-center gap-3 text-light-text-primary dark:text-dark-text-primary"><ICONS.BedDoubleIcon/> Lodging</h3>
                 <div className="mt-4 space-y-4">
                    {stay.map((item, i) => (
                        <div key={i} className="bg-light-bg dark:bg-dark-bg p-4 rounded-lg border border-light-divider dark:border-dark-divider">
                            <p className="font-bold text-lg text-light-text-primary dark:text-dark-text-primary">{item.name}</p>
                            <p className="text-light-text-secondary dark:text-dark-text-secondary mt-1">{item.details}</p>
                            <p className="text-sm text-light-text-secondary/90 dark:text-dark-text-secondary/80 mt-2">Estimated Cost: {currencySymbol}{item.cost}</p>
                            <a href={item.bookingLink} target="_blank" rel="noopener noreferrer" className="inline-block mt-3 text-sm text-light-text-primary dark:text-dark-text-primary hover:underline font-semibold">Book Now &rarr;</a>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    </GenericViewWrapper>
);

const MapView: React.FC<{ dailyItinerary: DailyPlan[] }> = ({ dailyItinerary }) => {
    // Re-using the logic from the old MapView, wrapped in the new layout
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

    // FIX: Conditionally render a disabled button or an active anchor tag to avoid passing `disabled` to `<a>`.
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
                <div className="bg-light-bg dark:bg-dark-bg border border-light-divider dark:border-dark-divider rounded-lg p-4">
                 {allLocations.length > 0 ? (
                    <ul className="space-y-3">
                        {allLocations.map((loc, i) => (
                            <li key={i}>
                                <a href={`https://www.google.com/maps?q=${loc.latitude},${loc.longitude}(${encodeURIComponent(loc.name)})`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 p-3 bg-light-card-bg dark:bg-dark-card-bg rounded-md hover:bg-light-divider/60 dark:hover:bg-dark-divider transition-colors">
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
                        <div key={day.date} className="bg-light-bg dark:bg-dark-bg border border-light-divider dark:border-dark-divider p-4 rounded-lg">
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
    // Re-using logic from old view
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
                <div key={category.category} className="bg-light-bg dark:bg-dark-bg p-4 rounded-lg border border-light-divider dark:border-dark-divider">
                    <h3 className="text-lg font-semibold text-light-text-primary dark:text-dark-text-primary mb-3">{category.category}</h3>
                    <ul className="space-y-2">
                        {category.items.map(item => (
                            <li key={item}>
                                <label className="flex items-center gap-3 cursor-pointer group">
                                    <input type="checkbox" checked={checkedItems.has(item)} onChange={() => handleToggleItem(item)}
                                        className="h-5 w-5 rounded bg-light-card-bg dark:bg-dark-card-bg border-light-divider dark:border-dark-divider text-light-text-primary dark:text-dark-text-primary focus:ring-light-text-primary dark:focus:ring-dark-text-primary cursor-pointer" />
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

// Simplified feedback view to fit new design
const FeedbackView: React.FC<{ itinerary: Itinerary; onUpdateTrip: (updatedTrip: Itinerary) => void; }> = ({ itinerary, onUpdateTrip }) => (
    <GenericViewWrapper title="Feedback & Notes">
        <p className="text-light-text-secondary dark:text-dark-text-secondary">Feedback functionality is coming soon. Use this space to plan your next steps!</p>
    </GenericViewWrapper>
);


interface ItineraryDisplayProps {
    itinerary: Itinerary;
    onPlanNewTrip: () => void;
    onUpdateTrip: (updatedTrip: Itinerary) => void;
}

const ItineraryDisplay: React.FC<ItineraryDisplayProps> = ({ itinerary, onPlanNewTrip, onUpdateTrip }) => {
    const [activeView, setActiveView] = useState<ItineraryView>('itinerary');
    const [copied, setCopied] = useState(false);
    const [isCompact, setIsCompact] = useState(false);

    const currencySymbol = useMemo(() => getCurrencySymbol(itinerary.summary.currency || 'USD'), [itinerary.summary.currency]);

    const peopleCount = itinerary.people || 1;

    const travelEventMap = useMemo(() => {
        const travelEvents = itinerary.dailyItinerary.flatMap(day => day.events.filter(event => event.category === ActivityCategory.Travel));
        const travelDetails = itinerary.travelAndStay.travel;
        
        const map = new Map<Event, TravelDetail>();
        // Assuming the order of travel events in the itinerary matches the order in the travel details array.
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
            // Find the first matching check-in event that hasn't been mapped yet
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
                return <ItineraryView dailyItinerary={itinerary.dailyItinerary} currencySymbol={currencySymbol} isCompact={isCompact} travelEventMap={travelEventMap} stayEventMap={stayEventMap} peopleCount={peopleCount} />;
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
             {/* Page Header */}
            <div className="flex flex-col md:flex-row justify-between md:items-center gap-4 mb-6">
                <div>
                    <h2 className="text-3xl md:text-4xl font-extrabold text-light-text-primary dark:text-dark-text-primary tracking-tight">{itinerary.tripTitle}</h2>
                    <p className="mt-1 text-light-text-secondary dark:text-dark-text-secondary">{itinerary.summary.budgetFeedback}</p>
                </div>
                <div className="flex-shrink-0 no-print">
                    <Button onClick={onPlanNewTrip} variant="outline" className="w-full sm:w-auto">Plan a New Trip</Button>
                </div>
            </div>

            <div className="md:grid md:grid-cols-3 lg:grid-cols-4 md:gap-8">
                {/* Main Content */}
                <main className="md:col-span-2 lg:col-span-3 rounded-2xl bg-light-bg/50 dark:bg-dark-bg/30 min-h-[60vh]">
                     {/* Mobile Nav */}
                    <div className="md:hidden p-2 border-b border-light-divider dark:border-dark-divider no-print">
                        <div className="flex gap-2 overflow-x-auto hide-scrollbar">
                           {[
                                { id: 'itinerary', icon: <ICONS.ListIcon />, label: 'Itinerary' },
                                { id: 'packing', icon: <ICONS.SuitcaseIcon />, label: 'Packing' },
                                { id: 'map', icon: <ICONS.MapIcon />, label: 'Map' },
                                { id: 'weather', icon: <ICONS.CloudIcon />, label: 'Weather' },
                                { id: 'travel_lodging', icon: <ICONS.TicketIcon />, label: 'Travel' },
                                { id: 'feedback', icon: <ICONS.MessageSquareIcon />, label: 'Feedback' },
                            ].map(item => (
                                <button key={item.id} onClick={() => setActiveView(item.id as ItineraryView)} className={`flex-shrink-0 flex items-center gap-2 px-3 py-1.5 text-xs rounded-full transition-colors ${activeView === item.id ? 'bg-light-text-primary dark:bg-dark-text-primary text-light-card-bg dark:text-dark-card-bg' : 'bg-light-bg dark:bg-dark-card-bg text-light-text-secondary dark:text-dark-text-secondary'}`}>
                                    {item.icon} {item.label}
                                </button>
                            ))}
                        </div>
                    </div>
                    {activeView === 'itinerary' && (
                        <div className="flex justify-end p-4 sm:p-6 sm:pb-0 no-print">
                             <label className="flex items-center gap-2 cursor-pointer text-xs text-light-text-secondary dark:text-dark-text-secondary">
                                <span>Expanded View</span>
                                <div className="relative inline-flex items-center cursor-pointer">
                                    <input type="checkbox" className="sr-only peer" checked={!isCompact} onChange={() => setIsCompact(p => !p)} />
                                    <div className="w-14 h-8 bg-light-divider dark:bg-dark-divider rounded-full peer peer-focus:ring-4 peer-focus:ring-light-text-primary/30 dark:peer-focus:ring-dark-text-primary/30 peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-1 after:left-1 after:bg-white after:border-light-divider after:border after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-light-text-primary dark:peer-checked:bg-dark-text-primary"></div>
                                </div>
                                <span>Compact View</span>
                            </label>
                        </div>
                    )}
                    <div className="md:overflow-y-auto">
                        {renderActiveView()}
                    </div>
                </main>

                {/* Sidebar */}
                <aside className="hidden md:block md:col-span-1 lg:col-span-1 sticky top-24 h-[calc(100vh-8rem)] bg-light-card-bg dark:bg-dark-card-bg rounded-2xl border border-light-divider dark:border-dark-divider self-start no-print">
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
        </motion.div>
    );
};

export default ItineraryDisplay;