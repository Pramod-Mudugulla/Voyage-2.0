
import React, { useState, useEffect } from 'react';
import { TravelPackage, Itinerary, DailyPlan, ActivityCategory, Event } from '../../types';
import { ICONS, getCurrencySymbol } from '../../constants';
import Button from '../ui/Button';
import Input from '../ui/Input';
import { motion, AnimatePresence } from 'framer-motion';
import { useToast } from '../../contexts/ToastContext';

interface PackageBuilderProps {
    initialPackage?: TravelPackage | null;
    hostName: string;
    onSave: (pkg: Partial<TravelPackage>) => Promise<void>;
    onCancel: () => void;
}

type BuilderTab = 'details' | 'itinerary' | 'logistics';

const PackageBuilder: React.FC<PackageBuilderProps> = ({ initialPackage, hostName, onSave, onCancel }) => {
    const { addToast } = useToast();
    const [activeTab, setActiveTab] = useState<BuilderTab>('details');
    const [isSaving, setIsSaving] = useState(false);

    const [pkg, setPkg] = useState<Partial<TravelPackage>>(initialPackage || {
        title: '',
        description: '',
        price: 0,
        currency: 'USD',
        coverImage: '',
        galleryImages: [],
        inclusions: [],
        exclusions: [],
        destinations: [],
        durationDays: 1,
        capacity: { min: 1, max: 12, current: 0 },
        published: false,
        itinerary: {
            id: Date.now().toString(),
            tripTitle: 'New Trip',
            people: 1,
            summary: {
                totalEstimatedCost: 0,
                budgetFeedback: '',
                currency: 'USD',
                weatherForecasts: []
            },
            dailyItinerary: [],
            travelAndStay: { travel: [], stay: [] },
            packingList: []
        }
    });

    // Calculate financials
    const estimatedCost = pkg.itinerary?.summary.totalEstimatedCost || 0;
    const profitMargin = (pkg.price || 0) - estimatedCost;
    const marginPercent = pkg.price ? ((profitMargin / pkg.price) * 100).toFixed(1) : '0';

    const handleBasicChange = (field: keyof TravelPackage, value: any) => {
        setPkg(prev => ({ ...prev, [field]: value }));
    };

    const handleItineraryChange = (field: keyof Itinerary, value: any) => {
        setPkg(prev => ({
            ...prev,
            itinerary: { ...prev.itinerary!, [field]: value }
        }));
    };

    const addSkeletonDay = () => {
        const currentDays = pkg.itinerary?.dailyItinerary || [];
        const nextDayNum = currentDays.length + 1;
        
        const skeletonEvents: Event[] = [
            {
                startTime: '09:00',
                title: 'Morning Activity',
                description: 'Breakfast and morning exploration.',
                category: ActivityCategory.Dining,
                estimatedCost: 20,
                location: { name: 'City Center', latitude: 0, longitude: 0 }
            },
            {
                startTime: '14:00',
                title: 'Afternoon Tour',
                description: 'Guided tour of local landmarks.',
                category: ActivityCategory.Activity,
                estimatedCost: 50,
                location: { name: 'Landmark', latitude: 0, longitude: 0 }
            },
            {
                startTime: '19:00',
                title: 'Evening Leisure',
                description: 'Dinner and free time.',
                category: ActivityCategory.Dining,
                estimatedCost: 40,
                location: { name: 'Restaurant District', latitude: 0, longitude: 0 }
            }
        ];

        const newDay: DailyPlan = {
            day: nextDayNum,
            date: new Date().toISOString().split('T')[0], // Placeholder
            dailySummary: 'A full day of adventure.',
            events: skeletonEvents
        };

        const updatedDays = [...currentDays, newDay];
        
        // Recalculate cost
        const dayCost = skeletonEvents.reduce((sum, e) => sum + e.estimatedCost, 0);
        const newTotalCost = (pkg.itinerary?.summary.totalEstimatedCost || 0) + dayCost;

        setPkg(prev => ({
            ...prev,
            durationDays: updatedDays.length,
            itinerary: {
                ...prev.itinerary!,
                dailyItinerary: updatedDays,
                summary: { ...prev.itinerary!.summary, totalEstimatedCost: newTotalCost }
            }
        }));
        
        addToast(`Day ${nextDayNum} skeleton added!`, 'success');
    };

    const updateEvent = (dayIndex: number, eventIndex: number, field: keyof Event, value: any) => {
        const days = [...(pkg.itinerary?.dailyItinerary || [])];
        const day = { ...days[dayIndex] };
        const events = [...day.events];
        const oldCost = events[eventIndex].estimatedCost || 0;
        
        events[eventIndex] = { ...events[eventIndex], [field]: value };
        day.events = events;
        days[dayIndex] = day;

        // Update total cost if cost changed
        let newTotalCost = pkg.itinerary?.summary.totalEstimatedCost || 0;
        if (field === 'estimatedCost') {
            const diff = Number(value) - oldCost;
            newTotalCost += diff;
        }

        setPkg(prev => ({
            ...prev,
            itinerary: {
                ...prev.itinerary!,
                dailyItinerary: days,
                summary: { ...prev.itinerary!.summary, totalEstimatedCost: newTotalCost }
            }
        }));
    };

    const removeDay = (index: number) => {
        const days = [...(pkg.itinerary?.dailyItinerary || [])];
        const removedDay = days.splice(index, 1)[0];
        
        // Recalculate day numbers
        const reorderedDays = days.map((d, i) => ({ ...d, day: i + 1 }));
        
        // Remove cost
        const removedCost = removedDay.events.reduce((sum, e) => sum + e.estimatedCost, 0);
        const newTotalCost = (pkg.itinerary?.summary.totalEstimatedCost || 0) - removedCost;

        setPkg(prev => ({
            ...prev,
            durationDays: reorderedDays.length,
            itinerary: {
                ...prev.itinerary!,
                dailyItinerary: reorderedDays,
                summary: { ...prev.itinerary!.summary, totalEstimatedCost: newTotalCost }
            }
        }));
    };

    const handleSave = async () => {
        if (!pkg.title || !pkg.price) {
            addToast("Title and Price are required.", "error");
            return;
        }
        setIsSaving(true);
        try {
            // Ensure host name is set
            const finalPkg = { ...pkg, hostName };
            await onSave(finalPkg);
        } catch (error) {
            console.error(error);
            addToast("Failed to save package", "error");
        } finally {
            setIsSaving(false);
        }
    };

    const handleArrayChange = (field: 'inclusions' | 'exclusions' | 'tags', index: number, value: string) => {
        const arr = [...(pkg[field] || [])];
        arr[index] = value;
        setPkg(prev => ({ ...prev, [field]: arr }));
    };

    const addArrayItem = (field: 'inclusions' | 'exclusions' | 'tags') => {
        setPkg(prev => ({ ...prev, [field]: [...(prev[field] || []), ""] }));
    };

    const removeArrayItem = (field: 'inclusions' | 'exclusions' | 'tags', index: number) => {
        const arr = [...(pkg[field] || [])];
        arr.splice(index, 1);
        setPkg(prev => ({ ...prev, [field]: arr }));
    };

    return (
        <div className="max-w-6xl mx-auto bg-light-bg dark:bg-dark-bg min-h-screen flex flex-col">
            {/* Header */}
            <div className="sticky top-20 z-30 bg-light-bg/95 dark:bg-dark-bg/95 backdrop-blur-md border-b-2 border-light-divider dark:border-dark-divider p-4 flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-extrabold text-light-text-primary dark:text-dark-text-primary">Package Builder</h1>
                    <p className="text-sm text-light-text-secondary dark:text-dark-text-secondary">
                        {pkg.title || 'Untitled Package'} • {pkg.durationDays} Days • {pkg.itinerary?.dailyItinerary.length} Skeleton Days
                    </p>
                </div>
                <div className="flex gap-3">
                    <div className="hidden md:flex flex-col items-end mr-4">
                         <span className="text-xs font-bold uppercase text-light-text-secondary">Est. Profit</span>
                         <span className={`text-sm font-bold ${profitMargin >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                            {getCurrencySymbol(pkg.currency || 'USD')}{profitMargin.toLocaleString()} ({marginPercent}%)
                         </span>
                    </div>
                    <Button variant="secondary" onClick={onCancel}>Cancel</Button>
                    <Button onClick={handleSave} disabled={isSaving}>
                        {isSaving ? <ICONS.LoaderIcon className="animate-spin w-5 h-5" /> : 'Save Package'}
                    </Button>
                </div>
            </div>

            {/* Tabs */}
            <div className="flex border-b-2 border-light-divider dark:border-dark-divider px-4 bg-light-card-bg dark:bg-dark-card-bg">
                {[
                    { id: 'details', label: 'Package Details', icon: <ICONS.BriefcaseIcon className="w-4 h-4"/> },
                    { id: 'itinerary', label: 'Itinerary Builder', icon: <ICONS.MapIcon className="w-4 h-4"/> },
                    { id: 'logistics', label: 'Logistics & Inclusions', icon: <ICONS.ListIcon className="w-4 h-4"/> },
                ].map(tab => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id as BuilderTab)}
                        className={`flex items-center gap-2 px-6 py-4 font-bold text-sm transition-colors border-b-4 -mb-0.5 ${activeTab === tab.id ? 'border-accent dark:border-dark-accent text-light-text-primary dark:text-dark-text-primary' : 'border-transparent text-light-text-secondary dark:text-dark-text-secondary hover:text-light-text-primary dark:hover:text-dark-text-primary'}`}
                    >
                        {tab.icon} {tab.label}
                    </button>
                ))}
            </div>

            {/* Content */}
            <div className="p-6 flex-grow overflow-y-auto">
                {activeTab === 'details' && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6 max-w-3xl mx-auto">
                        <div className="bg-light-card-bg dark:bg-dark-card-bg p-6 rounded-2xl border-2 border-light-text-primary dark:border-dark-text-primary shadow-sm">
                            <h3 className="text-xl font-bold text-light-text-primary dark:text-dark-text-primary mb-4">Basic Info</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="col-span-2">
                                    <Input label="Package Title" value={pkg.title} onChange={(e) => handleBasicChange('title', e.target.value)} placeholder="e.g., 10-Day Bali Retreat" />
                                </div>
                                <div>
                                    <Input label="Selling Price" type="number" value={pkg.price} onChange={(e) => handleBasicChange('price', Number(e.target.value))} />
                                    <p className="text-xs text-light-text-secondary mt-1">Est. Cost: {getCurrencySymbol(pkg.currency || 'USD')}{estimatedCost}</p>
                                </div>
                                <div>
                                    <Input label="Currency" value={pkg.currency} onChange={(e) => handleBasicChange('currency', e.target.value)} />
                                </div>
                                <div className="col-span-2">
                                    <label className="block text-sm font-bold text-light-text-secondary dark:text-dark-text-secondary mb-1.5">Marketing Description</label>
                                    <textarea 
                                        className="w-full bg-light-bg dark:bg-dark-bg border-2 border-light-text-primary dark:border-dark-text-primary rounded-lg px-4 py-3 text-light-text-primary dark:text-dark-text-primary focus:outline-none focus:ring-2 focus:ring-accent"
                                        rows={4}
                                        value={pkg.description}
                                        onChange={(e) => handleBasicChange('description', e.target.value)}
                                    />
                                </div>
                                <div className="col-span-2">
                                    <Input label="Cover Image URL" value={pkg.coverImage} onChange={(e) => handleBasicChange('coverImage', e.target.value)} placeholder="https://..." />
                                    {pkg.coverImage && (
                                        <img src={pkg.coverImage} alt="Preview" className="mt-2 h-40 w-full object-cover rounded-lg border border-light-divider" />
                                    )}
                                </div>
                            </div>
                        </div>

                        <div className="bg-light-card-bg dark:bg-dark-card-bg p-6 rounded-2xl border-2 border-light-text-primary dark:border-dark-text-primary shadow-sm">
                             <h3 className="text-xl font-bold text-light-text-primary dark:text-dark-text-primary mb-4">Capacity & Dates</h3>
                             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <Input label="Min Group Size" type="number" value={pkg.capacity?.min} onChange={(e) => setPkg(p => ({...p, capacity: {...p.capacity!, min: Number(e.target.value)}}))} />
                                <Input label="Max Group Size" type="number" value={pkg.capacity?.max} onChange={(e) => setPkg(p => ({...p, capacity: {...p.capacity!, max: Number(e.target.value)}}))} />
                                <Input label="Start Date (Fixed Trip)" type="date" value={pkg.startDate || ''} onChange={(e) => handleBasicChange('startDate', e.target.value)} />
                                <Input label="End Date" type="date" value={pkg.endDate || ''} onChange={(e) => handleBasicChange('endDate', e.target.value)} />
                             </div>
                        </div>
                    </motion.div>
                )}

                {activeTab === 'itinerary' && (
                     <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-4xl mx-auto space-y-8">
                        <div className="flex justify-between items-center">
                            <h3 className="text-2xl font-bold text-light-text-primary dark:text-dark-text-primary">Day-by-Day Plan</h3>
                            <Button onClick={addSkeletonDay}>
                                <ICONS.PlusIcon className="w-5 h-5 mr-2" /> Add Skeleton Day
                            </Button>
                        </div>

                        <div className="space-y-6">
                            {pkg.itinerary?.dailyItinerary.length === 0 && (
                                <div className="text-center py-12 border-2 border-dashed border-light-divider dark:border-dark-divider rounded-xl">
                                    <p className="text-light-text-secondary dark:text-dark-text-secondary mb-4">Start building your trip structure.</p>
                                    <Button variant="outline" onClick={addSkeletonDay}>Initialize with Day 1</Button>
                                </div>
                            )}

                            {pkg.itinerary?.dailyItinerary.map((day, dayIndex) => (
                                <div key={dayIndex} className="bg-light-card-bg dark:bg-dark-card-bg rounded-xl border-2 border-light-text-primary dark:border-dark-text-primary overflow-hidden">
                                    <div className="bg-light-bg dark:bg-dark-bg p-4 border-b-2 border-light-divider dark:border-dark-divider flex justify-between items-center">
                                        <h4 className="font-bold text-lg text-light-text-primary dark:text-dark-text-primary">Day {day.day}</h4>
                                        <Button size="sm" variant="secondary" onClick={() => removeDay(dayIndex)} className="text-red-500"><ICONS.XIcon className="w-4 h-4"/></Button>
                                    </div>
                                    
                                    <div className="p-4 space-y-4">
                                        <Input 
                                            placeholder="Daily Summary (e.g. Arrival in Rome)" 
                                            value={day.dailySummary} 
                                            onChange={(e) => {
                                                const days = [...pkg.itinerary!.dailyItinerary];
                                                days[dayIndex] = { ...days[dayIndex], dailySummary: e.target.value };
                                                setPkg(p => ({ ...p, itinerary: { ...p.itinerary!, dailyItinerary: days } }));
                                            }}
                                            className="font-semibold"
                                        />

                                        <div className="space-y-4 pl-4 border-l-2 border-light-divider dark:border-dark-divider">
                                            {day.events.map((event, eventIndex) => (
                                                <div key={eventIndex} className="grid grid-cols-1 md:grid-cols-12 gap-2 bg-light-bg/50 dark:bg-dark-bg/50 p-3 rounded-lg">
                                                    <div className="md:col-span-2">
                                                        <Input 
                                                            type="time" 
                                                            value={event.startTime} 
                                                            onChange={(e) => updateEvent(dayIndex, eventIndex, 'startTime', e.target.value)} 
                                                            className="text-sm"
                                                        />
                                                    </div>
                                                    <div className="md:col-span-4">
                                                         <Input 
                                                            placeholder="Title" 
                                                            value={event.title} 
                                                            onChange={(e) => updateEvent(dayIndex, eventIndex, 'title', e.target.value)} 
                                                            className="font-medium"
                                                        />
                                                    </div>
                                                    <div className="md:col-span-3">
                                                        <Input 
                                                            placeholder="Location" 
                                                            value={event.location.name} 
                                                            onChange={(e) => updateEvent(dayIndex, eventIndex, 'location', { ...event.location, name: e.target.value })} 
                                                            className="text-sm"
                                                        />
                                                    </div>
                                                    <div className="md:col-span-2">
                                                        <Input 
                                                            type="number" 
                                                            placeholder="Cost" 
                                                            value={event.estimatedCost} 
                                                            onChange={(e) => updateEvent(dayIndex, eventIndex, 'estimatedCost', Number(e.target.value))} 
                                                            className="text-sm"
                                                        />
                                                    </div>
                                                    <div className="md:col-span-1 flex justify-end">
                                                        <button 
                                                            onClick={() => {
                                                                const days = [...pkg.itinerary!.dailyItinerary];
                                                                days[dayIndex].events.splice(eventIndex, 1);
                                                                setPkg(p => ({ ...p, itinerary: { ...p.itinerary!, dailyItinerary: days } }));
                                                            }}
                                                            className="text-red-400 hover:text-red-600"
                                                        >
                                                            <ICONS.XIcon className="w-5 h-5" />
                                                        </button>
                                                    </div>
                                                    <div className="md:col-span-12">
                                                        <textarea
                                                            placeholder="Description"
                                                            className="w-full bg-transparent text-sm text-light-text-secondary dark:text-dark-text-secondary focus:outline-none border-b border-dashed border-light-divider focus:border-accent resize-none"
                                                            rows={1}
                                                            value={event.description}
                                                            onChange={(e) => updateEvent(dayIndex, eventIndex, 'description', e.target.value)}
                                                        />
                                                    </div>
                                                </div>
                                            ))}
                                            <Button 
                                                size="sm" 
                                                variant="secondary" 
                                                onClick={() => {
                                                    const days = [...pkg.itinerary!.dailyItinerary];
                                                    days[dayIndex].events.push({
                                                        startTime: '12:00',
                                                        title: 'New Activity',
                                                        description: '',
                                                        category: ActivityCategory.Activity,
                                                        estimatedCost: 0,
                                                        location: { name: '', latitude: 0, longitude: 0 }
                                                    });
                                                    setPkg(p => ({ ...p, itinerary: { ...p.itinerary!, dailyItinerary: days } }));
                                                }}
                                            >
                                                + Add Event
                                            </Button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                     </motion.div>
                )}

                {activeTab === 'logistics' && (
                     <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-3xl mx-auto space-y-6">
                        <div className="bg-light-card-bg dark:bg-dark-card-bg p-6 rounded-2xl border-2 border-light-text-primary dark:border-dark-text-primary shadow-sm">
                            <h3 className="text-xl font-bold text-light-text-primary dark:text-dark-text-primary mb-4">What's Included?</h3>
                            {pkg.inclusions?.map((item, i) => (
                                <div key={i} className="flex gap-2 mb-2">
                                    <Input value={item} onChange={e => handleArrayChange('inclusions', i, e.target.value)} placeholder="e.g. Airport Transfers" />
                                    <Button variant="secondary" onClick={() => removeArrayItem('inclusions', i)}><ICONS.XIcon className="w-4 h-4"/></Button>
                                </div>
                            ))}
                            <Button size="sm" variant="outline" onClick={() => addArrayItem('inclusions')}>+ Add Inclusion</Button>
                        </div>

                        <div className="bg-light-card-bg dark:bg-dark-card-bg p-6 rounded-2xl border-2 border-light-text-primary dark:border-dark-text-primary shadow-sm">
                            <h3 className="text-xl font-bold text-light-text-primary dark:text-dark-text-primary mb-4">What's Excluded?</h3>
                            {pkg.exclusions?.map((item, i) => (
                                <div key={i} className="flex gap-2 mb-2">
                                    <Input value={item} onChange={e => handleArrayChange('exclusions', i, e.target.value)} placeholder="e.g. International Flights" />
                                    <Button variant="secondary" onClick={() => removeArrayItem('exclusions', i)}><ICONS.XIcon className="w-4 h-4"/></Button>
                                </div>
                            ))}
                            <Button size="sm" variant="outline" onClick={() => addArrayItem('exclusions')}>+ Add Exclusion</Button>
                        </div>
                     </motion.div>
                )}
            </div>
        </div>
    );
};

export default PackageBuilder;
