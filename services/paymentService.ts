
import { SubscriptionTier, RazorpayOrder, RazorpayResponse } from '../types';

const MOCK_API_LATENCY = 800;

// Plan Prices (mocking what backend would know)
const PLAN_PRICES: Record<string, number> = {
    'Voyager': 900, // $9.00 -> 900 cents or use INR subunit 
    'Globetrotter': 1900 // $19.00
};

// Helper to load Razorpay Script
export const loadRazorpayScript = (): Promise<boolean> => {
    return new Promise((resolve) => {
        const script = document.createElement('script');
        script.src = 'https://checkout.razorpay.com/v1/checkout.js';
        script.onload = () => resolve(true);
        script.onerror = () => resolve(false);
        document.body.appendChild(script);
    });
};

/**
 * MOCK API: Create Order
 * Connect this to your backend endpoint: POST /api/payment/create-order
 */
export const createOrder = (tier: SubscriptionTier): Promise<RazorpayOrder> => {
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            // Simulate backend logic
            if (tier === 'Explorer') {
                reject(new Error("Cannot create order for free plan"));
                return;
            }

            const amount = PLAN_PRICES[tier] || 0;

            // Mock Razorpay Order Object
            const mockOrder: RazorpayOrder = {
                id: `order_${Math.random().toString(36).substring(7)}`,
                entity: 'order',
                amount: amount * 100, // Amount in subunits (e.g. paise for INR)
                amount_paid: 0,
                amount_due: amount * 100,
                currency: 'USD',
                receipt: `receipt_${Date.now()}`,
                status: 'created',
                attempts: 0,
                notes: [],
                created_at: Date.now() / 1000
            };

            console.log(`[Mock API] Order created for ${tier}:`, mockOrder);
            resolve(mockOrder);
        }, MOCK_API_LATENCY);
    });
};

/**
 * MOCK API: Verify Payment
 * Connect this to your backend endpoint: POST /api/payment/verify
 */
export const verifyPayment = (response: RazorpayResponse): Promise<boolean> => {
    return new Promise((resolve) => {
        setTimeout(() => {
            // In a real backend, you would verify the signature:
            // hmac_sha256(order_id + "|" + payment_id, secret) === signature
            
            console.log(`[Mock API] Verifying payment:`, response);
            
            // Simulate success
            resolve(true);
        }, MOCK_API_LATENCY);
    });
};
