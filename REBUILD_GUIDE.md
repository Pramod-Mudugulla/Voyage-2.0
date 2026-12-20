# VOYAGE 2.0 — Complete Rebuild Blueprint From Scratch

This document provides a comprehensive, end-to-end architectural and implementation guide to build **VOYAGE 2.0** from scratch. It contains all data models, services, AI prompt designs, UI layouts, component trees, and configuration details necessary to reproduce the entire application.

---

## 1. Executive Overview

**VOYAGE 2.0** is an intelligent, luxury AI trip planner and dual-sided travel platform built on **React 19**, **TypeScript**, **Vite 6**, **Tailwind CSS**, and **Google Gemini 2.5 Flash** (`@google/genai`).

### Key Capabilities
1. **AI-Powered Trip Generator**: Creates bespoke, day-by-day travel itineraries adhering strictly to user budget constraints, origin/destination travel modes, quality tiers (Cheapest, Moderate, Best), group size, pace, vibes/moods, kid/pet requirements, dietary restrictions, and hidden gems.
2. **Dynamic In-Place AI Event Regeneration**: Travelers can click any activity in their schedule and prompt Gemini to swap or reschedule it (adjusting time slots and recalculating the mathematical total cost of the trip automatically).
3. **Integrated Travel Intelligence**: Day-by-day destination weather forecasts, categorized packing lists, cost breakdowns per person, lodging and flight/transit booking recommendations.
4. **Dual-Role Platform (Travelers & Hosts)**:
   - **Traveler**: Formulate custom trips, browse published tour packages, book host experiences, manage saved trips.
   - **Host**: Package creator/editor, booking management dashboard, traveler analytics, and revenue tracking.
5. **Tiered Subscription Model & Quotas**: Explorer (free tier, 3 trips/mo), Voyager (pro tier, 15 trips/mo), Globetrotter (unlimited).

---

## 2. High-Level Architecture

```mermaid
graph TD
    User([User / Browser]) --> Index[index.html + index.tsx]
    Index --> App[App.tsx Orchestrator]
    
    subgraph Contexts [Context Providers]
        ThemeCtx[ThemeContext: Light/Dark]
        ToastCtx[ToastContext: Real-time Alerts]
        ErrBoundary[ErrorBoundary: Crash Resilience]
    end
    App --> Contexts
    
    subgraph Views [Application Views]
        Home[LandingPage / Hero]
        Form[PlannerForm Wizard & AI Prompt]
        Loading[LoadingScreen: Quotes & Progress]
        Display[ItineraryDisplay: Day-by-Day & Costs]
        MyTrips[MyTrips: Saved Itineraries]
        Browse[PackageBrowser: Marketplace]
        HostDash[HostDashboard: Host Tools & Stats]
        Profile[ProfileView: Tiers & Quota]
    end
    App --> Views

    subgraph Services [Service Layer]
        Gemini[geminiService.ts: @google/genai]
        Auth[authService.ts: Auth & Tier Quotas]
        Storage[storageService.ts: LocalStorage Async DB]
    end
    Views --> Services
    
    Gemini --> API[(Google Gemini 2.5 Flash API)]
    Storage --> LocalDB[(LocalStorage Mock DB)]
```

---

## 3. Technology Stack & Dependencies

| Layer | Technology | Version | Purpose |
| :--- | :--- | :--- | :--- |
| **Runtime / Tooling** | Node.js | `>= 18.0.0` | Execution environment |
| **Bundler** | Vite | `^6.2.0` | Development server and bundler |
| **Framework** | React & React DOM | `^19.1.1` | Component UI library |
| **Language** | TypeScript | `~5.8.2` | Static typing and interfaces |
| **AI SDK** | `@google/genai` | `^1.21.0` | Google Gemini API SDK |
| **Animations** | `framer-motion` | `^12.23.22` | Fluid transitions, modals, progress bars |
| **Styling** | Tailwind CSS (CDN) | Modern | Custom color palette, dark mode, utilities |
| **Typography** | Google Fonts | Web | *Plus Jakarta Sans* (body), *Space Grotesk* (display) |

---

## 4. File and Directory Structure

```
Voyage-2.0/
├── .env.local                     # Environment variables (GEMINI_API_KEY)
├── .gitignore                     # Git ignore rules
├── index.html                     # HTML entry point, Tailwind CDN config, Fonts
├── index.tsx                      # React root mount and Context wrappers
├── App.tsx                        # Main view router and application state machine
├── package.json                   # Project scripts and dependencies
├── tsconfig.json                  # TypeScript compiler settings & alias mappings
├── vite.config.ts                 # Vite bundler configuration & process.env defines
├── metadata.json                  # AI Studio project metadata
├── types.ts                       # Complete TypeScript types and interfaces
├── constants.ts                   # Lookups, categories, presets, and tier limits
│
├── contexts/
│   ├── ThemeContext.tsx           # Dark/Light theme state and persistence
│   └── ToastContext.tsx           # Global toast alert notification system
│
├── services/
│   ├── geminiService.ts           # Gemini 2.5 Flash client, prompt builders, schemas
│   ├── authService.ts             # Auth simulation, role switching, monthly quotas
│   └── storageService.ts          # LocalStorage CRUD for trips, packages, bookings
│
└── components/
    ├── ErrorBoundary.tsx          # Component error catcher
    ├── Header.tsx                 # Navigation bar, role toggle, currency, profile
    ├── Footer.tsx                 # Footer links and branding
    ├── Hero.tsx                   # Hero call-to-action & quick prompt triggers
    ├── LandingPage.tsx            # Full marketing landing container
    ├── PlannerForm.tsx            # Multi-step trip planner wizard & AI quick prompt
    ├── LoadingScreen.tsx          # Animated travel quotes & SVG progress screen
    ├── ItineraryDisplay.tsx       # Interactive itinerary viewer, cost tab, event editor
    ├── MyTrips.tsx                # Saved itineraries library with delete confirmation
    ├── PackageBrowser.tsx         # Host packages marketplace & booking checkout
    ├── HostDashboard.tsx          # Host management hub (editor, bookings, metrics)
    ├── SettingsModal.tsx          # User settings modal (default currency)
    │
    ├── auth/
    │   ├── AuthModal.tsx          # Sign-in/Sign-up modal with traveler/host demo logins
    │   └── ProfileView.tsx        # Account overview, subscription tier, usage counters
    │
    ├── host/
    │   ├── HostAnalytics.tsx      # Views, revenue, ratings, and booking statistics
    │   ├── HostBookings.tsx       # Incoming bookings status manager (accept/cancel)
    │   └── PackageEditor.tsx      # Multi-field form for creating tour packages
    │
    ├── landing/
    │   ├── Features.tsx           # 6 core feature benefit cards
    │   ├── HowItWorks.tsx         # 3-step procedural walkthrough
    │   ├── Navbar.tsx             # Unauthenticated landing navigation
    │   ├── Pricing.tsx            # Subscription pricing cards (Explorer, Voyager, Globetrotter)
    │   └── Testimonials.tsx       # User testimonials and reviews
    │
    ├── icons/
    │   ├── Icons.tsx              # Clean SVG icons (lucide-style custom SVGs)
    │   └── Illustrations.tsx      # Custom travel SVGs for the loading screen
    │
    └── ui/
        ├── AutocompleteInput.tsx   # Destination autocompleter with quick suggestions
        ├── Button.tsx             # Standardized themed button with loading state
        ├── DatePicker.tsx         # Date range selector modal
        ├── Input.tsx              # Styled text/number input
        ├── Select.tsx             # Dropdown select input
        ├── Spinner.tsx            # SVG loading spinner
        └── ThemeToggle.tsx        # Dark/Light mode toggle button
```

---

## 5. Step-by-Step Rebuild Guide

### Step 1: Initialize Project & Install Dependencies

Create the project directory and initialize with Vite:

```bash
mkdir voyage-2.0
cd voyage-2.0
npm init -y
```

Install core dependencies and developer tools:

```bash
npm install react@^19.1.1 react-dom@^19.1.1 @google/genai@^1.21.0 framer-motion@^12.23.22
npm install -D vite@^6.2.0 @vitejs/plugin-react@^5.0.0 typescript@~5.8.2 @types/node@^22.14.0
```

Add scripts in `package.json`:
```json
{
  "name": "voyage-2.0",
  "private": true,
  "version": "0.1.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview"
  }
}
```

---

### Step 2: Configure TypeScript & Vite

#### `tsconfig.json`
```json
{
  "compilerOptions": {
    "target": "ES2022",
    "experimentalDecorators": true,
    "useDefineForClassFields": false,
    "module": "ESNext",
    "lib": ["ES2022", "DOM", "DOM.Iterable"],
    "skipLibCheck": true,
    "types": ["node"],
    "moduleResolution": "bundler",
    "isolatedModules": true,
    "moduleDetection": "force",
    "allowJs": true,
    "jsx": "react-jsx",
    "paths": {
      "@/*": ["./*"]
    },
    "allowImportingTsExtensions": true,
    "noEmit": true
  }
}
```

#### `vite.config.ts`
```typescript
import path from 'path';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', '');
  return {
    server: {
      port: 3000,
      host: '0.0.0.0',
    },
    plugins: [react()],
    define: {
      'process.env.API_KEY': JSON.stringify(env.GEMINI_API_KEY),
      'process.env.GEMINI_API_KEY': JSON.stringify(env.GEMINI_API_KEY)
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      }
    }
  };
});
```

#### `.env.local`
```env
GEMINI_API_KEY=your_gemini_api_key_here
```

---

### Step 3: Configure Entry HTML (`index.html`)

The entry HTML loads Google Fonts, defines the Tailwind CSS CDN configuration with the custom color system, and configures the import map and print stylesheet.

Key elements in `index.html`:
1. **Fonts**: `Plus Jakarta Sans` (weights 400-800) and `Space Grotesk` (weights 500, 700).
2. **Tailwind Config Script**:
   - `darkMode: 'class'`
   - Colors:
     - Light Background: `#F8FAFC` (`light-bg`), Card: `#FFFFFF` (`light-card-bg`)
     - Light Text: `#0F172A` (`light-text-primary`), Secondary: `#475569` (`light-text-secondary`)
     - Dark Background: `#020617` (`dark-bg`), Card: `#0F172A` (`dark-card-bg`)
     - Dark Text: `#F8FAFC` (`dark-text-primary`), Secondary: `#94A3B8` (`dark-text-secondary`)
     - Accent: `#F97316` (Orange-500) and `#EA580C` (Orange-600)
     - Dark Accent: `#FB923C` (Orange-400)
3. **Background Texture**: Radial gradient dot pattern (`radial-gradient(#cbd5e1 1px, transparent 1px)` for light, `#1e293b` for dark).
4. **Print Styles**: `@media print` rules hiding headers, footers, and transforming dark background to clean white paper with URL annotations.
5. **Initial Theme Detection**:
   ```javascript
   if (localStorage.theme === 'dark' || (!('theme' in localStorage) && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
     document.documentElement.classList.add('dark');
   } else {
     document.documentElement.classList.remove('dark');
   }
   ```

---

### Step 4: Core Data Models (`types.ts`)

`types.ts` is the foundational data contract for the entire system:

```typescript
export enum PlanType {
    DestinationOnly = 'DestinationOnly',
    FullTrip = 'FullTrip',
    MultiCity = 'MultiCity'
}

export enum InterCityTravel {
    Flight = 'Flight',
    Train = 'Train',
    Bus = 'Bus',
    Car = 'Car',
    Ship = 'Ship',
}

export enum RentalVehicle {
    None = 'None',
    Car = 'Car',
    Motorbike = 'Motorbike'
}

export enum LocalCommute {
    PublicTransport = 'PublicTransport',
    Walking = 'Walking',
    Cycling = 'Cycling',
    PrivateVehicle = 'PrivateVehicle'
}

export enum ActivityCategory {
    All = 'All',
    Dining = 'Dining',
    Activity = 'Activity',
    Travel = 'Travel',
    Lodging = 'Lodging',
    Other = 'Other'
}

export enum Pace {
    Relaxed = 'Relaxed',
    Moderate = 'Moderate',
    Packed = 'Packed',
}

export enum Quality {
    Cheapest = 'Cheapest',
    Moderate = 'Moderate',
    Best = 'Best',
}

export interface MultiCityDestination {
    id: number;
    name: string;
}

export interface TripPlanForm {
    planType: PlanType;
    origin?: string;
    destinations: MultiCityDestination[];
    interCityTravel?: InterCityTravel;
    budget?: number;
    currency: string;
    people: number;
    childrenCount: number;
    petsCount: number;
    startDate: string;
    endDate: string;
    travelRadius: number;
    moods: string[];
    rentalVehicle: RentalVehicle;
    rentalVehicleCount: number;
    localCommute: LocalCommute[];
    pace: Pace;
    quality: Quality;
    rooms: number;
    interests: string[];
    dietaryPreferences: string[];
    activityPreferences: string[];
    includeUnderratedPlaces: boolean;
}

export interface Location {
    name: string;
    latitude: number;
    longitude: number;
}

export interface Event {
    startTime: string;
    endTime?: string;
    title: string;
    description: string;
    category: ActivityCategory;
    estimatedCost: number;
    location: Location;
    bookingLink?: string;
    isUnderrated?: boolean;
}

export interface DailyPlan {
    day: number;
    date: string;
    dailySummary: string;
    events: Event[];
}

export interface TravelDetail {
    type: 'Flight' | 'Train' | 'Bus' | 'Rental' | 'Ship' | 'Car';
    details: string;
    bookingLink: string;
    cost: number;
}

export interface StayDetail {
    name: string;
    details: string;
    bookingLink: string;
    cost: number;
}

export interface DailyWeather {
    date: string;
    highTemp: number;
    lowTemp: number;
    condition: string;
}

export interface WeatherForecast {
    destination: string;
    daily: DailyWeather[];
}

export interface TripSummary {
    totalEstimatedCost: number;
    budgetFeedback: string;
    suggestedBudget?: number;
    weatherForecasts: WeatherForecast[];
    currency: string;
}

export interface PackingListCategory {
    category: string;
    items: string[];
}

export interface Review {
    id: string;
    author: string;
    rating: number; // 1-5
    text: string;
    createdAt: string;
}

export interface Comment {
    id: string;
    author: string;
    text: string;
    createdAt: string;
}

export interface Itinerary {
    id: string;
    tripTitle: string;
    people: number;
    summary: TripSummary;
    travelAndStay: {
        travel: TravelDetail[];
        stay: StayDetail[];
    };
    dailyItinerary: DailyPlan[];
    packingList: PackingListCategory[];
    reviews?: Review[];
    comments?: Comment[];
    aiReviewSummary?: string;
}

export interface AppSettings {
    defaultCurrency: string;
}

export interface UserProfile {
    name: string;
    email: string;
    profilePicUrl: string;
}

export type SubscriptionTier = 'Explorer' | 'Voyager' | 'Globetrotter';
export type UserRole = 'traveler' | 'host';

export interface UserUsage {
    plansGenerated: number;
    lastResetMonth: string; // Format: "YYYY-MM"
}

export interface User extends UserProfile {
    id: string;
    tier: SubscriptionTier;
    role: UserRole;
    usage: UserUsage;
}

export interface PackageStats {
    views: number;
    bookingsCount: number;
    revenue: number;
    averageRating: number;
    interestCount: number;
}

export interface TravelPackage {
    id: string;
    hostId: string;
    hostName: string;
    title: string;
    description: string;
    price: number;
    currency: string;
    coverImage: string;
    galleryImages: string[];
    destinations: string[];
    durationDays: number;
    startDate?: string;
    endDate?: string;
    isRecurring: boolean;
    capacity: {
        min: number;
        max: number;
        current: number;
    };
    inclusions: string[];
    exclusions: string[];
    itinerary: Itinerary;
    published: boolean;
    tags: string[];
    stats: PackageStats;
    createdAt: string;
}

export type BookingStatus = 'pending' | 'confirmed' | 'cancelled' | 'completed';

export interface Booking {
    id: string;
    packageId: string;
    packageTitle: string;
    hostId: string;
    travelerId: string;
    travelerName: string;
    travelerEmail: string;
    travelerProfilePic: string;
    bookingDate: string;
    travelDate: string;
    status: BookingStatus;
    totalAmount: number;
    currency: string;
    peopleCount: number;
    notes?: string;
}
```

---

### Step 5: Constants & Design System Tokens (`constants.ts`)

Defines subscription plan limits, currency formatters, and form option lists:

```typescript
export const TIER_LIMITS: Record<SubscriptionTier, { monthlyPlans: number; label: string }> = {
    Explorer: { monthlyPlans: 3, label: 'Free' },
    Voyager: { monthlyPlans: 15, label: '$9.99/mo' },
    Globetrotter: { monthlyPlans: Infinity, label: '$24.99/mo' }
};

export const CURRENCIES = ['USD', 'EUR', 'GBP', 'JPY', 'CAD', 'AUD', 'INR'];

export const CURRENCY_SYMBOLS: Record<string, string> = {
    USD: '$', EUR: '€', GBP: '£', JPY: '¥', CAD: 'CA$', AUD: 'A$', INR: '₹'
};

export const getCurrencySymbol = (currencyCode: string): string => 
    CURRENCY_SYMBOLS[currencyCode] || currencyCode;
```

---

### Step 6: Service Layer Implementation

#### 1. Gemini AI Service (`services/geminiService.ts`)
Interacts with the Google Gemini SDK using the `gemini-2.5-flash` model and strict JSON output schemas.

```typescript
import { GoogleGenAI, Type } from "@google/genai";
import { Itinerary, TripPlanForm, PlanType, Review } from '../types';

if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
```

**JSON Schema Contract (`itinerarySchema`)**:
- Uses `@google/genai` `Type.OBJECT`, `Type.ARRAY`, `Type.STRING`, `Type.INTEGER`, `Type.NUMBER`.
- Enforces fields: `tripTitle`, `people`, `summary`, `travelAndStay`, `dailyItinerary`, `packingList`.
- Inside `dailyItinerary`: Array of days containing `events` with `startTime`, `endTime`, `title`, `description`, `category`, `estimatedCost`, `location: { name, latitude, longitude }`, `isUnderrated`.

**Key Exported Functions**:
- `generateItinerary(formData: TripPlanForm | string): Promise<Itinerary>`: Constructs the detailed prompt enforcing strict budget adherence, pricing realism based on quality tier, zero-tolerance for missing costs, and mathematical cost summation.
- `regenerateEvent(itinerary: Itinerary, dayIndex: number, eventIndex: number, instruction: string, newDate?: string): Promise<Itinerary>`: Takes an existing itinerary and user instructions (e.g. "Find a vegetarian cafe instead" or "Move to Day 3"), regenerates that event, recalculates schedule times for that day, and updates the total trip cost mathematically.
- `summarizeReviews(reviews: Review[]): Promise<string>`: Summarizes user reviews and sentiment.

#### 2. Authentication & User State Service (`services/authService.ts`)
Simulates user authentication, sessions, subscription tiers, and monthly plan generation usage quotas using `localStorage`:
- Storage keys: `voyage-users-db` (mock users table), `voyage-current-user-id` (mock session).
- Functions:
  - `getCurrentUser()`: Resolves current user; automatically resets monthly usage if month changed.
  - `login(email, password)`: Authenticates against mock DB or demo profiles.
  - `register(name, email, password, role)`: Creates user with default tier `'Explorer'`.
  - `switchRole(newRole)`: Toggles between `'traveler'` and `'host'`.
  - `checkAndIncrementUsage()`: Validates that `plansGenerated` is less than `TIER_LIMITS[user.tier].monthlyPlans` and increments the count.
  - `updateSubscriptionTier(tier)`: Upgrades/downgrades user tier.
  - `logout()`: Clears active user session.

#### 3. Storage Service (`services/storageService.ts`)
Manages data persistence for trips, user settings, travel packages, and bookings:
- Storage keys:
  - `voyage-trips-db`: Saved user itineraries.
  - `voyage-settings-db`: App settings (default currency).
  - `voyage-packages-db`: Host travel packages.
  - `voyage-bookings-db`: Traveler package bookings.
- Functions:
  - `getSavedTrips()`, `saveTrip(itinerary)`, `deleteTrip(id)`.
  - `getSettings()`, `saveSettings(settings)`.
  - `getPackages()`, `savePackage(package)`, `deletePackage(id)`.
  - `getBookings()`, `createBooking(bookingData)`, `updateBookingStatus(bookingId, status)`.

---

### Step 7: React Context Providers

#### Theme Context (`contexts/ThemeContext.tsx`)
Provides `'light'` or `'dark'` mode.
- Synchronizes with `document.documentElement.classList`.
- Persists user selection in `localStorage.theme`.
- Respects system preferences (`prefers-color-scheme: dark`).

#### Toast Notification Context (`contexts/ToastContext.tsx`)
Provides toast notification dispatch:
```typescript
interface ToastContextType {
    addToast: (message: string, type?: 'success' | 'error' | 'info') => void;
}
```
- Floating animated toast container using `framer-motion` (`AnimatePresence`).
- Auto-dismisses after 4 seconds.

---

### Step 8: UI Component System

#### 1. `components/ui/DatePicker.tsx`
A full-featured custom calendar modal:
- Allows selecting start and end dates with single-month or double-month view.
- Disallows past dates.
- Calculates total trip duration automatically.

#### 2. `components/ui/AutocompleteInput.tsx`
Destination search input:
- Provides auto-complete suggestions from `POPULAR_DESTINATIONS`.
- Supports free-form typing.

#### 3. `components/ui/Button.tsx`, `Input.tsx`, `Select.tsx`, `Spinner.tsx`, `ThemeToggle.tsx`
Standardized primitives styled with Tailwind, supporting focus rings, disabled states, dark mode, and smooth transitions.

---

### Step 9: Main Application Views & Flow

#### 1. Landing Experience (`components/LandingPage.tsx`)
- **Hero**: Engaging headline, value proposition, and two primary action paths:
  1. Quick AI Prompt Bar ("Plan a 4-day romantic getaway to Rome for $2,000").
  2. Open Planner Wizard ("Plan a Trip").
- **Features Grid**: Highlights AI Itineraries, Budget Adherence, Hidden Gems, Live Weather, Packing Assistant, and Host Packages.
- **How It Works**: 3-step visual guide (1. Set preferences, 2. AI crafts plan, 3. Customize & travel).
- **Pricing**: Subscription tier cards with monthly plan allowances and upgrade buttons.
- **Testimonials**: Social proof and user feedback.

#### 2. Multi-Step Trip Planner Wizard (`components/PlannerForm.tsx`)
Structured 6-step form with animated progress dots:
- **Step 1: Origin & Destinations**:
  - Trip Type selection (Destination Only, Full Trip, Multi-City).
  - Origin city (for Full Trip and Multi-City).
  - Dynamic destination list with "Add Stop" button for multi-city routes.
- **Step 2: Dates & Group**:
  - Start & End Date via `DatePicker`.
  - Traveler count, Room count, Children count, Pet count.
- **Step 3: Budget & Quality Tier**:
  - Budget input with currency selector (`USD`, `EUR`, `GBP`, etc.) or option to leave blank ("AI decides realistic budget").
  - Quality tier selection:
    - *Cheapest*: Hostels, 1-2 star hotels, budget carriers.
    - *Moderate*: 2-3 star hotels, standard airlines, high-speed rail.
    - *Best*: 4-5 star luxury hotels, major airlines, private transfers.
- **Step 4: Transit & Commute**:
  - Inter-city travel mode: Flight, Train, Bus, Self-Drive, Ship/Ferry.
  - Rental vehicle: None, Car, Motorbike.
  - Destination commute preferences: Public Transport, Walking, Cycling, Private Vehicle.
  - Search radius around destination (in km).
- **Step 5: Style & Atmosphere**:
  - Pace: Relaxed, Moderate, Packed.
  - Moods/Vibes multi-select (e.g., Relaxing, Adventurous, Romantic, Cultural, Foodie, Off-the-beaten-path).
  - Checkbox: "Discover Underrated Places & Hidden Gems".
- **Step 6: Preferences & Dietary**:
  - Interests (History, Art, Nature, Nightlife, Shopping, Sports).
  - Dietary requirements (Vegetarian, Vegan, Gluten-Free).
  - Activity preferences (Hiking, Scuba Diving, City Tours, etc.).

#### 3. Generation Loading Screen (`components/LoadingScreen.tsx`)
Renders while waiting for Gemini API response:
- Animated SVG travel illustrations (`Illustrations.tsx`).
- Progress bar incrementing with simulated multi-stage progress (e.g., "Analyzing destinations...", "Scouting flight paths...", "Checking local weather...", "Finalizing schedule...").
- Rotating inspirational travel quotes.

#### 4. Interactive Itinerary Display (`components/ItineraryDisplay.tsx`)
The centerpiece of the traveler experience:
- **Sidebar / Tabs**:
  - **Itinerary**: Day-by-day collapsible cards with timeline view.
  - **Cost Breakdown**: Visual budget compliance meter, comparison against suggested budget, categorized cost distribution (Travel, Lodging, Activities, Dining).
  - **Packing List**: Categorized checklist with checkable items.
  - **Map View**: Location coordinate list with latitude/longitude markers.
  - **Weather**: Forecast cards for each destination with high/low temperatures and conditions.
  - **Travel & Lodging**: Detailed cards for inter-city transit and suggested hotels with direct booking links.
  - **Feedback & Reviews**: Star rating, review comments, and AI-generated feedback summary.
- **In-Line Event Regenerator**:
  - Clicking any event opens a modal to rewrite or reschedule that event via `regenerateEvent`.
  - Allows entering custom natural language instructions (e.g., "Find an indoor museum instead due to rain").
  - The updated event is updated in-place with recalculation of the entire day's timeline and total cost.
- **Sharing & Printing**:
  - "Share" button copies a shareable URL to clipboard with confirmation toast.
  - "Print / PDF" button invokes clean print layout.
- **Host Option**: "Save as Package" button allowing hosts to convert the generated itinerary into a sellable tour package.

#### 5. Host Marketplace & Dashboard (`components/HostDashboard.tsx`, `PackageBrowser.tsx`)
- **Package Browser**:
  - Public marketplace displaying published packages with pricing, duration, cover image, and tags.
  - Search and filter by destination and budget.
  - Package detail modal showing the complete itinerary and a "Book Now" checkout form.
- **Host Dashboard**:
  - **Packages Tab**: List of active packages, view counts, and "Create New Package" editor (`PackageEditor.tsx`).
  - **Bookings Tab**: Incoming traveler bookings, people count, revenue, with options to Confirm or Cancel (`HostBookings.tsx`).
  - **Analytics Tab**: Performance graphs showing revenue, booking conversion rate, package views, and traveler ratings (`HostAnalytics.tsx`).

#### 6. User Management & Saved Trips
- **`Header.tsx`**:
  - App logo and navigation links.
  - Role Switcher toggle ("Switch to Host" / "Switch to Traveler").
  - Currency dropdown selector.
  - User avatar dropdown with links to Profile, Saved Trips, Settings, and Sign Out.
- **`MyTrips.tsx`**:
  - Grid of all saved itineraries.
  - Click to view full itinerary.
  - Delete trip with confirmation modal.
- **`AuthModal.tsx`**:
  - Sign In / Sign Up tabs.
  - One-click demo login buttons:
    - *Demo Traveler* (Explorer tier).
    - *Demo Host* (Voyager tier).

---

### Step 10: Root Application Setup (`App.tsx` & `index.tsx`)

#### `index.tsx`
Mounts React root and wraps `App` in context providers:
```tsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { ThemeProvider } from './contexts/ThemeContext';
import { ToastProvider } from './contexts/ToastContext';
import ErrorBoundary from './components/ErrorBoundary';

const root = ReactDOM.createRoot(document.getElementById('root')!);
root.render(
  <React.StrictMode>
    <ThemeProvider>
      <ToastProvider>
        <ErrorBoundary>
          <App />
        </ErrorBoundary>
      </ToastProvider>
    </ThemeProvider>
  </React.StrictMode>
);
```

#### `App.tsx` View State Machine
Manages top-level application navigation using `AppView`:
```typescript
type AppView = 'HOME' | 'FORM' | 'LOADING' | 'ITINERARY' | 'MY_TRIPS' | 'PROFILE' | 'HOST_DASHBOARD' | 'BROWSE_PACKAGES';
```
- Listens for auth state changes on mount.
- Checks monthly tier usage limits before triggering `handleGeneratePlan`.
- Saves successful itineraries automatically to `storageService` for travelers.
- Coordinates lazy-loaded components with `Suspense` and animated view transitions via `framer-motion`.

---

## 6. Prompt Engineering Specification

The system relies on structured prompt engineering to ensure high-quality, practical, and budget-compliant results.

### 1. Full Itinerary Prompt (`buildPrompt`)
Key prompt sections:
1. **Persona & Role**: `VOYAGE`, an expert luxury trip planner AI.
2. **Strict Budget Adherence**:
   - `totalEstimatedCost` MUST be $\le$ `user.budget` (maximum 5% variance only if mathematically unavoidable).
   - Realism based on selected Quality Tier (`Cheapest`, `Moderate`, `Best`).
3. **Mandatory Non-Zero Pricing**: Every flight, train, hotel, taxi, tour, and entry ticket must have a non-zero cost. Genuine free activities must explicitly state cost as 0.
4. **Mathematical Consistency**: `totalEstimatedCost` must equal the exact sum of all item costs.
5. **Per-Person Cost Splitting**:
   - Flight & transit costs in the daily timeline must represent the per-person fraction of the total travel cost.
   - Lodging cost is assigned to the Check-In event as the per-person cost for the total stay.
6. **Underrated Places**: Identifies high-rating, lower-crowd spots and sets `isUnderrated: true`.

### 2. Event Regeneration Prompt (`regenerateEvent`)
When a user requests a change:
1. Locates event by index: `dailyItinerary[dayIndex].events[eventIndex]`.
2. Applies user modification instruction.
3. If moving dates: adjusts times on both the original day and the target day.
4. If modifying in-place: adjusts `startTime` and `endTime` of subsequent events on the same day.
5. Recalculates `totalEstimatedCost` by subtracting the old cost and adding the new cost.
6. Returns complete updated itinerary JSON conforming to `itinerarySchema`.

---

## 7. Development & Deployment Guide

### Local Development
1. Clone the repository and install dependencies:
   ```bash
   npm install
   ```
2. Create `.env.local` and add your Google Gemini API key:
   ```env
   GEMINI_API_KEY=AIzaSy...
   ```
3. Start the Vite development server:
   ```bash
   npm run dev
   ```
   Open `http://localhost:3000` in your browser.

### Production Build
1. Build the production bundle:
   ```bash
   npm run build
   ```
2. Preview the production build locally:
   ```bash
   npm run preview
   ```

### Production Deployment Considerations
- **Environment Variables**: Configure `GEMINI_API_KEY` in your hosting provider's dashboard (e.g. Vercel, Netlify, Cloudflare Pages).
- **Backend Proxy (Recommended for Production)**: In this local implementation, the Gemini API is called client-side via Vite's `define` replacement. For commercial production environments, move `geminiService.ts` calls into a backend server or serverless functions (e.g. Next.js API Routes, Express, or Cloudflare Workers) to protect your Gemini API key from exposure in client network requests.
- **Database Migration**: The mock database layer in `storageService.ts` and `authService.ts` uses `localStorage`. To scale for multiple devices, replace these helpers with an actual database backend (such as PostgreSQL, Supabase, or Firebase) while preserving the existing async interface signatures.

---

## 8. Summary Checklist for a Clean Rebuild

- [ ] Project initialized with Vite 6 + React 19 + TypeScript.
- [ ] Dependencies installed (`@google/genai`, `framer-motion`, `@vitejs/plugin-react`).
- [ ] `vite.config.ts` configured with `process.env.API_KEY` define.
- [ ] `index.html` configured with Google Fonts, custom Tailwind palette, dark mode class script, and print styles.
- [ ] `types.ts` created with all enums, interfaces, and data models.
- [ ] `constants.ts` populated with design tokens, tier limits, moods, and currencies.
- [ ] SVG icon system created in `components/icons/Icons.tsx` and `Illustrations.tsx`.
- [ ] `ThemeContext` and `ToastContext` implemented.
- [ ] `geminiService.ts` implemented with Gemini 2.5 Flash, structured schema, and prompts.
- [ ] `authService.ts` and `storageService.ts` implemented for user and data persistence.
- [ ] UI components created in `components/ui/`.
- [ ] Marketing landing sections created in `components/landing/`.
- [ ] Multi-step `PlannerForm.tsx` wizard and AI prompt bar created.
- [ ] Animated `LoadingScreen.tsx` created.
- [ ] Interactive `ItineraryDisplay.tsx` created with cost breakdown and in-place event regeneration.
- [ ] Host tools (`HostDashboard.tsx`, `PackageBrowser.tsx`, `host/*`) created.
- [ ] Main orchestrator `App.tsx` and entry point `index.tsx` assembled.
- [ ] `.env.local` configured with valid `GEMINI_API_KEY`.
- [ ] Verified locally via `npm run dev` and `npm run build`.
