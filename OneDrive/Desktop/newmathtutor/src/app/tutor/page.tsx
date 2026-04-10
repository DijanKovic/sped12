'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { Button, Card, Badge, Spinner } from '@/components/ui';
import { formatDateTime } from '@/utils/helpers';

export default function TutorDashboard() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  const [sessions, setSessions] = useState<any[]>([]);
  const [filter, setFilter] = useState<'upcoming' | 'completed'>('upcoming');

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

      // Get tutor sessions
      const { data: sessionsData, error } = await supabase
        .from('sessions')
        .select(
          `
          id,
          student_id,
          scheduled_time,
          status,
          subject,
          topic,
          notes,
          tutor_notes,
          meet_link,
          created_at,
          student_profile:student_id (
            full_name,
            email
          )
        `
        )
        .eq('tutor_id', userData.user.id)
        .order('scheduled_time', { ascending: false });

      if (error) throw error;
      setSessions(sessionsData || []);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  }

  const filteredSessions = sessions.filter((session) => {
    const sessionTime = new Date(session.scheduled_time);
    const isUpcoming = sessionTime > new Date();
    return filter === 'upcoming' ? isUpcoming : !isUpcoming;
  });

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Spinner />
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">My Sessions</h1>
          <p className="text-gray-600">Manage your tutoring sessions</p>
        </div>

        {/* Filter Tabs */}
        <div className="flex gap-4 mb-8">
          <button
            onClick={() => setFilter('upcoming')}
            className={`px-4 py-2 rounded-lg font-medium transition ${
              filter === 'upcoming'
                ? 'bg-blue-600 text-white'
                : 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-50'
            }`}
          >
            Upcoming ({sessions.filter((s) => new Date(s.scheduled_time) > new Date()).length})
          </button>
          <button
            onClick={() => setFilter('completed')}
            className={`px-4 py-2 rounded-lg font-medium transition ${
              filter === 'completed'
                ? 'bg-blue-600 text-white'
                : 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-50'
            }`}
          >
            Completed ({sessions.filter((s) => new Date(s.scheduled_time) <= new Date()).length})
          </button>
        </div>

        {/* Sessions List */}
        <div className="space-y-4">
          {filteredSessions.length === 0 ? (
            <Card className="text-center py-8">
              <p className="text-gray-600">
                No {filter} sessions at this time
              </p>
            </Card>
          ) : (
            filteredSessions.map((session) => (
              <Card key={session.id} className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-bold text-gray-900 mb-1">
                      {session.student_profile?.full_name || 'Student'}
                    </h3>
                    <div className="flex gap-2 flex-wrap">
                      <Badge variant="default">{session.subject || 'N/A'}</Badge>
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
                  <div className="text-right">
                    <p className="font-semibold text-gray-900">
                      {formatDateTime(session.scheduled_time)}
                    </p>
                  </div>
                </div>

                {session.topic && (
                  <p className="text-gray-600 mb-4">
                    <span className="font-medium">Topic:</span> {session.topic}
                  </p>
                )}

                <div className="flex gap-3 pt-4 border-t border-gray-200">
                  {session.meet_link && (
                    <a href={session.meet_link} target="_blank" rel="noopener noreferrer">
                      <Button variant="primary" size="sm">
                        Join Google Meet
                      </Button>
                    </a>
                  )}

                  {new Date(session.scheduled_time) <= new Date() &&
                    session.status !== 'completed' && (
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => router.push(`/session/${session.id}/notes`)}
                      >
                        Add Notes
                      </Button>
                    )}

                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => router.push(`/session/${session.id}`)}
                  >
                    View Details
                  </Button>
                </div>
              </Card>
            ))
          )}
        </div>
      </div>
    </main>
  );
}
