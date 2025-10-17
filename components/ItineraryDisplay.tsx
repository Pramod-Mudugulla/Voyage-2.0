import React, { useState, useMemo } from 'react';
import { Itinerary, DailyPlan, Event, ActivityCategory, TravelDetail, StayDetail, WeatherForecast, PackingListCategory, Review, Comment } from '../types';
import { ACTIVITY_FILTERS, ICONS, CATEGORY_ICON_MAP } from '../constants';
import { motion, AnimatePresence } from 'framer-motion';
import Button from './ui/Button';
import { summarizeReviews } from '../services/geminiService';

const getCurrencySymbol = (currencyCode: string): string => {
    const symbols: { [key: string]: string } = {
        'USD': '$',
        'EUR': '€',
        'GBP': '£',
        'JPY': '¥',
        'CAD': '$',
        'AUD': '$',
        'INR': '₹',
    };
    return symbols[currencyCode] || '$'; // Default to '$' if not found
};


type ItineraryView = 'itinerary' | 'map' | 'weather' | 'travel_lodging' | 'packing' | 'feedback';

interface ItineraryDisplayProps {
    itinerary: Itinerary;
    onPlanNewTrip: () => void;
    onUpdateTrip: (updatedTrip: Itinerary) => void;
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

const EventCard: React.FC<{ event: Event; currencySymbol: string }> = ({ event, currencySymbol }) => {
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
                <h4 className="font-bold text-lg text-white flex items-center gap-2 flex-wrap">
                    <span>{event.title}</span>
                    {event.isUnderrated && (
                        <span className="bg-amber-500/20 text-amber-300 text-xs font-semibold px-2.5 py-1 rounded-full flex items-center gap-1.5">
                            <ICONS.GemIcon className="w-3.5 h-3.5" />
                            Hidden Gem
                        </span>
                    )}
                </h4>
                <p className="text-gray-300 mt-1">{event.description}</p>
                <div className="text-xs mt-2 flex flex-wrap gap-x-4 gap-y-1 text-gray-400">
                    <span>Cost: ~{currencySymbol}{event.estimatedCost}/person</span>
                    <a href={`https://www.google.com/maps?q=${event.location.latitude},${event.location.longitude}(${encodeURIComponent(event.location.name)})`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 hover:text-teal-400">
                        <ICONS.MapPinIcon /> {event.location.name}
                    </a>
                </div>
                {event.bookingLink && <a href={event.bookingLink} target="_blank" rel="noopener noreferrer" className="inline-block mt-2 text-sm text-teal-400 hover:text-teal-300 font-semibold">Book Now &rarr;</a>}
            </div>
        </motion.div>
    );
};

const ItineraryView: React.FC<{ dailyItinerary: DailyPlan[]; currencySymbol: string }> = ({ dailyItinerary, currencySymbol }) => {
    const [filter, setFilter] = useState<ActivityCategory>(ActivityCategory.All);
    
    return (
         <div className="md:flex-1 md:overflow-y-auto">
            <div className="p-2 border-b border-gray-700 sticky top-0 bg-gray-800/80 backdrop-blur-sm z-10 no-print">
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
                            <div className="sticky top-[52px] bg-gray-800/80 backdrop-blur-sm z-10 p-4 rounded-lg -mx-4 mb-4 md:top-0">
                                <h3 className="text-xl font-bold text-white">Day {plan.day}: {plan.date}</h3>
                                <p className="text-sm text-gray-400 mt-1">{plan.dailySummary}</p>
                            </div>
                            <div className="relative">
                                <div className="border-l-2 border-gray-700 absolute left-5 top-0 bottom-0 -z-10"></div>
                                <AnimatePresence>
                                    {filteredEvents.map((event, index) => <EventCard key={index} event={event} currencySymbol={currencySymbol} />)}
                                </AnimatePresence>
                            </div>
                        </div>
                     )
                 })}
             </div>
        </div>
    );
};

const TravelAndStayView: React.FC<{ travel: TravelDetail[], stay: StayDetail[], currencySymbol: string }> = ({ travel, stay, currencySymbol }) => (
    <div className="p-4 sm:p-6 space-y-8 md:overflow-y-auto">
        <div>
            <h3 className="text-2xl font-bold flex items-center gap-3 text-white"><ICONS.TicketIcon/> Travel</h3>
            <div className="mt-4 space-y-4">
                {travel.map((item, i) => (
                    <div key={i} className="bg-gray-900/50 p-4 rounded-lg border border-gray-700">
                        <p className="font-bold text-lg text-teal-400">{item.type}</p>
                        <p className="text-gray-300 mt-1">{item.details}</p>
                        <p className="text-sm text-gray-400 mt-2">Estimated Cost: {currencySymbol}{item.cost}</p>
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
                        <p className="text-sm text-gray-400 mt-2">Estimated Cost: {currencySymbol}{item.cost}</p>
                        <a href={item.bookingLink} target="_blank" rel="noopener noreferrer" className="inline-block mt-3 text-sm text-teal-300 hover:text-teal-200 font-semibold">Book Now &rarr;</a>
                    </div>
                ))}
            </div>
        </div>
    </div>
);

const MapView: React.FC<{ dailyItinerary: DailyPlan[] }> = ({ dailyItinerary }) => {
    const allLocations = useMemo(() => {
        const locations = dailyItinerary.flatMap(day => day.events.map(event => event.location));
        // Remove duplicates based on lat/lng
        return Array.from(new Map(locations.map(loc => [`${loc.latitude},${loc.longitude}`, loc])).values());
    }, [dailyItinerary]);

    const [copiedLocation, setCopiedLocation] = useState<string | null>(null);

    const handleCopyLocation = (locationName: string) => {
        navigator.clipboard.writeText(locationName).then(() => {
            setCopiedLocation(locationName);
            setTimeout(() => setCopiedLocation(null), 2000);
        });
    };

    const googleMapsUrl = useMemo(() => {
        if (allLocations.length === 0) return '#';
        if (allLocations.length === 1) {
            const { latitude, longitude, name } = allLocations[0];
            return `https://www.google.com/maps?q=${latitude},${longitude}(${encodeURIComponent(name)})`;
        }
        const waypoints = allLocations.map(loc => `${loc.latitude},${loc.longitude}`).join('/');
        return `https://www.google.com/maps/dir/${waypoints}`;
    }, [allLocations]);

    return (
        <div className="p-4 sm:p-6 md:overflow-y-auto">
             <div className="flex justify-between items-center mb-4">
                <h3 className="text-2xl font-bold text-white">Locations Overview</h3>
                <Button as="a" href={googleMapsUrl} target="_blank" rel="noopener noreferrer" disabled={allLocations.length === 0} className="!inline-flex">
                    Open Route in Google Maps
                </Button>
             </div>
             
             <div className="bg-amber-900/20 border border-amber-700/50 text-amber-200 px-4 py-3 rounded-lg text-sm mb-4 flex items-start gap-3">
                 <ICONS.SparklesIcon className="w-5 h-5 flex-shrink-0 mt-0.5 text-amber-400" />
                 <p>AI-generated locations can sometimes be inaccurate. Please double-check pins and addresses in Google Maps before you go.</p>
             </div>

             <div className="bg-gray-900/50 border border-gray-700 rounded-lg p-4">
                 {allLocations.length > 0 ? (
                    <ul className="space-y-3">
                        {allLocations.map((loc, i) => {
                            const singleLocationUrl = `https://www.google.com/maps?q=${loc.latitude},${loc.longitude}(${encodeURIComponent(loc.name)})`;
                            const isCopied = copiedLocation === loc.name;
                            return (
                                <li key={i} className="flex items-center gap-2">
                                    <a
                                        href={singleLocationUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="flex-grow flex items-center gap-3 p-3 bg-gray-700 rounded-md hover:bg-gray-600 transition-colors"
                                    >
                                        <ICONS.MapPinIcon className="text-teal-400 flex-shrink-0"/>
                                        <span className="font-semibold text-white flex-grow truncate">{loc.name}</span>
                                    </a>
                                    <Button 
                                        variant="secondary" 
                                        size="sm" 
                                        onClick={() => handleCopyLocation(loc.name)}
                                        className="w-10 h-10 flex-shrink-0 p-0"
                                        aria-label={`Copy location: ${loc.name}`}
                                    >
                                        <AnimatePresence mode="wait">
                                            <motion.div
                                                key={isCopied ? 'copied' : 'copy'}
                                                initial={{ opacity: 0, scale: 0.8 }}
                                                animate={{ opacity: 1, scale: 1 }}
                                                exit={{ opacity: 0, scale: 0.8 }}
                                                transition={{ duration: 0.15 }}
                                            >
                                                {isCopied ? <ICONS.CopyIcon className="w-5 h-5 text-green-400" /> : <ICONS.CopyIcon className="w-5 h-5" />}
                                            </motion.div>
                                        </AnimatePresence>
                                    </Button>
                                </li>
                            );
                        })}
                    </ul>
                 ) : (
                    <p className="text-gray-400 text-center py-8">No locations to display on the map.</p>
                 )}
             </div>
        </div>
    );
};

const WeatherView: React.FC<{ forecasts: WeatherForecast[] }> = ({ forecasts }) => (
    <div className="p-4 sm:p-6 md:overflow-y-auto">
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

const PackingListView: React.FC<{ packingList: PackingListCategory[] }> = ({ packingList }) => {
    const [checkedItems, setCheckedItems] = useState<Set<string>>(new Set());

    const handleToggleItem = (item: string) => {
        setCheckedItems(prev => {
            const newSet = new Set(prev);
            if (newSet.has(item)) {
                newSet.delete(item);
            } else {
                newSet.add(item);
            }
            return newSet;
        });
    };

    if (!packingList || packingList.length === 0) {
        return (
            <div className="p-4 sm:p-6 text-center">
                <h2 className="text-2xl font-bold text-white">Suggested Packing List</h2>
                <p className="text-gray-400 mt-4">No packing suggestions were generated for this trip.</p>
            </div>
        );
    }

    return (
        <div className="p-4 sm:p-6 space-y-6 md:overflow-y-auto">
            <h2 className="text-2xl font-bold text-white">Suggested Packing List</h2>
            {packingList.map(category => (
                <div key={category.category}>
                    <h3 className="text-lg font-semibold text-teal-400 mb-3">{category.category}</h3>
                    <ul className="space-y-2">
                        {category.items.map(item => (
                            <li key={item} className="flex items-center">
                                <label className="flex items-center gap-3 cursor-pointer group">
                                    <input
                                        type="checkbox"
                                        checked={checkedItems.has(item)}
                                        onChange={() => handleToggleItem(item)}
                                        className="h-5 w-5 rounded bg-gray-700 border-gray-600 text-teal-500 focus:ring-teal-500 cursor-pointer"
                                    />
                                    <span className={`text-gray-300 group-hover:text-white transition-colors ${checkedItems.has(item) ? 'line-through text-gray-500' : ''}`}>
                                        {item}
                                    </span>
                                </label>
                            </li>
                        ))}
                    </ul>
                </div>
            ))}
        </div>
    );
};

const StarRating: React.FC<{
    count?: number;
    rating: number;
    onRatingChange?: (rating: number) => void;
    size?: number;
    className?: string;
}> = ({ count = 5, rating, onRatingChange, size = 24, className }) => {
    const [hoverRating, setHoverRating] = useState(0);

    return (
        <div className={`flex items-center ${className}`}>
            {[...Array(count)].map((_, i) => {
                const ratingValue = i + 1;
                return (
                    <button
                        type="button"
                        key={i}
                        className={`transition-colors duration-200 ${onRatingChange ? 'cursor-pointer' : ''}`}
                        onClick={() => onRatingChange?.(ratingValue)}
                        onMouseEnter={() => onRatingChange && setHoverRating(ratingValue)}
                        onMouseLeave={() => onRatingChange && setHoverRating(0)}
                    >
                        <ICONS.StarIcon
                            className={`
                                ${ratingValue <= (hoverRating || rating) ? 'text-amber-400' : 'text-gray-600'}
                                ${onRatingChange ? 'hover:text-amber-300' : ''}
                            `}
                            style={{ width: size, height: size, fill: 'currentColor' }}
                        />
                    </button>
                );
            })}
        </div>
    );
};


const FeedbackView: React.FC<{ 
    itinerary: Itinerary; 
    onUpdateTrip: (updatedTrip: Itinerary) => void;
}> = ({ itinerary, onUpdateTrip }) => {
    const { reviews = [], comments = [], aiReviewSummary } = itinerary;
    const [newReviewText, setNewReviewText] = useState('');
    const [newRating, setNewRating] = useState(0);
    const [newCommentText, setNewCommentText] = useState('');
    const [isSummarizing, setIsSummarizing] = useState(false);
    const [summaryError, setSummaryError] = useState<string | null>(null);

    const handleAddReview = (e: React.FormEvent) => {
        e.preventDefault();
        if (!newReviewText.trim() || newRating === 0) return;

        const newReview: Review = {
            id: Date.now().toString(),
            author: 'You', // In a real app, this would be the logged-in user
            rating: newRating,
            text: newReviewText,
            createdAt: new Date().toISOString(),
        };

        const updatedTrip = { ...itinerary, reviews: [...reviews, newReview] };
        onUpdateTrip(updatedTrip);

        setNewReviewText('');
        setNewRating(0);
    };

    const handleAddComment = (e: React.FormEvent) => {
        e.preventDefault();
        if (!newCommentText.trim()) return;

        const newComment: Comment = {
            id: Date.now().toString(),
            author: 'You',
            text: newCommentText,
            createdAt: new Date().toISOString(),
        };

        const updatedTrip = { ...itinerary, comments: [...comments, newComment] };
        onUpdateTrip(updatedTrip);
        setNewCommentText('');
    };

    const handleGenerateSummary = async () => {
        setIsSummarizing(true);
        setSummaryError(null);
        try {
            const summary = await summarizeReviews(reviews);
            const updatedTrip = { ...itinerary, aiReviewSummary: summary };
            onUpdateTrip(updatedTrip);
        } catch (error) {
            setSummaryError(error instanceof Error ? error.message : "Failed to generate summary.");
        } finally {
            setIsSummarizing(false);
        }
    };

    return (
        <div className="p-4 sm:p-6 space-y-8 md:overflow-y-auto">
            <h2 className="text-2xl font-bold text-white">Feedback & Reviews</h2>
            
            {/* AI Summary Section */}
            <div className="bg-gray-900/50 p-4 rounded-lg border border-gray-700">
                <h3 className="text-lg font-semibold text-teal-400 mb-2">AI Review Summary</h3>
                {aiReviewSummary ? (
                    <p className="text-gray-300 whitespace-pre-wrap">{aiReviewSummary}</p>
                ) : (
                    <p className="text-gray-400 text-sm">No summary generated yet. Add some reviews and then generate one!</p>
                )}
                 {reviews.length > 0 && (
                    <div className="mt-4">
                        <Button onClick={handleGenerateSummary} disabled={isSummarizing} size="sm">
                            {isSummarizing ? 'Generating...' : (aiReviewSummary ? 'Regenerate Summary' : 'Generate AI Summary')}
                        </Button>
                        {summaryError && <p className="text-red-400 text-xs mt-2">{summaryError}</p>}
                    </div>
                )}
            </div>

            {/* Reviews Section */}
            <div>
                <h3 className="text-xl font-bold text-white mb-4">Reviews ({reviews.length})</h3>
                <div className="space-y-4 mb-6">
                    {reviews.length > 0 ? reviews.map(review => (
                        <div key={review.id} className="bg-gray-900/50 p-4 rounded-lg border border-gray-700">
                            <div className="flex justify-between items-start">
                                <div>
                                    <p className="font-semibold text-white">{review.author}</p>
                                    <p className="text-xs text-gray-500">{new Date(review.createdAt).toLocaleString()}</p>
                                </div>
                                <StarRating rating={review.rating} size={16} />
                            </div>
                            <p className="text-gray-300 mt-2">{review.text}</p>
                        </div>
                    )) : <p className="text-gray-400">No reviews yet. Be the first to leave one!</p>}
                </div>
                <form onSubmit={handleAddReview} className="bg-gray-900/50 p-4 rounded-lg border border-gray-700">
                    <h4 className="font-semibold text-white mb-2">Leave a Review</h4>
                    <StarRating rating={newRating} onRatingChange={setNewRating} className="mb-2" />
                    <textarea 
                        value={newReviewText}
                        onChange={e => setNewReviewText(e.target.value)}
                        placeholder="Share your thoughts on this itinerary..."
                        className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-teal-500"
                        rows={3}
                    />
                    <Button type="submit" size="sm" className="mt-2" disabled={!newReviewText.trim() || newRating === 0}>Submit Review</Button>
                </form>
            </div>

            {/* Comments Section */}
            <div>
                 <h3 className="text-xl font-bold text-white mb-4">Comments ({comments.length})</h3>
                <div className="space-y-4 mb-6">
                    {comments.length > 0 ? comments.map(comment => (
                         <div key={comment.id} className="bg-gray-900/50 p-4 rounded-lg border border-gray-700">
                            <div className="flex items-center gap-2">
                                <p className="font-semibold text-white">{comment.author}</p>
                                <p className="text-xs text-gray-500">{new Date(comment.createdAt).toLocaleString()}</p>
                            </div>
                            <p className="text-gray-300 mt-1">{comment.text}</p>
                        </div>
                    )) : <p className="text-gray-400">No comments yet.</p>}
                </div>
                <form onSubmit={handleAddComment} className="flex gap-2">
                    <input
                        type="text"
                        value={newCommentText}
                        onChange={e => setNewCommentText(e.target.value)}
                        placeholder="Add a comment..."
                        className="flex-grow bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-teal-500"
                    />
                    <Button type="submit" disabled={!newCommentText.trim()}>Post</Button>
                </form>
            </div>
        </div>
    );
};


const ItineraryDisplay: React.FC<ItineraryDisplayProps> = ({ itinerary, onPlanNewTrip, onUpdateTrip }) => {
    const [activeView, setActiveView] = useState<ItineraryView>('itinerary');
    const [copied, setCopied] = useState(false);

    const currencySymbol = useMemo(() => getCurrencySymbol(itinerary.summary.currency || 'USD'), [itinerary.summary.currency]);

    const handleShare = () => {
        const url = window.location.href;
        navigator.clipboard.writeText(url).then(() => {
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        });
    };

    const handlePrint = () => {
        window.print();
    };
    
    const renderActiveView = () => {
        switch(activeView) {
            case 'itinerary':
                return <ItineraryView dailyItinerary={itinerary.dailyItinerary} currencySymbol={currencySymbol} />;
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
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
            className="bg-gray-800/50 rounded-2xl border border-gray-700 backdrop-blur-sm flex flex-col md:h-[calc(100vh-10rem)] printable-content"
        >
            <div className="p-4 md:p-6 border-b border-gray-700 no-print">
                <div className="flex flex-col md:flex-row justify-between md:items-start gap-4">
                    <div>
                        <h2 className="text-xl sm:text-2xl md:text-3xl font-extrabold text-white tracking-tight">{itinerary.tripTitle}</h2>
                         <div className="mt-2 text-sm text-gray-400">
                             <span>Total Est. Cost: </span>
                             <span className="font-bold text-teal-400">{currencySymbol}{itinerary.summary.totalEstimatedCost.toLocaleString()}</span>
                             <span className="mx-2">|</span>
                             <span>{itinerary.summary.budgetFeedback}</span>
                         </div>
                    </div>
                     <div className="flex-shrink-0 grid grid-cols-3 md:flex items-center gap-3 w-full md:w-auto">
                        <Button onClick={handleShare} variant="secondary" className="w-full">
                            {copied ? <ICONS.CopyIcon /> : <ICONS.ShareIcon />}
                            <span className="hidden sm:inline ml-2">{copied ? 'Copied!' : 'Share'}</span>
                        </Button>
                         <Button onClick={handlePrint} variant="secondary" className="w-full">
                            <ICONS.PrintIcon />
                            <span className="hidden sm:inline ml-2">Print</span>
                        </Button>
                         <Button onClick={onPlanNewTrip} variant="outline" className="w-full">
                            Plan New Trip
                        </Button>
                    </div>
                </div>
            </div>

            <div className="flex flex-col md:flex-row md:flex-1 md:overflow-hidden">
                <nav className="w-full md:w-56 border-b md:border-b-0 md:border-r border-gray-700 p-2 md:p-4 no-print">
                    <div className="flex flex-row md:flex-col gap-2 overflow-x-auto hide-scrollbar">
                        <NavItem active={activeView === 'itinerary'} onClick={() => setActiveView('itinerary')} icon={<ICONS.ListIcon/>} label="Itinerary" />
                        <NavItem active={activeView === 'packing'} onClick={() => setActiveView('packing')} icon={<ICONS.SuitcaseIcon/>} label="Packing List" />
                        <NavItem active={activeView === 'map'} onClick={() => setActiveView('map')} icon={<ICONS.MapIcon/>} label="Map" />
                        <NavItem active={activeView === 'weather'} onClick={() => setActiveView('weather')} icon={<ICONS.CloudIcon/>} label="Weather" />
                        <NavItem active={activeView === 'travel_lodging'} onClick={() => setActiveView('travel_lodging')} icon={<ICONS.TicketIcon/>} label="Travel & Lodging" />
                        <NavItem active={activeView === 'feedback'} onClick={() => setActiveView('feedback')} icon={<ICONS.MessageSquareIcon/>} label="Feedback" />
                    </div>
                </nav>
                <div className="flex flex-col bg-gray-800 md:flex-1 md:overflow-hidden">
                     {renderActiveView()}
                </div>
            </div>
        </motion.div>
    );
};

export default ItineraryDisplay;