import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);

export interface EmailParams {
  to: string;
  subject: string;
  html: string;
  replyTo?: string;
}

export async function sendEmail({ to, subject, html, replyTo }: EmailParams) {
  try {
    const result = await resend.emails.send({
      from: 'ROAVe Education <noreply@roaveeducation.com>',
      to,
      subject,
      html,
      replyTo: replyTo || 'support@roaveeducation.com',
    });

    return result;
  } catch (error) {
    console.error('Error sending email:', error);
    throw error;
  }
}

// Email templates
export const emailTemplates = {
  signupConfirmation: (name: string, confirmLink: string) => `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2>Welcome to ROAVe Education, ${name}!</h2>
      <p>Thank you for signing up. Please confirm your email to get started.</p>
      <a href="${confirmLink}" style="background-color: #007bff; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; display: inline-block;">
        Confirm Email
      </a>
      <p>If you didn't create this account, please ignore this email.</p>
    </div>
  `,

  trialConfirmation: (studentName: string, tutorName: string, sessionDate: string) => `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2>Your Free Trial Class is Scheduled!</h2>
      <p>Hi ${studentName},</p>
      <p>Great news! Your free trial session with ${tutorName} has been scheduled for:</p>
      <p style="font-size: 18px; font-weight: bold;">${sessionDate}</p>
      <p>You'll receive a Meet link 1 hour before the session starts.</p>
      <p>Best regards,<br>ROAVe Education Team</p>
    </div>
  `,

  classReminder: (studentName: string, tutorName: string, meetLink: string, sessionTime: string) => `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2>Your Class Starts in 1 Hour!</h2>
      <p>Hi ${studentName},</p>
      <p>Your class with ${tutorName} starts at ${sessionTime}.</p>
      <a href="${meetLink}" style="background-color: #28a745; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; display: inline-block;">
        Join Class
      </a>
      <p>See you soon!</p>
    </div>
  `,

  placementReportReady: (studentName: string, dashboardLink: string) => `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2>Your Placement Report is Ready!</h2>
      <p>Hi ${studentName},</p>
      <p>Congratulations! After completing your free trial, your comprehensive placement report is now available.</p>
      <a href="${dashboardLink}" style="background-color: #007bff; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; display: inline-block;">
        View Your Report
      </a>
      <p>Best regards,<br>ROAVe Education Team</p>
    </div>
  `,

  paymentReceipt: (studentName: string, plan: string, classes: number, amount: string) => `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2>Payment Receipt</h2>
      <p>Hi ${studentName},</p>
      <p>Thank you for your purchase! Here are your receipt details:</p>
      <ul>
        <li><strong>Plan:</strong> ${plan}</li>
        <li><strong>Classes:</strong> ${classes}</li>
        <li><strong>Amount:</strong> $${amount}</li>
      </ul>
      <p>Your classes are now available in your dashboard.</p>
      <p>Best regards,<br>ROAVe Education Team</p>
    </div>
  `,

  creditWarning: (studentName: string, remainingClasses: number, purchaseLink: string) => `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2>Low Class Credits</h2>
      <p>Hi ${studentName},</p>
      <p>You have only ${remainingClasses} class${remainingClasses === 1 ? '' : 'es'} remaining.</p>
      <a href="${purchaseLink}" style="background-color: #ff9800; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; display: inline-block;">
        Purchase More Classes
      </a>
      <p>Best regards,<br>ROAVe Education Team</p>
    </div>
  `,

  trialBooked: (tutorName: string, bookingTime: Date) => `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2>Your Trial Session is Booked!</h2>
      <p>Congratulations!</p>
      <p>Your free 30-minute trial session with ${tutorName} has been scheduled for:</p>
      <p style="font-size: 18px; font-weight: bold;">${bookingTime.toLocaleString()}</p>
      <p>You will receive a Google Meet link via email 1 hour before your session.</p>
      <p>Get started with personalized tutoring today!</p>
      <p>Best regards,<br>ROAVe Education Team</p>
    </div>
  `,

  tutorNotification: (type: string, scheduledTime?: Date) => `
    ${type === 'trial_session_booked' ? `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2>New Trial Session Scheduled</h2>
        <p>A student has booked a free trial session with you:</p>
        <p><strong>Date & Time:</strong> ${scheduledTime?.toLocaleString() || 'TBD'}</p>
        <p>Please be prepared and test your setup before the session starts.</p>
        <p>Best regards,<br>ROAVe Education Team</p>
      </div>
    ` : `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2>Session Notification</h2>
        <p>You have a notification regarding your tutoring session.</p>
        <p>Best regards,<br>ROAVe Education Team</p>
      </div>
    `}
  `,

  tutorSessionNotification: (tutorName: string, studentName: string, sessionDate: string, topic?: string) => `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2>New Session Scheduled</h2>
      <p>Hi ${tutorName},</p>
      <p>A new session has been scheduled with ${studentName}:</p>
      <p><strong>Date & Time:</strong> ${sessionDate}</p>
      ${topic ? `<p><strong>Topic:</strong> ${topic}</p>` : ''}
      <p>You'll receive a reminder 1 hour before the session.</p>
      <p>Best regards,<br>ROAVe Education Team</p>
    </div>
  `,
};
