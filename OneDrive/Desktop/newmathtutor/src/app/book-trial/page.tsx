'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { Button, Card, Spinner, Badge } from '@/components/ui';
import { formatDateTime } from '@/utils/helpers';

export default function BookTrialPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState(false);
  const [error, setError] = useState('');
  const [tutors, setTutors] = useState<any[]>([]);
  const [selectedTutor, setSelectedTutor] = useState<string>('');
  const [selectedTime, setSelectedTime] = useState<string>('');
  const [availableTimes, setAvailableTimes] = useState<string[]>([]);
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      // Get current user
      const { data: userData } = await supabase.auth.getUser();
      if (!userData.user) {
        router.push('/login');
        return;
      }
      setUser(userData.user);

      // Fetch tutors
      const { data: tutorsData, error: tutorsError } = await supabase
        .from('user_profiles')
        .select('user_id, full_name, subject_specialty')
        .eq('role', 'tutor')
        .eq('is_active', true);

      if (tutorsError) throw tutorsError;
      setTutors(tutorsData || []);

      // Generate time slots (next 7 days, 1-hour slots)
      const times: string[] = [];
      const now = new Date();

      for (let day = 1; day <= 7; day++) {
        const date = new Date(now);
        date.setDate(date.getDate() + day);
        date.setHours(9, 0, 0, 0); // Start at 9 AM

        for (let hour = 0; hour < 8; hour++) {
          const slotTime = new Date(date);
          slotTime.setHours(9 + hour);
          times.push(slotTime.toISOString());
        }
      }

      setAvailableTimes(times);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleBooking() {
    try {
      if (!selectedTutor || !selectedTime) {
        setError('Please select a tutor and time');
        return;
      }

      setBooking(true);
      setError('');

      const response = await fetch('/api/trial/book', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user.id,
          tutorId: selectedTutor,
          scheduledTime: selectedTime,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to book trial');
      }

      router.push(`/trial/confirmation?bookingId=${data.bookingId}`);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setBooking(false);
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
    <main className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-2">Book Your Trial Session</h1>
        <p className="text-gray-600 mb-8">
          Choose a tutor and time that works best for you. Your first 30-minute session is free!
        </p>

        {error && (
          <div className="mb-8 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
            {error}
          </div>
        )}

        <div className="grid md:grid-cols-2 gap-8">
          {/* Tutor Selection */}
          <Card>
            <h2 className="text-xl font-bold mb-4">Select a Tutor</h2>
            <div className="space-y-3">
              {tutors.length === 0 ? (
                <p className="text-gray-600">No tutors available at this time</p>
              ) : (
                tutors.map((tutor) => (
                  <button
                    key={tutor.user_id}
                    onClick={() => setSelectedTutor(tutor.user_id)}
                    className={`w-full text-left p-4 border rounded-lg transition ${
                      selectedTutor === tutor.user_id
                        ? 'border-blue-600 bg-blue-50'
                        : 'border-gray-200 hover:bg-gray-50'
                    }`}
                  >
                    <div className="font-semibold text-gray-900">{tutor.full_name}</div>
                    {tutor.subject_specialty && (
                      <Badge variant="default">{tutor.subject_specialty}</Badge>
                    )}
                  </button>
                ))
              )}
            </div>
          </Card>

          {/* Time Selection */}
          <Card>
            <h2 className="text-xl font-bold mb-4">Select a Time</h2>
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {availableTimes.slice(0, 16).map((time) => (
                <button
                  key={time}
                  onClick={() => setSelectedTime(time)}
                  className={`w-full text-left p-3 border rounded-lg transition text-sm ${
                    selectedTime === time
                      ? 'border-blue-600 bg-blue-50'
                      : 'border-gray-200 hover:bg-gray-50'
                  }`}
                >
                  {formatDateTime(time)}
                </button>
              ))}
            </div>
          </Card>
        </div>

        {/* Summary */}
        {selectedTutor && selectedTime && (
          <Card className="mt-8 bg-blue-50 border-blue-200">
            <div className="mb-6">
              <h3 className="font-semibold text-gray-900 mb-2">Session Summary</h3>
              <div className="space-y-2 text-sm">
                <div>
                  <span className="text-gray-600">Tutor:</span>{' '}
                  <span className="font-semibold">
                    {tutors.find((t) => t.user_id === selectedTutor)?.full_name}
                  </span>
                </div>
                <div>
                  <span className="text-gray-600">Time:</span>{' '}
                  <span className="font-semibold">{formatDateTime(selectedTime)}</span>
                </div>
                <div>
                  <span className="text-gray-600">Duration:</span>{' '}
                  <span className="font-semibold">30 minutes</span>
                </div>
                <div>
                  <span className="text-gray-600">Cost:</span>{' '}
                  <span className="font-semibold text-green-600">FREE</span>
                </div>
              </div>
            </div>
          </Card>
        )}

        {/* CTA */}
        <div className="mt-8">
          <Button
            variant="primary"
            size="lg"
            className="w-full"
            onClick={handleBooking}
            disabled={!selectedTutor || !selectedTime || booking}
          >
            {booking ? 'Booking...' : 'Confirm Trial Session'}
          </Button>
        </div>
      </div>
    </main>
  );
}
