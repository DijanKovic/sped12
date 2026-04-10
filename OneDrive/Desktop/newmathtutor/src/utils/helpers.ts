import clsx, { type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: string | Date): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

export function formatDateTime(date: string | Date): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
}

export function formatTime(date: string | Date): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
}

export function getGradeLabel(gradeNumber: number): string {
  if (gradeNumber === 12) return 'A';
  if (gradeNumber === 11) return 'B';
  if (gradeNumber === 10) return 'C';
  if (gradeNumber === 9) return 'D';
  return 'F';
}

export function calculateDaysUntil(date: string | Date): number {
  const d = typeof date === 'string' ? new Date(date) : date;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  d.setHours(0, 0, 0, 0);
  const diff = d.getTime() - today.getTime();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
}

export function isUpcoming(date: string | Date): boolean {
  return new Date(date) > new Date();
}

export const STRIPE_PLANS = {
  starter: {
    name: 'Starter',
    classes: 4,
    price: '$60',
    pricePerClass: '$15',
  },
  growth: {
    name: 'Growth',
    classes: 8,
    price: '$110',
    pricePerClass: '$13.75',
  },
};

export const SUBJECTS = [
  { value: 'math', label: 'Mathematics' },
  { value: 'ela', label: 'English Language Arts' },
  { value: 'science', label: 'Science' },
];

export const GRADES = [
  { value: 1, label: '1st Grade' },
  { value: 2, label: '2nd Grade' },
  { value: 3, label: '3rd Grade' },
  { value: 4, label: '4th Grade' },
  { value: 5, label: '5th Grade' },
  { value: 6, label: '6th Grade' },
  { value: 7, label: '7th Grade' },
  { value: 8, label: '8th Grade' },
  { value: 9, label: '9th Grade' },
  { value: 10, label: '10th Grade' },
  { value: 11, label: '11th Grade' },
  { value: 12, label: '12th Grade' },
];
