import { NextRequest, NextResponse } from 'next/server';
import { supabaseServer } from '@/lib/supabase';
import { sendEmail, emailTemplates } from '@/lib/email';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { userId, tutorId, scheduledTime } = body;

    if (!userId || !tutorId || !scheduledTime) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Create trial booking record
    const { data: booking, error: bookingError } = await supabaseServer
      .from('trial_bookings')
      .insert({
        student_id: userId,
        tutor_id: tutorId,
        scheduled_time: scheduledTime,
        status: 'pending',
      } as any)
      .select()
      .single();

    if (bookingError) throw bookingError;

    // Get student email
    const { data: studentAuth } = await supabaseServer.auth.admin.getUserById(userId);
    const studentEmail = studentAuth?.user?.email;

    // Get tutor email
    const { data: tutorAuth } = await supabaseServer.auth.admin.getUserById(tutorId);
    const tutorEmail = tutorAuth?.user?.email;

    // Get tutor profile for name
    const { data: tutorProfileData } = await supabaseServer
      .from('user_profiles')
      .select('full_name')
      .eq('user_id', tutorId)
      .single();

    const tutorProfile = tutorProfileData as any;

    // Send emails
    if (studentEmail) {
      await sendEmail({
        to: studentEmail,
        subject: 'Trial Session Booked with ROAVe Education',
        html: emailTemplates.trialBooked(
          tutorProfile?.full_name || 'Tutor',
          new Date(scheduledTime)
        ),
      });
    }

    if (tutorEmail) {
      // Send notification to tutor
      await sendEmail({
        to: tutorEmail,
        subject: 'New Trial Session Scheduled',
        html: emailTemplates.tutorNotification(
          'trial_session_booked',
          new Date(scheduledTime)
        ),
      });
    }

    const bookingRecord = booking as any;
    return NextResponse.json({
      bookingId: bookingRecord.id,
      message: 'Trial session booked successfully',
    });
  } catch (error: any) {
    console.error('Error booking trial:', error);
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}
