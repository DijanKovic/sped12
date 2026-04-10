'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { Button, Card, Badge, Spinner } from '@/components/ui';
import { formatDateTime } from '@/utils/helpers';

export default function SessionDetailsPage() {
  const router = useRouter();
  const params = useParams();
  const sessionId = params.id as string;
  const [loading, setLoading] = useState(true);
  const [session, setSession] = useState<any>(null);

  useEffect(() => {
    loadSession();
  }, []);

  async function loadSession() {
    try {
      const { data } = await supabase
        .from('sessions')
        .select(
          `
          *,
          student_profile:student_id (full_name, email),
          tutor_profile:tutor_id (full_name, email)
        `
        )
        .eq('id', sessionId)
        .single();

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

  if (!session) {
    return (
      <main className="min-h-screen bg-gray-50 py-12 px-4">
        <div className="max-w-2xl mx-auto">
          <p className="text-gray-600">Session not found</p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-2xl mx-auto">
        <button
          onClick={() => router.back()}
          className="text-blue-600 hover:text-blue-700 mb-6"
        >
          ← Back
        </button>

        <h1 className="text-3xl font-bold mb-8">Session Details</h1>

        <Card>
          <div className="mb-8">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">
                  {session.student_profile?.full_name || 'Student'}
                </h2>
                <p className="text-gray-600">{session.student_profile?.email}</p>
              </div>
              <Badge
                variant={
                  session.status === 'completed'
                    ? 'success'
                    : session.status === 'cancelled'
                      ? 'danger'
                      : 'default'
                }
              >
                {session.status}
              </Badge>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-8 py-8 border-y border-gray-200">
            <div>
              <p className="text-sm text-gray-600 font-medium">Time</p>
              <p className="text-lg font-semibold text-gray-900">
                {formatDateTime(session.scheduled_time)}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-600 font-medium">Subject</p>
              <p className="text-lg font-semibold text-gray-900">{session.subject}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600 font-medium">Topic</p>
              <p className="text-lg font-semibold text-gray-900">{session.topic}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600 font-medium">Duration</p>
              <p className="text-lg font-semibold text-gray-900">60 minutes</p>
            </div>
          </div>

          {session.notes && (
            <div className="py-8 border-b border-gray-200">
              <p className="text-sm text-gray-600 font-medium mb-2">Student Notes</p>
              <p className="text-gray-900">{session.notes}</p>
            </div>
          )}

          {session.tutor_notes && (
            <div className="py-8 border-b border-gray-200">
              <p className="text-sm text-gray-600 font-medium mb-2">Tutor Notes</p>
              <p className="text-gray-900">{session.tutor_notes}</p>
            </div>
          )}

          {session.meet_link && (
            <div className="py-8">
              <p className="text-sm text-gray-600 font-medium mb-2">Meeting Link</p>
              <a
                href={session.meet_link}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 hover:text-blue-700 break-all"
              >
                {session.meet_link}
              </a>
            </div>
          )}

          <div className="mt-8 pt-8 border-t border-gray-200">
            <Button variant="secondary" className="w-full" onClick={() => router.back()}>
              Close
            </Button>
          </div>
        </Card>
      </div>
    </main>
  );
}
