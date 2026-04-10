import { NextRequest, NextResponse } from 'next/server';
import { supabaseServer } from '@/lib/supabase';
import { sendEmail, emailTemplates } from '@/lib/email';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { studentId, tutorId, scheduledAt, subject } = body;

    // Validate input
    if (!studentId || !tutorId || !scheduledAt) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Create session
    const { data: session, error: sessionError } = await supabaseServer
      .from('sessions')
      .insert({
        student_id: studentId,
        tutor_id: tutorId,
        scheduled_at: scheduledAt,
        status: 'scheduled',
      } as any)
      .select('*')
      .single();

    if (sessionError) {
      console.error('Error creating session:', sessionError);
      return NextResponse.json(
        { error: 'Failed to create session' },
        { status: 500 }
      );
    }

    // Deduct one class credit from student
    const { data: creditsData } = await supabaseServer
      .from('class_credits')
      .select('*')
      .eq('user_id', studentId)
      .single();

    const credits = creditsData as any;
    if (credits && credits.available_credits > 0) {
      const classCredits = supabaseServer.from('class_credits') as any;
      await classCredits.update({
        available_credits: credits.available_credits - 1,
        updated_at: new Date().toISOString(),
      } as any).eq('user_id', studentId);
    }

    // Fetch user profiles for emails
    const { data: studentProfileData } = await supabaseServer
      .from('user_profiles')
      .select('*')
      .eq('user_id', studentId)
      .single();

    const { data: tutorProfileData } = await supabaseServer
      .from('user_profiles')
      .select('*')
      .eq('user_id', tutorId)
      .single();

    const studentProfile = studentProfileData as any;
    const tutorProfile = tutorProfileData as any;

    // Send emails (fire and forget)
    if (studentProfile?.email) {
      const sessionDate = new Date(scheduledAt).toLocaleString();
      sendEmail({
        to: studentProfile.email,
        subject: 'Session Scheduled',
        html: emailTemplates.trialConfirmation(
          studentProfile.full_name,
          tutorProfile?.full_name || 'Your Tutor',
          sessionDate
        ),
      }).catch((e) => console.error('Error sending student email:', e));
    }

    if (tutorProfile?.email) {
      const sessionDate = new Date(scheduledAt).toLocaleString();
      sendEmail({
        to: tutorProfile.email,
        subject: 'New Session Scheduled',
        html: emailTemplates.tutorSessionNotification(
          tutorProfile.name,
          studentProfile?.name || 'Student',
          sessionDate,
          subject
        ),
      }).catch((e) => console.error('Error sending tutor email:', e));
    }

    const sessionData = session as any;
    return NextResponse.json({
      success: true,
      session: {
        id: sessionData?.id,
        studentId: sessionData?.student_id,
        tutorId: sessionData?.tutor_id,
        scheduledAt: sessionData?.scheduled_at,
      },
    });
  } catch (error) {
    console.error('Error booking session:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
