import Stripe from 'stripe';

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || '', {
  apiVersion: '2026-03-25.dahlia',
});

export const STRIPE_PLANS = {
  starter: {
    name: 'Starter',
    classes: 4,
    price: 6000, // $60.00 in cents
    priceId: process.env.NEXT_PUBLIC_STRIPE_STARTER_PRICE_ID || '',
  },
  growth: {
    name: 'Growth',
    classes: 8,
    price: 11000, // $110.00 in cents
    priceId: process.env.NEXT_PUBLIC_STRIPE_GROWTH_PRICE_ID || '',
  },
};

export const constructStripeEvent = (
  body: string | Buffer,
  sig: string | string[] | undefined,
  secret: string
) => {
  try {
    if (!sig || typeof sig !== 'string') {
      throw new Error('Missing or invalid signature header');
    }
    return stripe.webhooks.constructEvent(body, sig, secret);
  } catch (error: any) {
    throw new Error(`Webhook signature verification failed: ${error.message}`);
  }
};
