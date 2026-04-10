'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Button, Card, Spinner } from '@/components/ui';
export const dynamic = 'force-dynamic';

export default function CheckoutSuccess() {
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [session, setSession] = useState<any>(null);

  useEffect(() => {
    try {
      const sp = new URLSearchParams(window.location.search);
      setSessionId(sp.get('session_id'));
    } catch (e) {
      setSessionId(null);
    }
  }, []);

  useEffect(() => {
    if (sessionId) {
      loadSession();
    }
  }, [sessionId]);

  async function loadSession() {
    try {
      const response = await fetch(`/api/stripe/session?id=${sessionId}`);
      const data = await response.json();
      setSession(data);
    } catch (error) {
      console.error('Error loading session:', error);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Spinner />
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-100 py-12 px-4">
      <div className="max-w-2xl mx-auto">
        <Card>
          <div className="text-center mb-8">
            <div className="text-6xl mb-4">✓</div>
            <h1 className="text-3xl font-bold text-green-600 mb-2">Payment Successful!</h1>
            <p className="text-gray-600">Your classes are now ready to use</p>
          </div>

          <div className="bg-green-50 border border-green-200 rounded-lg p-6 mb-8">
            <h2 className="font-semibold text-gray-900 mb-4">What's Next?</h2>
            <ul className="space-y-2">
              <li className="flex items-start">
                <span className="text-green-600 mr-3 font-bold">✓</span>
                <span className="text-gray-700">Your classes have been added to your account</span>
              </li>
              <li className="flex items-start">
                <span className="text-green-600 mr-3 font-bold">✓</span>
                <span className="text-gray-700">You'll receive a confirmation email shortly</span>
              </li>
              <li className="flex items-start">
                <span className="text-green-600 mr-3 font-bold">✓</span>
                <span className="text-gray-700">Book your first session whenever you're ready</span>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <Link href="/dashboard" className="block">
              <Button variant="primary" size="lg" className="w-full">
                Go to Dashboard
              </Button>
            </Link>
            <Link href="/book-trial" className="block">
              <Button variant="secondary" size="lg" className="w-full">
                Book a Session
              </Button>
            </Link>
          </div>

          <p className="text-center text-sm text-gray-600 mt-6">
            Have questions? Email us at support@roaveeducation.com
          </p>
        </Card>
      </div>
    </main>
  );
}
