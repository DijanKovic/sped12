'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { Button, Card, Spinner } from '@/components/ui';

export default function SessionNotesPage() {
  const router = useRouter();
  const params = useParams();
  const sessionId = params.id as string;
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [session, setSession] = useState<any>(null);
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    loadSession();
  }, []);

  async function loadSession() {
    try {
      const { data } = await supabase
        .from('sessions')
        .select('*')
        .eq('id', sessionId)
        .single();

      const sessionRecord = data as any;
      setSession(sessionRecord);
      setNotes(sessionRecord?.tutor_notes || '');
    } catch (error) {
      console.error('Error loading session:', error);
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit() {
    try {
      setSubmitting(true);
      setError('');

      const sessionsTable = supabase.from('sessions') as any;
      const { error: updateError } = await sessionsTable
        .update({
          tutor_notes: notes,
          status: 'completed',
        } as any)
        .eq('id', sessionId);

      if (updateError) throw updateError;

      router.push('/tutor');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSubmitting(false);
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
      <div className="max-w-2xl mx-auto">
        <h1 className="text-3xl font-bold mb-8">Session Notes</h1>

        {error && (
          <div className="mb-8 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
            {error}
          </div>
        )}

        <Card>
          <div className="mb-8">
            <h2 className="font-semibold text-gray-900 mb-4">Student Notes</h2>
            <p className="text-gray-600 mb-2">{session?.notes}</p>
          </div>

          <div className="mb-8 border-t pt-8">
            <label className="block text-sm font-medium text-gray-700 mb-4">
              Your Notes About This Session
            </label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="What did the student work on? What should they practice? Any topics to focus on next time?"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none h-40"
            />
          </div>

          <div className="flex gap-3">
            <Button
              variant="primary"
              size="lg"
              onClick={handleSubmit}
              disabled={submitting}
              className="flex-1"
            >
              {submitting ? 'Saving...' : 'Save Notes & Complete'}
            </Button>
            <Button
              variant="secondary"
              size="lg"
              onClick={() => router.back()}
              className="flex-1"
              disabled={submitting}
            >
              Cancel
            </Button>
          </div>
        </Card>
      </div>
    </main>
  );
}
