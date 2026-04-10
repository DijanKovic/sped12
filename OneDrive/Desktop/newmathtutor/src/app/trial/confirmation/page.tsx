'use client';

'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { Button, Card, Spinner } from '@/components/ui';
import { formatDateTime } from '@/utils/helpers';
export const dynamic = 'force-dynamic';

export default function TrialConfirmation() {
  const [bookingId, setBookingId] = useState<string | null>(null);

  useEffect(() => {
    try {
      const sp = new URLSearchParams(window.location.search);
      setBookingId(sp.get('bookingId'));
    } catch (e) {
      setBookingId(null);
    }
  }, []);
  const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState<any>(null);

  useEffect(() => {
    if (bookingId) {
      loadBooking();
    }
  }, [bookingId]);

  async function loadBooking() {
    try {
      const { data } = await supabase
        .from('trial_bookings')
        .select('*')
        .eq('id', bookingId as string)
        .single();

      const bookingRecord = data as any;
      setBooking(bookingRecord);
    } catch (error) {
      console.error('Error loading booking:', error);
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
    <main className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-12 px-4">
      <div className="max-w-2xl mx-auto">
        <Card>
          <div className="text-center mb-8">
            <div className="text-6xl mb-4">📅</div>
            <h1 className="text-3xl font-bold text-blue-600 mb-2">Trial Session Confirmed!</h1>
            <p className="text-gray-600">We've sent a confirmation email to you and the tutor</p>
          </div>

          {booking && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mb-8">
              <h2 className="font-semibold text-gray-900 mb-4">Session Details</h2>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">Time:</span>
                  <span className="font-semibold">{formatDateTime(booking.scheduled_time)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Duration:</span>
                  <span className="font-semibold">30 minutes</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Meeting Link:</span>
                  <span className="font-semibold text-blue-600">Sent via email</span>
                </div>
              </div>
            </div>
          )}

          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-8">
            <h3 className="font-semibold text-gray-900 mb-2">Before Your Session</h3>
            <ul className="space-y-2 text-sm">
              <li className="flex items-start">
                <span className="text-yellow-600 mr-2">•</span>
                <span>Check your email for the Google Meet link</span>
              </li>
              <li className="flex items-start">
                <span className="text-yellow-600 mr-2">•</span>
                <span>Find a quiet place to study</span>
              </li>
              <li className="flex items-start">
                <span className="text-yellow-600 mr-2">•</span>
                <span>Have your materials ready</span>
              </li>
              <li className="flex items-start">
                <span className="text-yellow-600 mr-2">•</span>
                <span>Test your camera and microphone</span>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <Link href="/dashboard" className="block">
              <Button variant="primary" size="lg" className="w-full">
                Back to Dashboard
              </Button>
            </Link>
            <Link href="/pricing" className="block">
              <Button variant="secondary" size="lg" className="w-full">
                View Pricing Plans
              </Button>
            </Link>
          </div>

          <p className="text-center text-sm text-gray-600 mt-6">
            Questions? Email us at support@roaveeducation.com
          </p>
        </Card>
      </div>
    </main>
  );
}
