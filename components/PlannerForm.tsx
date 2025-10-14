import React, { useState, useCallback, useEffect } from 'react';
import { TripPlanForm, PlanType, InterCityTravel, RentalVehicle, LocalCommute, MultiCityDestination, Pace, Quality } from '../types';
import { PLAN_TYPES, INTER_CITY_TRAVEL_MODES, RENTAL_VEHICLES, LOCAL_COMMUTE_MODES, MOODS, CURRENCIES, ICONS, PACE_OPTIONS, INTERESTS, DIETARY_PREFERENCES, POPULAR_DESTINATIONS, POPULAR_ACTIVITIES, QUALITY_OPTIONS } from '../constants';
import Button from './ui/Button';
import Input from './ui/Input';
import Select from './ui/Select';
import AutocompleteInput from './ui/AutocompleteInput';
import { motion, AnimatePresence } from 'framer-motion';

interface PlannerFormProps {
    onGeneratePlan: (formData: TripPlanForm) => void;
    isLoading: boolean;
    apiError: string | null;
    defaultCurrency: string;
}

const FormSection: React.FC<{
    title: string;
    children: React.ReactNode;
    isOpen: boolean;
    onToggle: () => void;
}> = ({ title, children, isOpen, onToggle }) => (
    <div className="border-t border-gray-700 pt-6 first:border-t-0 first:pt-0">
        <button
            type="button"
            className="w-full flex justify-between items-center text-left"
            onClick={onToggle}
            aria-expanded={isOpen}
        >
            <h3 className="text-lg font-semibold text-gray-200">{title}</h3>
            <motion.div animate={{ rotate: isOpen ? 0 : -90 }} transition={{ duration: 0.2 }}>
                <ICONS.ChevronDownIcon className="w-5 h-5 text-gray-400" />
            </motion.div>
        </button>
        <AnimatePresence initial={false}>
            {isOpen && (
                <motion.div
                    key="content"
                    initial="collapsed"
                    animate="open"
                    exit="collapsed"
                    variants={{
                        open: { opacity: 1, height: 'auto', marginTop: '1.5rem' },
                        collapsed: { opacity: 0, height: 0, marginTop: '0rem' }
                    }}
                    transition={{ duration: 0.3, ease: [0.04, 0.62, 0.23, 0.98] }}
                    className="overflow-hidden"
                >
                    <div className="space-y-4">
                        {children}
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    </div>
);


const PlannerForm: React.FC<PlannerFormProps> = ({ onGeneratePlan, isLoading, apiError, defaultCurrency }) => {
    const [formData, setFormData] = useState<TripPlanForm>({
        planType: PlanType.DestinationOnly,
        destinations: [{ id: 1, name: '' }],
        budget: 1000,
        currency: defaultCurrency,
        people: 1,
        startDate: '',
        endDate: '',
        travelRadius: 50,
        moods: ['Adventurous'],
        rentalVehicle: RentalVehicle.None,
        rentalVehicleCount: 0,
        localCommute: [LocalCommute.PublicTransport, LocalCommute.Walking],
        pace: Pace.Moderate,
        quality: Quality.Moderate,
        interests: [],
        dietaryPreferences: [],
        activityPreferences: [],
        includeUnderratedPlaces: false,
    });
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [moodInput, setMoodInput] = useState('');
    const [openSections, setOpenSections] = useState<Set<string>>(new Set(['Trip Basics']));

    const toggleSection = (title: string) => {
        setOpenSections(prev => {
            const newSet = new Set(prev);
            if (newSet.has(title)) {
                newSet.delete(title);
            } else {
                newSet.add(title);
            }
            return newSet;
        });
    };

    useEffect(() => {
        setFormData(prev => ({ ...prev, currency: defaultCurrency }));
    }, [defaultCurrency]);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handlePlanTypeChange = (value: PlanType) => {
        setFormData(prev => ({
            ...prev,
            planType: value,
            origin: value === PlanType.DestinationOnly ? undefined : prev.origin,
            interCityTravel: (value === PlanType.FullTrip || value === PlanType.MultiCity) ? (prev.interCityTravel || InterCityTravel.Flight) : undefined,
        }));
    };
    
    const handleAddMood = (mood: string) => {
        const newMood = mood.trim();
        if (newMood && !formData.moods.includes(newMood)) {
            setFormData(prev => ({ ...prev, moods: [...prev.moods, newMood] }));
        }
    };
    
    const handleRemoveMood = (moodToRemove: string) => {
        setFormData(prev => ({
            ...prev,
            moods: prev.moods.filter(m => m !== moodToRemove),
        }));
    };

    const handleMoodKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter' || e.key === ',') {
            e.preventDefault();
            handleAddMood(moodInput);
            setMoodInput('');
        }
    };


    const handleInterestChange = (interest: string) => {
        setFormData(prev => ({
            ...prev,
            interests: prev.interests.includes(interest)
                ? prev.interests.filter(i => i !== interest)
                : [...prev.interests, interest],
        }));
    };

    const handleActivityPreferenceChange = (activity: string) => {
        setFormData(prev => ({
            ...prev,
            activityPreferences: prev.activityPreferences.includes(activity)
                ? prev.activityPreferences.filter(a => a !== activity)
                : [...prev.activityPreferences, activity],
        }));
    };

    const handleDietaryChange = (preference: string) => {
        setFormData(prev => ({
            ...prev,
            dietaryPreferences: prev.dietaryPreferences.includes(preference)
                ? prev.dietaryPreferences.filter(p => p !== preference)
                : [...prev.dietaryPreferences, preference],
        }));
    };

    const handleDestinationChange = (id: number, value: string) => {
        setFormData(prev => ({
            ...prev,
            destinations: prev.destinations.map(d => d.id === id ? { ...d, name: value } : d),
        }));
    };

    const addDestination = () => {
        setFormData(prev => ({
            ...prev,
            destinations: [...prev.destinations, { id: Date.now(), name: '' }],
        }));
    };

    const removeDestination = (id: number) => {
        setFormData(prev => ({
            ...prev,
            destinations: prev.destinations.filter(d => d.id !== id),
        }));
    };

    const handleLocalCommuteChange = (mode: LocalCommute) => {
        setFormData(prev => ({
            ...prev,
            localCommute: prev.localCommute.includes(mode)
                ? prev.localCommute.filter(m => m !== mode)
                : [...prev.localCommute, mode],
        }));
    };
    
    // FIX: Replaced useMemo with validation inside handleSubmit to fix scoping issues with newErrors and avoid side-effects in useMemo.
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        
        const newErrors: Record<string, string> = {};
        if (formData.planType !== PlanType.DestinationOnly && !formData.origin?.trim()) {
            newErrors.origin = "Origin is required for this plan type.";
        }
        if (formData.destinations.some(d => !d.name.trim())) {
            newErrors.destinations = "All destination fields must be filled.";
        }
        if (!formData.startDate) newErrors.startDate = "Start date is required.";
        if (!formData.endDate) newErrors.endDate = "End date is required.";
        if (formData.startDate && formData.endDate && formData.startDate > formData.endDate) {
            newErrors.endDate = "End date cannot be before start date.";
        }
        if (formData.budget <= 0) newErrors.budget = "Budget must be positive.";
        if (formData.people <= 0) newErrors.people = "At least one person is required.";
        if (formData.moods.length === 0) newErrors.moods = "Select at least one mood.";
        
        setErrors(newErrors);
        
        if (Object.keys(newErrors).length === 0) {
            onGeneratePlan(formData);
        } else {
             // Open sections with errors
             const sectionsWithErrors: Set<string> = new Set(openSections);
             if (newErrors.origin || newErrors.destinations || newErrors.startDate || newErrors.endDate) {
                 sectionsWithErrors.add('Trip Basics');
             }
             if (newErrors.budget || newErrors.people) {
                 sectionsWithErrors.add('Budget & Group');
             }
             if (newErrors.moods) {
                 sectionsWithErrors.add('Your Preferences');
             }
             setOpenSections(sectionsWithErrors);
        }
    };

    return (
        <div className="bg-gray-800/50 p-6 md:p-8 rounded-2xl border border-gray-700 backdrop-blur-sm">
            <h2 className="text-3xl font-bold text-white mb-2">Plan Your Next Adventure</h2>
            <p className="text-gray-400 mb-6">Fill in the details below to get a personalized itinerary.</p>
            <form onSubmit={handleSubmit} className="space-y-8">
                
                <FormSection title="Trip Basics" isOpen={openSections.has('Trip Basics')} onToggle={() => toggleSection('Trip Basics')}>
                    <div className="grid grid-cols-3 gap-2 bg-gray-900 p-1 rounded-lg">
                        {PLAN_TYPES.map(pt => (
                            <button type="button" key={pt.value} onClick={() => handlePlanTypeChange(pt.value)} className={`px-3 py-2 text-sm rounded-md transition-colors ${formData.planType === pt.value ? 'bg-teal-500 text-white font-semibold' : 'text-gray-300 hover:bg-gray-700'}`}>
                                {pt.label}
                            </button>
                        ))}
                    </div>

                    <AnimatePresence>
                    {(formData.planType === PlanType.FullTrip || formData.planType === PlanType.MultiCity) && (
                        <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} >
                            <AutocompleteInput label="Origin" name="origin" value={formData.origin || ''} onChange={(value) => setFormData(p => ({...p, origin: value}))} placeholder="e.g., New York" error={errors.origin} suggestions={POPULAR_DESTINATIONS} />
                        </motion.div>
                    )}
                    </AnimatePresence>

                    <div>
                        <label className="block text-sm font-medium text-gray-300 mb-1">Destination(s)</label>
                        {formData.destinations.map((dest, index) => (
                            <div key={dest.id} className="flex items-center gap-2 mb-2">
                                <AutocompleteInput name={`destination-${dest.id}`} value={dest.name} onChange={(value) => handleDestinationChange(dest.id, value)} placeholder={index === 0 ? "e.g., Paris" : "Add another city"} className="flex-grow" suggestions={POPULAR_DESTINATIONS} />
                                {formData.planType === PlanType.MultiCity && formData.destinations.length > 1 && (
                                    <button type="button" onClick={() => removeDestination(dest.id)} className="p-2 text-gray-400 hover:text-red-400"><ICONS.XIcon className="w-4 h-4" /></button>
                                )}
                            </div>
                        ))}
                        {errors.destinations && <p className="text-red-400 text-xs mt-1">{errors.destinations}</p>}
                        {formData.planType === PlanType.MultiCity && (
                            <Button type="button" onClick={addDestination} variant="outline" size="sm" className="mt-2 w-full">
                               <ICONS.PlusIcon className="mr-2"/> Add Destination
                            </Button>
                        )}
                    </div>
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <Input label="Start Date" name="startDate" type="date" value={formData.startDate} onChange={handleInputChange} error={errors.startDate} />
                        <Input label="End Date" name="endDate" type="date" value={formData.endDate} onChange={handleInputChange} error={errors.endDate} />
                    </div>
                </FormSection>

                <FormSection title="Budget & Group" isOpen={openSections.has('Budget & Group')} onToggle={() => toggleSection('Budget & Group')}>
                     <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <Input label="Total Budget" name="budget" type="number" value={formData.budget} onChange={handleInputChange} error={errors.budget} />
                        <Select label="Currency" name="currency" value={formData.currency} onChange={handleInputChange}>
                            {CURRENCIES.map(c => <option key={c} value={c}>{c}</option>)}
                        </Select>
                         <Input label="People" name="people" type="number" min="1" value={formData.people} onChange={handleInputChange} error={errors.people} />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">Accommodation & Travel Quality</label>
                        <div className="grid grid-cols-3 gap-2 bg-gray-900 p-1 rounded-lg">
                            {QUALITY_OPTIONS.map(opt => (
                                <button type="button" key={opt.value} onClick={() => setFormData(p => ({...p, quality: opt.value}))} className={`px-3 py-2 text-sm rounded-md transition-colors ${formData.quality === opt.value ? 'bg-teal-500 text-white font-semibold' : 'text-gray-300 hover:bg-gray-700'}`}>
                                    {opt.label}
                                </button>
                            ))}
                        </div>
                    </div>
                </FormSection>

                <FormSection title="Your Preferences" isOpen={openSections.has('Your Preferences')} onToggle={() => toggleSection('Your Preferences')}>
                    <>
                        <AnimatePresence>
                        {(formData.planType === PlanType.FullTrip || formData.planType === PlanType.MultiCity) && (
                            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="space-y-2">
                                <label className="block text-sm font-medium text-gray-300">Inter-City Travel</label>
                                <div className="grid grid-cols-3 gap-2">
                                {INTER_CITY_TRAVEL_MODES.map(mode => (
                                    <button type="button" key={mode.value} onClick={() => setFormData(p => ({...p, interCityTravel: mode.value}))} className={`flex flex-col items-center justify-center p-3 rounded-lg border-2 transition-colors ${formData.interCityTravel === mode.value ? 'bg-teal-500/20 border-teal-500' : 'bg-gray-700 border-transparent hover:border-gray-500'}`}>
                                            {mode.icon}
                                            <span className="text-xs mt-1">{mode.label}</span>
                                        </button>
                                ))}
                                </div>
                            </motion.div>
                        )}
                        </AnimatePresence>

                        <div>
                            <label className="block text-sm font-medium text-gray-300 mb-2">Pace</label>
                            <div className="grid grid-cols-3 gap-2 bg-gray-900 p-1 rounded-lg">
                                {PACE_OPTIONS.map(opt => (
                                    <button type="button" key={opt.value} onClick={() => setFormData(p => ({...p, pace: opt.value}))} className={`px-3 py-2 text-sm rounded-md transition-colors ${formData.pace === opt.value ? 'bg-teal-500 text-white font-semibold' : 'text-gray-300 hover:bg-gray-700'}`}>
                                        {opt.label}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="block text-sm font-medium text-gray-300">Mood / Vibe</label>
                            <div className="bg-gray-900 border border-gray-600 rounded-lg p-2">
                                <div className="flex flex-wrap gap-2 mb-2 min-h-[2.5rem] items-center">
                                    {formData.moods.map(mood => (
                                        <span key={mood} className="flex items-center gap-1.5 bg-teal-500 text-white font-semibold px-2 py-1 text-sm rounded-full">
                                            {mood}
                                            <button type="button" onClick={() => handleRemoveMood(mood)} className="text-teal-100 hover:text-white">
                                                <ICONS.XIcon className="w-3 h-3" />
                                            </button>
                                        </span>
                                    ))}
                                    <input
                                        type="text"
                                        value={moodInput}
                                        onChange={(e) => setMoodInput(e.target.value)}
                                        onKeyDown={handleMoodKeyDown}
                                        placeholder={formData.moods.length === 0 ? "e.g., Relaxing, Adventurous..." : "Add more..."}
                                        className="bg-transparent focus:outline-none flex-grow text-sm placeholder-gray-500"
                                    />
                                </div>
                                <div className="border-t border-gray-700 pt-2 flex flex-wrap gap-2">
                                    {MOODS.filter(m => !formData.moods.includes(m)).map(mood => (
                                        <button type="button" key={mood} onClick={() => handleAddMood(mood)} className="px-3 py-1.5 text-xs rounded-full bg-gray-700 hover:bg-gray-600 transition-colors">
                                           + {mood}
                                        </button>
                                    ))}
                                </div>
                            </div>
                            {errors.moods && <p className="text-red-400 text-xs mt-1">{errors.moods}</p>}
                        </div>


                        <div>
                            <label className="block text-sm font-medium text-gray-300 mb-2">Interests</label>
                            <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                                {INTERESTS.map(interest => (
                                    <button type="button" key={interest.value} onClick={() => handleInterestChange(interest.value)} className={`flex items-center gap-2 p-3 rounded-lg border-2 transition-colors ${formData.interests.includes(interest.value) ? 'bg-teal-500/20 border-teal-500' : 'bg-gray-700 border-transparent hover:border-gray-500'}`}>
                                        {React.cloneElement(interest.icon, { className: 'w-5 h-5' })}
                                        <span className="text-sm">{interest.value}</span>
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-300 mb-2">Popular Activities</label>
                            <p className="text-xs text-gray-400 mb-3">Select any specific activities you're interested in.</p>
                            <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                                {POPULAR_ACTIVITIES.map(activity => (
                                    <button type="button" key={activity.value} onClick={() => handleActivityPreferenceChange(activity.value)} className={`flex items-center gap-2 p-3 rounded-lg border-2 transition-colors ${formData.activityPreferences.includes(activity.value) ? 'bg-teal-500/20 border-teal-500' : 'bg-gray-700 border-transparent hover:border-gray-500'}`}>
                                        {React.cloneElement(activity.icon, { className: 'w-5 h-5' })}
                                        <span className="text-sm">{activity.value}</span>
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-300 mb-2">Dietary Preferences</label>
                            <div className="flex flex-wrap gap-2">
                                {DIETARY_PREFERENCES.map(pref => (
                                    <button type="button" key={pref.value} onClick={() => handleDietaryChange(pref.value)} className={`flex items-center gap-2 px-3 py-1.5 text-sm rounded-full transition-colors ${formData.dietaryPreferences.includes(pref.value) ? 'bg-teal-500 text-white font-semibold' : 'bg-gray-700 hover:bg-gray-600'}`}>
                                        {React.cloneElement(pref.icon, { className: 'w-4 h-4' })} {pref.value}
                                    </button>
                                ))}
                            </div>
                        </div>
                        
                        <div>
                            <label className="flex items-center justify-between cursor-pointer w-full">
                                <span className="flex flex-col">
                                    <span className="font-medium text-gray-300">Discover Hidden Gems</span>
                                    <span className="text-xs text-gray-400">Prioritize underrated spots loved by locals.</span>
                                </span>
                                <div className="relative inline-flex items-center cursor-pointer">
                                    <input 
                                        type="checkbox" 
                                        className="sr-only peer"
                                        checked={formData.includeUnderratedPlaces}
                                        onChange={(e) => setFormData(p => ({ ...p, includeUnderratedPlaces: e.target.checked }))}
                                    />
                                    <div className="w-11 h-6 bg-gray-700 rounded-full peer peer-focus:ring-4 peer-focus:ring-teal-800 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-teal-600"></div>
                                </div>
                            </label>
                        </div>

                        <div className="space-y-2">
                            <label htmlFor="travelRadius" className="block text-sm font-medium text-gray-300">Travel Radius: {formData.travelRadius} km</label>
                            <input id="travelRadius" name="travelRadius" type="range" min="10" max="200" step="10" value={formData.travelRadius} onChange={handleInputChange} className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-teal-500" />
                        </div>
                    
                        <div className="space-y-2">
                            <label className="block text-sm font-medium text-gray-300">Rental Vehicle</label>
                            <div className="grid grid-cols-3 gap-2">
                                {RENTAL_VEHICLES.map(v => (
                                    <button type="button" key={v.value} onClick={() => setFormData(p => ({...p, rentalVehicle: v.value, rentalVehicleCount: v.value === RentalVehicle.None ? 0 : p.rentalVehicleCount || 1}))} className={`flex flex-col items-center justify-center p-3 rounded-lg border-2 transition-colors ${formData.rentalVehicle === v.value ? 'bg-teal-500/20 border-teal-500' : 'bg-gray-700 border-transparent hover:border-gray-500'}`}>
                                        {v.icon}
                                        <span className="text-xs mt-1">{v.label}</span>
                                    </button>
                                ))}
                            </div>
                        </div>

                        <AnimatePresence>
                        {formData.rentalVehicle !== RentalVehicle.None && (
                            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} >
                                <Input label={`Number of ${formData.rentalVehicle}s`} name="rentalVehicleCount" type="number" min="1" value={formData.rentalVehicleCount} onChange={handleInputChange} />
                            </motion.div>
                        )}
                        </AnimatePresence>

                        <div className="space-y-2">
                            <label className="block text-sm font-medium text-gray-300">Local Commute Preferences</label>
                            <div className="flex flex-wrap gap-2">
                                {LOCAL_COMMUTE_MODES.map(mode => (
                                    <button type="button" key={mode.value} onClick={() => handleLocalCommuteChange(mode.value)} className={`flex items-center gap-2 px-3 py-2 text-sm rounded-full transition-colors ${formData.localCommute.includes(mode.value) ? 'bg-teal-500 text-white' : 'bg-gray-700 text-gray-300 hover:bg-gray-600'}`}>
                                        {mode.icon} {mode.label}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </>
                </FormSection>
                
                {apiError && (
                    <div className="bg-red-900/30 border border-red-700 text-red-300 px-4 py-3 rounded-lg text-center">
                        <p className="font-semibold">Generation Failed</p>
                        <p className="text-sm">{apiError}</p>
                    </div>
                )}

                <Button type="submit" disabled={isLoading} className="w-full" size="lg">
                    {isLoading ? 'Generating...' : 'Generate My Voyage'}
                </Button>
            </form>
        </div>
    );
};

export default PlannerForm;