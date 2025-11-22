
import React, { useState, useCallback, useEffect, useMemo } from 'react';
import { TripPlanForm, PlanType, LocalCommute, Pace, Quality, RentalVehicle, InterCityTravel, User } from '../types';
import { INTERESTS, POPULAR_ACTIVITIES, QUALITY_OPTIONS, PACE_OPTIONS, LOCAL_COMMUTE_MODES, MOODS, POPULAR_DESTINATIONS, PLAN_TYPES, CURRENCIES, getCurrencySymbol, RENTAL_VEHICLES, INTER_CITY_TRAVEL_MODES, TIER_LIMITS } from '../constants';
import Button from './ui/Button';
import Input from './ui/Input';
import AutocompleteInput from './ui/AutocompleteInput';
import { motion, AnimatePresence } from 'framer-motion';
import { ICONS } from '../constants';
import Select from './ui/Select';
import DatePicker from './ui/DatePicker';

interface PlannerFormProps {
    onGeneratePlan: (formData: TripPlanForm | string) => void;
    isLoading: boolean;
    apiError: string | null;
    defaultCurrency: string;
    user?: User; // Optional as it might be null initially, but practically always present when this is rendered
}

const ProgressDots: React.FC<{ current: number; total: number }> = ({ current, total }) => (
    <div className="flex justify-center items-center gap-2 mb-8">
        {Array.from({ length: total }).map((_, i) => (
            <motion.div
                key={i}
                className={`h-3 rounded-full border-2 border-light-text-primary dark:border-dark-text-primary transition-colors ${i === current ? 'bg-light-text-primary dark:bg-dark-text-primary' : 'bg-transparent'}`}
                animate={{ 
                    width: i === current ? '32px' : '12px',
                    scale: i === current ? 1.1 : 1,
                }}
                transition={{ type: "spring", stiffness: 400, damping: 15 }}
            />
        ))}
    </div>
);

const StepWrapper: React.FC<{ children: React.ReactNode; title: string; subtitle: string }> = ({ children, title, subtitle }) => (
     <div className="text-center">
        <motion.h2 
            key={`${title}-h2`}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: "spring", stiffness: 200, damping: 20, delay: 0.1 }}
            className="text-4xl md:text-5xl font-extrabold text-light-text-primary dark:text-dark-text-primary tracking-tight font-display"
        >
            {title}
        </motion.h2>
        <motion.p 
            key={`${title}-p`}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: "spring", stiffness: 200, damping: 20, delay: 0.2 }}
            className="text-light-text-secondary dark:text-dark-text-secondary mt-2 mb-6 md:mb-8 max-w-xl mx-auto text-lg"
        >
            {subtitle}
        </motion.p>
        <motion.div
            key={`${title}-div`}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: "spring", stiffness: 200, damping: 20, delay: 0.3 }}
        >
            {children}
        </motion.div>
    </div>
);

const SelectableCard: React.FC<{ isSelected: boolean; onClick: () => void; title: string; description: string; children?: React.ReactNode; className?: string }> = 
({ isSelected, onClick, title, description, children, className = '' }) => (
    <motion.button 
        type="button" 
        onClick={onClick} 
        className={`p-6 rounded-2xl border-2 text-left w-full transition-all duration-200 ${className} ${isSelected ? 'bg-accent/20 dark:bg-dark-accent/20 border-light-text-primary dark:border-dark-text-primary shadow-[4px_4px_0px_#1E293B] dark:shadow-[4px_4px_0px_#F0F8FF]' : 'bg-light-card-bg dark:bg-dark-card-bg border-light-text-primary dark:border-dark-text-primary shadow-[2px_2px_0px_#1E293B] dark:shadow-[2px_2px_0px_#94A3B8]'}`}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        animate={{
            scale: isSelected ? 1.05 : 1,
        }}
        transition={{ type: "spring", stiffness: 300, damping: 15 }}
    >
        {children}
        <p className={`font-bold text-lg text-light-text-primary dark:text-dark-text-primary`}>{title}</p>
        <p className="text-sm text-light-text-secondary dark:text-dark-text-secondary mt-1">{description}</p>
    </motion.button>
);

const CustomTag: React.FC<{ label: string; onRemove: () => void }> = ({ label, onRemove }) => (
    <motion.div
        layout
        initial={{ opacity: 0, scale: 0.5 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.5 }}
        className="bg-accent/20 dark:bg-dark-accent/20 text-light-text-primary dark:text-dark-text-primary text-sm font-semibold pl-4 pr-2 py-1.5 rounded-full flex items-center gap-2 border-2 border-light-text-primary dark:border-dark-text-primary"
    >
        <span>{label}</span>
        <button onClick={onRemove} type="button" className="text-light-text-primary/70 dark:text-dark-text-primary/70 hover:text-light-text-primary dark:hover:text-dark-text-primary focus:outline-none focus:ring-2 focus:ring-light-text-primary dark:focus:ring-dark-text-primary rounded-full p-0.5">
            <ICONS.XIcon className="w-4 h-4" />
        </button>
    </motion.div>
);


const PlannerForm: React.FC<PlannerFormProps> = ({ onGeneratePlan, isLoading, apiError, defaultCurrency, user }) => {
    const [currentStep, setCurrentStep] = useState(0);
    const [formData, setFormData] = useState<TripPlanForm>({
        planType: PlanType.DestinationOnly,
        destinations: [{ id: 1, name: '' }],
        budget: undefined,
        currency: defaultCurrency,
        people: 1,
        rooms: 1,
        childrenCount: 0,
        petsCount: 0,
        startDate: '',
        endDate: '',
        travelRadius: 50,
        moods: [],
        rentalVehicle: RentalVehicle.None,
        rentalVehicleCount: 0,
        localCommute: [],
        pace: Pace.Moderate,
        quality: Quality.Moderate,
        interests: [],
        dietaryPreferences: [],
        activityPreferences: [],
        includeUnderratedPlaces: false,
    });
    
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [direction, setDirection] = useState(1);
    const [customMood, setCustomMood] = useState('');
    const [customInterest, setCustomInterest] = useState('');
    const [customActivity, setCustomActivity] = useState('');
    const [currentCalendarDate, setCurrentCalendarDate] = useState(new Date());
    const [aiDecidesBudget, setAiDecidesBudget] = useState(false);
    const [radiusUnit, setRadiusUnit] = useState<'km' | 'mi'>('km');
    
    const isHiddenGemsAllowed = user ? TIER_LIMITS[user.tier].allowHiddenGems : false;

    useEffect(() => {
        setFormData(prev => ({ ...prev, currency: defaultCurrency }));
    }, [defaultCurrency]);
    
    const isTravelIncluded = useMemo(() => {
        return formData.planType === PlanType.FullTrip || formData.planType === PlanType.MultiCity;
    }, [formData.planType]);

    const handleMultiToggle = (field: keyof TripPlanForm, value: string) => {
        setFormData(prev => {
            const currentValues = (prev[field] as string[]) || [];
            const newValues = currentValues.includes(value)
                ? currentValues.filter(i => i !== value)
                : [...currentValues, value];
            return { ...prev, [field]: newValues };
        });
    };
    
    const handleAddCustomItem = (
        field: 'moods' | 'interests' | 'activityPreferences',
        value: string,
        setter: React.Dispatch<React.SetStateAction<string>>
    ) => {
        const trimmedValue = value.trim();
        if (trimmedValue && !formData[field].includes(trimmedValue)) {
            setFormData(prev => ({
                ...prev,
                [field]: [...prev[field], trimmedValue]
            }));
        }
        setter('');
    };

    const handleAiDecideToggle = () => {
        setErrors({});
        setAiDecidesBudget(prev => {
            const isEnabling = !prev;
            if (isEnabling) {
                setFormData(p => ({...p, budget: undefined}));
            } else {
                setFormData(p => ({...p, budget: undefined}));
            }
            return isEnabling;
        });
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        // Clean up origin/interCityTravel if travel is not included
        const submissionData = { ...formData };
        if (!isTravelIncluded) {
            delete submissionData.origin;
            delete submissionData.interCityTravel;
        }
        onGeneratePlan(submissionData);
    };

    const addDestination = () => setFormData(prev => ({ ...prev, destinations: [...prev.destinations, { id: Date.now(), name: '' }] }));
    const removeDestination = (id: number) => setFormData(prev => ({ ...prev, destinations: prev.destinations.filter(d => d.id !== id) }));

    const goToStep = useCallback((step: number) => {
        // @ts-ignore
        const tempTotalSteps = allSteps.filter(s => s.condition).length;
        if (step >= 0 && step < tempTotalSteps) {
            setDirection(step > currentStep ? 1 : -1);
            setCurrentStep(step);
        }
    }, [currentStep]);

    const validateStep = useCallback(() => {
        const newErrors: Record<string, string> = {};
        // @ts-ignore
        const visibleSteps = allSteps.filter(s => s.condition);
        const stepToValidate = visibleSteps[currentStep];

        if (stepToValidate?.id === 'destination') {
            if (isTravelIncluded && !formData.origin?.trim()) {
                newErrors.origin = "An origin is required when travel is included.";
            }
            if (formData.destinations.some(d => !d.name.trim())) {
                newErrors.destinations = "At least one destination is required.";
            }
        } else if (stepToValidate?.id === 'dates') {
            if (!formData.startDate) newErrors.dates = "Please select a start date.";
            if (!formData.endDate) newErrors.dates = "Please select an end date.";
            if (formData.startDate && formData.endDate && formData.startDate > formData.endDate) {
                newErrors.dates = "End date cannot be before start date.";
            }
        } else if (stepToValidate?.id === 'budget') {
            if (!aiDecidesBudget && (formData.budget === undefined || formData.budget <= 0)) {
                newErrors.budget = "Please enter a valid budget or let the AI decide.";
            }
        }
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    }, [currentStep, formData, aiDecidesBudget, isTravelIncluded]);

    const handleNext = useCallback(() => {
        if (validateStep()) {
            setDirection(1);
            // @ts-ignore
            const totalVisibleSteps = allSteps.filter(s => s.condition).length;
            if (currentStep < totalVisibleSteps - 1) {
                setCurrentStep(s => s + 1);
            }
        }
    }, [currentStep, validateStep]);
    
    const formatDate = (dateString: string | null) => {
        if (!dateString) return null;
        const date = new Date(dateString + 'T00:00:00');
        return date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
    };

    const today = useMemo(() => {
        const d = new Date();
        d.setHours(0, 0, 0, 0);
        return d;
    }, []);

    const handleDateClick = (date: Date) => {
        const year = date.getFullYear();
        const month = (date.getMonth() + 1).toString().padStart(2, '0');
        const day = date.getDate().toString().padStart(2, '0');
        const dateString = `${year}-${month}-${day}`;
    
        setErrors({});
    
        if (!formData.startDate || (formData.startDate && formData.endDate)) {
            setFormData(p => ({ ...p, startDate: dateString, endDate: '' }));
        } else if (formData.startDate && !formData.endDate) {
            const startDateObj = new Date(`${formData.startDate}T00:00:00Z`);
            const clickedDateObj = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
    
            if (clickedDateObj >= startDateObj) {
                setFormData(p => ({ ...p, endDate: dateString }));
            } else {
                setFormData(p => ({ ...p, startDate: dateString, endDate: '' }));
            }
        }
    };
    const handleNextMonth = () => setCurrentCalendarDate(d => new Date(d.getFullYear(), d.getMonth() + 1, 1));
    const handlePrevMonth = () => setCurrentCalendarDate(d => new Date(d.getFullYear(), d.getMonth() - 1, 1));
    
    const KM_TO_MI = 0.621371;
    const MI_TO_KM = 1.60934;
    const MAX_KM = 200;
    const MAX_MI = 125;

    const handleRadiusChange = (valueInCurrentUnit: number) => {
        const valueInKm = radiusUnit === 'mi'
            ? Math.round(valueInCurrentUnit * MI_TO_KM)
            : valueInCurrentUnit;
        setFormData(p => ({ ...p, travelRadius: valueInKm }));
    };
    
    const displayedRadius = radiusUnit === 'mi'
        ? Math.round(formData.travelRadius * KM_TO_MI)
        : formData.travelRadius;

    const allSteps = useMemo(() => [
        // Step 0: Welcome
        { id: 'welcome', condition: true, content: (
            <StepWrapper title="Plan your next adventure." subtitle="Tell us your story, and we’ll build your perfect trip, right down to the last detail.">
                <Button onClick={() => handleNext()} size="lg" className="mt-4">Start Planning</Button>
            </StepWrapper>
        )},

        // Step 1: Destination
        { id: 'destination', condition: true, content: (
            <StepWrapper title="Where will your story begin?" subtitle="Choose your trip type and tell us where your adventure will unfold.">
                <div className="flex justify-center mb-6">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 bg-light-bg dark:bg-dark-bg p-1 rounded-2xl max-w-lg mx-auto border-2 border-light-text-primary dark:border-dark-text-primary">
                        {PLAN_TYPES.map(pt => (
                            <button type="button" key={pt.value} onClick={() => {
                                const isTravelType = pt.value === PlanType.FullTrip || pt.value === PlanType.MultiCity;
                                setFormData(p => ({
                                    ...p, 
                                    planType: pt.value,
                                    interCityTravel: isTravelType && !p.interCityTravel ? InterCityTravel.Flight : (isTravelType ? p.interCityTravel : undefined)
                                }));
                            }} className={`px-4 py-2 text-sm rounded-xl transition-all font-semibold ${formData.planType === pt.value ? 'bg-light-card-bg dark:bg-dark-card-bg text-light-text-primary dark:text-dark-text-primary shadow-[2px_2px_0px_rgba(0,0,0,0.1)] dark:shadow-[2px_2px_0px_rgba(255,255,255,0.1)]' : 'text-light-text-secondary dark:text-dark-text-secondary hover:text-light-text-primary dark:hover:text-dark-text-primary'}`}>
                                {pt.label}
                            </button>
                        ))}
                    </div>
                </div>
                <div className="max-w-lg mx-auto mt-6 space-y-4">
                    <AnimatePresence>
                    {isTravelIncluded && (
                        <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} >
                            <AutocompleteInput label="Origin" name="origin" value={formData.origin || ''} onChange={(value) => setFormData(p => ({...p, origin: value}))} placeholder="e.g., New York" error={errors.origin} suggestions={POPULAR_DESTINATIONS} />
                        </motion.div>
                    )}
                    </AnimatePresence>
                    {formData.destinations.map((dest, index) => (
                        <div key={dest.id} className="flex items-center gap-2">
                            <AutocompleteInput name={`destination-${dest.id}`} value={dest.name} onChange={(value) => setFormData(p => ({ ...p, destinations: p.destinations.map(d => d.id === dest.id ? { ...d, name: value } : d) }))} placeholder={index === 0 ? "e.g., Paris, France" : "Add another city"} className="flex-grow" suggestions={POPULAR_DESTINATIONS} />
                            {formData.planType === PlanType.MultiCity && formData.destinations.length > 1 && (
                                <button type="button" onClick={() => removeDestination(dest.id)} className="p-2 text-light-text-secondary dark:text-dark-text-secondary hover:text-red-500 dark:hover:text-red-400"><ICONS.XIcon className="w-5 h-5" /></button>
                            )}
                        </div>
                    ))}
                    {errors.destinations && <p className="text-red-500 text-xs mt-1">{errors.destinations}</p>}
                    {formData.planType === PlanType.MultiCity && (
                        <Button type="button" onClick={addDestination} variant="secondary" size="md" className="w-full">
                            <ICONS.PlusIcon className="mr-2 w-5 h-5"/> Add Destination
                        </Button>
                    )}
                </div>
            </StepWrapper>
        )},

        // Step 2: Inter-City Travel
        { id: 'intercity', condition: isTravelIncluded, content: (
            <StepWrapper title="How will you reach your destination?" subtitle="Choose your primary mode of travel between cities for the main legs of your journey.">
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 max-w-4xl mx-auto">
                    {INTER_CITY_TRAVEL_MODES.map(mode => {
                        const IconComponent = mode.icon;
                        return (
                            <SelectableCard 
                                key={mode.value} 
                                isSelected={formData.interCityTravel === mode.value} 
                                onClick={() => setFormData(p => ({...p, interCityTravel: mode.value}))} 
                                title={mode.label}
                                description=""
                                className="text-center items-center !py-8"
                            >
                                <IconComponent className={`w-12 h-12 mx-auto mb-3 transition-colors ${formData.interCityTravel === mode.value ? 'text-light-text-primary dark:text-dark-text-primary' : 'text-light-text-secondary dark:text-dark-text-secondary'}`} />
                            </SelectableCard>
                        );
                    })}
                </div>
                 <motion.div 
                    key={formData.interCityTravel || 'none'}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="mt-6 text-sm text-light-text-secondary dark:text-dark-text-secondary max-w-2xl mx-auto h-5"
                >
                    {formData.interCityTravel === InterCityTravel.Car && 'Note: This may not be feasible for overseas travel. The AI will suggest an alternative if needed.'}
                    {formData.interCityTravel === InterCityTravel.Train && 'Note: Train travel may not be an option for overseas destinations.'}
                    {formData.interCityTravel === InterCityTravel.Bus && 'Note: Bus travel is best suited for domestic or cross-border trips, not overseas.'}
                    {formData.interCityTravel === InterCityTravel.Ship && 'Note: Ferry and ship routes are limited. The AI will check for available sea routes.'}
                </motion.div>
            </StepWrapper>
        )},

        // Step 3: Dates
        { id: 'dates', condition: true, content: (
             <StepWrapper title="When will this adventure happen?" subtitle="Select a start and end date for your journey.">
                <div className="max-w-xl mx-auto">
                    <DatePicker
                        startDate={formData.startDate}
                        endDate={formData.endDate}
                        onDateClick={handleDateClick}
                        minDate={today}
                        month={currentCalendarDate.getMonth()}
                        year={currentCalendarDate.getFullYear()}
                        onNextMonth={handleNextMonth}
                        onPrevMonth={handlePrevMonth}
                    />
                     {errors.dates && <p className="text-red-500 text-sm mt-4">{errors.dates}</p>}
                </div>
            </StepWrapper>
        )},
        
        // Step 4: Group & Quality
        { id: 'group', condition: true, content: (
            <StepWrapper title="Who’s coming along?" subtitle="Tell us about your travel party and the style of your quest.">
                <div className="max-w-4xl mx-auto space-y-8">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
                        <div className="flex items-center justify-center gap-6">
                            <Button onClick={() => setFormData(p => ({...p, people: Math.max(1, p.people - 1)}))} variant="secondary" size="lg" className="rounded-full w-16 h-16 text-3xl font-light">-</Button>
                            <div className="text-center w-24">
                                <p className="text-6xl font-extrabold text-light-text-primary dark:text-dark-text-primary">{formData.people}</p>
                                <p className="text-light-text-secondary dark:text-dark-text-secondary tracking-wide">{formData.people > 1 ? 'Travelers' : 'Traveler'}</p>
                            </div>
                            <Button onClick={() => setFormData(p => ({...p, people: p.people + 1}))} variant="secondary" size="lg" className="rounded-full w-16 h-16 text-3xl font-light">+</Button>
                        </div>
                        <div className="flex items-center justify-center gap-6">
                            <Button onClick={() => setFormData(p => ({...p, rooms: Math.max(1, p.rooms - 1)}))} variant="secondary" size="lg" className="rounded-full w-16 h-16 text-3xl font-light">-</Button>
                            <div className="text-center w-24">
                                <p className="text-6xl font-extrabold text-light-text-primary dark:text-dark-text-primary">{formData.rooms}</p>
                                <p className="text-light-text-secondary dark:text-dark-text-secondary tracking-wide">{formData.rooms > 1 ? 'Rooms' : 'Room'}</p>
                            </div>
                            <Button onClick={() => setFormData(p => ({...p, rooms: p.rooms + 1}))} variant="secondary" size="lg" className="rounded-full w-16 h-16 text-3xl font-light">+</Button>
                        </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-8 border-t-2 border-light-text-primary dark:border-dark-text-primary">
                        {QUALITY_OPTIONS.map(opt => (
                            <SelectableCard 
                                key={opt.value} 
                                isSelected={formData.quality === opt.value} 
                                onClick={() => setFormData(p => ({...p, quality: opt.value}))} 
                                title={opt.label}
                                description={opt.description}
                                className="text-center"
                            />
                        ))}
                    </div>
                </div>
            </StepWrapper>
        )},

        // Step 5: Family & Pets
        { id: 'family', condition: true, content: (
            <StepWrapper title="Any kids or pets joining?" subtitle="Let us know so we can plan a trip that's fun and safe for everyone.">
                <div className="max-w-3xl mx-auto space-y-8">
                    <div>
                        <h3 className="text-3xl font-bold text-light-text-primary dark:text-dark-text-primary mb-2">Children</h3>
                        <p className="text-light-text-secondary dark:text-dark-text-secondary mb-4">We'll find family-friendly activities and accommodations.</p>
                        <div className="flex items-center justify-center gap-6">
                            <Button onClick={() => setFormData(p => ({...p, childrenCount: Math.max(0, p.childrenCount - 1)}))} variant="secondary" size="lg" className="rounded-full w-16 h-16 text-3xl font-light">-</Button>
                            <div className="text-center w-24">
                                <p className="text-6xl font-extrabold text-light-text-primary dark:text-dark-text-primary">{formData.childrenCount}</p>
                                <p className="text-light-text-secondary dark:text-dark-text-secondary tracking-wide">{formData.childrenCount === 1 ? 'Child' : 'Children'}</p>
                            </div>
                            <Button onClick={() => setFormData(p => ({...p, childrenCount: p.childrenCount + 1}))} variant="secondary" size="lg" className="rounded-full w-16 h-16 text-3xl font-light">+</Button>
                        </div>
                    </div>
                    <div>
                        <h3 className="text-3xl font-bold text-light-text-primary dark:text-dark-text-primary mb-2">Pets</h3>
                         <p className="text-light-text-secondary dark:text-dark-text-secondary mb-4">We'll look for pet-friendly places so no one gets left behind.</p>
                        <div className="flex items-center justify-center gap-6">
                            <Button onClick={() => setFormData(p => ({...p, petsCount: Math.max(0, p.petsCount - 1)}))} variant="secondary" size="lg" className="rounded-full w-16 h-16 text-3xl font-light">-</Button>
                            <div className="text-center w-24">
                                <p className="text-6xl font-extrabold text-light-text-primary dark:text-dark-text-primary">{formData.petsCount}</p>
                                <p className="text-light-text-secondary dark:text-dark-text-secondary tracking-wide">{formData.petsCount === 1 ? 'Pet' : 'Pets'}</p>
                            </div>
                            <Button onClick={() => setFormData(p => ({...p, petsCount: p.petsCount + 1}))} variant="secondary" size="lg" className="rounded-full w-16 h-16 text-3xl font-light">+</Button>
                        </div>
                    </div>
                </div>
            </StepWrapper>
        )},

        // Step 6: Budget
        { id: 'budget', condition: true, content: (
            <StepWrapper title="What's your travel budget?" subtitle="Give us a number to work with, or let our AI craft a budget based on your trip's style.">
                <div className="max-w-xs mx-auto space-y-4">
                    <div className={`transition-opacity duration-300 ${aiDecidesBudget ? 'opacity-40 pointer-events-none' : 'opacity-100'}`}>
                        <div className="flex items-baseline bg-light-card-bg dark:bg-dark-card-bg border-2 border-light-text-primary dark:border-dark-text-primary rounded-xl px-4 py-3 focus-within:ring-2 focus-within:ring-accent dark:focus-within:ring-dark-accent focus-within:border-transparent transition-colors shadow-[2px_2px_0px_#1E293B] dark:shadow-[2px_2px_0px_#94A3B8]">
                            <label htmlFor="budget-input" className="text-4xl font-extrabold text-light-text-secondary/80 dark:text-dark-text-secondary/80 pr-2">
                                {getCurrencySymbol(formData.currency)}
                            </label>
                            <input
                                id="budget-input"
                                type="number"
                                name="budget"
                                aria-label={`Budget in ${formData.currency}`}
                                value={formData.budget === undefined ? '' : formData.budget}
                                onChange={(e) => {
                                    const value = e.target.value;
                                    const parsedValue = parseInt(value, 10);
                                    setFormData(p => ({ ...p, budget: isNaN(parsedValue) ? undefined : Math.max(0, parsedValue) }))
                                }}
                                className="w-full text-4xl font-extrabold text-light-text-primary dark:text-dark-text-primary bg-transparent focus:outline-none placeholder-light-text-primary/50 dark:placeholder-dark-text-primary/50"
                                placeholder="0"
                                min="0"
                                disabled={aiDecidesBudget}
                            />
                        </div>
                        <Select
                            name="currency"
                            aria-label="Currency"
                            value={formData.currency}
                            onChange={(e) => setFormData(p => ({...p, currency: e.target.value}))}
                            className="w-full mt-4"
                            disabled={aiDecidesBudget}
                        >
                            {CURRENCIES.map(c => <option key={c} value={c}>{c}</option>)}
                        </Select>
                    </div>
                    <div className="flex items-center gap-4 !my-6">
                        <div className="flex-grow h-0.5 bg-light-divider dark:bg-dark-divider"></div>
                        <span className="text-xs text-light-text-secondary dark:text-dark-text-secondary">OR</span>
                        <div className="flex-grow h-0.5 bg-light-divider dark:bg-dark-divider"></div>
                    </div>
                    <Button 
                        type="button" 
                        variant={aiDecidesBudget ? 'primary' : 'secondary'}
                        onClick={handleAiDecideToggle}
                        className="w-full"
                    >
                        Let AI Decide
                    </Button>
                     {errors.budget && <p className="text-red-500 text-sm mt-4">{errors.budget}</p>}
                </div>
            </StepWrapper>
        )},
        
        // Step 7: Mood
        { id: 'mood', condition: true, content: (
            <StepWrapper title="What’s the vibe of your trip?" subtitle="Select the moods that best describe your ideal trip. Choose as many as you like.">
                <div className="flex flex-wrap justify-center gap-3 max-w-3xl mx-auto">
                    {MOODS.map(mood => (
                        <Button key={mood} variant={formData.moods.includes(mood) ? 'primary' : 'secondary'} onClick={() => handleMultiToggle('moods', mood)} className="rounded-full" size="md">
                            {mood}
                        </Button>
                    ))}
                </div>
                <div className="mt-6 max-w-md mx-auto flex items-center gap-2">
                    <Input
                        name="customMood"
                        placeholder="Or, add your own vibe..."
                        value={customMood}
                        onChange={(e) => setCustomMood(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                                e.preventDefault();
                                handleAddCustomItem('moods', customMood, setCustomMood);
                            }
                        }}
                        className="flex-grow"
                    />
                    <Button onClick={() => handleAddCustomItem('moods', customMood, setCustomMood)} type="button" variant="secondary">Add</Button>
                </div>
                <AnimatePresence>
                    <div className="mt-4 flex flex-wrap justify-center gap-2 max-w-3xl mx-auto min-h-[36px]">
                        {formData.moods.filter(m => !MOODS.includes(m)).map(mood => (
                            <CustomTag key={mood} label={mood} onRemove={() => handleMultiToggle('moods', mood)} />
                        ))}
                    </div>
                </AnimatePresence>
            </StepWrapper>
        )},
        
        // Step 8: Pace
        { id: 'pace', condition: true, content: (
            <StepWrapper title="Are we taking it slow or packing it all in?" subtitle="Will this be a whirlwind tour, a leisurely stroll, or something in between?">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-3xl mx-auto">
                    {PACE_OPTIONS.map(opt => (
                        <SelectableCard 
                            key={opt.value} 
                            isSelected={formData.pace === opt.value} 
                            onClick={() => setFormData(p => ({...p, pace: opt.value}))} 
                            title={opt.label}
                            description=""
                            className="text-center !py-10"
                        />
                    ))}
                </div>
            </StepWrapper>
        )},

        // Step 9: Activities & Interests
        { id: 'interests', condition: true, content: (
            <StepWrapper title="What would you love to experience?" subtitle="Choose the moments you're chasing. What activities and interests will fill the pages of your travel journal?">
                <div className="space-y-6 max-w-4xl mx-auto">
                    <div>
                        <h3 className="text-2xl font-bold text-light-text-primary dark:text-dark-text-primary mb-4">General Interests</h3>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                            {INTERESTS.map(interest => {
                                const IconComponent = interest.icon;
                                return (
                                    <SelectableCard key={interest.value} isSelected={formData.interests.includes(interest.value)} onClick={() => handleMultiToggle('interests', interest.value)} title={interest.value} description="">
                                        <IconComponent className={`w-8 h-8 mb-3 mx-auto transition-colors ${formData.interests.includes(interest.value) ? 'text-light-text-primary dark:text-dark-text-primary' : 'text-light-text-secondary dark:text-dark-text-secondary'}`} />
                                    </SelectableCard>
                                );
                            })}
                        </div>
                        <div className="mt-6 max-w-md mx-auto flex items-center gap-2">
                            <Input
                                name="customInterest"
                                placeholder="Or, add a custom interest..."
                                value={customInterest}
                                onChange={(e) => setCustomInterest(e.target.value)}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                        e.preventDefault();
                                        handleAddCustomItem('interests', customInterest, setCustomInterest);
                                    }
                                }}
                                className="flex-grow"
                            />
                            <Button onClick={() => handleAddCustomItem('interests', customInterest, setCustomInterest)} type="button" variant="secondary">Add</Button>
                        </div>
                        <AnimatePresence>
                            <div className="mt-4 flex flex-wrap justify-center gap-2 max-w-3xl mx-auto min-h-[36px]">
                                {formData.interests.filter(i => !INTERESTS.some(predefined => predefined.value === i)).map(interest => (
                                    <CustomTag key={interest} label={interest} onRemove={() => handleMultiToggle('interests', interest)} />
                                ))}
                            </div>
                        </AnimatePresence>
                    </div>
                    <div>
                        <h3 className="text-2xl font-bold text-light-text-primary dark:text-dark-text-primary mb-4">Specific Activities</h3>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            {POPULAR_ACTIVITIES.map(activity => {
                                const IconComponent = activity.icon;
                                return (
                                <SelectableCard key={activity.value} isSelected={formData.activityPreferences.includes(activity.value)} onClick={() => handleMultiToggle('activityPreferences', activity.value)} title={activity.value} description="" className="text-center items-center">
                                    <IconComponent className={`w-8 h-8 mb-3 mx-auto transition-colors ${formData.activityPreferences.includes(activity.value) ? 'text-light-text-primary dark:text-dark-text-primary' : 'text-light-text-secondary dark:text-dark-text-secondary'}`} />
                                </SelectableCard>
                                );
                            })}
                        </div>
                        <div className="mt-6 max-w-md mx-auto flex items-center gap-2">
                            <Input
                                name="customActivity"
                                placeholder="Or, add a specific activity..."
                                value={customActivity}
                                onChange={(e) => setCustomActivity(e.target.value)}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                        e.preventDefault();
                                        handleAddCustomItem('activityPreferences', customActivity, setCustomActivity);
                                    }
                                }}
                                className="flex-grow"
                            />
                            <Button onClick={() => handleAddCustomItem('activityPreferences', customActivity, setCustomActivity)} type="button" variant="secondary">Add</Button>
                        </div>
                        <AnimatePresence>
                            <div className="mt-4 flex flex-wrap justify-center gap-2 max-w-3xl mx-auto min-h-[36px]">
                                {formData.activityPreferences.filter(a => !POPULAR_ACTIVITIES.some(predefined => predefined.value === a)).map(activity => (
                                    <CustomTag key={activity} label={activity} onRemove={() => handleMultiToggle('activityPreferences', activity)} />
                                ))}
                            </div>
                        </AnimatePresence>
                    </div>
                </div>
            </StepWrapper>
        )},
        
        // Step 10: Getting Around
        { id: 'transport', condition: true, content: (
            <StepWrapper title="How will you be getting around?" subtitle="Select your main modes of transport for exploring your destination(s).">
                <div className="space-y-8 max-w-4xl mx-auto">
                    <div>
                        <h3 className="text-2xl font-bold text-light-text-primary dark:text-dark-text-primary mb-4">Rental Vehicle</h3>
                        <p className="text-light-text-secondary dark:text-dark-text-secondary mt-2 mb-6 max-w-lg mx-auto">Will you need a rental? This is great for day trips or destinations with limited public transport.</p>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-2xl mx-auto">
                            {RENTAL_VEHICLES.map(vehicle => {
                                const IconComponent = vehicle.icon;
                                return (
                                    <SelectableCard
                                        key={vehicle.value}
                                        isSelected={formData.rentalVehicle === vehicle.value}
                                        onClick={() => setFormData(p => {
                                            const isNone = vehicle.value === RentalVehicle.None;
                                            return {
                                                ...p,
                                                rentalVehicle: vehicle.value,
                                                rentalVehicleCount: isNone ? 0 : Math.max(1, p.rentalVehicleCount),
                                            };
                                        })}
                                        title={vehicle.label}
                                        description=""
                                        className="text-center items-center"
                                    >
                                        <IconComponent className={`${vehicle.value === RentalVehicle.None ? 'w-5 h-5' : 'w-10 h-10'} mx-auto mb-3 transition-colors ${formData.rentalVehicle === vehicle.value ? 'text-light-text-primary dark:text-dark-text-primary' : 'text-light-text-secondary dark:text-dark-text-secondary'}`} />
                                    </SelectableCard>
                                );
                            })}
                        </div>
                        <AnimatePresence>
                            {formData.rentalVehicle && formData.rentalVehicle !== RentalVehicle.None && (
                                <motion.div
                                    initial={{ opacity: 0, height: 0, marginTop: 0 }}
                                    animate={{ opacity: 1, height: 'auto', marginTop: '24px' }}
                                    exit={{ opacity: 0, height: 0, marginTop: 0 }}
                                    className="flex items-center justify-center gap-6 max-w-xs mx-auto"
                                >
                                    <p className="font-semibold text-light-text-secondary dark:text-dark-text-secondary">How many?</p>
                                    <div className="flex items-center justify-center gap-2">
                                        <Button onClick={() => setFormData(p => ({ ...p, rentalVehicleCount: Math.max(1, p.rentalVehicleCount - 1) }))} variant="secondary" size="md" className="rounded-full w-12 h-12 text-2xl font-light">-</Button>
                                        <div className="text-center w-16">
                                            <p className="text-4xl font-bold text-light-text-primary dark:text-dark-text-primary">{formData.rentalVehicleCount}</p>
                                        </div>
                                        <Button onClick={() => setFormData(p => ({ ...p, rentalVehicleCount: p.rentalVehicleCount + 1 }))} variant="secondary" size="md" className="rounded-full w-12 h-12 text-2xl font-light">+</Button>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                    <div>
                        <h3 className="text-2xl font-bold text-light-text-primary dark:text-dark-text-primary mb-4">Local Commute</h3>
                        <p className="text-light-text-secondary dark:text-dark-text-secondary mt-2 mb-6 max-w-lg mx-auto">Choose your preferred ways to get around within cities.</p>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto">
                            {LOCAL_COMMUTE_MODES.map(mode => {
                                const IconComponent = mode.icon;
                                return (
                                <SelectableCard
                                    key={mode.value}
                                    isSelected={formData.localCommute.includes(mode.value)}
                                    onClick={() => handleMultiToggle('localCommute', mode.value as LocalCommute)}
                                    title={mode.label}
                                    description=""
                                    className="text-center items-center"
                                >
                                    <IconComponent className={`w-10 h-10 mx-auto mb-3 transition-colors ${formData.localCommute.includes(mode.value) ? 'text-light-text-primary dark:text-dark-text-primary' : 'text-light-text-secondary dark:text-dark-text-secondary'}`} />
                                </SelectableCard>
                                );
                            })}
                        </div>
                    </div>
                </div>
            </StepWrapper>
        )},

        // NEW STEP: RADIUS
        { id: 'radius', condition: true, content: (
            <StepWrapper title="How far will you venture?" subtitle="Set your exploration radius for day trips and activities outside the main city.">
                <div className="max-w-lg mx-auto space-y-4 pt-8">
                    <div className="flex justify-center items-center gap-2 mb-4">
                        <div className="p-1 bg-light-bg dark:bg-dark-bg rounded-lg flex border-2 border-light-text-primary dark:border-dark-text-primary">
                            <button type="button" onClick={() => setRadiusUnit('km')} className={`px-3 py-1 text-sm rounded-md transition-colors font-semibold ${radiusUnit === 'km' ? 'bg-light-card-bg dark:bg-dark-card-bg shadow-sm' : 'text-light-text-secondary dark:text-dark-text-secondary'}`}>km</button>
                            <button type="button" onClick={() => setRadiusUnit('mi')} className={`px-3 py-1 text-sm rounded-md transition-colors font-semibold ${radiusUnit === 'mi' ? 'bg-light-card-bg dark:bg-dark-card-bg shadow-sm' : 'text-light-text-secondary dark:text-dark-text-secondary'}`}>miles</button>
                        </div>
                    </div>

                    <div className="text-center mb-4">
                        <span className="text-6xl font-extrabold text-light-text-primary dark:text-dark-text-primary font-display">{displayedRadius}</span>
                        <span className="text-xl font-semibold text-light-text-secondary dark:text-dark-text-secondary ml-2">{radiusUnit === 'km' ? 'km' : 'miles'}</span>
                    </div>
                    <input
                        type="range"
                        min="0"
                        max={radiusUnit === 'km' ? MAX_KM : MAX_MI}
                        step={radiusUnit === 'km' ? 5 : 5}
                        value={displayedRadius}
                        onChange={(e) => handleRadiusChange(parseInt(e.target.value, 10))}
                        className="w-full h-3 bg-light-divider dark:bg-dark-divider rounded-lg appearance-none cursor-pointer accent-accent dark:accent-dark-accent"
                    />
                    <div className="flex justify-between text-xs text-light-text-secondary dark:text-dark-text-secondary px-1">
                        <span>City Only (0 {radiusUnit})</span>
                        <span>Far & Wide ({radiusUnit === 'km' ? MAX_KM : MAX_MI} {radiusUnit})</span>
                    </div>
                </div>
            </StepWrapper>
        )},

        // Step 11: Hidden Gems
        { id: 'gems', condition: true, content: (
            <StepWrapper title="Want to uncover local secrets?" subtitle="We can prioritize hidden gems over the usual tourist spots to make your story truly unique.">
                <label 
                    className={`max-w-lg mx-auto bg-light-card-bg dark:bg-dark-card-bg p-6 rounded-2xl flex items-center justify-between w-full border-2 border-light-text-primary dark:border-dark-text-primary transition-colors shadow-[2px_2px_0px_#1E293B] dark:shadow-[2px_2px_0px_#94A3B8] relative ${isHiddenGemsAllowed ? 'cursor-pointer hover:border-light-text-primary/50 dark:hover:border-dark-text-primary/50' : 'opacity-80 cursor-not-allowed'}`}
                >
                    <span className="flex flex-col text-left">
                        <span className="font-semibold text-lg text-light-text-primary dark:text-dark-text-primary flex items-center gap-2">
                            Prioritize hidden gems
                            {!isHiddenGemsAllowed && <ICONS.LockIcon className="w-4 h-4 text-light-text-secondary dark:text-dark-text-secondary" />}
                        </span>
                        <span className="text-sm text-light-text-secondary dark:text-dark-text-secondary">
                            {isHiddenGemsAllowed ? 'Discover spots loved by locals.' : 'Available on Voyager plan and above.'}
                        </span>
                    </span>
                    <div className="relative inline-flex items-center">
                        <input 
                            type="checkbox" 
                            className="sr-only peer"
                            checked={isHiddenGemsAllowed && formData.includeUnderratedPlaces}
                            onChange={(e) => isHiddenGemsAllowed && setFormData(p => ({ ...p, includeUnderratedPlaces: e.target.checked }))}
                            disabled={!isHiddenGemsAllowed}
                        />
                        <div className={`w-14 h-8 bg-light-divider dark:bg-dark-divider rounded-full peer peer-focus:ring-4 peer-focus:ring-accent/30 dark:peer-focus:ring-dark-accent/30 after:content-[''] after:absolute after:top-1 after:left-1 after:bg-white after:border-light-divider after:border after:rounded-full after:h-6 after:w-6 after:transition-all ${isHiddenGemsAllowed ? 'peer-checked:after:translate-x-full peer-checked:bg-accent dark:peer-checked:bg-dark-accent' : ''}`}></div>
                    </div>
                </label>
            </StepWrapper>
        )},
        
        // Step 12: Final Recap
        { id: 'recap', condition: true, content: (
            <StepWrapper title="Review your story." subtitle="Here's the blueprint of your adventure. If something doesn't feel right, you can rewrite any chapter.">
                <div className="text-left bg-light-bg dark:bg-dark-bg p-4 sm:p-6 rounded-2xl max-w-2xl mx-auto space-y-4 border-2 border-light-text-primary dark:border-dark-text-primary">
                    {(() => {
                        const recapItems = [
                            { id: 'destination', key: "Setting", value: `${(formData.planType !== PlanType.DestinationOnly) && formData.origin ? `${formData.origin} to ` : ''}${formData.destinations.map(d=>d.name).join(', ')}` },
                            isTravelIncluded && { id: 'intercity', key: "Main Travel", value: formData.interCityTravel || 'Not specified' },
                            { id: 'dates', key: "Timeline", value: `${formatDate(formData.startDate)} to ${formatDate(formData.endDate) || '...'}` },
                            { id: 'group', key: "Group", value: `${formData.people} ${formData.people > 1 ? 'travelers' : 'traveler'} in ${formData.rooms} ${formData.rooms > 1 ? 'rooms' : 'room'}, ${formData.quality} style` },
                            (formData.childrenCount > 0 || formData.petsCount > 0) && { 
                                id: 'family',
                                key: "Family", 
                                value: [
                                    formData.childrenCount > 0 ? `${formData.childrenCount} ${formData.childrenCount > 1 ? 'children' : 'child'}` : null,
                                    formData.petsCount > 0 ? `${formData.petsCount} ${formData.petsCount > 1 ? 'pets' : 'pet'}` : null
                                ].filter(Boolean).join(', '),
                            },
                            { id: 'budget', key: "Budget", value: aiDecidesBudget ? 'Let AI Decide' : `${getCurrencySymbol(formData.currency)}${formData.budget?.toLocaleString() || ''} ${formData.currency}` },
                            { id: 'mood', key: "Vibe", value: formData.moods.join(', ') || 'Not specified' },
                            { id: 'pace', key: "Pace", value: formData.pace },
                            { id: 'interests', key: "Interests", value: formData.interests.join(', ') || 'Not specified' },
                            { 
                                id: 'transport',
                                key: "Getting Around", 
                                value: [
                                    (formData.rentalVehicle && formData.rentalVehicle !== RentalVehicle.None) ? `${formData.rentalVehicleCount} ${formData.rentalVehicle}${formData.rentalVehicleCount > 1 ? 's' : ''}` : null,
                                    ...formData.localCommute
                                ].filter(Boolean).join(', ') || 'Not specified',
                            },
                             { 
                                id: 'radius',
                                key: "Exploration Radius", 
                                value: radiusUnit === 'km'
                                    ? `${formData.travelRadius} km`
                                    : `${Math.round(formData.travelRadius * KM_TO_MI)} miles`,
                            },
                            { id: 'gems', key: "Discovery", value: formData.includeUnderratedPlaces ? 'Yes to hidden gems!' : 'Sticking to the highlights' },
                        ].filter(Boolean) as { id: string; key: string; value: string; step?: number }[];
                        
                        return recapItems.map(({ id, key, value }) => (
                            <div key={key} className="flex justify-between items-center border-b-2 border-light-text-primary/20 dark:border-dark-text-primary/20 pb-3 last:border-b-0">
                                <div>
                                    <p className="font-semibold text-light-text-secondary dark:text-dark-text-secondary">{key}</p>
                                    <p className="text-lg text-light-text-primary dark:text-dark-text-primary">{value || 'Not specified'}</p>
                                </div>
                                <Button onClick={() => goToStep(stepIdToIndexMap.get(id)!)} variant="secondary" size="sm">Edit</Button>
                            </div>
                        ));
                    })()}
                </div>
                <Button onClick={handleSubmit} size="lg" disabled={isLoading} className="mt-8">
                    {isLoading ? 'Generating...' : 'Generate My Voyage'}
                </Button>
                {apiError && (
                    <div className="mt-4 bg-red-900/30 border-2 border-red-700 text-red-300 px-4 py-3 rounded-lg text-center max-w-2xl mx-auto">
                        <p className="font-semibold">Generation Failed</p>
                        <p className="text-sm">{apiError}</p>
                    </div>
                )}
            </StepWrapper>
        )},
    ], [isTravelIncluded, formData, errors, customMood, customInterest, customActivity, currentCalendarDate, today, goToStep, handleNext, aiDecidesBudget, radiusUnit, displayedRadius, isHiddenGemsAllowed]);
    
    const visibleSteps = useMemo(() => allSteps.filter(step => step.condition), [allSteps]);
    const steps = useMemo(() => visibleSteps.map(step => step.content), [visibleSteps]);
    const stepIdToIndexMap = useMemo(() => {
        const map = new Map<string, number>();
        visibleSteps.forEach((step, index) => {
            map.set(step.id, index);
        });
        return map;
    }, [visibleSteps]);
    const totalSteps = steps.length;
    
    const handleBack = () => {
        setDirection(-1);
        if (currentStep > 0) {
            setCurrentStep(s => s - 1);
        }
    };
    
    const handleSkip = () => {
        setErrors({});

        const destinationErrors: Record<string, string> = {};
        if (isTravelIncluded && !formData.origin?.trim()) {
            destinationErrors.origin = "An origin is required for this trip.";
        }
        if (formData.destinations.some(d => !d.name.trim())) {
            destinationErrors.destinations = "At least one destination is required.";
        }

        if (Object.keys(destinationErrors).length > 0) {
            setErrors(destinationErrors);
            const destinationStepIndex = stepIdToIndexMap.get('destination');
            if (destinationStepIndex !== undefined) {
                goToStep(destinationStepIndex);
            }
            return;
        }

        const dateErrors: Record<string, string> = {};
        if (!formData.startDate) {
            dateErrors.dates = "Please select a start date.";
        } else if (!formData.endDate) {
            dateErrors.dates = "Please select an end date.";
        } else if (formData.startDate > formData.endDate) {
            dateErrors.dates = "End date cannot be before start date.";
        }


        if (Object.keys(dateErrors).length > 0) {
            setErrors(dateErrors);
            const dateStepIndex = stepIdToIndexMap.get('dates');
            if (dateStepIndex !== undefined) {
                goToStep(dateStepIndex);
            }
            return;
        }
        
        const budgetErrors: Record<string, string> = {};
        if (!aiDecidesBudget && (formData.budget === undefined || formData.budget <= 0)) {
            budgetErrors.budget = "Please enter a valid budget or let the AI decide.";
        }
        if (Object.keys(budgetErrors).length > 0) {
            setErrors(budgetErrors);
            const budgetStepIndex = stepIdToIndexMap.get('budget');
            if (budgetStepIndex !== undefined) {
                goToStep(budgetStepIndex);
            }
            return;
        }

        const recapStepIndex = stepIdToIndexMap.get('recap');
        if (recapStepIndex !== undefined) {
            goToStep(recapStepIndex);
        }
    };

    const variants = {
        enter: (direction: number) => ({ x: direction > 0 ? '50%' : '-50%', opacity: 0 }),
        center: { zIndex: 1, x: 0, opacity: 1 },
        exit: (direction: number) => ({ zIndex: 0, x: direction < 0 ? '50%' : '-50%', opacity: 0 }),
    };

    return (
        <div className="bg-light-card-bg dark:bg-dark-card-bg p-4 md:p-8 rounded-2xl border-2 border-light-text-primary dark:border-dark-text-primary shadow-[8px_8px_0px_#1E293B] dark:shadow-[8px_8px_0px_#F0F8FF] overflow-hidden">
            <ProgressDots current={currentStep} total={totalSteps} />
            
            <div className="relative min-h-[420px] flex items-center">
                <AnimatePresence initial={false} custom={direction} mode="wait">
                    <motion.div
                        key={currentStep}
                        custom={direction}
                        variants={variants}
                        initial="enter"
                        animate="center"
                        exit="exit"
                        transition={{
                            x: { type: "spring", stiffness: 300, damping: 30 },
                            opacity: { duration: 0.25 }
                        }}
                        className="w-full"
                    >
                        {steps[currentStep]}
                    </motion.div>
                </AnimatePresence>
            </div>

            <div className="flex justify-between items-center mt-8 pt-4 border-t-2 border-light-text-primary/20 dark:border-dark-text-primary/20">
                <Button variant="secondary" onClick={handleBack} disabled={currentStep === 0}>Back</Button>
                <div className="flex items-center gap-3">
                    {currentStep > 0 && currentStep < totalSteps - 1 && (
                        <Button variant="outline" onClick={handleSkip}>Skip to Review</Button>
                    )}
                    {currentStep < totalSteps - 1 && (
                        <Button onClick={handleNext}>Next</Button>
                    )}
                </div>
            </div>
        </div>
    );
};

export default PlannerForm;
