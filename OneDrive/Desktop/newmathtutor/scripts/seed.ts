/**
 * Seed Script for ROAVe Education Database
 * 
 * Usage: npx ts-node scripts/seed.ts
 * 
 * This script populates the database with:
 * - Sample placement test questions
 * - Sample tutor accounts
 * - Sample students
 */

import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseKey) {
  throw new Error('Missing Supabase environment variables');
}

const supabase = createClient(supabaseUrl, supabaseKey);

const QUESTIONS = [
  // Math Questions
  {
    subject: 'Math',
    grade: '3',
    topic: 'Addition',
    text: 'What is 15 + 7?',
    options: ['20', '22', '25', '28'],
    correct_answer: 'B',
  },
  {
    subject: 'Math',
    grade: '3',
    topic: 'Multiplication',
    text: 'What is 3 × 4?',
    options: ['7', '10', '12', '15'],
    correct_answer: 'C',
  },
  {
    subject: 'Math',
    grade: '6',
    topic: 'Fractions',
    text: 'What is 1/2 + 1/4?',
    options: ['1/6', '2/4', '3/4', '3/8'],
    correct_answer: 'C',
  },
  {
    subject: 'Math',
    grade: '6',
    topic: 'Percentages',
    text: 'What is 25% of 100?',
    options: ['10', '20', '25', '50'],
    correct_answer: 'C',
  },
  {
    subject: 'Math',
    grade: '9',
    topic: 'Algebra',
    text: 'Solve: 2x + 5 = 13',
    options: ['x = 2', 'x = 3', 'x = 4', 'x = 9'],
    correct_answer: 'C',
  },
  {
    subject: 'Math',
    grade: '9',
    topic: 'Systems',
    text: 'What is the area of a square with side length 4?',
    options: ['8', '12', '16', '20'],
    correct_answer: 'C',
  },

  // ELA Questions
  {
    subject: 'ELA',
    grade: '3',
    topic: 'Vocabulary',
    text: 'What does "happy" mean?',
    options: ['sad', 'angry', 'joyful', 'tired'],
    correct_answer: 'C',
  },
  {
    subject: 'ELA',
    grade: '3',
    topic: 'Reading',
    text: 'In the sentence "The cat sat on the mat," what is the subject?',
    options: ['sat', 'cat', 'mat', 'on'],
    correct_answer: 'B',
  },
  {
    subject: 'ELA',
    grade: '6',
    topic: 'Grammar',
    text: 'Which sentence is correct?',
    options: [
      'She go to school every day',
      'She goes to school every day',
      'She goes to school every days',
      'She go to schools every day',
    ],
    correct_answer: 'B',
  },
  {
    subject: 'ELA',
    grade: '6',
    topic: 'Comprehension',
    text: 'What is a metaphor?',
    options: [
      'A comparison using "like" or "as"',
      'A direct comparison without using "like" or "as"',
      'A word that sounds like another word',
      'A word that has multiple meanings',
    ],
    correct_answer: 'B',
  },
  {
    subject: 'ELA',
    grade: '9',
    topic: 'Literary Analysis',
    text: 'In "To Kill a Mockingbird," who is the main character?',
    options: ['Atticus Finch', 'Scout Finch', 'Mayella Ewell', 'Boo Radley'],
    correct_answer: 'B',
  },
  {
    subject: 'ELA',
    grade: '9',
    topic: 'Writing',
    text: 'What is the primary purpose of an argumentative essay?',
    options: [
      'To entertain readers',
      'To convince the reader of your position',
      'To tell a story',
      'To describe something',
    ],
    correct_answer: 'B',
  },

  // Science Questions
  {
    subject: 'Science',
    grade: '3',
    topic: 'Life Science',
    text: 'What do plants need to grow?',
    options: ['water and sunlight', 'only water', 'only soil', 'only sunlight'],
    correct_answer: 'A',
  },
  {
    subject: 'Science',
    grade: '3',
    topic: 'Earth Science',
    text: 'How many planets are in our solar system?',
    options: ['7', '8', '9', '10'],
    correct_answer: 'B',
  },
  {
    subject: 'Science',
    grade: '6',
    topic: 'Physical Science',
    text: 'What is the chemical formula for water?',
    options: ['O2', 'H2', 'H2O', 'CO2'],
    correct_answer: 'C',
  },
  {
    subject: 'Science',
    grade: '6',
    topic: 'Biology',
    text: 'What is the powerhouse of the cell?',
    options: ['Nucleus', 'Mitochondria', 'Ribosome', 'Chloroplast'],
    correct_answer: 'B',
  },
  {
    subject: 'Science',
    grade: '9',
    topic: 'Physics',
    text: 'What is the SI unit of force?',
    options: ['Kilogram', 'Newton', 'Joule', 'Watt'],
    correct_answer: 'B',
  },
  {
    subject: 'Science',
    grade: '9',
    topic: 'Chemistry',
    text: 'What is the atomic number of Carbon?',
    options: ['4', '6', '8', '12'],
    correct_answer: 'B',
  },
];

async function seed() {
  try {
    console.log('🌱 Seeding database...');

    // Insert questions
    console.log('📚 Inserting placement questions...');
    const { error: questionsError, data: insertedQuestions } = await supabase
      .from('questions')
      .insert(QUESTIONS)
      .select();

    if (questionsError) throw questionsError;
    console.log(`✅ Inserted ${insertedQuestions?.length || 0} questions`);

    console.log('🎉 Seeding complete!');
  } catch (error) {
    console.error('❌ Seeding failed:', error);
    process.exit(1);
  }
}

seed();
