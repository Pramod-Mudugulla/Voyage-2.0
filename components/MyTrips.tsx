

import React from 'react';
import { Itinerary } from '../types';
import { ICONS } from '../constants';
import Button from './ui/Button';
import { motion, AnimatePresence } from 'framer-motion';

interface MyTripsProps {
    trips: Itinerary[];
    onViewTrip: (trip: Itinerary) => void;
    onDeleteTrip: (tripId: string) => void;
    onPlanNewTrip: () => void;
}

const TripCard: React.FC<{ trip: Itinerary; onView: () => void; onDelete: () => void; }> = ({ trip, onView, onDelete }) => {
    const destinations = trip.dailyItinerary
        .flatMap(day => day.events.map(event => event.location.name))
        .filter((value, index, self) => self.indexOf(value) === index)
        .slice(0, 3)
        .join(', ');

    return (
        <motion.div
            layout
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
            className="bg-light-card-bg/50 dark:bg-dark-card-bg/30 p-4 rounded-2xl border border-light-divider dark:border-dark-divider flex flex-col justify-between"
        >
            <div>
                <h3 className="text-lg font-bold text-light-text-primary dark:text-dark-text-primary truncate">{trip.tripTitle}</h3>
                <p className="text-sm text-light-text-secondary dark:text-dark-text-secondary mt-2 flex items-center gap-2">
                    <ICONS.MapPinIcon className="w-4 h-4 flex-shrink-0" />
                    <span className="truncate">{destinations || 'No destinations listed'}</span>
                </p>
                <p className="text-sm text-light-text-secondary dark:text-dark-text-secondary mt-1 flex items-center gap-2">
                    <ICONS.CalendarIcon className="w-4 h-4 flex-shrink-0" />
                    {trip.dailyItinerary.length > 0 ? `${trip.dailyItinerary[0]?.date} - ${trip.dailyItinerary[trip.dailyItinerary.length - 1]?.date}`: 'No dates'}
                </p>
            </div>
            <div className="mt-6 flex gap-3">
                <Button onClick={onView} className="flex-1">View</Button>
                <Button onClick={onDelete} variant="secondary" size="md" className="p-0 h-10 w-10 flex-shrink-0">
                    <ICONS.XIcon className="w-5 h-5" />
                </Button>
            </div>
        </motion.div>
    );
};

const MyTrips: React.FC<MyTripsProps> = ({ trips, onViewTrip, onDeleteTrip, onPlanNewTrip }) => {
    return (
        <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
            className="max-w-screen-lg mx-auto"
        >
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
                <h2 className="text-3xl font-bold text-light-text-primary dark:text-dark-text-primary">My Trips</h2>
                <Button onClick={onPlanNewTrip} className="w-full sm:w-auto">
                    <ICONS.PlusIcon className="mr-2" /> Plan New Trip
                </Button>
            </div>
            <AnimatePresence>
                {trips.length > 0 ? (
                    <motion.div 
                        layout
                        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {trips.map(trip => (
                            <TripCard
                                key={trip.id}
                                trip={trip}
                                onView={() => onViewTrip(trip)}
                                onDelete={() => onDeleteTrip(trip.id)}
                            />
                        ))}
                    </motion.div>
                ) : (
                    <div className="text-center py-16 bg-light-bg/50 dark:bg-dark-bg/20 rounded-2xl border border-dashed border-light-divider dark:border-dark-divider">
                        <ICONS.BookOpenIcon className="mx-auto w-12 h-12 text-light-divider dark:text-dark-divider" />
                        <h3 className="mt-4 text-xl font-semibold text-light-text-primary dark:text-dark-text-primary">No saved trips yet</h3>
                        <p className="mt-2 text-light-text-secondary dark:text-dark-text-secondary">Start planning your next adventure to see it here.</p>
                    </div>
                )}
            </AnimatePresence>
        </motion.div>
    );
};

export default MyTrips;