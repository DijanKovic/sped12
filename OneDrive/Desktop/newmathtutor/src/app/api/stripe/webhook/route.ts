import { NextRequest, NextResponse } from 'next/server';
import { supabaseServer } from '@/lib/supabase';
import { stripe, constructStripeEvent } from '@/lib/stripe';
import Stripe from 'stripe';

// Processed events tracking to prevent duplicates
const processedEvents = new Set<string>();

export async function POST(request: NextRequest) {
  const body = await request.text();
  const signature = request.headers.get('stripe-signature') || '';
  const secret = process.env.STRIPE_WEBHOOK_SECRET || '';

  try {
    // Verify webhook signature
    const event = constructStripeEvent(body, signature, secret);

    // Skip if already processed
    if (processedEvents.has(event.id)) {
      return NextResponse.json({ received: true });
    }

    processedEvents.add(event.id);

    switch (event.type) {
      case 'charge.succeeded':
        await handleChargeSucceeded(event.data.object as Stripe.Charge);
        break;

      case 'charge.failed':
        await handleChargeFailed(event.data.object as Stripe.Charge);
        break;

      case 'customer.subscription.updated':
        // Handle subscription updates if implemented
        break;

      default:
        console.log(`Unhandled event type: ${event.type}`);
    }

    return NextResponse.json({ received: true });
  } catch (error: any) {
    console.error('Webhook error:', error);
    return NextResponse.json(
      { error: error.message },
      { status: 400 }
    );
  }
}

async function handleChargeSucceeded(charge: Stripe.Charge) {
  try {
    const customerId = charge.customer as string;

    // Find user by stripe customer ID
    const { data: profileData, error: profileError } = await supabaseServer
      .from('user_profiles')
      .select('user_id')
      .eq('stripe_customer_id', customerId)
      .single();

    const profile = profileData as any;
    if (profileError || !profile) {
      console.error('User not found for customer:', customerId);
      return;
    }

    // Get payment plan from metadata
    const plan = charge.metadata?.plan || 'starter';
    const classes = plan === 'growth' ? 8 : 4;

    // Insert payment record
    await supabaseServer
      .from('payments')
      .insert({
        user_id: profile.user_id,
        stripe_payment_id: charge.id,
        plan,
        amount: charge.amount,
        currency: charge.currency,
        class_credits: classes,
        status: 'succeeded',
      } as any);

    // Update class credits
    const { data: creditsData, error: creditsError } = await supabaseServer
      .from('class_credits')
      .select('*')
      .eq('user_id', profile.user_id)
      .single();

    const credits = creditsData as any;

    if (creditsError || !credits) {
      // Create new credits record
      await supabaseServer
        .from('class_credits')
        .insert({
          user_id: profile.user_id,
          total_purchased: classes,
          total_used: 0,
        } as any);
    } else {
      // Update existing record
      const classCredits = supabaseServer.from('class_credits') as any;
      await classCredits.update({
        total_purchased: credits.total_purchased + classes,
        updated_at: new Date().toISOString(),
      } as any).eq('user_id', profile.user_id);
    }

    console.log(`Successfully processed payment for user ${profile.user_id}`);
  } catch (error) {
    console.error('Error handling charge succeeded:', error);
  }
}

async function handleChargeFailed(charge: Stripe.Charge) {
  try {
    const customerId = charge.customer as string;

    // Find user by stripe customer ID
    const { data: profileData, error: profileError } = await supabaseServer
      .from('user_profiles')
      .select('user_id')
      .eq('stripe_customer_id', customerId)
      .single();

    const profile = profileData as any;

    if (profileError || !profile) {
      console.error('User not found for customer:', customerId);
      return;
    }

    // Get payment plan from metadata
    const plan = charge.metadata?.plan || 'starter';
    const classes = plan === 'growth' ? 8 : 4;

    // Insert failed payment record
    await supabaseServer
      .from('payments')
      .insert({
        user_id: profile.user_id,
        stripe_payment_id: charge.id,
        plan,
        amount: charge.amount,
        currency: charge.currency,
        class_credits: 0,
        status: 'failed',
      } as any);

    console.log(`Payment failed for user ${profile.user_id}`);
  } catch (error) {
    console.error('Error handling charge failed:', error);
  }
}
