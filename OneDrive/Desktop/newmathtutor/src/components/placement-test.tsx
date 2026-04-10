'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { Button, Spinner } from '@/components/ui';
import type { PlacementQuestion } from '@/types';

export default function PlacementTest() {
  const [questions, setQuestions] = useState<PlacementQuestion[]>([]);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [subject, setSubject] = useState<'math' | 'ela' | 'science'>('math');
  const [grade, setGrade] = useState(7);
  const [testStarted, setTestStarted] = useState(false);

  useEffect(() => {
    loadQuestions();
  }, [subject, grade]);

  async function loadQuestions() {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('questions')
        .select('*')
        .eq('subject', subject)
        .eq('grade_level', grade)
        .limit(20);

      if (error) throw error;
      setQuestions(data || []);
      setAnswers({});
      setCurrentQuestion(0);
    } catch (error) {
      console.error('Error loading questions:', error);
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit() {
    try {
      setSubmitting(true);
      const { data: user } = await supabase.auth.getUser();

      if (!user.user) {
        throw new Error('Not authenticated');
      }

      const response = await fetch('/api/placement/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user.user.id,
          subject,
          answers,
          questionIds: questions.map((q) => q.id),
        }),
      });

      const result = await response.json();

      if (result.success) {
        window.location.href = '/placement-test/results?attemptId=' + result.attempt.id;
      } else {
        alert('Error submitting test: ' + result.error);
      }
    } catch (error) {
      console.error('Error submitting test:', error);
      alert('Error submitting test');
    } finally {
      setSubmitting(false);
    }
  }

  if (!testStarted) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-12 px-4">
        <div className="max-w-2xl mx-auto bg-white rounded-lg shadow-lg p-8">
          <h1 className="text-3xl font-bold mb-4 text-center">Placement Assessment</h1>
          <p className="text-gray-600 text-center mb-8">
            This 15-20 minute assessment will help us understand your current level and personalize your learning path.
          </p>

          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Subject
              </label>
              <div className="grid grid-cols-3 gap-4">
                {[
                  { value: 'math', label: 'Mathematics' },
                  { value: 'ela', label: 'English' },
                  { value: 'science', label: 'Science' },
                ].map((option) => (
                  <button
                    key={option.value}
                    onClick={() => setSubject(option.value as any)}
                    className={`p-4 rounded-lg font-medium transition-all ${
                      subject === option.value
                        ? 'bg-blue-600 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Grade Level: {grade}
              </label>
              <input
                type="range"
                min="1"
                max="12"
                value={grade}
                onChange={(e) => setGrade(parseInt(e.target.value))}
                className="w-full"
              />
            </div>

            <Button
              variant="primary"
              size="lg"
              onClick={() => setTestStarted(true)}
              className="w-full"
            >
              Start Test
            </Button>
          </div>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Spinner />
      </div>
    );
  }

  if (questions.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600 mb-4">No questions available for this selection</p>
          <Button variant="secondary" onClick={() => setTestStarted(false)}>
            Back to Selection
          </Button>
        </div>
      </div>
    );
  }

  const question = questions[currentQuestion];
  const progress = ((currentQuestion + 1) / questions.length) * 100;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-12 px-4">
      <div className="max-w-2xl mx-auto">
        {/* Progress Bar */}
        <div className="mb-8">
          <div className="flex justify-between mb-2">
            <span className="text-sm font-medium text-gray-700">
              Question {currentQuestion + 1} of {questions.length}
            </span>
            <span className="text-sm font-medium text-gray-700">{Math.round(progress)}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-blue-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Question Card */}
        <div className="bg-white rounded-lg shadow-lg p-8 mb-8">
          <p className="text-lg font-semibold text-gray-900 mb-6">{question.question_text}</p>

          <div className="space-y-3">
            {Object.entries(question.options).map(([key, value]) => (
              <button
                key={key}
                onClick={() => setAnswers({ ...answers, [question.id]: key })}
                className={`w-full p-4 text-left rounded-lg font-medium transition-all ${
                  answers[question.id] === key
                    ? 'bg-blue-600 text-white border-2 border-blue-700'
                    : 'bg-gray-50 text-gray-900 border-2 border-gray-200 hover:border-blue-400'
                }`}
              >
                <span className="font-bold mr-3">{key.toUpperCase()}.</span>
                {value}
              </button>
            ))}
          </div>
        </div>

        {/* Navigation Buttons */}
        <div className="flex gap-4">
          <Button
            variant="secondary"
            onClick={() => setCurrentQuestion(Math.max(0, currentQuestion - 1))}
            disabled={currentQuestion === 0}
            className="flex-1"
          >
            Previous
          </Button>

          {currentQuestion === questions.length - 1 ? (
            <Button
              variant="success"
              onClick={handleSubmit}
              disabled={submitting || Object.keys(answers).length !== questions.length}
              className="flex-1"
            >
              {submitting ? 'Submitting...' : 'Submit Test'}
            </Button>
          ) : (
            <Button
              variant="primary"
              onClick={() => setCurrentQuestion(currentQuestion + 1)}
              disabled={!answers[question.id]}
              className="flex-1"
            >
              Next
            </Button>
          )}
        </div>

        <p className="text-center text-sm text-gray-600 mt-6">
          {Object.keys(answers).length} of {questions.length} questions answered
        </p>
      </div>
    </div>
  );
}
