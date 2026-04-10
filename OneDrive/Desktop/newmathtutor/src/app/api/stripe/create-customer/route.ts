import { NextRequest, NextResponse } from 'next/server';
import { stripe } from '@/lib/stripe';
import { supabaseServer } from '@/lib/supabase';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { userId, email } = body;

    if (!userId || !email) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Create Stripe customer
    const customer = await stripe.customers.create({
      email,
      metadata: {
        userId,
      },
    });

    // Update user profile with customer ID
    const { error: updateError } = await supabaseServer
      .from('user_profiles')
      // @ts-ignore
      .update({ stripe_customer_id: customer.id })
      .eq('user_id', userId);

    if (updateError) {
      console.error('Error updating customer ID:', updateError);
    }

    return NextResponse.json({ customerId: customer.id });
  } catch (error: any) {
    console.error('Error creating customer:', error);
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}
