require('dotenv').config();
const express = require('express');
const Stripe = require('stripe');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const axios = require('axios');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');

const app = express();
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, { apiVersion: '2022-11-15' });
const DOMAIN = process.env.DOMAIN || 'http://localhost:3000';
const PORT = process.env.PORT || 4242;

app.use(cors());
app.use(express.json());

// Connect to MongoDB (optional)
const MONGODB_URI = process.env.MONGODB_URI;
if (MONGODB_URI) {
  mongoose.connect(MONGODB_URI)
    .then(() => console.log('MongoDB connected'))
    .catch(err => console.error('MongoDB connection error:', err));
} else {
  console.log('No MONGODB_URI set; skipping MongoDB connection (some features will be disabled).');
}

// User Schema
const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  grade: { type: String, required: true },
  studentName: { type: String, required: true },
  joinDate: { type: String, default: () => new Date().toISOString() },
  createdAt: { type: Date, default: Date.now },
});

const User = mongoose.model('User', userSchema);

// In-memory fallback for development when no MongoDB is configured
const useInMemoryUsers = !MONGODB_URI;
const localUsers = [];

async function findUserByEmail(email) {
  if (!useInMemoryUsers) return await User.findOne({ email });
  return localUsers.find(u => u.email === email) || null;
}

async function saveUserRecord(userObj) {
  if (!useInMemoryUsers) {
    const user = new User(userObj);
    return await user.save();
  }
  const record = Object.assign({ _id: Date.now().toString(), createdAt: new Date() }, userObj);
  localUsers.push(record);
  return record;
}

// Google Sheets API setup (optional - for logging to sheet)
const SHEET_ID = '1AqIZ-AAVpc_PSlX3WJLvuegs2VGrosmxwyKisAnG3bk';

// Simple webhook to add data to Google Sheet
const addToGoogleSheet = async (sheetName, values) => {
  try {
    // Using a simple webhook endpoint. For production, use Google Sheets API properly.
    console.log(`📊 [${sheetName}]`, values);
    // In production, integrate with Google Sheets API here
  } catch (error) {
    console.error('Sheet logging error:', error.message);
  }
};

const PLANS = {
  Basic: { amount: 6000, classes: 4, description: '4 classes / month' },
  Standard: { amount: 11000, classes: 8, description: '8 classes / month' },
};

const TUTOR_A_ACCOUNT = process.env.STRIPE_TUTOR_A_ID; // Connected account ID for Tutor A
const TUTOR_B_ACCOUNT = process.env.STRIPE_TUTOR_B_ID; // Connected account ID for Tutor B

// Authentication endpoints
app.post('/auth/signup', async (req, res) => {
  try {
    const { name, email, password, grade, studentName } = req.body;

    // Validate inputs
    if (!name || !email || !password || !grade) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    // Validate email format
    if (!email.includes('@')) {
      return res.status(400).json({ error: 'Invalid email format' });
    }

    // Validate password length
    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters' });
    }

    // Check if email already exists
    const existingUser = await findUserByEmail(email);
    if (existingUser) {
      return res.status(400).json({ error: 'Account already exists. Please log in.' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user (DB or local)
    const userToSave = {
      name,
      email,
      password: hashedPassword,
      grade,
      studentName: studentName || name,
      joinDate: new Date().toISOString(),
    };

    const saved = await saveUserRecord(userToSave);

    // Add to Google Sheet (background, non-blocking)
    await addToGoogleSheet('Accounts', [
      saved._id, name, email, '***', grade, studentName || name, saved.joinDate, saved.createdAt
    ]);

    console.log('✓ User registered:', email);

    res.json({
      success: true,
      user: {
        name,
        email,
        grade,
        studentName: studentName || name,
        joinDate: saved.joinDate,
      },
    });
  } catch (error) {
    console.error('Signup error:', error);
    res.status(500).json({ error: error.message || 'Signup failed' });
  }
});

app.post('/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validate inputs
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password required' });
    }

    // Find user (DB or local)
    const user = await findUserByEmail(email);

    if (!user) {
      return res.status(400).json({ error: 'Account not found. Please create an account first.' });
    }

    // Verify password
    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(400).json({ error: 'Incorrect password. Try again.' });
    }

    console.log('✓ User logged in:', email);

    res.json({
      success: true,
      user: {
        name: user.name,
        email: user.email,
        grade: user.grade,
        studentName: user.studentName,
        joinDate: user.joinDate,
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: error.message || 'Login failed' });
  }
});

app.post('/auth/verify', async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await findUserByEmail(email);
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message || 'Verification failed' });
  }
});

app.get('/', (req, res) => {
  res.send('Stripe backend is running');
});

app.post('/create-checkout-session', async (req, res) => {
  try {
    const { planName, userEmail } = req.body;
    console.log('Creating checkout session for:', planName, userEmail);
    
    const plan = PLANS[planName];

    if (!plan) {
      console.error('Invalid plan:', planName);
      return res.status(400).json({ error: 'Invalid plan selected' });
    }

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      mode: 'subscription',
      line_items: [
        {
          price_data: {
            currency: 'usd',
            product_data: {
              name: `ROAVe ${planName} Plan`,
              description: plan.description,
            },
            unit_amount: plan.amount,
            recurring: { interval: 'month' },
          },
          quantity: 1,
        },
      ],
      customer_email: userEmail,
      success_url: `${DOMAIN}/?stripe=success&plan=${encodeURIComponent(planName)}&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${DOMAIN}/?stripe=cancel`,
    });

    console.log('Checkout session created:', session.id, session.url);
    res.json({ url: session.url });
  } catch (error) {
    console.error('Stripe create-checkout-session error:', error);
    res.status(500).json({ error: 'Unable to create Stripe checkout session' });
  }
});

app.post('/create-payment-intent', async (req, res) => {
  try {
    const { studentName, email } = req.body;
    
    // Verify user is authenticated
    if (!email) {
      return res.status(401).json({ error: 'User must be logged in to make payments' });
    }
    // Look up user (DB or local) by email
    const user = await findUserByEmail(email);
    if (!user) {
      return res.status(401).json({ error: 'Account not found. Please log in.' });
    }
    
    console.log('Creating payment intent for student:', studentName);

    const paymentIntent = await stripe.paymentIntents.create({
      amount: 11000, // $110 in cents
      currency: 'usd',
      metadata: {
        studentName,
        email,
        type: 'class_payment'
      },
      // Attach a transfer_group so later transfers can be tied to this payment
      transfer_group: `group_${Date.now()}`,
    });

    console.log('Payment intent created:', paymentIntent.id);
    res.json({ clientSecret: paymentIntent.client_secret });
  } catch (error) {
    console.error('Stripe create-payment-intent error:', error);
    res.status(500).json({ error: 'Unable to create payment intent' });
  }
});

app.post('/split-payment', async (req, res) => {
  try {
    const { paymentIntentId } = req.body;
    console.log('Splitting payment for intent:', paymentIntentId);

    // Retrieve the payment intent to confirm it's succeeded
    const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);
    if (paymentIntent.status !== 'succeeded') {
      return res.status(400).json({ error: 'Payment not succeeded' });
    }

    const amount = paymentIntent.amount; // 11000
    // Calculate split, handle odd cents by giving remainder to platform
    const half = Math.floor(amount / 2);
    const remainder = amount - (half * 2);

    // Use paymentIntent.transfer_group if available, else fallback
    const transferGroup = paymentIntent.transfer_group || `group_${paymentIntentId}`;

    const transfers = [];

    // Transfer to Tutor A
    if (TUTOR_A_ACCOUNT) {
      const tA = await stripe.transfers.create({
        amount: half,
        currency: 'usd',
        destination: TUTOR_A_ACCOUNT,
        transfer_group: transferGroup,
        metadata: { studentName: paymentIntent.metadata.studentName, tutor: 'A' }
      });
      transfers.push(tA.id);
    }

    // Transfer to Tutor B (give remainder to this transfer to avoid losing a cent)
    if (TUTOR_B_ACCOUNT) {
      const tB = await stripe.transfers.create({
        amount: half + remainder,
        currency: 'usd',
        destination: TUTOR_B_ACCOUNT,
        transfer_group: transferGroup,
        metadata: { studentName: paymentIntent.metadata.studentName, tutor: 'B' }
      });
      transfers.push(tB.id);
    }

    console.log('Transfers created:', transfers);
    res.json({ success: true, transfers });
  } catch (error) {
    console.error('Stripe split-payment error:', error);
    res.status(500).json({ error: 'Unable to split payment' });
  }
});

app.listen(PORT, () => {
  console.log(`Stripe server listening on port ${PORT}`);
});

// Generate a unique Google Meet-like link (pseudo-random) and return it
app.post('/generate-meet', async (req, res) => {
  try {
    const { studentEmail, tutorId, sessionId } = req.body;

    if (!studentEmail || !tutorId || !sessionId) {
      return res.status(400).json({ error: 'studentEmail, tutorId and sessionId required' });
    }

    // Simple generator: 3-4-3 pattern using letters
    const randomPart = () => Math.random().toString(36).substring(2, 5) + '-' + Math.random().toString(36).substring(2, 6) + '-' + Math.random().toString(36).substring(2, 5);
    const meetCode = randomPart().replace(/[^a-z0-9-]/g, '').substring(0, 15);
    const meetLink = `https://meet.google.com/${meetCode}`;

    // Log for auditing (in production, persist to DB and notify participants)
    console.log('Generated Meet link for', studentEmail, 'tutor', tutorId, 'session', sessionId, meetLink);

    res.json({ success: true, meetLink });
  } catch (error) {
    console.error('Generate meet error:', error);
    res.status(500).json({ error: 'Unable to generate meet link' });
  }
});