'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { Button, Card, Badge } from '@/components/ui';
import { getGradeLabel } from '@/utils/helpers';
import type { PlacementAttempt } from '@/types';
export const dynamic = 'force-dynamic';

export default function PlacementResults() {
  const [attemptId, setAttemptId] = useState<string | null>(null);

  useEffect(() => {
    try {
      const sp = new URLSearchParams(window.location.search);
      setAttemptId(sp.get('attemptId'));
    } catch (e) {
      setAttemptId(null);
    }
  }, []);
  const [attempt, setAttempt] = useState<PlacementAttempt | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (attemptId) {
      loadAttempt();
    }
  }, [attemptId]);

  async function loadAttempt() {
    try {
      const { data, error } = await supabase
        .from('placement_attempts')
        .select('*')
        .eq('id', attemptId as string)
        .single();

      if (error) throw error;
      setAttempt(data);
    } catch (error) {
      console.error('Error loading attempt:', error);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>Loading results...</p>
      </div>
    );
  }

  if (!attempt) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600 mb-4">Results not found</p>
          <Link href="/placement-test">
            <Button variant="primary">Take Test Again</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold mb-4">Your Results</h1>
          <p className="text-lg text-gray-600">
            Great job completing the placement assessment!
          </p>
        </div>

        {/* Score Overview */}
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <Card>
            <div className="text-center">
              <p className="text-sm font-medium text-gray-600 mb-2">Your Score</p>
              <p className="text-5xl font-bold text-blue-600 mb-2">{attempt.score}%</p>
              <Badge variant="success">{getGradeLabel(attempt.grade_equivalent)}</Badge>
            </div>
          </Card>

          <Card>
            <div className="text-center">
              <p className="text-sm font-medium text-gray-600 mb-2">Grade Equivalent</p>
              <p className="text-4xl font-bold text-green-600">
                Grade {attempt.grade_equivalent}
              </p>
              <p className="text-sm text-gray-500 mt-2">in {attempt.subject.toUpperCase()}</p>
            </div>
          </Card>

          <Card>
            <div className="text-center">
              <p className="text-sm font-medium text-gray-600 mb-2">Questions Answered</p>
              <p className="text-4xl font-bold text-purple-600">
                {Object.keys(attempt.answers).length}
              </p>
              <p className="text-sm text-gray-500 mt-2">out of the assessment</p>
            </div>
          </Card>
        </div>

        {/* Detailed Results */}
        <Card className="mb-8">
          <h2 className="text-2xl font-bold mb-6">What This Means</h2>
          <div className="space-y-4">
            <div className="border-l-4 border-blue-600 pl-4">
              <p className="font-semibold text-gray-900">Performance Level</p>
              <p className="text-gray-600 mt-1">
                You're performing at approximately a Grade {attempt.grade_equivalent} level in{' '}
                {attempt.subject}. This helps us match you with the right tutoring level and pace.
              </p>
            </div>

            <div className="border-l-4 border-green-600 pl-4">
              <p className="font-semibold text-gray-900">Personalized Learning</p>
              <p className="text-gray-600 mt-1">
                Based on your results, our tutors will create a personalized learning plan to help
                you achieve your goals efficiently.
              </p>
            </div>

            <div className="border-l-4 border-purple-600 pl-4">
              <p className="font-semibold text-gray-900">Next Steps</p>
              <p className="text-gray-600 mt-1">
                Book your free trial session to meet your tutor and get started. Your complete
                detailed report will be available after your first class.
              </p>
            </div>
          </div>
        </Card>

        {/* Topic Breakdown */}
        {attempt.topic_breakdown && Object.keys(attempt.topic_breakdown).length > 0 && (
          <Card className="mb-8">
            <h2 className="text-2xl font-bold mb-6">Topic Breakdown</h2>
            <div className="space-y-4">
              {Object.entries(attempt.topic_breakdown).map(([topic, score]) => (
                <div key={topic}>
                  <div className="flex justify-between mb-2">
                    <span className="font-medium text-gray-700">
                      Question {topic.substring(0, 4)}
                    </span>
                    <span className={score === 1 ? 'text-green-600' : 'text-red-600'}>
                      {score === 1 ? '✓ Correct' : '✗ Incorrect'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        )}

        {/* CTA */}
        <div className="text-center space-y-4">
          <p className="text-lg font-semibold text-gray-900">
            Ready to take your next step?
          </p>
          <div className="flex gap-4 justify-center">
            <Link href="/book-trial">
              <Button variant="primary" size="lg">
                Book Free Trial Class
              </Button>
            </Link>
            <Link href="/dashboard">
              <Button variant="secondary" size="lg">
                Go to Dashboard
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
