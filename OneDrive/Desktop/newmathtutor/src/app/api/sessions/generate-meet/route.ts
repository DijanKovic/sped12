import { NextRequest, NextResponse } from 'next/server';
import { createGoogleMeetEvent } from '@/lib/google-calendar';
import { supabaseServer } from '@/lib/supabase';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { sessionId, tutorId, tutorEmail } = body;

    if (!sessionId || !tutorId) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Get tutor's refresh token
    const { data: tutorProfileData } = await supabaseServer
      .from('user_profiles')
      .select('google_refresh_token, name')
      .eq('user_id', tutorId)
      .single();

    const tutorProfile = tutorProfileData as any;
    if (!tutorProfile?.google_refresh_token) {
      return NextResponse.json(
        { error: 'Tutor has not connected Google Calendar' },
        { status: 400 }
      );
    }

    // Get session details
    const { data: sessionData } = await supabaseServer
      .from('sessions')
      .select('*, student_id')
      .eq('id', sessionId)
      .single();

    const session = sessionData as any;

    if (!session) {
      return NextResponse.json(
        { error: 'Session not found' },
        { status: 404 }
      );
    }

    // Get student email
    const { data: studentProfileData } = await supabaseServer
      .from('user_profiles')
      .select('name')
      .eq('user_id', session.student_id)
      .single();

    const studentProfile = studentProfileData as any;

    // Get student auth email from Supabase auth
    const studentAuthResponse = await supabaseServer.auth.admin.getUserById(session.student_id);
    const studentEmail = studentAuthResponse.data?.user?.email || '';

    // Create Google Meet event
    const startTime = new Date(session.scheduled_at);
    const endTime = new Date(startTime.getTime() + 60 * 60 * 1000); // 60 min duration

    const meetLink = await createGoogleMeetEvent({
      email: tutorEmail || '',
      title: `ROAVe Education - Class with ${studentProfile?.full_name || 'Student'}`,
      description: `1-on-1 tutoring session\n\nStudent: ${studentProfile?.full_name || 'Student'}\nTutor: ${tutorProfile.full_name}`,
      startTime,
      endTime,
      attendees: [tutorEmail || '', studentEmail],
      refreshToken: tutorProfile.google_refresh_token,
    });

    // Update session with meet link
    const { data: updatedSession, error: updateError } = await (supabaseServer
      .from('sessions')
      // @ts-ignore - Supabase schema type issue
      .update({ meet_link: meetLink })
      .eq('id', sessionId)
      .select('*')
      .single() as any);

    if (updateError) {
      console.error('Error updating session with meet link:', updateError);
      return NextResponse.json(
        { error: 'Failed to update session' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      meetLink,
      session: updatedSession as any,
    });
  } catch (error) {
    console.error('Error generating meet link:', error);
    return NextResponse.json(
      { error: 'Failed to generate meet link' },
      { status: 500 }
    );
  }
}
