import { NextRequest, NextResponse } from 'next/server';
import { supabaseServer } from '@/lib/supabase';
import { PlacementAttempt } from '@/types';

// Calculate score from answers
function calculateScore(
  answers: Record<string, string>,
  correctAnswers: Record<string, string>
): { score: number; percentage: number; breakdown: Record<string, number> } {
  let correct = 0;
  const breakdown: Record<string, number> = {};

  for (const [questionId, answer] of Object.entries(answers)) {
    const isCorrect = answer === correctAnswers[questionId];
    correct += isCorrect ? 1 : 0;

    // Track by topic (can be enhanced further)
    breakdown[questionId] = isCorrect ? 1 : 0;
  }

  const total = Object.keys(answers).length;
  const percentage = (correct / total) * 100;
  const score = Math.round(percentage);

  return { score, percentage, breakdown };
}

// Convert score to grade equivalent
function getGradeEquivalent(percentage: number): number {
  if (percentage >= 90) return 12; // A
  if (percentage >= 80) return 11; // B
  if (percentage >= 70) return 10; // C
  if (percentage >= 60) return 9;  // D
  return 8; // Below
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { userId, subject, answers, questionIds } = body;

    // Validate input
    if (!userId || !subject || !answers) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Fetch correct answers from database
    const { data: questions, error: questionsError } = await supabaseServer
      .from('questions')
      .select('id, correct_answer')
      .in('id', Object.keys(answers));

    if (questionsError || !questions || questions.length === 0) {
      return NextResponse.json(
        { error: 'Failed to fetch questions' },
        { status: 500 }
      );
    }

    // Create correct answers mapping
    const correctAnswers: Record<string, string> = {};
    (questions as Array<{ id: string | number; correct_answer: string }>).forEach((q) => {
      correctAnswers[String(q.id)] = q.correct_answer;
    });

    // Calculate score
    const { score, percentage, breakdown } = calculateScore(answers, correctAnswers);
    const gradeEquivalent = getGradeEquivalent(percentage);

    // Save attempt
    const { data: attempt, error: attemptError } = await supabaseServer
      .from('placement_attempts')
      .insert({
        user_id: userId,
        subject,
        answers,
        score,
        percentage,
        grade_equivalent: gradeEquivalent,
        topic_breakdown: breakdown,
        completed_at: new Date().toISOString(),
      } as any)
      .select('*')
      .single();

    if (attemptError) {
      console.error('Error saving placement attempt:', attemptError);
      return NextResponse.json(
        { error: 'Failed to save attempt' },
        { status: 500 }
      );
    }

    const attemptData = attempt as any;
    return NextResponse.json({
      success: true,
      attempt: {
        id: attemptData?.id,
        score,
        percentage: percentage.toFixed(2),
        gradeEquivalent,
      },
    });
  } catch (error) {
    console.error('Error submitting placement test:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
