
import React, { useState, useMemo } from 'react';
import { Itinerary, DailyPlan, Event, ActivityCategory, TravelDetail, StayDetail, WeatherForecast, DailyWeather } from '../types';
import { ACTIVITY_FILTERS, ICONS, CATEGORY_ICON_MAP } from '../constants';
import { motion, AnimatePresence } from 'framer-motion';
import Button from './ui/Button';

type ItineraryView = 'itinerary' | 'map' | 'weather' | 'travel_lodging';

interface ItineraryDisplayProps {
    itinerary: Itinerary;
    onPlanNewTrip: () => void;
}

const NavItem: React.FC<{ active: boolean; onClick: () => void; icon: React.ReactNode; label: string }> = ({ active, onClick, icon, label }) => (
    <button
        onClick={onClick}
        className={`flex items-center gap-2 flex-shrink-0 px-3 py-2 text-sm rounded-lg transition-colors md:w-full md:text-left md:gap-3 md:px-3 md:py-2.5 ${
            active ? 'bg-teal-500/20 text-teal-300 font-semibold' : 'text-gray-300 hover:bg-gray-700/50 hover:text-white'
        }`}
    >
        {icon}
        <span className="whitespace-nowrap">{label}</span>
    </button>
);

const EventCard: React.FC<{ event: Event }> = ({ event }) => {
    const [isHintVisible, setHintVisible] = useState(false);
    const isComplexEvent = event.category === ActivityCategory.Travel || event.category === ActivityCategory.Lodging;

    return (
        <motion.div 
            layout
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
            className="flex gap-4 relative"
            onMouseEnter={() => isComplexEvent && setHintVisible(true)}
            onMouseLeave={() => isComplexEvent && setHintVisible(false)}
        >
             <AnimatePresence>
                {isHintVisible && (
                    <motion.div
                        initial={{ opacity: 0, y: 5 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 5 }}
                        transition={{ duration: 0.2 }}
                        className="absolute top-4 right-4 bg-gray-900 text-white text-xs rounded-lg px-3 py-1.5 shadow-lg z-20 border border-gray-700 pointer-events-none"
                    >
                        Check 'Travel & Lodging' for more details.
                    </motion.div>
                )}
            </AnimatePresence>
            <div className="flex flex-col items-center">
                <div className="w-10 h-10 rounded-full bg-gray-700 flex-shrink-0 flex items-center justify-center text-teal-400">
                    {CATEGORY_ICON_MAP[event.category] || <ICONS.MapPinIcon />}
                </div>
                <div className="w-px h-full bg-gray-700"></div>
            </div>
            <div className="flex-1 pb-8">
                <p className="text-sm font-semibold text-gray-400">{event.time}</p>
                <h4 className="font-bold text-lg text-white">{event.title}</h4>
                <p className="text-gray-300 mt-1">{event.description}</p>
                <div className="text-xs mt-2 flex flex-wrap gap-x-4 gap-y-1 text-gray-400">
                    <span>Cost: ~${event.estimatedCost}/person</span>
                    <a href={`https://www.google.com/maps?q=${event.location.latitude},${event.location.longitude}(${encodeURIComponent(event.location.name)})`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 hover:text-teal-400">
                        <ICONS.MapPinIcon /> {event.location.name}
                    </a>
                </div>
                {event.bookingLink && <a href={event.bookingLink} target="_blank" rel="noopener noreferrer" className="inline-block mt-2 text-sm text-teal-400 hover:text-teal-300 font-semibold">Book Now &rarr;</a>}
            </div>
        </motion.div>
    );
};


const ItineraryView: React.FC<{ dailyItinerary: DailyPlan[] }> = ({ dailyItinerary }) => {
    const [filter, setFilter] = useState<ActivityCategory>(ActivityCategory.All);
    
    return (
         <div className="flex-1 overflow-y-auto">
            <div className="p-2 border-b border-gray-700 sticky top-0 bg-gray-800/80 backdrop-blur-sm z-10">
                <div className="flex flex-wrap gap-2">
                    {ACTIVITY_FILTERS.map(f => (
                         <button key={f.value} onClick={() => setFilter(f.value)} className={`flex items-center gap-2 px-3 py-1.5 text-xs rounded-full transition-colors ${filter === f.value ? 'bg-teal-500 text-white' : 'bg-gray-700 text-gray-300 hover:bg-gray-600'}`}>
                            {f.icon} {f.label}
                        </button>
                    ))}
                </div>
            </div>
             <div className="p-4">
                 {dailyItinerary.map(plan => {
                     const filteredEvents = plan.events.filter(e => filter === ActivityCategory.All || e.category === filter);
                     if (filteredEvents.length === 0) return null;

                     return (
                         <div key={plan.day} className="mt-4 first:mt-0">
                            <div className="sticky top-[52px] bg-gray-800/80 backdrop-blur-sm z-10 p-4 rounded-lg -mx-4 mb-4">
                                <h3 className="text-xl font-bold text-white">Day {plan.day}: {plan.date}</h3>
                                <p className="text-sm text-gray-400 mt-1">{plan.dailySummary}</p>
                            </div>
                            <div className="relative">
                                <div className="border-l-2 border-gray-700 absolute left-5 top-0 bottom-0 -z-10"></div>
                                <AnimatePresence>
                                    {filteredEvents.map((event, index) => <EventCard key={index} event={event} />)}
                                </AnimatePresence>
                            </div>
                        </div>
                     )
                 })}
             </div>
        </div>
    );
};

const TravelAndStayView: React.FC<{ travel: TravelDetail[], stay: StayDetail[] }> = ({ travel, stay }) => (
    <div className="p-4 sm:p-6 space-y-8 overflow-y-auto">
        <div>
            <h3 className="text-2xl font-bold flex items-center gap-3 text-white"><ICONS.TicketIcon/> Travel</h3>
            <div className="mt-4 space-y-4">
                {travel.map((item, i) => (
                    <div key={i} className="bg-gray-900/50 p-4 rounded-lg border border-gray-700">
                        <p className="font-bold text-lg text-teal-400">{item.type}</p>
                        <p className="text-gray-300 mt-1">{item.details}</p>
                        <p className="text-sm text-gray-400 mt-2">Estimated Cost: ${item.cost}</p>
                        <a href={item.bookingLink} target="_blank" rel="noopener noreferrer" className="inline-block mt-3 text-sm text-teal-300 hover:text-teal-200 font-semibold">Book Now &rarr;</a>
                    </div>
                ))}
            </div>
        </div>
        <div>
            <h3 className="text-2xl font-bold flex items-center gap-3 text-white"><ICONS.BedDoubleIcon/> Lodging</h3>
             <div className="mt-4 space-y-4">
                {stay.map((item, i) => (
                    <div key={i} className="bg-gray-900/50 p-4 rounded-lg border border-gray-700">
                        <p className="font-bold text-lg text-teal-400">{item.name}</p>
                        <p className="text-gray-300 mt-1">{item.details}</p>
                        <p className="text-sm text-gray-400 mt-2">Estimated Cost: ${item.cost}</p>
                        <a href={item.bookingLink} target="_blank" rel="noopener noreferrer" className="inline-block mt-3 text-sm text-teal-300 hover:text-teal-200 font-semibold">Book Now &rarr;</a>
                    </div>
                ))}
            </div>
        </div>
    </div>
);

const MapView: React.FC<{ dailyItinerary: DailyPlan[] }> = ({ dailyItinerary }) => {
    const allLocations = useMemo(() => dailyItinerary.flatMap(day => day.events.map(event => event.location)), [dailyItinerary]);
    return (
        <div className="p-4 sm:p-6 overflow-y-auto">
             <h3 className="text-2xl font-bold mb-4 text-white">Locations Overview</h3>
             <div className="bg-gray-900/50 border border-gray-700 rounded-lg p-4">
                 <ul className="space-y-3">
                     {allLocations.map((loc, i) => (
                         <li key={i}>
                             <a href={`https://www.google.com/maps?q=${loc.latitude},${loc.longitude}(${encodeURIComponent(loc.name)})`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 p-3 bg-gray-700 rounded-md hover:bg-gray-600 transition-colors">
                                <ICONS.MapPinIcon className="text-teal-400"/>
                                <span className="font-semibold text-white">{loc.name}</span>
                             </a>
                         </li>
                     ))}
                 </ul>
             </div>
        </div>
    );
};

const WeatherView: React.FC<{ forecasts: WeatherForecast[] }> = ({ forecasts }) => (
    <div className="p-4 sm:p-6 overflow-y-auto">
        <h2 className="text-2xl font-bold mb-4 text-white">Weather Forecast</h2>
        {forecasts.map(forecast => (
            <div key={forecast.destination} className="mb-6">
                <h3 className="text-xl font-semibold text-teal-400 mb-3">{forecast.destination}</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                    {forecast.daily.map(day => (
                        <div key={day.date} className="bg-gray-900/50 border border-gray-700 p-4 rounded-lg flex flex-col justify-between">
                            <div>
                                <p className="font-bold text-lg text-white">{new Date(day.date).toLocaleDateString('en-US', { weekday: 'long' })}</p>
                                <p className="text-sm text-gray-400">{day.date}</p>
                                <p className="text-xl font-semibold text-white mt-3">{day.condition}</p>
                            </div>
                            <div className="flex items-center justify-between mt-4 text-sm">
                                <span className="flex items-center gap-1 text-blue-400"><ICONS.ThermometerIcon className="w-4 h-4"/> Low: {day.lowTemp}°C</span>
                                <span className="flex items-center gap-1 text-red-400"><ICONS.ThermometerIcon className="w-4 h-4"/> High: {day.highTemp}°C</span>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        ))}
    </div>
);


const ItineraryDisplay: React.FC<ItineraryDisplayProps> = ({ itinerary, onPlanNewTrip }) => {
    const [activeView, setActiveView] = useState<ItineraryView>('itinerary');
    const [copied, setCopied] = useState(false);

    const handleShare = () => {
        const url = window.location.href; // In a real app, this would be a unique URL
        navigator.clipboard.writeText(url).then(() => {
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        });
    };
    
    const renderActiveView = () => {
        switch(activeView) {
            case 'itinerary':
                return <ItineraryView dailyItinerary={itinerary.dailyItinerary} />;
            case 'map':
                return <MapView dailyItinerary={itinerary.dailyItinerary} />;
            case 'weather':
                return <WeatherView forecasts={itinerary.summary.weatherForecasts} />;
            case 'travel_lodging':
                return <TravelAndStayView travel={itinerary.travelAndStay.travel} stay={itinerary.travelAndStay.stay} />;
            default:
                return null;
        }
    }
    
    return (
        <motion.div 
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
            className="bg-gray-800/50 rounded-2xl border border-gray-700 backdrop-blur-sm flex flex-col h-[calc(100vh-10rem)]"
        >
            <div className="p-4 md:p-6 border-b border-gray-700">
                <div className="flex flex-col md:flex-row justify-between md:items-start gap-4">
                    <div>
                        <h2 className="text-xl sm:text-2xl md:text-3xl font-extrabold text-white tracking-tight">{itinerary.tripTitle}</h2>
                         <div className="mt-2 text-sm text-gray-400">
                             <span>Total Est. Cost: </span>
                             <span className="font-bold text-teal-400">${itinerary.summary.totalEstimatedCost.toLocaleString()}</span>
                             <span className="mx-2">|</span>
                             <span>{itinerary.summary.budgetFeedback}</span>
                         </div>
                    </div>
                     <div className="flex-shrink-0 grid grid-cols-2 md:flex items-center gap-3 w-full md:w-auto">
                        <Button onClick={handleShare} variant="secondary" className="w-full">
                            {copied ? <ICONS.CopyIcon /> : <ICONS.ShareIcon />}
                            <span className="hidden sm:inline ml-2">{copied ? 'Copied!' : 'Share'}</span>
                        </Button>
                         <Button onClick={onPlanNewTrip} variant="outline" className="w-full">
                            Plan New Trip
                        </Button>
                    </div>
                </div>
            </div>

            <div className="flex flex-col md:flex-row flex-1 overflow-hidden">
                <nav className="w-full md:w-56 border-b md:border-b-0 md:border-r border-gray-700 p-2 md:p-4">
                    <div className="flex flex-row md:flex-col gap-2 overflow-x-auto hide-scrollbar">
                        <NavItem active={activeView === 'itinerary'} onClick={() => setActiveView('itinerary')} icon={<ICONS.ListIcon/>} label="Itinerary" />
                        <NavItem active={activeView === 'map'} onClick={() => setActiveView('map')} icon={<ICONS.MapIcon/>} label="Map" />
                        <NavItem active={activeView === 'weather'} onClick={() => setActiveView('weather')} icon={<ICONS.CloudIcon/>} label="Weather" />
                        <NavItem active={activeView === 'travel_lodging'} onClick={() => setActiveView('travel_lodging')} icon={<ICONS.TicketIcon/>} label="Travel & Lodging" />
                    </div>
                </nav>
                <div className="flex-1 flex flex-col bg-gray-800 overflow-hidden">
                     {renderActiveView()}
                </div>
            </div>
        </motion.div>
    );
};

export default ItineraryDisplay;
