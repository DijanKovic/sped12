-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users table (extends Supabase auth)
CREATE TABLE IF NOT EXISTS public.user_profiles (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  grade INT,
  subject_interest TEXT,
  avatar_url TEXT,
  bio TEXT,
  has_used_trial BOOLEAN DEFAULT FALSE,
  stripe_customer_id TEXT UNIQUE,
  google_refresh_token TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Placement questions
CREATE TABLE IF NOT EXISTS public.questions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  subject TEXT NOT NULL CHECK (subject IN ('math', 'ela', 'science')),
  grade_level INT NOT NULL,
  difficulty TEXT NOT NULL CHECK (difficulty IN ('easy', 'medium', 'hard')),
  question_text TEXT NOT NULL,
  options JSONB NOT NULL,
  correct_answer TEXT NOT NULL CHECK (correct_answer IN ('a', 'b', 'c', 'd')),
  topic TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Placement attempts
CREATE TABLE IF NOT EXISTS public.placement_attempts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES public.user_profiles(user_id) ON DELETE CASCADE,
  subject TEXT NOT NULL CHECK (subject IN ('math', 'ela', 'science')),
  answers JSONB NOT NULL,
  score INT NOT NULL,
  percentage DECIMAL(5,2) NOT NULL,
  grade_equivalent INT NOT NULL,
  topic_breakdown JSONB,
  completed_at TIMESTAMP NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Placement reports (cached)
CREATE TABLE IF NOT EXISTS public.placement_reports (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL UNIQUE REFERENCES public.user_profiles(user_id) ON DELETE CASCADE,
  overall_score INT NOT NULL,
  percentile INT,
  grade_equivalent INT NOT NULL,
  subject_breakdown JSONB NOT NULL,
  strengths TEXT[],
  weaknesses TEXT[],
  recommendations TEXT,
  generated_at TIMESTAMP NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Class credits
CREATE TABLE IF NOT EXISTS public.class_credits (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL UNIQUE REFERENCES public.user_profiles(user_id) ON DELETE CASCADE,
  total_purchased INT NOT NULL DEFAULT 0,
  total_used INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Payments
CREATE TABLE IF NOT EXISTS public.payments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES public.user_profiles(user_id) ON DELETE CASCADE,
  stripe_payment_id TEXT NOT NULL UNIQUE,
  plan TEXT NOT NULL CHECK (plan IN ('starter', 'growth')),
  amount INT NOT NULL,
  currency TEXT DEFAULT 'usd',
  class_credits INT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('succeeded', 'pending', 'failed')),
  created_at TIMESTAMP DEFAULT NOW()
);

-- Sessions (classes)
CREATE TABLE IF NOT EXISTS public.sessions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  student_id UUID NOT NULL REFERENCES public.user_profiles(user_id) ON DELETE CASCADE,
  tutor_id UUID NOT NULL REFERENCES public.user_profiles(user_id) ON DELETE CASCADE,
  scheduled_at TIMESTAMP NOT NULL,
  duration_minutes INT DEFAULT 60,
  meet_link TEXT,
  status TEXT NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'completed', 'cancelled', 'no-show')),
  notes_before TEXT,
  notes_after TEXT,
  topic_covered TEXT,
  homework_assigned TEXT,
  recording_url TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Trial bookings
CREATE TABLE IF NOT EXISTS public.trial_bookings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  student_id UUID NOT NULL UNIQUE REFERENCES public.user_profiles(user_id) ON DELETE CASCADE,
  tutor_id UUID REFERENCES public.user_profiles(user_id) ON DELETE SET NULL,
  scheduled_at TIMESTAMP NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'completed', 'cancelled')),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Tutor assignments
CREATE TABLE IF NOT EXISTS public.tutor_assignments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  student_id UUID NOT NULL REFERENCES public.user_profiles(user_id) ON DELETE CASCADE,
  tutor_id UUID NOT NULL REFERENCES public.user_profiles(user_id) ON DELETE CASCADE,
  subject TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(student_id, tutor_id)
);

-- Row Level Security
ALTER TABLE public.user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.placement_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.placement_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.class_credits ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.trial_bookings ENABLE ROW LEVEL SECURITY;

-- RLS Policies
-- User profiles - users can read their own
CREATE POLICY "Users can read own profile" ON public.user_profiles
  FOR SELECT USING (auth.uid() = user_id);

-- Placement reports - users can read their own
CREATE POLICY "Users can read own placement report" ON public.placement_reports
  FOR SELECT USING (auth.uid() = user_id);

-- Tutors can read reports of their students
CREATE POLICY "Tutors can read student reports" ON public.placement_reports
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.tutor_assignments
      WHERE tutor_id = auth.uid()
      AND student_id = user_id
    )
  );

-- Sessions - students and tutors can see their sessions
CREATE POLICY "Users can read their sessions" ON public.sessions
  FOR SELECT USING (
    auth.uid() = student_id OR auth.uid() = tutor_id
  );

-- Trial bookings - students can read their own
CREATE POLICY "Users can read own trial booking" ON public.trial_bookings
  FOR SELECT USING (auth.uid() = student_id);

-- Indexes for performance
CREATE INDEX idx_placement_attempts_user ON public.placement_attempts(user_id);
CREATE INDEX idx_sessions_student ON public.sessions(student_id);
CREATE INDEX idx_sessions_tutor ON public.sessions(tutor_id);
CREATE INDEX idx_sessions_scheduled_at ON public.sessions(scheduled_at);
CREATE INDEX idx_payments_user ON public.payments(user_id);
CREATE INDEX idx_payments_stripe_id ON public.payments(stripe_payment_id);
CREATE INDEX idx_tutor_assignments_tutor ON public.tutor_assignments(tutor_id);
