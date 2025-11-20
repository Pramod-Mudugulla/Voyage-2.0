
import React, { useState, useEffect } from 'react';
import { Booking } from '../../types';
import { ICONS, getCurrencySymbol } from '../../constants';
import Button from '../ui/Button';
import { motion } from 'framer-motion';
import * as storageService from '../../services/storageService';
import { useToast } from '../../contexts/ToastContext';

interface HostBookingsProps {
    hostId: string;
}

const BookingCard: React.FC<{ booking: Booking; onUpdateStatus: (id: string, status: any) => void }> = ({ booking, onUpdateStatus }) => {
    const currencySymbol = getCurrencySymbol(booking.currency);
    const statusColors = {
        pending: 'bg-yellow-100 text-yellow-800 border-yellow-300',
        confirmed: 'bg-green-100 text-green-800 border-green-300',
        cancelled: 'bg-red-100 text-red-800 border-red-300',
        completed: 'bg-gray-100 text-gray-800 border-gray-300',
    };

    return (
        <motion.div 
            layout
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="bg-light-card-bg dark:bg-dark-card-bg p-6 rounded-xl border-2 border-light-text-primary dark:border-dark-text-primary shadow-sm mb-4"
        >
            <div className="flex flex-col md:flex-row justify-between gap-4">
                <div className="flex items-start gap-4">
                    <img src={booking.travelerProfilePic} alt={booking.travelerName} className="w-12 h-12 rounded-full border-2 border-light-divider" />
                    <div>
                        <h4 className="font-bold text-lg text-light-text-primary dark:text-dark-text-primary">{booking.travelerName}</h4>
                        <p className="text-sm text-light-text-secondary dark:text-dark-text-secondary">{booking.packageTitle}</p>
                        <div className="flex gap-3 mt-2 text-sm">
                             <span className="flex items-center gap-1 text-light-text-secondary dark:text-dark-text-secondary">
                                 <ICONS.CalendarIcon className="w-4 h-4" /> {new Date(booking.travelDate).toLocaleDateString()}
                             </span>
                             <span className="flex items-center gap-1 text-light-text-secondary dark:text-dark-text-secondary">
                                 <ICONS.UsersIcon className="w-4 h-4" /> {booking.peopleCount} People
                             </span>
                        </div>
                    </div>
                </div>
                
                <div className="flex flex-col items-end gap-2">
                    <span className={`px-3 py-1 rounded-full text-xs font-bold border ${statusColors[booking.status]}`}>
                        {booking.status.toUpperCase()}
                    </span>
                    <p className="font-bold text-xl text-light-text-primary dark:text-dark-text-primary">
                        {currencySymbol}{booking.totalAmount.toLocaleString()}
                    </p>
                </div>
            </div>

            {booking.status === 'pending' && (
                <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-light-divider dark:border-dark-divider">
                    <Button size="sm" variant="outline" className="text-red-500 hover:text-red-600" onClick={() => onUpdateStatus(booking.id, 'cancelled')}>
                        Decline
                    </Button>
                    <Button size="sm" onClick={() => onUpdateStatus(booking.id, 'confirmed')}>
                        Approve Booking
                    </Button>
                </div>
            )}
        </motion.div>
    );
};

const HostBookings: React.FC<HostBookingsProps> = ({ hostId }) => {
    const [bookings, setBookings] = useState<Booking[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const { addToast } = useToast();

    useEffect(() => {
        const loadBookings = async () => {
            try {
                const data = await storageService.getBookingsForHost(hostId);
                setBookings(data);
            } catch (error) {
                addToast("Failed to load bookings", "error");
            } finally {
                setIsLoading(false);
            }
        };
        loadBookings();
    }, [hostId, addToast]);

    const handleUpdateStatus = async (bookingId: string, status: 'confirmed' | 'cancelled') => {
        try {
            const updated = await storageService.updateBookingStatus(bookingId, status);
            setBookings(prev => prev.map(b => b.id === bookingId ? updated : b));
            addToast(`Booking ${status}`, status === 'confirmed' ? 'success' : 'info');
        } catch (error) {
            addToast("Failed to update booking", "error");
        }
    };

    if (isLoading) return <div className="p-8 text-center">Loading...</div>;

    return (
        <div className="space-y-6">
            <h2 className="text-2xl font-bold text-light-text-primary dark:text-dark-text-primary">Manage Bookings</h2>
            
            {bookings.length === 0 ? (
                <div className="text-center py-12 bg-light-bg dark:bg-dark-bg rounded-xl border-2 border-dashed border-light-text-primary/20">
                    <p className="text-light-text-secondary dark:text-dark-text-secondary">No bookings yet.</p>
                </div>
            ) : (
                <div className="space-y-4">
                    {bookings.map(booking => (
                        <BookingCard key={booking.id} booking={booking} onUpdateStatus={handleUpdateStatus} />
                    ))}
                </div>
            )}
        </div>
    );
};

export default HostBookings;
