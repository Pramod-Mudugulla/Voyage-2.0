import React from 'react';
import { Itinerary } from '../types';
import { ICONS } from '../constants';
import Button from './ui/Button';
import { motion, AnimatePresence } from 'framer-motion';
import { EmptyStateIllustration } from './icons/Illustrations';

interface MyTripsProps {
    trips: Itinerary[];
    onViewTrip: (trip: Itinerary) => void;
    onDeleteTrip: (tripId: string) => void;
    onPlanNewTrip: () => void;
    deletingTripId: string | null;
}

const TripCard: React.FC<{ trip: Itinerary; onView: () => void; onDelete: () => void; isDeleting: boolean; }> = React.memo(({ trip, onView, onDelete, isDeleting }) => {
    const destinations = trip.dailyItinerary
        .flatMap(day => day.events.map(event => event.location.name))
        .filter((value, index, self) => self.indexOf(value) === index)
        .slice(0, 3)
        .join(', ');

    return (
        <motion.div
            layout
            initial={{ opacity: 0, y: 50, rotate: -5 }}
            animate={{ opacity: 1, y: 0, rotate: 0 }}
            exit={{ opacity: 0, y: -50, transition: { duration: 0.2 } }}
            whileHover={{ scale: 1.05, rotate: 2 }}
            transition={{ type: "spring", stiffness: 200, damping: 15 }}
            className="bg-light-card-bg dark:bg-dark-card-bg p-4 rounded-2xl border-2 border-light-text-primary dark:border-dark-text-primary flex flex-col justify-between shadow-[4px_4px_0px_#1E293B] dark:shadow-[4px_4px_0px_#F0F8FF]"
        >
            <div>
                <h3 className="text-xl font-extrabold text-light-text-primary dark:text-dark-text-primary truncate">{trip.tripTitle}</h3>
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
                <Button onClick={onView} className="flex-1" disabled={isDeleting}>View</Button>
                <Button onClick={onDelete} variant="secondary" size="md" className="p-0 h-10 w-10 flex-shrink-0" disabled={isDeleting}>
                    {isDeleting ? <ICONS.LoaderIcon className="w-5 h-5 animate-spin"/> : <ICONS.XIcon className="w-5 h-5" />}
                </Button>
            </div>
        </motion.div>
    );
});

const MyTrips: React.FC<MyTripsProps> = ({ trips, onViewTrip, onDeleteTrip, onPlanNewTrip, deletingTripId }) => {
    return (
        <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
            className="max-w-screen-lg mx-auto"
        >
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
                <h2 className="text-4xl font-extrabold text-light-text-primary dark:text-dark-text-primary">My Trips</h2>
                <Button onClick={onPlanNewTrip} className="w-full sm:w-auto">
                    <ICONS.PlusIcon className="mr-2" /> Plan New Trip
                </Button>
            </div>
            
            <AnimatePresence>
                {trips.length > 0 ? (
                    <motion.div 
                        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
                        variants={{
                            hidden: { opacity: 0 },
                            visible: {
                                opacity: 1,
                                transition: {
                                    staggerChildren: 0.1
                                }
                            }
                        }}
                        initial="hidden"
                        animate="visible"
                    >
                        {trips.map(trip => (
                            <TripCard
                                key={trip.id}
                                trip={trip}
                                onView={() => onViewTrip(trip)}
                                onDelete={() => onDeleteTrip(trip.id)}
                                isDeleting={deletingTripId === trip.id}
                            />
                        ))}
                    </motion.div>
                ) : (
                        <motion.div
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.8 }}
                        className="col-span-1 md:col-span-2 lg:col-span-3 text-center py-16 bg-light-card-bg/50 dark:bg-dark-card-bg/20 rounded-2xl border-2 border-dashed border-light-text-primary/50 dark:border-dark-text-primary/50"
                        >
                        <EmptyStateIllustration className="mx-auto w-32 h-32 text-light-divider dark:text-dark-divider" />
                        <h3 className="mt-4 text-2xl font-extrabold text-light-text-primary dark:text-dark-text-primary">No saved trips yet</h3>
                        <p className="mt-2 text-light-text-secondary dark:text-dark-text-secondary">Start planning your next adventure to see it here.</p>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default MyTrips;