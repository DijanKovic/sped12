'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { stripe } from '@/lib/stripe';
import { Button, Card, Badge } from '@/components/ui';
import { STRIPE_PLANS } from '@/utils/helpers';

export default function PricingPage() {
  const router = useRouter();
  const [loading, setLoading] = useState<string | null>(null);
  const [error, setError] = useState('');

  async function handleCheckout(plan: 'starter' | 'growth') {
    try {
      setLoading(plan);
      setError('');

      // Get current user
      const { data: userData } = await supabase.auth.getUser();
      if (!userData.user) {
        router.push('/login');
        return;
      }

      // Get or create Stripe customer
      const { data: profileData } = await supabase
        .from('user_profiles')
        .select('stripe_customer_id')
        .eq('user_id', userData.user.id)
        .single();

      const profile = profileData as any;

      let customerId = profile?.stripe_customer_id;

      if (!customerId) {
        // Create new customer
        const response = await fetch('/api/stripe/create-customer', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            userId: userData.user.id,
            email: userData.user.email,
          }),
        });

        const data = await response.json();
        if (!data.customerId) throw new Error('Failed to create customer');
        customerId = data.customerId;
      }

      // Create checkout session
      const response = await fetch('/api/stripe/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerId,
          plan,
          userId: userData.user.id,
        }),
      });

      const data = await response.json();
      if (data.url) {
        window.location.href = data.url;
      } else {
        throw new Error(data.error || 'Failed to create checkout session');
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred');
    } finally {
      setLoading(null);
    }
  }

  return (
    <main className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-16">
          <h1 className="text-4xl font-bold mb-4">Simple, Transparent Pricing</h1>
          <p className="text-xl text-gray-600">
            Choose the plan that works best for your learning goals
          </p>
        </div>

        {error && (
          <div className="max-w-4xl mx-auto mb-8 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
            {error}
          </div>
        )}

        {/* Pricing Cards */}
        <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto mb-16">
          {[
            {
              plan: 'starter' as const,
              name: STRIPE_PLANS.starter.name,
              classes: STRIPE_PLANS.starter.classes,
              price: STRIPE_PLANS.starter.price,
              description: 'Perfect for getting started',
              features: [
                '4 tutoring sessions',
                '1-on-1 personalized instruction',
                'Flexible scheduling',
                'Email support',
              ],
            },
            {
              plan: 'growth' as const,
              name: STRIPE_PLANS.growth.name,
              classes: STRIPE_PLANS.growth.classes,
              price: STRIPE_PLANS.growth.price,
              description: 'Best value for ongoing learning',
              features: [
                '8 tutoring sessions',
                '1-on-1 personalized instruction',
                'Flexible scheduling',
                'Priority email support',
                'Progress tracking',
              ],
              popular: true,
            },
          ].map((plan) => (
            <Card
              key={plan.plan}
              className={`relative flex flex-col ${plan.popular ? 'ring-2 ring-blue-600 scale-105' : ''}`}
            >
              {plan.popular && (
                <div className="absolute top-0 right-6 -translate-y-1/2">
                  <Badge variant="success">Most Popular</Badge>
                </div>
              )}

              <div className="mb-6">
                <h3 className="text-2xl font-bold mb-2">{plan.name}</h3>
                <p className="text-gray-600 mb-4">{plan.description}</p>
                <div className="mb-4">
                  <span className="text-4xl font-bold">{plan.price}</span>
                  <span className="text-gray-600 ml-2">for {plan.classes} classes</span>
                </div>
                <p className="text-sm text-gray-500">
                  {(parseFloat(plan.price.slice(1)) / plan.classes).toFixed(2)} per session
                </p>
              </div>

              <ul className="space-y-3 mb-8 flex-grow">
                {plan.features.map((feature, i) => (
                  <li key={i} className="flex items-start">
                    <span className="text-green-600 mr-3 font-bold">✓</span>
                    <span className="text-gray-700">{feature}</span>
                  </li>
                ))}
              </ul>

              <Button
                variant={plan.popular ? 'primary' : 'secondary'}
                size="lg"
                onClick={() => handleCheckout(plan.plan)}
                disabled={loading === plan.plan}
                className="w-full"
              >
                {loading === plan.plan ? 'Processing...' : 'Select Plan'}
              </Button>
            </Card>
          ))}
        </div>

        {/* FAQ */}
        <div className="max-w-3xl mx-auto">
          <h2 className="text-3xl font-bold mb-8 text-center">Frequently Asked Questions</h2>

          <div className="space-y-6">
            {[
              {
                question: 'Can I use my classes whenever I want?',
                answer: 'Yes! Your classes never expire. Use them at your own pace and schedule sessions that work for you.',
              },
              {
                question: 'What if I need more classes?',
                answer:
                  'Simply purchase another plan whenever you need more sessions. You can stack multiple plans together.',
              },
              {
                question: 'Is there a money-back guarantee?',
                answer:
                  'We offer a 7-day satisfaction guarantee. If you are not happy with your first session, we will refund your purchase.',
              },
              {
                question: 'Can I cancel anytime?',
                answer:
                  'Classes are purchased as one-time purchases, not subscriptions. No recurring charges or contracts.',
              },
            ].map((faq, i) => (
              <div key={i}>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">{faq.question}</h3>
                <p className="text-gray-600">{faq.answer}</p>
              </div>
            ))}
          </div>
        </div>

        {/* CTA */}
        <div className="text-center mt-16">
          <p className="text-gray-600 mb-4">Not sure which plan is right for you?</p>
          <Link href="/placement-test">
            <Button variant="secondary" size="lg">
              Take Free Placement Test
            </Button>
          </Link>
        </div>
      </div>
    </main>
  );
}
