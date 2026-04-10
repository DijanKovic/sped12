# ROAVe Education - Engineering Plan Implementation

This is a Next.js 14 SaaS platform for online tutoring with adaptive placement testing, flexible payments, and comprehensive learning management.

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- npm or yarn
- Supabase account
- Stripe account  
- Google Cloud project (for Calendar API)
- Resend account (for emails)

### 1. Install Dependencies
```bash
npm install
```

### 2. Environment Setup
Copy `.env.local` and fill in your credentials:
```bash
# Supabase
NEXT_PUBLIC_SUPABASE_URL=your_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_key
SUPABASE_SERVICE_ROLE_KEY=your_key

# Stripe
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=your_key
STRIPE_SECRET_KEY=your_key
STRIPE_WEBHOOK_SECRET=your_webhook_secret
NEXT_PUBLIC_STRIPE_STARTER_PRICE_ID=price_xxx
NEXT_PUBLIC_STRIPE_GROWTH_PRICE_ID=price_yyy

# Google Calendar
GOOGLE_CLIENT_ID=your_id
GOOGLE_CLIENT_SECRET=your_secret
NEXT_PUBLIC_GOOGLE_CALENDAR_ID=your_calendar_id

# Email
RESEND_API_KEY=your_key

# App
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 3. Setup Database
1. Log into your Supabase project
2. Go to SQL Editor
3. Run the SQL from `prisma/schema.sql` to set up all tables and RLS policies

### 4. Configure Stripe
1. Create two products in Stripe:
   - **Starter**: 4 classes, $60
   - **Growth**: 8 classes, $110
2. Copy the price IDs to `.env.local`

### 5. Configure Google OAuth
1. Create OAuth 2.0 credentials in Google Cloud Console
2. Add authorized redirect URIs: `http://localhost:3000/api/auth/google/callback`

### 6. Start Development
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## 📁 Project Structure

```
src/
├── app/                    # Next.js App Router pages
│   ├── (auth)/            # Auth routes (grouped layout)
│   │   ├── login/
│   │   └── signup/
│   ├── api/               # API routes
│   │   ├── placement/submit/      # Placement test scoring
│   │   ├── sessions/book/         # Session booking
│   │   ├── sessions/generate-meet/ # Google Meet link generation
│   │   └── stripe/webhook/        # Stripe payment webhook
│   ├── dashboard/         # Student dashboard
│   ├── tutor/             # Tutor dashboard
│   ├── layout.tsx         # Root layout
│   └── page.tsx           # Landing page
├── components/            # React components
│   ├── navbar.tsx
│   └── ui.tsx            # Reusable UI components
├── lib/                   # Library functions
│   ├── supabase.ts       # Supabase clients
│   ├── stripe.ts         # Stripe setup
│   ├── google-calendar.ts # Google Calendar API
│   └── email.ts          # Email templates & sending
├── middleware.ts          # Auth middleware
├── types/                # TypeScript types
│   └── index.ts
├── utils/                # Utility functions
│   ├── auth.ts           # Auth helpers
│   ├── helpers.ts        # Date formatting, constants
│   └── styles.ts         # Styling utilities
└── globals.css           # Global styles
```

## 🗄️ Database Schema

### Core Tables
- **user_profiles** - User data (extends Supabase auth)
- **placement_attempts** - Test results 
- **placement_reports** - Generated reports (cached)
- **questions** - Placement test questions
- **sessions** - 1-on-1 tutoring sessions
- **class_credits** - Student class balance
- **payments** - Payment history
- **trial_bookings** - Free trial bookings
- **tutor_assignments** - Student-tutor relationships

All tables include Row-Level Security (RLS) to ensure users only access their own data.

## 🔐 Security Features

- ✅ Server-side placement test scoring (prevents cheating)
- ✅ Stripe webhook signature verification & idempotency
- ✅ Row-level security on all database tables
- ✅ Protected routes with middleware
- ✅ Secure Google OAuth token storage
- ✅ Email verification on signup
- ✅ One-per-account trial enforcement at DB level

## 📋 Implementation Status

### Complete ✅
- Next.js 14 project setup
- Authentication (signup/login)
- Placement test API with server-side scoring
- Stripe payment webhook
- Google Calendar API integration
- Email templates & sending
- Database schema with RLS
- Landing page
- Student/tutor dashboards (skeleton)
- UI component library
- Type definitions
- Utility functions

### Next Steps 🔄
- [ ] Placement test UI & interactive quiz
- [ ] Session booking calendar widget
- [ ] Payment checkout pages
- [ ] Post-session notes form
- [ ] Tutor-to-student assignment flow
- [ ] Session reminders (cron jobs)
- [ ] Admin dashboard
- [ ] Mobile optimization
- [ ] Analytics & reporting

## 🚀 Deployment

### Deploy to Vercel
```bash
git push  # Triggers automatic deployment
```

### Environment Variables on Vercel
Add all `.env.local` variables to Vercel project settings under Environment Variables.

## 📧 Email Integration

Emails are sent via Resend. Templates include:
- Sign up confirmation
- Trial class confirmation (student & tutor)
- 1-hour class reminder
- Placement report ready
- Payment receipt
- Low credit warning

## 💳 Payment Flow

1. Student clicks "Purchase Classes"
2. Redirected to Stripe Checkout
3. Successful payment fires webhook
4. System deducts 1 free trial credit (if applicable)
5. Credits added to `class_credits` table
6. Confirmation email sent

## 🎓 Placement Test Flow

1. Student takes 20-30 adaptive questions
2. Answers submitted to `/api/placement/submit`
3. Server-side scoring validates answers
4. Score, percentage, grade equivalent calculated
5. Result stored in `placement_attempts`
6. Report generated from attempt data
7. Student can book free trial after test

## 📞 Session Management

1. Student books session with available tutor
2. Session created in `sessions` table
3. One class credit deducted from balance
4. Confirmation emails sent to both
5. Tutor generates Google Meet link via `/api/sessions/generate-meet`
6. Meet link stored in session record
7. 1-hour before: reminder email sent
8. Tutor fills post-session notes after class

## 🔧 Development

### Run Tests
```bash
npm run test
```

### Build
```bash
npm run build
```

### Format Code
```bash
npm run format
```

### Lint
```bash
npm run lint
```

## 📚 API Routes

### Public
- `GET /` - Landing page
- `POST /api/stripe/webhook` - Stripe payment webhook (verified)

### Protected
- `POST /api/placement/submit` - Score placement test
- `POST /api/sessions/book` - Book a session
- `POST /api/sessions/generate-meet` - Generate Google Meet link

## 🤝 Contributing

This is a project scaffold for ROAVe Education. Add new features by:
1. Creating components in `src/components/`
2. Adding API routes in `src/app/api/`
3. Creating pages in `src/app/`
4. Adding types to `src/types/`
5. Using utilities from `src/utils/`

## 📖 Documentation

- [Next.js Docs](https://nextjs.org/docs)
- [Supabase Docs](https://supabase.com/docs)
- [Stripe Docs](https://stripe.com/docs)
- [Tailwind CSS](https://tailwindcss.com/docs)
- [Google Calendar API](https://developers.google.com/calendar)

## 📝 License

Private - ROAVe Education

## 👥 Support

For issues or feature requests, contact the development team.

---

**Happy tutoring! 🎓**

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
