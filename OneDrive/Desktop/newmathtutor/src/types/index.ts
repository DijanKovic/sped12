// User & Auth Types
export type UserRole = 'student' | 'tutor' | 'admin';

export interface User {
  id: string;
  email: string;
  name: string;
  roles: UserRole[];
  stripe_customer_id?: string;
  has_used_trial: boolean;
  google_refresh_token?: string;
  created_at: string;
  updated_at: string;
}

export interface UserProfile {
  user_id: string;
  name: string;
  grade?: number;
  subject_interest?: string;
  avatar_url?: string;
  bio?: string;
}

// Placement Test Types
export interface PlacementQuestion {
  id: string;
  subject: 'math' | 'ela' | 'science';
  grade_level: number;
  difficulty: 'easy' | 'medium' | 'hard';
  question_text: string;
  options: {
    a: string;
    b: string;
    c: string;
    d: string;
  };
  correct_answer: 'a' | 'b' | 'c' | 'd';
  topic?: string;
}

export interface PlacementAttempt {
  id: string;
  user_id: string;
  subject: 'math' | 'ela' | 'science';
  answers: Record<string, 'a' | 'b' | 'c' | 'd'>;
  score: number;
  percentage: number;
  grade_equivalent: number;
  topic_breakdown: Record<string, number>;
  completed_at: string;
}

export interface PlacementReport {
  user_id: string;
  overall_score: number;
  percentile: number;
  grade_equivalent: number;
  subject_breakdown: {
    [subject: string]: {
      score: number;
      percentage: number;
      grade_level: number;
    };
  };
  strengths: string[];
  weaknesses: string[];
  recommendations: string;
  generated_at: string;
}

// Session Types
export interface Session {
  id: string;
  student_id: string;
  tutor_id: string;
  scheduled_at: string;
  duration_minutes: number;
  meet_link?: string;
  status: 'scheduled' | 'completed' | 'cancelled' | 'no-show';
  notes_before?: string;
  notes_after?: string;
  topic_covered?: string;
  homework_assigned?: string;
  recording_url?: string;
  created_at: string;
  updated_at: string;
}

// Payment Types
export interface Payment {
  id: string;
  user_id: string;
  stripe_payment_id: string;
  plan: 'starter' | 'growth';
  amount: number;
  currency: string;
  class_credits: number;
  status: 'succeeded' | 'pending' | 'failed';
  created_at: string;
}

export interface ClassCredits {
  id: string;
  user_id: string;
  total_purchased: number;
  total_used: number;
  remaining: number;
  updated_at: string;
}

// Trial Booking Types
export interface TrialBooking {
  id: string;
  student_id: string;
  tutor_id?: string;
  scheduled_at: string;
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled';
  created_at: string;
}

// Tutor Assignment Types
export interface TutorAssignment {
  id: string;
  student_id: string;
  tutor_id: string;
  subject: string;
  created_at: string;
}

// Dashboard Types
export interface StudentDashboardData {
  user: User;
  profile: UserProfile;
  classCredits: ClassCredits;
  upcomingSession?: Session;
  placementReport?: PlacementReport;
  weekSummary?: Session[];
}

export interface TutorDashboardData {
  user: User;
  profile: UserProfile;
  assignedStudents: Array<User & { profile: UserProfile; placementReport?: PlacementReport }>;
  upcomingSessions: Session[];
  completedSessions: Session[];
}
