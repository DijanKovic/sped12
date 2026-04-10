import { google } from 'googleapis';

const calendar = google.calendar('v3');

interface CalendarEventParams {
  email: string;
  title: string;
  description: string;
  startTime: Date;
  endTime: Date;
  attendees?: string[];
  refreshToken: string;
}

export async function createGoogleMeetEvent({
  email,
  title,
  description,
  startTime,
  endTime,
  attendees,
  refreshToken,
}: CalendarEventParams): Promise<string> {
  try {
    const oauth2Client = new google.auth.OAuth2(
      process.env.GOOGLE_CLIENT_ID,
      process.env.GOOGLE_CLIENT_SECRET,
      `${process.env.NEXT_PUBLIC_APP_URL}/api/auth/google/callback`
    );

    oauth2Client.setCredentials({
      refresh_token: refreshToken,
    });

    const event: any = {
      summary: title,
      description,
      start: {
        dateTime: startTime.toISOString(),
        timeZone: 'UTC',
      },
      end: {
        dateTime: endTime.toISOString(),
        timeZone: 'UTC',
      },
      conferenceData: {
        createRequest: {
          requestId: `${Date.now()}`,
          conferenceSolutionKey: {
            key: 'addOnConference',
          } as any,
        },
      },
      attendees: attendees?.map((email) => ({
        email,
        responseStatus: 'accepted',
      })),
      reminders: {
        useDefault: false,
        overrides: [
          { method: 'email', minutes: 60 },
          { method: 'popup', minutes: 15 },
        ],
      },
    };

    const response = await calendar.events.insert({
      auth: oauth2Client as any,
      calendarId: 'primary',
      requestBody: event,
      conferenceDataVersion: 1,
    } as any);

    return response.data.hangoutLink || response.data.htmlLink || '';
  } catch (error) {
    console.error('Error creating Google Meet event:', error);
    throw error;
  }
}

export async function deleteGoogleMeetEvent(eventId: string, refreshToken: string): Promise<void> {
  try {
    const oauth2Client = new google.auth.OAuth2(
      process.env.GOOGLE_CLIENT_ID,
      process.env.GOOGLE_CLIENT_SECRET,
      `${process.env.NEXT_PUBLIC_APP_URL}/api/auth/google/callback`
    );

    oauth2Client.setCredentials({
      refresh_token: refreshToken,
    });

    await calendar.events.delete({
      auth: oauth2Client,
      calendarId: 'primary',
      eventId,
    });
  } catch (error) {
    console.error('Error deleting Google Meet event:', error);
    throw error;
  }
}
