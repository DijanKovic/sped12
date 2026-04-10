'use client';

import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Button, Card, Badge, Spinner } from '@/components/ui';
import { formatDateTime } from '@/utils/helpers';

export default function StudentDashboard() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  const [credits, setCredits] = useState(0);
  const [nextSession, setNextSession] = useState<any>(null);
  const [sessions, setSessions] = useState<any[]>([]);
  const [placementScore, setPlacementScore] = useState<any>(null);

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

      // Get class credits
      const { data: creditsData } = await supabase
        .from('class_credits')
        .select('available_credits')
        .eq('user_id', userData.user.id)
        .single();

      const creditsRecord = creditsData as any;
      setCredits(creditsRecord?.available_credits || 0);

      // Get next session
      const { data: sessionsData } = await supabase
        .from('sessions')
        .select('*')
        .eq('student_id', userData.user.id)
        .gt('scheduled_time', new Date().toISOString())
        .order('scheduled_time', { ascending: true })
        .limit(1);
      const sessionsList = sessionsData as any;
      if (sessionsList && sessionsList.length > 0) {
        setNextSession(sessionsList[0]);
      }

      // Get all sessions
      const { data: allSessions } = await supabase
        .from('sessions')
        .select('*')
        .eq('student_id', userData.user.id)
        .order('scheduled_time', { ascending: false })
        .limit(5);
      const allSessionsList = allSessions as any;
      setSessions(allSessionsList || []);

      // Get latest placement attempt
      const { data: placementData } = await supabase
        .from('placement_attempts')
        .select('percentage_score, grade_equivalent')
        .eq('student_id', userData.user.id)
        .order('created_at', { ascending: false })
        .limit(1);
      const placementList = placementData as any;
      if (placementList && placementList.length > 0) {
        setPlacementScore(placementList[0]);
      }
    } catch (error) {
      console.error('Error loading data:', error);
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
    <main className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold mb-2">Welcome Back</h1>
        <p className="text-gray-600 mb-8">{user?.email}</p>

        {/* Stats Grid */}
        <div className="grid md:grid-cols-4 gap-6 mb-12">
          <Card className="p-6 bg-blue-50 border-blue-200">
            <h3 className="text-gray-600 font-medium mb-2">Classes Available</h3>
            <p className="text-4xl font-bold text-blue-600">{credits}</p>
          </Card>

          {nextSession && (
            <Card className="p-6 bg-green-50 border-green-200">
              <h3 className="text-gray-600 font-medium mb-2">Next Session</h3>
              <p className="text-lg font-bold">
                {formatDateTime(nextSession.scheduled_time)}
              </p>
            </Card>
          )}

          {placementScore && (
            <Card className="p-6 bg-purple-50 border-purple-200">
              <h3 className="text-gray-600 font-medium mb-2">Test Score</h3>
              <p className="text-4xl font-bold text-purple-600">
                {Math.round(placementScore.percentage_score)}%
              </p>
              <p className="text-sm text-gray-600">Grade: {placementScore.grade_equivalent}</p>
            </Card>
          )}

          <Card className="p-6 bg-orange-50 border-orange-200">
            <h3 className="text-gray-600 font-medium mb-2">Sessions Booked</h3>
            <p className="text-4xl font-bold text-orange-600">
              {sessions.filter((s) => s.status !== 'cancelled').length}
            </p>
          </Card>
        </div>

        {/* Action Buttons */}
        <div className="grid md:grid-cols-3 gap-4 mb-12">
          {credits === 0 && !nextSession && (
            <Link href="/placement-test" className="block">
              <Button variant="primary" size="lg" className="w-full">
                Take Free Placement Test
              </Button>
            </Link>
          )}

          {credits > 0 && (
            <Link href="/book-trial" className="block">
              <Button variant="primary" size="lg" className="w-full">
                Book a Session
              </Button>
            </Link>
          )}

          {credits === 0 && (
            <Link href="/pricing" className="block">
              <Button variant="primary" size="lg" className="w-full">
                Buy Classes
              </Button>
            </Link>
          )}

          <Link href="/placement-test" className="block">
            <Button variant="secondary" size="lg" className="w-full">
              Retake Placement Test
            </Button>
          </Link>

          <Link href="/profile" className="block">
            <Button variant="secondary" size="lg" className="w-full">
              Edit Profile
            </Button>
          </Link>
        </div>

        {/* Recent Sessions */}
        {sessions.length > 0 && (
          <div>
            <h2 className="text-2xl font-bold mb-4">Recent Sessions</h2>
            <div className="space-y-3">
              {sessions.map((session) => (
                <Link href={`/session/${session.id}`} key={session.id}>
                  <Card className="p-4 hover:bg-gray-100 transition cursor-pointer">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-semibold text-gray-900">{session.subject}</p>
                        <p className="text-sm text-gray-600">
                          {formatDateTime(session.scheduled_time)}
                        </p>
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
                  </Card>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
